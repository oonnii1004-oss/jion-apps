// 노래 올리기: 읽기 → 같은 곡 확인 → 음량 재기 → 필요하면 줄이기 → 올리기
import * as st from './store.js';
import * as cloud from './cloud.js';
import { sync } from './sync.js';
import { saved } from './player.js';
import { readTags, fingerprint, isMp4 } from './tags.js';
import { scan } from './mp3gain.js';
import { loadCover } from './coverfind.js';
import { hear, whoIs, doubt, findAll, mark, newCover } from './fill.js';
import { checkKey } from './recheck.js';
import { emit } from './util.js';

export const U = { jobs: [], busy: false, isNew: true };
const KBPS = 160, BIG = 200, SR = 44100;   // 200kbps 를 넘는 파일만 160kbps 로 줄인다
export const T = { '.sv': 'timestamp' };   // 고친 시각은 서버 시계로

function analyze(chs, kbps, onp) {
  return new Promise((ok, no) => {
    const w = new Worker(new URL('./audio-worker.js', import.meta.url));
    w.onmessage = ({ data }) => { if (data.progress != null) return onp(data.progress); w.terminate(); data.ok ? ok(data) : no(new Error(data.error)); };
    w.onerror = e => { w.terminate(); no(new Error(e.message || '분석 실패')); };
    w.postMessage({ chs, sr: SR, kbps }, chs.map(c => c.buffer));
  });
}
async function decode(buf) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = await new AC(2, 1, SR).decodeAudioData(buf);
  return { dur: a.duration, chs: Array.from({ length: Math.min(2, a.numberOfChannels) }, (_, i) => a.getChannelData(i).slice()) };
}
export async function shrinkCover(blob) {  // 표지는 600px 정사각형으로 줄인다
  const u = URL.createObjectURL(blob);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림을 열 수 없어요')); i.src = u; });
    const n = Math.min(im.naturalWidth, im.naturalHeight), z = Math.min(600, n), c = document.createElement('canvas'); c.width = c.height = z;
    c.getContext('2d').drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, z, z);
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85)); return new Uint8Array(await b.arrayBuffer());
  } finally { URL.revokeObjectURL(u); }
}
export async function putCover(id, data, v) {
  await cloud.upload(`covers/${id}.jpg`, data, 'image/jpeg'); await st.put('covers', id, { v, data: data.buffer }); emit('cover', id);
}
const norm = s => (s || '').toLowerCase().replace(/[\s()[\]·.,'"!?~-]/g, '');

async function one(j) { const ears = []; try { return await one0(j, ears); } finally { ears.forEach(e => e.close()); } }
async function one0(j, ears) {
  const say = t => { j.text = t; emit('upload'); };
  say('읽는 중…');
  if (j.file.size > 150e6) throw new Error('파일이 너무 커요');
  const raw = new Uint8Array(await j.file.arrayBuffer()), m4 = isMp4(raw), info = m4 ? null : scan(raw);
  if (!m4 && !info) throw new Error('mp3나 m4a 노래 파일이 아니에요');
  const fp = await fingerprint(raw), id = 's' + fp.slice(0, 20), t = readTags(raw, j.file.name); j.title = t.title; j.id = id;
  say('같은 곡이 있는지 보는 중…');
  const there = await cloud.rtdb('songs/' + id), here = st.db.songs[id];   // 아직 못 올린 기록이 기기에 있으면 그것도 본다
  const old = here && (!there || st.outbox['songs/' + id]) ? here : there;
  if (old && !old.purged) { j.state = 'dup'; return say(old.deleted ? '휴지통에 있는 곡이에요. 휴지통에서 되살려 주세요' : '이미 있는 곡이에요'); }

  say('소리 크기 재는 중…');
  let out = raw, lufs = null, peak = null, dur = info ? info.sec : 0;
  const shrink = m4 || info.kbps > BIG;
  let pcm = null; try { pcm = await decode(raw.slice().buffer); } catch { if (m4) throw new Error('이 파일은 열 수 없어요 (잠긴 파일일 수 있어요)'); }
  if (pcm) { dur = pcm.dur; if (dur < 1) throw new Error('노래가 너무 짧아요'); }
  // 노래 듣기는 뒤에서(일꾼) 한다. 소리는 빌려줬다가 돌려받는다 (못 돌려받으면 다시 읽는다)
  let ear = null; if (pcm) { say('노래를 듣는 중…'); try { ear = await hear(pcm.chs, SR); ears.push(ear); pcm.chs = ear.chs; } catch (e) { console.warn('소리 비교 없이 찾기', e.message); pcm = await decode(raw.slice().buffer); } }
  // 가사: 파일 속 타이밍 가사 → 인터넷 타이밍 가사(이름 → 공식 영어 이름) → 통가사를 목소리 구간에 대충 맞추기. 표지: 파일 속 → 인터넷
  let lyr = t.lyr ? { ...t.lyr, src: 'file' } : null, lyrOld = null, lyrNew = null, nameOld = null; const notes = [];
  // 이름: 파일 이름·파일 속 이름을 그대로 믿지 않고 노래 소리로 알아낸다
  const weak = t.fromName || !(t.artist || '').trim(); let who = null; if (ear) { say('무슨 노래인지 들어 보는 중…'); who = await whoIs({ title: t.title, artist: t.artist || '', dur }, ear).catch(e => { console.warn(e); return null; }); }
  if (who && who.name) { const n = who.name; if (n.title !== t.title || n.artist !== (t.artist || '')) { nameOld = { title: t.title || '', artist: t.artist || '' }; t.title = n.title; t.artist = n.artist; j.title = t.title; notes.push('노래 소리로 진짜 이름을 알아냈어요'); } }
  const q = { title: t.title, artist: t.artist || '', dur }, need = { lyrics: !lyr || lyr.type !== 'timed', cover: !t.cover };
  let r0 = { trouble: false, cover: null }; if (need.lyrics || need.cover) { say(need.lyrics ? '가사와 표지 찾는 중…' : '표지 찾는 중…'); r0 = await findAll(q, ear, { ...need, who }).catch(e => { console.warn(e); return { trouble: true, cover: null }; }); }
  if (r0.other) notes.push(`다른 가수(${r0.other})의 같은 제목 가사만 있어서 넣지 않았어요`);   // 올릴 때는 물어볼 사람이 없으니 넣지 않는다
  if (r0.lyr && (r0.lyr.type === 'timed' || !lyr)) {
    lyr = r0.lyr; lyrNew = mark(r0); notes.push('가사를 인터넷에서 찾았어요. 맞는지 확인해 주세요'); if (r0.fit && r0.fit.sure) notes.push('가사 타이밍을 노랫소리에 맞췄어요');
  }
  const nameAsk = doubt(who || {}, r0, q, weak); if (nameAsk && nameAsk.t) notes.push('비슷한 노래를 찾았어요. 엄마 모드에서 들어 보고 골라 주세요');   // 애매하면 바꾸지 않고 표시만 한다
  const twin = st.songs().find(s => s.id !== id && norm(s.title) === norm(t.title) && norm(s.artist) === norm(t.artist));
  if (lyr && lyr.type === 'plain' && ear) {
    say('가사를 노래에 맞추는 중…');
    try { const tx = await ear.place(lyr.text); if (tx) { lyrOld = lyr; lyr = { type: 'timed', text: tx, src: 'auto' }; lyrNew = mark(r0, true); notes.push('가사를 대충 맞췄어요. 엄마 모드에서 톡톡 맞출 수 있어요'); } } catch (e) { console.warn(e); }
  }
  if (pcm) {
    const r = await analyze(pcm.chs, shrink ? KBPS : 0, p => say(`알맞은 크기로 줄이는 중… ${Math.round(p * 100)}%`)); pcm = null;
    lufs = r.lufs; peak = r.peak; if (r.mp3 && (m4 || r.mp3.length < raw.length)) out = r.mp3;
  }
  if (out.length > 50e6) throw new Error('파일이 너무 커요');
  say('올리는 중…');
  await cloud.upload(`audio/${id}.mp3`, out, 'audio/mpeg');
  let cover = 0, csize = 0;
  let coverNew = null;
  if (t.cover) try { const c = await shrinkCover(new Blob([t.cover.data], { type: t.cover.type })); await putCover(id, c, 1); cover = 1; csize = c.length; } catch (e) { console.warn(e); }
  if (!cover) try {                        // 파일에 표지가 없으면 인터넷에서 찾아 넣고, 엄마가 확인하도록 표시
    const f = r0.cover;
    if (f) { const c = await shrinkCover(await loadCover(f.url)); await putCover(id, c, 1); cover = 1; csize = c.length; coverNew = newCover(f); if (!coverNew) notes.push('표지도 찾았어요'); else { notes.push('표지를 인터넷에서 찾았어요. 맞는지 확인해 주세요'); } }
  } catch (e) { console.warn(e); r0.trouble = true; }
  await st.put('audio', id, out.slice().buffer); saved.add(id);
  const now = st.now();
  await st.write('songs/' + id, { title: t.title || '제목 없는 노래', artist: t.artist || '', file: `audio/${id}.mp3`, size: out.length, csize, cover, dur: Math.round(dur * 10) / 10, lufs: lufs == null ? null : Math.round(lufs * 100) / 100, peak: peak == null ? null : Math.round(peak * 1000) / 1000, fp, lyr, lyrOld, lyrNew, nameAsk, nameOld, coverNew, chk: who && who.sure && who.name && r0.cover && r0.cover.heard ? checkKey({ title: t.title || '제목 없는 노래', artist: t.artist, cover }) : null, auto: { n: r0.trouble || (who && who.trouble) ? 0 : 1, at: now }, added: now, isNew: U.isNew, newAt: now, deleted: null, purged: null, gone: null, u: T });
  j.state = 'ok'; say((twin ? '올렸어요 · 제목이 같은 곡이 또 있어요. 확인해 주세요' : '올렸어요 ✓') + (t.tidied && !nameOld ? ' · 이름 앞 번호나 끝의 (Official Audio) 같은 말을 뗐어요' : '') + (t.fromName && !(who && who.name) ? ' · 파일 이름에서 가수·제목을 나눴어요' : '') + notes.map(n => ' · ' + n).join(''));
}
export async function addFiles(files) {
  U.jobs = [...U.jobs.filter(j => j.state === 'wait' || j.state === 'run'), ...[...files].map(f => ({ file: f, title: f.name, text: '기다리는 중', state: 'wait' }))]; emit('upload');
  if (U.busy) return; U.busy = true; emit('upload');
  let lock; try { lock = await navigator.wakeLock.request('screen'); } catch {}
  try {
    for (let j; (j = U.jobs.find(x => x.state === 'wait'));) {
      j.state = 'run';
      try { await one(j); } catch (e) { j.state = 'bad'; j.text = '⚠ ' + (e.message || '올리지 못했어요'); console.warn(e); }
      j.file = null; emit('upload');
    }
  } finally { U.busy = false; lock && lock.release().catch(() => {}); emit('upload'); sync(); }
}
