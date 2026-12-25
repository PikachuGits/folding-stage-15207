import { chromium } from 'playwright'
import { serve } from '../server.mjs'
import { run, check } from './route.mjs'
import { mkdir } from 'node:fs/promises'
const server = await serve()
const url = 'http://127.0.0.1:' + server.address().port + '/'
let browser
try {
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  console.log('Node', process.version, 'Chromium', browser.version())
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const press = (k) => page.keyboard.press(k),
    down = (k) => page.keyboard.down(k),
    up = (k) => page.keyboard.up(k)
  const advance = (n) => page.evaluate((t) => window.advance(t), n)
  const out = process.env.EVIDENCE || 'test-output'
  await mkdir(out, { recursive: true })
  const shot = (name) => page.screenshot({ path: out + '/' + name + '.jpg', quality: 92 })
  // Real-time loop smoke test, separate from the tick-controlled input sequence.
  await page.goto(url)
  await page.getByRole('button', { name: /开幕/ }).click({ timeout: 8000 })
  await page.getByText(/00:01/).waitFor({ timeout: 10000 })
  await press('Escape')
  await page.getByText('幕间暂停').waitFor({ timeout: 4000 })
  check('B00', 'RAF', 'click start, wait for clock, Esc', '幕间暂停', await page.locator('h2').innerText())
  await page.goto(url + '?replay')
  await advance(38)
  await shot('title')
  await press('Enter')
  const initial = await advance(0)
  check('B01', 0, 'Enter', ['play', 4, 0], [initial.mode, initial.left, initial.act])
  await press('Space')
  await advance(9)
  await press('KeyP')
  const freeze = await advance(0)
  await press('KeyQ')
  await press('Space')
  check('B02', 9, 'paused + 90 ticks', freeze, await advance(90))
  await shot('pause')
  await press('Escape')
  check('B03', 10, 'Esc resume', 10, (await advance(1)).frame)
  await press('KeyR')
  for (let i = 1; i <= 4; i++) {
    await down('KeyD')
    let state = await advance(42)
    await up('KeyD')
    check(
      'B04.' + i,
      state.frame,
      'D for 42 ticks',
      ['fall', 4 - i, i],
      [state.mode, state.left, state.deaths],
    )
    state = await advance(42)
    check(
      'B05.' + i,
      state.frame,
      'wait 42 ticks',
      i === 4 ? ['lost'] : ['play', -9.48, 3, 0],
      i === 4 ? [state.mode] : [state.mode, state.x, state.y, state.layer],
    )
  }
  await shot('lost')
  await press('Enter')
  check('B06', 0, 'retry after loss', initial, await advance(0))
  const end = await run({ advance, down, up, press, shot }, 'B07')
  check('B08', end.frame, 'win UI', '星光谢幕', await page.locator('h2').innerText())
  await press('KeyR')
  check('B09', 0, 'R after victory', initial, await advance(0))
  check('B10', 0, 'browser errors', [], errors)
} finally {
  await browser?.close()
  server.close()
}
