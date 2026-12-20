import * as T from './three.module.js'

// A3 dimensions govern the room shells. Fixtures, cladding and lighting are design studies.
export function amenities({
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
}) {
  const pi = Math.PI
  const tileMap = texture((c, w, h) => {
    c.fillStyle = '#907b6b'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 3400; i++) {
      c.fillStyle = random() > 0.5 ? '#fff6cc08' : '#160c0611'
      c.fillRect(random() * w, random() * h, random() * 200, random() * 3)
    }
    noise(c, w, h, 25)
  })
  const tile = mat(0xd8cec9, { map: tileMap, bumpMap: tileMap, bumpScale: 0.16, shininess: 21 })
  const oakMap = texture((c, w, h) => {
    c.fillStyle = '#83604a'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1000; i++) {
      c.fillStyle = random() > 0.5 ? '#3a1c0f39' : '#ffdb972f'
      c.fillRect(random() * w, random() * h, random() * 3, random() * 380)
    }
    noise(c, w, h, 12)
  })
  const oak = mat(0xffe0bc, { map: oakMap }),
    towel = mat(0xbda392, { map: wall.map }),
    chrome = mat(0xb89a7a, { specular: 0xffd19f, shininess: 40 })
  const screen = new T.MeshPhongMaterial({
    color: 0xa7c7c8,
    opacity: 0.16,
    transparent: true,
    depthWrite: false,
    shininess: 60,
  })
  const dark = mat(0x39312c)
  function panel(x, z, w, height = 216, side = false) {
    const cols = Math.ceil(w / 44),
      dx = w / cols
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < 4; j++) {
        const a = (i + 0.5) * dx - w / 2
        box(
          tile,
          x + (side ? 0 : a),
          (height * (j + 0.5)) / 4,
          z + (side ? a : 0),
          side ? 1 : dx - 0.45,
          height / 4 - 0.44,
          side ? dx - 0.45 : 1,
        )
      }
  }
  function roll(x, y, z) {
    mesh(round, towel, x, y, z, 5, 20, 5, 0, 0, pi / 2)
    for (let k of [-1, 1]) mesh(round, linen, x + k * 8, y, z, 5.13, 0.65, 5.13, 0, 0, pi / 2)
  }
  function seating(x, z, side) {
    for (let i = 0; i < 10; i++) box(oak, x - 33.3 + i * 7.4, 38, z, 7, 4, 31)
    for (const k of [-1, 1]) box(steel, x + k * 29, 18, z, 3, 36, 26)
    box(red, x, 34, z + side * 13, 69, 0.85, 1.2)
    wash(x, 19, z - side * 13, 91, 61, 0xff0011, side > 0 ? 0 : pi, 0, 0.62)
    shadow(x, z, 128, 69)
    for (let i = 0; i < 3; i++) box(towel, x + 19, 42.5 + i * 4.5, z, 23, 4.3, 19)
    roll(x + 19, 59, z)
  }
  function cove(x, z, w, d) {
    for (const k of [-1, 1]) {
      box(coal, x + k * (w / 2 - 5), 272, z, 9, 9, d)
      box(red, x + k * (w / 2 - 10), 277, z, 1, 1, d)
      box(coal, x, 272, z + k * (d / 2 - 5), w, 9, 9)
      box(red, x, 277, z + k * (d / 2 - 10), w, 1, 1)
    }
    wash(x, 299, z, w * 1.5, d * 1.6, 0xff0011, 0, pi / 2, 0.8)
    cyl(gold, x, 296, z, 3, 4)
  }
  function hooks(x, z, dir) {
    for (let k of [-18, 0, 18]) {
      cyl(brass, x + k, 144, z, 1.6, 6)
      box(brass, x + k, 142, z - dir * 3, 2, 2, 7)
    }
    for (let k = -4; k <= 4; k++)
      box(linen, x - 18 + k * 1.55, 114 + Math.abs(k), z - dir * (1.5 + Math.cos(k * 2)), 2, 54, 2.4)
  }
  function verticalStrip(x, y, z, height, side) {
    box(red, x, y, z, 1, height, 1.2)
    wash(x + side * 0.6, y, z, 19, height * 1.24, 0xff0011, side * pi / 2, 0, 0.52)
  }
  function jamb(x, z, side, n) {
    box(wall, x, 238, z, 9, 124, 50)
    box(steel, x, 175, z, 12, 3, 54)
    for (let k of [-1, 1]) box(steel, x, 87, z + 25 * k, 11, 174, 2)
    box(brass, x, 174, z, 12, 1, 50)
    sign(n, x - side * 6, 192, z, 35, 17, (-side * pi) / 2, '#e9bf89')
  }
  for (let [i, z] of [1145, 1035, 925].entries()) {
    jamb(963, z, 1, '0' + (i + 1))
    cove(1005, z + 16, 76, 99)
    seating(1005, z + (i === 0 ? 42 : 47), -1)
    for (let k = 0; k < 14; k++) box(oak, 1005 + (k - 6.5) * 5.3, 114, z + (i === 0 ? 58 : 63), 4.9, 227, 3)
    box(red, 1005, 202, z + (i === 0 ? 55 : 60), 75, 1.2, 1)
    wash(1005, 192, z + (i === 0 ? 55 : 60), 102, 106, 0xff0011, pi)
    hooks(1005, z + (i === 0 ? 49 : 54), -1)
    panel(1041, z + 16, 98, 222, true)
    box(brass, 1039, 110, z + 5, 2, 163, 41)
    reflector(1037, 110, z + 5, 38, 160, -pi / 2, 0, 'vanity')
    for (let k of [-1, 1]) verticalStrip(1036, 110, z + 5 + k * 20, 158, -1)
    light(996, 160, z + 14, 0xffd09f, 6500, 155)
  }
  function shower(x, z, side, deep = false) {
    const d = deep ? 125 : 75
    const back = z - side * (d / 2 - 2)
    box(dark, x, 1, z, 74, 2, d)
    for (let k = -2; k <= 2; k++) box(tile, x + 14.5 * k, 2, z, 14.1, 1, d - 1)
    box(steel, x, 2.6, back + side * 9, 56, 1, 3)
    panel(x, back, 75)
    panel(x - 36, z, d, 216, true)
    if (!deep) panel(x + 36, z, d, 216, true)
    box(red, x, 214, back + side * 2, 72, 1, 2)
    wash(x, 197, back + side * 2, 123, 111, 0xff0011, side > 0 ? 0 : pi)
    cyl(steel, x, 244, z, 1.1, 111)
    cyl(chrome, x, 189, z, 13, 2)
    for (let j = -4; j <= 4; j++)
      for (let k = -4; k <= 4; k++)
        if (j * j + k * k < 22) cyl(coal, x + 2.5 * j, 187.8, z + 2.5 * k, 0.42, 0.48)
    const y = back + side * 5
    cyl(chrome, x - 10, 124, y, 1.2, 90)
    for (let h of [84, 164]) box(steel, x - 10, h, y, 3, 3, 9)
    cyl(chrome, x - 7, 147, y + side * 3, 2, 19)
    ball(steel, x - 7, 157, y + side * 4, 5, 6, 2)
    for (let h of [81, 93]) mesh(round, chrome, x + 6, h, y, 4, 7, 4, 0, pi / 2)
    box(coal, x + 19, 113, y, 26, 2, 10)
    for (let k of [12, 20, 28]) {
      cyl(steel, x + k, 121, y, 3, 14)
      cyl(brass, x + k, 130, y, 1, 4)
      cyl(linen, x + k, 119, y, 3.1, 4)
    }
    light(x, 176, z, 0xffdfba, 5100, 136)
    if (!deep) {
      box(screen, x + 24, 89, z + side * 36, 25, 178, 1)
      box(brass, x + 12, 89, z + side * 36, 1, 178, 1)
      box(steel, x, 180, z + side * 36, 75, 2, 2)
    }
  }
  for (let [i, z] of [825, 1048, 1196].entries()) {
    const side = i === 1 ? 1 : -1
    jamb(230, z, -1, 'S' + (i + 1))
    cove(188, z - side * 18, 74, 167)
    const seat = [776, 1096, 1147][i]
    seating(188, seat, -side)
    hooks(188, seat + side * 10, -side)
    verticalStrip(152, 127, z, 135, 1)
    panel(151, z, 61, 216, true)
    light(193, 147, z, 0xffbc85, 6300, 126)
    shower(188, [895, 981, 1265][i], side)
  }
  portal(271, 1307, 66, 175)
  // Two stacked washer/dryer pairs with the round doors facing the corridor.
  for (let z of [1341, 1401])
    for (let y of [41, 116]) {
      box(porcelain, 184, y, z, 62, 74, 57)
      box(coal, 216, y + 25, z, 2, 13, 55)
      box(steel, 217, y + 25, z - 10, 1, 6, 20)
      for (let k = 0; k < 4; k++) box(gold, 218, y + 25, z - 15 + k * 3, 1, 2, 1)
      for (let [r, depth, m] of [
        [21, 4, steel],
        [18, 5, black],
        [15, 6, dark],
        [13, 7, coal],
      ])
        mesh(round, m, 215, y - 5, z, r, depth, r, 0, 0, pi / 2)
      mesh(round, chrome, 218, y + 25, z + 14, 4, 2, 4, 0, 0, pi / 2)
    }
  for (let h of [64, 118, 170]) {
    box(oak, 163, h, 1481, 24, 3, 101)
    box(red, 175, h - 2, 1481, 1, 1, 95)
    for (let z of [1452, 1482, 1512]) for (let y of [4, 10, 16]) box(towel, 163, h + y, z, 23, 5, 25)
  }
  for (let h of [146, 191]) {
    box(oak, 297, h, 1436, 24, 3, 94)
    for (let z of [1406, 1436, 1466]) roll(295, h + 7, z)
  }
  box(porcelain, 283, 13, 1510, 48, 26, 47)
  box(coal, 283, 26, 1510, 41, 1, 40)
  cyl(chrome, 306, 48, 1510, 1.5, 44)
  box(chrome, 297, 69, 1510, 19, 2, 2)
  box(steel, 229, 112, 1536, 151, 222, 3)

  light(251, 165, 1414, 0xffe0b8, 13700, 205)
  cove(234, 1424, 140, 220)
  // Revolved ceramic profiles include inner faces and a rolled lip.
  function ceramic(points) {
    return new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      48,
    )
  }
  const sink = ceramic([
    [0, 0],
    [8, 0],
    [10, 1],
    [12, 3],
    [13, 7],
    [13, 8],
    [12.5, 8.5],
    [11.6, 8.5],
    [11, 7.8],
    [10, 4],
    [8, 2],
    [0, 1.5],
  ])
  const bowl = ceramic([
    [0, 0],
    [10, 0],
    [10, 12],
    [11, 18],
    [15, 26],
    [16, 32],
    [15.7, 35],
    [12.8, 35],
    [11.6, 33],
    [10, 27],
    [7, 22],
    [0, 21],
  ])
  function basin(x, z, dir) {
    box(marble, x, 71, z, 33, 7, 45)
    box(oak, x, 50, z, 30, 35, 43)
    box(red, x, 32, z, 30, 1, 41)
    wash(x, 0.6, z, 67, 77, 0xff0011, 0, -pi / 2, 0.48)
    mesh(sink, porcelain, x, 74, z, 1, 1, 1.27)
    cyl(chrome, x, 76, z, 1.6, 0.4)
    cyl(chrome, x - dir * 13, 86, z, 1.2, 23)
    box(chrome, x - dir * 9, 97, z, 10, 2, 2)
    cyl(chrome, x - dir * 4, 95, z, 1.1, 5)
    const mx = x - dir * 14
    box(brass, mx, 139, z, 1, 78, 46)
    reflector(mx + dir, 139, z, 43, 75, (dir * pi) / 2, 0, 'vanity')
    for (let k of [-1, 1]) verticalStrip(mx + dir * 2, 139, z + k * 22, 73, dir)
    light(x + dir * 16, 143, z, 0xffddaf, 3850, 95)
  }
  function toilet(x) {
    shadow(x, 1101, 87, 103)
    mesh(bowl, porcelain, x, 0, 1097, 1, 1, 1.34)
    ball(dark, x, 24, 1097, 8, 0.4, 10)
    mesh(new T.TorusGeometry(1, 0.16, 10, 42), porcelain, x, 38, 1096, 14, 19, 10, 0, pi / 2)
    box(porcelain, x, 48, 1126, 33, 49, 14)
    box(porcelain, x, 73, 1126, 35, 3, 16)
    cyl(chrome, x, 75, 1125, 3, 1)
  }
  for (let [x, b, dir] of [
    [352, 395, -1],
    [479, 438, 1],
    [699, 544, 1],
  ]) {
    const accessible = x === 699
    toilet(x)
    basin(b, accessible ? 964 : 1004, dir)
    if (!accessible) panel(x + dir * 12, 1136, 92)
    if (!accessible) panel(b - dir * 16, 1058, 156, 207, true)
    cove(x + dir * 10, 1057, 91, 149)
    light(x, 163, 1051, 0xffe2c5, 11300, 172)
    box(red, x, 206, 1134, accessible ? 90 : 79, 1, 1)
    wash(x, 181, 1133, 131, 125, 0xff0011, pi)
    const side = accessible ? 733 : x - dir * 45
    mesh(round, towel, side, 62, 1081, 5, 10, 5, 0, pi / 2)
    box(steel, side, 62, 1087, 13, 2, 2)
    box(chrome, side, 62, 1081, 1, 1, 14)
  }
  panel(673, 1136, 139)
  shower(562, 1073, 1, true)
  for (let i = 0; i < 6; i++) box(oak, 568, 41, 1096 + i * 6, 51, 4, 5)
  box(steel, 568, 26, 1127, 42, 29, 4)
  box(steel, 568, 35, 1116, 42, 5, 24)
  box(chrome, 671, 89, 1131, 121, 2.8, 3)
  box(chrome, 740, 89, 1062, 3, 3, 141)
  for (let z of [999, 1129]) box(chrome, 743, 89, z, 7, 4, 4)
  light(635, 156, 1044, 0xffdda1, 7200, 186)
  // Locker counter, bottle fillers, rolled mats and separate towel return
  box(marble, 646, 72, 775, 181, 5, 37)
  box(oak, 646, 36, 774, 180, 68, 34)
  for (let x of [590, 626, 662, 698]) box(black, x, 36, 792, 1, 68, 1)
  box(steel, 590, 75, 776, 44, 2, 26)
  box(coal, 590, 76, 776, 39, 1, 22)
  cyl(chrome, 590, 86, 763, 1.6, 26)
  box(chrome, 590, 99, 769, 3, 3, 13)
  box(red, 647, 153, 761, 169, 2, 2)
  wash(647, 132, 762, 230, 133, 0xff0011)
  for (let z of [944, 987]) {
    box(steel, 758, 99, z, 6, 76, 39)
    box(black, 762, 99, z, 3, 58, 30)
    box(red, 765, 126, z, 2, 1, 26)
    cyl(chrome, 767, 122, z, 2, 8)
    box(steel, 767, 70, z, 15, 3, 32)
  }
  box(coal, 772, 77, 1062, 33, 154, 99)
  for (let y of [12, 49, 86, 123]) {
    box(oak, 774, y, 1062, 36, 2, 98)
    for (let j = -1; j <= 1; j++) mesh(round, linen, 778, y + 14, 1062 + j * 28, 12, 32, 12, 0, 0, pi / 2)
  }
  box(oak, 781, 39, 1162, 50, 78, 74)
  box(black, 781, 79, 1162, 40, 2, 61)
  sign('TOWELS', 807, 55, 1162, 49, 15, pi / 2, '#eac494')
}
