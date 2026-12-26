/* 도장깨자 영어 원서 듣고 따라 하기 (2026-12-26) — index.html에서만, guide.js 다음에 읽음
   월·수 읽는 날(입) · 화·목 쓰는 날(손) · 금 확인하는 날. 어느 날인지는 core.js enInfo가 실제 기록으로 정함
   ★ 교재 글·뜻·음원은 이 공개 저장소에 절대 넣지 않음 — 태블릿에서 고른 소리 파일 하나(.dat)를 그 기기(IndexedDB 'dojang_en')에만 저장
   파일 모양: 'GIOEN1\0\0' + 글 길이(4바이트) + JSON{ s:[{ t:제목, o:시작, n:길이, x:[[문장, 시작초, 끝초, [[덩어리, 뜻]…]]…] }] } + mp3 85개 */
const EN_N = 85;
/* 편마다 연습할 동사 (교재 동사 쪽에 나온 것 위주) */
const EN_VB = ('go eat swim make cut|sleep dance sing talk play|eat move pay cry smile|see jump walk text use|say eat talk sleep go|cut make sing shout play|see drink crawl read run|cry buy drive think clean|drink eat think swim clean|buy climb take dance move|smile study sit pick throw|bring close study sell write|sit write sing jump crawl|bring show buy draw run|smile play eat brush wear|clean save go use run|talk run take see sing').split('|').flatMap(x => x.split(' '));
const VB3 = { go: 'went gone', eat: 'ate eaten', swim: 'swam swum', make: 'made made', cut: 'cut cut', sleep: 'slept slept', dance: 'danced danced', sing: 'sang sung', talk: 'talked talked', play: 'played played', move: 'moved moved', pay: 'paid paid', cry: 'cried cried', smile: 'smiled smiled', see: 'saw seen', jump: 'jumped jumped', walk: 'walked walked', text: 'texted texted', use: 'used used', say: 'said said', shout: 'shouted shouted', drink: 'drank drunk', crawl: 'crawled crawled', read: 'read read', run: 'ran run', buy: 'bought bought', drive: 'drove driven', think: 'thought thought', clean: 'cleaned cleaned', climb: 'climbed climbed', take: 'took taken', study: 'studied studied', sit: 'sat sat', pick: 'picked picked', throw: 'threw thrown', bring: 'brought brought', close: 'closed closed', sell: 'sold sold', write: 'wrote written', show: 'showed shown', draw: 'drew drawn', brush: 'brushed brushed', wear: 'wore worn', save: 'saved saved' };
const vbIng = v => (/^(cut|swim|run|sit)$/.test(v) ? v + v.slice(-1) : v.replace(/e$/, m => v === 'see' ? m : '')) + 'ing';
const vb17 = v => { const [p, q] = VB3[v].split(' '), g = vbIng(v); return [`I ${v}.`, `I am ${g}.`, `I ${p}.`, `I was ${g}.`, `I have ${q}.`, `I had ${q}.`, `I will ${v}.`, `I am going to ${v}.`, `I would ${v}.`, `I may ${v}.`, `I might ${v}.`, `I can ${v}.`, `I could ${v}.`, `I must ${v}.`, `I have to ${v}.`, `I don't have to ${v}.`, `I should ${v}.`]; };

/* ---------- 소리 파일 (이 기기에만) ---------- */
let enPack = null, enReady = false, enBuf = {}, enAC = null;
const enDB = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('dojang_en', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => no(q.error);
  q.onsuccess = () => { const db = q.result, t = db.transaction('f', mode), r = f(t.objectStore('f')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
async function enParse(b) {
  const h = await b.slice(0, 12).arrayBuffer(); if (new TextDecoder().decode(h.slice(0, 6)) !== 'GIOEN1') throw Error('다른 파일');
  const n = new DataView(h).getUint32(8, true), s = JSON.parse(await b.slice(12, 12 + n).text()).s, L = s[s.length - 1];
  if (s.length !== EN_N || b.size !== 12 + n + L.o + L.n) throw Error('덜 받은 파일');
  return { b, s, at: 12 + n };
}
async function enLoad() { try { const b = await enDB('readonly', o => o.get('pack')); if (b) enPack = await enParse(b); } catch (e) { enPack = null; } enReady = true; }
async function enImport(f) { const p = await enParse(f), copy = new Blob([await f.arrayBuffer()]); await enDB('readwrite', o => o.put(copy, 'pack')); const back = await enDB('readonly', o => o.get('pack')); enPack = await enParse(back); enBuf = {};
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  Sync.set('cfg/enpk', { at: Date.now(), n: p.s.length, d: /Android|iPad|iPhone/.test(navigator.userAgent) ? '태블릿·폰' : '컴퓨터' }); }
async function enAudio(k) { if (enBuf[k]) return enBuf[k]; const s = enPack.s[k], a = await enPack.b.slice(enPack.at + s.o, enPack.at + s.o + s.n).arrayBuffer(); Object.keys(enBuf).length > 3 && (enBuf = {}); return enBuf[k] = await enAC.decodeAudioData(a); }

/* ---------- 재생 ---------- */
let enP = {}, enSrc = null, enRun = 0, enLock = null;
const enWait = ms => new Promise(f => setTimeout(f, ms));
function enHush() { enRun++; if (enSrc) { const x = enSrc; enSrc = null; x.onended = null; try { x.stop(); } catch (e) {} } if (enLock) { try { enLock.release(); } catch (e) {} enLock = null; } enP = {}; }
async function enSnd(q) { enAC = enAC || new (window.AudioContext || window.webkitAudioContext)(); if (enAC.state !== 'running') await enAC.resume(); const me = enRun, b = await enAudio(q.k); if (me !== enRun) return;
  return new Promise(f => { enSrc = enAC.createBufferSource(); enSrc.buffer = b; enSrc.connect(enAC.destination); enSrc.onended = f; enSrc.start(0, q.x[1], q.x[2] - q.x[1]); }); }
const enSet = ks => ks.flatMap(k => enPack && enPack.s[k] ? enPack.s[k].x.map((x, j) => ({ k, j, x })) : []);
const enKs = s => (s.prev ? [GE.n - 2] : GE.mode === 'chk' ? GE.list.map(n => n - 1) : [GE.n - 1]).filter(k => k >= 0);
const enWk = () => { const L = enSet(enKs({})), w = (GV.wk || []).filter(i => L[i]); return w.length ? w : L.map((q, i) => [q.x[2] - q.x[1], i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(a => a[1]).sort((a, b) => a - b); };
const enList = s => { const L = enSet(enKs(s)); return s.pl && s.pl.three ? enWk().map(i => L[i]) : L; };
let GE = { mode: 'read', n: 1, list: [1] };
async function enStart(s, o, done, from) {
  enHush(); const me = enRun, L = enList(s), n = s.pl.n, f = from || { r: 1, k: 0 }, by = s.pl.echo || s.pl.tog;   /* by: 한 문장씩 되풀이 */
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (me === enRun) enLock = w; else w.release(); }, () => {}); } catch (e) {}
  const say = (k, r, t) => { enP = { on: 1, k, r, t }; enPv(s, o); };
  try {
    if (by) for (let k = f.k; k < L.length; k++) for (let r = k === f.k ? f.r : 1; r <= n; r++) { const q = L[k], d = (q.x[2] - q.x[1]) * 1000;
      if (s.pl.tog && r > 1) { say(k, r, '같이 시작할 준비!'); await enWait(900); if (me !== enRun) return; say(k, r, '지금 같이! 끝도 같이!'); await enSnd(q); if (me !== enRun) return; await enWait(700); if (me !== enRun) return; continue; }
      say(k, r, '들어 봐'); await enSnd(q); if (me !== enRun) return; if (s.pl.tog) { await enWait(300); if (me !== enRun) return; continue; }
      say(k, r, '지금 따라 말해!'); await enWait(d * 1.5 + 800); if (me !== enRun) return; }
    else for (let r = f.r; r <= n; r++) for (let k = r === f.r ? f.k : 0; k < L.length; k++) { say(k, r, s.pl.hide || '소리를 따라가'); await enSnd(L[k]); if (me !== enRun) return; }
    enHush(); GV[s.id] = 1; done();
  } catch (e) { if (me === enRun) { enHush(); enP = { t: '소리를 열지 못했어. 한 번 더 눌러 줘.' }; enPv(s, o); } }
}
function enPv(s, o) { const p = o.querySelector('#enpl'); if (!p) return; p.innerHTML = enPlayer(s); const now = p.querySelector('.now'); if (now && enP.on) now.scrollIntoView({ block: 'nearest' }); }
const enHead = (L, i) => L.length > 1 && (!i || L[i].k !== L[i - 1].k) && L[0].k !== L[L.length - 1].k ? `<small class="ent">${esc(enName(L[i].k + 1).no)} ${esc(enPack.s[L[i].k].t)}</small>` : '';
function enPlayer(s) {
  if (!enPack || !enList(s).length) return enNone(s);
  const L = enList(s), n = s.pl.n, d = GV[s.id], tot = L.length * n, by = s.pl.echo || s.pl.tog, P = enP, at = P.on || P.sv ? (by ? (P.on ? P.k : P.sv.k) * n + (P.on ? P.r : P.sv.r) - 1 : ((P.on ? P.r : P.sv.r) - 1) * L.length + (P.on ? P.k : P.sv.k)) : d ? tot : 0;
  return `${s.pl.hide ? `<div class="endk">${d && !P.on ? '잘 들었어!' : esc(s.pl.hide)}</div>` : ''}<p class="ens">${P.on ? esc(P.t) + (n > 1 ? ` <small>${by ? '이 문장' : '전체'} ${P.r} / ${n}번</small>` : '') : P.t ? esc(P.t) : d ? '끝까지 했어!' : '준비되면 눌러 줘'}</p><div class="enb"><i style="width:${at / tot * 100}%"></i></div>
    <button class="btn enp" data-pl="${P.on ? 'stop' : 'go'}">${P.on ? '잠깐 멈추기' : P.sv ? '이어서 하기' : d ? '한 번 더 하기' : '소리 틀기'}</button>${s.pl.hide ? '' : `<div class="enl" lang="en">${L.map((q, i) => `${enHead(L, i)}<div class="${P.on && i === P.k ? 'now' : ''}">${esc(q.x[0])}</div>`).join('')}</div>`}`;
}
/* 소리 파일이 없을 때: 막히지 않게 교재 소리로 하고 넘어감 */
const enPick = t => `<label class="btn gph">${t}<input type="file" data-enf="1"></label><p class="gerr" data-enm role="status"></p>`;
const enNone = s => `<div class="gcard"><b>${enReady ? '이 태블릿에 아직 이 이야기 소리가 없어' : '소리를 준비하고 있어…'}</b><p>엄마한테 "영어 소리 파일 넣어 주세요" 하고 말해 줘. 오늘은 교재 소리를 틀어서 똑같이 하면 돼.</p>${enPick('소리 파일 고르기 (엄마랑)')}</div>${s && s.pl ? `<button class="btn ${GV[s.id] ? 'gw' : ''} enp" data-enok="${s.id}">${GV[s.id] ? '했어!' : '교재 소리로 다 했어'}</button>` : ''}`;

/* ---------- 단계 안에 들어가는 조각 ---------- */
function enPart(s) {
  let h = '';
  if (s.wk) { const L = enSet(enKs({})); if (L.length) h += `<p><b>같이 끝나지 않았던 문장을 세 개까지 눌러 봐.</b> 다 맞았으면 안 눌러도 돼. 제일 긴 문장으로 골라 줄게.</p><div class="enw" lang="en">${L.map((q, i) => `<button data-wk="${i}" class="${(GV.wk || []).includes(i) ? 'on' : ''}" aria-pressed="${(GV.wk || []).includes(i)}">${esc(q.x[0])}</button>`).join('')}</div>`; }
  if (s.mean || s.text || s.prev) { const L = enSet(enKs(s)), hid = s.text && GV.wm === '듣고' && GE.mode === 'wrt';
    h += L.length ? `<div class="enm">${L.map((q, i) => `<button data-en1="${i}" aria-label="${hid ? `${i + 1}번 문장` : esc(q.x[0])} 듣기">${hid ? `<b>${i + 1}번 문장 듣기</b>` : s.mean ? q.x[3].map(c => `<span><b lang="en">${esc(c[0])}</b><small>${esc(c[1])}</small></span>`).join('') : `<b lang="en">${esc(q.x[0])}</b>`}</button>`).join('')}</div><p class="gsub">문장을 누르면 소리가 나와.</p>` : `<div class="gcard"><p>교재를 펴고 해 봐. 소리 파일이 있으면 여기에 글이 나와.</p></div>`; }
  if (s.vb) { const v = enVb(), t = VB3[v].split(' '); h += `<div class="envb"><div><small>매일</small>${v}</div><div><small>어제</small>${t[0]}</div><div><small>have 뒤에</small>${t[1]}</div></div><div class="qa"><details><summary>막히면 17시제표 보기</summary><ol class="en17" lang="en">${vb17(v).map(x => `<li>${x}</li>`).join('')}</ol></details></div>`; }
  if (s.k === 'play') h += `<div id="enpl">${enPlayer(s)}</div>`;
  if (s.k === 'checks') h += s.c.map((x, i) => `<button class="gck ${(GV[s.id] || [])[i] ? 'on' : ''}" data-ck="${i}" aria-pressed="${!!(GV[s.id] || [])[i]}">${esc(x)}</button>`).join('') + (s.num ? `<label class="enq">${esc(typeof s.num === 'function' ? s.num() : s.num)}<input class="gin" inputmode="numeric" data-bf="1" placeholder="없으면 0" value="${esc(GV.bf ?? '')}"></label>` : '');
  return h;
}
const enVb = () => EN_VB[((GE.mode === 'chk' ? GE.list[GE.list.length - 1] : GE.n) - 1) % EN_N];
function enBind(o, s, redraw) {
  const q = (sel, f) => o.querySelectorAll(sel).forEach(b => b.onclick = () => f(b));
  const p = o.querySelector('#enpl');
  if (p) p.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pl === 'go') enStart(s, o, redraw, enP.sv);
    if (b.dataset.pl === 'stop') { const sv = { r: enP.r, k: enP.k }; enHush(); enP = { sv, t: '잠깐 멈췄어' }; enPv(s, o); }
    if (b.dataset.enok) { GV[s.id] = 1; redraw(); } };
  q('[data-en1]', async b => { const L = enSet(enKs(s)); enHush(); const me = enRun; o.querySelectorAll('[data-en1]').forEach(x => x.classList.toggle('now', x === b)); try { await enSnd(L[Number(b.dataset.en1)]); } catch (e) {} if (me === enRun) b.classList.remove('now'); });
  q('[data-wk]', b => { const i = Number(b.dataset.wk), w = GV.wk || []; if (!w.includes(i) && w.length >= 3) { toast('세 개까지만! 하나를 빼고 골라 줘'); return; } GV.wk = w.includes(i) ? w.filter(x => x !== i) : w.concat(i).sort((a, c) => a - c); delete GV[s.id]; enHush(); redraw(); });
  q('[data-ck]', b => { const a = GV[s.id] = GV[s.id] || s.c.map(() => 0); a[Number(b.dataset.ck)] = a[Number(b.dataset.ck)] ? 0 : 1; redraw(); });
  o.querySelectorAll('[data-bf]').forEach(i => i.oninput = () => { GV.bf = i.value.replace(/\D/g, ''); const n = o.querySelector('[data-nx]'); if (n) n.classList.toggle('on', gsOk(GT, 'en', s)); });
  enFile(o, redraw);
}
function enFile(o, after) { o.querySelectorAll('[data-enf]').forEach(i => i.onchange = async () => { const f = i.files && i.files[0], m = i.closest('label').nextElementSibling; if (!f) return; m.textContent = '넣는 중이야. 잠깐만 기다려 줘… ⏳';
  try { await enImport(f); toast('영어 소리 85편을 다 넣었어! 🎧'); after(); }
  catch (e) { m.textContent = e.message === '다른 파일' ? '이 파일이 아니야. 이름이 gio_english_A01-A17.dat 인 파일을 골라 줘.' : e.message === '덜 받은 파일' ? '파일이 끝까지 안 받아졌어. 다시 내려받아서 골라 줘.' : '넣지 못했어. 태블릿 남은 공간을 보고 다시 골라 줘.'; } i.value = ''; }); }

/* 쓰는 법: 보고 → 가리고 → 듣고. 고친 문장(+작은 점)이 두 개 이하인 날이 세 번 이어지면 다음, 여섯 개 이상이면 한 단계 아래로. 엄마가 리모컨에서 바꾸면 그날부터 그 단계 (core.js enWm) */
const enS = {
  e1: [
    { h: '지난 이야기 다시 읽기', p: '지난번에 읽은 이야기를 처음부터 끝까지 소리 내어 한 번 읽어 봐.', prev: 1, q: [['읽다가 막혔어', '그 문장을 한 번 눌러서 듣고 이어서 읽어.']], k: 'go', m: 2 },
    { h: '책은 덮고, 눈 감고 듣기', r: '아직 글자를 보지 마. 소리만 듣는 거야!', p: '두 번 들려줄게. 어디가 크게 들리는지, 어디가 이어지는지 들어 봐.', k: 'play', id: 'p1', pl: { n: 2, hide: '눈 감고 소리만!' }, q: [['무슨 말인지 하나도 모르겠어', '지금은 뜻 말고 소리만 듣는 시간이야. 뜻은 조금 있다가 볼 거야.']], m: 2 },
    { h: '이제 글자를 보면서 듣기', p: '색이 바뀌는 문장을 눈으로 따라가. 입은 쉬어도 돼.', k: 'play', id: 'p2', pl: { n: 2 }, m: 2 },
    { h: '덩어리마다 뜻 보기', r: '앞에서부터 차례대로! 뒤로 돌아가지 않기.', p: '덩어리를 손가락으로 짚으면서 영어를 읽고, 뜻을 말해 봐.', mean: 1, k: 'go', q: [['모르는 단어가 있어', '바로 밑에 뜻이 있어. 두 번 말해 보고 넘어가.'], ['순서가 우리말이랑 달라', '영어는 원래 그 순서야. 들리는 순서대로 알아들으면 돼.']], m: 6 },
    { h: '들린 소리 그대로 따라 하기', r: '단어로 끊지 말고, 한 덩어리로 노래처럼!', p: '한 문장이 나오면 바로 따라 말해. 문장마다 세 번씩 저절로 나와.', k: 'play', id: 'p3', pl: { n: 3, echo: 1 }, q: [['너무 빨라', '크게 들리는 곳만 먼저 따라 해. 두 번째, 세 번째에 더 채우면 돼.'], ['발음이 이상해', '발음은 하다 보면 좋아져. 이어지는 느낌만 똑같이!'], ['말할 시간이 모자라', '멈추기를 눌렀다가 다시 시작하면 그 문장부터 나와.']], m: 5 },
    { h: '음원이랑 같이 읽기', p: '같이 출발해서 같이 도착해 보자. 네 목소리도 들리게!', k: 'play', id: 'p4', pl: { n: 2 }, q: [['자꾸 늦어져', '놓친 문장은 버리고, 다음 문장부터 같이 가.']], m: 2 },
    { h: '음원 끄고 혼자 읽기', p: '아까 들은 소리를 떠올리면서 끝까지 한 번 읽어 봐.', text: 1, k: 'go', q: [['중간에 멈췄어', '그 문장을 눌러서 한 번 듣고 이어서 읽어.']], m: 2 },
    { h: '17시제로 말하기', r: '오늘은 입으로만! 공책에는 안 써.', p: () => `오늘 연습할 동사는 ${enVb()}야. 17시제로 하나씩 소리 내어 말해 봐.`, vb: 1, k: 'go', q: [['문장이 너무 짧아', '뒤에 어디서, 언제를 붙이면 더 좋아.']], m: 9 }],
  e2: [
    { h: '읽은 이야기 듣고 읽기', p: '한 번 듣고, 그다음 소리 내어 한 번 읽어.', k: 'play', id: 'q1', pl: { n: 1 }, m: 4 },
    { h: () => `${GV.wm} 한 편 쓰기`, r: '틀려도 지우지 말고, 바로 아래 줄에 파란 펜으로 다시 쓰기. 그래서 한 줄 쓰고 한 줄 비워.', p: () => ({ 가리고: '한 문장을 소리 내어 읽고, 가리고, 써. 다 쓰면 열어서 맞춰 봐.', 듣고: '책은 덮고, 한 문장을 듣고 써. 두 번까지 들어도 돼. 다 쓰면 책을 열어 맞춰 봐.' }[GV.wm] || '한 문장을 소리 내어 읽고, 보고 써. 다 쓴 문장은 한 번 더 읽어.'), text: 1,
      nb: [{ t: '공책은 이렇게! (예시)', l: ['The cat runs to the _dor_.', '+The cat runs to the door.', 'The cat sits down.', '-(비우기)'] }], k: 'checks', id: 'c2', c: ['한 편을 다 썼어 (못 썼으면 어디까지 썼는지 표시했어)'], num: () => GV.wm === '보고' ? '파란 펜으로 고친 문장은 몇 개야?' : '파란 펜으로 고친 문장이랑 작은 점을 찍은 문장은 모두 몇 개야?',
      q: () => GV.wm !== '보고' ? [['기억이 안 나', '다시 봐도 돼. 대신 그 문장 앞에 작은 점을 찍어 둬.'], ['문장이 너무 길어', '반으로 나눠서 써. 앞쪽 먼저, 그다음 뒤쪽.'], ['철자를 모르겠어', '소리 나는 대로 쓰고 계속 가. 맞춰 볼 때 파란 펜으로 고치면 돼.'], ['시간이 다 됐는데 못 끝냈어', '거기까지만! 마지막 문장 옆에 줄을 그어 둬.']] : [['글자를 틀렸어', '지우지 말고 아래 줄에 파란 펜으로 그 문장을 다시 써.'], ['글자만 베끼게 돼', '쓰기 전에 꼭 한 번 소리 내어 읽어. 입이 먼저, 손은 나중!'], ['시간이 다 됐는데 못 끝냈어', '거기까지만! 마지막 문장 옆에 줄을 그어 둬.']], m: 18 },
    { h: '17시제 세 문장 쓰기', p: () => `읽는 날 말해 본 ${enVb()}로 세 시제를 골라 문장을 만들고 공책에 써.`, vb: 1, k: 'text', id: 'vb', ph: '제일 어려웠던 문장 하나 적기', q: [['어떤 시제를 고르지?', '말할 때 막혔던 것부터 골라.'], ['문장이 짧아', '뒤에 어디서, 언제를 붙이면 길어져.']], m: 13 },
    { h: '네 가지만 확인!', p: '공책을 보면서 하나씩 눌러 줘.', k: 'checks', id: 'c3', c: ['첫 글자는 대문자', '누가 했는지 있음', '동사가 시제에 맞음', '끝에 마침표'], m: 3 },
    { h: '공책 사진 찍기', p: '오늘 쓴 쪽을 찍으면 끝!', k: 'photo', id: 'ep2', m: 2 }],
  e3: [
    { h: '이번 주 이야기 따라 하기', r: '글자를 읽지 말고, 들린 소리를 흉내 내기.', p: () => `${GE.list.length > 1 ? '이번 주에 읽은 두 편이' : '읽은 이야기가'} 한 문장씩 두 번 나와.`, k: 'play', id: 'r1', pl: { n: 2, echo: 1 }, q: [['말할 시간이 모자라', '멈추기를 눌렀다가 다시 시작하면 그 문장부터 나와.']], m: 6 },
    { h: '음원이랑 같이 읽기', p: '같이 출발해서 같이 도착!', k: 'play', id: 'r2', pl: { n: 2 }, m: 4 },
    { h: '책 덮고 그림자처럼', r: '책은 덮고, 소리 바로 뒤에서 따라가기.', p: '놓쳐도 멈추지 마. 들리는 것부터 다시 따라가면 돼.', k: 'play', id: 'r3', pl: { n: 2, hide: '책 덮고 바로 뒤따라 말하기!' }, q: [['거의 다 놓쳤어', '문장 끝말만 따라 해 봐. 두 번째에 더 많이 붙을 거야.']], m: 4 },
    { h: '음원이랑 같이 끝내기', r: '뚝뚝 끊지 말고 이어서! 시작도 같이, 끝도 같이.', p: '한 문장을 먼저 듣고, 두 번째에는 음원이랑 같이 말해. 네가 더 늦게 끝난 문장은 기억해 둬.', k: 'play', id: 'r4', pl: { n: 2, tog: 1 }, q: [['내가 자꾸 늦게 끝나', '단어 사이를 쉬지 말고 한 숨에 이어 봐. 다음에서 한 번 더 연습할 거야.']], m: 3 },
    { h: '오늘 더 친해질 세 문장', wk: 1, p: '고른 문장을 듣고 따라 하기 세 번!', k: 'play', id: 'r5', pl: { n: 3, echo: 1, three: 1 }, m: 3 },
    { h: '파란 펜 문장 다시 쓰기', r: '이번 주 공책에서 파란 펜이 있는 곳만 찾기.', p: '그 문장을 새 줄에 한 번 더 써. 이번에 맞으면 ○!', nb: [{ t: '금요일 공책은 이렇게! (예시)', l: ['The cat runs to the _dor_.', '+The cat runs to the door.', 'The cat runs to the door. ○', '-(비우기)'] }], k: 'go', q: [['파란 펜이 하나도 없어', '멋지다! 제일 마음에 드는 문장 세 개를 안 보고 써 봐.'], ['파란 펜이 너무 많아', '다섯 문장까지만!']], m: 10 },
    { h: '17시제 세 문장 쓰고 사진', p: () => `이번 주에 막혔던 시제로 세 문장을 쓰고(동사는 ${enVb()}), 공책 사진 찰칵!`, vb: 1, k: 'photo', id: 'ep', m: 10 }]
};
const enSteps = T => { GE = Object.assign({ list: [] }, enInfo(Sync.state, T) || { mode: 'read', n: 1, list: [1] }); const a = enS[{ read: 'e1', wrt: 'e2', chk: 'e3' }[GE.mode]]; return GE.mode === 'read' && GE.n === 1 ? a.slice(1) : a; };
const enTitle = T => { enSteps(T); return GE.mode === 'chk' ? GE.list.map(n => enName(n).no).join(', ') : `${enName(GE.n).no} ${enName(GE.n).title}`; };
const enEnd = () => GE.mode === 'read' ? '오늘은 귀랑 입으로 만났어. 다음 영어 시간에는 손으로 써 보자!' : GE.mode === 'wrt' ? (GV.noph ? '공책을 엄마한테 바로 보여주자!' : '입으로 말한 걸 손으로도 썼어. 멋지다!') : '이번 주 이야기랑 진짜 친해졌어!';

/* ---------- '공부 방법 → 영어 소리' : 파일 넣기(한 번만)·들어 보기 ---------- */
let enLi = 0;
const enSetup = () => !enReady ? '<h2>영어 소리</h2><p>확인하고 있어…</p>' : !enPack ? `<h2>영어 소리 넣기 (엄마랑 한 번만)</h2><ol><li>엄마가 준 <b>gio_english_A01-A17.dat</b> 파일을 이 태블릿에 내려받아.</li><li>아래 단추를 눌러 그 파일을 골라. (보통 '내 파일 → 다운로드'에 있어)</li><li>"다 넣었어"가 나오면 끝! 소리를 한 번 들어 봐.</li></ol>${enPick('소리 파일 고르기')}<div class="grule">이 태블릿 안에만 저장돼. 인터넷에는 올라가지 않아.</div>`
  : `<h2>영어 소리가 들어 있어!</h2><p>이야기 ${enPack.s.length}편을 다 들을 수 있어. 글을 누르면 소리가 나와.</p><label class="enq">이야기 고르기<select class="gin" data-ensel>${enPack.s.map((x, k) => `<option value="${k}" ${k === enLi ? 'selected' : ''}>${esc(enName(k + 1).no)} ${esc(x.t)}</option>`).join('')}</select></label><div class="enm">${enPack.s[enLi].x.map((x, i) => `<button data-en2="${i}"><b lang="en">${esc(x[0])}</b></button>`).join('')}</div><div class="qa"><details><summary>소리가 안 나오거나 파일을 바꿀 때 (엄마)</summary><p>파일을 한 번 더 고르면 새것으로 바뀌어요. 지오가 한 기록은 그대로예요.</p>${enPick('파일 다시 고르기')}</details></div>`;
function enSetupBind(o) { enFile(o, render); const s = o.querySelector('[data-ensel]'); if (s) s.onchange = () => { enLi = Number(s.value); enHush(); render(); };
  o.querySelectorAll('[data-en2]').forEach(b => b.onclick = async () => { enHush(); const me = enRun; o.querySelectorAll('[data-en2]').forEach(x => x.classList.toggle('now', x === b)); try { await enSnd({ k: enLi, x: enPack.s[enLi].x[Number(b.dataset.en2)] }); } catch (e) { toast('소리를 열지 못했어. 한 번 더 눌러 줘'); } if (me === enRun) b.classList.remove('now'); }); }
const enCard = T => enReady && !enPack && T >= '2027-01-02' && T <= VAC_END ? `<div class="gcard"><b>영어 소리를 넣을 때가 됐어</b><p>엄마랑 같이 한 번만 하면 돼.</p><button class="btn" data-ens="1">소리 넣으러 가기</button></div>` : '';

document.addEventListener('visibilitychange', () => { if (document.hidden && enP.on) { const o = document.querySelector('.gsov.stp1'), b = o && o.querySelector('[data-pl="stop"]'); if (b) b.click(); else enHush(); } });
document.head.insertAdjacentHTML('beforeend', `<style>
.endk{background:#262A36;color:#fff;border-radius:18px;min-height:120px;display:grid;place-items:center;font:400 26px Jua,sans-serif;text-align:center;padding:16px;margin:0 0 12px}.gsc .ens{font:400 24px/1.35 Jua,sans-serif;text-align:center;margin:8px 0}.ens small{font-size:16px;color:var(--soft)}
.enb{height:10px;border-radius:9px;background:#E9E6DE;overflow:hidden;margin:0 0 12px}.enb i{display:block;height:100%;background:#3B6D11}.btn.enp{width:100%;min-height:58px;font-size:21px}
.enl{margin-top:14px}.enl>div{font-size:21px;line-height:1.45;padding:7px 14px;border-radius:12px;scroll-margin:90px}.enl .now{background:#FFF0CF;color:#5A3A00}.ent{display:block;font:400 16px Jua,sans-serif;color:var(--soft);margin:12px 0 2px 14px}
.enm{display:grid;gap:8px;margin:0 0 8px}.enm button{display:flex;flex-wrap:wrap;gap:6px 14px;text-align:left;border:1px solid var(--line);border-radius:14px;background:#fff;padding:10px 16px;min-height:52px;align-items:center}.enm b,.enl{font-family:"Gowun Dodum",sans-serif}.enm button b{font:700 20px/1.4 "Gowun Dodum",sans-serif;display:block}.enm small{display:block;font-size:16px;color:#0C447C}.enm .now{background:#FFF0CF;border-color:#E0A03F}
.enw{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.enw button{border:1px solid var(--line);border-radius:14px;background:#fff;min-height:46px;padding:6px 14px;font-size:17px;text-align:left}.enw .on{background:#FDE9EE;border-color:var(--red);color:#7A1F3A}
.envb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px}.envb div{background:#EAF3DE;color:#27500A;border-radius:14px;text-align:center;font:700 23px "Gowun Dodum",sans-serif;padding:10px 4px}.envb small{display:block;font:400 15px "Gowun Dodum",sans-serif}.gsc .en17{columns:2;padding:0 16px 10px 44px}.enq{display:block;font-size:18px;margin:12px 0 0}.enq .gin{margin-top:6px}
@media (max-width:560px){.gsc .en17{columns:1}.enl>div{font-size:19px}}
</style>`);
enLoad().then(() => { if (typeof render === 'function' && (page === 0 || page === 6)) render(); });
