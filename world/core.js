// 지오월드 공통: 저장 · 그림 · 소리 · 말하기 · 미션 창 · 부모 화면
window.G = (() => {
const E = window.ENG, CURR = window.CURR, T = window.TENSES;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dkey = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dkey(new Date(y, m - 1, d + n)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };

// ───────── 픽셀 그림 (지오월드 오리지널) ─────────
const CAN = {};
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvas16(kind) {
  if (CAN[kind]) return CAN[kind];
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
    case 'log': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, (x % 5 === 0) ? '#4A3014' : ['#6E4A22', '#7A5228', '#5E3E1C'][Math.floor(r() * 3)]); break;
    case 'stone': noise(['#8C8C8C', '#7E7E7E', '#9A9A9A', '#737373']); break;
    case 'cobble': noise(['#7E7E7E', '#6A6A6A', '#9A9A9A']); g.fillStyle = '#4E4E4E'; [[0, 5], [0, 11], [5, 0], [11, 5], [6, 11]].forEach(([x, y]) => g.fillRect(x, y, 16, 1)); break;
    case 'copper': noise(['#D07A3E', '#BF6A30', '#E08A4A']); spots('#5FAF8F', 4); frame('#8A4A20'); break;
    case 'iron': noise(['#D8D8D8', '#C9C9C9', '#E6E6E6']); spots('#B7A28C', 3); frame('#8C8C8C'); break;
    case 'gold': noise(['#F2C230', '#E2B020', '#FFD84A']); spots('#FFF0A0', 4, 1); frame('#B88A10'); break;
    case 'diamond': noise(['#4FE3D8', '#3FCFC4', '#7FF2EA']); spots('#FFFFFF', 5, 1); frame('#1F9A92'); break;
    case 'emerald': noise(['#2ECC71', '#27B864', '#4FE08A']); spots('#C8FFD8', 4, 1); frame('#178A48'); break;
    case 'glass': g.fillStyle = 'rgba(190,235,255,.55)'; g.fillRect(0, 0, 16, 16); frame('#F0FCFF'); px(3, 3, '#fff'); px(4, 4, '#fff'); px(5, 5, '#fff'); px(10, 3, '#fff'); break;
    case 'brick': for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, (y % 4 === 3 || ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0)) ? '#D9C9B0' : ['#B5432F', '#A63B28', '#C24E38'][Math.floor(r() * 3)]); break;
    case 'door': noise(['#9A6634', '#8B5A2B']); g.fillStyle = '#6E4420'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); g.fillStyle = '#BFE6FB'; g.fillRect(4, 3, 8, 4); px(12, 9, '#F2C230'); break;
    case 'torch': g.fillStyle = '#6E4420'; g.fillRect(7, 6, 2, 10); g.fillStyle = '#FFE14D'; g.fillRect(6, 2, 4, 4); g.fillStyle = '#FF8A00'; g.fillRect(7, 3, 2, 2); break;
    case 'bed': g.fillStyle = '#E5533D'; g.fillRect(0, 8, 16, 5); g.fillStyle = '#fff'; g.fillRect(0, 7, 5, 4); g.fillStyle = '#6E4420'; g.fillRect(0, 13, 2, 3); g.fillRect(14, 13, 2, 3); break;
    case 'fence': g.fillStyle = '#A9793F'; g.fillRect(2, 2, 3, 14); g.fillRect(11, 2, 3, 14); g.fillRect(0, 5, 16, 2); g.fillRect(0, 10, 16, 2); break;
    case 'leaves': noise(['#3F8A2A', '#4FA334', '#2F6E20', '#5BB33D', 'rgba(0,0,0,0)']); break;
    case 'sand': noise(['#E8D79A', '#DCCB8A', '#F0E2AA']); break;
    case 'bedrock': noise(['#333', '#222', '#444', '#1a1a1a']); break;
    case 'sail': noise(['#FFFFFF', '#F4F4F4', '#EAEAEA']); break;
    case 'flower': g.fillStyle = '#3F8A2A'; g.fillRect(7, 8, 2, 8); g.fillStyle = '#FF6FA0'; g.fillRect(5, 3, 6, 6); g.fillStyle = '#FFE14D'; g.fillRect(7, 5, 2, 2); break;
    case 'farmland': noise(['#5E3B1A', '#6E4420', '#4E3014']); g.fillStyle = '#3E2410'; for (let y = 2; y < 16; y += 4) g.fillRect(0, y, 16, 1); break;
    case 'wheat0': g.fillStyle = '#5BB33D'; [[3, 13], [7, 12], [11, 13]].forEach(([x, y]) => g.fillRect(x, y, 1, 3)); break;
    case 'wheat1': g.fillStyle = '#4FA334'; [[2, 8], [5, 9], [8, 7], [11, 9], [14, 8]].forEach(([x, y]) => g.fillRect(x, y, 1, 16 - y)); break;
    case 'wheat2': g.fillStyle = '#9BB33D'; [[2, 4], [5, 5], [8, 3], [11, 5], [14, 4]].forEach(([x, y]) => g.fillRect(x, y, 1, 16 - y)); break;
    case 'wheat3': g.fillStyle = '#B88A10'; [[2, 4], [5, 5], [8, 3], [11, 5], [14, 4]].forEach(([x, y]) => g.fillRect(x, y + 3, 1, 13 - y)); g.fillStyle = '#F2C230'; [[1, 1], [4, 2], [7, 0], [10, 2], [13, 1]].forEach(([x, y]) => g.fillRect(x, y, 3, 4)); break;
    case 'seeds': g.fillStyle = '#5BB33D'; [[4, 6], [8, 4], [10, 9], [5, 10], [12, 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); g.fillStyle = '#3F8A2A'; [[6, 8], [9, 7]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'wheat': g.fillStyle = '#B88A10'; g.fillRect(7, 6, 2, 10); g.fillRect(4, 8, 2, 8); g.fillRect(10, 8, 2, 8); g.fillStyle = '#F2C230'; g.fillRect(6, 1, 4, 6); g.fillRect(3, 4, 4, 5); g.fillRect(9, 4, 4, 5); break;
    case 'egg': g.fillStyle = '#F4EEDC'; g.fillRect(5, 3, 6, 11); g.fillRect(4, 5, 8, 8); g.fillStyle = '#E2D8C0'; g.fillRect(9, 9, 2, 4); break;
    case 'milk': g.fillStyle = '#9A9A9A'; g.fillRect(3, 4, 10, 11); g.fillStyle = '#FFFFFF'; g.fillRect(4, 5, 8, 4); g.fillStyle = '#6A6A6A'; g.fillRect(2, 3, 12, 2); break;
    case 'wool': noise(['#FFFFFF', '#F2F2F2', '#E6E6E6']); break;
    case 'bread': g.fillStyle = '#B8742A'; g.fillRect(2, 6, 12, 7); g.fillRect(3, 5, 10, 1); g.fillStyle = '#E0A060'; g.fillRect(4, 7, 2, 1); g.fillRect(8, 7, 2, 1); g.fillRect(11, 8, 1, 1); break;
    case 'heart': g.fillStyle = '#FF4D6D'; g.fillRect(2, 4, 5, 5); g.fillRect(9, 4, 5, 5); g.fillRect(3, 8, 10, 3); g.fillRect(5, 11, 6, 2); g.fillRect(7, 13, 2, 1); break;
    case 'chest': noise(['#A9793F', '#9A6634']); g.fillStyle = '#5E3B1A'; g.fillRect(0, 6, 16, 1); g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillStyle = '#9A9A9A'; g.fillRect(7, 5, 2, 4); break;
    case 'bone': g.fillStyle = '#F4EEDC'; g.fillRect(3, 6, 10, 4); g.fillRect(1, 4, 4, 3); g.fillRect(1, 9, 4, 3); g.fillRect(11, 4, 4, 3); g.fillRect(11, 9, 4, 3); break;
    default:
      if (kind.startsWith('ore_')) {
        noise(['#8C8C8C', '#7E7E7E', '#9A9A9A', '#737373']);
        const col = { dirt: '#B07A44', wood: '#D9A866', stone: '#4A4A4A', copper: '#E08A4A', iron: '#EAD7C0', gold: '#FFD84A', diamond: '#5FF5EA', emerald: '#3FE07F' }[kind.slice(4)] || '#fff';
        for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(r() * 12), y = 1 + Math.floor(r() * 12); g.fillStyle = '#2a2a2a'; g.fillRect(x, y + 2, 3, 1); g.fillStyle = col; g.fillRect(x, y, 3, 2); }
      }
  }
  return CAN[kind] = c;
}
const URL_ = {}; const img = k => URL_[k] || (URL_[k] = canvas16(k).toDataURL());
// 도구 그림: 종류(pick/axe/shovel/hoe/sword) × 등급(1 나무 ~ 5 다이아)
const TIERC = [null, '#B8864B', '#8C8C8C', '#E6E6E6', '#F2C230', '#4FE3D8'];
function toolCanvas(type, tier) {
  const key = 'tool_' + type + tier; if (CAN[key]) return CAN[key];
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const head = TIERC[tier], dk = '#222';
  for (let i = 0; i < 9; i++) P('#6E4420', 4 + i, 14 - i - (type === 'sword' ? 0 : 0), 2, 2);  // 손잡이(대각선)
  if (type === 'pick') { P(dk, 3, 2, 11, 3); P(head, 4, 3, 9, 1); P(head, 3, 3, 1, 3); P(head, 13, 3, 1, 3); }
  if (type === 'axe') { P(dk, 8, 1, 6, 7); P(head, 9, 2, 4, 5); }
  if (type === 'shovel') { P(dk, 9, 1, 6, 6); P(head, 10, 2, 4, 4); }
  if (type === 'hoe') { P(dk, 7, 1, 7, 3); P(head, 8, 2, 5, 1); }
  if (type === 'sword') { x.clearRect(0, 0, 16, 16); for (let i = 0; i < 9; i++) P(head, 5 + i, 10 - i, 2, 2); P(dk, 3, 10, 5, 2); P(dk, 5, 8, 2, 5); P('#6E4420', 2, 13, 2, 2); }
  return CAN[key] = c;
}
const toolImg = (t, n) => URL_['tool_' + t + n] || (URL_['tool_' + t + n] = toolCanvas(t, n).toDataURL());
const TOOLS = { pick: '곡괭이', axe: '도끼', shovel: '삽', hoe: '괭이', sword: '칼' };
const TIERN = [null, '나무', '돌', '철', '금', '다이아'];


const ITEMS = { wood: '나무', stone: '돌', brick: '벽돌', glass: '유리', door: '문', dirt: '흙', cobble: '조약돌', log: '통나무', leaves: '나뭇잎', sand: '모래', copper: '구리', iron: '철', gold: '금', diamond: '다이아', emerald: '에메랄드', torch: '횃불', bed: '침대', fence: '울타리', flower: '꽃', sail: '돛', bone: '뼈다귀', seeds: '씨앗', wheat: '밀', egg: '달걀', milk: '우유', wool: '양털', bread: '빵', chest: '상자' };
const MATOF = t => [null, 'dirt', 'dirt', 'wood', 'wood', 'stone', 'stone', 'copper', 'copper', 'iron', 'iron', 'iron', 'gold', 'gold', 'diamond', 'diamond', 'diamond', 'emerald'][t];

// ───────── 저장 ─────────
const KEY = 'geoworld_v3';
const fresh = () => ({ cur: E.CI['B-1'], pin: '0000', goal: 100, opt: { neg: false }, blk: {}, said: 0, heard: 0, days: {}, streak: 0, dogName: '룽지', best: {}, pause: 2500, showPron: false, rate: 1, pass: 90, newPerDay: 2, inv: {}, stg: {}, world: null, signs: [], px: null, tools: { pick: 0, axe: 0, shovel: 0, hoe: 0, sword: 0 }, animals: null, crops: {}, clock: 0 });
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
    setTimeout(() => toast(`🎉 오늘 목표 ${S.goal}문장 달성! 연속 ${S.streak}일째`), 900);
  }
  save(); api.onEarn && api.onEarn(id); api.onChange && api.onChange(); return kind;
}
const rustIds = () => Object.keys(S.blk).filter(id => { const [, vo, f, t] = id.split('|'); return isRust(S.blk[id]) && E.isOpen(vo, f, +t, S); });

// ───────── 소리 ─────────
let VOICE = null;
const pickVoice = () => { try { const vs = speechSynthesis.getVoices(); VOICE = vs.find(v => /en[-_]US/i.test(v.lang) && /Google/i.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang)) || null; } catch (e) {} };
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
const slug = t => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') + (/\?\s*$/.test(t) ? '_q' : '');
let AUD = null;
function ttsFallback(text, rate) { return new Promise(res => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate; if (VOICE) u.voice = VOICE; let d = false; const f = () => { if (!d) { d = true; res(); } }; u.onend = f; u.onerror = f; speechSynthesis.speak(u); setTimeout(f, 8000); } catch (e) { res(); } }); }
const stopAudio = () => { try { if (AUD) { AUD.onended = AUD.onerror = null; AUD.pause(); } } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
function speak(text, slow) {
  const rate = (S.rate || 1) * (slow ? 0.72 : 1);
  return new Promise(res => {
    stopAudio();
    const a = new Audio((window.AUDIO_BASE || 'audio/') + slug(text) + '.mp3'); AUD = a; a.playbackRate = rate; try { a.preservesPitch = true; } catch (e) {}
    let d = false; const f = () => { if (!d) { d = true; res(); } };
    a.onended = f; const fb = () => { if (!d) { d = true; ttsFallback(text, 0.85 * rate).then(res); } };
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

// ───────── 화면 도구 ─────────
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
let STOP = 0;
const modal = $('#modal'), box = $('#box');
function openModal(html) { STOP++; stopAudio(); box.innerHTML = html; modal.classList.add('on'); api.paused = true; }
function closeModal() { STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} modal.classList.remove('on'); box.innerHTML = ''; api.paused = false; api.onChange && api.onChange(); }
const tenseChip = x => `<span class="tense"><img src="${img(MATOF(x.t))}">${x.t}. ${esc(T[x.t].name)} · ${esc(T[x.t].tip)}</span>`;
const formLabel = x => `${x.voice === 'a' ? '' : '수동 '}${{ s: '평서문', q: '의문문', n: '부정문' }[x.form]}`;

// ───────── 말하기 (원어민과 몇 % 같은지, 기준 이상이면 통과 · 언제든 넘기기 가능) ─────────
function sayBox(host, x, o) {
  const my = STOP; let tries = 0, busy = false;
  host.innerHTML = `<div class="ko">${esc(x.ko)}</div>
    <div class="en">${words(x.en).map((w, i) => `<span>${esc(w)}</span>`).join(' ')}${/\?$/.test(x.en) ? '?' : '.'}</div>
    ${S.showPron ? `<div class="pr">${esc(x.pron)}</div>` : ''}
    <div class="row"><button class="bk" data-a="hear">🔊 듣기</button><button class="bk" data-a="slow">🐢 천천히</button><button class="bk r mic" data-a="mic">🎤 말하기</button>${SRc ? '' : '<button class="bk g" data-a="self">✋ 말했어요</button>'}</div>
    <div class="meter" style="display:none"><i></i><b></b></div><div class="res"></div>
    <div class="nav">${o.prev ? '<button class="bk" data-a="prev">◀ 이전</button>' : '<span></span>'}<button class="bk" data-a="next">${o.nextLabel || '다음 ▶'}</button></div>`;
  const q = s => host.querySelector(s), A = a => host.querySelector(`[data-a="${a}"]`), spans = () => [...host.querySelectorAll('.en span')], res = q('.res');
  A('hear').onclick = () => speak(x.en);
  A('slow').onclick = () => slowRead();
  if (o.prev) A('prev').onclick = () => { STOP++; stopAudio(); o.prev(); };
  A('next').onclick = () => { STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} o.skip(); };
  if (A('self')) A('self').onclick = () => pass(100);
  async function slowRead() { const sp = spans(); speak(x.en, true); const per = Math.max(420, 2400 / sp.length); for (let i = 0; i < sp.length; i++) { if (STOP !== my) return; sp.forEach(s => s.classList.remove('lit')); sp[i].classList.add('lit'); await sleep(per); } sp.forEach(s => s.classList.remove('lit')); }
  async function doListen() {
    if (busy || STOP !== my) return; busy = true;
    const mic = A('mic'); mic.classList.add('on'); mic.textContent = '🎤 듣는 중…'; res.textContent = ''; res.className = 'res'; spans().forEach(s => s.classList.remove('bad'));
    const r = await listen(x.en); busy = false; if (STOP !== my) return;
    mic.classList.remove('on'); mic.textContent = '🎤 말하기';
    if (r.err === 'not-allowed' || r.err === 'service-not-allowed') { res.textContent = '마이크 허용이 필요해요 (주소창 왼쪽 → 마이크 허용)'; res.className = 'res no'; return; }
    const pct = Math.round((r.best || 0) * 100), m = q('.meter'); m.style.display = '';
    m.querySelector('i').style.cssText = `width:${pct}%;background:${pct >= S.pass ? '#6CC04A' : pct >= 70 ? '#F2C230' : '#E5533D'}`; m.querySelector('b').textContent = `원어민과 ${pct}% 똑같아요`;
    if (pct >= S.pass) return pass(pct);
    tries++; res.className = 'res no';
    if (!r.heard) { res.textContent = '잘 안 들렸어요. 조금 더 크게!'; return; }
    const ok = diffWords(r.heard, x.en); spans().forEach((s, i) => { if (!ok[i]) s.classList.add('bad'); });
    if (tries === 1) { res.textContent = `빨간 단어를 잘 들어 봐요! ${S.pass}% 넘으면 통과`; await speak(x.en); }
    else { res.textContent = '한 단어씩 천천히 들어 봐요'; await slowRead(); }
  }
  A('mic').onclick = doListen;
  function pass(pct) { if (STOP !== my) return; const kind = earn(x.id); res.className = 'res ok'; res.textContent = pct >= 98 ? '🌟 완벽해요! 보너스 블록!' : kind === 'fix' ? '🔧 녹슨 블록 수리!' : '✔ 통과!'; setTimeout(() => { if (STOP === my) o.pass(pct); }, 900); }
  if (o.auto !== false) speak(x.en).then(() => { if (STOP === my && SRc) doListen(); });
}

// ───────── 블록 조립 (주어 파랑 · 도우미 노랑 · 동사 초록) ─────────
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
      ${opts.src ? `<div class="srcline">${chunks(opts.src).map(c => `<span class="tile ${c.r}">${esc(c.w)}</span>`).join('')}</div><div style="font:400 19px Jua;color:#fff">⬇ ${esc(opts.label || '')}</div>` : ''}
      <div class="ko" style="color:#fff">${esc(x.ko)}</div>
      <div class="slot">${built.map((c, k) => `<button class="tile ${c.r} ${opts.hintFirst && k === 0 ? 'fixed' : ''}" data-b="${k}">${esc(c.w)}</button>`).join('') || '<span style="color:#f3dcb5">블록을 순서대로 놓아요</span>'}</div>
      <div class="tiles">${tiles.map((c, k) => `<button class="tile ${c.r} ${built.includes(c) ? 'used' : ''}" data-t="${k}">${esc(c.w)}</button>`).join('')}</div>
      <div class="legend"><span><i style="background:#8EC5FF"></i>주어</span><span><i style="background:#FFE14D"></i>도우미</span><span><i style="background:#8EE07C"></i>동사</span></div>
      <div class="row"><button class="bk y" data-h="1">💡 힌트</button><button class="bk" data-h="2">🔊 듣기</button><button class="bk" data-h="3">다음 ▶</button></div></div>`;
    host.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      const c = tiles[+b.dataset.t]; if (built.includes(c)) return;
      if (c.w === target[built.length].w) { built.push(c); paint(); if (built.length === target.length && STOP === my) opts.onDone(); }
      else { b.classList.add('bounce'); setTimeout(() => b.classList.remove('bounce'), 350); }
    });
    host.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = +b.dataset.b; if (opts.hintFirst && k === 0) return; built.splice(k); paint(); });
    host.querySelector('[data-h="1"]').onclick = () => { const need = target[built.length]; if (!need) return; const el = [...host.querySelectorAll('[data-t]')].find(e => tiles[+e.dataset.t].w === need.w && !built.includes(tiles[+e.dataset.t])); if (el) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 450, iterations: 2 }); };
    host.querySelector('[data-h="2"]').onclick = () => speak(x.en);
    host.querySelector('[data-h="3"]').onclick = () => opts.skip();
  };
  paint();
}

// ───────── 스테이지 미션 순서 (도구를 무엇을 누르든 이 순서대로) ─────────
function stageSeq(v) {
  const seq = [];
  for (let t = 1; t <= 17; t++) seq.push({ k: 'say', id: `${v.base}|a|s|${t}` });
  if (v.N) E.passiveT(S.cur).forEach(t => seq.push({ k: 'say', id: `${v.base}|p|s|${t}` }));
  shuf(Array.from({ length: 17 }, (_, i) => i + 1)).slice(0, 6).forEach((t, i) => seq.push({ k: 'build', id: `${v.base}|a|s|${t}`, hint: i < 3 }));
  shuf(E.questionT(S.cur)).slice(0, 4).forEach(t => seq.push({ k: 'morph', src: `${v.base}|a|s|${t}`, id: `${v.base}|a|q|${t}`, label: '의문문으로! 노란 도우미 블록이 맨 앞으로' }));
  if (v.N) shuf(E.passiveT(S.cur)).slice(0, 3).forEach(t => seq.push({ k: 'morph', src: `${v.base}|a|s|${t}`, id: `${v.base}|p|s|${t}`, label: `수동태로! 물건(${v.N})이 주인공` }));
  if (S.opt.neg) shuf(Array.from({ length: 15 }, (_, i) => i + 1)).slice(0, 2).forEach(t => seq.push({ k: 'morph', src: `${v.base}|a|s|${t}`, id: `${v.base}|a|n|${t}`, label: '부정문으로!' }));
  seq.push({ k: 'boss' });
  return seq;
}
const KTITLE = { say: '⛏ 듣고 따라 말하기', build: '🛠 블록 조립', morph: '🔨 변신 망치', review: '🔁 복습 미션', rust: '🟤 녹슨 슬라임' };
// 미션 하나 열기. done(true)=통과, done(false)=넘김
function openMission(m, label, done) {
  const x = E.byId(m.id);
  openModal(`<button class="bk close" data-c="1">✕</button><div class="mhead"><span class="mtitle">${KTITLE[m.k]}</span><span class="tense">${esc(label)}</span></div>
    <div class="mhead">${tenseChip(x)}<span class="tense">${formLabel(x)}</span></div><div id="mb"></div><div id="ms"></div>`);
  box.querySelector('[data-c]').onclick = () => { closeModal(); };
  if (m.k === 'build' || m.k === 'morph') {
    tileBoard($('#mb'), x, {
      hintFirst: m.hint, src: m.src ? E.byId(m.src) : null, label: m.label, skip: () => { closeModal(); done(false); },
      onDone: () => sayBox($('#ms'), x, { nextLabel: '완성! ▶', skip: () => { closeModal(); done(true, 0); }, pass: pct => { closeModal(); done(true, pct); } })
    });
  } else {
    sayBox($('#mb'), x, { skip: () => { closeModal(); done(false); }, pass: pct => { closeModal(); done(true, pct); } });
  }
}
// 보스: 17시제 연달아
function openBoss(v, onHit, onWin) {
  const ids = Array.from({ length: 17 }, (_, i) => `${v.base}|a|s|${i + 1}`), hit = new Set(); let i = 0; const t0 = Date.now();
  const nextI = () => { for (let k = 1; k <= ids.length; k++) { const j = (i + k) % ids.length; if (!hit.has(ids[j])) return j; } return i; };
  const paint = () => {
    const hp = ids.length - hit.size, x = E.byId(ids[i]);
    openModal(`<button class="bk close" data-c="1">✕</button><div class="mhead"><span class="mtitle">👑 돌 골렘</span>${tenseChip(x)}</div>
      <div class="hp"><i style="width:${hp / ids.length * 100}%"></i><b>HP ${hp}/${ids.length}</b></div><p class="note">17시제를 말할 때마다 공격! 빨리 깨면 별 3개</p><div id="mb"></div>`);
    box.querySelector('[data-c]').onclick = () => closeModal();
    sayBox($('#mb'), x, { skip: () => { i = nextI(); paint(); }, pass: () => { hit.add(ids[i]); onHit(); if (hit.size === ids.length) { closeModal(); const sec = (Date.now() - t0) / 1000; return onWin(sec <= 100 ? 3 : sec <= 170 ? 2 : 1, sec); } i = nextI(); paint(); } });
  };
  paint();
}

// ───────── 가방 · 라디오 · 부모 · 이름 ─────────
function bag() {
  const ks = Object.keys(ITEMS).filter(k => S.inv[k]);
  openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🎒 가방</div>${ks.length ? `<div class="inv">${ks.map(k => `<div><img src="${img(k)}">${ITEMS[k]}<br>${S.inv[k]}</div>`).join('')}</div>` : '<p>아직 비어 있어요. 나무, 바위, 화로를 눌러 미션을 깨 봐요!</p>'}
  <p class="note">광석 바위에서는 시제마다 다른 보석이 나와요: 7~8번 구리 · 9~11번 철 · 12~13번 금 · 14~16번 다이아 · 17번 에메랄드</p>`);
  box.querySelector('[data-c]').onclick = closeModal;
}
function renameDog() {
  openModal(`<div class="h2">🐶 강아지 이름</div><input type="text" id="dn" value="${esc(S.dogName)}" maxlength="8" style="width:200px;text-align:center"><div class="row"><button class="bk g" id="ok">좋아!</button><button class="bk" id="no">취소</button></div>`);
  $('#ok').onclick = () => { S.dogName = $('#dn').value.trim().slice(0, 8) || '룽지'; save(); closeModal(); toast(`이제 이름은 ${S.dogName}!`); };
  $('#no').onclick = closeModal;
}
function radioMenu() {
  const vs = E.verbsOpen(S);
  openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📻 지오 라디오</div><div class="set">
    <label>채널 <select id="ch"><option value="mine">내가 모험한 건물</option><option value="all">열린 문장 섞어 듣기</option>${vs.map(v => `<option value="v:${v.base}">${esc(v.base)} (${esc(v.bld)})</option>`).join('')}</select></label>
    <label>따라 말할 시간 <select id="ps"><option value="1500">1.5초</option><option value="2500">2.5초</option><option value="4000">4초</option></select></label>
    <label>한국어 뜻 보이기 <input type="checkbox" id="kv" checked></label></div>
    <div class="row"><button class="bk g" id="go">▶ 틀기</button></div><p class="note">문장이 나오면 쉬는 동안 따라 말해요. (들은 문장 ${S.heard.toLocaleString()}개)</p>`);
  box.querySelector('[data-c]').onclick = closeModal; $('#ps').value = String(S.pause || 2500);
  $('#go').onclick = () => {
    const ch = $('#ch').value; S.pause = +$('#ps').value; save();
    let ids;
    if (ch === 'mine') ids = Object.keys(S.stg).filter(b => E.VBY[b]).flatMap(b => stageSeq(E.VBY[b]).filter(m => m.k === 'say').map(m => m.id));
    else if (ch === 'all') ids = shuf(vs.flatMap(v => E.sentencesOf(v, S))).slice(0, 80);
    else ids = E.sentencesOf(E.VBY[ch.slice(2)], S);
    if (!ids.length) return toast('먼저 모험을 시작해요!');
    radio(ids, $('#kv').checked);
  };
}
async function radio(ids, showKo) {
  STOP++; const my = STOP; let i = 0;
  const paint = x => {
    box.innerHTML = `<div class="h2">📻 지오 라디오 ${i + 1}/${ids.length}</div>${tenseChip(x)}<div class="en">${esc(x.en)}</div>${showKo ? `<div class="ko">${esc(x.ko)}</div>` : ''}<p class="note">따라 말해 보세요</p>
    <div class="nav"><button class="bk" id="rp">◀ 이전</button><button class="bk r" id="stop">■ 끄기</button><button class="bk" id="rn">다음 ▶</button></div>`;
    $('#stop').onclick = () => { closeModal(); };
    $('#rp').onclick = () => { i = Math.max(-1, i - 2); if (AUD && AUD.onended) AUD.onended(); stopAudio(); };
    $('#rn').onclick = () => { if (AUD && AUD.onended) AUD.onended(); stopAudio(); };
  };
  while (STOP === my && i < ids.length) { const x = E.byId(ids[i]); paint(x); await speak(x.en); if (STOP !== my) break; S.heard++; day().heard++; save(); await sleep(S.pause || 2500); i++; }
  if (STOP === my) { closeModal(); toast('라디오 끝!'); }
}
function parentGate() {
  let v = '';
  const paint = () => {
    openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">👪 부모 화면</div><div class="dots">${'●'.repeat(v.length)}${'○'.repeat(4 - v.length)}</div>
    <div class="pin">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'].map(k => `<button class="bk" data-k="${k}">${k}</button>`).join('')}</div><p class="note">처음 비밀번호는 0000이에요.</p>`);
    box.querySelector('[data-c]').onclick = closeModal;
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'C') v = ''; else if (k === '←') v = v.slice(0, -1); else if (v.length < 4) v += k; if (v.length === 4) { if (v === S.pin) return parent(); toast('비밀번호가 달라요'); v = ''; } paint(); });
  };
  paint();
}
function parent() {
  const last = Array.from({ length: 14 }, (_, i) => addDays(dkey(), -i));
  const cleared = Object.values(S.stg).filter(s => s.done).length;
  openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">👪 부모 화면</div><div class="set">
    <label>지금 배우는 권 <select id="cur">${CURR.map((c, i) => `<option value="${i}" ${i === S.cur ? 'selected' : ''}>${esc(c.label)} · ${esc(c.part)}</option>`).join('')}</select></label>
    <p class="note">고른 권까지만 열려요. 수동태: B-1 현재 → B-6 1~4번 → B-11 5~8번 → B-12 9~11번 → B-13 12~14번 → B-14 15~17번. 의문문: C-1부터 한 권에 한 시제씩, D권부터 전부.</p>
    <label>발음 통과 기준 <select id="pass">${[80, 85, 90, 95].map(n => `<option value="${n}" ${n === S.pass ? 'selected' : ''}>원어민과 ${n}%</option>`).join('')}</select></label>
    <label>하루 새 스테이지 수 <select id="npd">${[1, 2, 3].map(n => `<option ${n === S.newPerDay ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>하루 목표 (말한 문장) <select id="goal">${[50, 80, 100, 150, 200].map(n => `<option ${n === S.goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>부정문 열기 (책에서 아직 안 배움) <input type="checkbox" id="neg" ${S.opt.neg ? 'checked' : ''}></label>
    <label>영어 아래 한글 발음 보이기 <input type="checkbox" id="spr" ${S.showPron ? 'checked' : ''}></label>
    <label>영어 소리 빠르기 <select id="rate">${[[0.8, '천천히'], [0.9, '조금 천천히'], [1, '보통'], [1.1, '조금 빠르게']].map(([r, n]) => `<option value="${r}" ${r === (S.rate || 1) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>강아지 이름 <input type="text" id="dn" value="${esc(S.dogName)}" maxlength="8" style="width:140px"></label></div>
    <div class="h2" style="margin-top:14px">📊 기록</div><p style="text-align:left">말한 문장 <b>${S.said.toLocaleString()}</b> · 들은 문장 <b>${S.heard.toLocaleString()}</b> · 연속 <b>${S.streak}</b>일 · 완성한 건물 <b>${cleared}</b></p>
    <div style="overflow-x:auto"><table><tr><th>날짜</th><th>말한 문장</th><th>들은 문장</th><th>새 스테이지</th><th>목표</th></tr>${last.map(k => { const d = S.days[k] || {}; return `<tr><td>${k.slice(5)}</td><td>${d.said || 0}</td><td>${d.heard || 0}</td><td>${esc((d.newStages || []).map(b => E.VBY[b] ? E.VBY[b].bld : b).join(', ') || '–')}</td><td>${d.done ? '✅' : '–'}</td></tr>`; }).join('')}</table></div>
    <div class="h2" style="margin-top:14px">💾 백업 · 초기화</div>
    <div class="row" style="justify-content:flex-start"><button class="bk y" id="bk1">백업 파일 저장</button><label class="bk" style="display:inline-flex;align-items:center">백업 불러오기<input type="file" id="bk2" accept=".json,application/json" style="display:none"></label><button class="bk r" id="reset">처음부터 다시 (초기화)</button></div>
    <p class="note" style="text-align:left">초기화하면 블록, 건물, 기록이 모두 지워져요. 먼저 백업 파일을 저장해 두세요.</p>
    <div class="h2" style="margin-top:14px">🔑 비밀번호 바꾸기</div><div class="row" style="justify-content:flex-start"><input type="text" id="np" inputmode="numeric" maxlength="4" placeholder="새 4자리" style="width:140px"><button class="bk" id="npb">바꾸기</button></div>`);
  box.querySelector('[data-c]').onclick = () => { closeModal(); api.reload && api.reload(); };
  const on = (id, f) => $(id).onchange = e => { f(e.target); save(); };
  on('#cur', t => { S.cur = +t.value; toast(`${CURR[S.cur].label}까지 열었어요`); });
  on('#pass', t => S.pass = +t.value); on('#npd', t => S.newPerDay = +t.value); on('#goal', t => S.goal = +t.value);
  on('#neg', t => S.opt.neg = t.checked); on('#spr', t => S.showPron = t.checked); on('#rate', t => S.rate = +t.value);
  on('#dn', t => S.dogName = t.value.trim().slice(0, 8) || '룽지');
  $('#npb').onclick = () => { const p = $('#np').value; if (/^\d{4}$/.test(p)) { S.pin = p; save(); toast('바꿨어요'); } else toast('숫자 4자리'); };
  $('#bk1').onclick = () => { const b = new Blob([JSON.stringify(S)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `지오월드_백업_${dkey()}.json`; document.body.appendChild(a); a.click(); a.remove(); };
  $('#bk2').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); if (!o || typeof o.blk !== 'object') throw 0; S = Object.assign(fresh(), o); api.S = S; save(); toast('불러왔어요!'); location.reload(); } catch (er) { toast('백업 파일이 아니에요'); } }; rd.readAsText(f); };
  $('#reset').onclick = () => {
    openModal(`<div class="h2">정말 처음부터 다시 할까요?</div><p>블록, 건물, 가방, 기록이 모두 지워지고 되돌릴 수 없어요.<br>책 진도와 비밀번호, 설정은 그대로 남아요.</p><div class="row"><button class="bk r" id="yes">네, 초기화</button><button class="bk" id="no">아니요</button></div>`);
    $('#no').onclick = parent;
    $('#yes').onclick = () => { const keep = { cur: S.cur, pin: S.pin, goal: S.goal, opt: S.opt, pass: S.pass, newPerDay: S.newPerDay, rate: S.rate, showPron: S.showPron, dogName: S.dogName, pause: S.pause }; S = Object.assign(fresh(), keep); api.S = S; save(); location.reload(); };
  };
}

const api = { sayBox, tileBoard, chunks, listen, toolCanvas, toolImg, TOOLS, TIERN, E, T, CURR, S, $, esc, shuf, dkey, sleep, josa, canvas16, img, ITEMS, MATOF, save, day, give, earn, isRust, rustIds, speak, stopAudio, toast, openModal, closeModal, openMission, openBoss, stageSeq, bag, renameDog, radioMenu, parentGate, paused: false, onChange: null, reload: null };
Object.defineProperty(api, 'S', { get: () => S, set: v => { S = v; } });
return api;
})();
