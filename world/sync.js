// 📱 부모 리모컨 연결: 태블릿이 20초마다 오늘 상태를 올리고, 엄마 핸드폰에서 보낸 명령(시간 추가·끝내기·규칙)을 받아 적용해요
(function () {
  const g = window.G;
  if (g.TEST) return;   // 🧪 체험판은 리모컨·리포트와 연결하지 않아요
  const DB = 'https://jio-world-4f01a-default-rtdb.asia-southeast1.firebasedatabase.app/jion/';
  const REMOTE = location.origin + location.pathname.replace(/\/(world3d|world)\/.*$/, '/') + 'remote/';
  const RKEYS = ['dogTalk', 'playTown', 'goneBakery', 'goneMart', 'goneEmma', 'goneMia', 'gonePlay', 'gameWk', 'gameWe', 'gameVac', 'gameVacWe', 'rechargeMax', 'rechargeMaxWe', 'rechargeMaxVac', 'rechargeMaxVacWe', 'vacStart', 'vacEnd', 'rechargeOn', 'bonusN', 'pasT', 'magicOn', 'magicSec', 'magicMax', 'tipSec'];
  Object.keys(g.RULES || {}).forEach(k => { if (!RKEYS.includes(k)) RKEYS.push(k); });   // 부모 설정 규칙은 모두 리모컨에서
  const S = () => g.S, code = () => S().fam;
  let lastOk = 0, busy = false;
  function makeCode() {
    const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(24)); let s = '';
    r.forEach(v => s += a[v % a.length]);
    S().fam = s; S().cmdSeq = Date.now(); g.save(); push(); return s;
  }
  function status() {
    const d = g.day(), R = g.R(), s = S(), nx = g.checkin ? g.checkin.nextLesson() : null;
    return {
      t: Date.now(), date: g.dkey(), kind: g.dayKind(), play: Math.round(d.play || 0), limit: g.gameLimit(), bonus: g.bonusMin(), jar: g.jarMin(), luck: d.luckGot || 0, luckPend: d.luckPend || 0, gbPend: d.gbPend || 0, vr: (() => { const rm = g.vacRM && g.vacRM(); if (!rm) return null; const v = rm.v; return { n: v.n, max: rm.max, wait: !!v.wait, openAt: v.wait ? v.endAt + rm.brk * 60000 : 0, gift: v.gift || 0, stop: !!v.stop, mode: rm.mode, plan: v.plan || [], did: v.did || [], mini: v.mini || [] }; })(), visitPend: d.visitPend || '', visitGo: d.visitGo || 0, friends: [g.S.jen && g.S.jen.met && 'jen', g.S.leo && g.S.leo.met && 'leo', g.S.sop && g.S.sop.met && 'sop'].filter(Boolean), gbGot: d.gbGot || 0, gbRes: d.gbRes || [], et: g.etest ? g.etest.status() : null, etGot: d.etGot || 0, bonusOpen: !!d.bonusOpen, bonusMax: g.bonusMax(), ext: d.ext || 0,
      hardW: (() => { const H = s.hardW || {}; return Object.keys(H).filter(w => H[w].n >= 2).sort((a, b) => H[b].n - H[a].n).slice(0, 12).map(w => [w, H[w].n, H[w].ok || 0]); })(),
      pup: (() => { const p = s.pup; return p ? { t: p.t || 0, ask: p.ask || '', ok: p.ok || '', name: p.name || '' } : null; })(),
      said: d.said || 0, avg: d.pN ? Math.round(d.pSum / d.pN) : null, wMis: d.wMis || 0,
      ck: !!(d.ck && d.ck.done), ckSkip: !!(d.ck && d.ck.skip), ckL: d.ck && d.ck.u ? `${d.ck.u} LESSON ${d.ck.n}` : '', train: !!(d.train && d.train.done),
      forceEnd: !!d.forceEnd, ended: !!d.ended, backupT: s.backupT || 0, streak: s.streak || 0, wStreak: s.wStreak || 0, dog: s.dogName,
      next: nx ? `${nx.u} LESSON ${nx.n}` : '', rules: Object.fromEntries(RKEYS.map(k => [k, R[k]])),
      set: { pass: s.pass, npd: s.newPerDay, goal: s.goal, neg: s.opt && s.opt.neg ? 1 : 0, spr: s.showPron ? 1 : 0, rate: s.rate || 1, dn: s.dogName, cur: s.cur }, curs: (window.CURR || []).map(c => `${c.label} · ${c.part}`),
      diag: { vox: Object.keys(s.vox3d || {}).length, jen: s.jen ? s.jen.built || 0 : -1, kb: g.saveKB ? g.saveKB() : 0, all: g.allKB ? g.allKB() : 0, err: g.saveErr ? g.saveErr() : 0, wv: s.worldVer || 0 }
    };
  }
  async function push() {
    if (!code() || busy) return; busy = true;
    try { const r = await fetch(DB + code() + '/status.json', { method: 'PUT', body: JSON.stringify(status()) }); if (r.ok) lastOk = Date.now(); } catch (e) {}
    busy = false;
  }
  async function pull() {
    if (!code()) return;
    try {
      const r = await fetch(DB + code() + '/cmd.json'); if (!r.ok) return; const all = await r.json(); if (!all) return;
      const list = Object.entries(all).sort((a, b) => (a[1].seq || 0) - (b[1].seq || 0));
      for (const [id, c] of list) {
        if ((c.seq || 0) > (S().cmdSeq || 0)) apply(c);
        fetch(DB + code() + '/cmd/' + id + '.json', { method: 'DELETE' }).catch(() => {});
      }
      lastOk = Date.now();
    } catch (e) {}
  }
  function apply(c) {
    const s = S(), d = g.day(); s.cmdSeq = c.seq;   // 지오 화면에는 아무 알림도 띄우지 않아요 (엄마가 한 걸 아이는 몰라요)
    if (c.date === g.dkey()) {
      if (c.ext) { d.ext = (d.ext || 0) + c.ext; }
      if (c.vgift || c.vstop) { const rm = g.vacRM && g.vacRM(); if (rm) { if (c.vgift) rm.v.gift = (rm.v.gift || 0) + 1; if (c.vstop) rm.v.stop = 1; } }   // 🏖 다음 회차 선물 / 오늘은 여기까지 (아이 화면엔 엄마 이야기 없음)
      if (c.visit) d.visitPend = c.visit;   // 📮 친구 보내기: 지오에게 찾아가요 (엄마 이야기 없음)
      if (c.gbell) { d.gbPend = (d.gbPend || 0) + 1; d.gbLater = 0; }   // 🔔 몰래 보내는 골든벨: 지오 화면엔 엄마 이야기 없음
      if (c.luck) { d.luckPend = (d.luckPend || 0) + c.luck; }   // 🍀 몰래 보내는 행운 보너스: 지오 화면엔 알림 없음
      if (c.extReset) { d.ext = 0;  }
      if (c.forceEnd) { d.forceEnd = true;  }
      if (c.unlock) { d.forceEnd = false; d.ended = false;  }
    }
    if (c.adopt) { const p = s.pup; if (p && p.ask && !p.ok) p.ok = g.dkey(); }   // 🐶 엄마 입양 허락: 강아지가 숲에서 지오에게 달려와요 (엄마 이야기는 안 나와요)
    if (c.resetToday && c.date === g.dkey()) {   // 오늘만 처음부터: 부모 확인으로 들어왔던 날이면 그 전 지오 기록으로 통째로 되돌려요
      const clear = () => { const s2 = S(), d2 = g.day(); s2.cmdSeq = c.seq; if (g.etest) g.etest.undoToday(); ['ck', 'train', 'play', 'ext', 'extraSaid', 'wMis', 'ended', 'forceEnd', 'warn5', 'luckGot', 'luckPend', 'bonusOpen', 'gbPend', 'gbGot', 'gbRes', 'gbLater', 'vr'].forEach(k => delete d2[k]); d2.newStages = []; g.save(); };
      const go = () => { clear(); push().then(() => { g.freeze && g.freeze(); setTimeout(() => location.reload(), 1500); }); };
      if (g.peekRestore) g.peekRestore().then(go, go); else go();
      return;
    }
    if (c.resetAll) { resetAllRemote(); return; }
    if (c.restore) { restoreRemote(); return; }
    if (c.rules) { const clean = {}; Object.keys(c.rules).filter(k => RKEYS.includes(k)).forEach(k => clean[k] = c.rules[k]); s.rules = Object.assign({}, s.rules, clean);  }
    if (c.set) { const v = c.set, num = (x, a, b) => { x = Math.round(+x); return isNaN(x) ? null : Math.max(a, Math.min(b, x)); };
      if (v.pass != null && num(v.pass, 30, 100) != null) s.pass = num(v.pass, 30, 100); if (v.npd != null && num(v.npd, 1, 99) != null) s.newPerDay = num(v.npd, 1, 99); if (v.goal != null && num(v.goal, 1, 9999) != null) s.goal = num(v.goal, 1, 9999);
      if (v.neg != null) { s.opt = s.opt || {}; s.opt.neg = !!+v.neg; } if (v.spr != null) s.showPron = !!+v.spr; if (v.rate != null && [0.8, 0.9, 1, 1.1].includes(+v.rate)) s.rate = +v.rate;
      if (typeof v.dn === 'string' && v.dn.trim()) s.dogName = v.dn.trim().slice(0, 8); if (v.cur != null && window.CURR && window.CURR[+v.cur]) s.cur = +v.cur;  }
    g.save(); api.onCmd && api.onCmd(c); push();
  }
  // 전체 초기화: 먼저 인터넷 저장소에 자동 백업 → 지우기
  async function resetAllRemote() {
    const snap = JSON.parse(JSON.stringify(S())); delete snap.fam;
    try { const r = await fetch(DB + code() + '/backup.json', { method: 'PUT', body: JSON.stringify({ t: Date.now(), data: snap }) }); if (!r.ok) throw 0; }
    catch (e) { g.toast('⚠ 백업을 못 해서 초기화를 멈췄어요 (인터넷 확인)'); return; }
    const seq = S().cmdSeq; g.resetAll(); S().cmdSeq = seq; S().backupT = Date.now(); g.save();
    await push(); setTimeout(() => location.reload(), 1500);
  }
  async function restoreRemote() {
    try {
      const r = await fetch(DB + code() + '/backup.json'); const b = await r.json(); if (!b || !b.data) return g.toast('되돌릴 백업이 없어요');
      const seq = S().cmdSeq; g.loadState(b.data); S().cmdSeq = seq; S().backupT = 0; g.save();
      g.toast('↩ 초기화 전으로 되돌렸어요'); await push(); setTimeout(() => location.reload(), 1500);
    } catch (e) { g.toast('⚠ 되돌리지 못했어요 (인터넷 확인)'); }
  }
  const tick = () => { if (code()) { pull().then(push); } };
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  setTimeout(tick, 3000);
  const link = () => REMOTE + '#' + code();
  function qrSvg(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (e) { return ''; } }
  // 부모 화면 '📱 리모컨' 탭 내용
  function panel() {
    if (!code()) return `<p style="text-align:left">엄마 핸드폰에서 <b>게임 시간 추가, 지금 끝내기, 시간 설정, 오늘 기록 보기</b>를 할 수 있어요.</p><div class="row"><button class="bk g" id="rmMake" style="font-size:20px">📱 핸드폰 리모컨 연결하기</button></div>`;
    const ago = lastOk ? Math.round((Date.now() - lastOk) / 1000) : null;
    return `<p style="text-align:left">① 엄마 핸드폰 카메라로 아래 QR을 찍거나, 주소를 핸드폰으로 보내서 열어요.<br>② 열린 페이지를 <b>홈 화면에 추가</b>해 두면 앱처럼 쓸 수 있어요.</p>
      <div style="width:220px;max-width:70%;margin:6px auto;background:#fff;border:3px solid #111">${qrSvg(link())}</div>
      <input type="text" readonly value="${g.esc(link())}" style="width:100%;font:400 13px monospace;padding:8px;border:3px solid #111" id="rmLink">
      <div class="row"><button class="bk y" id="rmCopy">주소 복사</button><button class="bk" id="rmNow">지금 동기화</button></div>
      <p class="note">${ago == null ? '연결 확인 중…' : ago < 60 ? `✅ 연결됨 (${ago}초 전)` : `⚠ ${Math.round(ago / 60)}분 동안 연결 안 됨 · 인터넷을 확인해 주세요`} · 태블릿에서 앱이 열려 있으면 20초 안에 적용돼요.</p>
      <div class="row"><button class="bk r" id="rmNew" style="font-size:15px">새 코드 만들기 (예전 핸드폰 연결 끊기)</button></div>`;
  }
  function bind(rerender) {
    const $ = s => document.querySelector(s);
    if ($('#rmMake')) $('#rmMake').onclick = () => { makeCode(); rerender(); };
    if ($('#rmCopy')) $('#rmCopy').onclick = () => { const i = $('#rmLink'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } g.toast('주소를 복사했어요'); };
    if ($('#rmNow')) $('#rmNow').onclick = () => { tick(); setTimeout(rerender, 1500); };
    if ($('#rmNew')) $('#rmNew').onclick = () => { makeCode(); g.toast('새 코드를 만들었어요. 핸드폰에서 새 QR로 다시 열어 주세요'); rerender(); };
  }
  const api = { push, pull, panel, bind, link, code };
  g.sync = api;
})();
