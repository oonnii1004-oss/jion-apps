import { setting } from './store.js';
import { on, emit } from './util.js';
// btn: 켜진 반복·섞기 버튼 색. one: 한 곡 반복 색 (기본 주황, 가을은 테마 색이 붉어서 청록)
export const THEMES = {
  spring: { name: '코튼캔디', season: '봄', a: '#FF4FA3', b: '#8B5CF6', bg: '#FFF0F7', point: '#FF4FA3', btn: '#DB2777' },
  summer: { name: '민트 소다', season: '여름', a: '#2DD4BF', b: '#38BDF8', bg: '#ECFEFF', point: '#FACC15', btn: '#0B857B' },
  autumn: { name: '선셋 팝', season: '가을', a: '#FF6B6B', b: '#FFA94D', bg: '#FFF7ED', point: '#FF6B6B', btn: '#BE2A3E', one: '#0E7490' },
  winter: { name: '눈꽃', season: '겨울', a: '#60A5FA', b: '#C084FC', bg: '#F0F6FF', point: '#C084FC', btn: '#2F6FDB' },
};
export const seasonOf = m => m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
export const chosen = () => { const v = setting('theme', 'auto'); return THEMES[v] ? v : 'auto'; };
export const current = () => { const c = chosen(); return c === 'auto' ? seasonOf(new Date().getMonth() + 1) : c; };
let shown = '';
export function applyTheme() {
  const k = current(), t = THEMES[k]; if (shown === k) return; shown = k;
  const s = document.documentElement.style;
  s.setProperty('--a', t.a); s.setProperty('--b', t.b); s.setProperty('--bg', t.bg); s.setProperty('--point', t.point); s.setProperty('--btn', t.btn); s.setProperty('--one', t.one || '#E06A00');
  document.querySelector('meta[name=theme-color]').content = t.bg; emit('themed');
}
on('data', p => p === 'settings' && applyTheme());

// 헤드폰 낀 강아지
export const DOG = `<svg viewBox="0 0 200 200" aria-hidden="true">
<path d="M38 104C34 48 66 22 100 22s66 26 62 82" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
<path d="M58 66c-20-6-34 12-31 44 2 21 16 30 27 20z" fill="#D9964F"/><path d="M142 66c20-6 34 12 31 44-2 21-16 30-27 20z" fill="#D9964F"/>
<path d="M100 44c39 0 56 27 56 63 0 38-24 62-56 62s-56-24-56-62c0-36 17-63 56-63z" fill="#FFE3B8"/>
<path d="M100 44c-9 0-17 1.500-24 4.500 2 26 10 40 24 46 14-6 22-20 24-46-7-3-15-4.500-24-4.500z" fill="#fff"/>
<ellipse cx="100" cy="132" rx="30" ry="25" fill="#fff"/>
<ellipse cx="74" cy="104" rx="8.500" ry="10.500" fill="#4A3328"/><ellipse cx="126" cy="104" rx="8.500" ry="10.500" fill="#4A3328"/>
<circle cx="77" cy="100" r="3.200" fill="#fff"/><circle cx="129" cy="100" r="3.200" fill="#fff"/>
<ellipse cx="60" cy="126" rx="9" ry="6" fill="#FFA6B8" opacity=".85"/><ellipse cx="140" cy="126" rx="9" ry="6" fill="#FFA6B8" opacity=".85"/>
<path d="M89 119c0-6 22-6 22 0 0 5-6 10-11 10s-11-5-11-10z" fill="#4A3328"/>
<path d="M100 129v5M100 134c-3 8-15 9-19 2M100 134c3 8 15 9 19 2" fill="none" stroke="#4A3328" stroke-width="4" stroke-linecap="round"/>
<path d="M92 142c1 14 15 14 16 0-5 2-11 2-16 0z" fill="#FF7E93"/>
<rect x="22" y="88" width="27" height="46" rx="13" fill="#fff"/><rect x="151" y="88" width="27" height="46" rx="13" fill="#fff"/>
<rect x="29" y="96" width="13" height="30" rx="6.500" class="pad" fill="#FFD24D"/><rect x="158" y="96" width="13" height="30" rx="6.500" class="pad" fill="#FFD24D"/>
</svg>`;
// 신청 아이콘: 헤드폰 강아지가 편지를 물고 있다. 바탕·편지 색은 테마 색(--a, --b)을 따른다
export const REQ = DOG.replace('<svg viewBox="0 0 200 200" aria-hidden="true">', '<svg viewBox="0 0 200 200" aria-hidden="true" class="req-ic"><rect width="200" height="200" rx="46" class="bg"/>')
  .replace('</svg>', '<g transform="rotate(-8 100 152)"><rect x="52" y="122" width="96" height="62" rx="9" class="lt"/><path d="M56 127l44 30 44-30" class="fl"/><path d="M100 178c-9-6-15-10-15-16a7.500 7.500 0 0 1 15-3 7.500 7.500 0 0 1 15 3c0 6-6 10-15 16z" class="hr"/></g></svg>');
// 잠금화면에 보여 줄 기본 표지 (테마마다 한 번만 그린다)
const art = {};
export function defaultArt() {
  const k = current(), t = THEMES[k]; if (art[k]) return art[k];
  return art[k] = new Promise(ok => {
    const img = new Image(), c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    img.onload = () => { const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, t.a); gr.addColorStop(1, t.b); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.drawImage(img, 76, 76, 360, 360); ok(c.toDataURL('image/png')); };
    img.onerror = () => ok('icons/icon-512.png');
    img.src = 'data:image/svg+xml,' + encodeURIComponent(DOG.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" '));
  });
}
