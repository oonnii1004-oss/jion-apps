// ③ 엄마 모드: 노래를 들으며 줄마다 톡 눌러 가사 타이밍 맞추기
import * as pl from './player.js';
import { P } from './player.js';
import { sheet } from './ui.js';
import { stripLrc, parseLrc } from './tags.js';
import { h, on, fmt, toast } from './util.js';

const stamp = s => { const cs = Math.round(Math.max(0, s) * 100); return `[${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}]`; };
export const toLrc = (lines, times) => lines.map((s, k) => stamp(times[k]) + s).join('\n');

// lines 를 times 에 맞춰 놓는다. onSave(LRC 글) 로 저장한다.
export function tapSheet(id, text, onSave) {
  const lines = stripLrc(text).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!lines.length) return toast('먼저 가사를 넣어 주세요');
  if (P.id !== id) { pl.playList(P.list || 'all', id); if (P.id !== id) return; }
  const times = []; let off = null, mode = 'tap';
  pl.seek(0); if (!pl.playing()) pl.toggle();

  const prog = h('div', { class: 'hint', style: 'text-align:center' }), clock = h('b'), was = h('p', { class: 'tap-was' }), nxt = h('p', { class: 'tap-next' });
  const big = h('button', { class: 'big tap', onclick: () => tap() });
  const backLine = h('button', { class: 'pill', onclick: () => undo() }, '↩ 한 줄 뒤로');
  const back3 = h('button', { class: 'pill', onclick: () => pl.seek(Math.max(0, pl.time().cur - 3)) }, '⏪ 3초 뒤로');
  const pause = h('button', { class: 'pill', onclick: () => pl.toggle() }, '⏯ 멈춤/재생');
  const list = h('div', { class: 'tap-list' }), body = h('div', { class: 'tapbox' });

  function tap() {
    if (times.length >= lines.length) return;
    const t = Math.max(pl.time().cur - .1, times.length ? times[times.length - 1] + .2 : 0); times.push(Math.round(t * 100) / 100);
    if (navigator.vibrate) navigator.vibrate(15);
    draw();
  }
  function undo() {
    if (!times.length) return; times.pop();
    pl.seek(Math.max(0, (times.length ? times[times.length - 1] : 0) - 1)); if (!pl.playing()) pl.toggle(); draw();
  }
  function draw() {
    const i = times.length, done = i >= lines.length;
    if (done && mode === 'tap') { mode = 'check'; pl.seek(0); if (!pl.playing()) pl.toggle(); }
    if (!done) mode = 'tap';
    prog.replaceChildren(done ? '다 맞췄어요! 처음부터 들으며 확인해 보세요' : `${i + 1} / ${lines.length} 줄 · 이 줄을 부르기 시작할 때 톡!`);
    if (mode === 'tap') {
      was.textContent = i ? '✓ ' + lines[i - 1] : ''; big.textContent = lines[i]; nxt.textContent = lines[i + 1] ? '다음: ' + lines[i + 1] : '마지막 줄이에요';
      body.replaceChildren(was, big, nxt, h('div', { class: 'two', style: 'margin:10px 0 0' }, backLine, back3, pause));
    } else {
      const rows = parseLrc(toLrc(lines, times));
      list.replaceChildren(...rows.map(([t, s], k) => h('p', { onclick: () => pl.seek(Math.max(0, t - .05)) }, h('small', {}, fmt(t) + ' '), s)));
      body.replaceChildren(list, h('div', { class: 'two', style: 'margin:10px 0 0' }, backLine, h('button', { class: 'pill', onclick: () => { pl.seek(0); if (!pl.playing()) pl.toggle(); } }, '▶ 처음부터 미리 듣기'), pause),
        h('button', { class: 'big', style: 'margin-top:10px', onclick: () => { off && off(); onSave(toLrc(lines, times)); } }, '이 타이밍으로 저장'));
    }
  }
  const tick = () => {
    if (!body.isConnected) { off && off(); off = null; return; }
    clock.textContent = fmt(pl.time().cur);
    if (mode === 'check') { const c = pl.time().cur; let k = -1; while (k + 1 < times.length && times[k + 1] <= c + .15) k++; [...list.children].forEach((p, j) => p.className = j === k ? 'on' : ''); }
  };
  off = on('time', tick);
  sheet('👆 톡톡 타이밍 맞추기', h('p', { class: 'hint' }, '노래가 나오면, 각 줄을 부르기 시작할 때 큰 버튼을 톡 눌러 주세요. 틀리면 "한 줄 뒤로"를 누르면 돼요.'),
    h('div', { style: 'text-align:center;font-size:22px;margin:4px 0' }, '⏱ ', clock), prog, body);
  draw();
}
