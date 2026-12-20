import { walls } from './plan.js'
export const obstacles = [
  ...walls,
  [1043, 70, 1356, 1226],
  [310, 1138, 756, 1540],
  [780, 1534, 1244, 1551],
  [1324, 1534, 1356, 1551],
  [750, 1195, 853, 1266],
  [941, 1195, 1044, 1266],
  [756, 1024, 805, 1202],
  [233, 754, 535, 798],
  [310, 843, 460, 879],
  [150, 70, 1043, 87],
  [150, 70, 188, 748],
  [1038, 70, 1044, 888],
  [1345, 1220, 1378, 1538],
  [149, 1310, 219, 1430],
  [150, 1430, 176, 1533],
  [284, 1388, 309, 1484],
  [757, 920, 770, 1015],
  [557, 757, 738, 793],
  [200, 770, 220, 790],
  [380, 981, 412, 1027],
  [421, 981, 455, 1027],
  [524, 941, 560, 986],

  [756, 1266, 806, 1539],
  [806, 1487, 1172, 1539],
  [855, 1337, 955, 1437],
  [1039, 1297, 1241, 1349],
  [1059, 1246, 1097, 1285],
  [1183, 1246, 1221, 1285],
  [1342, 1225, 1346, 1539],
  ...[1187, 1082, 972].map((z) => [969, z - 16, 1042, z + 16]),
  ...[859, 1017, 1229].map((z) => [199, z - 1, 225, z + 1]),
  [542, 1093, 594, 1137],
  [258, 1485, 309, 1538],
  [330, 1080, 375, 1138],
  [456, 1080, 501, 1138],
  [674, 1080, 724, 1138],
  [151, 757, 225, 792],
  [151, 1080, 225, 1118],
  [151, 1127, 225, 1163],
  [149, 1480, 210, 1539],
]
// XZ camera clearance in plan units. Low mats and shower thresholds can be crossed.
export function clear(x, z) {
  if (z < 77 || z > 1529 || x < 157 || x > 1339 || (x > 1036 && z < 1233) || (x > 303 && x < 763 && z > 1131))
    return false
  for (const [a, b, c, d] of obstacles) if (x > a - 7 && x < c + 7 && z > b - 7 && z < d + 7) return false
  return true
}
function visible(a, b) {
  if (!clear(...b)) return false
  const dx = b[0] - a[0] || 1e-9,
    dz = b[1] - a[1] || 1e-9
  for (const [x, z, r, t] of obstacles) {
    const x0 = (x - 7 - a[0]) / dx,
      x1 = (r + 7 - a[0]) / dx,
      z0 = (z - 7 - a[1]) / dz,
      z1 = (t + 7 - a[1]) / dz
    if (Math.max(0, Math.min(x0, x1), Math.min(z0, z1)) < Math.min(1, Math.max(x0, x1), Math.max(z0, z1)))
      return false
  }
  return true
}
const width = 232,
  size = width * 265,
  grid = new Uint8Array(size)
const cell = (i) => [6 * (i % width), 6 * Math.floor(i / width)]
for (let i = 0; i < size; i++) grid[i] = +clear(...cell(i))
// Breadth first search. Snap taps on fixtures to the closest reachable floor.
export function route(start, end) {
  if (!clear(...start)) return []
  if (visible(start, end)) return [end]
  const prev = new Int32Array(size),
    queue = new Int32Array(size)
  let head = 0,
    tail = 0,
    best = 0,
    dist = Infinity
  const origin = Math.round(start[0] / 6) + width * Math.round(start[1] / 6)
  for (let j = -1; j <= 1; j++)
    for (let k = -1; k <= 1; k++) {
      const i = origin + j * width + k
      if (grid[i] && visible(start, cell(i))) {
        queue[tail++] = i
        prev[i] = -1
      }
    }
  while (head < tail) {
    const i = queue[head++],
      [x, z] = cell(i),
      d = (x - end[0]) ** 2 + (z - end[1]) ** 2
    if (d < dist) {
      dist = d
      best = i
      if (d < 9) break
    }
    for (const n of [i + 1, i - 1, i - width, i + width])
      if (grid[n] && !prev[n]) {
        prev[n] = i
        queue[tail++] = n
      }
  }
  if (!best) return []
  const raw = []
  if (clear(...end) && visible(cell(best), end)) raw.push(end)
  for (let i = best; i > 0; i = prev[i]) raw.push(cell(i))
  let from = start
  const result = []
  for (let i = raw.length - 1; i >= 0; i--) {
    if (i > 0 && visible(from, raw[i - 1])) continue
    result.push((from = raw[i]))
  }
  return result
}
