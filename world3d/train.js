// 🏋 오늘의 훈련장 — 매일 필수 기본 학습 (끝내야 월드가 열려요)
(() => {
const g = window.G, E = g.E, $ = s => document.querySelector(s);
// 단계 구성은 부모 설정(훈련량)에 따라 바뀌어요
let STEPS = [];
function buildSteps() {
  const R = g.R(); STEPS = [];
  if (R.trainWarm > 0) STEPS.push({ k: 'warm', name: '몸풀기 (복습)', icon: '🔁' });
  for (let n = 1; n <= Math.min(R.trainChant, 10); n++) STEPS.push({ k: 'chant', name: `오늘의 챈트 ${n}회`, icon: '🎵' });
  if (R.trainCraft > 0) STEPS.push({ k: 'craft', name: '조립·변신', icon: '🧱' });
  if (R.trainSpeed) STEPS.push({ k: 'speed', name: '스피드 런', icon: '⚡' });
  if (!STEPS.length) STEPS.push({ k: 'chant', name: '오늘의 챈트', icon: '🎵' });
  return STEPS;
}
buildSteps();
// 오늘 연습할 동사: 지금 짓는 건물의 동사 (책 진도 안에서)
function curVerb() {
  const S = g.S, vs = E.verbsOpen(S);
  return vs.find(v => !(S.stg[v.base] && S.stg[v.base].done)) || vs[vs.length - 1];
}
function items(k, v) {
  const S = g.S, stmt = Array.from({ length: 17 }, (_, i) => ({ k: 'say', id: `${v.base}|a|s|${i + 1}` }));
  if (k === 'warm') {
    let ids = g.rustIds();
    if (!ids.length) ids = Object.keys(S.blk).filter(id => { const [, vo, f, t] = id.split('|'); return E.isOpen(vo, f, +t, S); });
    return g.shuf(ids).slice(0, g.R().trainWarm).map(id => ({ k: 'say', id }));
  }
  if (k === 'chant') return stmt;
  if (k === 'craft') {
    const out = g.shuf(stmt).slice(0, 3).map(m => ({ k: 'build', id: m.id }));
    const qs = E.questionT(S.cur), ps = v.N ? E.passiveT(S.cur) : [];
    g.shuf(qs).slice(0, 2).forEach(t => out.push({ k: 'morph', src: `${v.base}|a|s|${t}`, id: `${v.base}|a|q|${t}`, label: '의문문으로! 노란 블록이 맨 앞으로' }));
    g.shuf(ps).slice(0, 2).forEach(t => out.push({ k: 'morph', src: `${v.base}|a|s|${t}`, id: `${v.base}|p|s|${t}`, label: `수동태로! ${v.N}이 주인공` }));
    const n = g.R().trainCraft;
    while (out.length < n) out.push({ k: 'build', id: g.shuf(stmt)[0].id });
    return g.shuf(out).slice(0, n);
  }
  if (k === 'speed') return stmt.map(m => Object.assign({ fast: true }, m));
}
function state() {
  const d = g.day();
  if (!d.train) d.train = { step: 0, done: false, v: curVerb().base };
  return d.train;
}
const isDone = () => state().done;

function run(onDone) {
  buildSteps(); api.active = true;
  const tr = state(), v = E.VBY[tr.v] || curVerb();
  let list = null, i = 0, passed = new Set(), t0 = 0;
  const begin = () => {
    if (tr.step >= STEPS.length) return finish();
    list = items(STEPS[tr.step].k, v); i = 0; passed = new Set(); t0 = Date.now();
    if (!list.length) { tr.step++; g.save(); return begin(); }
    show();
  };
  const head = () => `<div class="mhead"><span class="mtitle">🏋 오늘의 훈련장</span><span class="tense">${g.esc(v.base)} · ${g.esc(v.bld)}</span></div>
    <div class="steps">${STEPS.map((s, n) => `<span class="${n < tr.step ? 'done' : n === tr.step ? 'on' : ''}">${s.icon} ${s.name}</span>`).join('')}</div>
    <div class="note">${STEPS[tr.step].name} · ${i + 1}/${list.length} · 통과 ${passed.size}${STEPS[tr.step].k === 'speed' ? ` · ⏱ <b id="tm">0</b>초` : ''}</div>`;
  function show() {
    const m = list[i], x = E.byId(m.id);
    g.openModal(`<button class="bk close" data-c="1">✕</button>${head()}<div id="tb"></div><div id="ts"></div>`);
    $('#box [data-c]').onclick = () => { api.active = false; g.closeModal(); g.toast('훈련은 언제든 이어서 할 수 있어요'); };
    if (STEPS[tr.step].k === 'speed') { const tm = setInterval(() => { const e = $('#tm'); if (!e) return clearInterval(tm); e.textContent = Math.round((Date.now() - t0) / 1000); }, 500); }
    const nav = { prev: i > 0 ? () => { i--; show(); } : null, skip: () => next(), pass: () => { passed.add(i); next(); } };
    if (m.k === 'say') g.sayBox($('#tb'), x, Object.assign({ auto: !m.fast }, nav));
    else g.tileBoard($('#tb'), x, { hintFirst: m.k === 'build', src: m.src ? E.byId(m.src) : null, label: m.label, skip: () => next(), onDone: () => g.sayBox($('#ts'), x, nav) });
  }
  function next() {
    if (i < list.length - 1) { i++; return show(); }
    // 단계 끝: 70% 이상 통과해야 다음 단계
    const need = Math.ceil(list.length * g.R().stepPass / 100);
    if (passed.size < need) {
      const miss = list.filter((_, n) => !passed.has(n));
      g.openModal(`${head()}<div class="h2">조금만 더!</div><p>${list.length}개 중 ${passed.size}개 통과했어요. ${need}개 이상이면 다음 단계예요.<br>못 한 문장 ${miss.length}개를 다시 해 볼까요?</p><div class="row"><button class="bk g" id="again">다시 도전 ▶</button></div>`);
      $('#again').onclick = () => { const keep = passed.size; list = miss; i = 0; passed = new Set(); extra = keep; show(); };
      return;
    }
    if (STEPS[tr.step].k === 'speed') { const sec = Math.round((Date.now() - t0) / 1000); const S = g.S; S.best.speed3d = Math.min(S.best.speed3d || 9999, sec); g.toast(`⚡ ${sec}초! (최고 ${S.best.speed3d}초)`); }
    tr.step++; g.save();
    g.openModal(`${head()}<div class="h2">✔ ${STEPS[tr.step - 1].name} 완료!</div><div class="row"><button class="bk g" id="go">${tr.step < STEPS.length ? '다음 단계 ▶' : '훈련 끝! ▶'}</button></div>`);
    $('#go').onclick = begin;
  }
  let extra = 0;
  function finish() {
    tr.done = true; g.save();
    g.openModal(`<div class="h2">🎉 오늘의 훈련 완료!</div><p>오늘 말한 문장 <b>${g.day().said}</b>개. 이제 월드가 열렸어요!<br>월드에서 영어 미션을 더 하면 곡괭이가 충전돼요.</p><div class="row"><button class="bk g" id="go">🌍 월드로!</button></div>`);
    $('#go').onclick = () => { api.active = false; g.closeModal(); onDone && onDone(); };
  }
  begin();
}
const api = { run, isDone, state, curVerb, active: false, steps: () => buildSteps() };
g.train = api;
})();
