#!/usr/bin/env node
// The before-and-after report of the Guild Enamel interface (#307): node tools/guild-ui/report.mjs
// Reads what `scripts/ui-shots.mjs` photographed into reports/ui-guild/<phone|tablet|desktop>/<old|new>/<id>.jpg and writes
// reports/ui-guild-307.html. A shot that is missing on one side is named, never left out silently. Notes: reports/ui-guild/notes.json.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), DIR = join(ROOT, 'reports/ui-guild')
const DEVICES = { phone: 'Phone, landscape', tablet: 'Tablet, landscape', desktop: 'Desktop' }
const SECTIONS = [
  ['Level up', { 'level-up-1': 'Level up, the first moment', 'level-up-2': 'The shield', 'level-up-3': 'Life and mana fly to their bars', 'level-up-4': 'The bars fill' }],
  ['The fight', { 'hud-full': 'The whole HUD', 'hud-target': 'An enemy as target', 'hud-elite': 'An elite as target', 'hud-boss': 'A boss', 'world-bars': 'Levels over the enemies’ heads', 'hud-low': 'Low on health', 'hud-toasts': 'Loot, level-up and damage numbers', 'toast-item': 'An item received', 'hud-hurt': 'Being hit', 'hud-leave': 'The way out is open', 'fight-start': 'The first moment of a level' }],
  ['Prompts and lessons', { 'prompt-chest': 'Open a chest', 'prompt-mine': 'Mine ore', 'stop-potion': 'Lesson: the potion', 'stop-roll': 'Lesson: the roll', 'stop-king': 'Lesson: the king', coach: 'The coach', wanted: 'Wanted poster', bark: 'Someone speaks in the fight' }],
  ['Special fights', { 'siege-hud': 'Siege', 'assault-hud': 'Assault', 'chase-hud': 'Wagon chase', 'under-hud': 'Undercroft', 'ride-hud': 'The ride', celebrate: 'The feast', 'arena-banner': 'Arena wave' }],
  ['Start and story', { loading: 'Loading', 'hero-choice': 'Start', intro: 'Intro', chapter: 'Chapter card', 'chapter-king': 'Chapter card, the Goblin King', veil: 'Travel', ending: 'The ending' }],
  ['Windows', { pause: 'Pause', 'options-1': 'Options, tab 1', 'options-2': 'Options, tab 2', 'options-3': 'Options, tab 3', 'options-4': 'Options, tab 4', 'options-5': 'Options, tab 5', select: 'An open list', help: 'Controls', 'results-win': 'Victory', 'results-loss': 'Defeat', 'second-wind': 'Second wind', 'exit-portal': 'Leave the level', 'ads-blocked': 'Ads blocked', cheat: 'Cheat window' }],
  ['Rewards and choices', { 'camp-pick': 'Camp reward', 'king-hoard': 'The King’s Hoard', 'mentor-card': 'A skill book', unlock: 'Something new', 'arena-unlock': 'The arena opens', 'arena-start': 'Arena start', 'king-call': 'The Goblin King’s fate', 'woods-call': 'The woods’ fate', siege: 'Siege, choose' }],
  ['The hero’s book', { 'hero-character': 'Hero', 'hero-skills': 'Skills', 'hero-bag': 'Bag', 'hero-journal': 'Journal' }],
  ['Town and map', { town: 'The town', 'town-talk': 'A talk', 'town-choices': 'Answers', 'town-map': 'Town map', board: 'Notice board', contracts: 'Contracts', map: 'World map', 'map-pick': 'A place on the map', leaderboard: 'Leaderboard' }],
  ['Traders', { shop: 'Shop', 'quick-sell': 'Quick sell', trainer: 'Trainer', healer: 'Healer', alchemy: 'Alchemist', smith: 'Smith', 'sell-ore': 'Ore dealer' }],
  ['Fair games', { memory: 'Memory', 'item-battle': 'Item battle', cups: 'Cups', whack: 'Whack-a-Imp', 'ring-toss': 'Ring toss', arm: 'Arm-wrestle', 'arm-play': 'Arm-wrestle, playing' }]
]
const notes = existsSync(join(DIR, 'notes.json')) ? JSON.parse(readFileSync(join(DIR, 'notes.json'), 'utf8')) : {}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-')
const has = (d, l, id) => existsSync(join(DIR, d, l, `${id}.jpg`))
const missing = []; let pairs = 0
const side = (d, l, id, name) => has(d, l, id)
  ? `<img loading="lazy" src="ui-guild/${d}/${l}/${id}.jpg" alt="${esc(name)}, ${l === 'old' ? 'before' : 'after'}">`
  : `<span class="none">No picture</span>`
const card = (d, id, name) => {
  const o = has(d, 'old', id), n = has(d, 'new', id)
  // Tabs that a device does not have (the controls' are a computer's).
  if (!o && !n && /^options-[345]$/.test(id)) return ''
  if (o && n) pairs++; else missing.push(`${DEVICES[d]}: ${name}${o ? ' (after)' : n ? ' (before)' : ''}`)
  return `<article data-d="${d}"><h3>${esc(name)}</h3><button class="pair" ${o && n ? '' : 'disabled'} data-o="ui-guild/${d}/old/${id}.jpg" data-n="ui-guild/${d}/new/${id}.jpg" data-t="${esc(name)}, ${DEVICES[d]}"><span><b>Before</b>${side(d, 'old', id, name)}</span><span><b>After</b>${side(d, 'new', id, name)}</span></button>${notes[id] ? `<p class="soft">${esc(notes[id])}</p>` : ''}</article>`
}
const body = SECTIONS.map(([t, ids]) => `<section id="${slug(t)}"><h2>${esc(t)}</h2>${Object.keys(DEVICES).map(d => Object.entries(ids).map(([id, n]) => card(d, id, n)).join('')).join('')}</section>`).join('\n')
// Every portrait beside the sculpt it was painted from (`face-sheets.py` lays the three pictures ready).
const said = n => n.replace(/^boss-/, '').replace(/^sb(?=[A-Z])/, 'Silverbridge ').replace(/^sf(?=[A-Z])/, 'Sunford ').replace(/^hero-f-/, 'the girl hero, ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
const faces = `<section id="portraits"><h2>Portraits</h2><p class="soft">In each card: before, the sculpt, after. The bosses at the end are the heads on the results and the goal.</p><div class="faces">${JSON.parse(readFileSync(join(ROOT, 'tools/guild-ui/faces.json'), 'utf8')).flat().map(n => {
  const pic = (k, ext, alt) => existsSync(join(DIR, 'faces', `${n}-${k}.${ext}`)) ? `<img loading="lazy" src="ui-guild/faces/${n}-${k}.${ext}" alt="${esc(said(n))}, ${alt}">` : '<i>none</i>'
  return `<figure>${pic('old', 'webp', 'before')}${pic('sculpt', 'jpg', 'sculpt')}${pic('new', 'webp', 'after')}<figcaption>${esc(said(n))}</figcaption></figure>`
}).join('')}</div></section>`
// Every small picture: the old one and the new one, by what it is.
const FAMILIES = { 'icons/status': 'Statuses', 'icons/class': 'Class emblems', 'icons/herb': 'Herbs', 'icons/ore': 'Ores', 'icons/head': 'Heads in the chase', skills: 'Skills', items: 'Items' }
const small = JSON.parse(readFileSync(join(ROOT, 'tools/guild-ui/icons.json'), 'utf8')).flat()
const painted = small.filter(n => existsSync(join(ROOT, 'public/images/guild', `${n}.webp`)))
const icons = `<section id="icons"><h2>Icons</h2><p class="soft">In each pair: before, after. ${painted.length} of ${small.length} are painted.</p>${Object.entries(FAMILIES).map(([k, t]) => `<h3>${t}</h3><div class="icons">${painted.filter(n => n.startsWith(k)).map(n => {
  const name = said(n.split('/')[1].replace(/^(status|class|herb|ore|head)-/, ''))
  return `<figure><img loading="lazy" src="../public/images/${n}.webp" alt="${esc(name)}, before"><img loading="lazy" src="../public/images/guild/${n}.webp" alt="${esc(name)}, after"><figcaption>${esc(name)}</figcaption></figure>`
}).join('')}</div>`).join('')}</section>`
const intro = (notes.intro ?? []).map(p => `<p>${esc(p)}</p>`).join('')
const open = notes.open?.length ? `<section id="open"><h2>Open points</h2><ul>${notes.open.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''
writeFileSync(join(ROOT, 'reports/ui-guild-307.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Battlecross: the new interface, before and after</title><style>
:root{--bg:#f4ecdc;--paper:#fffaf0;--ink:#241910;--soft:#665141;--line:#d8c5a2;--navy:#1d2f4a;--gold:#e9b84a}
*{box-sizing:border-box}html{scroll-padding-top:120px}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Segoe UI",system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;background:var(--navy);color:#f8ecd0}header>div{display:flex;flex-wrap:wrap;gap:4px;max-width:1720px;margin:0 auto;padding:6px 20px}
nav a{display:inline-block;color:inherit;text-decoration:none;padding:7px 11px;font-size:15px}nav a:hover{text-decoration:underline}
.dev button{font:600 16px "Segoe UI",system-ui,sans-serif;padding:9px 18px;border:2px solid var(--gold);background:none;color:inherit;cursor:pointer}.dev button[aria-pressed=true]{background:var(--gold);color:var(--ink)}
main{max-width:1720px;margin:0 auto;padding:32px 20px 90px}h1{font-size:36px;line-height:1.15;margin:0 0 12px}h2{font-size:28px;margin:60px 0 10px;border-bottom:3px solid var(--gold);padding-bottom:6px}h3{font-size:19px;margin:26px 0 6px}p{margin:0 0 10px;max-width:78ch}.soft{color:var(--soft);font-size:15px}
.pair{all:unset;box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;cursor:zoom-in}.pair[disabled]{cursor:default}.pair:focus-visible{outline:3px solid var(--navy);outline-offset:4px}.pair span{display:block;position:relative;min-width:0}.pair b{display:block;font-size:14px;color:var(--soft)}.pair img{display:block;width:100%;height:auto;border-radius:4px}
.none{border:2px dashed var(--line);padding:34px;text-align:center;color:var(--soft)}.faces{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:14px;margin-top:16px}.faces figure{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--paper);border:1px solid var(--line);padding:8px}.faces img{width:100%;display:block;background:#1f3350}.faces i{display:grid;place-items:center;color:var(--soft)}.faces figcaption{grid-column:1/-1;font-size:15px;color:var(--soft)}.faces figcaption::first-letter{text-transform:uppercase}
.icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}.icons figure{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:2px;background:var(--paper);border:1px solid var(--line);padding:6px}.icons img{width:100%;display:block;background:#1f3350}.icons figcaption{grid-column:1/-1;font-size:13px;color:var(--soft);overflow-wrap:anywhere}
[hidden]{display:none!important}
dialog{border:0;padding:0;background:#111;color:#fff;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog::backdrop{background:#000c}.big{position:relative;height:calc(100vh - 56px);display:grid;place-items:center}.big img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.bar{height:56px;display:flex;align-items:center;gap:16px;padding:0 18px}.bar input{flex:1;accent-color:var(--gold)}.bar button{font:600 15px "Segoe UI",sans-serif;padding:8px 14px;cursor:pointer}
@media(max-width:760px){.pair{grid-template-columns:1fr}}
</style></head><body>
<header><div class="dev" role="group" aria-label="Device">${Object.entries(DEVICES).map(([d, n], i) => `<button data-d="${d}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div><div><nav>${SECTIONS.map(([t]) => `<a href="#${slug(t)}">${esc(t)}</a>`).join('')}<a href="#portraits">Portraits</a><a href="#icons">Icons</a>${open ? '<a href="#open">Open points</a>' : ''}</nav></div></header>
<main><h1>The new interface, before and after</h1>${intro}<p class="soft">Pick a device at the top. Click a pair to lay both pictures over each other and slide between them.</p>
${body}${faces}${icons}${open}</main>
<dialog><div class="bar"><strong></strong><span>Before</span><input type="range" min="0" max="100" value="50" aria-label="Between before and after"><span>After</span><button>Close</button></div><div class="big"><img alt="Before"><img alt="After"></div></dialog>
<script>
const $=(s,r=document)=>r.querySelector(s),all=s=>[...document.querySelectorAll(s)],dlg=$('dialog'),[o,n]=dlg.querySelectorAll('img'),r=$('input',dlg)
const show=d=>{all('article').forEach(a=>a.hidden=a.dataset.d!==d);all('.dev button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d))}
all('.dev button').forEach(b=>b.onclick=()=>{const s=all('section').find(x=>x.getBoundingClientRect().bottom>140);show(b.dataset.d);if(scrollY>200)s?.scrollIntoView()})
const cut=()=>{const b=n.getBoundingClientRect(),k=Math.min(b.width/(n.naturalWidth||1),b.height/(n.naturalHeight||1)),w=(n.naturalWidth||1)*k,x=(b.width-w)/2;n.style.clipPath='inset(0 0 0 '+(x+w*(1-r.value/100))+'px)'}
all('.pair').forEach(p=>p.onclick=()=>{o.src=p.dataset.o;n.src=p.dataset.n;$('strong',dlg).textContent=p.dataset.t;r.value=50;dlg.showModal();cut()});r.oninput=cut;n.onload=cut;addEventListener('resize',cut);$('button',dlg).onclick=()=>dlg.close();show('phone')
</script></body></html>`)
console.log(`${pairs} pairs, ${missing.length} incomplete`); for (const m of missing) console.log('  -', m)
