import { Game, colors, step, titles, lives } from './game.ts'
import { stage } from './art.ts'
const game = new Game(),
  ui = document.querySelector('#ui')!
const draw = stage(document.querySelector('canvas')!, game)
const keycap = (s: string) => '<kbd>' + s + '</kbd>'
const keys =
  '<div class="keys">' +
  [
    ['A D', '移动'],
    ['Space', '跳跃'],
    ['Q E', '逆转 / 顺转'],
    ['P', '暂停'],
    ['R', '重新开局'],
  ]
    .map(([k, a]) => '<span>' + k.split(' ').map(keycap).join('') + ' ' + a + '</span>')
    .join('') +
  '</div>'
const start = (s: string) => '<button class="start" data-k="Enter">' + s + '<b>ENTER ↵</b></button>'
const time = () =>
  Math.floor(game.elapsed / 3600)
    .toString()
    .padStart(2, '0') +
  ':' +
  (Math.floor(game.elapsed / 60) % 60).toString().padStart(2, '0')
function screen() {
  const { mode, act, layer, left, stars, target, reason, deaths, need } = game
  if (mode === 'title')
    return `<div class="cover"><div class="eyebrow">✦ &nbsp; 月 狐 剧 场 &nbsp; / &nbsp; 01</div>
 <h1>折叠舞台</h1><div class="deco">THE FOLDING STAGE</div>
 <p>带小狐穿过三幕星夜，集齐<strong>星芒</strong>，跃入金门。<br>起跳后按 <em>Q / E</em> 转动舞台，让目标层来到前景。</p>
 ${start('开幕')}</div>${keys}`
  if (mode === 'play' || mode === 'fall') {
    const hint =
      mode === 'fall'
        ? reason + (left ? '　·　回到本幕起点' : '　·　机会已用尽')
        : need
          ? '还差 ' + (target - stars.size) + ' 颗星芒，回头收集后再入门'
          : act === 0
            ? game.x < -6.8
              ? '按住 D 向右移动，同时按空格跳上 0 号台'
              : game.x < -3.6
                ? '起跳后按 E 转到 1 层，落在同号亮台上'
                : '看清台下数字，空中换层　·　集齐星芒开门'
            : act === 1
              ? game.x < -5
                ? 'Q 可从 0 逆转到 3　·　跟随移动台，避开红色旋刃'
                : '跨两层需空中转两次，间隔 0.2 秒　·　旋刃贯穿四层'
              : '跨两层时，起跳后连转两次　·　换层间隔 0.2 秒'
    return `<div class="hud"><div class="row"><b>ACT 0${act + 1}</b>${titles[act]}<span>${time()}</span></div>
 <div class="legend"><button data-k="KeyQ">◀ ${keycap('Q')}</button>${colors.map((c, i) => '<span style="--c:' + c + '" class="' + (i === layer ? 'on' : '') + '">' + i + '</span>').join('')}<button data-k="KeyE">${keycap('E')} ▶</button></div>
 <div class="row"><strong>★ ${stars.size} / ${target}</strong><span class="hp">${'♥'.repeat(left) + '♡'.repeat(lives - left)}</span><button aria-label="暂停" data-k="KeyP">❚❚</button></div></div>
 <div class="hint"><strong>✦</strong> ${hint}</div>${keys}`
  }
  const [title, desc, action] = {
    pause: [
      '幕间暂停',
      '只有当前层的亮台能落脚，换层时脚下位置不变。<br>每幕有四次机会，掉落会重置本幕星芒。',
      '继续',
    ],
    clear: [
      '本幕完成',
      '星门已开启，下一幕将补满四次机会。<br>' +
        ['', '风中的吊桥 · 留意移动台和旋刃', '逆转终章 · 一次跳跃中连续换层'][act + 1],
      '下一幕',
    ],
    lost: [
      '演出中断',
      reason + '，本幕机会已用尽。<br>试试在起跳后换层，松开方向键控制落点。',
      '重新开幕',
    ],
    won: ['星光谢幕', '三幕全部完成，十二颗星芒照亮了回家的路。', '再演一次'],
  }[mode]
  return `<div class="shade"><div class="panel"><div class="deco">✦ ACT 0${act + 1} ✦</div><h2>${title}</h2><p>${desc}</p>
 <div class="stats"><span>本幕 ★ ${stars.size} / ${target}</span><span>用时 ${time()}</span><span>失误 ${deaths}</span></div>
 ${start(action)}${mode === 'pause' ? '<button class="small" data-k="KeyR">R　重新开局</button>' : ''}</div></div>`
}
let previous = '',
  clock = 0
function render() {
  const html = screen()
  if (previous !== html) {
    ui.innerHTML = html
    previous = html
  }
  draw(game.mode === 'title' ? clock : game.frame)
}
let audio: AudioContext | undefined
function sound() {
  if (!audio || audio.state !== 'running' || manual) {
    game.events.length = 0
    return
  }
  for (const e of game.events.splice(0)) {
    const a = audio,
      o = a.createOscillator(),
      v = a.createGain(),
      t = a.currentTime
    const [from, to, d] = (
      {
        jump: [365, 720, 0.12],
        land: [135, 60, 0.075],
        turn: [480, 220, 0.14],
        star: [862, 1724, 0.23],
        die: [217, 42, 0.39],
        clear: [620, 1430, 0.52],
        start: [240, 610, 0.26],
      } as Record<string, number[]>
    )[e]
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + d)
    v.gain.setValueAtTime(0.001, t)
    v.gain.linearRampToValueAtTime(0.052, t + 0.008)
    v.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(v).connect(a.destination)
    o.start(t)
    o.stop(t + d)
  }
}
const manual = new URLSearchParams(location.search).has('replay')
function input(k: string, down: boolean) {
  if (down && !manual && window.AudioContext) {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  }
  game.key(k, down)
}
addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Enter') e.preventDefault()
  if (!e.repeat) input(e.code, true)
})
addEventListener('keyup', (e) => input(e.code, false))
ui.addEventListener('click', (e) => {
  const k = (e.target as HTMLElement).closest('button')?.dataset.k
  if (k) {
    input(k, true)
    input(k, false)
  }
})
addEventListener('blur', () => {
  if (game.mode === 'play') game.key('KeyP')
})
function advance(n: number) {
  for (let i = 0; i < n; i++) {
    if (game.mode === 'title' || game.mode === 'play' || game.mode === 'fall') clock++
    game.tick()
  }
  sound()
  render()
  return game.summary()
}
if (manual) {
  Object.assign(window, { advance })
  advance(0)
} else {
  let last = performance.now(),
    debt = 0
  function loop(now: number) {
    debt += Math.max(0, Math.min(150, now - last))
    last = now
    const n = Math.floor(debt / step)
    debt -= n * step
    advance(n)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
