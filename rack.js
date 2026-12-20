import * as T from './three.module.js'
// Stay inside the 38-unit A3 equipment strip. Returns project past the shelving.
export function rack({
  box,
  cyl,
  mesh,
  ball,
  mat,
  texture,
  black,
  coal,
  steel,
  wall,
  solid,
  cushion,
  round,
}) {
  const pi = Math.PI
  const lining = mat(0x251319, {
    emissive: 0xffffff,
    emissiveMap: texture((c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      for (const [p, v] of [
        [0, '#ff7373'],
        [0.045, '#ff1720'],
        [0.24, '#b20312'],
        [0.75, '#520008'],
        [1, '#160305'],
      ])
        g.addColorStop(p, v)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      const shade = c.createLinearGradient(0, 0, w, 0)
      for (const p of [0, 1]) shade.addColorStop(p, '#100000a0')
      for (const p of [0.12, 0.88]) shade.addColorStop(p, '#10000000')
      c.fillStyle = shade
      c.fillRect(0, 0, w, h)
    }),
  })
  const edge = solid(0xff7676)
  for (const z of [117, 709]) box(wall, 169, 112, z, 38, 224, 74)
  for (const y of [4, 216]) box(wall, 169, y, 414, 38, y === 4 ? 8 : 18, 520)
  const foam = mat(0x211c22, { shininess: 8, specular: 0x231919, bumpMap: wall.map, bumpScale: 0.05 })
  const vinyl = mat(0x23161c, { shininess: 26, specular: 0x412b2a })
  // Red rim catches the rear shelf strips on curved rubber and metal.
  for (const m of [foam, vinyl])
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);
 outgoingLight+=vec3(.30,.005,.007)*rim;
 #include <opaque_fragment>`,
      )
    }
  const end = new T.TorusGeometry(1, 0.062, 6, 28)
  const towel = cushion(29, 7, 35, 3.3)
  const weights = new T.CylinderGeometry(1, 1, 1, 6)
  const leaf = new T.OctahedronGeometry(1, 1)
  for (let i = 0; i < 4; i++) {
    const z = 219 + i * 130
    for (const d of [-65, 65]) box(black, 167, 107, z + d, 32, 200, 2.4)
    const levels = i % 2 ? [9, 58, 113, 156, 206] : [9, 55, 90, 118, 156, 206]
    for (const [j, y] of levels.entries()) {
      box(coal, 167, y, z, 34, 2.6, 128)
      if (!j) continue
      const last = levels[j - 1]
      box(lining, 151, (last + y) / 2, z, 1, y - last - 2, 127)
      box(edge, 179, y - 1.8, z, 2, 1, 125)
    }
    for (const d of [-41, 0, 41]) ball(vinyl, 168, 177, z + d, 19.6)
    for (const d of [-41, 0, 41])
      for (let k = 0; k < 5; k++) {
        const y = (i % 2 ? 115 : 120) + 3.5 + 7 * k
        if (y < 154) mesh(towel, foam, 168 + (k % 2), y, z + d, 1, 1, 1)
      }
    if (i % 2) {
      for (let j = -4; j <= 4; j++) {
        cyl(foam, 169, 85, z + j * 13.5, 6.45, 50)
        for (const h of [63, 106]) cyl(vinyl, 169, h, z + j * 13.5, 6.55, 1)
      }
    } else {
      for (const y of [63, 98])
        for (let j = -2; j <= 2; j++) {
          const a = z + j * 24
          mesh(round, steel, 171, y, a, 2, 23, 2, 0, 0, pi / 2)
          for (const side of [-1, 1]) mesh(weights, foam, 171 + side * 9, y, a, 6.5, 6, 6.5, 0, 0, pi / 2)
        }
    }
    for (let j = -3; j <= 3; j++) {
      if (i % 2 === 0) cyl(foam, 169, 32, z + j * 17, 8, 42)
      else
        for (const y of [18, 33, 48]) {
          mesh(round, foam, 168, y, z + j * 17, 7, 30, 7, 0, 0, pi / 2)
          for (const r of [6, 4, 2]) mesh(end, vinyl, 183.2, y, z + j * 17, r, r, 1, pi / 2)
        }
    }
    if (i === 2)
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 10 + j * 2; k++) {
          const z0 = z + 13 * Math.sin(j * 4) + 4 * Math.sin(k + j)
          mesh(
            leaf,
            j % 2 ? 0x504020 : 0x64532b,
            186 + Math.cos(k) * 4,
            193 - k * 4,
            z0,
            2,
            5,
            3,
            k,
            j,
            0.7 * Math.cos(k),
          )
        }
  }
}
