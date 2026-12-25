export type Mode = 'title' | 'play' | 'pause' | 'fall' | 'clear' | 'lost' | 'won'
export interface Pad {
  x: number
  y: number
  w: number
  layer: number
  gem: boolean
  drift: number
}
export const titles = ['月下初演', '风中的吊桥', '逆转终章']
export const colors = ['#60f6dc', '#ff986c', '#bc9aff', '#63caff']
export const seed = 15207
export const wrap = (i: number, n: number) => (((i + n) % 4) + 4) % 4
// Top surface, width, layer, star, horizontal amplitude. Heights are in stage units.
const table = [
  [
    [3, 3, 0],
    [4.2, 2.4, 0, 1],
    [5.3, 2.3, 1, 1],
    [4.35, 2.25, 2],
    [5.75, 2, 3, 1],
    [6.9, 2, 0],
    [6.35, 2.9, 1],
  ],
  [
    [3, 3, 0],
    [4.45, 1.95, 3, 1],
    [5.9, 1.8, 2, 1, 0.52],
    [4.9, 1.65, 0, 1],
    [6.3, 1.8, 1, 1, 0.55],
    [5, 1.7, 3],
    [6.55, 2.9, 2],
  ],
  [
    [3, 3, 0],
    [4.65, 1.65, 2, 1],
    [6.15, 1.5, 3, 1, 0.62],
    [4.85, 1.55, 1, 1],
    [6.55, 1.48, 0, 1, 0.65],
    [5.35, 1.55, 2, 1],
    [7, 2.9, 3],
  ],
]
export const acts: Pad[][] = table.map((rows) =>
  rows.map(([y, w, layer, g = 0, drift = 0], i) => ({ x: (i - 3) * 3.16, y, w, layer, gem: !!g, drift })),
)
export function padX(p: Pad, t: number, s = seed) {
  return p.x + p.drift * Math.sin((t + (s % 90)) * 0.046 + p.x)
}
export function blades(act: number, t: number, s = seed) {
  const phase = t * 0.046 + (s % 90) * 0.046
  return act === 0
    ? []
    : act === 1
      ? [{ x: -1.58, y: 7.65 + 1.67 * Math.sin(phase) }]
      : [
          { x: -4.74, y: 7.55 + 1.88 * Math.sin(phase) },
          { x: 1.58, y: 7.6 + 1.92 * Math.sin(phase + 1.4) },
        ]
}
export const step = 1000 / 60
export const TURN = 12
export const lives = 4
export class Game {
  mode: Mode = 'title'
  seed = seed
  act = 0
  left = lives
  deaths = 0
  ticks = 0
  elapsed = 0
  falls = 0
  frame = 0
  x = -9.48
  y = 3
  vx = 0
  vy = 0
  face = 1
  ground = 0
  layer = 0
  turn = 0
  dir = 1
  burst = 0
  bx = 0
  by = 0
  buffer = 0
  grace = 5
  squash = 0
  reason = ''
  need = 0
  stars = new Set<number>()
  events: string[] = []
  held = new Set<string>()
  constructor(s = seed) {
    this.seed = s
  }
  get pads() {
    return acts[this.act]
  }
  get target() {
    return this.pads.filter((p) => p.gem).length
  }
  resetStage() {
    this.x = this.pads[0].x
    this.y = this.pads[0].y
    this.ground =
      this.layer =
      this.turn =
      this.vx =
      this.vy =
      this.buffer =
      this.ticks =
      this.burst =
      this.squash =
      this.need =
      this.falls =
        0
    this.face = this.dir = 1
    this.grace = 5
    this.stars.clear()
    this.held.clear()
    this.mode = 'play'
    this.reason = ''
  }
  key(k: string, down = true) {
    if (!down) {
      this.held.delete(k)
      return
    }
    if (this.held.has(k)) return
    if (k === 'KeyR' || (k === 'Enter' && ['title', 'lost', 'won'].includes(this.mode))) {
      Object.assign(this, new Game(this.seed))
      this.resetStage()
      this.events.push('start')
      return
    }
    if (this.mode === 'clear' && k === 'Enter') {
      this.act++
      this.left = lives
      this.resetStage()
      this.events.push('start')
      return
    }
    if (k === 'Escape' || k === 'KeyP' || (k === 'Enter' && this.mode === 'pause')) {
      if (this.mode === 'play' || this.mode === 'pause') {
        this.mode = this.mode === 'play' ? 'pause' : 'play'
        this.held.clear()
        this.buffer = 0
      }
      return
    }
    if (this.mode !== 'play') return
    if (
      !['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD', 'Space', 'KeyQ', 'KeyE', 'KeyW', 'ArrowUp'].includes(k)
    )
      return
    this.held.add(k)
    if (['Space', 'KeyW', 'ArrowUp'].includes(k)) this.buffer = 7
    if (!this.turn && (k === 'KeyQ' || k === 'KeyE')) {
      this.dir = k === 'KeyQ' ? -1 : 1
      this.layer = wrap(this.layer, this.dir)
      this.turn = TURN
      this.ground = -1
      this.events.push('turn')
    }
  }
  die(why: string) {
    this.left--
    this.deaths++
    this.mode = 'fall'
    this.falls = 42
    this.reason = why
    this.events.push('die')
    this.held.clear()
  }
  tick() {
    if (this.mode === 'fall') {
      this.frame++
      if (!--this.falls) {
        if (this.left === 0) this.mode = 'lost'
        else this.resetStage()
      }
      return
    }
    if (this.mode !== 'play') return
    this.frame++
    this.elapsed++
    this.ticks++
    if (this.burst) this.burst--
    if (this.turn) this.turn--
    if (this.need) this.need--
    if (this.squash) this.squash--
    const held = this.held
    const move =
      Number(held.has('KeyD') || held.has('ArrowRight')) -
      Number(held.has('KeyA') || held.has('ArrowLeft'))
    this.vx += Math.max(-0.024, Math.min(0.024, move * 0.09 - this.vx))
    if (move) this.face = move
    if (this.ground >= 0) {
      const pad = this.pads[this.ground]
      this.x += padX(pad, this.ticks, this.seed) - padX(pad, this.ticks - 1, this.seed)
      this.grace = 5
    }
    if (this.buffer && this.grace) {
      this.vy = 0.23
      this.ground = -1
      this.buffer = this.grace = 0
      this.events.push('jump')
    }
    if (this.buffer) this.buffer--
    if (this.grace) this.grace--
    this.x = Math.min(11.28, Math.max(-11.28, this.x + this.vx))
    const prev = this.y,
      old = this.ground
    this.vy -= 0.009
    this.y += this.vy
    this.ground = -1
    // One-way platforms. Test the swept feet against the front layer only.
    this.pads.forEach((p, i) => {
      const dx = Math.abs(this.x - padX(p, this.ticks, this.seed))
      if (p.layer !== this.layer || dx > p.w / 2 + 0.115) return
      if (this.vy <= 0 && prev >= p.y && this.y <= p.y) {
        this.y = p.y
        this.vy = 0
        this.ground = i
        if (old !== i) {
          this.squash = 7
          this.events.push('land')
        }
        this.grace = 5
      }
      if (p.gem && !this.stars.has(i) && dx < 0.61 && Math.abs(this.y + 0.5 - (p.y + 0.94)) < 0.83) {
        this.burst = 22
        this.bx = padX(p, this.ticks, this.seed)
        this.by = p.y + 0.94
        this.stars.add(i)
        this.events.push('star')
      }
    })
    if (this.y < 0.6) return this.die('坠入幕底')
    for (const b of blades(this.act, this.ticks, this.seed))
      if (Math.hypot(this.x - b.x, this.y + 0.5 - b.y) < 0.65) return this.die('撞上旋刃')
    if (this.ground === 6 && Math.abs(this.x - this.pads[6].x) < 0.66) {
      if (this.stars.size === this.target) {
        this.mode = this.act === 2 ? 'won' : 'clear'
        this.events.push('clear')
      } else this.need = 75
    }
  }
  summary() {
    return {
      mode: this.mode,
      frame: this.frame,
      elapsed: this.elapsed,
      act: this.act,
      layer: this.layer,
      x: +this.x.toFixed(4),
      y: +this.y.toFixed(4),
      ground: this.ground,
      stars: [...this.stars],
      left: this.left,
      deaths: this.deaths,
    }
  }
}
