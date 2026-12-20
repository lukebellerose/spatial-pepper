import * as T from './three.module.js'
// 3-ONE, May leasing set pp.3,4,7. Register center grid at Stair 2,
// then continue A3's 303-unit bays. Non-tenant elevations are inferred.
export function site({
  box,
  cyl,
  mesh,
  mat,
  brick,
  pane,
  steel,
  coal,
  black,
  gold,
  porcelain,
  random,
  shadow,
}) {
  const pi = Math.PI
  const masonry = mat(0xffffff, {
    map: brick,
    bumpMap: brick,
    bumpScale: 0.65,
    emissive: 0x775959,
    emissiveMap: brick,
  })
  const stone = mat(0xb0a599),
    trim = mat(0x454347),
    roof = mat(0x574f50, { specular: 0x161417 })
  const side = brick.clone()
  side.repeat.x = 8
  const returns = mat(0xffffff, { map: side, emissiveMap: side, emissive: 0x78635e })
  box(coal, 749, 347, 793, 2440, 78, 1480)
  box(roof, 749, 967, 797, 2448, 34, 1506)
  // Low parapet, membrane seams, rooftop units and vents
  for (let k of [-1, 1]) {
    box(trim, 749, 986, 798 + k * 747, 2452, 25, 12)
    box(trim, 749 + k * 1220, 986, 798, 14, 25, 1500)
  }
  for (let x = -450; x < 1960; x += 110) box(steel, x, 984, 800, 2, 1, 1475)
  for (let x of [-180, 418, 1020, 1619]) {
    box(trim, x, 992, 696, 160, 18, 197)
    box(stone, x, 1020, 696, 145, 49, 180)
    for (let z of [651, 743]) {
      cyl(black, x, 1046, z, 37, 4)
      for (let i = -4; i <= 4; i++) box(trim, x + 7 * i, 1049, z, 3, 2, 55)
    }
    for (let j = 0; j < 6; j++) box(steel, x, 1004 + j * 6, 787, 125, 3, 2)
    cyl(steel, x, 1015, 1105, 21, 66)
    cyl(trim, x, 1051, 1105, 30, 8)
  }
  for (const [cx, cz, a, count] of [
    [749, 56, pi, 8],
    [-464, 798, -pi / 2, 5],
    [1962, 798, pi / 2, 5],
  ]) {
    const w = count === 8 ? 303 : 296
    function panel(m, x, y, z, b, h, d) {
      box(m, cx + x * Math.cos(a) + z * Math.sin(a), y, cz - x * Math.sin(a) + z * Math.cos(a), b, h, d, a)
    }
    panel(count === 8 ? masonry : returns, 0, 681, -10, count * w + 26, 597, 24)
    panel(coal, 0, 155, -6, count * w + 15, 310, 19)
    for (let y of [14, 281, 305, 378, 390, 675, 930, 975]) panel(steel, 0, y, 11, count * w + 30, 7, 23)
    for (let i = 0; i < count; i++) {
      const x = w * (i - (count - 1) / 2)
      for (let y of [532, 800]) {
        panel(black, x, y, 6, 215, 185, 10)
        panel(pane, x, y, 14, 202, 173, 4)
        for (let k of [-1, 1]) {
          panel(black, x + k * 34, y, 18, 5, 175, 6)
          panel(black, x, y + k * 29, 18, 204, 5, 6)
        }
        panel(trim, x, y - 95, 15, 229, 9, 26)
      }
      panel(pane, x, 148, 9, 247, 249, 4)
      for (let j of [-40, 40]) panel(black, x + j, 150, 15, 6, 260, 9)
      panel(black, x, 224, 15, 250, 5, 9)
      for (let k of [-1, 1]) {
        panel(steel, x + (k * w) / 2, 149, 9, 46, 285, 21)
        panel(gold, x + (k * w) / 2, 175, 21, 6, 43, 2)
        panel(count === 8 ? masonry : returns, x + (k * w) / 2, 683, 5, 23, 548, 16)
      }
    }
  }
  // Corner cover on north return
  box(steel, 1875, 297, 1549, 489, 17, 555)
  for (let x of [1660, 2090])
    for (let z of [1795, 1306])
      if (z > 1549 || x > 1965) {
        box(black, x, 146, z, 12, 292, 12)
        box(stone, x, 32, z, 31, 64, 31)
      }
  for (let i = 0; i < 18; i++) box(0x856147, 1874, 287, 1550 + i * 15, 476, 4, 11)
  // Court: two low retail volumes, one gabled and the other with arched openings
  for (let x of [1520, -603]) {
    box(stone, x, 186, -2080, 1134, 372, 2740)
    box(trim, x, 377, -2080, 1185, 24, 2800)
    const k = x > 0 ? -1 : 1
    if (x > 0) {
      for (let j of [-1, 1]) box(coal, x + 211 * j, 516, -2080, 511, 21, 2800, 0, 0, -j * 0.56)
      box(steel, x, 478, -2080, 630, 208, 2730)
    }
    for (let z = -3100; z < -720; z += 664) {
      box(black, x + k * 571, 133, z, 16, 235, 497)
      if (x < 0)
        mesh(new T.CylinderGeometry(1, 1, 1, 40), black, x + k * 571, 125, z, 189, 18, 248, 0, 0, pi / 2)
      for (let i = -3; i <= 3; i++) box(trim, x + k * 581, 132, z + 66 * i, 6, 235, 5)
      box(trim, x + k * 581, 182, z, 6, 5, 504)
    }
    box(black, x, 146, -703, 612, 281, 15)
    for (let j = -3; j <= 3; j++) box(trim, x + 79 * j, 144, -692, 6, 284, 9)
  }
  // Context beyond the parcel is simplified massing for depth and scale.
  for (const k of [-1, 1]) {
    const verge = 749 + k * 3160
    box(trim, verge, 3, 400, 218, 6, 8620)
    for (let j = 0; j < 11; j++) {
      const z = -3650 + j * 781
      const height = 195 + random() * 348
      box(trim, verge + k * 528, height / 2, z, 694, height, 748)
      box(coal, verge + k * 528, height, z, 705, 10, 760)
      for (let f = 105; f < height - 35; f += 162) {
        box(black, verge + k * 178, f, z, 6, 82, 645)
        for (let n = -4; n <= 4; n++) box(steel, verge + k * 172, f, z + n * 71, 8, 85, 8)
      }
    }
    for (let j = 0; j < 25; j++) {
      const z = j * 340 - 3660
      cyl(coal, verge, 112, z, 7, 224)
      for (let h = 0; h < 14; h++)
        mesh(
          shrub,
          canopy[h % 3],
          verge + random() * 154 - 77,
          205 + random() * 131,
          z + random() * 157 - 78,
          76,
          93,
          76,
          random() * pi,
        )
      shadow(verge, z, 428, 422)
    }
    for (let i = 0; i < 27; i++) {
      let x = -3500 + i * 310,
        h = 103 + random() * 255
      box(trim, x, h / 2, 800 + k * 5340, 310, h, 491)
      for (let u = -1; u <= 1; u++) box(coal, x + u * 82, 86, 800 + k * 5090, 58, 120, 12)
    }
  }
  // Painted bays, pedestrian edge, curbed planters and drive aisles
  const paint = mat(0xc5bfb4, { emissive: 0x39332c })
  for (let x = -450; x <= 1800; x += 225) {
    cyl(steel, x, 36, 1735, 4.5, 72)
    cyl(black, x, 2, 1735, 7, 3)
    cyl(gold, x, 69, 1735, 4.6, 2.5)
    shadow(x, 1735, 45, 48)
  }
  for (let [x, z, n] of [
    [-450, 2010, 10],
    [-900, 3110, 12],
    [-400, 3590, 10],
    [-400, 4110, 10],
    [1800, 4110, 14],
    [-900, 4890, 26],
  ]) {
    for (let j = 0; j <= n; j++) box(paint, x + j * 225, 0.45, z, 6, 0.7, 450)
    box(paint, x + n * 112.5, 0.5, z + (z === 2010 || z === 4110 ? -224 : 224), 225 * n, 1, 6)
  }
  for (let [x, z, w, d] of [
    [-520, 3110, 130, 458],
    [1910, 3110, 145, 473],
    [1700, 3860, 236, 892],
    [-671, 3860, 132, 902],
    [2450, 3940, 164, 322],
  ]) {
    box(stone, x, 6, z, w, 12, d)
    box(0x37392a, x, 13, z, w - 18, 4, d - 18)
    for (let j = 0; j < 75; j++) {
      const xx = x + (random() - 0.5) * (w - 35),
        zz = z + (random() - 0.5) * (d - 40)
      mesh(shrub, j % 2 ? 0x56522a : 0x394125, xx, 24, zz, 21, 15 + random() * 34, 22, random() * pi)
    }
    cyl(steel, x, 189, z, 4, 357)
    box(trim, x, 368, z, 95, 8, 21)
    for (let a of [-33, 33]) box(gold, x + a, 363, z, 29, 2, 19)
  }
}
const shrub = new T.IcosahedronGeometry(1, 0)

const canopy = [0x5a4127, 0x674325, 0x463321]
