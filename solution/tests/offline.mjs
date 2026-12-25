// Standalone cross-project verification. Build both dist directories first.
import { chromium } from 'playwright'
import { check } from './route.mjs'
import { serve } from '../../starter/server.mjs'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const server = await serve()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const out = process.env.EVIDENCE || 'test-output'
  await mkdir(out, { recursive: true })
  await page.goto('http://127.0.0.1:' + server.address().port + '/')
  for (const [n, title] of ['月下初演', '风中的吊桥', '逆转终章'].entries()) {
    await page.keyboard.press('Digit' + (n + 1))
    await page.getByText(new RegExp(title)).waitFor()
    check(
      'S0' + (n + 1),
      'RAF',
      'starter ' + (n + 1),
      title,
      (await page.locator('.hint').innerText()).split('·')[1].trim().split(/\s/)[0],
    )
  }
  await page.screenshot({ path: out + '/starter.jpg', quality: 91 })
  await page.context().setOffline(true)
  await page.goto(new URL('../../starter/dist/index.html', import.meta.url).href)
  await page.getByText(/素材预览/).waitFor()
  await page.goto(new URL('../dist/index.html?replay', import.meta.url).href)
  await page.keyboard.press('Enter')
  await page.keyboard.down('KeyD')
  await page.keyboard.press('Space')
  await page.evaluate(() => window.advance(35))
  await page.keyboard.up('KeyD')
  const state = await page.evaluate(() => window.advance(25))
  check(
    'S04',
    state.frame,
    'file dist Enter + jump',
    [1, -6.33, 4.2, [1]],
    [state.ground, state.x, state.y, state.stars],
  )
  check('S05', state.frame, 'starter + offline errors', [], errors)
} finally {
  server.close()
  await browser.close()
}
