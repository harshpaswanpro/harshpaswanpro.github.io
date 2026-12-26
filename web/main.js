import * as T from 'three'
import { $, makeStage, calm, touch } from './stage.js'
import { room, ANG, D } from './room.js'
import data from './data.json'

const { items, groups } = data, KIND = { R: 'Real data', S: 'Simulation, made-up data', P: 'Public practice data' }, site = 'https://harshpaswanpro.github.io/', code = 'https://github.com/harshpaswanpro/'
let on = -1, over = -1, bay = 0, idle = true, W = null, st = null
const list = $('list'), card = $('card')

function openList(open, push = true) { list.hidden = !open; document.body.classList.toggle('listing', open); if (open) { close(false); $('q').focus({ preventScroll: true }) } else $('all').focus({ preventScroll: true }); if (push) history.replaceState(null, '', open ? '#list' : location.pathname) }
$('all').onclick = () => openList(true); $('back').onclick = () => openList(false)
// search and filters of the list
let pick = 'all'; const cards = [...document.querySelectorAll('.p')]
const sift = () => { const w = $('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0; for (const c of cards) { const q = items[c.dataset.i], ok = (pick === 'all' || (pick === 'real' ? q.d === 'R' : q.g === +pick)) && w.every(x => (q.t + ' ' + q.q + ' ' + q.a + ' ' + groups[q.g]).toLowerCase().includes(x)); c.hidden = !ok; n += ok } $('n').textContent = n ? `${n} of ${items.length} projects` : 'Nothing found. Try another word.' }
$('q').oninput = sift; for (const b of document.querySelectorAll('#cut button')) b.onclick = () => { pick = b.dataset.f; document.querySelectorAll('#cut button').forEach(o => o.setAttribute('aria-pressed', o === b)); sift() }

const view = () => st.tall() ? 86 : 61
function face(w, s = 1.5) { bay = (w + 7) % 7; idle = false; const a = -bay * ANG; st.free = 1; st.fly([0, 2.5, 0], [-Math.sin(a) * D, 2.42, -Math.cos(a) * D], view(), s, .04); document.querySelectorAll('#bays button').forEach((b, i) => b.setAttribute('aria-pressed', i === bay)) }
function close(back = true) { if (on < 0) return; on = -1; card.hidden = true; document.body.classList.remove('near'); if (back && st?.gl) face(bay) }
function show(i) {
  i = (i + items.length) % items.length; on = i; const q = items[i]; document.body.classList.remove('intro'); document.body.classList.add('near'); idle = false
  card.hidden = false; $('pic').src = `covers/${q.s}.jpg`; $('pic').alt = `Picture from ${q.t}`; $('kind').textContent = groups[q.g]; $('name').textContent = q.t; $('ask').textContent = q.q; $('ans').textContent = q.a; $('data').textContent = KIND[q.d]; $('play').href = site + q.s + '/'; $('src').href = code + q.s; $('pos').textContent = `${i + 1} of ${items.length}`; card.scrollTop = 0; $('play').focus({ preventScroll: true })
  if (!st.gl) return
  const { p, a, w } = W.spots[i], tall = st.tall(), near = tall ? 2.75 : 2.15, side = tall ? 0 : .52, dir = new T.Vector3(Math.sin(a), 0, -Math.cos(a)), right = new T.Vector3(Math.cos(a), 0, Math.sin(a)); bay = w; st.free = .35
  const eye = p.clone().addScaledVector(dir, -near).addScaledVector(right, side), at = p.clone().addScaledVector(right, side); eye.y = p.y + .12; at.y = p.y + (tall ? -.62 : .06); if (tall) eye.y = p.y - .3; st.fly(eye.toArray(), at.toArray(), tall ? 52 : 44, 1.4, .02); document.querySelectorAll('#bays button').forEach((b, k) => b.setAttribute('aria-pressed', k === w))
}
$('shut').onclick = () => close(); $('nx').onclick = () => show(on + 1); $('pv').onclick = () => show(on - 1)
$('any').onclick = () => { let i; do i = Math.floor(Math.random() * items.length); while (i === on); show(i) }
$('start').onclick = () => { document.body.classList.remove('intro'); face(0) }
$('lft').onclick = () => face(bay - 1, 1.1); $('rgt').onclick = () => face(bay + 1, 1.1)
addEventListener('keydown', e => { if (!list.hidden) { if (e.key === 'Escape') openList(false); return } if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') on >= 0 ? show(on + 1) : go(1); else if (e.key === 'ArrowLeft') on >= 0 ? show(on - 1) : go(-1) })
const go = d => { document.body.classList.remove('intro'); face(bay + d, 1.1) }

st = makeStage($('c'), 'preview.jpg')
$('bays').innerHTML = groups.map((g, i) => `<button type="button" aria-pressed="false">${g}</button>`).join(''); [...$('bays').children].forEach((b, i) => b.onclick = () => { document.body.classList.remove('intro'); if (on >= 0) { on = -1; card.hidden = true; document.body.classList.remove('near') } face(i) })
async function boot() {
  if (!st.gl) { document.body.classList.remove('intro'); openList(true, false); return }
  await Promise.all([document.fonts.load('400 40px Head'), document.fonts.load('600 20px Body')]).catch(() => { })
  W = room(items, groups); st.scene(W.s, { exposure: 1.02, bloom: .32, threshold: 1.05, vignette: 1 }); W.s.userData.ready = () => window.__ready = true
  st.bake(W.s, W.g, [0, 2.6, 0], .32); start()
  const hit = r => { const h = r.intersectObject(W.balls, false)[0]; return h ? h.instanceId : -1 }
  st.hover = (r, e) => { if (on >= 0) { over = -1; return } over = hit(r); st.gl.domElement.style.cursor = over >= 0 && over < items.length ? 'pointer' : 'grab'; const t = $('tip'); if (over >= 0 && !touch) { t.hidden = false; t.textContent = items[over] ? items[over].q : 'Still empty. The next project goes here.'; t.style.transform = `translate(${Math.min(innerWidth - 300, e.clientX + 18)}px,${Math.min(innerHeight - 90, e.clientY + 18)}px)` } else t.hidden = true }
  $('c').onpointerleave = () => { over = -1; $('tip').hidden = true }
  st.click = r => { const i = hit(r); $('tip').hidden = true; if (i >= 0 && i < items.length) show(i); else if (on >= 0) close(); }
  st.frame = (now, dt) => { if (idle && document.body.classList.contains('intro') && !calm) st.pose.yaw -= dt * .035; W.light(st.pose.yaw); let ch = false; for (let i = 0; i < W.lit.length; i++) { const q = i === over || i === on ? 1 : 0, v = W.lit[i]; if (Math.abs(q - v) > .004) { W.lit[i] = v + (q - v) * Math.min(1, dt * 9); ch = true } } if (ch) W.setLit(); if (on < 0 && !st.moving && !document.body.classList.contains('intro')) { const b = ((Math.round(-st.pose.yaw / ANG) % 7) + 7) % 7; if (b !== bay) { bay = b; document.querySelectorAll('#bays button').forEach((o, i) => o.setAttribute('aria-pressed', i === b)) } } }
  let was = st.tall(); st.resized = () => { if (st.tall() !== was) { was = st.tall(); on >= 0 ? show(on) : document.body.classList.contains('intro') ? start() : face(bay, 0) } }
  st.start(); if (location.hash === '#list') openList(true, false); else { const i = items.findIndex(q => '#' + q.s === location.hash); if (i >= 0) show(i) }
}
const start = () => { const a = -.62 * ANG; st.fly(st.tall() ? [0, 2.9, 0] : [0, 2.35, 0], [-Math.sin(a) * D, st.tall() ? 1.6 : 2.5, -Math.cos(a) * D], st.tall() ? 78 : 58, 0, .04) }
boot(); window.__go = { show, face, openList, close }
