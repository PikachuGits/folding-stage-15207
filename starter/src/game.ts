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
  mode: Mode = 'play'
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
  // Exercise: handle movement, layer turns, retries and transitions.
  key(code: string, down: boolean) {
    if (down) this.held.add(code)
    else this.held.delete(code)
  }
  tick() {
    this.ticks++
    // Exercise: advance the simulation independently of the renderer.
  }
}
