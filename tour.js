import { setCove } from './model.js'
import { dashboard } from './presentation.js'
import { clear, route, obstacles } from './walk.js'
import * as T from './three.module.js'
import { path, stops, eye, walls, mats, zones } from './plan.js'
import { camera, draw, resize } from './render.js'
const $ = (id) => document.getElementById(id),
  view = $('view'),
  rooms = $('rooms'),
  scrub = $('scrub'),
  map = $('map'),
  light = $('light')
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const curve = new T.CatmullRomCurve3(path.map(([x, z, , , , height]) => new T.Vector3(x, height ?? eye, z)))
curve.arcLengthDivisions = (path.length - 1) * 100
const lengths = curve.getLengths().filter((_, i) => i % 100 === 0),
  total = lengths.at(-1)
const at = stops.map((a) => lengths[path.findIndex((b) => b[4] === a[4])])
const guided = at.flatMap((d, i) => (d == null ? [] : [i]))
const play = $('play')
let free = null,
  walking = [],
  joining = false,
  orbit = 0,
  tilt = 0,
  chosen = null,
  tap = null,
  press = null
const keys = new Set()
function pause() {
  walking = []
  joining = auto = false
  target = s
  manual = dirty = true
}
function nearest(x, z) {
  // The far rooms connect through the opening beside the locker sink.
  if (x < 310 && z > 1230) return lengths[31]
  let best = 7,
    d = Infinity
  for (let i = 7; i < path.length; i++) {
    const r = Math.hypot(x - path[i][0], z - path[i][1])
    if (r < d) {
      best = i
      d = r
    }
  }
  return lengths[best]
}
function walkTo(end) {
  const start = [camera.position.x, camera.position.z]
  if (!clear(...start)) return
  pause()
  chosen = null
  free = camera.position.clone()
  walking = route(start, end)
}
function explore(x, y) {
  const ray = new T.Raycaster()
  ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera)
  const dir = ray.ray.direction
  const dist = dir.y < -0.08 ? eye / -dir.y : 145
  const dest = ray.ray.at(dist, new T.Vector3())
  // Stop on the near side when the pointer hits a partition or fixture.
  let near = dist
  for (const [a, b, c, d] of [...obstacles, [756, 1538, 1346, 1546]]) {
    const hit = ray.ray.intersectBox(
      new T.Box3(
        new T.Vector3(a, 0, b),
        new T.Vector3(c, walls.some((w) => w[0] === a && w[1] === b) || b === 1538 ? 300 : 93, d),
      ),
      new T.Vector3(),
    )
    if (hit) near = Math.min(near, hit.distanceTo(camera.position))
  }
  if (near < dist) ray.ray.at(Math.max(0, near - 18), dest)
  walkTo([dest.x, dest.z])
}
function rejoin() {
  chosen = null
  const point = pose(s).point
  walking = route([free.x, free.z], [point.x, point.z])
  joining = true
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  rad = Math.PI / 180,
  clamp = T.MathUtils.clamp
function pose(s, reverse = false) {
  const i = Math.max(
      0,
      lengths.findLastIndex((d) => d < s),
    ),
    t = (s - lengths[i]) / (lengths[i + 1] - lengths[i]),
    u = t * t * (3 - 2 * t)
  const [, , a, p] = path[i],
    [, , b, q] = path[i + 1]
  const point = curve.getPointAt(s / total),
    v = curve.getTangentAt(s / total)
  return {
    point,
    yaw: reverse ? Math.atan2(-v.x, v.z) : a * rad + wrap((b - a) * rad) * u,
    pitch: reverse ? -0.07 : (p + (q - p) * u) * rad,
  }
}
let s = 0,
  target = 0,
  yaw = path[0][2] * rad,
  pitch = path[0][3] * rad,
  reverse = false,
  manual = false,
  dirty = true,
  drag = null,
  active = 0,
  auto = false
stops.forEach((a) => rooms.add(new Option(a[4])))
const pin = document.createElement('button')
pin.className = 'pin'
view.after(pin)
const stopIndex = (name) => stops.findIndex((a) => a[4] === name)
const studioStart = at[stopIndex('Pilates room')]
let flight = 0
function intro() {
  jump(0)
  flight = 1
  document.body.classList.add('intro')
}
function skip() {
  flight = 0
  document.body.classList.remove('intro')
  dirty = true
}
$('skip').onclick = skip
const present = dashboard(select, pause, intro)
map.innerHTML =
  '<path fill="#e9e6dc" d="M149 70H1045V1220H1348V1541H750V1144H312V1540H149Z"/>' +
  '<g style="pointer-events:none"><rect x="315" y="1152" width="430" height="386" fill="#d3cdc3"/><path d="M548 1152V1538" stroke="#686364" stroke-width="8"/><text x="430" y="1340" style="font-size:58px">Mech</text><text x="642" y="1340" style="font-size:58px">Stair 2</text><text x="530" y="1430" style="font-size:45px">Outside scope</text></g>' +
  zones
    .map(([name, x, z, w, h, label]) => {
      const size = Math.min(78, h * 0.68, w / (label.length * 0.76 || 1))
      return `<g data-i="${stopIndex(name)}"><title>${name}</title><rect x="${x}" y="${z}" width="${w}" height="${h}" fill="#f7f2e7" stroke="#94847b" stroke-width="4"/><text x="${x + w / 2 + (label === 'Bath' ? 31 : 0)}" y="${z + h / 2 + size * 0.32 + (label === 'Staff' ? 48 : 0)}" style="font-size:${size}px">${label}</text></g>`
    })
    .join('') +
  '<g pointer-events="none">' +
  walls
    .map(
      ([a, b, c, d]) =>
        '<rect x="' + a + '" y="' + b + '" width="' + (c - a) + '" height="' + (d - b) + '" fill="#263541"/>',
    )
    .join('') +
  mats
    .map(
      ([x, z]) =>
        '<rect x="' + (x - 25) + '" y="' + (z - 75) + '" width="50" height="150" fill="#58493423"/>',
    )
    .join('') +
  '<path id="cursor" d="M0 -71L48 42 0 23 -48 42Z" fill="#773229" stroke="white" stroke-width="11"/></g>'
function update() {
  camera.position.copy(free ?? curve.getPointAt(s / total))
  if (orbit || tilt) {
    const center = new T.Vector3(749, 450, 800)
    const sphere = new T.Spherical().setFromVector3(camera.position.sub(center))
    sphere.theta += orbit
    sphere.phi += Math.min(tilt, 0.05 + 0.22 * T.MathUtils.smoothstep(Math.cos(sphere.theta), -0.35, 0.55))
    camera.position.setFromSpherical(sphere).add(center)
    yaw = -sphere.theta
    pitch = sphere.phi - Math.PI / 2
  }
  play.textContent = auto ? 'Ⅱ  Pause' : s === total && !free ? '↻  Replay' : '▶  Play tour'
  $('help').textContent = auto
    ? 'Drag to pause and look'
    : s === 0
      ? 'Drag to orbit · Scroll to approach'
      : camera.position.z > 1530
        ? 'Scroll to enter · Drag to look'
        : free
          ? 'Double-tap to move · Drag to look'
          : 'Double-tap to explore · Scroll to tour'

  if (matchMedia('(pointer:coarse)').matches && !auto && !free)
    $('help').textContent =
      s === 0
        ? 'Drag to orbit · Swipe up to enter'
        : camera.position.z > 1530
          ? 'Swipe up to enter'
          : 'Double-tap to explore · Swipe to tour'
  camera.rotation.set(pitch, -yaw, 0, 'YXZ')
  const { x, z } = camera.position
  $('cove').hidden = !(z > 750 && z < 1220 && x > 225 && (x > 755 || z < 980)) || !!flight
  const tight =
    T.MathUtils.smoothstep(z, 755, 830) *
    (1 - T.MathUtils.smoothstep(z, 1190, 1300) * T.MathUtils.smoothstep(x, 330, 720))
  camera.fov = (camera.aspect < 0.9 ? 83 : 64) + tight * 17
  if (s < at[1]) {
    const opening = Math.max(56, (2 * Math.atan(0.70 / camera.aspect)) / rad)
    camera.fov += (opening - camera.fov) * (1 - T.MathUtils.smoothstep(s, 0, at[1]))
  }
  if (z < 740 && x > 150 && x < 1043) camera.fov += 10 * (1 - T.MathUtils.smoothstep(z, 580, 740))
  if (x > 942 && x < 1346 && z > 1227 && z < 1539)
    camera.fov += 9 * T.MathUtils.smoothstep(z, 1227, 1340) * (1 - T.MathUtils.smoothstep(z, 1490, 1539))
  if (flight) {
    const t = flight * flight * (3 - 2 * flight)
    camera.position.add(new T.Vector3(-710 * t, 3610 * t, 1220 * t))
    camera.rotation.x -= 0.49 * t
  }
  camera.updateProjectionMatrix()
  draw(light.selectedIndex, flight)
  active =
    chosen ??
    (free
      ? stops.reduce(
          (n, [x, z], i) =>
            Math.hypot(x - free.x, z - free.z) < Math.hypot(stops[n][0] - free.x, stops[n][1] - free.z)
              ? i
              : n,
          2,
        )
      : guided.reduce((n, i) => (Math.abs(at[i] - s) < Math.abs(at[n] - s) ? i : n), 0))
  const wing = !free && s > lengths[24] && s < lengths[35]
  if (!free && s >= lengths[34] && s < lengths[40]) active = 14
  if (wing) active = s >= lengths[33] ? 14 : z < 982 ? 21 : z < 1148 ? 17 : 18
  if (!free && s > lengths[14] && s < lengths[20]) active = 5
  if (!free && s >= lengths[20] && s < lengths[22]) active = 13

  if (free && !chosen) {
    const room = zones.find(
      ([name, a, b, w, h]) =>
        /^(Change [123]|Shower change|Universal WR|Accessible bath|Staff utility)/.test(name) &&
        x > a &&
        x < a + w &&
        z > b &&
        z < b + h,
    )
    if (room) active = stopIndex(room[0])
  }
  rooms.selectedIndex = active
  scrub.value = (s / total) * 10000
  $('percent').textContent = Math.round((s / total) * 100) + '%'
  $('planRoom').textContent = document.body.classList.contains('closed') ? 'Floor plan' : stops[active][4]
  $('cursor').style.display = s < at[1] ? 'none' : ''
  $('cursor').setAttribute(
    'transform',
    'translate(' +
      camera.position.x +
      ' ' +
      Math.min(camera.position.z, 1615) +
      ') rotate(' +
      yaw / rad +
      ')',
  )
  map
    .querySelectorAll('g[data-i] rect')
    .forEach((r, i) => r.setAttribute('fill', +r.parentNode.dataset.i === active ? '#e4ba7f' : '#f7f2e7'))
  pin.hidden = true
  const entering = s < lengths[5] && camera.position.z > 1610
  const next = entering
    ? stopIndex('Reception')
    : guided.filter((i) => at[i] > s + 25).sort((a, b) => at[a] - at[b])[0]
  if (!free && !orbit && !tilt && next > 0 && !auto && !drag && Math.abs(target - s) < 1) {
    const [x, z] = stops[next]
    const point = new T.Vector3(x, 89, z)
    if (entering) point.set(1278, 116 - 270 * (1 - T.MathUtils.smoothstep(s, 0, at[1] * 0.52)), 1555)
    if (next === stopIndex('Change hall') && camera.position.z > 1230) point.set(897, 86, 1229)
    if (next === stopIndex('Pilates room') && camera.position.z > 780) point.set(895, 94, 752)
    const v = point.clone().sub(camera.position)
    const occluded = walls.some(
      ([a, b, c, d]) =>
        new T.Ray(camera.position, v.clone().normalize())
          .intersectBox(new T.Box3(new T.Vector3(a, 0, b), new T.Vector3(c, 301, d)), new T.Vector3())
          ?.distanceTo(camera.position) < v.length(),
    )
    point.project(camera)
    if (
      (entering || point.y < 0.34) &&
      !occluded &&
      Math.abs(point.x) < 0.97 &&
      Math.abs(point.y) < 0.61 &&
      Math.abs(point.z) < 1
    ) {
      pin.hidden = false
      pin.style.left = clamp((0.5 + 0.5 * point.x) * innerWidth, 75, innerWidth - 75) + 'px'
      const controls = document.querySelector('footer').getBoundingClientRect()
      const top = (0.5 - 0.5 * point.y) * innerHeight
      pin.style.top =
        (parseFloat(pin.style.left) > controls.left - 62 ? Math.min(top, controls.top - 22) : top) + 'px'
      pin.textContent = entering ? 'Enter studio' : stops[next][4]
      pin.onclick = () => {
        if (reduce) jump(at[next])
        else {
          target = at[next]
          auto = true
          reverse = manual = false
        }
      }
    }
  }
  present(
    camera,
    active,
    auto || drag || walking.length || Math.abs(target - s) > 1,
    s === 0 && !orbit && !tilt,
    chosen === 14 || chosen === 5 ? 'Red cove lighting' : wing && active !== 14 ? 'Shower change rooms' : '',
    pin,
  )
  $('status').hidden = true
}
function jump(d) {
  skip()
  if (innerWidth < 621 && !document.body.classList.contains('closed')) $('toggle').click()
  document.body.classList.remove('expanded')
  keys.clear()
  pause()
  chosen = free = null
  orbit = tilt = 0
  s = target = d
  auto = reverse = manual = false
  ;({ yaw, pitch } = pose(s))
  dirty = true
}
function select(i) {
  if (at[i] != null) return jump(at[i])
  const [x, z, a, p] = stops[i]
  jump(nearest(x, z))
  chosen = i
  free = new T.Vector3(x, eye, z)
  manual = true
  yaw = a * rad
  pitch = p * rad
}
for (const g of map.querySelectorAll('g[data-i]')) {
  g.setAttribute('tabindex', '0')
  g.setAttribute('role', 'button')
  g.setAttribute('aria-label', stops[+g.dataset.i][4])
  g.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      select(+g.dataset.i)
    }
  }
}
map.onclick = (e) => {
  const g = e.target.closest('g[data-i]')
  if (g) select(+g.dataset.i)
}
rooms.onchange = () => select(rooms.selectedIndex)
$('next').onclick = () => select((active + 1) % at.length)
$('prev').onclick = () => select((active + at.length - 1) % at.length)
play.onclick = () => {
  if (flight) skip()
  if (auto) return pause()
  if (s === total && !free) jump(0)
  keys.clear()
  if (free) rejoin()
  target = total
  auto = dirty = true
  manual = reverse = false
}
scrub.oninput = () => jump((total * scrub.value) / 10000)
const periods = [...light.options].map((opt, i) => {
  const btn = document.createElement('button')
  btn.textContent = opt.text
  btn.onclick = () => {
    light.selectedIndex = i
    light.onchange()
  }
  $('periods').append(btn)
  return btn
})
$('sun').oninput = () => {
  light.selectedIndex = Number($('sun').value)
  light.onchange()
}
light.onchange = () => {
  $('sun').value = light.selectedIndex
  $('period').textContent = light.value
  periods.forEach((btn, i) => btn.setAttribute('aria-pressed', i === light.selectedIndex))
  dirty = true
}
light.onchange()
$('toggle').onclick = () => {
  document.body.classList.remove('expanded')
  const closed = document.body.classList.toggle('closed')
  dirty = true
  $('toggle').setAttribute('aria-expanded', !closed)
  $('toggle').lastChild.textContent = closed ? '+' : '−'
}
$('expand').onclick = () => document.body.classList.toggle('expanded')
if (innerWidth < 621 || innerHeight < 481) $('toggle').click()
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
function move(v) {
  if (flight) skip()
  if (free) {
    pause()
    const amount = clamp(v, -70, 70)
    const dx = Math.sin(yaw) * amount,
      dz = -Math.cos(yaw) * amount
    let t = 0
    while (t < 1 && clear(free.x + dx * t, free.z + dz * t)) t += 0.02
    walkTo([free.x + dx * Math.max(0, t - 0.02), free.z + dz * Math.max(0, t - 0.02)])
    return
  }
  if (!v || (s === 0 && v < 0) || (s === total && v > 0)) return
  if (auto || reverse !== v < 0) target = s
  auto = manual = false
  reverse = v < 0
  target = clamp(s + clamp(target - s + v, -54, 54), 0, total)
  if (reduce) {
    orbit = tilt = 0
    s = target
    ;({ yaw, pitch } = pose(s, reverse))
    dirty = true
  }
}
view.onwheel = (e) => {
  e.preventDefault()
  move(e.deltaY * (e.deltaMode ? 5 : 0.32))
}
view.onpointerdown = (e) => {
  if (flight) skip()
  view.setPointerCapture(e.pointerId)
  drag = [e.clientX, e.clientY]
  view.focus({ preventScroll: true })
  press = [...drag]
  pause()
}
view.onpointermove = (e) => {
  if (!drag) return
  const dx = e.clientX - drag[0],
    dy = e.clientY - drag[1]
  if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 8) press = null
  if (s === 0 && e.pointerType !== 'touch') {
    orbit -= dx * 0.005
    tilt = clamp(tilt - dy * 0.004, -0.84, 0.27)
    dirty = true
  } else if (!free && e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.2) move(-dy * 0.91)
  else if (s === 0) {
    orbit -= dx * 0.005
    dirty = true
  } else {
    manual = true
    yaw -= dx * 0.004
    pitch = clamp(pitch + dy * 0.004, -1.34, 1.34)
    dirty = true
  }
  drag = [e.clientX, e.clientY]
}
view.onpointerup = (e) => {
  const x = e.clientX,
    y = e.clientY,
    t = performance.now()
  if (press && tap && t - tap.t < 390 && Math.hypot(x - tap.x, y - tap.y) < 32) {
    if (camera.position.z < 1530 && s >= lengths[6]) explore(x, y)
    else if (!orbit && !tilt) jump(at[4])
    tap = null
  } else tap = press ? { x, y, t } : null
  drag = press = null
  dirty = true
}
view.onlostpointercapture = () => {
  drag = null
  dirty = true
}
window.onkeydown = (e) => {
  if (['SELECT', 'INPUT'].includes(e.target.tagName) && !/^Key[WASD]$/.test(e.code)) return
  if (!e.metaKey && !e.ctrlKey && /^Key[WASD]$/.test(e.code) && clear(camera.position.x, camera.position.z)) {
    e.preventDefault()
    pause()
    chosen = null
    free = camera.position.clone()
    keys.add(e.code)
  }
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault()
    play.click()
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') move(e.key === 'ArrowUp' ? 50 : -50)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    pause()
    yaw += e.key === 'ArrowLeft' ? -0.14 : 0.14
  }
  if (e.key === 'Escape') {
    skip()
    document.body.classList.remove('expanded')
    pause()
    dirty = true
  }
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => keys.clear()
window.onresize = () => {
  resize()
  dirty = true
}
window.onresize()
function coveView(hall = false) {
  if ($('directory').open) $('directory').close()
  jump(lengths[hall ? 15 : 20])
  free = hall ? new T.Vector3(870, eye, 1145) : new T.Vector3(316, eye, 913)
  chosen = hall ? 5 : 14
  manual = true
  yaw = (hall ? -8 : 79) * rad
  pitch = 26 * rad
}
$('lookUp').onclick = () => coveView()
$('lookHall').onclick = () => coveView(true)
$('cove').onclick = () => {
  const enabled = $('cove').getAttribute('aria-pressed') !== 'true'
  setCove(enabled)
  $('cove').setAttribute('aria-pressed', String(enabled))
  $('cove').textContent = 'Red cove · ' + (enabled ? 'On' : 'Off')
  dirty = true
}
function openView() {
  if (location.hash === '#Cove') return coveView()
  if (location.hash === '#Hall') return coveView(true)
  const requested = stops.findIndex((a) => encodeURIComponent(a[4]) === location.hash.slice(1))
  select(requested >= 0 ? requested : 0)
}
window.addEventListener('hashchange', openView)
openView()
if (!location.hash && !reduce) intro()

let last = 0
function tick(now) {
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if (flight) {
    flight = Math.max(0, flight - dt / 5.2)
    dirty = true
    if (!flight) skip()
  }
  if (free && keys.size) {
    const a = keys.has('KeyW') - keys.has('KeyS'),
      b = keys.has('KeyD') - keys.has('KeyA')
    const step = (dt * 105) / Math.max(1, Math.hypot(a, b))
    const x = free.x + step * (a * Math.sin(yaw) + b * Math.cos(yaw)),
      z = free.z + step * (-a * Math.cos(yaw) + b * Math.sin(yaw))
    if (clear(x, free.z)) free.x = x
    if (clear(free.x, z)) free.z = z
    dirty = true
  }
  if (free) {
    if (walking.length) {
      const [x, z] = walking[0],
        dx = x - free.x,
        dz = z - free.z
      const t = Math.min(1, (dt * 112) / Math.max(0.001, Math.hypot(dx, dz)))
      if (joining) {
        const aim = walking.length === 1 && Math.hypot(dx, dz) < 40 ? pose(s).yaw : Math.atan2(dx, -dz)
        yaw += clamp(wrap(aim - yaw), -dt * 2.5, dt * 2.5)
        pitch += (-0.08 - pitch) * Math.min(1, dt * 5)
      }
      free.x += dx * t
      free.z += dz * t
      if (t === 1) walking.shift()
      dirty = true
    }
    if (!joining) s = target = nearest(free.x, free.z)
    else if (!walking.length) {
      free = chosen = null
      joining = false
      dirty = true
      if (s === total) {
        auto = false
        manual = true
        ;({ yaw, pitch } = pose(total))
      }
    }
  } else if (!manual && (orbit || tilt)) {
    orbit = wrap(orbit)
    orbit -= clamp(orbit, -dt * 1.45, dt * 1.45)
    tilt -= clamp(tilt, -dt, dt)
    dirty = true
  } else if (!manual && (!reduce || auto)) {
    const aim = pose(s, reverse),
      delta = wrap(aim.yaw - yaw)
    if (Math.abs(delta) > 0.0005 || Math.abs(aim.pitch - pitch) > 0.0005) {
      yaw += clamp(delta, -dt * 3.6, dt * 3.6) * Math.min(1, dt * 13 + 0.45)
      pitch += (aim.pitch - pitch) * Math.min(1, dt * 9)
      dirty = true
    }
    if (s !== target && Math.abs(delta) < 1.15) {
      const step =
        dt *
        (s < at[1]
          ? 155 + 300 * clamp((at[1] - s) / 740, 0, 1)
          : s < lengths[6]
            ? 152
            : s < studioStart
              ? 83
              : 116) *
        (s > lengths[14] && s < lengths[42]
          ? 1.44 -
            0.91 *
              Math.max(
                ...[25, 29, 31, 36, 38].map(
                  (i) => 1 - T.MathUtils.smoothstep(Math.abs(s - lengths[i]), 6, 42),
                ),
              )
          : 1)
      s += clamp(target - s, -step, step)
      if (Math.abs(target - s) < 0.001) {
        s = target
        auto = false
      }
      dirty = true
    }
  }
  if (dirty) {
    dirty = false
    update()
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
$('clean').onclick = () => {
  dirty = true
  const hidden = document.body.classList.toggle('clear')
  $('clean').setAttribute('aria-label', hidden ? 'Show controls' : 'Hide controls')
}
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'h' && !e.metaKey && !e.ctrlKey) $('clean').click()
})
