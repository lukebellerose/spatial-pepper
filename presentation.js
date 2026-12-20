import * as T from './three.module.js'
import { stops, walls } from './plan.js'
const $ = (id) => document.getElementById(id)
const groups = [
  ['Arrival', [0, 1, 2, 4, 3]],
  ['Change hall', [5, 6, 7, 8, 9, 10]],
  ['Locker area', [13, 14, 21, 17, 18, 16, 15, 11, 12]],
  ['Staff space', [19, 20]],
  ['Mat Pilates', [22, 23, 24, 25]],
]
const details = [
  '3131 Lakeshore Road',
  'The entrance from the parking lot',
  'Upholstered seating with shoe storage',
  'A recessed display with warm shelf lighting',
  'Veined stone and polished concrete',
  'Three private rooms lead toward the lockers',
  ...Array(3).fill('Private bench, mirror and warm cove lighting'),
  'Bottle fillers and towel return',
  'A red infinity frame beside the studio',
  'A washroom with a roll-in shower',
  'Folding seat and hand shower',
  'Stone counter beside the locker bank',
  'Three tiers of lockers and a central bench',
  'Private washroom and basin',
  'Private washroom and basin',
  'Private shower and changing bench',
  'Private shower and changing bench',
  'Laundry and cleaning supplies',
  'Two stacked washer and dryer pairs',
  'Private shower and changing bench',
  '27 mat stations under a 9 ft ceiling',
  'The view toward the neon wall',
  'Recessed storage for balls, weights and rollers',
  'Red light above and below the mirror',
]
// Project doorway anchors into the current view. Keep the plan and index available
// for every destination, even when its door is out of sight.
const anchors = [
  [0, 0],
  [1278, 1540],
  [883, 1390],
  [1340, 1420],
  [1120, 1355],
  [896, 1224],
  [957, 1145],
  [957, 1035],
  [957, 925],
  [786, 981],
  [1030, 821],
  [695, 916],
  [609, 1040],
  [632, 808],
  [395, 825],
  [481, 967],
  [352, 967],
  [237, 1048],
  [237, 1196],
  [270, 1300],
  [226, 1390],
  [237, 825],
  [895, 752],
  [596, 127],
  [192, 433],
  [1035, 421],
]
export function dashboard(select, pause, replay) {
  const directory = $('directory')
  const dots = [],
    buttons = []
  for (const [title, indices] of groups) {
    const heading = document.createElement('h3')
    heading.textContent = title
    $('list').append(heading)
    for (const i of indices) {
      const button = document.createElement('button')
      button.textContent = stops[i][4]
      button.onclick = () => {
        directory.close()
        select(i)
      }
      buttons[i] = button
      $('list').append(button)
      const dot = button.cloneNode(true)
      dot.className = 'pin'
      dot.onclick = () => select(i)
      $('hubs').append(dot)
      dots[i] = dot
    }
  }
  $('explore').onclick = () => {
    pause()
    directory.showModal()
  }
  $('dismiss').onclick = () => directory.close()
  $('replay').onclick = () => {
    directory.close()
    replay()
  }
  $('studio').onclick = () => select(23)
  const boxes = walls.map(([a, b, c, d]) => new T.Box3(new T.Vector3(a, 0, b), new T.Vector3(c, 300, d)))
  let previous = '',
    timer
  return (camera, index, busy, overview, wing, pin) => {
    const title = wing || stops[index][4]
    document.body.classList.toggle('overview', overview)
    if (title !== previous) {
      previous = title
      $('section').textContent = 'Pepper Pilates   /   ' + groups.find((g) => g[1].includes(index))[0]
      $('roomTitle').textContent = title
      $('detail').textContent =
        wing === 'Red cove lighting'
          ? 'Concealed uplighting above the ' + (index === 14 ? 'lockers' : 'change hall')
          : wing
            ? 'Three individual rooms with showers and benches'
            : details[index]
      buttons.forEach((b, i) => b.setAttribute('aria-current', i === index))
      clearTimeout(timer)
      $('chapter').classList.remove('faded')
      timer = setTimeout(() => $('chapter').classList.add('faded'), 3200)
    }
    dots.forEach((dot) => (dot.hidden = true))
    if (busy || overview || camera.position.z > 1535) return
    const used = [
      ...document.querySelectorAll(
        'aside,footer,#daylight,#transport,#shortcuts,.pin:not([hidden]),#chapter:not(.faded)',
      ),
    ].map((el) => el.getBoundingClientRect())
    const order = anchors
      .map(([x, z], i) => ({ i, v: new T.Vector3(x, 108, z) }))
      .sort((a, b) => a.v.distanceTo(camera.position) - b.v.distanceTo(camera.position))
    let count = 0
    for (const { i, v } of order) {
      if (!i || i === index || count >= 3 || (!pin.hidden && pin.textContent === stops[i][4])) continue
      const delta = v.clone().sub(camera.position),
        dist = delta.length()
      if (dist < 50 || dist > 650) continue
      const ray = new T.Ray(camera.position, delta.normalize())
      if (boxes.some((box) => ray.intersectBox(box, new T.Vector3())?.distanceTo(camera.position) < dist - 3))
        continue
      v.project(camera)
      const x = ((v.x + 1) * innerWidth) / 2,
        y = ((1 - v.y) * innerHeight) / 2
      if (Math.abs(v.z) > 1 || x < 86 || x > innerWidth - 86 || y < 108 || y > innerHeight - 58) continue
      if (used.some((r) => x + 86 > r.left && x - 86 < r.right && y + 26 > r.top && y - 26 < r.bottom))
        continue
      const dot = dots[i]
      dot.style.left = x + 'px'
      dot.style.top = y + 'px'
      dot.hidden = false
      used.push(dot.getBoundingClientRect())
      count++
    }
  }
}
