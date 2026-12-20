import * as T from './three.module.js'

// Traced in the same parking-side orientation as plan.js. The mark crosses
// open spans above the bench and portal, so the soffit turns there as well.
export const perimeter = [
  [252, 791],
  [514, 791],
  [514, 776],
  [1025, 776],
  [1025, 857],
  [940, 857],
  [940, 1167],
  [798, 1167],
  [798, 894],
  [495, 894],
  [495, 937],
  [252, 937],
]
export const covePower = { value: 1 }

// Offset the rectilinear loop with mitered corners. Negative offsets face the wall.
function outline(offset) {
  return perimeter.map(([x, z], i, p) => {
    const [a, b] = p[(i + p.length - 1) % p.length],
      [u, v] = p[(i + 1) % p.length]
    return new T.Vector2(x - offset * Math.sign(v - b), -(z + offset * Math.sign(u - a)))
  })
}
export function cove(scene) {
  function step(outer, inner, y, h, color) {
    const shape = new T.Shape(outline(outer))
    shape.holes.push(new T.Path(outline(inner).reverse()))
    const geo = new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelThickness: 0.35,
      bevelSize: 0.35,
      bevelSegments: 2,
    })
    geo.rotateX(-Math.PI / 2)
    const part = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.76 }))
    part.position.y = y
    part.receiveShadow = true
    scene.add(part)
  }
  // Recess, shelf, upstand and narrow underside shadow reveal below the 12' lid.
  step(-17, -12, 278, 21, 0x432422)
  step(-17, 1, 277, 4, 0x523a34)
  step(-2, 1, 280, 7, 0x462b29)
  step(-16, -3, 275, 2, 0x27191a)
  const segments = perimeter.map(([x, z], i) => {
    const [a, b] = perimeter[(i + 1) % perimeter.length]
    return new T.Vector4(Math.min(x, a), Math.min(z, b), Math.max(x, a), Math.max(z, b))
  })
  // The illuminated surface is the ceiling above the concealed strip. Distance
  // to the closest run avoids doubling the light at inside corners.
  const surface = new T.ShapeGeometry(new T.Shape(outline(-12)))
  surface.rotateX(-Math.PI / 2)
  const bounce = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { power: covePower, segments: { value: segments } },
    vertexShader: `varying vec2 plan;void main(){plan=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 plan;uniform float power;uniform vec4 segments[${segments.length}];
 void main(){
 float d=1000.;
 for(int i=0;i<${segments.length};i++){
 vec4 s=segments[i];
 d=min(d,length(plan-clamp(plan,s.xy,s.zw)));
 }
 vec3 paint=vec3(.023,.014,.013)*(.89+.11*cos(plan.y*1.93)*sin(plan.x*2.81));
 vec3 glow=vec3(1.,.009,.016)*(.92*exp(-d/12.)+.28*exp(-d/41.));
 glow+=vec3(.84,.062,.045)*exp(-d/4.);
 gl_FragColor=vec4(paint+power*glow,1.);
 #include <colorspace_fragment>
 }`,
  })
  const lid = new T.Mesh(surface, bounce)
  lid.position.y = 299.35
  scene.add(lid)
}
