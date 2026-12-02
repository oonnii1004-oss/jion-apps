// 📚 수업 체크인: "오늘 수업 들었어?" → 하루 한 줄 적기 미션 → 📷 사진 올리면 훈련장이 열려요
(function () {
  const g = window.G, $ = s => document.querySelector(s), esc = g.esc;
  const L = window.LESSONS || {};
  const UNITS = window.CURR.map(c => c.id).filter(u => L[u]);
  const label = u => { const c = window.CURR.find(c => c.id === u); return c ? `${c.label} · ${c.part}` : u; };
  const S = () => g.S;
  const PKEY = g.TEST ? 'geoworld_photos_test' : 'geoworld_photos';
  const photos = () => { try { return JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) { return {}; } };
  function savePhoto(k, rec) {
    const p = photos(); p[k] = rec;
    const keys = Object.keys(p).sort(); while (keys.length > 21) delete p[keys.shift()];   // 최근 3주만 보관
    try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) { const ks = Object.keys(p).sort(); while (ks.length > 3) { delete p[ks.shift()]; try { localStorage.setItem(PKEY, JSON.stringify(p)); break; } catch (e2) {} } }
  }
  const les = () => S().les || (S().les = { done: {} });
  // 다음 차례 강의: 지금 배우는 권부터 아직 안 한 LESSON
  function nextLesson() {
    const cur = window.CURR[S().cur] ? window.CURR[S().cur].id : UNITS[0];
    let start = Math.max(0, UNITS.indexOf(cur)); if (UNITS.indexOf(cur) < 0) start = 0;
    for (let i = start; i < UNITS.length; i++) for (const l of L[UNITS[i]]) if (!les().done[UNITS[i] + ':' + l.n]) return { u: UNITS[i], n: l.n };
    return { u: UNITS[UNITS.length - 1], n: 5 };
  }
  const classDay = () => String(g.R().classDays || '').includes(String(new Date().getDay()));
  function need() { const R = g.R(); if (!R.checkinOn || !classDay()) return false; const ck = g.day().ck; return !(ck && ck.done); }

  // 오늘의 미션 만들기 (하루에 미션 N개, 종류는 매일 돌아가요)
  const TYPES = ['forms', 'nouns', 'sent', 'story'];
  function seeded(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; }
  function pickN(arr, n, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
  function makeMissions(u, n) {
    const ls = L[u] || [], l = ls.find(x => x.n === n) || ls[0] || { forms: [], nouns: [], sents: [], story: [] };
    const all = k => [].concat(...ls.map(x => x[k] || []));
    const unitVerbs = window.ENG.VERBS.filter(v => v.book === u).map(v => [v.base, v.past, v.pp, '']);
    const src = {
      forms: l.forms.length ? l.forms : all('forms').length ? all('forms') : unitVerbs,
      nouns: l.nouns.length ? l.nouns : all('nouns'),
      sent: l.sents.length ? l.sents : all('sents'),
      story: l.story.length ? l.story : (l.sents.length ? l.sents : all('sents'))
    };
    const rnd = seeded(g.dkey() + u + n), out = [], N = Math.max(1, Math.min(4, g.R().writeN || 1));
    let i = S().wIdx || 0, guard = 0;
    while (out.length < N && guard++ < 12) {
      const t = TYPES[i % 4]; i++;
      if (!src[t].length || out.some(m => m.t === t)) continue;
      if (t === 'forms') out.push({ t, title: '동사 변형 3개 적기', items: pickN(src.forms, 3, rnd).map(f => ({ en: `${f[0]} - ${f[1]} - ${f[2]}`, ko: f[3] })) });
      if (t === 'nouns') out.push({ t, title: '명사(단어) 3개 적기', items: pickN(src.nouns, 3, rnd).map(w => ({ en: w[0], ko: w[1] })) });
      if (t === 'sent') out.push({ t, title: '오늘 문장 1개 적기', items: pickN(src.sent, 1, rnd).map(s => ({ en: s })) });
      if (t === 'story') out.push({ t, title: '원서 문장 1개 적기', items: pickN(src.story, 1, rnd).map(s => ({ en: s })) });
    }
    return out;
  }

  let onDone = null;
  function run(cb) { onDone = cb; ask(); }
  // ① 들었어?
  function ask() {
    const d = g.day(), nx = d.ck && d.ck.u ? { u: d.ck.u, n: d.ck.n } : nextLesson();
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📚 오늘 영어 수업 들었어?</div>
      <div class="ko" style="font-size:22px">${esc(label(nx.u))}</div><div class="en" style="font-size:30px">LESSON ${nx.n}</div>
      <div class="row"><button class="bk g" id="ckY" style="font-size:22px">✅ 들었어요</button><button class="bk" id="ckO">다른 강의 들었어요</button></div>
      <div class="row"><button class="bk" id="ckN">⏳ 아직이요</button></div>
      <div class="row"><button class="bk" id="ckP" disabled style="opacity:.4">◀ 이전</button><button class="bk" id="ckX">다음 ▶</button></div>
      <p class="note">✏ 연속 적기 ${S().wStreak || 0}일째 · 7일마다 선물!</p>`);
    $('#box [data-c]').onclick = () => g.closeModal();
    $('#ckY').onclick = $('#ckX').onclick = () => mission(nx);
    $('#ckO').onclick = () => other(nx);
    $('#ckN').onclick = notYet;
  }
  function other(nx) {
    g.openModal(`<div class="h2">어떤 강의를 들었어?</div>
      <div class="set"><label>권 <select id="ckU">${UNITS.map(u => `<option value="${u}" ${u === nx.u ? 'selected' : ''}>${esc(label(u))}</option>`).join('')}</select></label>
      <label>LESSON <select id="ckL"></select></label></div>
      <div class="row"><button class="bk" id="ckP">◀ 이전</button><button class="bk g" id="ckX">다음 ▶</button></div>`);
    const fill = () => { const u = $('#ckU').value; $('#ckL').innerHTML = (L[u] || []).map(l => `<option value="${l.n}" ${u === nx.u && l.n === nx.n ? 'selected' : ''}>LESSON ${l.n}</option>`).join(''); };
    fill(); $('#ckU').onchange = fill;
    $('#ckP').onclick = ask;
    $('#ckX').onclick = () => mission({ u: $('#ckU').value, n: +$('#ckL').value });
  }
  function notYet() {
    g.openModal(`<div class="h2">🎧 수업 먼저 듣고 와요!</div><p>수업을 듣고 나서 다시 오면<br>오늘의 한 줄 미션이 열려요.</p>
      <div class="row"><button class="bk" id="ckP">◀ 이전</button><button class="bk" id="ckPar">👪 부모</button></div>`);
    $('#ckP').onclick = ask;
    $('#ckPar').onclick = () => { g.closeModal(); g.parentGate(); };
  }
  // ② 오늘의 한 줄 미션
  function mission(nx) {
    const d = g.day(); d.ck = Object.assign(d.ck || {}, { u: nx.u, n: nx.n }); g.save();
    const ms = d.ck.ms && d.ck.mu === nx.u + nx.n ? d.ck.ms : (d.ck.ms = makeMissions(nx.u, nx.n), d.ck.mu = nx.u + nx.n, g.save(), d.ck.ms);
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">✏ 오늘의 한 줄 미션</div><p class="note" style="margin:0">${esc(label(nx.u))} · LESSON ${nx.n}</p>
      ${ms.map(m => `<div style="border:3px solid #111;background:#FFF9E8;margin:10px 0;padding:10px"><div style="font:400 20px Jua;margin-bottom:6px">${esc(m.title)}</div>${m.items.map(it => `<div style="font:700 ${m.t === 'forms' || m.t === 'nouns' ? 26 : 24}px 'Gowun Dodum',sans-serif;margin:4px 0">${esc(it.en)}${it.ko ? ` <span style="font:400 16px Jua;color:#777">${esc(it.ko)}</span>` : ''} <button class="bk" data-sp="${esc(it.en.replace(/ - /g, ', '))}" style="min-height:34px;padding:2px 8px;font-size:15px">🔊</button></div>`).join('')}</div>`).join('')}
      <p>공책이나 칠판에 <b>한 번씩</b> 적고 사진을 찍어요 📷</p>
      <input type="file" id="ckF" accept="image/*" capture="environment" style="display:none">
      <div class="row"><button class="bk" id="ckP">◀ 이전</button><button class="bk g" id="ckCam" style="font-size:22px">📷 사진 찍기 ▶</button></div>`);
    $('#box [data-c]').onclick = () => g.closeModal();
    document.querySelectorAll('#box [data-sp]').forEach(b => b.onclick = () => g.speak(b.dataset.sp));
    $('#ckP').onclick = ask;
    $('#ckCam').onclick = () => $('#ckF').click();
    $('#ckF').onchange = e => { const f = e.target.files[0]; if (f) shrink(f, img => preview(nx, img)); };
  }
  function shrink(file, cb) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const M = 720, k = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', .6)); };
    im.onerror = () => { g.toast('사진을 열 수 없어요. 다시 찍어 주세요'); };
    im.src = url;
  }
  // ③ 사진 확인 → 올리기
  function preview(nx, img) {
    g.openModal(`<div class="h2">📷 이 사진으로 올릴까?</div><img src="${img}" style="max-width:100%;max-height:50vh;border:4px solid #111">
      <input type="file" id="ckF" accept="image/*" capture="environment" style="display:none">
      <div class="row"><button class="bk" id="ckP">◀ 다시 찍기</button><button class="bk g" id="ckUp" style="font-size:22px">✅ 올리기 ▶</button></div>`);
    $('#ckP').onclick = () => $('#ckF').click();
    $('#ckF').onchange = e => { const f = e.target.files[0]; if (f) shrink(f, im => preview(nx, im)); };
    $('#ckUp').onclick = () => finish(nx, img);
  }
  function finish(nx, img) {
    const d = g.day(), s = S(), today = g.dkey(), yest = g.addDays(today, -1);
    savePhoto(today, { u: nx.u, n: nx.n, img, ms: (d.ck.ms || []).map(m => m.title).join(' · ') });
    d.ck.done = true; d.ck.photo = true;
    les().done[nx.u + ':' + nx.n] = today;
    const ui = window.CURR.findIndex(c => c.id === nx.u); if (ui > s.cur) { s.cur = ui; g.toast(`📚 진도가 ${label(nx.u)}로 올라갔어요`); }
    if (s.wLast !== today) { s.wStreak = s.wLast === yest ? (s.wStreak || 0) + 1 : 1; s.wLast = today; s.wIdx = (s.wIdx || 0) + Math.max(1, (d.ck.ms || []).length); }
    g.save();
    let gift = '';
    if (s.wStreak % 7 === 0) { const w = g.giveWear && g.giveWear(); g.give('diamond', 3); g.give('cake', 1); g.save(); gift = `<p style="font:400 20px Jua">🎁 ${s.wStreak}일 연속 선물! 다이아 3 + 케이크${w ? ` + 룽지 옷 ${esc(w)}` : ''}</p>`; }
    g.openModal(`<div class="h2">🎉 잘했어!</div><p style="font:400 22px Jua">✏ 연속 적기 <b>${s.wStreak}일</b>째!</p>${gift}<p>이제 🏋 훈련장이 열렸어요!</p>
      <div class="row"><button class="bk g" id="ckGo" style="font-size:22px">훈련장 가기 ▶</button></div>`);
    $('#ckGo').onclick = () => { g.closeModal(); onDone && onDone(); };
  }
  // 부모 리포트용 사진 보기 (이전/다음)
  function gallery(start) {
    const p = photos(), ks = Object.keys(p).sort().reverse();
    if (!ks.length) return g.toast('아직 올린 사진이 없어요');
    let i = Math.max(0, ks.indexOf(start));
    const show = () => { const k = ks[i], r = p[k];
      g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📷 ${k} · ${esc(label(r.u))} LESSON ${r.n}</div><p class="note" style="margin:0 0 6px">${esc(r.ms || '')}</p><img src="${r.img}" style="max-width:100%;max-height:60vh;border:4px solid #111">
        <div class="row"><button class="bk" id="gP" ${i >= ks.length - 1 ? 'disabled style="opacity:.4"' : ''}>◀ 이전</button><button class="bk" id="gN" ${i <= 0 ? 'disabled style="opacity:.4"' : ''}>다음 ▶</button></div>`);
      $('#box [data-c]').onclick = () => g.parent('rep');
      $('#gP').onclick = () => { if (i < ks.length - 1) { i++; show(); } };
      $('#gN').onclick = () => { if (i > 0) { i--; show(); } };
    };
    show();
  }
  g.checkin = { need, run, nextLesson, label, photos, gallery, classDay };
})();
