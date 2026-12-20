import * as T from './three.module.js'
import { obstacles } from './walk.js'
import { mats, walls } from './plan.js'

// Like the V33 suite, use a filtered radiance probe. Pepper's broad storefront
// and warm linear reveals replace the high-rise's panoramic daylight.
export function lightRig(scene, renderer) {
  const width = 256,
    height = 128,
    pixels = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const a = (x / width) * Math.PI * 2,
        e = Math.cos((y / height) * Math.PI)
      const window = Math.pow(Math.max(0, Math.sin(a)), 6) * Math.max(0, 1 - Math.abs(e) * 2)
      const strip = Math.exp(-Math.abs(e - 0.41) * 67)
      const i = 4 * (y * width + x),
        base = 62 + 33 * e
      pixels[i] = Math.min(255, base + 175 * window + 155 * strip)
      pixels[i + 1] = Math.min(255, base * 0.88 + 155 * window + 83 * strip)
      pixels[i + 2] = Math.min(255, base * 0.84 + 145 * window + 41 * strip)
      pixels[i + 3] = 255
    }
  const probe = new T.DataTexture(pixels, width, height)
  probe.mapping = T.EquirectangularReflectionMapping
  probe.colorSpace = T.SRGBColorSpace
  probe.needsUpdate = true
  const generator = new T.PMREMGenerator(renderer)
  scene.environment = generator.fromEquirectangular(probe).texture
  generator.dispose()
  probe.dispose()
  const sun = new T.DirectionalLight(0xffd5ac)
  scene.add(sun, sun.target)
  sun.target.position.set(800, 200, 1040)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -1580,
    right: 1580,
    top: 1120,
    bottom: -1120,
    near: 20,
    far: 6300,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 1
  sun.shadow.bias = -0.00013
  sun.shadow.radius = 2.4
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  let previous = -1
  return (day) => {
    if (previous === day) return
    previous = day
    sun.position.set([-740, 1450, 2490, 520][day], [1280, 2870, 925, 1320][day], 3450)
    sun.color.set([0xffdbb1, 0xfff8ed, 0xffc18c, 0x96b8ff][day])
    sun.intensity = [1.7, 2.22, 1.08, 0.21][day]
    scene.environmentIntensity = [0.84, 1.08, 0.62, 0.32][day]
    renderer.shadowMap.needsUpdate = true
  }
}

// A plan-space contact bake for the horizontal receiver, independent of camera.
// Rectangular footprints are integrated at three radii to soften long edges.
export function floorAO() {
  const size = 1024,
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, size, size)
  const rects = [
    ...walls,
    ...obstacles
      .slice(walls.length)
      .filter(([x, z, r, b]) => r - x < 430 && b - z < 330 && z < 1530 && x > 150),
    [1040, 1298, 1240, 1348],
    [150, 80, 188, 748],
    [1038, 80, 1044, 746],
  ]
  for (const [radius, alpha] of [
    [30, 0.24],
    [10, 0.36],
    [3, 0.45],
  ]) {
    ctx.filter = 'blur(' + radius + 'px)'
    ctx.fillStyle = 'rgba(0,0,0,' + alpha + ')'
    for (const [x, z, r, b] of rects) ctx.fillRect(x * 0.64, z * 0.64, (r - x) * 0.64, (b - z) * 0.64)
  }
  ctx.filter = 'blur(3px)'
  ctx.fillStyle = '#0009'
  for (const [x, z] of mats) ctx.fillRect((x - 25) * 0.64, (z - 75) * 0.64, 32, 96)
  const tex = new T.CanvasTexture(canvas)
  tex.flipY = false
  return tex
}
