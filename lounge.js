import * as T from './three.module.js'

// Bevels are computed in plan units before instancing so the seam radius stays constant.
const shapes = new Map()
export function cushion(w, h, d, r, bulge = 0) {
  const key = [w, h, d, r, bulge].join()
  if (shapes.has(key)) return shapes.get(key)
  const g = new T.BoxGeometry(w, h, d, 14, 14, 14),
    p = g.attributes.position
  const core = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r),
    v = new T.Vector3(),
    base = new T.Vector3()
  const normal = g.attributes.normal
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    base.copy(v).clamp(core.clone().negate(), core)
    const n = v.sub(base).normalize()
    const t =
      bulge *
      Math.max(0, 1 - base.x ** 2 / ((w * w) / 4) - base.z ** 2 / ((d * d) / 4) - base.y ** 2 / ((h * h) / 4))
    base.addScaledVector(n, r + t)
    p.setXYZ(i, base.x, base.y, base.z)
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  shapes.set(key, g)
  return g
}

export function lounge({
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
}) {
  const pi = Math.PI
  const weave = texture((c, w, h) => {
    c.fillStyle = '#aa978e'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < w; i += 3) {
      c.fillStyle = '#38272235'
      c.fillRect(i, 0, 1, h)
      c.fillRect(0, i, w, 1)
    }
    noise(c, w, h, 98)
  })
  const leather = mat(0x75676b, {
    map: weave,
    bumpMap: weave,
    bumpScale: 0.065,
    shininess: 9,
    specular: 0x342623,
  })
  // Red spill along the concealed strip above the backrest.
  leather.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float altitude;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n altitude=(instanceMatrix*vec4(position,1.)).y;',
      )
    shader.fragmentShader =
      'varying float altitude;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
  float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.38)*(.17+sheen*.44);
  outgoingLight+=diffuseColor.rgb*vec3(2.3,.015,.035)*exp(-abs(78.-altitude)/11.);
  #include <opaque_fragment>`,
      )
  }
  const welt = mat(0x372626, { shininess: 13 })
  const wood = mat(0x291d1b, { shininess: 32 })
  const pillow = (m, x, y, z, w, h, d, r, a = 0, tilt = 0) =>
    mesh(cushion(w, h, d, r), m, x, y, z, 1, 1, 1, a, tilt)
  function banquette(x, z, a, width, trim = 0) {
    const local = (dx, y, dz) => [
      x + Math.cos(a) * dx + Math.sin(a) * dz,
      y,
      z - Math.sin(a) * dx + Math.cos(a) * dz,
    ]
    box(wood, ...local(0, 17, 10), width, 29, 26, a)
    box(wood, ...local(0, 27, 0), width, 4, 48, a)
    box(wood, ...local(0, 5, 0), width, 4, 48, a)
    box(wood, ...local(width * 0.5 - 1, 15, 0), 2, 23, 48, a)
    box(black, ...local(0, 15, -4), width - 3, 18, 4, a)
    box(steel, ...local(0, 14, -12), 1.5, 21, 23, a)
    box(red, ...local(trim / 2, 4, a === 0 ? -25 : -24.4), width - trim, 1.2, 1, a)
    pillow(leather, ...local(0, 35, -5), width - 0.55, 12, 39, 3.5, a)
    pillow(welt, ...local(0, 32, -5), width - 0.25, 0.65, 39.4, 0.29, a)
    pillow(leather, ...local(0, 56, 17), width - 0.44, 43, 11, 3.6, a, -0.108)
    pillow(welt, ...local(0, 56, 17), width - 0.22, 43.3, 0.85, 0.39, a, -0.108)
    // The window exposes the back of the bench. Carry the diffuser over
    // the dark cap and along the rear plinth, clear of the glazing.
    box(black, ...local(0, 77, 23), width, 1.5, 3, a)
    box(red, ...local(0, 78.4, 23), width, 1.4, 3.6, a)
    if (a === 0) box(red, ...local(0, 4, 24.5), width, 1.4, 1, a)
    shadow(x, z, 72, 73)
  }
  for (let i = 0; i < 8; i++) banquette(828 + i * 45.45, 1512, 0, 45.45)
  for (const y of [4, 78.4]) wash(987, y, 1537.4, 364, 16, 0xff0011, 0, 0, 0.65)
  // End the toe strip at the first portal LED (x 805, z 1267.3).
  const portalTrim = 1267.3 - (1280 - 46.8 / 2)
  for (let i = 0; i < 6; i++) banquette(781, 1280 + i * 46.8, -pi / 2, 46.8, i === 0 ? portalTrim : 0)
  for (let z of [1311, 1457]) {
    light(804, 106, z, 0xff0011, 1660, 106)
    wash(757, 95, z, 211, 84, 0xff0011, pi / 2, 0, 0.42)
  }
  for (let x of [833, 976, 1116]) light(x, 101, 1495, 0xff0011, 1430, 114)
  for (let x of [880, 930])
    for (let z of [1362, 1412]) {
      pillow(black, x, 4, z, 40, 7, 40, 3)
      pillow(leather, x, 21, z, 49, 30, 49, 7)
      pillow(welt, x, 33, z, 49.2, 0.8, 49.2, 0.35)
      pillow(leather, x, 36, z, 49, 10, 49, 4.8)
      shadow(x, z, 102, 105)
    }
  // Removable tray on one of the four plan squares leaves the aisle clear.
  cyl(steel, 880, 42, 1362, 21, 2)
  cyl(wood, 880, 43, 1362, 20, 1)
  cyl(brass, 880, 50, 1362, 5, 13)
  const leaf = new T.OctahedronGeometry(1, 1)
  for (let i = 0; i < 37; i++) {
    let a = random() * pi * 2,
      r = 2 + random() * 9
    mesh(
      leaf,
      i % 4 ? brass : gold,
      880 + Math.cos(a) * r,
      65 + random() * 10 - r * 0.53,
      1362 + Math.sin(a) * r,
      1.2,
      3.6,
      1.3,
      a,
      0.4,
      random(),
    )
    mesh(
      newStem,
      brass,
      880 + Math.cos(a) * r * 0.5,
      60,
      1362 + Math.sin(a) * r * 0.5,
      0.18,
      14,
      0.18,
      -a,
      0,
      -Math.atan(r / 14),
    )
  }
  const rib = mat(0x563e32, { shininess: 22 })
  for (let i = 0; i < 45; i++) box(rib, 757.6, 185, 1273 + i * 5.7, 3, 212, 3.8)
  for (let z of [1320, 1463]) {
    box(black, 761, 170, z, 6, 57, 12)
    for (let j of [-3, 0, 3]) box(gold, 766, 170, z + j, 3, 42, 2)
    light(783, 166, z, 0xffb06a, 2380, 128)
    wash(768, 170, z, 99, 175, 0xff9745, pi / 2, 0, 0.54)
  }
}
const newStem = new T.CylinderGeometry(1, 1, 1, 6)
