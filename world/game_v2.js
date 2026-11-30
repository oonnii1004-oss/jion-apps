// 지오월드 게임 — 모험 지도 · 스테이지(채굴·제작·변신·보스) · 내 땅
{
const E = window.ENG, CURR = window.CURR, T = window.TENSES;
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dkey = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dkey(new Date(y, m - 1, d + n)); };
const isSunday = () => new Date().getDay() === 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ───────── 픽셀 텍스처 (지오월드가 직접 그린 블록) ─────────
const TEX = {};
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function tex(kind) {
  if (TEX[kind]) return TEX[kind];
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  const r = rng(kind.split('').reduce((a, ch) => a + ch.charCodeAt(0) * 31, 7));
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const noise = cols => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, cols[Math.floor(r() * cols.length)]); };
  const spots = (col, n, sz = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = col; g.fillRect(Math.floor(r() * (16 - sz)), Math.floor(r() * (16 - sz)), sz, sz); } };
  const frame = col => { g.strokeStyle = col; g.lineWidth = 1; g.strokeRect(.5, .5, 15, 15); };
  switch (kind) {
    case 'dirt': noise(['#8B5A2B', '#7A4E25', '#9A6634', '#6E4420']); break;
    case 'grass': noise(['#8B5A2B', '#7A4E25', '#9A6634']); for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) if (y < 3 || r() < .5) px(x, y, ['#5BB33D', '#4FA334', '#6CC04A'][Math.floor(r() * 3)]); break;
    case 'wood': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, y % 4 === 3 ? '#6E4A22' : ['#B8864B', '#A9793F', '#C2915A'][Math.floor(r() * 3)]); break;
    case 'stone': noise(['#8C8C8C', '#7E7E7E', '#9A9A9A', '#737373']); break;
    case 'copper': noise(['#D07A3E', '#BF6A30', '#E08A4A']); spots('#5FAF8F', 4); frame('#8A4A20'); break;
    case 'iron': noise(['#D8D8D8', '#C9C9C9', '#E6E6E6']); spots('#B7A28C', 3); frame('#8C8C8C'); break;
    case 'gold': noise(['#F2C230', '#E2B020', '#FFD84A']); spots('#FFF0A0', 4, 1); frame('#B88A10'); break;
    case 'diamond': noise(['#4FE3D8', '#3FCFC4', '#7FF2EA']); spots('#FFFFFF', 5, 1); frame('#1F9A92'); break;
    case 'emerald': noise(['#2ECC71', '#27B864', '#4FE08A']); spots('#C8FFD8', 4, 1); frame('#178A48'); break;
    case 'glass': g.fillStyle = 'rgba(190,235,255,.6)'; g.fillRect(0, 0, 16, 16); frame('#E8FAFF'); px(3, 3, '#fff'); px(4, 4, '#fff'); px(5, 5, '#fff'); break;
    case 'brick': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, (y % 4 === 3 || ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0)) ? '#D9C9B0' : ['#B5432F', '#A63B28', '#C24E38'][Math.floor(r() * 3)]); break;
    case 'door': noise(['#9A6634', '#8B5A2B']); g.fillStyle = '#6E4420'; g.fillRect(7, 0, 2, 16); g.fillStyle = '#BFE6FB'; g.fillRect(3, 3, 3, 3); g.fillRect(10, 3, 3, 3); px(11, 9, '#F2C230'); break;
    case 'torch': g.fillStyle = '#6E4420'; g.fillRect(7, 6, 2, 10); g.fillStyle = '#FFE14D'; g.fillRect(6, 2, 4, 4); g.fillStyle = '#FF8A00'; g.fillRect(7, 3, 2, 2); break;
    case 'bed': g.fillStyle = '#E5533D'; g.fillRect(0, 7, 16, 5); g.fillStyle = '#fff'; g.fillRect(0, 6, 5, 4); g.fillStyle = '#6E4420'; g.fillRect(0, 12, 2, 4); g.fillRect(14, 12, 2, 4); break;
    case 'fence': g.fillStyle = '#A9793F'; g.fillRect(2, 2, 3, 14); g.fillRect(11, 2, 3, 14); g.fillRect(0, 5, 16, 2); g.fillRect(0, 10, 16, 2); break;
    case 'leaves': noise(['#3F8A2A', '#4FA334', '#2F6E20', '#5BB33D']); break;
    case 'sand': noise(['#E8D79A', '#DCCB8A', '#F0E2AA']); break;
    case 'bedrock': noise(['#333', '#222', '#444', '#1a1a1a']); break;
    case 'sail': noise(['#FFFFFF', '#F4F4F4', '#EAEAEA']); break;
    case 'bone': g.fillStyle = '#F4EEDC'; g.fillRect(3, 6, 10, 4); g.fillRect(1, 4, 4, 3); g.fillRect(1, 9, 4, 3); g.fillRect(11, 4, 4, 3); g.fillRect(11, 9, 4, 3); break;
    case 'crack1': g.fillStyle = 'rgba(0,0,0,.55)'; [[7, 7], [8, 8], [6, 9], [9, 6]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); break;
    case 'crack2': g.fillStyle = 'rgba(0,0,0,.6)'; [[7, 7], [8, 8], [6, 9], [9, 6], [5, 10], [10, 5], [4, 7], [11, 9], [7, 12], [8, 3], [3, 11], [12, 4]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); break;
    default:
      if (kind.startsWith('ore_')) {
        noise(['#8C8C8C', '#7E7E7E', '#9A9A9A', '#737373']);
        const col = { dirt: '#B07A44', wood: '#D9A866', stone: '#4A4A4A', copper: '#E08A4A', iron: '#EAD7C0', gold: '#FFD84A', diamond: '#5FF5EA', emerald: '#3FE07F', glass: '#CFF4FF' }[kind.slice(4)] || '#fff';
        for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(r() * 12), y = 1 + Math.floor(r() * 12); g.fillStyle = '#2a2a2a'; g.fillRect(x, y + 2, 3, 1); g.fillStyle = col; g.fillRect(x, y, 3, 2); }
      }
  }
  return TEX[kind] = c.toDataURL();
}
const bg = k => `background-image:url(${tex(k)})`;

const ITEMS = { dirt: '흙', wood: '나무', stone: '돌', copper: '구리', iron: '철', gold: '금', diamond: '다이아', emerald: '에메랄드', glass: '유리', brick: '벽돌', door: '문', torch: '횃불', bed: '침대', fence: '울타리', leaves: '나뭇잎', sand: '모래', sail: '돛', bone: '뼈다귀' };
const MATOF = t => [null, 'dirt', 'dirt', 'wood', 'wood', 'stone', 'stone', 'copper', 'copper', 'iron', 'iron', 'iron', 'gold', 'gold', 'diamond', 'diamond', 'diamond', 'emerald'][t];
const CRAFTS = ['door', 'glass', 'torch', 'bed', 'brick', 'fence'];

// ───────── 저장 ─────────
const KEY = 'geoworld_v1';
const fresh = () => ({ cur: E.CI['B-1'], pin: '0000', goal: 100, opt: { neg: false, pqn: false }, blk: {}, said: 0, heard: 0, days: {}, streak: 0, dogName: '몽이', treats: 0, best: {}, pause: 2500, showPron: false, rate: 1, pass: 90, newPerDay: 2, inv: {}, stg: {}, land: null, signs: [], ships: 0 });
let S = fresh();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const day = () => { const k = dkey(); if (!S.days[k]) S.days[k] = { said: 0, heard: 0, done: false }; if (!S.days[k].newStages) S.days[k].newStages = []; return S.days[k]; };
const give = (k, n = 1) => { S.inv[k] = (S.inv[k] || 0) + n; };

const GAP = [0, 1, 3, 7, 14, 30, 60];
const isRust = b => b && b.due <= dkey();
function earn(id) {
  const t = dkey(), b = S.blk[id]; let kind = 'new';
  if (!b) S.blk[id] = { lv: 1, due: addDays(t, GAP[1]), n: 1 };
  else if (b.due <= t) { b.lv = Math.min(b.lv + 1, GAP.length - 1); b.due = addDays(t, GAP[b.lv]); b.n++; kind = 'fix'; }
  else { b.n++; kind = 'again'; }
  S.said++; const d = day(); d.said++;
  if (!d.done && d.said >= S.goal) {
    d.done = true; const y = addDays(t, -1), y2 = addDays(t, -2);
    const prev = (S.days[y] && S.days[y].done) || (new Date().getDay() === 1 && S.days[y2] && S.days[y2].done);
    S.streak = prev ? S.streak + 1 : 1;
    setTimeout(() => toast(`🎉 오늘 곡괭이 목표 ${S.goal}문장 달성! 연속 ${S.streak}일째`), 700);
  }
  if (Math.random() < 0.04) { S.treats++; give('bone'); setTimeout(() => toast(`🐶 ${S.dogName}가 뼈다귀를 물어 왔어요!`), 900); }
  save(); return kind;
}

// ───────── 소리 ─────────
let VOICE = null;
const pickVoice = () => { try { const vs = speechSynthesis.getVoices(); VOICE = vs.find(v => /en[-_]US/i.test(v.lang) && /Google/i.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang)) || null; } catch (e) {} };
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
const slug = t => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') + (/\?\s*$/.test(t) ? '_q' : '');
let AUD = null;
function ttsFallback(text, rate) {
  return new Promise(res => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate; if (VOICE) u.voice = VOICE; let d = false; const f = () => { if (!d) { d = true; res(); } }; u.onend = f; u.onerror = f; speechSynthesis.speak(u); setTimeout(f, 8000); } catch (e) { res(); } });
}
const stopAudio = () => { try { if (AUD) { AUD.onended = AUD.onerror = null; AUD.pause(); } } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
function speak(text, slow) {
  const rate = (S.rate || 1) * (slow ? 0.72 : 1);
  return new Promise(res => {
    stopAudio();
    const a = new Audio('audio/' + slug(text) + '.mp3'); AUD = a; a.playbackRate = rate; try { a.preservesPitch = true; } catch (e) {}
    let d = false; const f = () => { if (!d) { d = true; res(); } };
    a.onended = f;
    const fb = () => { if (!d) { d = true; ttsFallback(text, 0.85 * rate).then(res); } };
    a.onerror = fb; a.play().catch(fb); setTimeout(f, 12000);
  });
}
const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
let REC = null;
function listen(target) {
  return new Promise(res => {
    if (!SRc) return res({ best: 0, err: 'none' });
    try { if (REC) REC.abort(); } catch (e) {}
    const r = new SRc(); REC = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    let best = 0, heard = '', ended = false;
    r.onresult = ev => { const rs = ev.results[ev.results.length - 1]; for (let i = 0; i < rs.length; i++) { const sc = E.score(rs[i].transcript, target); if (sc >= best) { best = sc; heard = rs[i].transcript; } } if (best >= 0.999) try { r.stop(); } catch (e) {} };
    const fin = err => { if (!ended) { ended = true; res({ best, heard, err }); } };
    r.onerror = ev => fin(ev.error); r.onend = () => fin();
    try { r.start(); } catch (e) { fin('start'); }
    setTimeout(() => { try { r.stop(); } catch (e) {} }, 9000);
  });
}
const words = s => s.replace(/[.?!]/g, '').split(' ');
const EXP = { "don't": ['do', 'not'], "doesn't": ['does', 'not'], "didn't": ['did', 'not'], "isn't": ['is', 'not'], "aren't": ['are', 'not'], "wasn't": ['was', 'not'], "weren't": ['were', 'not'], "won't": ['will', 'not'], "can't": ['can', 'not'], "haven't": ['have', 'not'], "hasn't": ['has', 'not'], "hadn't": ['had', 'not'], "wouldn't": ['would', 'not'], "couldn't": ['could', 'not'], "shouldn't": ['should', 'not'] };
function diffWords(said, target) {
  const pool = said.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).flatMap(w => EXP[w] || [w]);
  return words(target).map(w => (EXP[w.toLowerCase()] || [w.toLowerCase()]).every(p => { const i = pool.indexOf(p); if (i >= 0) { pool.splice(i, 1); return true; } return false; }));
}

// ───────── 공통 ─────────
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function burst(el, kind, n = 8) {
  if (!el) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'part'; p.style.cssText = `${bg(kind)};left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
    document.body.appendChild(p);
    const dx = (Math.random() - .5) * 160, dy = -Math.random() * 120 - 20;
    const an = p.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * 1.2}px,${dy + 160}px)`, opacity: 0 }], { duration: 900, easing: 'ease-out' });
    an.onfinish = () => p.remove();
  }
}
const tenseChip = x => `<span class="tense"><img class="ico" src="${tex(MATOF(x.t))}">${x.t}. ${esc(T[x.t].name)} · ${esc(T[x.t].tip)}</span>`;
const formLabel = x => `${x.voice === 'a' ? '' : '수동 '}${{ s: '평서문', q: '의문문', n: '부정문' }[x.form]}`;
let STOP = 0;
function leave() { STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} }
const hud = (title, back) => `<div class="hud">${back ? `<button class="bk" id="back">◀</button>` : ''}<div class="t">${esc(title)}</div>
  <span class="chip">⛏ <span class="pickbar"><i style="width:${Math.min(100, day().said / S.goal * 100)}%"></i></span> ${day().said}/${S.goal}</span>
  <span class="chip">🔥 ${S.streak}</span></div>`;

// ───────── 말하기 상자 ─────────
// 원어민과 몇 % 같은지 보여주고, 기준(기본 90%) 이상이면 통과. 아이가 원하면 언제든 '다음'으로 넘어갈 수 있음(통과는 아님).
function sayBox(host, x, o) {
  const my = STOP; let tries = 0, busy = false;
  host.innerHTML = `<div class="say">
    <div>${tenseChip(x)} <span class="tense">${formLabel(x)}</span></div>
    <div class="ko">${esc(x.ko)}</div>
    <div class="en">${words(x.en).map((w, i) => `<span data-i="${i}">${esc(w)}</span>`).join(' ')}${/\?$/.test(x.en) ? '?' : '.'}</div>
    ${S.showPron ? `<div class="pr">${esc(x.pron)}</div>` : ''}
    <div class="row"><button class="bk" data-a="hear">🔊 듣기</button><button class="bk" data-a="slow">🐢 천천히</button><button class="bk r mic" data-a="mic">🎤 말하기</button>${SRc ? '' : '<button class="bk g" data-a="self">✋ 말했어요</button>'}</div>
    <div class="meter" style="display:none"><i></i><b></b></div>
    <div class="res"></div>
    <div class="nav">${o.prev ? '<button class="bk" data-a="prev">◀ 이전</button>' : '<span></span>'}<button class="bk" data-a="next">${o.nextLabel || '다음 ▶'}</button></div>
  </div>`;
  const q = s => host.querySelector(s), A = a => host.querySelector(`[data-a="${a}"]`);
  const spans = () => [...host.querySelectorAll('.en span')];
  const res = q('.res');
  A('hear').onclick = () => speak(x.en);
  A('slow').onclick = () => slowRead();
  if (o.prev) A('prev').onclick = () => { STOP++; stopAudio(); o.prev(); };
  A('next').onclick = () => { STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} o.skip(); };
  if (A('self')) A('self').onclick = () => pass(100);
  async function slowRead() {
    const sp = spans(); speak(x.en, true);
    const per = Math.max(420, 2400 / sp.length);
    for (let i = 0; i < sp.length; i++) { if (STOP !== my) return; sp.forEach(s => s.classList.remove('lit')); sp[i].classList.add('lit'); await sleep(per); }
    sp.forEach(s => s.classList.remove('lit'));
  }
  async function doListen() {
    if (busy || STOP !== my) return; busy = true;
    const mic = A('mic'); mic.classList.add('on'); mic.textContent = '🎤 듣는 중…'; res.textContent = ''; res.className = 'res';
    spans().forEach(s => s.classList.remove('bad'));
    const r = await listen(x.en);
    busy = false; if (STOP !== my) return;
    mic.classList.remove('on'); mic.textContent = '🎤 말하기';
    if (r.err === 'not-allowed' || r.err === 'service-not-allowed') { res.textContent = '마이크 허용이 필요해요 (주소창 왼쪽 → 마이크 허용)'; res.className = 'res no'; return; }
    const pct = Math.round((r.best || 0) * 100);
    const m = q('.meter'); m.style.display = '';
    m.querySelector('i').style.cssText = `width:${pct}%;background:${pct >= S.pass ? '#6CC04A' : pct >= 70 ? '#F2C230' : '#E5533D'}`;
    m.querySelector('b').textContent = `원어민과 ${pct}% 똑같아요`;
    if (pct >= S.pass) return pass(pct);
    tries++; res.className = 'res no';
    if (!r.heard) { res.textContent = '잘 안 들렸어요. 조금 더 크게!'; return; }
    const ok = diffWords(r.heard, x.en); spans().forEach((s, i) => { if (!ok[i]) s.classList.add('bad'); });
    if (tries === 1) { res.textContent = `빨간 단어를 잘 들어 봐요! ${S.pass}% 넘으면 통과`; await speak(x.en); }
    else { res.textContent = '한 단어씩 천천히 들어 봐요'; await slowRead(); }
  }
  A('mic').onclick = doListen;
  function pass(pct) {
    if (STOP !== my) return;
    const kind = earn(x.id);
    res.className = 'res ok';
    res.textContent = pct >= 98 ? '🌟 완벽해요! 보너스 재료!' : kind === 'fix' ? '🔧 녹슨 블록 수리!' : '✔ 통과!';
    o.pass(pct, kind);
  }
  if (o.auto !== false) speak(x.en).then(() => { if (STOP === my && SRc) doListen(); });
}

// ───────── 스테이지 ─────────
const STAGES = () => E.VERBS;
const st = base => S.stg[base] || (S.stg[base] = { ph: 0, stars: 0, mined: {} });
function stageOpen(i) {
  const vs = STAGES(), v = vs[i], s = st(v.base);
  if (s.ph >= 4 || s.started) return { ok: true };
  if (v.bi > S.cur) return { ok: false, why: `책 진도 ${v.book}에서 열려요` };
  if (i > 0 && st(vs[i - 1].base).ph < 4) return { ok: false, why: '앞 스테이지를 먼저 깨요' };
  if (isSunday()) return { ok: false, why: '일요일은 새 스테이지 쉬는 날! 깬 스테이지는 다시 할 수 있어요' };
  if (day().newStages.length >= S.newPerDay) return { ok: false, why: `새 스테이지는 하루 ${S.newPerDay}개까지! 내일 또 열려요` };
  return { ok: true };
}
function bldIcon(v, done) {
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  const pal = ['#B8864B', '#8C8C8C', '#B5432F', '#C2915A', '#9A9A9A'][v.i % 5];
  g.fillStyle = done ? pal : '#777'; g.fillRect(2, 7, 12, 9);
  g.fillStyle = done ? ['#B5432F', '#3F8A2A', '#2E7BB0', '#6E4420', '#F2C230'][v.i % 5] : '#555';
  for (let y = 0; y < 6; y++) g.fillRect(1 + y, 6 - y, 14 - y * 2, 1);
  g.fillStyle = done ? '#6E4420' : '#444'; g.fillRect(7, 11, 3, 5);
  g.fillStyle = done ? '#BFE6FB' : '#666'; g.fillRect(3, 9, 3, 2); g.fillRect(11, 9, 3, 2);
  return c.toDataURL();
}
const rustIds = () => Object.keys(S.blk).filter(id => { const [, vo, f, t] = id.split('|'); return isRust(S.blk[id]) && E.isOpen(vo, f, +t, S); });
function home() {
  leave(); document.body.className = '';
  const vs = STAGES(), d = day();
  const curIdx = vs.findIndex(v => st(v.base).ph < 4);
  const rust = rustIds().length;
  const shown = vs.slice(0, Math.max(10, curIdx + 5));
  app.innerHTML = hud('지오월드') + `
  <div class="row" style="justify-content:flex-start;margin:0 0 10px">
    <button class="bk g" id="goCur" style="font-size:22px">▶ 이어서 모험</button>
    <button class="bk y" data-go="land">🏗 내 땅</button>
    ${rust ? `<button class="bk r" data-go="night">🌙 녹슨 슬라임 ${rust}마리</button>` : ''}
    <button class="bk b" data-go="radio">📻 라디오</button>
    <button class="bk" data-go="bag">🎒 가방</button>
    <button class="bk" data-go="parent">👪</button>
  </div>
  <div class="world"><div class="path">${shown.map((v, i) => {
    const s = st(v.base), o = stageOpen(i), done = s.ph >= 4;
    return `<button class="node ${o.ok ? '' : 'lock'} ${i === curIdx ? 'cur' : ''}" data-i="${i}" style="${bg(done ? 'grass' : 'sand')}">
      <span class="num">${i + 1}</span>${done ? `<span class="st">${'⭐'.repeat(s.stars)}</span>` : ''}
      <img class="bld" src="${bldIcon(v, done)}" alt=""><span class="nm">${esc(v.bld)}</span></button>`;
  }).join('')}</div></div>
  <p class="note" style="color:#fff">책 진도 ${esc(CURR[S.cur].label)} · 오늘 새 스테이지 ${d.newStages.length}/${S.newPerDay} · 지금까지 말한 문장 ${S.said.toLocaleString()}개</p>`;
  bindGo();
  app.querySelectorAll('.node').forEach(b => b.onclick = () => { const i = +b.dataset.i, o = stageOpen(i); if (!o.ok) return toast(o.why); stage(vs[i].base); });
  $('#goCur').onclick = () => { if (curIdx < 0) return toast('모든 스테이지 클리어!'); const o = stageOpen(curIdx); if (!o.ok) return toast(o.why); stage(vs[curIdx].base); };
}
function bindGo() {
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ({ land, radio: radioMenu, parent: parentGate, bag, night, home })[b.dataset.go]());
  const bb = $('#back'); if (bb) bb.onclick = home;
}
const PH = ['⛏ 채굴', '🛠 제작', '🔨 변신', '👑 보스'];
function stage(base) {
  const v = E.VBY[base], s = st(base);
  if (!s.started) { s.started = true; day().newStages.push(base); save(); }
  if (s.ph >= 4) return replayMenu(v);
  [mine, craft, morph, boss][s.ph](v);
}
const qbar = s => `<div class="qbar">${PH.map((p, i) => `<span class="${s.ph > i ? 'done' : s.ph === i ? 'on' : ''}">${p}</span>`).join('')}</div>`;
function phaseDone(v, msg) { const s = st(v.base); s.ph++; save(); toast(msg); setTimeout(() => s.ph >= 4 ? clearStage(v) : stage(v.base), 900); }
function replayMenu(v) {
  leave(); document.body.className = ''; const s = st(v.base);
  app.innerHTML = hud(v.bld, true) + `<div class="panel" style="text-align:center"><div class="h2">${esc(v.bld)} ${'⭐'.repeat(s.stars)}</div>
  <p>${esc(v.base)} – ${esc(v.past)} – ${esc(v.pp)} · ${esc(v.k.stem)}다</p>
  <div class="row"><button class="bk g" id="r0">⛏ 다시 채굴</button><button class="bk y" id="r1">🛠 제작대</button><button class="bk" id="r2">🔨 변신</button><button class="bk r" id="r3">👑 보스 재도전</button></div>
  <p class="note">다시 하면 재료를 더 모을 수 있어요. 보스를 빨리 깨면 별이 올라가요.</p></div>`;
  bindGo();
  $('#r0').onclick = () => mine(v, true); $('#r1').onclick = () => craft(v, true); $('#r2').onclick = () => morph(v, true); $('#r3').onclick = () => boss(v, true);
}
const stmtIds = v => Array.from({ length: 17 }, (_, i) => `${v.base}|a|s|${i + 1}`);
function oreIds(v) { const ids = stmtIds(v); if (v.N) E.passiveT(S.cur).forEach(t => ids.push(`${v.base}|p|s|${t}`)); return ids; }
const backTo = v => () => { const s = st(v.base); return s.ph >= 4 ? replayMenu(v) : home(); };

// ⛏ 채굴 — 광석을 골라 문장을 말하면 곡괭이로 캐요
function mine(v, replay) {
  leave(); document.body.className = 'cave';
  const s = st(v.base), ids = oreIds(v);
  const got = replay ? {} : s.mined;
  let sel = Math.max(0, ids.findIndex(id => !got[id]));
  const paint = () => {
    app.innerHTML = hud(v.bld + ' · 광산', true) + qbar(s) + `
    <div class="mine">${ids.map((id, i) => { const x = E.byId(id), m = x.voice === 'p' ? 'glass' : MATOF(x.t); return `<button class="ore ${got[id] ? 'gone' : ''} ${i === sel ? 'sel' : ''}" data-i="${i}" style="${got[id] ? '' : bg('ore_' + m)}"><b>${x.voice === 'p' ? '수' + x.t : x.t}</b></button>`; }).join('')}</div>
    <p class="note" style="color:#ddd">광석을 고르고 문장을 말하면 캐져요! (${ids.filter(id => got[id]).length}/${ids.length})</p>
    <div id="sayhost"></div>`;
    $('#back').onclick = backTo(v);
    app.querySelectorAll('.ore').forEach(b => b.onclick = () => { sel = +b.dataset.i; paint(); });
    const x = E.byId(ids[sel]);
    sayBox($('#sayhost'), x, {
      prev: sel > 0 ? () => { sel--; paint(); } : null,
      skip: () => { sel = (sel + 1) % ids.length; paint(); },
      pass: async pct => {
        const my = STOP, ore = app.querySelector(`.ore[data-i="${sel}"]`), m = x.voice === 'p' ? 'glass' : MATOF(x.t);
        ore.insertAdjacentHTML('beforeend', `<span class="pick">⛏</span><span class="crk" style="${bg('crack1')}"></span>`);
        ore.classList.add('hit'); await sleep(350); ore.querySelector('.crk').style.backgroundImage = `url(${tex('crack2')})`; await sleep(350);
        burst(ore, m, 10); give(m, pct >= 98 ? 2 : 1); got[ids[sel]] = 1; save();
        await sleep(450); if (STOP !== my) return;
        const left = ids.filter(id => !got[id]);
        if (!left.length) { if (replay) { toast('광산을 다 캤어요!'); return replayMenu(v); } return phaseDone(v, '⛏ 광산 정복! 이제 제작대로!'); }
        sel = ids.indexOf(left.find(id => ids.indexOf(id) > sel) || left[0]); paint();
      }
    });
  };
  paint();
}

// 🛠 제작 — 방금 말한 문장을 색깔 블록으로 조립해서 아이템 만들기
const HELP = new Set(['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', "don't", "doesn't", "didn't", 'have', 'has', 'had', "haven't", "hasn't", "hadn't", 'will', "won't", 'would', "wouldn't", 'may', 'might', 'can', "can't", 'could', "couldn't", 'must', 'should', "shouldn't", 'not', 'be', 'been', 'being', "isn't", "aren't", "wasn't", "weren't"]);
const SUBJW = new Set(['i', 'you', 'he', 'she', 'we', 'they', 'it']);
function chunks(x) {
  const w = words(x.en), out = [], N = x.v.N ? x.v.N.toLowerCase() : null;
  for (let i = 0; i < w.length; i++) {
    const lw = w[i].toLowerCase();
    if (N) { const nl = N.split(' ').length; if (w.slice(i, i + nl).join(' ').toLowerCase() === N) { out.push({ w: w.slice(i, i + nl).join(' '), r: 's' }); i += nl - 1; continue; } }
    if (['going', 'have', 'has'].includes(lw) && (w[i + 1] || '').toLowerCase() === 'to') { out.push({ w: w[i] + ' to', r: 'h' }); i++; continue; }
    out.push({ w: w[i], r: SUBJW.has(lw) ? 's' : HELP.has(lw) ? 'h' : 'v' });
  }
  return out;
}
function tileBoard(host, x, opts) {
  const my = STOP, target = chunks(x), tiles = shuf(target.slice()), built = [];
  if (opts.hintFirst) built.push(tiles.find(t => t.w === target[0].w));
  const paint = () => {
    host.innerHTML = `<div class="table">
      ${opts.src ? `<div class="srcline">${chunks(opts.src).map(c => `<span class="tile ${c.r}">${esc(c.w)}</span>`).join('')}</div><div style="text-align:center;font:400 20px Jua;color:#fff">⬇ ${esc(opts.label || '')}</div>` : ''}
      <div class="ko" style="color:#fff;text-align:center">${esc(x.ko)}</div>
      <div class="slot">${built.map((c, k) => `<button class="tile ${c.r} ${opts.hintFirst && k === 0 ? 'fixed' : ''}" data-b="${k}">${esc(c.w)}</button>`).join('') || '<span style="color:#f3dcb5">블록을 순서대로 놓아요</span>'}</div>
      <div class="tiles">${tiles.map((c, k) => `<button class="tile ${c.r} ${built.includes(c) ? 'used' : ''}" data-t="${k}">${esc(c.w)}</button>`).join('')}</div>
      <div class="legend"><span><i style="background:#8EC5FF"></i>주어</span><span><i style="background:#FFE14D"></i>도우미</span><span><i style="background:#8EE07C"></i>동사</span></div>
      <div class="row"><button class="bk y" data-h="1">💡 힌트</button><button class="bk" data-h="2">🔊 듣기</button></div>
    </div>`;
    host.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      const c = tiles[+b.dataset.t]; if (built.includes(c)) return;
      if (c.w === target[built.length].w) { built.push(c); paint(); if (built.length === target.length && STOP === my) opts.onDone(); }
      else { b.classList.add('bounce'); setTimeout(() => b.classList.remove('bounce'), 350); }
    });
    host.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = +b.dataset.b; if (opts.hintFirst && k === 0) return; built.splice(k); paint(); });
    host.querySelector('[data-h="1"]').onclick = () => { const need = target[built.length]; if (!need) return; const el = [...host.querySelectorAll('[data-t]')].find(e => tiles[+e.dataset.t].w === need.w && !built.includes(tiles[+e.dataset.t])); if (el) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 450, iterations: 2 }); };
    host.querySelector('[data-h="2"]').onclick = () => speak(x.en);
  };
  paint();
}
function craft(v, replay) {
  leave(); document.body.className = '';
  const s = st(v.base), pool = shuf(stmtIds(v)).slice(0, 6); let k = 0;
  const next = () => {
    if (k >= pool.length) { if (replay) { toast('제작 완료!'); return replayMenu(v); } return phaseDone(v, '🛠 아이템 제작 완료! 이제 변신 망치!'); }
    const x = E.byId(pool[k]), item = CRAFTS[k % CRAFTS.length];
    app.innerHTML = hud(v.bld + ' · 제작대', true) + qbar(s) + `<p class="note" style="color:#fff;text-align:center;font-size:16px">${k + 1}/${pool.length} · 만들 아이템 <img class="ico" src="${tex(item)}"> ${ITEMS[item]} · 광산에서 말한 문장을 조립해요</p><div id="tb"></div><div id="sayhost"></div>`;
    $('#back').onclick = backTo(v);
    tileBoard($('#tb'), x, {
      hintFirst: k < 3, onDone: () => {
        give(item, 2); save(); burst($('#tb'), item, 8); toast(`${ITEMS[item]} 2개 완성!`);
        sayBox($('#sayhost'), x, { nextLabel: '다음 아이템 ▶', skip: () => { k++; next(); }, pass: () => setTimeout(() => { k++; next(); }, 900) });
      }
    });
  };
  next();
}

// 🔨 변신 — 내가 말한 평서문에서 출발 (책에서 배운 만큼만)
function morphTasks(v) {
  const tasks = [], qs = E.questionT(S.cur), ps = v.N ? E.passiveT(S.cur) : [];
  shuf(qs).slice(0, 4).forEach(t => tasks.push({ src: `${v.base}|a|s|${t}`, tgt: `${v.base}|a|q|${t}`, label: '의문문으로! 노란 도우미 블록이 맨 앞으로' }));
  shuf(ps).slice(0, 3).forEach(t => tasks.push({ src: `${v.base}|a|s|${t}`, tgt: `${v.base}|p|s|${t}`, label: `수동태로! 물건(${v.N})이 주인공` }));
  if (S.opt.neg) shuf(Array.from({ length: 15 }, (_, i) => i + 1)).slice(0, 2).forEach(t => tasks.push({ src: `${v.base}|a|s|${t}`, tgt: `${v.base}|a|n|${t}`, label: '부정문으로!' }));
  return shuf(tasks).slice(0, 5);
}
function morph(v, replay) {
  leave(); document.body.className = '';
  const s = st(v.base), tasks = morphTasks(v);
  if (!tasks.length) {
    app.innerHTML = hud(v.bld + ' · 변신 망치', true) + qbar(s) + `<div class="panel" style="text-align:center"><div class="h2">🔨 변신 망치는 아직 잠겨 있어요</div><p>${v.N ? '의문문은 C권을 배우면 열려요.' : `${esc(v.base)}는 목적어가 없어서 수동태로 못 바꿔요. 의문문은 C권에서 열려요.`}</p><div class="row"><button class="bk g" id="go">👑 보스에게 가기 ▶</button></div></div>`;
    $('#back').onclick = backTo(v); $('#go').onclick = () => replay ? replayMenu(v) : phaseDone(v, '보스 등장!');
    return;
  }
  let k = 0;
  const next = () => {
    if (k >= tasks.length) { if (replay) { toast('변신 완료!'); return replayMenu(v); } return phaseDone(v, '🔨 변신 성공! 보스가 나타났다!'); }
    const t = tasks[k], src = E.byId(t.src), x = E.byId(t.tgt);
    app.innerHTML = hud(v.bld + ' · 변신 망치', true) + qbar(s) + `<p class="note" style="color:#fff;text-align:center;font-size:16px">${k + 1}/${tasks.length} · 위 문장을 보고 바꿔서 쌓아요</p><div id="tb"></div><div id="sayhost"></div>`;
    $('#back').onclick = backTo(v);
    tileBoard($('#tb'), x, {
      src, label: t.label, hintFirst: k < 2, onDone: () => {
        give(x.voice === 'p' ? 'glass' : MATOF(x.t), 2); save(); burst($('#tb'), 'gold', 10);
        sayBox($('#sayhost'), x, { nextLabel: '다음 ▶', skip: () => { k++; next(); }, pass: () => setTimeout(() => { k++; next(); }, 900) });
      }
    });
  };
  next();
}

// 👑 보스 — 17시제를 차례로 말해 골렘 물리치기
function boss(v, replay) {
  leave(); document.body.className = 'cave';
  const s = st(v.base), ids = stmtIds(v), hit = new Set(); let i = 0; const t0 = Date.now();
  const map = ['.###.', '#o#o#', '#####', '.#.#.', '##.##', '##.##'];
  const golem = () => map.map((r, y) => [...r].map((c, x) => c === '.' ? '<i></i>' : `<i style="${bg(c === 'o' ? 'gold' : (x + y) % 2 ? 'iron' : 'stone')}"></i>`).join('')).join('');
  const nextI = () => { for (let k = 1; k <= ids.length; k++) { const j = (i + k) % ids.length; if (!hit.has(ids[j])) return j; } return i; };
  const paint = () => {
    const hp = ids.length - hit.size;
    app.innerHTML = hud(v.bld + ' · 보스', true) + qbar(s) + `<div class="boss"><div class="golem" id="g">${golem()}</div>
      <div><div class="h2" style="color:#fff">돌 골렘</div><div class="hp"><i style="width:${hp / ids.length * 100}%"></i><b>HP ${hp}/${ids.length}</b></div>
      <p class="note" style="color:#ddd">말할 때마다 공격! 빨리 깨면 별 3개 · ⏱ <span id="tm">0</span>초</p></div></div><div id="sayhost"></div>`;
    $('#back').onclick = backTo(v);
    const tm = setInterval(() => { const e = $('#tm'); if (!e) return clearInterval(tm); e.textContent = Math.round((Date.now() - t0) / 1000); }, 500);
    sayBox($('#sayhost'), E.byId(ids[i]), {
      skip: () => { i = nextI(); paint(); },
      pass: async () => {
        const my = STOP; hit.add(ids[i]); const g = $('#g'); g.classList.add('hurt'); burst(g, 'stone', 6); await sleep(450); if (STOP !== my) return;
        if (hit.size === ids.length) return win();
        i = nextI(); paint();
      }
    });
  };
  const win = () => {
    const sec = (Date.now() - t0) / 1000, stars = sec <= 100 ? 3 : sec <= 170 ? 2 : 1;
    s.stars = Math.max(s.stars || 0, stars); S.best[v.base] = Math.min(S.best[v.base] || 1e9, Math.round(sec * 1000)); give('emerald', stars); save();
    if (replay) { toast(`골렘 격파! ${'⭐'.repeat(stars)} (${Math.round(sec)}초)`); return replayMenu(v); }
    s.lastStars = stars; phaseDone(v, `👑 골렘 격파! ${'⭐'.repeat(stars)}`);
  };
  paint();
}

// 🏠 클리어 → 건물이 내 땅에 세워짐 · 5개마다 배
const LH = 14, GROUND = 10;
const groundCell = y => y === GROUND ? 'grass' : y > GROUND ? (y === LH - 1 ? 'bedrock' : 'dirt') : null;
function ensureLand() { if (!S.land || S.land.length !== LH) S.land = Array.from({ length: LH }, (_, y) => Array.from({ length: 28 }, () => groundCell(y))); }
function widenLand(n) { ensureLand(); S.land.forEach((row, y) => { while (row.length < n) row.push(groundCell(y)); }); }
function housePattern(v) {
  const wall = ['wood', 'stone', 'brick', 'wood', 'stone'][v.i % 5], roof = ['brick', 'wood', 'stone', 'leaves', 'brick'][v.i % 5];
  return ['..RRRRR..', '.RRRRRRR.', 'WWWWWWWWW', 'WGWWWWWGW', 'WWWWDWWWW', 'WWWWDWWWW'].map(r => [...r].map(c => ({ R: roof, W: wall, G: 'glass', D: 'door' })[c] || null));
}
const shipPattern = () => ['....S....', '...SSS...', '..SSSSS..', '....W....', 'WWWWWWWWW', '.WWWWWWW.'].map(r => [...r].map(c => ({ S: 'sail', W: 'wood' })[c] || null));
function placeStructure(pat, name) {
  ensureLand(); const x0 = 1 + S.signs.length * 11; widenLand(x0 + 12);
  pat.forEach((row, dy) => row.forEach((c, dx) => { if (c) S.land[GROUND - pat.length + dy][x0 + dx] = c; }));
  S.signs.push({ x: x0 + 4.5, y: GROUND - pat.length - 1, name });
}
function clearStage(v) {
  leave(); document.body.className = '';
  const s = st(v.base), pat = housePattern(v); placeStructure(pat, v.bld);
  const cleared = STAGES().filter(w => st(w.base).ph >= 4).length;
  let shipMsg = '';
  if (cleared % 5 === 0) { placeStructure(shipPattern(), `지오호 ${cleared / 5}`); S.ships = (S.ships || 0) + 1; shipMsg = `<p class="h2">⛵ 배 완성! 지오호 ${cleared / 5}가 내 땅에 생겼어요</p>`; }
  save();
  app.innerHTML = hud('스테이지 클리어!') + `<div class="panel" style="text-align:center">
    <div class="h2">🏠 ${esc(v.bld)} 완성!</div><div class="stars">${'⭐'.repeat(s.lastStars || s.stars || 1)}</div>
    <div class="reveal" id="rv" style="grid-template-columns:repeat(9,30px)">${pat.flat().map(c => `<i style="${c ? bg(c) : ''}"></i>`).join('')}</div>
    ${shipMsg}<p>보상: 에메랄드 ${s.lastStars || 1}개 · 내 땅에 건물이 세워졌어요 (${cleared}번째)</p>
    <div class="row"><button class="bk y" data-go="land">🏗 내 땅 보러 가기</button><button class="bk g" data-go="home">🗺 지도로</button></div></div>`;
  bindGo();
  const cells = [...app.querySelectorAll('#rv i')];
  cells.map((_, i) => i).sort((a, b) => Math.floor(b / 9) - Math.floor(a / 9) || a % 9 - b % 9).forEach((ci, n) => setTimeout(() => cells[ci] && cells[ci].classList.add('on'), 60 * n));
}

// 🏗 내 땅 — 모은 재료로 자유 건축
function land() {
  leave(); document.body.className = ''; ensureLand();
  let tool = 'pick';
  const hotKeys = () => ['pick', ...Object.keys(ITEMS).filter(k => k !== 'bone' && (S.inv[k] || 0) > 0)];
  const paintHot = () => {
    const h = $('#hot'); if (!h) return; const ks = hotKeys(); if (!ks.includes(tool)) tool = 'pick';
    h.innerHTML = ks.map(k => k === 'pick' ? `<button class="${tool === 'pick' ? 'sel' : ''}" data-k="pick" style="font-size:28px">⛏</button>` : `<button class="${tool === k ? 'sel' : ''}" data-k="${k}" style="background-image:url(${tex(k)})" aria-label="${ITEMS[k]}"><b>${S.inv[k]}</b></button>`).join('');
    h.querySelectorAll('button').forEach(b => b.onclick = () => { tool = b.dataset.k; paintHot(); });
  };
  const W = () => S.land[0].length;
  app.innerHTML = hud('내 땅', true) + `<div class="land" id="ld"><div class="lgrid" style="grid-template-columns:repeat(${W()},32px)">${S.land.map((row, y) => row.map((c, x) => `<div data-x="${x}" data-y="${y}" style="${c ? bg(c) : ''}"></div>`).join('')).join('')}
    ${S.signs.map(s => `<span class="sign" style="left:${s.x * 32}px;top:${Math.max(0, s.y) * 32 + 6}px">${esc(s.name)}</span>`).join('')}</div></div>
    <div class="hot" id="hot"></div>
    <p class="note" style="color:#fff">⛏ 곡괭이로 블록을 캐면 가방으로 돌아와요. 재료를 고르고 빈칸을 누르면 놓여요. 재료가 더 필요하면 광산에서 말해서 캐 와요!</p>`;
  bindGo(); paintHot();
  app.querySelectorAll('.lgrid div').forEach(c => c.onclick = () => {
    const x = +c.dataset.x, y = +c.dataset.y, cur = S.land[y][x];
    if (tool === 'pick') { if (!cur || cur === 'bedrock') return; give(cur === 'grass' ? 'dirt' : cur); S.land[y][x] = null; burst(c, cur, 5); c.style.backgroundImage = ''; }
    else { if (cur) return toast('빈칸에만 놓을 수 있어요'); if (!S.inv[tool]) return; S.inv[tool]--; S.land[y][x] = tool; c.style.backgroundImage = `url(${tex(tool)})`; }
    save(); paintHot();
  });
  const ld = $('#ld'); ld.scrollLeft = S.landScroll || 0; ld.onscroll = () => { S.landScroll = ld.scrollLeft; };
}
function bag() {
  leave(); document.body.className = '';
  const ks = Object.keys(ITEMS).filter(k => S.inv[k]);
  app.innerHTML = hud('가방', true) + `<div class="panel"><div class="h2">🎒 모은 재료</div>${ks.length ? `<div class="inv">${ks.map(k => `<div><img src="${tex(k)}" alt="">${ITEMS[k]}<br>${S.inv[k]}</div>`).join('')}</div>` : '<p>아직 비어 있어요. 광산에서 말해서 캐 와요!</p>'}
  <p class="note">시제가 어려울수록 귀한 재료: 1~2 흙 · 3~4 나무 · 5~6 돌 · 7~8 구리 · 9~11 철 · 12~13 금 · 14~16 다이아 · 17 에메랄드 · 수동태 유리</p></div>`;
  bindGo();
}

// 🌙 녹슨 슬라임 — 복습
function night() {
  leave(); document.body.className = 'cave';
  const ids = shuf(rustIds()); let i = 0;
  const paint = () => {
    if (i >= ids.length) { toast('🌅 슬라임을 모두 물리쳤어요!'); return home(); }
    app.innerHTML = hud('🌙 밤 방어', true) + `<div class="panel" style="text-align:center;background:#1f2a44;color:#fff"><div class="slime"></div><p>녹슨 문장 슬라임 ${ids.length - i}마리! 말하면 퐁 사라져요</p></div><div id="sayhost"></div>`;
    bindGo();
    sayBox($('#sayhost'), E.byId(ids[i]), { prev: i > 0 ? () => { i--; paint(); } : null, skip: () => { i++; paint(); }, pass: () => { burst(app.querySelector('.slime'), 'emerald', 10); give('iron'); save(); setTimeout(() => { i++; paint(); }, 800); } });
  };
  paint();
}

// 📻 라디오
function radioMenu() {
  leave(); document.body.className = '';
  const vs = E.verbsOpen(S);
  app.innerHTML = hud('📻 지오 라디오', true) + `<div class="panel"><div class="set">
    <label>채널 <select id="ch"><option value="mine">내가 모험한 건물</option><option value="all">열린 문장 섞어 듣기</option>${vs.map(v => `<option value="v:${v.base}">${esc(v.base)} (${esc(v.bld)})</option>`).join('')}</select></label>
    <label>따라 말할 시간 <select id="ps"><option value="1500">1.5초</option><option value="2500">2.5초</option><option value="4000">4초</option></select></label>
    <label>한국어 뜻 보이기 <input type="checkbox" id="kv" checked></label></div>
    <div class="row"><button class="bk g" id="go" style="font-size:22px">▶ 틀기</button></div>
    <p class="note">화면을 안 봐도 돼요. 문장이 나오면 쉬는 동안 따라 말해요. (들은 문장 ${S.heard.toLocaleString()}개)</p></div>`;
  bindGo(); $('#ps').value = String(S.pause || 2500);
  $('#go').onclick = () => {
    const ch = $('#ch').value; S.pause = +$('#ps').value; save();
    let ids;
    if (ch === 'mine') ids = Object.keys(S.stg).filter(b => S.stg[b].started && E.VBY[b]).flatMap(b => oreIds(E.VBY[b]));
    else if (ch === 'all') ids = shuf(vs.flatMap(v => E.sentencesOf(v, S))).slice(0, 80);
    else ids = E.sentencesOf(E.VBY[ch.slice(2)], S);
    if (!ids.length) return toast('틀 문장이 없어요. 먼저 모험을 시작해요!');
    radio(ids, $('#kv').checked);
  };
}
async function radio(ids, showKo) {
  leave(); const my = STOP; let i = 0;
  const paint = x => {
    app.innerHTML = hud('📻 지오 라디오') + `<div class="radio">${tenseChip(x)}<div class="en" style="color:#fff">${esc(x.en)}</div>${S.showPron ? `<div class="pr" style="color:#d9c9a8">${esc(x.pron)}</div>` : ''}${showKo ? `<div class="ko">${esc(x.ko)}</div>` : ''}<p class="note" style="color:#d9c9a8">${i + 1}/${ids.length} · 따라 말해 보세요</p></div>
    <div class="nav"><button class="bk" id="rp">◀ 이전</button><button class="bk r" id="stop">■ 끄기</button><button class="bk" id="rn">다음 ▶</button></div>`;
    $('#stop').onclick = () => { leave(); radioMenu(); };
    $('#rp').onclick = () => { i = Math.max(-1, i - 2); if (AUD && AUD.onended) AUD.onended(); stopAudio(); };
    $('#rn').onclick = () => { if (AUD && AUD.onended) AUD.onended(); stopAudio(); };
  };
  while (STOP === my && i < ids.length) {
    const x = E.byId(ids[i]); paint(x);
    await speak(x.en); if (STOP !== my) break;
    S.heard++; day().heard++; save();
    await sleep(S.pause || 2500); i++;
  }
  if (STOP === my) { toast('라디오 끝!'); radioMenu(); }
}

// 👪 부모 화면
function parentGate() {
  leave(); document.body.className = ''; let v = '';
  const paint = () => {
    app.innerHTML = hud('부모 화면', true) + `<div class="panel" style="text-align:center"><div class="h2">비밀번호 4자리</div><div class="dots">${'●'.repeat(v.length)}${'○'.repeat(4 - v.length)}</div>
    <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'].map(k => `<button class="bk" data-k="${k}">${k}</button>`).join('')}</div><p class="note">처음 비밀번호는 0000이에요.</p></div>`;
    bindGo();
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'C') v = ''; else if (k === '←') v = v.slice(0, -1); else if (v.length < 4) v += k; if (v.length === 4) { if (v === S.pin) return parent(); toast('비밀번호가 달라요'); v = ''; } paint(); });
  };
  paint();
}
function parent() {
  const last = Array.from({ length: 14 }, (_, i) => addDays(dkey(), -i));
  const cleared = STAGES().filter(w => st(w.base).ph >= 4).length;
  app.innerHTML = hud('부모 화면', true) + `<div class="panel"><div class="h2">📘 책 진도와 난이도</div><div class="set">
    <label>지금 배우는 권 <select id="cur">${CURR.map((c, i) => `<option value="${i}" ${i === S.cur ? 'selected' : ''}>${esc(c.label)} · ${esc(c.part)}</option>`).join('')}</select></label>
    <p class="note">고른 권까지만 열려요. 수동태: B-1 현재 → B-6 1~4번 → B-11 5~8번 → B-12 9~11번 → B-13 12~14번 → B-14 15~17번. 의문문: C-1부터 한 권에 한 시제씩, D권부터 전부.</p>
    <label>발음 통과 기준 (원어민과 같은 정도) <select id="pass">${[80, 85, 90, 95].map(n => `<option value="${n}" ${n === S.pass ? 'selected' : ''}>${n}%</option>`).join('')}</select></label>
    <label>하루 새 스테이지 수 <select id="npd">${[1, 2, 3].map(n => `<option ${n === S.newPerDay ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>하루 곡괭이 목표 (말한 문장) <select id="goal">${[50, 80, 100, 150, 200].map(n => `<option ${n === S.goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>부정문 열기 (책에서 아직 안 배움) <input type="checkbox" id="neg" ${S.opt.neg ? 'checked' : ''}></label>
    <label>영어 아래 한글 발음 보이기 <input type="checkbox" id="spr" ${S.showPron ? 'checked' : ''}></label>
    <label>영어 소리 빠르기 <select id="rate">${[[0.8, '천천히'], [0.9, '조금 천천히'], [1, '보통'], [1.1, '조금 빠르게']].map(([r, n]) => `<option value="${r}" ${r === (S.rate || 1) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>강아지 이름 <input type="text" id="dn" value="${esc(S.dogName)}" style="width:140px"></label></div></div>
  <div class="panel"><div class="h2">📊 기록</div><p>말한 문장 <b>${S.said.toLocaleString()}</b> · 들은 문장 <b>${S.heard.toLocaleString()}</b> · 연속 <b>${S.streak}</b>일 · 클리어한 건물 <b>${cleared}</b></p>
    <div style="overflow-x:auto"><table><tr><th>날짜</th><th>말한 문장</th><th>들은 문장</th><th>새 스테이지</th><th>목표</th></tr>${last.map(k => { const d = S.days[k] || {}; return `<tr><td>${k.slice(5)}</td><td>${d.said || 0}</td><td>${d.heard || 0}</td><td>${esc((d.newStages || []).map(b => E.VBY[b] ? E.VBY[b].bld : b).join(', ') || '–')}</td><td>${d.done ? '✅' : '–'}</td></tr>`; }).join('')}</table></div></div>
  <div class="panel"><div class="h2">💾 백업</div><div class="row" style="justify-content:flex-start"><button class="bk y" id="bk1">백업 파일 저장</button><label class="bk" style="display:inline-flex;align-items:center">백업 불러오기<input type="file" id="bk2" accept=".json,application/json" style="display:none"></label></div><p class="note">태블릿에만 저장돼요. 가끔 백업해 두세요.</p></div>
  <div class="panel"><div class="h2">🔑 비밀번호 바꾸기</div><div class="row" style="justify-content:flex-start"><input type="text" id="np" inputmode="numeric" maxlength="4" placeholder="새 4자리" style="width:140px"><button class="bk" id="npb">바꾸기</button></div></div>`;
  bindGo();
  const on = (id, f) => $(id).onchange = e => { f(e.target); save(); };
  on('#cur', t => { S.cur = +t.value; toast(`${CURR[S.cur].label}까지 열었어요`); });
  on('#pass', t => S.pass = +t.value); on('#npd', t => S.newPerDay = +t.value); on('#goal', t => S.goal = +t.value);
  on('#neg', t => S.opt.neg = t.checked); on('#spr', t => S.showPron = t.checked); on('#rate', t => S.rate = +t.value);
  on('#dn', t => S.dogName = t.value.trim().slice(0, 8) || '몽이');
  $('#npb').onclick = () => { const p = $('#np').value; if (/^\d{4}$/.test(p)) { S.pin = p; save(); toast('바꿨어요'); } else toast('숫자 4자리'); };
  $('#bk1').onclick = () => { const b = new Blob([JSON.stringify(S)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `지오월드_백업_${dkey()}.json`; document.body.appendChild(a); a.click(); a.remove(); };
  $('#bk2').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); if (!o || typeof o.blk !== 'object') throw 0; S = Object.assign(fresh(), o); save(); toast('불러왔어요!'); parent(); } catch (er) { toast('백업 파일이 아니에요'); } }; rd.readAsText(f); };
}

home();
}
