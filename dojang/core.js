/* 지오야 도장깨자 — 공통 로직 (지오 화면 index.html · 엄마 리모컨 remote.html 공용)
   저장 위치: Firebase 창고의 'dojang' 서랍만 사용한다. 다른 서랍(jion 등)은 절대 읽거나 쓰지 않는다. */
const DJ_DB = 'https://jio-world-4f01a-default-rtdb.asia-southeast1.firebasedatabase.app/dojang/';
const DJ_CODE_KEY = 'dojang_code';

/* ---------- 날짜 ---------- */
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const kdate = k => { const [a, b, c] = k.split('-').map(Number); return new Date(a, b - 1, c); };
const today = () => dkey(new Date());
const addD = (k, n) => { const d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); };
const dow = k => kdate(k).getDay();
const isWE = k => dow(k) === 0 || dow(k) === 6;
const diffD = (a, b) => Math.round((kdate(b) - kdate(a)) / 864e5);
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const fmtMD = k => { const d = kdate(k); return `${d.getMonth() + 1}/${d.getDate()}`; };
const fmtLong = k => { const d = kdate(k); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`; };
const monOf = k => addD(k, -((dow(k) + 6) % 7));

/* ---------- 기간 ---------- */
const START = '2026-12-07';          // 도장깨자 시작 (월)
const VAC_START = '2027-01-06';      // 겨울방학 시작
const VAC_END = '2027-03-01';        // 개학 전날
const MATH_DAILY = '2027-01-07';     // 단꿈e 수학 매일 시작
const isVac = k => k >= VAC_START && k <= VAC_END;

/* ---------- 완결 대상 (줄 단위로 한 권씩) ---------- */
const ITEMS = {
  dg42: { id: 'dg42', name: '단꿈e 4-2', unit: '차시', total: 20, base: 3, target: '2027-01-20', note: true },
  dg51: { id: 'dg51', name: '단꿈e 5-1', unit: '차시', total: null, base: 0, target: null, note: true, sub: '단원별 3단계 · 1단원은 정주연부터' },
  w42: { id: 'w42', name: '원리셈 4-2 나눗셈', unit: 'Day', total: 28, base: 0, target: '2027-01-03' },
  c4: { id: 'c4', name: '빨강연산 C4 분수·소수 기초', unit: '쪽', total: 88, base: 0, target: '2027-01-22' },
  w43: { id: 'w43', name: '원리셈 4-3 분수', unit: 'Day', total: 28, base: 0, target: '2027-02-11' },
  w44: { id: 'w44', name: '원리셈 4-4 소수', unit: 'Day', total: 28, base: 0, target: '2027-02-28' },
};
const LINES = [
  { id: 'math', name: '수학 강의 · 단꿈e', tag: '수학', items: ['dg42', 'dg51'],
    amt: k => k < START ? 0 : k < MATH_DAILY ? ([1, 5].includes(dow(k)) ? 1 : 0) : (isWE(k) ? 0 : 1) },
  { id: 'calc', name: '연산 · 한 권씩 격파', tag: '연산', items: ['w42', 'c4', 'w43', 'w44'],
    amt: (k, it) => { if (k < START) return 0; const n = isVac(k) ? (isWE(k) ? 1 : 2) : 1; return it.unit === '쪽' ? n * 3 : n; } },
];
const FIXED = [
  { id: 'note', name: '단꿈노트 1회독', tag: '수학', on: (k, ctx) => ctx.mathToday && ctx.noteItem },
  { id: 'oo', name: '온리원 학습기', tag: '고정', on: k => k >= START && !isWE(k) },
  { id: 'dkr', name: '단꿈독해', tag: '국어', on: k => k >= START && dow(k) === 2 && !isVac(k) },
  { id: 'dkb', name: '단꿈독서', tag: '국어', on: k => k >= START && dow(k) === 3 },
];

/* ---------- 상태 ---------- */
const freshState = () => ({ days: {}, rv: {}, wish: {}, cfg: {} });
function normalize(s) { s = Object.assign(freshState(), s || {}); s.days = s.days || {}; s.rv = s.rv || {}; s.wish = s.wish || {}; s.cfg = s.cfg || {}; return s; }

/* 경로 쓰기: 상태 객체에 op 적용 (낙관적 반영) */
function applyOp(s, op) {
  const parts = op.p.split('/'); let o = s;
  for (let i = 0; i < parts.length - 1; i++) { if (o[parts[i]] == null || typeof o[parts[i]] !== 'object') o[parts[i]] = {}; o = o[parts[i]]; }
  const last = parts[parts.length - 1];
  if (op.v === null) delete o[last]; else o[last] = op.v;
}

/* ---------- 동기화 (보낼 것 줄 세우기 → 끊겨도 잃지 않음) ---------- */
const Sync = {
  code: '', state: freshState(), outKey: 'dojang_outbox', cacheKey: 'dojang_cache', ok: null, last: 0, onChange: null,
  init() {
    const h = (location.hash || '').slice(1);
    if (h.length >= 20) { localStorage.setItem(DJ_CODE_KEY, h); history.replaceState(null, '', location.pathname); }
    this.code = localStorage.getItem(DJ_CODE_KEY) || '';
    try { const c = localStorage.getItem(this.cacheKey); if (c) this.state = normalize(JSON.parse(c)); } catch (e) { }
    this.out().forEach(op => applyOp(this.state, op));
  },
  out() { try { return JSON.parse(localStorage.getItem(this.outKey) || '[]'); } catch (e) { return []; } },
  saveOut(a) { try { localStorage.setItem(this.outKey, JSON.stringify(a)); } catch (e) { } },
  cache() { try { localStorage.setItem(this.cacheKey, JSON.stringify(this.state)); } catch (e) { } },
  url(p) { return DJ_DB + this.code + (p ? '/' + p : '') + '.json'; },
  set(p, v) { const op = { p, v, t: Date.now() }; applyOp(this.state, op); const a = this.out(); a.push(op); this.saveOut(a); this.cache(); this.onChange && this.onChange(); this.flush(); },
  async flush() {
    if (!this.code || this._fl) return; this._fl = true;
    try {
      let a = this.out();
      while (a.length) {
        const op = a[0];
        const r = await fetch(this.url(op.p), op.v === null ? { method: 'DELETE' } : { method: 'PUT', body: JSON.stringify(op.v) });
        if (!r.ok) throw new Error('w' + r.status);
        a = this.out(); a.shift(); this.saveOut(a);
      }
      this.ok = true;
    } catch (e) { this.ok = false; }
    this._fl = false;
  },
  async pull() {
    if (!this.code) return;
    await this.flush();
    try {
      const r = await fetch(this.url(''));
      if (!r.ok) throw new Error('r' + r.status);
      const s = normalize(await r.json());
      this.out().forEach(op => applyOp(s, op));
      this.state = s; this.cache(); this.ok = true; this.last = Date.now();
    } catch (e) { this.ok = false; }
    this.onChange && this.onChange();
  },
  start(ms) { this.pull(); setInterval(() => this.pull(), ms || 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.pull(); }); window.addEventListener('online', () => this.pull()); },
};

/* ---------- 계산 ---------- */
const itemTotal = (s, it) => it.total;
const itemBase = (s, it) => it.base + Number((s.cfg.adj || {})[it.id] || 0);

/* opt.assumeAfter: 이 날짜 뒤로는 '계획대로 했다'고 가정해 미래를 미리 계산 (완결 예상일·이번 주 표)
   opt.rate: { lineId: n } 속도 바꿔 보기 — 그 줄의 공부하는 날마다 n(쪽은 n×3)씩 */
function compute(s, upto, opt) {
  upto = upto || today(); opt = opt || {};
  const prog = {}, done = {}, plan = {};
  Object.values(ITEMS).forEach(it => { prog[it.id] = itemBase(s, it); if (it.total && prog[it.id] >= it.total) done[it.id] = '시작 전'; });
  const curOf = line => line.items.find(id => !done[id]) || null;
  for (let k = START; k <= upto; k = addD(k, 1)) {
    const day = s.days[k] || {}, c = day.c || {};
    const p = { line: {}, fixed: [] };
    LINES.forEach(line => {
      const id = curOf(line); if (!id) return;
      const it = ITEMS[id]; let a = line.amt(k, it);
      const future = opt.assumeAfter && k > opt.assumeAfter;
      if (future && opt.rate && opt.rate[line.id] && a > 0) a = opt.rate[line.id] * (it.unit === '쪽' ? 3 : 1);
      if (it.total) a = Math.min(a, it.total - prog[id]);
      if (c[id] != null && !future) a = Number(c[id]);
      if (a > 0) p.line[line.id] = { id, from: prog[id] + 1, to: prog[id] + a, amt: a };
    });
    const mt = p.line.math; const ctx = { mathToday: !!mt, noteItem: mt && ITEMS[mt.id].note };
    p.fixed = FIXED.filter(f => f.on(k, ctx)).map(f => f.id);
    plan[k] = p;
    const future = opt.assumeAfter && k > opt.assumeAfter;
    Object.values(p.line).forEach(x => {
      const add = future ? x.amt : (c[x.id] != null ? Number(c[x.id]) : 0);
      if (!add) return; prog[x.id] += add; const it = ITEMS[x.id];
      if (it.total && prog[x.id] >= it.total && !done[x.id]) done[x.id] = k;
    });
  }
  return { prog, done, plan };
}

function tasksFor(s, k, comp) {
  const p = comp.plan[k]; if (!p) return [];
  const c = ((s.days[k] || {}).c) || {}, out = [];
  LINES.forEach(line => {
    const x = p.line[line.id]; if (!x) return; const it = ITEMS[x.id];
    let what = it.unit === '차시' ? `${x.from}차시` : it.unit === 'Day' ? (x.amt > 1 ? `Day ${x.from}~${x.to}` : `Day ${x.from}`) : `${x.amt}쪽 (${x.from}~${x.to})`;
    out.push({ id: x.id, name: it.name, what, tag: line.tag, amt: x.amt, checked: c[x.id] != null });
  });
  p.fixed.forEach(fid => { const f = FIXED.find(z => z.id === fid); out.push({ id: fid, name: f.name, what: '', tag: f.tag, amt: 1, checked: c[fid] != null }); });
  return out;
}

/* 황금 도장: 지오가 '다 했어요'를 누른 날 (엄마가 리모컨에서 취소하면 done이 지워지고 cx에 취소 기록만 남음) */
const gold = (s, k) => !!((s.days[k] || {}).done);
const excused = (s, k) => !!((s.days[k] || {}).ex);

function weeks(s, upto) {
  upto = upto || today(); const out = [];
  for (let m = monOf(START); m <= upto; m = addD(m, 7)) {
    let g = 0, ex = 0;
    for (let i = 0; i < 7; i++) { const k = addD(m, i); if (k < START || k > upto) continue; if (gold(s, k)) g++; if (excused(s, k)) ex++; }
    const need = Math.max(1, 5 - ex);
    out.push({ mon: m, g, ex, need, medal: g >= need });
  }
  return out;
}

function rewards(s, comp) {
  const W = weeks(s);
  const M = W.filter(w => w.medal).length;
  const C = Object.keys(comp.done).filter(id => comp.done[id] !== '시작 전').length;
  const used = Object.keys(s.wish).length;
  const avail = Math.max(0, Math.min(Math.floor(M / 3), C) - used);
  return { M, C, used, avail, medalNow: Math.min(3, Math.max(0, M - 3 * used)), doneNow: Math.min(1, Math.max(0, C - used)), weeks: W };
}

/* ---------- 멘트 ---------- */
const MENT = [
  '오늘의 지오, 시작이 반이야! 첫 칸부터 쾅 찍어 보자',
  '한 권 끝내는 사람이 진짜 고수야 🥋',
  '어제의 지오보다 한 칸 더! 그거면 충분해',
  '꾸준함은 지오의 새 필살기야',
  '완결 도장은 아무나 못 받아. 지오는 받을 거야',
  '천천히 가도 멈추지만 않으면 이기는 거야',
  '오늘도 한 줄 격파하러 가 볼까?',
  '지오 수첩에 빨간 도장이 쌓이고 있어. 멋지다!',
  '틀린 문제는 보물 지도야. 별표가 길을 알려 줘',
  '오늘 하루도 지오답게, 끝까지!',
  '작은 도장이 모여서 큰 완결이 돼',
  '머리도 쑥쑥, 실력도 쑥쑥 자라는 중!',
  '오늘 할 일, 지오라면 거뜬하지',
  '도장 수첩이 지오를 기다리고 있어',
  '끝까지 하는 사람이 제일 멋져. 바로 지오처럼!',
  '하나씩, 차근차근. 그게 지오의 방식이야',
  '어려운 문제도 두 번 보면 친구가 돼',
  '오늘 찍는 도장 하나가 내일의 자신감이야',
  '지오의 꾸준함, 오늘도 출발!',
  '연필 잡은 지오는 무적이야',
  '노력은 절대 사라지지 않아. 수첩에 다 남아 있어',
  '한 칸 한 칸, 지오만의 길을 만드는 중',
  '오늘은 어떤 도장이 찍힐까? 기대된다!',
  '시작했으면 끝까지! 지오는 할 수 있어',
  '반짝이는 황금 도장, 오늘도 받아 보자',
];
function mention(s, comp, rw, k) {
  const seed = Number(k.replace(/-/g, '')) % 997;
  const pick = (arr) => arr[seed % arr.length];
  const tasks = tasksFor(s, k, comp);
  if (gold(s, k)) return pick(['오늘 황금 도장 쾅! 지오 정말 멋져 🌟', '오늘 할 일 완료! 내일의 지오도 기대할게', '황금 도장 받은 날! 오늘의 지오 최고야', '끝까지 해낸 지오, 박수 짝짝짝!']);
  const soon = Object.values(ITEMS).filter(it => it.total && !comp.done[it.id] && it.target && comp.prog[it.id] > 0)
    .map(it => ({ it, left: it.total - comp.prog[it.id] })).sort((a, b) => a.left - b.left)[0];
  const wk = rw.weeks[rw.weeks.length - 1];
  const opts = [];
  if (soon && soon.left <= (soon.it.unit === '쪽' ? 9 : 3)) opts.push(`${soon.it.name}, 완결까지 딱 ${soon.left}${soon.it.unit === '쪽' ? '쪽' : soon.it.unit === 'Day' ? ' Day' : '차시'}! 거의 다 왔어`);
  if (wk && !wk.medal && wk.need - wk.g === 1) opts.push('성실 메달까지 황금 도장 하나만 더!');
  if (rw.avail > 0) opts.push('소원권이 도착했어! 지니가 기다리고 있대 ✨');
  if (tasks.length && tasks.every(t => t.checked)) opts.push('다 했다! 이제 "다 했어요"를 꾹 눌러 봐');
  const pool = MENT.concat((s.cfg.ment && Object.values(s.cfg.ment)) || []);
  return opts.length ? pick(opts) : pick(pool);
}

/* ---------- 소원 ---------- */
const REDO = {
  big: '이 소원은 마법 가루가 너무 많이 필요해! 조금 작은 소원을 빌어볼래?',
  body: '이 소원은 몸을 튼튼하게 하는 마법이 아니야. 다른 소원을 빌어볼래?',
  clear: '소원이 조금 흐릿하게 보여. 더 자세히 적어 줄래?',
  later: '이 소원은 지금은 마법이 닿지 않아. 다른 소원을 빌어볼래?',
};
const REDO_LABEL = { big: '너무 큰 소원', body: '몸에 좋지 않은 소원', clear: '더 자세히', later: '지금은 어려움' };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
