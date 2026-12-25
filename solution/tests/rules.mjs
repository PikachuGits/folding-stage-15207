import { Game, wrap, padX, blades, seed } from '../src/game.ts'
import { run, check } from './route.mjs'
const g = new Game(seed)
const down = (k) => g.key(k),
  up = (k) => g.key(k, false),
  press = (k) => {
    down(k)
    up(k)
  }
function advance(n) {
  for (let i = 0; i < n; i++) g.tick()
  return g.summary()
}
const test = (id, action, expected, actual) => check(id, g.frame, action, expected, actual)
test(
  'L01',
  '(([i,n])=>(i+n)%4)([2,3]); wrap(2,3); wrap(0,-1); wrap(3,1)',
  [1, 1, 3, 0],
  [(([i, n]) => (i + n) % 4)([2, 3]), wrap(2, 3), wrap(0, -1), wrap(3, 1)],
)
press('Enter')
press('Space')
for (let i = 1; i <= 5; i++) {
  press('KeyE')
  if (i === 2 || i === 5) test('L01b.' + i, 'E every 12 ticks', i === 2 ? 2 : 1, g.layer)
  advance(12)
}
press('KeyR')
const init = g.summary()
press('KeyZ')
press('')
test('L02', 'invalid keys', init, g.summary())
down('KeyD')
down('KeyA')
advance(4)
up('KeyD')
up('KeyA')
test('L03', 'opposed directions', [-9.48, 0], [g.x, g.vx])
press('KeyQ')
test('L04', 'Q preserves feet', [-9.48, 3, 3, -1], [g.x, g.y, g.layer, g.ground])
advance(11)
press('KeyE')
test('L05a', 'E after 11 ticks', 3, g.layer)
advance(1)
press('KeyE')
test('L05b', 'E after 12 ticks', 0, g.layer)
advance(1)
test('L06', 'no snap back from below', [true, -1], [g.y < 3, g.ground])
press('KeyR')
press('Space')
advance(13)
press('KeyP')
const paused = g.summary()
press('KeyD')
press('Space')
press('KeyE')
test('L07', 'pause 120 ticks with input', paused, advance(120))
press('KeyP')
advance(1)
test('L08', 'resume', 14, g.frame)
press('KeyR')
down('KeyD')
advance(42)
up('KeyD')
test('L09', 'walk off', ['fall', 3, 1], [g.mode, g.left, g.deaths])
advance(41)
test('L10a', '41 ticks into fall', 'fall', g.mode)
advance(1)
test(
  'L10b',
  '42 ticks into fall',
  ['play', -9.48, 3, 0, 0, 3],
  [g.mode, g.x, g.y, g.ground, g.layer, g.left],
)
press('KeyR')
test('L11', 'R', init, g.summary())
for (const n of [5, 6]) {
  press('KeyR')
  press('KeyE')
  advance(n - 1)
  press('Space')
  advance(1)
  test('L12-' + n, 'jump on unsupported tick ' + n, n === 5, g.vy > 0)
}
// Boundary fixtures are isolated from the unmodified input-only replay below.
for (const eps of [-0.0001, 0.0001]) {
  press('KeyR')
  g.x = g.pads[0].x + 1.615 + eps
  advance(1)
  test('L13-' + eps, 'foot edge ±0.0001', eps < 0 ? 0 : -1, g.ground)
}
press('KeyR')
g.layer = 1
g.x = 9.48
g.ground = -1
g.y = 6.36
advance(1)
advance(1)
test('L14', 'exit without stars', ['play', true], [g.mode, g.need > 0])
press('KeyR')
g.act = 2
g.ground = -1
const hazard = blades(2, 1, seed)[0]
g.x = hazard.x
g.y = hazard.y - 0.5
advance(1)
test('L15', 'blade impact', ['fall', '撞上旋刃'], [g.mode, g.reason])
press('KeyR')
g.act = 2
g.layer = 3
g.ground = 2
g.x = padX(g.pads[2], 0)
g.y = 6.15
advance(8)
test('L16', 'platform carries rider', true, Math.abs(g.x - padX(g.pads[2], 8)) < 1e-8)
press('KeyR')
down('KeyD')
press('Space')
advance(35)
up('KeyD')
advance(25)
down('KeyD')
press('Space')
advance(35)
up('KeyD')
advance(25)
test(
  'L16b',
  'second jump without E misses platform and star',
  [-1, [1], true],
  [g.ground, [...g.stars], g.y < 5.3],
)
advance(75)
test('L16c', 'fall resets act stars', [3, 0, 0], [g.left, g.stars.size, g.ground])
const driver = { advance, down, up, press }
press('KeyR')
const one = await run(driver, 'L17')
press('KeyR')
const two = await run(driver, 'L18')
test('L19', 'same seed 15207 end state', one, two)
