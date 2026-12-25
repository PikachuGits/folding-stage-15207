import { Game, step, titles } from './game.ts'
import { stage } from './art.ts'
const game = new Game()
const render = stage(document.querySelector('canvas')!, game)
const ui = document.querySelector('#ui')!
function preview() {
  ui.innerHTML = '<div class="hint">素材预览　·　' + titles[game.act] + '　　按 1 / 2 / 3 切换布景</div>'
}
addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (/^Digit[123]$/.test(e.code)) {
    game.act = Number(e.code.slice(-1)) - 1
    game.ticks = 0
    preview()
  }
  game.key(e.code, true)
})
addEventListener('keyup', (e) => game.key(e.code, false))
let then = performance.now(),
  debt = 0
function loop(t: number) {
  debt += Math.max(0, Math.min(t - then, 150))
  then = t
  while (debt >= step) {
    game.tick()
    debt -= step
  }
  render(game.ticks)
  requestAnimationFrame(loop)
}
preview()
requestAnimationFrame(loop)
