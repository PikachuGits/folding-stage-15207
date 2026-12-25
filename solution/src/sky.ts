// Painted stage flats. Generated locally, no external textures.
export function backdrop(act: number, poster: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 2400
  canvas.height = 1350
  const c = canvas.getContext('2d')!
  let state = 15207
  const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  const grad = (x: number, y: number, u: number, v: number, ...list: string[]) => {
    const g = c.createLinearGradient(x, y, u, v)
    list.forEach((color, i) => g.addColorStop(i / (list.length - 1), color))
    return g
  }
  function disc(x: number, y: number, r: number, color: string | CanvasGradient) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  function line(color: string, w = 2) {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  function star(x: number, y: number, r: number, color: string) {
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        d = i % 2 ? 0.27 * r : r
      c.lineTo(x + Math.cos(a) * d * 0.74, y + Math.sin(a) * d)
    }
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  const horizon = ['#427f99', '#8d6395', '#c56976'][act]
  c.fillStyle = grad(0, 0, 0, 1300, '#080f29', '#182554', horizon, '#ffc98d')
  c.fillRect(0, 0, 2400, 1350)
  const mx = poster ? 1680 : 1330,
    my = poster ? 556 : 380,
    R = poster ? 370 : 202
  const glow = c.createRadialGradient(mx, my, 20, mx, my, 750)
  glow.addColorStop(0, '#fff8bb7a')
  glow.addColorStop(0.45, '#8afaff21')
  glow.addColorStop(1, '#ffdc8100')
  disc(mx, my, 750, glow)
  for (let i = 0; i < 650; i++) {
    const x = rand() * 2400,
      y = rand() * 990
    c.globalAlpha = rand() * 0.7 + 0.28
    if (i % 14 === 0) star(x, y, 5 + rand() * 12, '#fff7cd')
    else disc(x, y, rand() * 2.3, '#fffbdc')
  }
  c.globalAlpha = 1
  for (const r of [R + 26, R + 38, R + 88, R + 172]) {
    c.beginPath()
    c.arc(mx, my, r, 0, 7)
    line('#fadd9760', r === R + 38 ? 4 : 1.5)
    for (let i = 0; i < 60; i++) {
      const a = (i * Math.PI) / 30
      star(mx + r * Math.cos(a), my + r * Math.sin(a), i % 5 === 0 ? 10 : 3, '#ffe394a8')
    }
  }
  // Golden crescent with a finely etched rim
  c.save()
  c.translate(mx, my)
  c.rotate(-0.54)
  c.beginPath()
  c.arc(0, 0, R, 0, Math.PI * 2)
  c.clip()
  c.beginPath()
  c.arc(0, 0, R, 0, Math.PI * 2)
  c.moveTo(R * 1.4, 0)
  c.arc(R * 0.38, -R * 0.22, R * 0.96, 0, Math.PI * 2)
  c.fillStyle = grad(-R, 0, 0, R, '#fffcdc', '#ffde91', '#f9a859')
  c.fill('evenodd')
  c.restore()
  star(mx + R * 0.25, my - R * 0.11, R * 0.225, '#fff3bf')
  for (const [x, y, r] of [
    [366, 385, 32],
    [552, 270, 18],
    [2090, 475, 36],
    [1960, 302, 19],
    [870, 292, 21],
    [1598, 200, 24],
    [2260, 575, 20],
  ]) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, y)
    line('#ffe597ab')
    disc(x, y - r - 16, 5, '#ffce77')
    star(x, y, r, '#ffdf90')
  }
  for (let i = 0; i < 29; i++) {
    const x = rand() * 2500 - 80,
      y = 440 + rand() * 540,
      w = rand() * 200 + 70
    c.fillStyle = grad(x - w, y, x + w, y, '#f7dfa000', '#ffecc923', '#f7dfa000')
    c.beginPath()
    c.ellipse(x, y, w, 9, 0, 0, 7)
    c.ellipse(x + w * 0.11, y - 14, w * 0.55, 16, 0, 0, 7)
    c.fill()
  }
  // Folded mountain wings
  for (let j = 0; j < 3; j++) {
    for (let x = -200; x < 2700; x += 175) {
      const y = 700 + j * 134 + rand() * 205 - Math.abs(x - 1200) * 0.13
      c.beginPath()
      c.moveTo(x - 424, y + 570)
      c.lineTo(x, y)
      c.lineTo(x + 490, y + 570)
      c.fillStyle = ['#465586', '#2d4169', '#182947'][j]
      c.fill()
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 82, y + 310)
      c.lineTo(x + 420, y + 490)
      c.fillStyle = ['#68749c', '#415781', '#243b5b'][j]
      c.fill()
    }
  }
  for (let i = 0; i < 51; i++) {
    const x = rand() * 2460,
      y = 1080 + rand() * 170 - Math.pow(Math.abs(x - 1200) / 1200, 3) * 380,
      w = 24 + rand() * 48
    c.fillStyle = i % 2 ? '#131f40' : '#101937'
    c.fillRect(x - w / 2, y, w, 600)
    c.beginPath()
    c.moveTo(x - 0.75 * w, y)
    c.lineTo(x, y - 2 * w)
    c.lineTo(x + 0.75 * w, y)
    c.fill()
    disc(x, y - 2 * w, 3, '#ffce84')
    for (let k = 0; k < 12; k++)
      if (rand() > 0.38) {
        c.fillStyle = rand() > 0.45 ? '#af8160' : '#ffcf89'
        c.fillRect(x + (k % 2 ? 5 : -12), y + 14 + Math.floor(k / 2) * 23, 7, 13)
      }
  }
  c.fillStyle = grad(0, 940, 0, 1340, '#0c122800', '#090f26')
  c.fillRect(0, 940, 2400, 410)
  if (poster) {
    c.fillStyle = grad(0, 0, 1680, 0, '#060c20fa', '#09102ddb', '#090f2500')
    c.fillRect(0, 0, 2400, 1350)
  }
  // Velvet curtain with double piping and gold fringe
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) {
      c.translate(2400, 0)
      c.scale(-1, 1)
    }
    const width = poster ? (side ? 730 : 342) : 445
    for (let i = 0; i < 6; i++) {
      const w = width * (1 - i * 0.162),
        h = poster ? 780 : 650
      c.beginPath()
      c.moveTo(-20, -20)
      c.lineTo(w, -20)
      c.bezierCurveTo(w * 0.94, 220, w * 0.31, h * 0.93, 66 - i * 12, h)
      c.quadraticCurveTo(66 - i * 20, h + 210, 160 - i * 28, 1360)
      c.lineTo(-20, 1360)
      c.closePath()
      c.fillStyle = grad(0, 0, w, h * 0.42, '#390f2e', '#8c2242', '#551636', '#aa3548', '#50132f')
      c.fill()
      line(i === 0 ? '#eeb567' : '#3b0f2bac', i === 0 ? 9 : 4)
      if (i === 0) {
        line('#5c2335', 2)
      }
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.moveTo(0, 604 + 9 * j + (poster ? 130 : 0))
      c.lineTo(74, 650 + 8 * j + (poster ? 130 : 0))
      line('#ffce71', 7)
    }
    c.restore()
  }
  c.fillStyle = grad(0, 0, 0, 170, '#080b1edf', '#080b1e00')
  c.fillRect(0, 0, 2400, 170)
  return canvas
}
