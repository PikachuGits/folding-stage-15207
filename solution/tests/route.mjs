// Slots are [wait, right-held ticks, clockwise distance, expected x, expected y, global frame, layer, star count].
export const script = [
  [
    [0, 35, 0, -6.33, 4.2, 60, 0, 1],
    [0, 35, 1, -3.18, 5.3, 120, 1, 2],
    [0, 35, 1, -0.03, 4.35, 180, 2, 2],
    [0, 35, 1, 3.12, 5.75, 240, 3, 3],
    [0, 36, 1, 6.36, 6.9, 300, 0, 3],
    [0, 35, 1, 9.51, 6.35, 353, 1, 3],
  ],
  [
    [0, 35, 3, -6.33, 4.45, 413, 3, 1],
    [4, 32, 3, -3.0569, 5.9, 477, 2, 2],
    [12, 31, 2, -0.0076, 4.9, 549, 0, 3],
    [4, 32, 1, 3.2886, 6.3, 613, 1, 4],
    [16, 30, 2, 6.3189, 5, 689, 3, 4],
    [0, 35, 3, 9.4689, 6.55, 731, 2, 4],
  ],
  [
    [0, 35, 2, -6.33, 4.65, 791, 2, 1],
    [8, 33, 1, -2.8882, 6.15, 859, 3, 2],
    [0, 32, 2, 0.0173, 4.85, 919, 1, 3],
    [32, 37, 3, 3.7478, 6.55, 1011, 0, 4],
    [8, 28, 2, 6.3134, 5.35, 1079, 2, 5],
    [0, 35, 1, 9.4634, 7, 1121, 3, 5],
  ],
]
import assert from 'node:assert/strict'
export function check(id, frame, action, expected, actual) {
  console.log(JSON.stringify({ id, frame, action, expected, actual }))
  assert.deepEqual(actual, expected, id + ' ' + action)
}
export async function run({ press, down, up, advance, shot = async () => {} }, tag) {
  let end
  for (const [act, row] of script.entries()) {
    await press('Enter')
    await advance(0)
    await shot('act' + (act + 1))
    for (const [j, [wait, hold, turn, x, y, frame, layer, count]] of row.entries()) {
      if (wait) await advance(wait)
      await down('KeyD')
      await press('Space')
      await advance(6)
      if (turn) await press(turn === 3 ? 'KeyQ' : 'KeyE')
      if (act === 0 && j === 1) {
        await advance(6)
        await shot('rotate')
        await advance(10)
      } else await advance(16)
      if (turn === 2) await press('KeyE')
      await advance(hold - 22)
      await up('KeyD')
      end = await advance(60 - hold)
      const mode = j < 5 ? 'play' : act === 2 ? 'won' : 'clear'
      check(
        tag + '-' + (act + 1) + '.' + (j + 1),
        end.frame,
        `wait ${wait}, D+Space, ${['none', 'E@6', 'E@6 E@22', 'Q@6'][turn]}, D up@${hold}, sample@60`,
        [mode, act, frame, j + 1, layer, x, y, count, 4, 0],
        [
          end.mode,
          end.act,
          end.frame,
          end.ground,
          end.layer,
          end.x,
          end.y,
          end.stars.length,
          end.left,
          end.deaths,
        ],
      )
    }
    await shot(act === 2 ? 'win' : 'clear' + (act + 1))
  }
  return end
}
