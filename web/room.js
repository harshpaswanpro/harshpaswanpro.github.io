// A seven-sided store room at night. Every flask holds the picture of one project.
import * as T from 'three'
import { builder, canvas, tex, S, P, r0, woodC, speck, blotch } from './stage.js'
import { merge } from './merge.js'

export const D = 5.1, ANG = Math.PI * 2 / 7, WIDE = 2 * D * Math.tan(Math.PI / 7), ROWS = [3.4, 2.12, .84], R = .36
const V = `attribute vec2 cell;attribute float lit;varying vec3 n,p;varying vec2 c;varying float l;void main(){c=cell;l=lit;vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);p=q.xyz;n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*q;}`
const F = `uniform sampler2D map;uniform float t;varying vec3 n,p;varying vec2 c;varying float l;
float win(vec2 q,vec2 a,vec2 b){vec2 d=abs(q-a)-b;return smoothstep(.05,-.03,max(d.x,d.y));}
void main(){vec3 N=normalize(n),W=normalize(-p),A=normalize(cross(vec3(0.,1.,0.),W)),B=cross(W,A);vec2 q=vec2(dot(N,A),dot(N,B));float r=dot(q,q);
vec3 o;if(c.x<0.){o=vec3(.012,.03,.028)+vec3(.05,.09,.08)*smoothstep(-.1,-.9,q.y);}else{vec2 u=.5+q*(.375+.115*r);o=texture2D(map,vec2(c.x+u.x/8.,1.-c.y-(1.-u.y)/12.)).rgb;o=pow(o,vec3(1.08))*(1.12+.06*l);}
o*=mix(1.,.22,smoothstep(.62,1.,r));float f=pow(r,7.);o+=vec3(.36,.62,.52)*f*.55+vec3(1.,.72,.38)*f*smoothstep(-.2,.9,q.y)*.5;
vec2 s=vec2(q.x+.22*q.y*q.y,q.y);float w=win(s,vec2(-.38,.52),vec2(.09,.14))+win(s,vec2(-.6,.47),vec2(.06,.13));o+=vec3(1.,.93,.8)*w*.5;o+=vec3(.7,.95,.85)*pow(max(0.,1.-length(q-vec2(.42,-.66))*2.6),2.)*.35;
o+=vec3(1.,.75,.35)*l*pow(r,6.)*.45;gl_FragColor=vec4(o,1.);}`

export function room(items, groups) {
  const s = new T.Scene(), g = new T.Group(), b = builder(g); s.add(g); s.background = new T.Color('#04070d')
  const rep = (e, x, y) => tex(e, x, y), wood = S('#fff', { map: rep(woodC('#4a2a17', '#1d0e07', '#7a4a28', 420), 1.6, .4), roughness: .42 }), dark = S('#fff', { map: rep(woodC('#33200f', '#150b05', '#58381d', 420), 1, 1), roughness: .5 }), brass = S('#d6a350', { metalness: .85, roughness: .28 }), cork = S('#c79560', { roughness: .95 })
  const wall = S('#fff', { map: rep(canvas(512, 512, (q, w, h) => { q.fillStyle = '#123329'; q.fillRect(0, 0, w, h); blotch(q, w, h, 16, '0,0,0', .12, 160); blotch(q, w, h, 10, '90,150,120', .07, 130); speck(q, w, h, 5000, ['#0b211a', '#1f4a3c'], .5, 2); for (let i = 0; i < 6; i++) { q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(i * w / 6, 0, 3, h); q.fillStyle = 'rgba(255,255,255,.07)'; q.fillRect(i * w / 6 + 4, 0, 2, h) } }), 2.4, 1), roughness: .7 })
  // floor, dome and stars
  const tile = rep(canvas(1024, 1024, (q, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { q.fillStyle = (i + j) % 2 ? '#e6dcc4' : '#17352d'; q.fillRect(i * 128, j * 128, 128, 128); q.globalAlpha = .1 * r0(i * 9 + j); q.fillStyle = '#000'; q.fillRect(i * 128, j * 128, 128, 128); q.globalAlpha = 1; q.strokeStyle = 'rgba(0,0,0,.45)'; q.lineWidth = 3; q.strokeRect(i * 128, j * 128, 128, 128) } blotch(q, w, h, 30, '40,25,10', .1, 170) }), 4, 4)
  const fl = b.add(new T.CircleGeometry(D / Math.cos(ANG / 2), 7), S('#fff', { map: tile, roughness: .24, metalness: .05 }), 0, 0, 0); fl.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - ANG / 2); fl.castShadow = false
  for (const q of [1.5, 1.62]) { const o = b.add(new T.TorusGeometry(q, .014, 6, 90), brass, 0, .004, 0); o.rotation.x = Math.PI / 2 }
  const N = 1700, pos = new Float32Array(N * 3), col = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r0(i) * 6.283, e = Math.asin(.12 + .88 * r0(i + .3)), k = .25 + 1.6 * r0(i * 3) ** 5; pos.set([60 * Math.cos(a) * Math.cos(e), 60 * Math.sin(e), 60 * Math.sin(a) * Math.cos(e)], i * 3); col.set([k, k * (.85 + .15 * r0(i * 7)), k * (.75 + .4 * r0(i * 5))], i * 3) }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); sg.setAttribute('color', new T.BufferAttribute(col, 3)); s.add(new T.Points(sg, new T.PointsMaterial({ vertexColors: true, size: 2.2, sizeAttenuation: false })))
  const sky = new T.Mesh(new T.SphereGeometry(80, 32, 20), new T.MeshBasicMaterial({ side: T.BackSide, map: tex(canvas(8, 256, (q, w, h) => { const z = q.createLinearGradient(0, 0, 0, h); z.addColorStop(0, '#0b1a38'); z.addColorStop(.5, '#1a2c4c'); z.addColorStop(1, '#05070d'); q.fillStyle = z; q.fillRect(0, 0, w, h) })) })); s.add(sky)
  const H = 5.35, TOP = 8.1; for (let i = 0; i < 14; i++) { const a = i * ANG / 2 + ANG / 2, q = (i % 2 ? D : D / Math.cos(ANG / 2)) - .05, pt = []; for (let k = 0; k <= 8; k++) { const e = k / 8 * Math.PI / 2; pt.push([q * Math.cos(e) * Math.sin(a), H + (TOP - H) * Math.sin(e), q * Math.cos(e) * Math.cos(a)]) } b.pipe(pt, i % 2 ? .025 : .05, i % 2 ? brass : dark, g, 24) }
  for (const k of [.32, .66]) { const e = k * Math.PI / 2, o = b.add(new T.TorusGeometry(D * 1.03 * Math.cos(e), .025, 6, 60), brass, 0, H + (TOP - H) * Math.sin(e), 0); o.rotation.x = Math.PI / 2 }
  // name plates in one picture
  const LW = 512, LH = 88, names = [...items.map(q => q.t), 'The next one'], plate = canvas(LW * 8, LH * 12, q => { q.textAlign = 'center'; q.textBaseline = 'middle'; names.forEach((n, i) => { const x = i % 8 * LW, y = (i >> 3) * LH; q.fillStyle = '#efe3c6'; q.fillRect(x, y, LW, LH); q.strokeStyle = '#7b5a2a'; q.lineWidth = 3; q.strokeRect(x + 7, y + 7, LW - 14, LH - 14); q.fillStyle = '#20180d'; let f = 46; do q.font = `400 ${f}px Head`; while (q.measureText(n).width > LW - 44 && --f > 20); q.fillText(n, x + LW / 2, y + LH / 2 + 2) }) }), pt = tex(plate), pm = S('#fff', { map: pt, roughness: .8 })
  // seven walls
  const spots = [], hub = [], n = items.length + 1, body = new T.SphereGeometry(R, 40, 28), cell = new Float32Array(n * 2), lit = new Float32Array(n), M = new T.Matrix4(), c3 = new T.Color()
  const glass = new T.MeshStandardMaterial({ color: '#bfe5d6', roughness: .05, metalness: .1, transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false }), lathe = p => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 28)
  const map = new T.TextureLoader().load('atlas.jpg', () => s.userData.ready?.()); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
  body.setAttribute('cell', new T.InstancedBufferAttribute(cell, 2)); body.setAttribute('lit', new T.InstancedBufferAttribute(lit, 1))
  const balls = b.inst(body, new T.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { map: { value: map }, t: { value: 0 } } }), n), necks = b.inst(lathe([[.1, .335], [.088, .37], [.082, .42], [.08, .56], [.102, .575], [.102, .595], [.082, .6]]), glass, n), corks = b.inst(lathe([[0, .54], [.072, .54], [.09, .67], [.075, .69], [0, .69]]), cork, n), rings = b.inst(new T.TorusGeometry(.17, .045, 10, 28), cork, n), knobs = b.inst(new T.SphereGeometry(.028, 12, 8), brass, 7 * 12)
  const glow = new T.InstancedMesh(new T.PlaneGeometry(1.7, 1.25), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, map: tex(canvas(128, 128, q => { const z = q.createRadialGradient(64, 64, 6, 64, 64, 64); z.addColorStop(0, 'rgba(255,255,255,.75)'); z.addColorStop(.5, 'rgba(255,255,255,.2)'); z.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = z; q.fillRect(0, 0, 128, 128) })) }), n); glow.frustumCulled = false; g.add(glow)
  balls.castShadow = false; necks.castShadow = false
  let kn = 0, id = 0; const count = groups.map(() => 0)
  const free = groups.map((_, w) => items.filter(q => q.g === w).length).reduce((m, v, w, a) => v < a[m] ? w : m, 0), full = groups.map((_, w) => items.filter(q => q.g === w).length + (w === free))
  // up to five flasks on a board, the fuller boards on top
  const slot = (i, w, k) => { let row = 0, inRow = Math.ceil(full[w] / 3), left = full[w], at = k; while (at >= inRow) { at -= inRow; left -= inRow; row++; inRow = Math.ceil(left / (3 - row)) } const a = w * ANG, x = (at - (inRow - 1) / 2) * (inRow > 4 ? .94 : inRow > 3 ? 1.13 : 1.36), y = ROWS[row] + .05 + R, z = -(D - .36), p = new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), -a), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -a), one = new T.Vector3(1, 1, 1); M.compose(p, q, one); for (const o of [balls, necks, corks]) o.setMatrixAt(i, M)
    M.compose(new T.Vector3(p.x, ROWS[row] + .045, p.z), q.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2)), one); rings.setMatrixAt(i, M); M.compose(new T.Vector3(x, y, -(D - .035)).applyAxisAngle(new T.Vector3(0, 1, 0), -a), q, one); glow.setMatrixAt(i, M)
    glow.setColorAt(i, c3.set(items[i]?.k ?? '#0a1512').multiplyScalar(items[i] ? .62 : .1)); cell.set(items[i] ? [i % 8 / 8, (i >> 3) / 12] : [-1, 0], i * 2)
    const pl = new T.PlaneGeometry(full[w] > 12 ? .9 : .98, full[w] > 12 ? .155 : .168), uv = pl.attributes.uv; for (let j = 0; j < 4; j++) uv.setXY(j, (i % 8 + uv.getX(j)) / 8, 1 - ((i >> 3) + 1 - uv.getY(j)) / 12); const o = b.add(pl, pm, x, ROWS[row] - .045, -(D - .725), hub[w], false); o.receiveShadow = false; spots[i] = { p, w, a } }
  for (let w = 0; w < 7; w++) {
    const q = new T.Group(); q.rotation.y = -w * ANG; g.add(q); hub[w] = q
    b.box(WIDE, H, .08, wall, 0, H / 2, -D - .04, q); for (const y of ROWS) { b.box(WIDE - .2, .1, .68, wood, 0, y - .05, -(D - .36), q, .012); b.bar(.012, WIDE - .3, brass, 0, y + .1, -(D - .69), 'x', q, 8) }
    b.box(WIDE - .2, .72, .56, dark, 0, .37, -(D - .3), q); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { b.box(.71, .3, .03, wood, (k - 2.5) * .755, .2 + r * .33, -(D - .59), q); M.makeTranslation((k - 2.5) * .755, .2 + r * .33, -(D - .63)); M.premultiply(new T.Matrix4().makeRotationY(-w * ANG)); knobs.setMatrixAt(kn++, M) }
    const e = b.cyl(.13, .16, H, wood, -WIDE / 2, H / 2, -D + .06, q, 14); e.rotation.y = .3; b.cyl(.19, .19, .16, brass, -WIDE / 2, .08, -D + .06, q, 18); b.cyl(.2, .15, .2, wood, -WIDE / 2, H - .1, -D + .06, q, 18)
    b.box(WIDE, .16, .3, wood, 0, H - .06, -D + .12, q)
    const sg = b.sheet(3.3, .44, 1320, 176, 0, 4.83, -(D - .2), 0, q); sg.g.fillStyle = '#0c241d'; sg.g.fillRect(0, 0, 1320, 176); sg.g.strokeStyle = '#d9a955'; sg.g.lineWidth = 5; sg.g.strokeRect(12, 12, 1296, 152); sg.g.fillStyle = '#f2c979'; sg.g.textAlign = 'center'; sg.g.font = '400 96px Head'; sg.g.fillText(groups[w], 660, 92); sg.up(); sg.o.material.emissive = new T.Color('#fff'); sg.o.material.emissiveMap = sg.o.material.map; sg.o.material.emissiveIntensity = .35
    b.box(3.42, .54, .06, wood, 0, 4.83, -(D - .16), q)
    b.pipe([[0, 5.2, -D + .1], [0, 5.35, -D + .5], [0, 5.3, -D + .85]], .018, brass, q, 16); const sh = b.turn([[.03, .1], [.1, .07], [.19, -.05]], S('#0f4b39', { side: T.DoubleSide, metalness: .3, roughness: .3 }), 0, 5.2, -D + .88, q); sh.rotation.x = -.3; b.add(new T.SphereGeometry(.055, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(3.2, 2, .9) }), 0, 5.14, -D + .86, q, false)
  }
  groups.forEach((_, w) => { items.forEach((q, i) => { if (q.g === w) slot(i, w, count[w]++) }) }); id = items.length; slot(id, free, count[free])
  // three lamps give the light, always at the walls in view
  const lamps = [0, 1, 2].map(() => b.spot('#ffc27a', 30, [0, 5.1, 0], [0, 1.2, 0], .95, .9, 0, g, 1.5)); lamps.forEach(l => l.castShadow = false); let near = -9
  const light = yaw => { const c = -yaw / ANG, w = Math.round(c); if (w === near) return; near = w; for (let k = 0; k < 3; k++) { const m = w - 1 + k, l = lamps[((m % 3) + 3) % 3], a = m * ANG; l.position.set(Math.sin(a) * (D - 1.3), 5.1, -Math.cos(a) * (D - 1.3)); l.target.position.set(Math.sin(a) * (D - .25), 1.2, -Math.cos(a) * (D - .25)) } }; light(0)
  // a library ladder leaning on one corner
  const ld = new T.Group(); ld.rotation.y = -3.46 * ANG; ld.scale.x = .82; g.add(ld); const li = new T.Group(); li.position.set(0, 0, -D + .95); li.rotation.x = -.13; ld.add(li); for (const x of [-.24, .24]) b.box(.06, 4.6, .09, wood, x, 2.3, 0, li); for (let i = 0; i < 12; i++) b.bar(.022, .48, wood, 0, .35 + i * .36, 0, 'x', li, 10)
  s.add(new T.HemisphereLight('#7f9fc4', '#3a2412', .95)); b.point('#ffd9a0', 9, 0, 4.4, 0, 0)
  for (const o of [balls, necks, corks, rings, knobs, glow]) o.instanceMatrix.needsUpdate = true
  merge(g)
  return { s, g, balls, spots, lit, setLit: () => body.attributes.lit.needsUpdate = true, glow, necks, corks, next: id, light }
}
