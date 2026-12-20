import * as T from './three.module.js'

// A proposed 12-inch recess behind the lobby finish plane. Returns close the cavity.
export function display({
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
}) {
  const pi = Math.PI
  const amber = mat(0x99765d, {
    map: texture((c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      for (const [t, v] of [
        [0, '#ffefcc'],
        [0.09, '#ecae71'],
        [0.26, '#9e6243'],
        [0.8, '#47342b'],
        [1, '#231919'],
      ])
        g.addColorStop(t, v)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      noise(c, w, h, 11)
    }),
    emissive: 0x281306,
  })
  amber.emissiveMap = amber.map
  amber.emissive.set(0xf5c6a2)
  const fabric = mat(0x433c41, { map: wall.map, shininess: 7 })
  const leaf = mat(0x77722f)
  box(wall, 1376, 150, 1380, 9, 300, 312)
  for (let z of [1233, 1522]) box(wall, 1358, 150, z, 27, 300, z === 1233 ? 15 : 32)
  box(wall, 1358, 278, 1374, 28, 44, 268)
  box(black, 1371, 130, 1374, 1, 260, 268)
  const intervals = [
    [44, 91, 1244, 1504],
    [91, 138, 1244, 1406],
    [138, 205, 1244, 1406],
    [91, 205, 1406, 1504],
    [205, 254, 1244, 1504],
  ]
  // Open between jambs, with shelf edges inside the finished surface.
  for (const [bottom, top, a, b] of intervals) {
    const z = (a + b) / 2
    box(amber, 1370, (bottom + top) / 2, z, 1, top - bottom, b - a)
    box(coal, 1358, top, z, 24, 2.3, b - a)
    box(brass, 1346, top, z, 1, 0.6, b - a)
    box(gold, 1349, top - 1.6, z, 1.5, 1.45, b - a - 2)
    light(1341, top - 9, z, 0xffcc96, 2950, 116)
  }
  for (let z of [1242, 1506]) box(steel, 1359, 129, z, 27, 259, 4)
  box(coal, 1359, 43, 1374, 26, 3, 262)
  box(gold, 1348, 3, 1374, 1, 1, 258)
  for (let z of [1264, 1304, 1344, 1444, 1484]) box(coal, 1347, 23, z, 2, 37, 39)
  // Cooler under the counter
  box(steel, 1368, 23, 1394, 2, 38, 59)
  box(
    new T.MeshPhongMaterial({ color: 0x465059, transparent: true, opacity: 0.36 }),
    1345.8,
    23,
    1394,
    1,
    33,
    54,
  )
  box(gold, 1348, 38, 1394, 1, 0.6, 54)
  for (let z of [1374, 1387, 1400, 1413]) bottle(1352, 7, z)
  box(brass, 1344, 24, 1416, 2, 23, 1.3)
  for (let z of [1261, 1277, 1293, 1309, 1325, 1341]) bottle(1354, 93, z)
  for (let z of [1259, 1276, 1293]) bottle(1354, 140, z)
  for (let [y, z] of [
    [45, 1273],
    [45, 1323],
    [207, 1365],
    [207, 1456],
  ]) {
    for (let i = 0; i < 5; i++) {
      box(fabric, 1357, y + 3 + i * 6, z, 19, 5.6, 41)
      mesh(round, fabric, 1357, y + 3 + i * 6, z + 20, 2.8, 19, 2.8, 0, 0, pi / 2)
      box(linen, 1347.3, y + 3 + i * 6, z - 10, 0.4, 5.4, 2)
    }
  }
  for (let z of [1396, 1410, 1460, 1474]) {
    box(black, 1355, 62, z, 14, 34, 29, 0.27)
    mesh(new T.TorusGeometry(7, 0.7, 6, 18), brass, 1354, 79, z, 1, 1, 1, pi / 2)
  }
  // Draped tanks, with separate neck and arm openings.
  mesh(round, brass, 1355, 199, 1403, 1.1, 197, 1.1, 0, pi / 2)
  const shape = new T.Shape()
  shape.moveTo(-17, 0)
  shape.lineTo(-13, 32)
  shape.quadraticCurveTo(-6, 34, -10, 47)
  shape.lineTo(-6, 48)
  shape.bezierCurveTo(-4, 35, 4, 35, 6, 48)
  shape.lineTo(10, 47)
  shape.quadraticCurveTo(6, 34, 13, 32)
  shape.lineTo(17, 0)
  shape.quadraticCurveTo(0, -2, -17, 0)
  const tank = new T.ExtrudeGeometry(shape, {
    depth: 1,
    bevelSize: 0.65,
    bevelThickness: 0.55,
    bevelSegments: 3,
  })
  const attr = tank.attributes.position
  for (let i = 0; i < attr.count; i++)
    attr.setZ(i, attr.getZ(i) + 1.25 * Math.sin(attr.getX(i) * 0.68) * (1 - attr.getY(i) / 58))
  tank.computeVertexNormals()
  for (let z of [1329, 1340, 1352, 1365, 1377, 1425, 1436, 1447, 1462, 1476]) {
    let long = z > 1400
    cyl(brass, 1354, 195, z, 0.65, 10)
    for (let k of [-1, 1]) mesh(round, brass, 1354 - k * 3, 190, z + k * 5, 1.15, 15, 1.15, -0.55, k * 1.08)
    mesh(tank, fabric, 1354, long ? 110 : 142, z, 1, long ? 1.63 : 1, 1, -1.06)
  }
  cyl(coal, 1356, 214, 1277, 10, 15)
  const newLeaf = new T.OctahedronGeometry(1, 0)
  for (let j = 0; j < 27; j++) {
    const z = 1278 + random() * 34 - 17,
      l = 5 + random() * 19
    for (let i = 0; i < l; i++)
      mesh(
        newLeaf,
        leaf,
        1341 + Math.max(0, 8 - i) * 2 + random() * 4,
        229 - i * 2.6,
        z + Math.sin(i) * 3,
        1,
        3.2,
        1.7,
        random() * pi,
        random(),
        random(),
      )
  }
}
