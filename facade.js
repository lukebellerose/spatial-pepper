import * as T from './three.module.js'
// Exterior concept surrounds the two measured tenant bays. Street and upper floors are illustrative.
export function frontage({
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
}) {
  const pi = Math.PI
  const coping = mat(0x383238, { emissive: 0x07070a, specular: 0x8a7359 })
  const bronze = mat(0x66503b, { emissive: 0x0f0905, specular: 0xb39254 })
  const fired = [0x84422d, 0xa54c30, 0xb2674b, 0x79412d, 0x894433].map((color) =>
    mat(color, { emissive: 0x0f0502 }),
  )
  const choose = () => fired[Math.floor(random() * fired.length)]
  // Raised jambs, soldier courses, projecting sills and cornice shadow lines.
  for (let x = -463; x <= 1961; x += 303) {
    const bay = x + 151.5
    for (const k of [-1, 1]) {
      box(coping, x + k * 24, 148, 1565, 3, 251, 6)
      box(bronze, x + k * 20, 151, 1564, 1, 250, 1)
      box(black, x + k * 7, 177, 1577, 1.6, 55, 1)
      box(bronze, x, 177 + k * 26, 1574, 17, 2, 12)
      if (x + k * 26 > -480 && x + k * 26 < 1980) box(coping, x + k * 26, 346, 1559, 3, 66, 6)
      for (let h of [35, 266]) box(coping, x, h, 1565, 49, 3, 4)
      if (x + k * 124 > -463 && x + k * 124 < 1961)
        for (let z of [1537, 1549]) box(black, x + k * 124, 148, z, 4, 298, 7)
    }
    for (let h of [7, 24, 279, 285]) box(bronze, x, h, 1568, 58, 1, 2)
    for (let y = 398; y < 956; y += 6.3) {
      let offset = Math.floor((y - 398) / 6.3) % 2 ? 4 : 0
      for (let dx of [-10, 10]) box(choose(), x + dx + offset, y, 1540, 19.6, 5.82, 10 + random())
    }
    if (x < 1961)
      for (let y of [532, 800]) {
        for (let k of [-1, 1]) {
          box(coping, bay + k * 103, y, 1550, 5, 184, 15)
          for (let j = 0; j < 29; j++) box(choose(), bay + k * 116, y - 88 + j * 6.3, 1540, 18, 5.87, 11)
        }
        box(coping, bay, y - 99, 1547, 231, 6, 27)
        box(black, bay, y + 91, 1546, 213, 9, 17)
        for (let j = -17; j <= 17; j++) box(choose(), bay + j * 6.1, y + 105, 1541, 5.6, 19, 13)
      }
    if (x !== 749 && x !== 1052 && x < 1961) {
      const boutique = texture((c, w, h) => {
        c.fillStyle = '#13141b'
        c.fillRect(0, 0, w, h)
        for (let i = 0; i < 14; i++) {
          const r = random() * w,
            g = c.createLinearGradient(r - 45, 0, r + 45, 0)
          g.addColorStop(0, '#230f0a11')
          g.addColorStop(0.5, '#d57e3860')
          g.addColorStop(1, '#180c0300')
          c.fillStyle = g
          c.fillRect(r - 45, 50 + random() * 57, 92, 398)
        }
        for (let i = 0; i < 17; i++) {
          c.fillStyle = '#1a1312'
          c.fillRect(random() * w, 96, random() * 11, 440)
          c.fillStyle = '#e8a05a'
          c.fillRect(random() * w, 98 + random() * 54, 6, 3)
        }
        for (let i = 0; i < 6; i++) {
          let a = random() * w
          c.fillStyle = '#241c18'
          c.fillRect(a, 348, 70, 177)
          c.fillStyle = '#ffcb87'
          c.fillRect(a, 348, 70, 2)
        }
        c.fillStyle = '#170f10'
        c.fillRect(0, 456, w, 56)
        c.filter = 'blur(4px)'
        c.drawImage(c.canvas, 0, 0)
      })
      box(
        mat(0x463525, { emissiveMap: boutique, emissive: 0xb79d8b, map: boutique }),
        bay,
        140,
        1541,
        246,
        279,
        1,
      )
      for (let j of x === 446 || x === 1355 ? [-55, 53] : [0]) {
        box(bronze, bay + j, 225, 1542, 1, 86, 1)
        box(gold, bay + j, 183, 1542, 4, 7, 1)
        wash(bay + j, 179, 1542.8, 74, 121, 0xff964f, 0, 0, 0.17)
      }
      for (let k of [0, 1, 2]) box(steel, bay, 22 + 27 * k, 1542, 235, 4, 2)
    }
    // Projecting storefront surrounds and illuminated foot of brick piers.
    box(coal, x, 399, 1551, 22, 7, 23)
    box(gold, x, 403, 1548, 14, 1, 8)
    wash(x, 412, 1553, 78, 245, 0xff7d31, 0, 0, 0.8)
    if (x < 1961) for (let k of [-1, 1]) box(steel, bay + k * 118, 288, 1547, 12, 14, 14)
  }
  for (let y of [309, 375, 393, 675, 927, 952, 962, 978])
    box(coping, 749, y, y < 400 ? 1561 : 1542, 2452, 5, 21)
  for (let x = -450; x < 1961; x += 75) box(black, x, 341, 1557.6, 1.25, 60, 1)
  for (let x of [861, 941, 1163, 1243]) {
    box(coping, x, 148, 1550, 2, 290, 3)
    box(bronze, x + 2, 149, 1550, 0.65, 289, 1)
  }
  for (let x of [901, 1204]) for (let y of [232, 284]) box(coping, x, y, 1550, 248, 2, 2)
  // Reveals and sidewalk
  for (let x = -480; x <= 1980; x += 93) {
    box(coping, x, 0.2, 1660, 0.43, 0.5, 231)
    box(steel, x, 0.4, 1775, 92.5, 1, 7)
  }
  for (let x of [551, 1550]) {
    box(black, x, 27, 1624, 110, 53, 90)
    for (let i = -8; i <= 8; i++) box(coping, x + i * 6.15, 28, 1670, 4.8, 53, 3)
    for (let k of [-1, 1]) box(bronze, x + k * 54, 54, 1624, 3, 3, 91)
    for (let i = 0; i < 550; i++) {
      let a = random() * pi * 2,
        r = random() * 41,
        l = 22 + random() * 52
      mesh(
        blade,
        i % 5 === 0 ? brass : olive,
        x + Math.cos(a) * r,
        51 + l * 0.41,
        1624 - Math.sin(a) * r,
        1.25,
        l,
        1,
        a,
        0,
        -r * 0.016,
      )
    }
    wash(x, 68, 1674, 146, 134, 0xff9935, 0, 0, 0.64)
    light(x, 83, 1680, 0xffae4d, 6660, 200)
  }
  // Planting strips along the lot, beyond the walkable approach
  for (const x of [-570, 2110]) {
    box(steel, x, 8, 2050, 182, 16, 1330)
    box(wood, x, 17, 2050, 166, 3, 1310)
    for (let i = 0; i < 350; i++)
      mesh(
        leaf,
        olive,
        x + random() * 123 - 62,
        43,
        random() * 1300 + 1400,
        25,
        13 + random() * 39,
        19,
        random() * pi,
      )
  }
  for (let i = 0; i < 35; i++) {
    const x = 2500 + random() * 2850
    const z = 450 + random() * 640
    cyl(wood, x, 73, z, 5, 146)
    for (let j = 0; j < 24; j++)
      mesh(
        leaf,
        leaves[j % 4],
        x + random() * 114 - 57,
        104 + random() * 122,
        z + random() * 52,
        36,
        55,
        38,
        random() * pi,
      )
  }
  for (let x of [-550, 2110]) {
    let z = x === -550 ? 2265 : 2360
    cyl(steel, x, 11, z, 90, 22)
    cyl(black, x, 23, z, 84, 4)
    cyl(wood, x, 170, z, 9, 305)
    for (let k = 0; k < 13; k++) {
      let a = random() * 2 * pi,
        r = 50 + random() * 80
      mesh(
        branch,
        wood,
        x + (Math.cos(a) * r) / 2,
        244,
        z - (Math.sin(a) * r) / 2,
        3,
        Math.hypot(r, 168),
        3,
        a,
        0,
        -Math.atan(r / 168),
      )
      for (let j = 0; j < 270; j++) {
        let b = random() * 2 * pi,
          d = Math.sqrt(random()) * 83
        mesh(
          leaf,
          leaves[j % 4],
          x + Math.cos(a) * r + Math.cos(b) * d,
          322 + random() * 126 - d * 0.44,
          z - Math.sin(a) * r + Math.sin(b) * d,
          4,
          9,
          5,
          a,
          b,
          random() * pi,
        )
      }
    }
    wash(x, 93, z + 20, 77, 201, 0xffa345, 0, 0, 0.15)
    for (let j = 0; j < 135; j++)
      mesh(leaf, leaves[j % 4], x + random() * 320 - 160, 1, z + random() * 360 - 180, 4, 1, 6, random() * pi)
  }
}
const blade = new T.ConeGeometry(1, 1, 4),
  leaf = new T.OctahedronGeometry(1),
  branch = new T.CylinderGeometry(0.55, 1, 1, 7)
const olive = new T.MeshPhongMaterial({ color: 0x8a7024 }),
  wood = new T.MeshPhongMaterial({ color: 0x4a3630 })
const leaves = [0xb76517, 0x825422, 0xce8924, 0x563820].map(
  (color) => new T.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.16 }),
)
