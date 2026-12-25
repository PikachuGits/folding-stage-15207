import * as T from 'three'
import { backdrop } from './sky.ts'
import { acts, colors, blades, Game, padX, TURN } from './game.ts'

type Parent = T.Object3D
const gold = '#ffda86',
  ivory = '#fff5d3',
  ink = '#19162d',
  red = '#f24647'
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 20, 16)
const paints = new Map<string, T.MeshBasicMaterial>()
function paint(color: string) {
  if (!paints.has(color)) paints.set(color, new T.MeshBasicMaterial({ color, side: T.DoubleSide }))
  return paints.get(color)!
}
function put<U extends Parent>(parent: Parent, obj: U, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
function group(p: Parent, x = 0, y = 0, z = 0) {
  return put(p, new T.Group(), x, y, z)
}
function mesh(p: Parent, geo: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  return put(p, new T.Mesh(geo, paint(color)), x, y, z)
}
function box(p: Parent, x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
  const m = mesh(p, cube, color, x, y, z)
  m.scale.set(w, h, d)
  return m
}
function oval(p: Parent, x: number, y: number, z: number, w: number, h: number, color: string) {
  const m = mesh(p, sphere, color, x, y, z)
  m.scale.set(w, h, 0.018)
  return m
}
function paper(p: Parent, z: number, color: string, pts: number[][]) {
  const path = new T.Shape()
  for (const [i, [a, b, c, d, e, f]] of pts.entries()) {
    if (!i) path.moveTo(a, b)
    else if (f !== undefined) path.bezierCurveTo(a, b, c, d, e, f)
    else if (d !== undefined) path.quadraticCurveTo(a, b, c, d)
    else path.lineTo(a, b)
  }
  return mesh(p, new T.ShapeGeometry(path), color, 0, 0, z)
}
function spark(p: Parent, x: number, y: number, z: number, r: number, color: string, n = 4) {
  const pts = Array.from({ length: 2 * n }, (_, i) => {
    const a = (i * Math.PI) / n,
      d = i % 2 ? 0.43 * r : r
    return [Math.sin(a) * d, Math.cos(a) * d]
  })
  const m = paper(p, z, color, pts)
  m.position.set(x, y, z)
  return m
}
function hoop(p: Parent, x: number, y: number, z: number, r: number, t: number, color: string) {
  return mesh(p, new T.RingGeometry(r - t, r, 64), color, x, y, z)
}
function halo(p: Parent, r: number, color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!,
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#ffffffeb')
  g.addColorStop(0.4, '#ffffff4a')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const m = put(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: new T.CanvasTexture(c),
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  )
  m.scale.set(r, r, 1)
  return m
}
function fox(p: Parent) {
  const body = group(p, 0, 0, 3),
    tail = group(body, -0.09, 0.25, 0),
    scarf = group(body, 0, 0.58, 0.1)
  paper(tail, 0, '#f47c38', [
    [0, 0.02],
    [-0.39, -0.2, -0.83, 0.11, -0.76, 0.61],
    [-0.54, 0.38, -0.22, 0.52],
    [0.03, 0.18],
  ])
  paper(tail, 0.03, ivory, [
    [-0.76, 0.61],
    [-0.8, 0.36, -0.7, 0.19],
    [-0.53, 0.22],
    [-0.56, 0.3],
    [-0.43, 0.34],
    [-0.53, 0.47, -0.65, 0.45, -0.76, 0.61],
  ])
  paper(scarf, 0, '#b01f42', [
    [0, 0],
    [-0.44, 0.12, -0.72, -0.28, -1, 0.02],
    [-0.82, -0.34, -0.5, -0.24],
    [-0.22, -0.08, 0, -0.1],
  ])
  paper(scarf, 0.04, red, [
    [0, 0],
    [-0.3, 0.19, -0.54, -0.1, -0.94, 0.25],
    [-0.76, -0.12, -0.41, 0.04],
    [-0.26, 0.04, 0, -0.09],
  ])
  const feet = [-0.11, 0.12].map((x) => {
    const f = group(body, x, 0.22, 0.14)
    oval(f, 0, -0.105, 0, 0.069, 0.12, ink)
    oval(f, 0.025, -0.16, 0.03, 0.099, 0.06, '#31243c')
    return f
  })
  paper(body, 0.22, '#263559', [
    [-0.23, 0.18],
    [-0.13, 0.58],
    [0.12, 0.58],
    [0.23, 0.18],
    [0, 0.13],
  ])
  paper(body, 0.25, '#394778', [
    [0, 0.57],
    [0.13, 0.58],
    [0.23, 0.18],
    [0, 0.14],
  ])
  paper(body, 0.28, gold, [
    [-0.23, 0.2],
    [0.23, 0.2],
    [0.23, 0.17],
    [0, 0.13],
    [-0.23, 0.17],
  ])
  oval(body, -0.175, 0.372, 0.3, 0.079, 0.128, ink).rotation.z = -0.5
  oval(body, 0.17, 0.366, 0.31, 0.072, 0.113, ink).rotation.z = 0.45
  oval(body, 0, 0.533, 0.36, 0.263, 0.088, '#c82b39')
  oval(body, 0, 0.566, 0.39, 0.28, 0.067, red)
  hoop(body, 0.036, 0.465, 0.42, 0.052, 0.023, gold)
  const head = group(body, 0.025, 0.824, 0.53)
  for (const d of [-1, 1]) {
    const ear = group(head, d * 0.212, 0.12)
    ear.scale.x = d
    paper(ear, 0, ivory, [
      [-0.18, 0.07],
      [0.19, 0.37],
      [0.215, -0.013, 0.12, -0.117],
    ])
    paper(ear, 0.04, '#ff8b59', [
      [-0.066, 0.06],
      [0.143, 0.271],
      [0.15, 0.05],
      [0.1, -0.02],
    ])
    paper(ear, 0.05, '#de5842', [
      [0.067, 0.27],
      [0.19, 0.37],
      [0.198, 0.212],
      [0.153, 0.255],
    ])
  }
  paper(head, 0.06, ivory, [
    [0, 0.243],
    [-0.32, 0.26, -0.39, 0.015],
    [-0.47, -0.04],
    [-0.35, -0.072],
    [-0.417, -0.11],
    [-0.12, -0.245, 0, -0.23],
    [0.2, -0.219, 0.404, -0.128],
    [0.34, -0.09],
    [0.46, -0.043],
    [0.38, 0.01],
    [0.33, 0.24, 0, 0.243],
  ])
  const eyes = group(head, 0.041, 0, 0.12)
  for (const d of [-1, 1]) {
    const side = group(eyes, 0.16 * d, 0)
    side.scale.x = d
    oval(side, 0, 0, 0, 0.044, 0.078, ink).rotation.z = -0.13
    oval(side, 0.009, 0.023, 0.03, 0.012, 0.018, '#ffffff')
    for (let i = 0; i < 2; i++)
      oval(side, 0.083 + i * 0.05, -0.074 + i * 0.017, 0.04, 0.016, 0.038, '#f26a45').rotation.z = -0.67
  }
  oval(head, 0.051, -0.093, 0.17, 0.034, 0.022, ink)
  spark(head, 0.037, 0.132, 0.18, 0.081, '#ed5b39')
  return { body, scarf, tail, feet, head, eyes }
}
function label(p: Parent, n: number, w: number) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '900 87px sans-serif'
  ctx.fillStyle = colors[n]
  ctx.fillText(String(n), 192, 68)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const m = put(p, new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false })), 0, -0.445, 0.61)
  m.scale.set(1.48, 0.495, 1)
  for (const d of [1, -1]) {
    const t = w / 2 - 0.17
    box(p, (d * (t + 0.23)) / 2, -0.444, 0.54, t - 0.23, 0.018, 0.04, colors[n])
    box(p, d * t, -0.444, 0.55, 0.087, 0.087, 0.04, colors[n]).rotation.z = 0.785
  }
}
function platform(p: Parent, w: number, n: number, solid: boolean) {
  const a = group(p),
    col = colors[n]
  const dark = ['#185353', '#73384a', '#493973', '#244672'][n]
  box(a, 0, -0.37, 0, w - 0.09, 0.57, 0.92, solid ? dark : '#1c2343')
  box(a, 0, -0.408, 0.475, w - 0.18, 0.39, 0.03, '#101631')
  box(a, 0, -0.16, 0, w, 0.114, 1.05, solid ? col : dark)
  box(a, 0, -0.064, 0, w, 0.124, 1.06, solid ? ivory : '#151e39')
  box(a, 0, -0.025, 0.55, w, 0.05, 0.03, col)
  box(a, 0, -0.656, 0, w - 0.12, 0.04, 0.97, solid ? gold : col)
  for (const d of [-1, 1]) {
    box(a, d * (w / 2 - 0.06), -0.34, 0.49, 0.05, 0.61, 0.04, solid ? gold : col)
    if (solid) {
      box(a, d * (w / 2 - 0.13), -0.096, 0.55, 0.057, 0.17, 0.04, gold)
      spark(a, d * (w / 2 - 0.16), -0.73, 0.2, 0.14, gold)
    }
  }
  if (solid) {
    const trim = group(a, 0, -0.66)
    paper(trim, 0, dark, [
      [-0.47, 0],
      [0.47, 0],
      [0, -0.36],
    ])
    spark(trim, 0, -0.23, 0.15, 0.14, gold)
    halo(a, w * 1.36, col).position.set(0, -0.22, -1)
  } else {
    for (let i = 0; i < w - 0.2; i += 0.23) box(a, -w / 2 + 0.14 + i, -0.15, 0.55, 0.094, 0.029, 0.02, col)
  }
  label(a, n, w)
  return a
}
function gate(p: Parent) {
  const arch = group(p, 0, 0, -0.85)
  for (const d of [-1, 1]) {
    box(arch, d * 0.64, 0.66, 0, 0.14, 1.32, 0.2, '#9e504a')
    box(arch, d * 0.64, 0.66, 0.13, 0.055, 1.32, 0.05, gold)
    for (const y of [0.12, 1.32]) box(arch, d * 0.64, y, 0.16, 0.26, 0.13, 0.1, gold)
  }
  for (const [r, t] of [
    [0.75, 0.055],
    [0.62, 0.025],
  ]) {
    mesh(arch, new T.RingGeometry(r - t, r, 48, 1, 0, Math.PI), gold, 0, 1.32, 0)
  }
  spark(arch, 0, 2.03, 0.2, 0.23, gold)
  spark(arch, 0, 2.03, 0.22, 0.12, ivory)
  const light = group(arch, 0, 1, 0.1)
  halo(light, 3.5, '#ffd478')
  spark(light, 0, 0, 0.2, 0.46, ivory)
  const lock = group(arch, 0, 1, 0.2)
  hoop(lock, 0, 0.094, 0, 0.14, 0.05, gold)
  box(lock, 0, -0.067, 0.1, 0.375, 0.25, 0.08, gold)
  oval(lock, 0, -0.059, 0.2, 0.048, 0.072, ink)
  return { light, lock, arch }
}
export function stage(canvas: HTMLCanvasElement, game: Game) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const camera = new T.OrthographicCamera(-12, 12, 13.5, 0, 0.1, 90)
  camera.position.z = 35
  const scene = new T.Scene(),
    hero = fox(scene),
    poster = group(scene, 4.85, 3.35),
    door = gate(scene)
  platform(poster, 5.45, 0, true)
  const stars = Array.from({ length: 67 }, (_, i) =>
    spark(scene, Math.sin(i * 87.77) * 11, 0, -11, 0.02 + (i % 5) * 0.012, gold),
  )
  const hazards = [0, 1].map(() => {
    const a = group(scene, 0, 0, 1)
    spark(a, 0, 0, 0, 0.536, '#ff3858', 10)
    spark(a, 0, 0, 0.05, 0.445, '#ffbca5', 10)
    oval(a, 0, 0, 0.1, 0.254, 0.254, '#82143f')
    spark(a, 0, 0, 0.15, 0.19, '#ff7656')
    halo(a, 1.8, '#f40a35')
    return a
  })
  const layers = group(scene)
  const sets = [0, 1, 2].map((act) => {
    const root = group(layers)
    const pads = acts[act].map((p) => {
      const base = group(root),
        pivot = group(base),
        card = group(pivot)
      const front = platform(card, p.w, p.layer, true),
        back = platform(card, p.w, p.layer, false)
      const gem = group(base)
      if (p.gem) {
        halo(gem, 1.64, '#ffa23e')
        spark(gem, 0, 0, 0.04, 0.394, '#f98027', 5)
        spark(gem, 0, 0, 0.09, 0.326, '#ffda55', 5)
        spark(gem, 0, 0, 0.12, 0.17, '#ffffd7', 5)
      }
      return { pivot, front, back, gem, base }
    })
    return { root, pads }
  })
  const arc = group(scene, 0, 0, 3.5)
  hoop(arc, 0, 0, 0, 0.93, 0.022, gold)
  for (const d of [-1, 1]) spark(arc, d * 0.92, 0, 0, 0.155, gold)
  const bursts = Array.from({ length: 12 }, (_, i) =>
    spark(scene, 0, 0, 4, i % 2 ? 0.16 : 0.102, i % 2 ? gold : ivory),
  )
  const shadow = oval(scene, 0, 0, 2, 0.32, 0.06, ink)
  const trails = Array.from({ length: 9 }, () => spark(scene, 0, 0, 1, 0.09, ivory))
  const backgrounds = new Map<string, T.CanvasTexture>()
  function resize() {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  let last = -1
  return (t: number) => {
    const title = game.mode === 'title',
      idx = title ? -1 : game.act
    if (idx !== last || !scene.background) {
      last = idx
      if (!backgrounds.has(String(idx))) {
        const map = new T.CanvasTexture(backdrop(game.act, title))
        map.colorSpace = T.SRGBColorSpace
        backgrounds.set(String(idx), map)
      }
      scene.background = backgrounds.get(String(idx))!
    }
    poster.visible = title
    layers.visible = door.arch.visible = !title
    stars.forEach((s, i) => {
      s.position.y = (t * 0.006 * ((i % 3) + 1) + i * 5.789) % 13.5
      s.scale.setScalar(0.62 + 0.43 * Math.sin(t * 0.035 + i))
    })
    const active = sets[game.act]
    sets.forEach((s) => (s.root.visible = s === active))
    const rem = game.turn / TURN
    const spin = game.layer - game.dir * rem * rem * (3 - 2 * rem)
    const swing = Math.sin(rem * Math.PI) * game.dir
    layers.rotation.y = -swing * 0.32
    layers.rotation.x = swing * 0.078
    arc.visible = !!rem
    arc.position.set(game.x, game.y + 0.56, 3.5)
    arc.rotation.z = (spin * Math.PI) / 2
    arc.scale.set(1.2, Math.abs(swing) * 0.68 + 0.04, 1)
    bursts.forEach((m, i) => {
      m.visible = game.burst > 0
      if (!m.visible) return
      const a = (i * Math.PI) / 6,
        r = (1 - game.burst / 23) * (i % 2 ? 0.92 : 1.14)
      m.position.set(game.bx + r * Math.sin(a), game.by + r * Math.cos(a) + r * 0.26, 4)
      m.scale.setScalar(game.burst / 22)
    })
    if (!title)
      active.pads.forEach(({ pivot, front, back, gem, base }, i) => {
        const p = game.pads[i],
          x = padX(p, game.ticks, game.seed)
        const a = ((p.layer - spin) * Math.PI) / 2
        // Four slots rotate around a vertical spindle at each landing point.
        base.position.set(x, p.y, -2.3)
        pivot.rotation.y = a
        const face = p.layer === game.layer
        front.visible = face
        back.visible = !face
        const card = front.parent!
        card.rotation.y = -a + Math.sin(a * 2) * 0.81
        card.position.z = 2.3
        base.position.x -= Math.sin(a) * 2.3 // keep the landing centre fixed at rest
        gem.visible = p.gem && !game.stars.has(i)
        gem.position.set(Math.sin(a) * 2.3, 0.96 + Math.sin(t * 0.066 + i) * 0.09, Math.cos(a) * 2.3 + 0.15)
        gem.rotation.y = Math.sin(t * 0.06 + i) * 0.79
        if (i === 6) {
          if (door.arch.parent !== base) base.add(door.arch)
          door.arch.position.set(Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3 - 0.12)
        }
      })
    door.light.visible = game.stars.size === game.target
    door.lock.visible = !door.light.visible
    door.light.scale.setScalar(1 + 0.09 * Math.sin(t * 0.12))
    const danger = blades(game.act, game.ticks, game.seed)
    hazards.forEach((h, i) => {
      h.visible = !title && !!danger[i]
      if (h.visible) {
        h.position.set(danger[i].x, danger[i].y, 1)
        h.rotation.z = t * 0.084
      }
    })
    const run = !title && Math.abs(game.vx) > 0.005,
      air = !title && game.ground < 0
    const scale = title ? 3.44 : 1,
      dir = title ? 1 : game.face
    const stride = run ? Math.sin(t * 0.42) : 0,
      breath = Math.sin(t * 0.066)
    const fade = game.mode === 'fall' || game.mode === 'lost' ? game.falls / 42 : 1
    const x = title ? 4.85 : game.x,
      y = title ? 3.35 : game.y
    shadow.visible = !air
    shadow.position.set(x, y + 0.02, 2)
    shadow.scale.x = 0.31 * scale
    hero.body.position.set(x, y, 3)
    hero.body.rotation.z = (air ? -0.14 * dir : run ? -0.08 * dir : 0) + (1 - fade) * 4
    const squash = game.squash * 0.021
    hero.body.scale.set(dir * scale * (1 + squash) * fade, scale * (1 - squash + 0.018 * breath) * fade, 1)
    hero.eyes.scale.y = t % 190 < 6 ? 0.08 : 1
    hero.head.rotation.z = breath * 0.064
    hero.scarf.rotation.z = 0.15 * Math.cos(t * 0.16) + (air ? 0.26 : 0)
    hero.tail.rotation.z = 0.19 * breath + (run ? 0.35 : 0)
    hero.feet.forEach((f, i) => (f.rotation.z = (i ? -1 : 1) * (air ? 0.72 : stride * 0.78)))
    trails.forEach((s, i) => {
      s.visible = run || air
      s.position.set(
        x - dir * (0.37 + i * 0.108),
        y + 0.49 - game.vy * i * 0.73 + Math.sin(i * 9 + t * 0.12) * 0.09,
        1,
      )
      s.scale.setScalar((9 - i) / 10)
      s.material = paint(colors[game.layer])
    })
    renderer.render(scene, camera)
  }
}
