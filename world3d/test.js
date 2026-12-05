// 📝 영어 테스트날 — 2주마다 금요일(엄마가 바꿀 수 있어요). 그날은 훈련장 대신 테스트를 보고 월드가 열려요.
// 시험지처럼: 하트·힌트·다시 하기 없음, 풀 때는 정답을 안 알려 주고 다 푼 뒤 한꺼번에 채점 → 오답 노트(따라 말하기)
(() => {
const g = window.G, E = g.E, $ = s => document.querySelector(s);
const S = () => g.S, R = () => g.R(), today = () => g.dkey();
const ET = () => { const s = S(); s.et = s.et || { next: '', last: '', hist: [], wrong: [], seenV: [] }; return s.et; };
const dowOf = dk => { const [y, m, d] = dk.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
const align = (dk, dow) => { for (let i = 0; i < 7; i++) { const k = g.addDays(dk, i); if (dowOf(k) === dow) return k; } return dk; };
const daysBetween = (a, b) => { const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number); return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 864e5); };
const DOWK = ['일', '월', '화', '수', '목', '금', '토'], DOWE = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ───── 언제 보나요 ─────
function trainDays(from) {   // from 다음 날 ~ 어제까지 훈련장을 끝낸 날 수 (테스트날은 빼요)
  const days = S().days || {}, t = today(); let n = 0;
  Object.keys(days).forEach(k => { if (k > from && k < t && days[k].train && days[k].train.done && !days[k].train.test) n++; });
  return n;
}
function autoNext() {
  const et = ET(), cyc = Math.max(7, +R().testCycle || 14), dow = +R().testDow, cfg = `${cyc}|${dow}`;
  if (!et.next || et.cfg !== cfg) { et.cfg = cfg; et.next = align(et.last ? g.addDays(et.last, cyc) : g.addDays(today(), 10), dow); g.save(); }
  if (et.next < today()) { et.next = today(); g.save(); }   // 테스트날에 못 들어왔으면 다음에 들어올 때
  return et.next;
}
function manualNext() { const done = new Set(ET().hist.map(h => h.d)); return String(R().testDates || '').split(',').map(s => s.trim()).filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && d >= today() && !done.has(d)).sort()[0] || ''; }
function nextDate() {
  if (!+R().testOn) return '';
  const m = manualNext(); let a = autoNext();
  // 🛡 훈련이 부족하면(아프거나 여행) 자동 테스트는 1주 미뤄요 · 엄마 리모컨에만 표시
  const et = ET();
  if (a === today() && (!m || m > a) && et.chk !== today() && !(g.day().etest)) {
    et.chk = today(); const from = et.last || g.addDays(today(), -15), n = trainDays(from);
    if (n < 6) { const to = align(g.addDays(a, 7), +R().testDow); et.post = { d: today(), to, n }; et.next = to; a = to; }
    g.save();
  }
  return m && m < a ? m : a;
}
const isToday = () => { const d = g.day(); return !!(d.etest && !d.etest.fin) || (nextDate() === today() && !(d.etest && d.etest.fin)); };
const daysTo = () => { const n = nextDate(); return n ? daysBetween(today(), n) : -1; };

// ───── 문제 만들기 ─────
const TALK = [
  ['How are you today?', "I'm great, thanks!"], ["How's the weather today?", "It's sunny."], ['Are you hungry?', "Yes, I'm hungry."],
  ['What are you doing?', "I'm building a house."], ["Let's play together!", "Okay! Let's go!"], ['Good night, Jio!', 'Good night! See you tomorrow!'],
  ['Thank you so much!', "You're welcome!"], ['Do you like snow?', 'Yes, I love snow!'], ['Yummy! How is it?', "It's delicious!"],
  ['Wow! What did you make?', 'I made it myself!'], ['Do you want to play with me?', "Yes! Let's play!"], ['Bye, Jio! See you later!', 'Bye! See you!'],
  ['Good morning, Jio!', 'Good morning!'], ["It's late. I'm sleepy.", "It's time for bed."], ['We have to go home soon.', 'Okay! I had so much fun today!']
];
const SEC = [
  { k: 'listen', ic: '🎧', name: '듣기', how: '🔊 문장을 잘 듣고, 들은 문장을 골라요. (2번까지 들을 수 있어요)' },
  { k: 'morph', ic: '🧱', name: '시제 바꾸기', how: '위 문장을 알맞은 시제로 바꿔요. 블록을 순서대로 놓아요.' },
  { k: 'speak', ic: '🗣', name: '말하기', how: '한국어 문장을 보고 영어로 한 번에 말해요.' },
  { k: 'talk', ic: '💬', name: '대화', how: '친구의 말에 알맞은 대답을 골라요.' },
  { k: 'vpick', ic: '🔤', name: '단어 듣기', how: '🔊 단어를 잘 듣고, 알맞은 그림을 골라요. (2번까지 들을 수 있어요)' },
  { k: 'vsay', ic: '🗣', name: '단어 말하기', how: '그림을 보고 영어 단어를 한 번에 말해요.' }
];
const shuf = a => g.shuf(a.slice());
const X = id => { try { return E.byId(id); } catch (e) { return null; } };
function makeQs() {
  const et = ET(), vs = E.verbsOpen(S()), seen = new Set(et.seenV || []), nv = vs.filter(v => !seen.has(v.base)), oldV = vs.filter(v => seen.has(v.base));
  const pickV = isNew => { const p = isNew && nv.length ? nv : oldV.length ? oldV : vs; return p[Math.floor(Math.random() * p.length)].base; };
  const T = () => 1 + Math.floor(Math.random() * 17), out = [], review = shuf(et.wrong || []);
  const mk = (k, isNew) => {
    if (k === 'talk') { const used = new Set(out.filter(q => q.k === 'talk').map(q => q.n)); const pool = TALK.map((_, n) => n).filter(n => !used.has(n)); const n = shuf(pool)[0]; const others = shuf(TALK.map((_, j) => j).filter(j => j !== n)).slice(0, 3); return { k, n, opt: shuf([n, ...others]) }; }
    for (let tries = 0; tries < 30; tries++) {
      const v = pickV(isNew), t = T(), id = `${v}|a|s|${t}`, x = X(id); if (!x || out.some(q => q.id === id)) continue;
      if (k === 'speak') return { k, id };
      if (k === 'listen') { const ts = shuf(Array.from({ length: 17 }, (_, i) => i + 1).filter(u => u !== t)), opt = [id]; for (const u of ts) { const y = X(`${v}|a|s|${u}`); if (y && !opt.some(o => X(o).en === y.en)) opt.push(`${v}|a|s|${u}`); if (opt.length === 4) break; } if (opt.length < 4) continue; return { k, id, opt: shuf(opt) }; }
      if (k === 'morph') { let t1 = T(); while (t1 === t) t1 = T(); const src = `${v}|a|s|${t1}`; if (!X(src) || X(src).en === x.en) continue; return { k, id, src, t }; }
    }
    return null;
  };
  SEC.forEach(sec => {
    const rv = review.filter(q => q.k === sec.k).slice(0, 1);   // 지난 테스트에서 틀린 문제 먼저 (영역마다 1~2개 → 전체 약 30%)
    const rv2 = review.filter(q => q.k === sec.k).slice(1, 2);
    const list = rv.concat(Math.random() < .5 ? rv2 : []).filter(q => q.k === 'talk' || X(q.id));
    while (list.length < 5) { const q = mk(sec.k, list.length < 4); if (!q) break; if (!list.some(o => JSON.stringify(o) === JSON.stringify(q))) list.push(q); }
    out.push(...list.slice(0, 5));
  });
  return out;
}
// ───── 🔤 어휘: 게임 속 물건 + 영단어 앱(초등 필수 800)에서 지오가 통과한 단어 (영단어 앱 기록은 읽기만) ─────
const GW = { apple: 'apple', carrot: 'carrot', potato: 'potato', egg: 'egg', milk: 'milk', bread: 'bread', cookie: 'cookie', cake: 'cake', pumpkin: 'pumpkin', wood: 'wood', stone: 'stone', brick: 'brick', glass: 'glass', door: 'door', sand: 'sand', gold: 'gold', torch: 'torch', bed: 'bed', fence: 'fence', flower: 'flower', bone: 'bone', seeds: 'seeds', wheat: 'wheat', wool: 'wool', chest: 'chest', chair: 'chair', bookshelf: 'bookshelf', lamp: 'lamp', rug: 'rug', clock: 'clock', ladder: 'ladder', bucket: 'bucket', snowball: 'snowball', stick: 'stick', salad: 'salad', pancake: 'pancake', leaves: 'leaves', diamond: 'diamond' };
function vocabPool() {
  const out = [];
  Object.keys(GW).forEach(k => { if (g.ITEMS[k]) out.push({ w: GW[k], ko: g.ITEMS[k], img: k }); });
  try {   // 영단어 앱이 쓰는 저장 칸을 읽기만 해요 (절대 쓰지 않아요)
    const v = JSON.parse(localStorage.getItem('vocab800_v1') || 'null'), V = window.V800 || [];
    Object.keys((v && v.cleared) || {}).forEach(st => { const s0 = +st * 10; V.slice(s0, s0 + 10).forEach(([w, m, e]) => { if (/^[a-z ]+$/i.test(w) && !out.some(o => o.w === w)) out.push({ w, ko: m.split(',')[0].trim(), e }); }); });
  } catch (e) {}
  return out;
}
const vInfo = (q, w) => (q.pool || []).find(o => o.w === w) || { w, ko: '', e: '❓' };
const vPic = (o, big) => o.img ? `<img src="${g.img(o.img)}" style="width:${big ? 84 : 46}px;height:${big ? 84 : 46}px;image-rendering:pixelated;vertical-align:middle">` : `<span style="font-size:${big ? 70 : 38}px;vertical-align:middle">${o.e || '❓'}</span>`;
function makeMini(n, kinds) {
  const want = kinds === 'sent' ? ['listen', 'morph', 'speak'] : kinds === 'word' ? ['vsay', 'vpick'] : ['listen', 'vsay', 'morph', 'vpick', 'speak'];
  const vp = vocabPool(), all = makeQs(), qs = [];
  const sent = { listen: all.filter(q => q.k === 'listen'), morph: all.filter(q => q.k === 'morph'), speak: all.filter(q => q.k === 'speak') };
  const usedW = new Set();
  for (let i = 0; qs.length < n && i < n * 4; i++) {
    const k = want[i % want.length];
    if (k === 'vsay' || k === 'vpick') {
      const cand = shuf(vp.filter(o => !usedW.has(o.w)))[0]; if (!cand) continue; usedW.add(cand.w);
      if (k === 'vsay') qs.push({ k, w: cand.w, pool: [cand] });
      else { const opt = shuf([cand].concat(shuf(vp.filter(o => o.w !== cand.w)).slice(0, 3))); if (opt.length < 4) continue; qs.push({ k, w: cand.w, opt: opt.map(o => o.w), pool: opt }); }
    } else { const q = sent[k].shift(); if (q) qs.push(q); }
  }
  // 같은 종류끼리 모아서 (영역 안내가 한 번씩만 나오게)
  const ord = ['listen', 'vpick', 'morph', 'vsay', 'speak'];
  return qs.sort((a, b) => ord.indexOf(a.k) - ord.indexOf(b.k));
}
const correctEn = q => q.k === 'talk' ? TALK[q.n][1] : q.k === 'vsay' || q.k === 'vpick' ? q.w : X(q.id).en;
function isRight(q, a) {
  if (a == null) return false;
  if (q.k === 'listen') return q.opt[a] === q.id;
  if (q.k === 'talk') return q.opt[a] === q.n;
  if (q.k === 'vpick') return q.opt[a] === q.w;
  if (q.k === 'vsay') return a >= S().pass;
  if (q.k === 'speak') return a >= S().pass;
  if (q.k === 'morph') return a.join(' ') === g.chunks(X(q.id)).map(c => c.w).join(' ');
  return false;
}

// ───── 시험지 화면 ─────
function css() {
  if ($('#etCss')) return; const st = document.createElement('style'); st.id = 'etCss'; st.textContent = `
  .etP{background:#FFFDF5;background-image:repeating-linear-gradient(#FFFDF5 0 33px,#D9E6F2 33px 34px);border:3px solid #333;border-radius:4px;padding:12px 16px;text-align:left;max-width:600px;margin:0 auto;font-family:'Gowun Dodum',sans-serif;color:#222}
  .etH{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;border-bottom:3px double #333;padding-bottom:6px;margin-bottom:8px;font:400 17px Jua}
  .etQ{font:700 22px 'Gowun Dodum';margin:8px 0}
  .etO{display:block;width:100%;text-align:left;margin:6px 0;padding:8px 12px;border:2px solid #333;border-radius:8px;background:#fff;font:700 20px 'Gowun Dodum';cursor:pointer}
  .etO.on{background:#FFE14D;outline:3px solid #111}
  .etS{display:inline-block;width:34px;height:34px;border:2px solid #333;border-radius:50%;text-align:center;line-height:30px;font:400 17px Jua;margin-right:8px;background:#fff}
  .etSlot{min-height:58px;border:2px dashed #888;border-radius:8px;padding:4px;margin:6px 0;display:flex;flex-wrap:wrap;gap:4px;background:#fff}
  .etG{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:4px;margin:8px 0}
  .etG div{border:2px solid #333;border-radius:6px;padding:3px 6px;font:400 16px Jua;background:#fff;opacity:0;transition:opacity .2s}
  .etG div.on{opacity:1}
  .etStamp{display:inline-block;border:5px solid #D33;color:#D33;border-radius:50%;padding:18px 14px;font:400 24px Jua;transform:rotate(-14deg) scale(2.2);opacity:0;transition:all .35s cubic-bezier(.2,1.6,.4,1)}
  .etStamp.on{transform:rotate(-14deg) scale(1);opacity:1}`; document.head.appendChild(st);
}
let headT = '📝 영어 테스트';
const head = (sub) => { const [, m, d] = today().split('-'); return `<div class="etH"><span>${headT}</span><span>이름: 지오</span><span>${+m}월 ${+d}일</span></div>${sub || ''}`; };

function run(onDone, M) {
  css(); const d = g.day();
  if (M) { if (!M.st.qs) Object.assign(M.st, { qs: makeMini(M.n, M.kinds), ans: [], i: 0, ph: 'intro', noteI: 0 }); }
  else if (!d.etest || !d.etest.qs) { const et = ET(); d.etest = { qs: makeQs(), ans: [], i: 0, ph: 'intro', noteI: 0 }; et.pre = { last: et.last, next: et.next, wrong: et.wrong, seenV: et.seenV, hist: et.hist.length }; g.save(); }
  const T_ = M ? M.st : d.etest, qs = T_.qs, A = T_.ans, TT = M ? '📝 미니 테스트' : '📝 영어 테스트';
  const sv = () => g.save(); headT = TT;
  const closeBtn = `<button class="bk close" data-c="1">✕</button>`;
  const bindClose = () => { const c = document.querySelector('#box [data-c]'); if (c) c.onclick = () => { g.closeModal(); g.toast('테스트는 이어서 볼 수 있어요'); }; };
  const secOf = i => SEC.find(s => s.k === qs[i].k), secNo = i => 1 + qs.slice(0, i + 1).filter((q, k) => k > 0 && q.k !== qs[k - 1].k).length, secEnd = i => { let e = i; while (e + 1 < qs.length && qs[e + 1].k === qs[i].k) e++; return e; };
  function intro() {
    T_.ph = 'intro'; sv();
    if (M) { g.openModal(`<div class="etP">${head()}<div style="text-align:center"><div style="font:400 28px Jua;margin:6px 0">📝 미니 테스트 · ${qs.length}문제</div><p style="font:400 19px Jua">5분이면 끝! 다 풀면 한꺼번에 채점해요.<br>끝나면 바로 모험 출발! 🎒</p></div></div>
      <div class="nav"><span></span><button class="bk g" id="etGo" style="font-size:22px">시작! ▶</button></div>`); $('#etGo').onclick = () => { T_.i = 0; secPage(0); }; return; }
    g.openModal(`${closeBtn}<div class="etP">${head()}<div style="text-align:center"><div style="font:400 30px Jua;margin:6px 0">📝 오늘은 영어 테스트날!</div>
      <p style="font:400 19px Jua">4영역 · 20문제 · 100점<br>🎧 듣기 → 🧱 시제 바꾸기 → 🗣 말하기 → 💬 대화</p>
      <p class="note">풀 때는 정답을 알려 주지 않아요. 다 풀고 한꺼번에 채점해요.<br>마지막에 틀린 문제를 따라 말하면 지오월드가 열려요!</p></div></div>
      <div class="nav"><span></span><button class="bk g" id="etGo" style="font-size:22px">시작! ▶</button></div>`);
    bindClose(); $('#etGo').onclick = () => { T_.i = 0; secPage(0); };
  }
  function secPage(i) {   // 영역 첫 문제 앞: 안내
    const s = secOf(i); T_.ph = 'q'; T_.i = i; sv();
    g.openModal(`${closeBtn}<div class="etP">${head()}<div style="text-align:center;padding:10px 0"><div style="font:400 28px Jua">${secNo(i)}. ${s.ic} ${s.name}</div><p style="font:400 19px Jua">${s.how}</p><p class="note">문제 ${i + 1}~${secEnd(i) + 1}번</p></div></div>
      <div class="nav"><button class="bk" id="etPv">◀ 이전</button><button class="bk g" id="etN">풀기 ▶</button></div>`);
    bindClose(); $('#etPv').onclick = () => i > 0 ? show(i - 1) : intro(); $('#etN').onclick = () => show(i);
  }
  function show(i) {
    T_.i = i; T_.ph = 'q'; sv();
    const q = qs[i], s = secOf(i), first = i === 0 || qs[i - 1].k !== q.k;
    let body = '';
    if (q.k === 'listen') body = `<div class="etQ"><span class="etS">${i + 1}</span>잘 듣고, 들은 문장을 고르세요.</div><div class="row" style="justify-content:flex-start"><button class="bk y" id="etHear">🔊 듣기 <span id="etHn"></span></button></div>${q.opt.map((o, n) => `<button class="etO ${A[i] === n ? 'on' : ''}" data-o="${n}">${'①②③④'[n]} ${g.esc(X(o).en)}</button>`).join('')}`;
    if (q.k === 'talk') body = `<div class="etQ"><span class="etS">${i + 1}</span>친구가 이렇게 말해요. 알맞은 대답을 고르세요.</div><div style="font:700 24px 'Gowun Dodum';margin:6px 0 6px 12px">👧 "${g.esc(TALK[q.n][0])}" <button class="bk" id="etHear" style="font-size:16px;min-height:36px;padding:2px 10px">🔊</button></div>${q.opt.map((o, n) => `<button class="etO ${A[i] === n ? 'on' : ''}" data-o="${n}">${'①②③④'[n]} ${g.esc(TALK[o][1])}</button>`).join('')}`;
    if (q.k === 'vpick') body = `<div class="etQ"><span class="etS">${i + 1}</span>잘 듣고, 알맞은 그림을 고르세요.</div><div class="row" style="justify-content:flex-start"><button class="bk y" id="etHear">🔊 듣기 <span id="etHn"></span></button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${q.opt.map((w, n) => { const o = vInfo(q, w); return `<button class="etO ${A[i] === n ? 'on' : ''}" data-o="${n}" style="text-align:center">${'①②③④'[n]} ${vPic(o)} <span style="font-size:16px">${g.esc(o.ko)}</span></button>`; }).join('')}</div>`;
    if (q.k === 'vsay') { const o = vInfo(q, q.w); body = `<div class="etQ"><span class="etS">${i + 1}</span>영어 단어로 말하세요.</div><div style="text-align:center;margin:8px 0">${vPic(o, true)}<div style="font:700 22px 'Gowun Dodum'">${g.esc(o.ko)}</div></div>
      <div class="row">${A[i] != null ? `<b style="font:400 20px Jua">🗣 말했어요! (채점은 마지막에)</b>` : `<button class="bk r mic" id="etMic" style="font-size:22px">🎤 말하기</button>`}</div><div class="res" id="etRes"></div>`; }
    if (q.k === 'speak') body = `<div class="etQ"><span class="etS">${i + 1}</span>영어로 말하세요.</div><div style="font:700 26px 'Gowun Dodum';margin:10px 0 10px 12px">"${g.esc(X(q.id).ko)}"</div>
      <div class="row">${A[i] != null ? `<b style="font:400 20px Jua">🗣 말했어요! (채점은 마지막에)</b>` : `<button class="bk r mic" id="etMic" style="font-size:22px">🎤 말하기</button>`}</div><div class="res" id="etRes"></div>`;
    if (q.k === 'morph') { const src = X(q.src), nm = g.TENSES17[q.t - 1]; body = `<div class="etQ"><span class="etS">${i + 1}</span>문장을 「${g.esc(nm)}」(으)로 바꾸세요.</div><div style="font:700 24px 'Gowun Dodum';margin:6px 0 4px 12px">${g.esc(src.en)}</div><div style="font:400 18px Jua;margin-left:12px">⬇ ${g.esc(nm)}</div><div class="etSlot" id="etSlot"></div><div style="display:flex;flex-wrap:wrap;gap:4px" id="etTiles"></div>`; }
    const last = i === qs.length - 1;
    g.openModal(`${closeBtn}<div class="etP">${head(`<div class="note" style="margin:0 0 2px">${secNo(i)}. ${s.ic} ${s.name} · ${i + 1} / ${qs.length}</div>`)}${body}</div>
      <div class="nav"><button class="bk" id="etPv">◀ 이전</button><button class="bk g" id="etN">${last ? '제출하기 ▶' : '다음 ▶'}</button></div>`);
    bindClose();
    $('#etPv').onclick = () => first ? secPage(i) : show(i - 1);
    $('#etN').onclick = () => { if (!last) return qs[i + 1].k !== q.k ? secPage(i + 1) : show(i + 1); submit(); };
    document.querySelectorAll('#box [data-o]').forEach(b => b.onclick = () => { A[i] = +b.dataset.o; sv(); document.querySelectorAll('#box [data-o]').forEach(x => x.classList.toggle('on', x === b)); g.sfx && g.sfx('tap'); });
    if (q.k === 'listen' || q.k === 'vpick') { T_.heard = T_.heard || {}; const hn = () => { const n = T_.heard[i] || 0; $('#etHn').textContent = `(${n}/2)`; }; hn();
      $('#etHear').onclick = () => { if ((T_.heard[i] || 0) >= 2) return; T_.heard[i] = (T_.heard[i] || 0) + 1; sv(); hn(); g.speak(q.k === 'vpick' ? q.w : X(q.id).en); };
      if (!T_.heard[i]) setTimeout(() => $('#etHear') && $('#etHear').click(), 400); }
    if (q.k === 'talk') { $('#etHear').onclick = () => g.speak(TALK[q.n][0], false, 'jen_'); setTimeout(() => g.speak(TALK[q.n][0], false, 'jen_'), 300); }
    if ((q.k === 'speak' || q.k === 'vsay') && $('#etMic')) { let tries = 0; $('#etMic').onclick = async () => {
      const m = $('#etMic'); if (m.classList.contains('on')) return; m.classList.add('on'); m.textContent = '🎤 듣는 중…';
      const r = await g.listen(q.k === 'vsay' ? q.w : X(q.id).en); if (!$('#etMic')) return; m.classList.remove('on'); m.textContent = '🎤 말하기';
      if (r.err === 'not-allowed' || r.err === 'service-not-allowed') { $('#etRes').textContent = '마이크 허용이 필요해요'; return; }
      if (!r.heard && tries++ < 2) { $('#etRes').textContent = '잘 안 들렸어요. 한 번 더 크게!'; return; }   // 소리가 안 잡힌 건 기회로 치지 않아요
      A[i] = Math.round((r.best || 0) * 100); sv(); show(i); }; }
    if (q.k === 'morph') {
      const target = g.chunks(X(q.id)), key = target.map(c => c.w), tiles = T_.tl && T_.tl[i] ? T_.tl[i] : (T_.tl = T_.tl || {}, T_.tl[i] = shuf(target.map((c, n) => n)));
      let built = Array.isArray(A[i]) ? A[i].slice() : [];
      const used = () => { const cnt = {}; built.forEach(w => cnt[w] = (cnt[w] || 0) + 1); return cnt; };
      const paint = () => {
        const u = used(), seen = {};
        $('#etSlot').innerHTML = built.map((w, k) => `<button class="tile ${(target.find(c => c.w === w) || {}).r || 'v'}" data-b="${k}">${g.esc(w)}</button>`).join('') || '<span style="color:#999;padding:12px">블록을 톡톡 눌러 순서대로 놓아요</span>';
        $('#etTiles').innerHTML = tiles.map(n => { const c = target[n]; seen[c.w] = (seen[c.w] || 0) + 1; const hide = seen[c.w] <= (u[c.w] || 0); return `<button class="tile ${c.r} ${hide ? 'used' : ''}" data-t="${n}">${g.esc(c.w)}</button>`; }).join('');
        document.querySelectorAll('#etTiles [data-t]').forEach(b => b.onclick = () => { built.push(target[+b.dataset.t].w); A[i] = built.slice(); sv(); paint(); });
        document.querySelectorAll('#etSlot [data-b]').forEach(b => b.onclick = () => { built.splice(+b.dataset.b, 1); A[i] = built.length ? built.slice() : null; sv(); paint(); });
      };
      paint(); void key;
    }
  }
  function submit() {
    const blank = qs.filter((q, i) => A[i] == null || (Array.isArray(A[i]) && !A[i].length)).length;
    if (blank) {
      g.openModal(`<div class="etP">${head()}<div style="text-align:center;padding:8px"><div style="font:400 24px Jua">아직 안 푼 문제가 ${blank}개 있어요</div><p style="font:400 18px Jua">그래도 제출할까요?</p></div></div>
        <div class="nav"><button class="bk" id="etBk">◀ 다시 보기</button><button class="bk g" id="etSb">제출하기 ▶</button></div>`);
      $('#etBk').onclick = () => { const k = qs.findIndex((q, i) => A[i] == null || (Array.isArray(A[i]) && !A[i].length)); show(k < 0 ? 0 : k); };
      $('#etSb').onclick = grade; return;
    }
    grade();
  }
  function grade() {   // 채점: 문제마다 빨간 ⭕/✔ → 점수 → 도장
    const ok = qs.map((q, i) => isRight(q, A[i])), n = ok.filter(Boolean).length, score = Math.round(n * 100 / qs.length);
    if (!T_.graded) {
      T_.graded = 1; T_.score = score; T_.ok = ok;
      if (M) { T_.ph = 'grade'; sv(); M.onGrade && M.onGrade({ n, of: qs.length, score, wrong: qs.filter((q, i) => !ok[i]).map(q => correctEn(q)) }); }
      else { const sec = {}; SEC.forEach(s => sec[s.k] = qs.map((q, i) => q.k === s.k && ok[i]).filter(Boolean).length * 5);
      const reward = score >= 90 ? 10 : score >= 80 ? 5 : 0; d.etGot = reward;
      const et = ET(), wrong = qs.filter((q, i) => !ok[i]);
      et.hist.push({ d: today(), score, sec, wrong: wrong.map(q => correctEn(q)), reward }); if (et.hist.length > 30) et.hist.shift();
      et.wrong = wrong; et.seenV = E.verbsOpen(S()).map(v => v.base); et.last = today(); et.next = ''; et.cfg = ''; et.post = null;
      T_.ph = 'grade'; sv(); }
    }
    const reward = M ? 0 : d.etGot || 0, stamp = score >= 90 ? '참 잘했어요' : score >= 70 ? '잘했어요' : '힘내요!';
    g.openModal(`<div class="etP">${head()}<div style="text-align:center;font:400 22px Jua" id="etGt">채점 중…</div>
      <div class="etG">${qs.map((q, i) => `<div data-g="${i}">${i + 1}. ${SEC.find(s => s.k === q.k).ic} <b style="color:#D33;font-size:20px">${T_.ok[i] ? '⭕' : '✔'}</b></div>`).join('')}</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:20px;flex-wrap:wrap"><div style="font:400 52px Jua;color:#D33" id="etSc">0점</div><div class="etStamp" id="etSt">${stamp}</div></div>
      <p style="text-align:center;font:400 18px Jua">${M ? `${T_.ok.filter(Boolean).length} / ${qs.length} 맞았어요` : SEC.map(s => `${s.ic} ${s.name} ${qs.map((q, i) => q.k === s.k && T_.ok[i]).filter(Boolean).length * 5}점`).join(' · ')}</p>
      ${reward ? `<p style="text-align:center;font:400 22px Jua">🐷 테스트 보너스 +${reward}분!</p>` : ''}</div>
      <div class="nav"><span></span><button class="bk g" id="etNx" style="display:none">${T_.ok.every(Boolean) ? (M ? '출발! ▶' : '지오월드로! ▶') : '📒 오답 노트 ▶'}</button></div>`);
    const rows = [...document.querySelectorAll('#box [data-g]')]; let k = 0, cur = 0;
    const iv = setInterval(() => {
      if (!$('#etSc')) return clearInterval(iv);
      if (k < rows.length) { rows[k].classList.add('on'); if (T_.ok[k]) { cur += 5; $('#etSc').textContent = `${cur}점`; } g.sfx && g.sfx(T_.ok[k] ? 'pop' : 'tap'); k++; return; }
      clearInterval(iv); $('#etSc').textContent = `${score}점`; $('#etGt').textContent = '채점 끝!'; $('#etSt').classList.add('on'); g.sfx && g.sfx('ding'); if (score >= 70) g.wordSay(score >= 90 ? 'Excellent!' : 'Good job!'); $('#etNx').style.display = '';
    }, 140);
    $('#etNx').onclick = () => { clearInterval(iv); T_.ok.every(Boolean) ? finish() : note(T_.noteI || 0); };
  }
  function note(k) {   // 📒 오답 노트: 틀린 문제만 정답 듣고 따라 말하기
    const wr = qs.map((q, i) => i).filter(i => !T_.ok[i]); if (k >= wr.length) return finish();
    T_.ph = 'note'; T_.noteI = k; sv();
    const i = wr[k], q = qs[i], en = correctEn(q), ask = q.k === 'vsay' || q.k === 'vpick' ? `${vInfo(q, q.w).e || ''} ${vInfo(q, q.w).ko}` : q.k === 'speak' ? `"${X(q.id).ko}"` : q.k === 'morph' ? `${X(q.src).en} → ${g.TENSES17[q.t - 1]}` : q.k === 'talk' ? `👧 "${TALK[q.n][0]}"` : '🎧 들은 문장';
    g.openModal(`<div class="etP">${head(`<div style="font:400 20px Jua">📒 오답 노트 ${k + 1} / ${wr.length} · ${i + 1}번 문제</div>`)}<div style="font:700 20px 'Gowun Dodum';margin:6px 0">${g.esc(ask)}</div><div class="note">정답을 듣고 따라 말해요</div><div id="etNb"></div></div>`);
    g.sayBox($('#etNb'), { en, ko: '', pron: '', id: 'etest' }, { free: true, prev: k > 0 ? () => note(k - 1) : null, nextLabel: k + 1 < wr.length ? '다음 ▶' : '노트 끝! ▶', skip: () => note(k + 1), pass: () => setTimeout(() => note(k + 1), 700) });
  }
  function finish() {
    if (M) { T_.fin = 1; T_.ph = 'done'; sv(); g.closeModal(); onDone && onDone(); return; }
    const tr = g.train.state(); tr.done = true; tr.test = 1; T_.fin = 1; T_.ph = 'done'; sv();
    g.openModal(`<div class="etP">${head()}<div style="text-align:center;padding:8px"><div style="font:400 30px Jua">🎉 테스트 끝!</div><p style="font:400 20px Jua">${T_.score}점 · 오늘은 훈련장 대신 테스트로 끝!<br>이제 지오월드가 열렸어요!</p></div></div>
      <div class="nav"><span></span><button class="bk g" id="etEnd" style="font-size:22px">지오월드로! ▶</button></div>`);
    $('#etEnd').onclick = () => { g.closeModal(); onDone && onDone(); };
  }
  if (T_.ph === 'grade') return grade();
  if (T_.ph === 'note') return grade();
  if (T_.ph === 'done') return finish();
  if (T_.ph === 'q') { const i = T_.i || 0; return (i === 0 || qs[i - 1].k !== qs[i].k) && A[i] == null ? secPage(i) : show(i); }
  intro();
}
// 오늘 초기화: 오늘 본 테스트를 없던 일로 (다시 보게)
function undoToday() {
  const d = g.day(), et = ET(); if (!d.etest) return;
  const p = d.etest.pre || et.pre; if (et.last === today() && p) { et.last = p.last; et.wrong = p.wrong || []; et.seenV = p.seenV || []; et.hist = et.hist.slice(0, p.hist); }
  et.next = today(); et.cfg = `${Math.max(7, +R().testCycle || 14)}|${+R().testDow}`; et.chk = today(); et.post = null; delete d.etest; delete d.etGot; g.save();
}
function status() { const et = ET(), h = et.hist[et.hist.length - 1]; return { on: !!+R().testOn, next: nextDate(), today: isToday(), last: h || null, post: et.post || null }; }
// 🦉 D-3 부엉이 편지 문구
function letter() { const n = nextDate(), dw = n ? DOWE[dowOf(n)] : 'Friday'; return { en: `Your English test is on ${dw}! Please practice hard.`, ch: [['Your English test', '너의 영어 테스트는'], [`is on ${dw}!`, `${DOWK[n ? dowOf(n) : 5]}요일이야!`], ['Please practice', '연습해 줘'], ['hard.', '열심히']] }; }
g.etest = { run, runMini: (st, n, kinds, onGrade, onDone) => run(onDone, { st, n, kinds, onGrade }), vocabPool, isToday, nextDate, daysTo, undoToday, status, letter, TALK };
})();
