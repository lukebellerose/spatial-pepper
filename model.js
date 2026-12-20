import { cove, covePower } from './cove.js'
import { floorAO } from './fidelity.js'
import { rack } from './rack.js'
import { windows } from './dusk.js'
import { site } from './site.js'
import { frontage } from './facade.js'
import { lounge, cushion } from './lounge.js'
import { amenities } from './amenities.js'
import { display } from './millwork.js'
import * as T from './three.module.js'
import { H, S, walls, mats } from './plan.js'
export const scene = new T.Scene(),
  sky = new T.Color(),
  ambient = new T.HemisphereLight(0xffebe1, 0x916e71, 0.65)
scene.background = sky
scene.add(ambient)
let seed = 21
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(1, 1, 1, 24),
  orb = new T.SphereGeometry(1, 16, 12),
  plane = new T.PlaneGeometry()
const batches = new Map(),
  cache = new Map()
function mat(color, opts = {}) {
  const { specular, shininess = 20, ...maps } = opts
  const metalness = color === 0xb38252 ? 0.82 : color === 0x332e2f || color === 0xb89a7a ? 0.64 : 0
  const roughness =
    color === 0xb38252 ? 0.31 : Math.max(0.21, Math.min(0.92, 0.87 - Math.sqrt(shininess) * 0.069))
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...maps })
}
function solid(color) {
  return new T.MeshBasicMaterial({ color })
}
const coal = mat(0x201c20),
  black = mat(0x100f13),
  steel = mat(0x332e2f, { specular: 0x998477, shininess: 52 }),
  brass = mat(0xb38252),
  linen = mat(0x625453),
  porcelain = mat(0xe5dbd0),
  wall = mat(0x453637),
  red = solid(0xff4350),
  gold = solid(0xffdda4),
  white = solid(0xfff3cb)
function mesh(geo, m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
  if (typeof m === 'number') {
    if (!cache.has(m)) cache.set(m, mat(m))
    m = cache.get(m)
  }
  let obj = new T.Object3D()
  obj.position.set(x, y, z)
  obj.scale.set(w, h, d)
  obj.rotation.set(rx, ry, rz, 'YXZ')
  obj.updateMatrix()
  if (!batches.has(m)) batches.set(m, new Map())
  const group = batches.get(m)
  if (!group.has(geo)) group.set(geo, [])
  group.get(geo).push(obj.matrix)
}
const box = (...a) => mesh(cube, ...a),
  cyl = (m, x, y, z, r, h) => mesh(round, m, x, y, z, r, h, r),
  ball = (m, x, y, z, r, h = r, d = r) => mesh(orb, m, x, y, z, r, h, d)
function light(x, y, z, color, power, range) {
  let l = new T.PointLight(color, power, range, 2)
  l.userData.power = power
  l.position.set(x, y, z)
  scene.add(l)
  return l
}
function texture(draw, w = 512, h = 512) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  let t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function noise(c, w, h, a) {
  const im = c.getImageData(0, 0, w, h)
  for (let i = 0; i < im.data.length; i += 4) {
    let n = (random() - 0.5) * a
    for (let j = 0; j < 3; j++) im.data[i + j] += n
  }
  c.putImageData(im, 0, 0)
}
// Subtle plaster grain and ceiling-to-base occlusion.
wall.map = texture((c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  for (let [y, value] of [
    [0, 135],
    [0.1, 226],
    [0.45, 255],
    [0.87, 221],
    [1, 130],
  ])
    g.addColorStop(y, 'rgb(' + value + ',' + value + ',' + value + ')')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  noise(c, w, h, 32)
})
// Skim light at the recessed ceiling and soften intersections with the skirting.
wall.bumpMap = wall.map
wall.bumpScale = 0.045
wall.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 world;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;',
    )
  shader.uniforms.covePower = covePower
  shader.fragmentShader =
    'uniform float covePower; varying vec3 world;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float y=world.y;
 outgoingLight*=.58+.42*smoothstep(0.,39.,y);
 if(world.z>1220.&&world.x>745.){
 outgoingLight*=.58;
 outgoingLight+=vec3(.88,.003,.006)*exp(-abs(294.-y)/12.);
 }
 else if(world.z>754.){
 bool hall=(world.x>=233.&&world.z<=970.)||(world.x>=751.&&world.x<=969.&&world.z<=1206.);
 if(hall)outgoingLight+=vec3(.75,.004,.008)*covePower*exp(-abs(289.-y)/24.);
 else outgoingLight+=vec3(.25,.092,.028)*exp(-abs(291.-y)/18.);
 }
 else outgoingLight=outgoingLight*.48+vec3(.074,.001,.002)*exp(-abs(221.-y)/17.);
 #include <opaque_fragment>`,
    )
}
// Dark veined stone with mineral flecks and fine branching fractures.
const stone = texture(
  (c, w, h) => {
    c.fillStyle = '#322929'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 800; j++) {
      const x = random() * w,
        y = random() * h,
        r = random() * 132 + 3
      const g = c.createRadialGradient(x, y, 1, x, y, r)
      g.addColorStop(0, j % 2 ? '#f9d1ae0f' : '#120b0b28')
      g.addColorStop(1, '#160e0d00')
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (let j = 0; j < 350; j++) {
      let x = random() * w * 1.5 - w * 0.5,
        drift = 0.52 + random() * 0.58
      const major = j < 7
      if (major) x = [-408, -245, -85, 125, 265, 494, 765][j]
      c.beginPath()
      c.moveTo(x, 0)
      for (let y = 0; y < h; y += 2) {
        x += drift + Math.sin(y * 0.023 + j * 0.58) * 0.15 + (random() - 0.5) * 3.4
        c.lineTo(x, y)
      }
      c.lineWidth = major ? 2.25 : 0.72
      c.strokeStyle = major ? '#ffe5cfe0' : '#b09a8426'
      c.stroke()
    }
    noise(c, w, h, 39)
  },
  1024,
  1024,
)
const marble = mat(0xffffff, {
  map: stone,
  bumpMap: stone,
  bumpScale: 0.028,
  shininess: 82,
  specular: 0x846f63,
  emissive: 0x56413a,
  emissiveMap: stone,
})
function sign(str, x, y, z, w, h, angle = 0, color = '#ff2934') {
  const map = texture(
    (c, W, H) => {
      c.shadowColor = color
      c.shadowBlur = str === 'PEPPER' ? 19 : 36
      if (str === 'PEPPER') c.letterSpacing = '10px'
      c.strokeStyle = color
      c.fillStyle = color
      c.lineWidth = 9
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = (str === 'PEPPER' ? 'bold ' : str.length > 10 ? '200 ' : '') + '140px Helvetica Neue,Arial'
      for (let i = 0; i < (str === 'PEPPER' ? 2 : 4); i++) {
        if (str === 'chili')
          c.stroke(
            new Path2D(
              'M170 407 C268 282 379 403 520 198 C594 91 719 162 730 200 C747 277 592 383 448 371 Q243 341 170 407 M651 145 C742 130 770 12 695 74 C753 -4 830 84 727 188',
            ),
          )
        else c.fillText(str, W / 2, H / 2, W * 0.87)
      }
      c.shadowBlur = 0
      c.strokeStyle = '#ffefda'
      c.lineWidth = 3
      c.fillStyle = str === 'PEPPER' ? '#180f13' : '#fff3df'
      if (str === 'chili')
        c.stroke(
          new Path2D(
            'M170 407 C268 282 379 403 520 198 C594 91 719 162 730 200 C747 277 592 383 448 371 Q243 341 170 407 M651 145 C742 130 770 12 695 74 C753 -4 830 84 727 188',
          ),
        )
      else c.fillText(str, W / 2, H / 2, W * 0.87)
    },
    str === 'chili' ? 940 : str.length > 10 ? 2000 : 840,
    str === 'chili' ? 480 : 300,
  )
  mesh(plane, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), x, y, z, w, h, 1, angle)
}
const glowMap = texture((c, w, h) => {
  let g = c.createRadialGradient(256, 256, 0, 256, 256, 256)
  for (const [t, a] of [
    [0, 1],
    [0.15, 0.64],
    [0.5, 0.14],
    [1, 0],
  ])
    g.addColorStop(t, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
})
function wash(x, y, z, w, h, color, angle = 0, rx = 0, a = 0.6) {
  const m = new T.MeshBasicMaterial({
    map: glowMap,
    transparent: true,
    depthWrite: false,
    color,
    opacity: a,
    blending: color ? T.AdditiveBlending : T.NormalBlending,
  })
  mesh(plane, m, x, y, z, w, h, 1, angle, rx)
}
function shadow(x, z, w, d) {
  wash(x, 0.25, z, w, d, 0, 0, -Math.PI / 2, 0.93)
}
function led(x, y, z, w, h, d, m = red) {
  box(m, x, y, z, w, h, d)
  let col = m === red ? 0xff0011 : 0xff9844
  if (w > h && w > d) wash(x, y, z + 1, w * 1.32, 24, col)
  else if (h > d) wash(x, y, z + 1, 25, h * 1.35, col)
  else wash(x, y - 1, z, 26, d * 1.29, col, 0, Math.PI / 2)
}
const pi = Math.PI
// Reflected views are projected from the virtual camera. Rough concrete and dry paving distort the floor image.
export const reflectors = []
const aoMap = floorAO()
function reflector(x, y, z, w, h, angle, rx, type) {
  const obj = new T.Mesh(plane, new T.MeshBasicMaterial())
  obj.scale.set(w, h, 1)
  obj.rotation.set(rx, angle, 0, 'YXZ')
  obj.position.set(x, y, z)
  obj.updateMatrixWorld()
  const normal = new T.Vector3(0, 0, 1).applyQuaternion(obj.quaternion)
  const mirror = ['studio', 'photo', 'vanity'].includes(type)
  const target = new T.WebGLRenderTarget(1, 1, {
    generateMipmaps: !mirror,
    minFilter: mirror ? T.LinearFilter : T.LinearMipmapLinearFilter,
  })
  const vp = new T.Matrix4()
  obj.material = new T.ShaderMaterial({
    uniforms: {
      covePower,
      occlusion: { value: aoMap },
      vp: { value: vp },
      tex: { value: target.texture },
      day: { value: 1 },
    },
    vertexShader: `
 uniform mat4 vp;varying vec4 q;varying vec3 p;
 void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;q=vp*v;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader: `varying vec4 q;varying vec3 p;uniform sampler2D tex;uniform sampler2D occlusion;uniform float covePower;uniform float day;
 float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float valueNoise(vec2 x){
 vec2 t=fract(x),i=floor(x);t=t*t*(3.-2.*t);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),t.x),t.y);
 }
 void main(){vec2 uv=q.xy/q.w*.5+.5;
 ${
   type === 'floor'
     ? `
 bool outside=p.z>1540.||p.z<60.||p.x<145.||p.x>1356.;bool studio=p.z<750.&&!outside;

 float n=hash(floor(p.xz*2.))-.5;
 float clouds=.45*valueNoise(p.xz*.024)+.29*valueNoise(p.xz*.071)+.17*valueNoise(p.xz*.21)+.09*valueNoise(p.xz*.61);
 if(outside)n*=1.-.85*smoothstep(400.,2000.,distance(p,cameraPosition));
 float rough=outside?.0045:.0027;
 if(studio)clouds=clouds*.7+.3*valueNoise(p.xz*vec2(.19,.044));

 vec2 warp=vec2(n,(clouds-.5)*4.+n*.85)*rough;
 vec3 ref=textureLod(tex,uv+warp,outside?1.85:mix(1.8,3.9,clouds)).rgb;
 float grazing=1.-normalize(cameraPosition-p).y;
 vec3 base=studio?(.49+clouds*.86)*vec3(.072,.008,.007):vec3(.045,.034,.03)*(.53+clouds*.91);
 if(outside){
 float aggregate=valueNoise(p.xz*.67);
 float wear=valueNoise(p.xz*.005);
 base=vec3(.034,.034,.041)*(.38+clouds*.62+wear*.43+aggregate*.16+n*.15);
 base*=.73+.27*smoothstep(0.,180.,length(max(abs(p.xz-vec2(749.,800.))-vec2(1215.,747.),vec2(0.))));
 }
 if(outside&&p.z<1777.&&p.z>1540.&&abs(p.x-749.)<1290.){base+=vec3(.043,.036,.033)*(.5+clouds);base*=.5+.5*step(.84,min(mod(p.x,93.),mod(p.z,88.)));}
 float edge=studio?min(p.x-150.,1043.-p.x):min(p.x-756.,1346.-p.x);
 if(studio)base.r+=.16*exp(-max(0.,edge)/50.)+.055*pow(abs(cos((p.x-600.)*.012)),12.);
 if(p.z>1220.&&p.z<1540.)base.r+=.49*exp(-abs(p.z-1346.)/14.)*(1.-smoothstep(80.,135.,abs(p.x-1140.)));
 if(studio){
 base*=.57;
 base.r+=.15*exp(-abs(p.x-595.)/55.)*(.35+clouds);
 base.r+=1.35*exp(-abs(p.x-1037.)/14.)+.25*exp(-abs(p.x-188.)/24.);
 base.r+=.125*pow(abs(cos((p.x-596.)*.0116)),12.)*(.4+clouds);

 vec2 matDelta=abs(mod(p.xz-vec2(265.,222.)+vec2(43.75,93.75),vec2(87.5,187.5))-vec2(43.75,93.75));
 if(p.x>215.&&p.x<1022.&&p.z>120.&&p.z<688.)
 base*=.28+.72*smoothstep(0.,12.,length(max(matDelta-vec2(25.,75.),vec2(0.))));

 base.r+=.21*exp(-abs(p.z-726.)/65.)+.09*exp(-abs(p.z-410.)/167.);
 base*=.66+.34*smoothstep(0.,75.,min(748.-p.z,p.z-70.));
 }else if(!outside){
 base.r+=.42*exp(-abs(p.x-897.)/53.-abs(p.z-1249.)/66.)+.39*exp(-abs(p.x-1040.)/91.-abs(p.z-818.)/53.);
 if(p.z>1222.&&p.x>750.){
 base*=.25+.75*smoothstep(0.,44.,min(min(p.x-806.,1302.-p.x),min(p.z-1222.,1494.-p.z)));
 base*=.46+.54*smoothstep(0.,20.,length(max(abs(p.xz-vec2(905.,1388.))-vec2(46.),vec2(0.))));
 }
 if(p.x<750.&&p.z>930.)ref*=.34;
 if(p.z>757.&&((p.x>234.&&p.z<923.)||(p.x>756.&&p.x<956.&&p.z<1195.)))
 base.r+=.038*covePower;
 if(p.z>1222.&&p.x>750.){
 base+=vec3(.21,.093,.042)*exp(-abs(p.x-1338.)/45.);
 base+=vec3(.34,.001,.006)*exp(-abs(p.z-1487.)/18.)*(1.-smoothstep(1150.,1180.,p.x));
 base+=vec3(.31,.001,.006)*exp(-abs(p.x-805.4)/13.)*smoothstep(1267.3,1271.,p.z);
 base+=vec3(.085,.045,.018)*exp(-length((p.xz-vec2(1200.,1435.))/105.));
 }

 }else{
 if(p.z>1540.&&abs(p.x-749.)<1300.){
 base+=vec3(.09,.008,.005)*exp(-abs(p.x-1125.)/122.-abs(p.z-1560.)/90.);
 base+=vec3(.12,.058,.025)*exp(-abs(mod(p.x-143.+151.,303.)-151.)/54.-abs(p.z-1560.)/119.);
 }
 }
 if(outside)base=mix(base,vec3(.051,.042,.051),smoothstep(3600.,7900.,distance(cameraPosition,p)));
 if(!outside){
 float ao=texture2D(occlusion,p.xz/1600.).r;
 base*=mix(.32,1.,ao);
 ref*=mix(.55,1.,ao);
 if(p.z>1226.&&p.x>756.){
 vec2 pane=p.xz+vec2(.54,1.)*(1540.-p.z);
 float beam=(smoothstep(31.,39.,abs(mod(pane.x-749.+151.5,303.)-151.5)))*smoothstep(1280.,1536.,p.z);
 base+=vec3(.071,.046,.027)*beam*ao*smoothstep(.72,1.36,day);
 }
 }
 vec3 col=(base*(1.+n*(outside?.04:.13))+ref*(outside?0.:(.14+grazing*.38)*(1.32-clouds*.72)))*day;
 `
     : type === 'glazing'
       ? `
 // One projected image shared across the front bays, masked to clear glass.
 float x=abs(mod(p.x+463.,303.)-151.5);
 float y=min(abs(p.y-532.),abs(p.y-800.));
 if(x>101.||y>86.5)discard;
 float grazing=1.-abs(normalize(cameraPosition-p).z);
 vec3 col=textureLod(tex,uv,1.15).rgb*vec3(.54,.68,.89)*(.29+.51*grazing*grazing);
 `
       : 'vec3 col=textureLod(tex,uv,0.).rgb*vec3(.95,.937,.93)+vec3(.0006);'
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  })
  if (type === 'glazing') {
    obj.material.blending = T.AdditiveBlending
    obj.material.transparent = true
    obj.material.depthWrite = false
  }
  scene.add(obj)
  reflectors.push({ obj, target, vp, normal, type })
}
reflector(700, 0, 1000, 30000, 30000, 0, -pi / 2, 'floor')
reflector(749, 666, 1547.6, 2424, 450, 0, 0, 'glazing')
reflector(1041, 111, 410, 670, 202, -pi / 2, 0, 'studio')
reflector(1041, 121, 818, 124, 222, -pi / 2, 0, 'photo')
for (const [a, b, c, d] of walls) {
  if (a === 1346) continue // recessed display wall assembled in millwork.js
  box(wall, (a + c) / 2, H / 2, (b + d) / 2, c - a, H, d - b)
  box(black, (a + c) / 2, 5, (b + d) / 2, c - a + 1, 10, d - b + 1)
}
box(coal, 596, S + 4, 410, 901, 8, 682)
box(coal, 598, H + 4, 985, 904, 8, 470)
box(coal, 1050, H + 4, 1380, 608, 8, 320)
box(coal, 229, H + 4, 1377, 164, 8, 332)
function portal(x, z, w, height) {
  box(wall, x, (H + height) / 2, z, w, H - height, 11)
  for (let j of [-1, 1]) box(steel, x + (j * w) / 2, height / 2, z, 3, height, 12)
  box(steel, x, height, z, w, 4, 12)
}
portal(897, 752, 134, 182)
portal(697, 921, 78, 175)
for (let x of [352, 481]) portal(x, 973, 50, 175)
for (let i = 0; i < 5; i++) {
  let z = 1262 - i * 10,
    w = 184 - i * 20,
    h = 237 - i * 12
  for (let k of [-1, 1]) {
    box(coal, 897 + k * (w / 2 + 5), h / 2, z, 10, h, 10)
    led(897 + (k * w) / 2, h / 2, z + 5.3, 1.6, h, 1.6)
  }
  box(coal, 897, (300 + h) / 2, z, w, 300 - h, 10)
  led(897, h, z + 5.3, w, 1.6, 2)
}
light(899, 135, 1244, 0xff0311, 9200, 205)
// Lobby
for (let x of [766, 1338]) led(x, 295, 1380, 2, 2, 310)
for (let z of [1230, 1532]) led(1050, 295, z, 575, 2, 2)
for (let x of [855, 1075, 1250])
  for (let z of [1280, 1450]) {
    cyl(steel, x, 297, z, 6, 5)
    cyl(white, x, 294, z, 4, 2)
    light(x, 225, z, 0xffcb97, 12400, 321)
    wash(x, 213, 1227, 145, 239, 0xff9146, 0, 0, 0.075)
  }
sign('chili', 1143, 187, 1228, 137, 83)
box(black, 1142, 5, 1227, 390, 10, 1)
box(brass, 1142, 10.5, 1227, 390, 0.6, 1)

light(1141, 180, 1249, 0xff0011, 1120, 125)
light(1140, 128, 1421, 0xffcca0, 4850, 245)
mesh(cushion(200, 80, 50, 0.85), marble, 1140, 46, 1323, 1, 1, 1)
mesh(cushion(201, 3, 51, 0.5), marble, 1140, 87, 1323, 1, 1, 1)
box(black, 1140, 3, 1323, 197, 6, 47)
led(1140, 5, 1347, 198, 2, 2)
shadow(1140, 1320, 351, 120)
for (let x of [1078, 1202]) {
  cyl(coal, x, 40, 1267, 18, 6)
  cyl(steel, x, 20, 1267, 3, 40)
  box(coal, x, 59, 1250, 36, 39, 6)
}
mesh(cushion(46, 25, 3, 1.3), coal, 1106, 105, 1326, 1, 1, 1, 0, -0.12)
box(steel, 1106, 90, 1325, 20, 1.5, 12)
for (let x of [1184, 1193]) {
  cyl(steel, x, 95, 1320, 3.4, 13)
  cyl(brass, x, 102, 1320, 2, 3)
  box(brass, x, 104, 1320, 4, 1, 1)
}

for (let x of [1041, 1239]) box(brass, x, 4, 1323, 1, 1, 47)

box(steel, 1106, 93, 1326, 4, 10, 5)
function flowers(x, y, z) {
  cyl(steel, x, y + 13, z, 9, 26)
  for (let i = 0; i < 28; i++) {
    let a = random() * pi * 2,
      b = random() * 0.88,
      l = 35 + random() * 33
    mesh(
      round,
      brass,
      x + (Math.cos(a) * Math.sin(b) * l) / 2,
      y + 19 + (Math.cos(b) * l) / 2,
      z - (Math.sin(a) * Math.sin(b) * l) / 2,
      0.44,
      l,
      0.44,
      a,
      0,
      -b,
    )
    for (let j = 0.51; j <= 1; j += 0.046)
      ball(
        i % 3 ? brass : gold,
        x + Math.cos(a) * Math.sin(b) * l * j + random() * 6,
        y + 19 + Math.cos(b) * l * j,
        z - Math.sin(a) * Math.sin(b) * l * j,
        0.55 + random() * 0.68,
      )
  }
}
flowers(1210, 89, 1321)
function bottle(x, y, z) {
  cyl(steel, x, y + 10, z, 5, 20)
  cyl(brass, x, y + 19, z, 5.1, 1)
  cyl(black, x, y + 22, z, 3, 5)
  cyl(linen, x, y + 8, z, 5.05, 3)
  if (x > 1300) {
    box(porcelain, x - 5, y + 10, z, 0.22, 10, 3)
    for (let j = 0; j < 5; j++) box(black, x - 5.14, y + 8 + j, z, 0.1, 0.45, 2)
  }
}
display({
  box,
  cyl,
  mesh,
  ball,
  mat,
  light,
  random,
  round,
  steel,
  brass,
  black,
  coal,
  gold,
  linen,
  bottle,
  wall,
  texture,
  noise,
})
lounge({
  box,
  cyl,
  mesh,
  mat,
  texture,
  random,
  noise,
  light,
  wash,
  shadow,
  steel,
  black,
  brass,
  red,
  gold,
  coal,
  ball,
})
cove(scene)
const coveLights = [270, 534, 866].map((x) => light(x, 188, 863, 0xffc892, 24400, 325))
coveLights.push(light(868, 185, 1090, 0xffbf81, 15900, 230))
export function setCove(on) {
  covePower.value = Number(on)
  for (const lamp of coveLights) lamp.color.set(on ? 0xff9473 : 0xffc892)
}
setCove(true)
for (let x = 247; x < 535; x += 25)
  for (let i = 0; i < 3; i++) {
    let y = 38 + 58 * i
    box(coal, x, y, 776, 24.5, 57, 37)
    cyl(brass, x + 8, y, 796, 1.5, 5)
    box(linen, x, y + 18, 795, 6, 2, 1)
  }
box(black, 384, 17, 861, 144, 34, 29)
for (let i = 0; i < 4; i++) box(0x97613b, 384, 36, 848 + i * 8, 150, 4, 7)
shadow(384, 861, 242, 70)
amenities({
  box,
  cyl,
  ball,
  mesh,
  round,
  mat,
  texture,
  random,
  noise,
  light,
  wash,
  shadow,
  sign,
  reflector,
  portal,
  steel,
  black,
  coal,
  brass,
  porcelain,
  gold,
  red,
  linen,
  marble,
  wall,
})
for (let j = 0; j < 6; j++) {
  const w = 121 - j * 13,
    h = 216 - j * 22,
    x = 1040 - j * 0.2
  for (let k of [-1, 1]) {
    box(red, x, 121 + (k * h) / 2, 818, 1, 1.1, w)
    box(red, x, 121, 818 + (k * w) / 2, 1, h, 1.1)
  }
}
sign('PEPPER', 1037, 128, 818, 62, 24, -pi / 2)
light(995, 111, 824, 0xff0011, 7700, 192)
// Blackout drapery, mirror and equipment wall
box(coal, 596, 112, 69, 897, 225, 6)
for (let x = 154; x < 1043; x += 8) cyl(x % 16 === 2 ? coal : 0x33232a, x, 113, 78 + random() * 3, 5, 224)
sign('HOTTER THAN THE REST', 550, 137, 746, 362, 51, pi)
light(555, 140, 709, 0xff0510, 5600, 233)
for (let x of [310, 340, 579, 609, 850, 880]) {
  led(x, 223, 410, 2, 2, 672)
  wash(x, 221, 410, 55, 830, 0xff0015, 0, pi / 2, 0.32)
}
for (let x of [454, 735]) for (let z = 153; z < 731; z += 151) box(black, x, 222, z, 80, 4, 81)
const diffuser = solid(0xff8881)
for (const y of [9, 214]) {
  box(black, 1041, y, 410, 3, 5, 670)
  box(diffuser, 1039, y, 410, 1.2, 1.25, 668)
  wash(1038, y, 410, 960, 23, 0xff000b, -pi / 2, 0, 0.84)
}
box(coal, 1036, 220, 410, 14, 8, 672)
wash(1023, 224, 410, 76, 943, 0xff000c, 0, pi / 2, 0.86)

for (let z = 80; z < 748; z += 95) box(steel, 1039, 112, z, 1, 201, 0.42)
for (let z of [223, 470, 662]) for (let x of [243, 611, 961]) light(x, 160, z, 0xff0912, 13300, 356)
const matPad = cushion(50, 2.5, 150, 1),
  block = cushion(20, 10, 12, 1.2)
const rubber = mat(0x221719, { shininess: 8, specular: 0x120e0e, bumpMap: wall.map, bumpScale: 0.042 })
const seam = mat(0x5d4344)
for (let [x, z] of mats) {
  mesh(matPad, rubber, x, 1.45, z, 1, 1, 1)
  for (const j of [-1, 1]) box(seam, x + 23.8 * j, 2.73, z, 0.23, 0.07, 143)
  box(seam, x - 16, 2.74, z + 69, 9, 0.08, 1)
  for (const j of [-6, 6]) for (const k of [-6, 6]) box(steel, x + 18 + j, 10, z + 63 + k, 0.7, 14, 0.7)

  shadow(x, z, 100, 233)
  mesh(block, coal, x, 7.7, z + 61, 1, 1, 1)
  bottle(x + 18, 2.8, z + 63)
  for (let j = 0; j < 5; j++)
    for (const k of [-1, 1]) {
      box(steel, x + 18, 4 + j * 2.7, z + 63 + 7 * k, 14, 0.48, 0.48)
      box(steel, x + 18 + 7 * k, 4 + j * 2.7, z + 63, 0.48, 0.48, 14)
    }
}
rack({ box, cyl, mesh, ball, mat, texture, black, coal, steel, wall, solid, cushion, round })
sign('EXIT', 294, 196, 89, 51, 24)
// Concept facade. Keep the plan's single entry and transom grid.
const brick = texture((c, w, h) => {
  c.fillStyle = '#4b3932'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 32; i++)
    for (let j = -1; j < 11; j++) {
      let v = random() * 42
      c.fillStyle = 'rgb(' + (111 + v) + ',' + (52 + v * 0.7) + ',' + (32 + v * 0.54) + ')'
      let x = j * 51.2 + (i % 2) * 25.6
      c.fillRect(x, i * 16, 50, 15)
      c.fillStyle = '#d78c6c'
      c.fillRect(x, i * 16, 50, 1)
    }
  noise(c, w, h, 54)
})
brick.repeat.set(13, 3)
box(
  mat(0xffffff, { map: brick, bumpMap: brick, bumpScale: 0.72, emissiveMap: brick, emissive: 0x837675 }),
  749,
  680,
  1510,
  2450,
  600,
  51,
)
box(coal, 749, 341, 1543, 2450, 92, 28)
for (let y of [299, 311, 378, 389]) box(steel, 749, y, 1560, 2450, 5, 8)
const pane = windows()
site({ box, cyl, mesh, mat, brick, pane, steel, coal, black, gold, porcelain, random, shadow })
for (let x = -463; x <= 1961; x += 303) {
  let bay = x + 151.5
  box(coal, x, 151, 1544, 54, 302, 32)
  box(steel, x, 150, 1561, 42, 287, 5)
  for (let y of [18, 274, 291]) box(black, x, y, 1562, 59, 8, 12)
  box(black, x, 178, 1568, 15, 65, 11)
  wash(x, 155, 1569, 107, 301, 0xffab5c, 0, 0, 0.21)
  for (let a of [-4, 0, 4]) box(gold, x + a, 178, 1575, 3, 50, 3)
  wash(x, 178, 1576, 76, 153, 0xff8a3e, 0, 0, 0.32)
  wash(x, 397, 1537, 110, 294, 0xff8835, 0, 0, 0.9)
  if (x === 1961) continue
  for (let y of [532, 800]) {
    box(black, bay, y, 1539, 213, 187, 9)
    box(pane, bay, y, 1545, 202, 173, 4)
    for (let k of [-1, 1]) {
      box(black, bay + k * 34, y, 1549, 5, 177, 7)
      box(black, bay, y + k * 29, 1549, 204, 5, 7)
    }
    box(steel, bay, y - 94, 1545, 226, 9, 18)
  }
  if (x !== 749 && x !== 1052) box(0x191a22, bay, 151, 1535, 251, 302, 10)
  for (let j of [-40, 40]) box(steel, bay + j, 150, 1543, 5, 300, 10)
  for (let y of [4, 32, 229, 289]) if (x !== 1052 || y > 50) box(steel, bay, y, 1543, 250, 6, 11)
}
box(steel, 1278, 228, 1544, 80, 7, 12)
// The hinged entry opens toward the lot.
const glass = new T.MeshPhongMaterial({
  color: 0x64809c,
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
  specular: 0x99bbdd,
  shininess: 34,
})
box(glass, 901, 144, 1540, 248, 286, 1)
box(glass, 1159, 144, 1540, 160, 286, 1)
export const door = new T.Group()
door.position.set(1326, 0, 1547)
scene.add(door)
for (const [x, y, z, w, h, d, m] of [
  [-41, 114, 0, 82, 226, 1, glass],
  [-41, 4, 0, 82, 8, 5, steel],
  [-41, 224, 0, 82, 6, 5, steel],
  [-80, 114, 0, 4, 227, 6, steel],
  [-2, 114, 0, 4, 227, 6, steel],
  [-72, 106, 5, 2, 66, 3, brass],
]) {
  let part = new T.Mesh(cube, m)
  part.position.set(x, y, z)
  part.scale.set(w, h, d)
  door.add(part)
}
frontage({
  box,
  cyl,
  mesh,
  mat,
  texture,
  random,
  noise,
  light,
  wash,
  shadow,
  steel,
  black,
  brass,
  gold,
  coal,
  ball,
  plane,
})
sign('PEPPER', 1125, 344, 1565, 332, 117)
light(1125, 346, 1591, 0xff0005, 12000, 235)
for (let x of [749, 1052, 1355]) light(x, 175, 1615, 0xffb071, 7300, 236)
// Reveal lighting and hardware
for (let x of [302, 415, 570, 692, 832, 940]) {
  cyl(gold, x, 298, 852, 4, 3)
  wash(x, 296, 852, 46, 46, 0xffb470, 0, pi / 2, 0.11)
}
for (let z of [958, 1090, 1144]) {
  cyl(white, 869, 298, z, 4, 4)
  wash(958, 203, z, 109, 204, 0xff974a, -pi / 2, 0, 0.45)
}
for (const y of [186, 8]) {
  box(red, 384, y, 798, 298, 2, 2)
  wash(384, y, 799.1, 373, 48, 0xff0011, 0, 0, 0.72)
}
wash(384, 0.6, 800, 368, 50, 0xff0011, 0, -pi / 2, 0.52)

for (let x of [749, 1052, 1355]) wash(x, 177, 1579, 72, 153, 0xffa452, 0, 0, 0.15)
for (let x of [325, 595, 864]) wash(x, 207, 746, 189, 230, 0xff0011, pi, 0, 0.23)
for (let x of [1055, 1210]) wash(x, 197, 1227, 121, 238, 0xffb860, 0, 0, 0.08)
for (let z of [226, 381, 530, 677]) wash(188, 137, z, 154, 295, 0xff0610, pi / 2, 0, 0.028)
// Trim and concealed perimeter strips
for (let k of [-1, 1]) {
  box(black, 1050 + k * 271, 285, 1380, 29, 12, 317)
  box(red, 1050 + k * 256, 292, 1380, 1.3, 1.5, 304)
  wash(1050 + k * 255, 299, 1380, 91, 458, 0xff0315, 0, pi / 2, 0.87)
  box(black, 1050, 285, 1380 + k * 145, 520, 12, 27)
  box(red, 1050, 292, 1380 + k * 131, 512, 2, 1)
  wash(1050, 299, 1380 + k * 134, 765, 82, 0xff0315, 0, pi / 2, 0.95)
}
for (let x of [310, 340, 579, 609, 850, 880]) box(solid(0xff9898), x, 221.8, 410, 0.8, 0.55, 670)
for (let x of [454, 735])
  for (let z = 153; z < 731; z += 151) {
    box(steel, x, 221, z, 82, 2, 83)
    box(black, x, 219, z, 79, 2, 80)
  }
for (let x of [853, 1075, 1250]) for (let z of [1280, 1450]) wash(x, 291, z, 39, 39, 0xffb462, 0, pi / 2, 0.9)
for (let [m, group] of batches)
  for (let [geo, matrices] of group) {
    const obj = new T.InstancedMesh(geo, m, matrices.length)
    matrices.forEach((a, i) => obj.setMatrixAt(i, a))
    if (!m.transparent && m.isMeshStandardMaterial) {
      obj.receiveShadow = true
      obj.castShadow = true
    }
    scene.add(obj)
  }
export const lights = scene.children.filter((o) => o.isPointLight)
