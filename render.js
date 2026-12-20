import { lightRig } from './fidelity.js'
import { environment } from './dusk.js'
import * as T from './three.module.js'
import { scene, door, reflectors, lights, ambient, sky } from './model.js'
export const camera = new T.PerspectiveCamera(65, 1, 1, 10500)
const skyMode = environment(scene)
const renderer = new T.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true })
const lighting = lightRig(scene, renderer)
const virtual = camera.clone(),
  dir = new T.Vector3()
export function resize() {
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, Math.sqrt(2200000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 0.9 ? 83 : 64
  camera.updateProjectionMatrix()
  virtual.copy(camera)
  for (const { target, type } of reflectors) {
    const { width, height } = renderer.domElement
    const maxPixels = type === 'studio' || type === 'photo' ? 2200000 : type === 'vanity' ? 800000 : 720000
    const scale = Math.min(1, Math.sqrt(maxPixels / (width * height)))
    target.setSize(Math.ceil(width * scale), Math.ceil(height * scale))
  }
}
const flight = { value: 0 }
export function draw(day, altitude = 0) {
  lighting(day)
  flight.value = altitude
  ambient.intensity = [1.34, 1.93, 0.74, 0.34][day]
  ambient.color.set([0xfff3df, 0xf4f7ff, 0xffe3ce, 0xb2c2ff][day])
  skyMode.value = day
  sky.set([0xd1dbed, 0xadceff, 0xe18d67, 0x0d142b][day])
  const pos = camera.position
  lights.sort((a, b) => a.position.distanceToSquared(pos) - b.position.distanceToSquared(pos))
  door.rotation.y = 1.53 * (1 - T.MathUtils.smoothstep(Math.hypot(pos.x - 1278, pos.z - 1542), 113, 249))
  const cutoff = lights[14].position.distanceTo(pos)
  lights.forEach((l, i) => {
    l.visible = i < 14
    const spill = l.position.z > 752 ? 0.05 + 0.95 * T.MathUtils.smoothstep(pos.z, 640, 777) : 1
    l.intensity =
      l.userData.power * spill * T.MathUtils.smoothstep(cutoff - l.position.distanceTo(pos), 0, 66)
  })
  camera.updateMatrixWorld()
  for (const { obj, target, vp, normal, type } of reflectors) {
    obj.material.uniforms.day.value = [1.26, 1.64, 1, 0.72][day]
    if (
      (type === 'studio' && pos.z > 1240) ||
      (type === 'photo' && (pos.z < 680 || pos.z > 1130 || pos.x < 540))
    )
      continue
    if (type === 'glazing') {
      obj.visible = pos.z > 1548
      if (!obj.visible) continue
    }
    const distance = pos.clone().sub(obj.position).dot(normal)
    if (distance <= 0) continue
    if (type === 'vanity' && pos.distanceTo(obj.position) > 165) continue
    virtual.projectionMatrix.copy(camera.projectionMatrix)
    virtual.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    virtual.position.copy(pos).addScaledVector(normal, -2 * distance)
    virtual.up.copy(camera.up).reflect(normal)
    virtual.lookAt(camera.getWorldDirection(dir).reflect(normal).add(virtual.position))
    virtual.updateMatrixWorld()
    vp.multiplyMatrices(virtual.projectionMatrix, virtual.matrixWorldInverse)
    obj.visible = false
    if (type !== 'floor')
      renderer.clippingPlanes = [
        new T.Plane(normal, -obj.position.dot(normal) - (type === 'glazing' ? 32 : 0.1)),
      ]
    renderer.setRenderTarget(target)
    renderer.render(scene, virtual)
    renderer.clippingPlanes = []
    obj.visible = true
  }
  buffer.setSize(renderer.domElement.width, renderer.domElement.height)
  renderer.setRenderTarget(buffer)
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)
  renderer.render(post, ortho)
}

// Sample the emission at multiple scales, with a lower threshold for saturated red tubes.
const buffer = new T.WebGLRenderTarget(1, 1, {
  generateMipmaps: true,
  minFilter: T.LinearMipmapLinearFilter,
  type: T.HalfFloatType,
  samples: 2,
  depthTexture: new T.DepthTexture(1, 1),
})
const post = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
post.add(
  new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        flight,
        image: { value: buffer.texture },
        depth: { value: buffer.depthTexture },
        inverse: { value: camera.projectionMatrixInverse },
      },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D image;varying vec2 v;
 uniform sampler2D depth;
 uniform float flight;
 float seed(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float vapour(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(seed(i),seed(i+vec2(1,0)),f.x),mix(seed(i+vec2(0,1)),seed(i+1.),f.x),f.y);
 }
 float bank(vec2 p){
 float v=0.,w=.53;
 for(int j=0;j<6;j++){v+=w*vapour(p);p=mat2(1.62,1.29,-1.29,1.62)*p+8.;w*=.49;}
 return v;
 }
 uniform mat4 inverse;
 vec3 posAt(vec2 uv){
 vec4 p=inverse*vec4(uv*2.-1.,texture(depth,uv).r*2.-1.,1.);
 return p.xyz/p.w;
 }
 // Short-range screen-space contact shadows in plan units.
 float contact(){
 vec3 p=posAt(v);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(p.z < -1800.)return 1.;
 float ao=0.;
 vec2 u=vec2(.86,.51);
 vec2 scale=vec2(1.)/vec2(textureSize(depth,0))*clamp(4500./(-p.z),4.,84.);
 for(int i=1;i<=20;i++){
 u=mat2(-.737,.675,-.675,-.737)*u;
 vec3 d=posAt(v+u*scale*float(i)/20.)-p;
 float r=length(d);
 ao+=max(0.,dot(n,d)/max(.02,r)-.075)*(1.-smoothstep(2.,35.,r));
 }
 return max(.38,1.-ao*.156);
 }
 vec3 glow(float n){
 vec3 s=textureLod(image,v,n).rgb;
 return vec3(1.,.21,.12)*max(0.,s.g-.34)+vec3(1.,.004,.009)*max(0.,s.r-s.g*1.65-.135);
 }
 void main(){
 vec3 c=textureLod(image,v,0.).rgb;
 vec3 bloom=glow(2.)*.15+glow(3.)*.27+glow(4.)*.25+glow(5.)*.13;
 c=(c*contact()+bloom)*(1.06-.55*dot(v-.5,v-.5));
 if(flight>0.){
 vec2 ray=(v-.5)*vec2(inverse[0][0],inverse[1][1]);
 for(int j=0;j<4;j++){
 float layer=float(j);
 float t=flight-.12*layer;
 vec2 q=ray*(1.4+4.*max(t,0.))+vec2(layer*5.+t*1.5,t*.65);
 float density=bank(q);
 float a=smoothstep(.24,.72,density+flight*.31-.52+flight*.57+length(ray)*.23)*smoothstep(0.,.38,t);
 vec3 mist=mix(vec3(.116,.134,.20),vec3(1.,.78,.63),smoothstep(.16,.91,density+.14*v.x));
 c=mix(c,mist,a);
 }
 }
 // Filmic shoulder with a partial linear blend for the saturated LED cores.
 vec3 x=max(vec3(0.),c*1.13);
 vec3 film=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
 gl_FragColor=vec4(mix(c,film,.43),1.);
 #include <colorspace_fragment>
 }`,
    }),
  ),
)
