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
    case 'gate': g.fillStyle = '#A9793F'; g.fillRect(1, 2, 2, 13); g.fillRect(13, 2, 2, 13); g.fillStyle = '#8A6234'; g.fillRect(3, 4, 10, 2); g.fillRect(3, 10, 10, 2); g.fillRect(7, 4, 2, 8); break;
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
    case 'wool_r': noise(['#D9302A', '#C42520', '#E5453D']); break;
    case 'wool_o': noise(['#F28A1E', '#E07A10', '#FF9F3A']); break;
    case 'wool_y': noise(['#F2D230', '#E8C41A', '#FFE14D']); break;
    case 'wool_g': noise(['#5A9A3A', '#4A8A2A', '#6CB04A']); break;
    case 'wool_b': noise(['#2E7BB0', '#2468A0', '#3F8FD0']); break;
    case 'wool_p': noise(['#FF8FC0', '#F57AB0', '#FFA6CF']); break;
    case 'wool_v': noise(['#8E55D0', '#7C44C0', '#A06BE0']); break;
    case 'wool_c': noise(['#7FCBF2', '#6CBCE8', '#95D8FA']); break;
    case 'wool_l': noise(['#9FDB3A', '#8ECC2A', '#B2E85A']); break;
    case 'wool_n': noise(['#8A5A2E', '#7A4C24', '#9A6A3A']); break;
    case 'wool_e': noise(['#9A9A9A', '#8A8A8A', '#AEAEAE']); break;
    case 'bread': g.fillStyle = '#B8742A'; g.fillRect(2, 6, 12, 7); g.fillRect(3, 5, 10, 1); g.fillStyle = '#E0A060'; g.fillRect(4, 7, 2, 1); g.fillRect(8, 7, 2, 1); g.fillRect(11, 8, 1, 1); break;
    case 'heart': g.fillStyle = '#FF4D6D'; g.fillRect(2, 4, 5, 5); g.fillRect(9, 4, 5, 5); g.fillRect(3, 8, 10, 3); g.fillRect(5, 11, 6, 2); g.fillRect(7, 13, 2, 1); break;
    case 'chest': noise(['#A9793F', '#9A6634']); g.fillStyle = '#5E3B1A'; g.fillRect(0, 6, 16, 1); g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillStyle = '#9A9A9A'; g.fillRect(7, 5, 2, 4); break;
    case 'apple': g.fillStyle = '#6E4420'; g.fillRect(7, 1, 2, 3); g.fillStyle = '#4FA334'; g.fillRect(9, 1, 3, 2); g.fillStyle = '#D9302A'; g.fillRect(3, 4, 10, 10); g.fillRect(4, 13, 8, 2); g.fillRect(2, 6, 12, 6); g.fillStyle = '#FF7A6E'; g.fillRect(5, 6, 2, 2); break;
    case 'carrot': g.fillStyle = '#4FA334'; g.fillRect(9, 1, 2, 4); g.fillRect(11, 2, 3, 2); g.fillStyle = '#F28A1E'; for (let i = 0; i < 9; i++) g.fillRect(9 - i, 5 + i, Math.max(1, 4 - Math.floor(i / 3)), 2); break;
    case 'potato': g.fillStyle = '#C9A15E'; g.fillRect(3, 5, 10, 8); g.fillRect(4, 4, 8, 10); g.fillStyle = '#8A6A34'; g.fillRect(6, 7, 1, 1); g.fillRect(10, 9, 1, 1); g.fillRect(7, 11, 1, 1); break;
    case 'baked_potato': g.fillStyle = '#E0A04A'; g.fillRect(3, 5, 10, 8); g.fillRect(4, 4, 8, 10); g.fillStyle = '#FFE08A'; g.fillRect(5, 6, 6, 3); g.fillStyle = '#8A5A24'; g.fillRect(4, 12, 8, 1); break;
    case 'fried_egg': g.fillStyle = '#B8B0A0'; g.fillRect(1, 3, 14, 11); g.fillRect(3, 2, 10, 13); g.fillStyle = '#FFFFFF'; g.fillRect(2, 4, 12, 9); g.fillRect(4, 3, 8, 11); g.fillStyle = '#FFC21A'; g.fillRect(6, 6, 4, 4); break;
    case 'cookie': g.fillStyle = '#C9873E'; g.fillRect(3, 3, 10, 10); g.fillRect(2, 5, 12, 6); g.fillStyle = '#4A2A10'; [[5, 5], [9, 6], [6, 9], [10, 10]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'cake': g.fillStyle = '#FFFFFF'; g.fillRect(1, 6, 14, 3); g.fillStyle = '#E8C48A'; g.fillRect(1, 9, 14, 5); g.fillStyle = '#E5533D'; [[3, 5], [8, 5], [12, 5]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); g.fillStyle = '#FF9AC0'; g.fillRect(1, 8, 14, 1); break;
    case 'gift': g.fillStyle = '#E5533D'; g.fillRect(1, 5, 14, 10); g.fillStyle = '#FFE14D'; g.fillRect(7, 5, 2, 10); g.fillRect(1, 9, 14, 2); g.fillRect(4, 2, 3, 3); g.fillRect(9, 2, 3, 3); break;
    case 'beetroot': g.fillStyle = '#3F8A2A'; g.fillRect(6, 0, 2, 4); g.fillRect(9, 1, 2, 3); g.fillStyle = '#9A1E3A'; g.fillRect(4, 4, 8, 8); g.fillRect(5, 12, 6, 2); g.fillRect(7, 14, 2, 2); g.fillStyle = '#C23A58'; g.fillRect(5, 5, 3, 3); break;
    case 'beet_seeds': g.fillStyle = '#7A4A2A'; [[4, 6], [8, 4], [10, 9], [5, 10], [12, 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); g.fillStyle = '#9A1E3A'; [[6, 8], [9, 7]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'pumpkin': g.fillStyle = '#E07A10'; g.fillRect(1, 4, 14, 11); g.fillStyle = '#C25F08'; [4, 8, 11].forEach(x => g.fillRect(x, 4, 1, 11)); g.fillStyle = '#4FA334'; g.fillRect(7, 1, 2, 3); break;
    case 'pumpkin_seeds': g.fillStyle = '#F2E2B0'; [[4, 6], [8, 4], [10, 9], [5, 10], [12, 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 3)); break;
    case 'melon': g.fillStyle = '#3F9A2A'; g.fillRect(1, 11, 14, 3); g.fillStyle = '#F4F0D0'; g.fillRect(2, 10, 12, 1); g.fillStyle = '#E5333D'; g.fillRect(3, 6, 10, 4); g.fillRect(5, 3, 6, 3); g.fillStyle = '#111'; [[5, 7], [8, 5], [10, 8]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); break;
    case 'melon_seeds': g.fillStyle = '#2B2118'; [[4, 6], [8, 4], [10, 9], [5, 10], [12, 6]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'raincoat': g.fillStyle = '#F2C21B'; g.fillRect(4, 2, 8, 3); g.fillRect(3, 5, 10, 10); g.fillStyle = '#D9A800'; g.fillRect(7, 5, 2, 10); g.fillStyle = '#F6D2B0'; g.fillRect(6, 3, 4, 2); break;
    case 'dogcoat': g.fillStyle = '#F2C21B'; g.fillRect(2, 6, 12, 6); g.fillStyle = '#D9A800'; g.fillRect(2, 11, 12, 1); g.fillStyle = '#E0A85A'; g.fillRect(12, 4, 3, 4); g.fillRect(3, 12, 2, 3); g.fillRect(11, 12, 2, 3); break;
    case 'snowball': g.fillStyle = '#E8F0F8'; g.fillRect(4, 4, 8, 8); g.fillRect(3, 5, 10, 6); g.fillRect(5, 3, 6, 10); g.fillStyle = '#FFFFFF'; g.fillRect(5, 5, 3, 3); g.fillStyle = '#B8C8D8'; g.fillRect(9, 10, 3, 2); break;
    case 'stick': g.fillStyle = '#7A5228'; for (let i = 0; i < 11; i++) g.fillRect(3 + i, 13 - i, 2, 2); g.fillStyle = '#5E3E1C'; g.fillRect(9, 5, 2, 3); break;
    case 'shears': g.fillStyle = '#C9C9C9'; for (let i = 0; i < 7; i++) { g.fillRect(8 + i - 3, 2 + i, 2, 2); g.fillRect(8 - i + 1, 2 + i, 2, 2); } g.fillStyle = '#E5533D'; g.fillRect(2, 10, 4, 4); g.fillRect(10, 10, 4, 4); g.fillStyle = '#fff'; g.fillRect(3, 11, 2, 2); g.fillRect(11, 11, 2, 2); break;
    case 'mushroom': g.fillStyle = '#F4F1E8'; g.fillRect(6, 9, 4, 6); g.fillStyle = '#8A5A2B'; g.fillRect(2, 4, 12, 5); g.fillRect(4, 3, 8, 1); g.fillStyle = '#B07A45'; g.fillRect(4, 5, 3, 2); break;
    case 'raspberry': g.fillStyle = '#E5333D'; [[5, 6], [8, 6], [11, 6], [6, 9], [9, 9], [7, 12]].forEach(([x, y]) => g.fillRect(x - 1, y - 1, 3, 3)); g.fillStyle = '#3F8F2E'; g.fillRect(6, 2, 4, 3); break;
    case 'mush_soup': case 'berry_jam': { g.fillStyle = '#8A5A2B'; g.fillRect(2, 8, 12, 4); g.fillRect(4, 12, 8, 2); g.fillStyle = kind === 'mush_soup' ? '#C8A26A' : '#C2185B'; g.fillRect(3, 6, 10, 3); g.fillStyle = kind === 'mush_soup' ? '#6B4020' : '#FF6B9A'; g.fillRect(5, 6, 2, 1); g.fillRect(9, 7, 2, 1); break; }
    case 'leash': g.fillStyle = '#2E7BFF'; g.fillRect(2, 2, 3, 12); g.fillRect(2, 2, 10, 3); g.fillRect(9, 2, 3, 7); g.fillStyle = '#E5333D'; g.fillRect(8, 9, 5, 5); g.fillStyle = '#FFD21F'; g.fillRect(10, 11, 1, 1); break;
    case 'bugnet': g.fillStyle = '#8A5A2B'; g.fillRect(7, 8, 2, 8); g.fillStyle = '#EEE'; g.fillRect(3, 1, 10, 8); g.fillStyle = '#BBB'; for (let i = 3; i < 13; i += 2) g.fillRect(i, 1, 1, 8); for (let j = 2; j < 9; j += 2) g.fillRect(3, j, 10, 1); g.fillStyle = '#555'; g.fillRect(3, 1, 10, 1); g.fillRect(3, 1, 1, 8); g.fillRect(12, 1, 1, 8); break;
    case 'bfbox': g.fillStyle = '#C98A4B'; g.fillRect(2, 6, 12, 9); g.fillStyle = '#E8B57A'; g.fillRect(1, 4, 14, 3); g.fillStyle = '#FF8FD8'; g.fillRect(5, 9, 3, 3); g.fillStyle = '#5CE1E6'; g.fillRect(8, 9, 3, 3); g.fillStyle = '#222'; g.fillRect(7, 8, 1, 5); break;
    case 'sponge': g.fillStyle = '#F2D23C'; g.fillRect(2, 4, 12, 9); g.fillStyle = '#FFE873'; g.fillRect(2, 4, 12, 2); g.fillStyle = '#C9A21E'; [[4, 7], [8, 6], [11, 9], [5, 10], [9, 11]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'bucket': g.fillStyle = '#9A9A9A'; g.fillRect(3, 5, 10, 9); g.fillStyle = '#C9C9C9'; g.fillRect(4, 6, 8, 2); g.fillStyle = '#555'; g.fillRect(2, 4, 12, 1); g.fillRect(4, 1, 1, 3); g.fillRect(11, 1, 1, 3); g.fillRect(4, 1, 8, 1); break;
    case 'water_bucket': g.fillStyle = '#9A9A9A'; g.fillRect(3, 5, 10, 9); g.fillStyle = '#3F7FE0'; g.fillRect(4, 5, 8, 3); g.fillStyle = '#555'; g.fillRect(2, 4, 12, 1); g.fillRect(4, 1, 1, 3); g.fillRect(11, 1, 1, 3); g.fillRect(4, 1, 8, 1); break;
    case 'pumpkin_pie': g.fillStyle = '#C9873E'; g.fillRect(1, 7, 14, 7); g.fillStyle = '#E07A10'; g.fillRect(2, 6, 12, 3); g.fillStyle = '#FFF4D0'; g.fillRect(6, 6, 4, 1); break;
    case 'apple_pie': g.fillStyle = '#C9873E'; g.fillRect(1, 7, 14, 7); g.fillStyle = '#E0A060'; g.fillRect(2, 6, 12, 3); g.fillStyle = '#D9302A'; [[4, 7], [9, 6], [12, 8]].forEach(([x, y]) => g.fillRect(x, y, 2, 2)); break;
    case 'pancake': g.fillStyle = '#E8C48A'; g.fillRect(2, 10, 12, 2); g.fillRect(2, 7, 12, 2); g.fillRect(2, 4, 12, 2); g.fillStyle = '#B8742A'; g.fillRect(2, 9, 12, 1); g.fillRect(2, 6, 12, 1); g.fillStyle = '#FFE14D'; g.fillRect(6, 2, 4, 2); break;
    case 'omelet': g.fillStyle = '#FFD84A'; g.fillRect(2, 6, 12, 7); g.fillRect(4, 5, 8, 9); g.fillStyle = '#E5333D'; g.fillRect(6, 8, 4, 2); break;
    case 'melon_juice': g.fillStyle = '#E8F4FF'; g.fillRect(4, 3, 8, 12); g.fillStyle = '#FF6F7A'; g.fillRect(5, 6, 6, 8); g.fillStyle = '#3F9A2A'; g.fillRect(10, 1, 2, 5); break;
    case 'beet_soup': case 'carrot_soup': case 'potato_soup': case 'pumpkin_soup': case 'salad': {
      const soup = { beet_soup: '#9A1E3A', carrot_soup: '#F28A1E', potato_soup: '#F2E2B0', pumpkin_soup: '#E07A10', salad: '#4FA334' }[kind];
      g.fillStyle = '#8A5A2B'; g.fillRect(2, 8, 12, 4); g.fillRect(4, 12, 8, 2); g.fillStyle = soup; g.fillRect(3, 6, 10, 3);
      if (kind === 'salad') { g.fillStyle = '#E5333D'; g.fillRect(5, 5, 2, 2); g.fillStyle = '#F28A1E'; g.fillRect(9, 5, 2, 2); }
      break; }
    case 'chair': g.fillStyle = '#A9793F'; g.fillRect(4, 1, 2, 14); g.fillRect(4, 8, 9, 2); g.fillRect(11, 8, 2, 7); g.fillRect(4, 2, 2, 7); g.fillStyle = '#8A6234'; g.fillRect(6, 3, 1, 5); break;
    case 'dtable': g.fillStyle = '#A9793F'; g.fillRect(1, 5, 14, 3); g.fillStyle = '#8A6234'; g.fillRect(2, 8, 2, 7); g.fillRect(12, 8, 2, 7); break;
    case 'bookshelf': g.fillStyle = '#8A6234'; g.fillRect(1, 1, 14, 14); g.fillStyle = '#5A3A1A'; g.fillRect(2, 2, 12, 5); g.fillRect(2, 9, 12, 5); ['#E5533D', '#2E7BB0', '#F2C230', '#3F9A3A', '#9A3FB0', '#E07A10'].forEach((c, i) => { g.fillStyle = c; g.fillRect(2 + i * 2, 3, 2, 4); g.fillRect(3 + i * 2 - (i % 2), 10, 1, 4); }); break;
    case 'flowerpot': g.fillStyle = '#B0503A'; g.fillRect(4, 9, 8, 6); g.fillRect(3, 8, 10, 2); g.fillStyle = '#3F9A3A'; g.fillRect(7, 3, 2, 6); g.fillStyle = '#FF6FA0'; g.fillRect(5, 1, 6, 4); g.fillStyle = '#FFE14D'; g.fillRect(7, 2, 2, 2); break;
    case 'painting': g.fillStyle = '#8A6234'; g.fillRect(1, 2, 14, 12); g.fillStyle = '#87CEEB'; g.fillRect(2, 3, 12, 10); g.fillStyle = '#6CB04A'; g.fillRect(2, 9, 12, 4); g.fillStyle = '#FFE14D'; g.fillRect(10, 4, 3, 3); break;
    case 'lamp': g.fillStyle = '#FFE14D'; g.fillRect(4, 2, 8, 6); g.fillStyle = '#F2C230'; g.fillRect(3, 7, 10, 1); g.fillStyle = '#6A4518'; g.fillRect(7, 8, 2, 6); g.fillRect(5, 14, 6, 1); break;
    case 'rug': g.fillStyle = '#E5533D'; g.fillRect(1, 5, 14, 7); g.fillStyle = '#FFE14D'; g.fillRect(2, 6, 12, 1); g.fillRect(2, 10, 12, 1); g.fillStyle = '#F4F4F4'; [1, 4, 7, 10, 13].forEach(x => g.fillRect(x, 12, 1, 2)); break;
    case 'dogbed': g.fillStyle = '#2E7BB0'; g.fillRect(1, 8, 14, 6); g.fillRect(1, 6, 2, 3); g.fillRect(13, 6, 2, 3); g.fillStyle = '#FF9AC0'; g.fillRect(3, 9, 10, 3); g.fillStyle = '#C9873E'; g.fillRect(6, 4, 4, 2); g.fillRect(5, 2, 2, 2); g.fillRect(9, 2, 2, 2); break;
    case 'potion_jump': case 'potion_speed': case 'potion_glow': case 'potion_grow': { const pc = { potion_jump: '#6CD46A', potion_speed: '#4FA3F7', potion_glow: '#C77DFF', potion_grow: '#FFD93D' }[kind]; g.fillStyle = '#8A5A2B'; g.fillRect(6, 1, 4, 2); g.fillStyle = '#DDF3FF'; g.fillRect(6, 3, 4, 3); g.fillRect(3, 6, 10, 9); g.fillStyle = pc; g.fillRect(4, 8, 8, 6); g.fillStyle = '#fff'; g.fillRect(5, 9, 1, 2); break; }
    case 'candy_lollipop': g.fillStyle = '#F4F4F4'; g.fillRect(7, 8, 2, 7); g.fillStyle = '#FF6FA0'; g.fillRect(4, 1, 8, 8); g.fillStyle = '#FFE14D'; g.fillRect(6, 3, 4, 4); g.fillStyle = '#5CE1E6'; g.fillRect(7, 4, 2, 2); break;
    case 'candy_choco': g.fillStyle = '#5A3218'; g.fillRect(3, 3, 10, 11); g.fillStyle = '#7A4A28'; [[4, 4], [8, 4], [4, 8], [8, 8]].forEach(([a, b]) => g.fillRect(a, b, 3, 3)); g.fillStyle = '#E5333D'; g.fillRect(3, 11, 10, 3); break;
    case 'candy_gummy': g.fillStyle = '#6CD46A'; g.fillRect(5, 6, 6, 8); g.fillRect(4, 2, 8, 5); g.fillRect(4, 1, 2, 2); g.fillRect(10, 1, 2, 2); g.fillStyle = '#2E7A2E'; g.fillRect(6, 4, 1, 1); g.fillRect(9, 4, 1, 1); break;
    case 'candy_cotton': g.fillStyle = '#F4F4F4'; g.fillRect(7, 9, 2, 6); g.fillStyle = '#FFB6D9'; g.fillRect(3, 2, 10, 8); g.fillRect(4, 1, 8, 1); g.fillStyle = '#FFD6EC'; g.fillRect(5, 3, 3, 3); break;
    case 'owl_treat': g.fillStyle = '#C9873E'; g.fillRect(3, 5, 10, 7); g.fillStyle = '#E8B26A'; g.fillRect(4, 6, 8, 5); g.fillStyle = '#5A3218'; [[5, 7], [9, 7], [7, 9]].forEach(([a, b]) => g.fillRect(a, b, 2, 1)); break;
    case 'dragon_egg': g.fillStyle = '#7A4FC8'; g.fillRect(5, 2, 6, 2); g.fillRect(4, 4, 8, 9); g.fillRect(5, 13, 6, 2); g.fillStyle = '#C9A0FF'; g.fillRect(5, 5, 2, 2); g.fillRect(9, 8, 2, 2); g.fillRect(6, 11, 2, 1); g.fillStyle = '#FFE14D'; g.fillRect(8, 4, 1, 1); g.fillRect(10, 11, 1, 1); break;
    case 'ladder': g.fillStyle = '#6A4518'; g.fillRect(3, 0, 2, 16); g.fillRect(11, 0, 2, 16); g.fillStyle = '#A9793F'; [2, 6, 10, 14].forEach(y => g.fillRect(5, y, 6, 2)); break;
    case 'bugjar': g.fillStyle = '#8A5A2B'; g.fillRect(4, 1, 8, 2); g.fillStyle = '#CFEFFF'; g.fillRect(3, 3, 10, 12); g.fillStyle = '#7CD65A'; g.fillRect(5, 11, 6, 2); g.fillStyle = '#4C9A2A'; g.fillRect(10, 10, 2, 2); break;
    case 'caterpillar': g.fillStyle = '#7CD65A'; [1, 4, 7, 10].forEach(a => g.fillRect(a, 8, 3, 4)); g.fillStyle = '#4C9A2A'; g.fillRect(12, 6, 4, 5); g.fillStyle = '#111'; g.fillRect(14, 7, 1, 1); break;
    case 'wardrobe': g.fillStyle = '#4A2F14'; g.fillRect(3, 0, 10, 16); g.fillStyle = '#A9793F'; g.fillRect(4, 1, 4, 14); g.fillRect(8, 1, 4, 14); g.fillStyle = '#F2C230'; g.fillRect(7, 7, 1, 2); g.fillRect(8, 7, 1, 2); break;
    case 'wslide': g.fillStyle = '#3FB8F0'; for (let i = 0; i < 12; i++) g.fillRect(1 + i, 2 + i, 4, 3); g.fillStyle = '#9FE0FF'; for (let i = 0; i < 12; i++) g.fillRect(2 + i, 3 + i, 2, 1); g.fillStyle = '#7FD0FF'; g.fillRect(11, 13, 5, 2); break;
    case 'parasol': g.fillStyle = '#E5333D'; g.fillRect(1, 3, 14, 3); g.fillRect(3, 1, 10, 2); g.fillStyle = '#FFF'; g.fillRect(5, 1, 2, 5); g.fillRect(9, 1, 2, 5); g.fillStyle = '#DDD'; g.fillRect(7, 6, 2, 9); g.fillStyle = '#F2D9A0'; g.fillRect(2, 14, 12, 2); break;
    case 'ropeladder': g.fillStyle = '#C9A26B'; g.fillRect(3, 0, 2, 16); g.fillRect(11, 0, 2, 16); g.fillStyle = '#A9793F'; [2, 6, 10, 14].forEach(y => g.fillRect(4, y, 8, 2)); break;
    case 'bridge': g.fillStyle = '#A9793F'; [1, 5, 9, 13].forEach(x => g.fillRect(x, 8, 3, 4)); g.fillStyle = '#C9A26B'; g.fillRect(0, 4, 16, 1); g.fillRect(0, 7, 16, 1); [1, 8, 15].forEach(x => g.fillRect(x, 4, 1, 4)); break;
    case 'zipline': g.fillStyle = '#6A4518'; g.fillRect(2, 4, 2, 12); g.fillStyle = '#3A2A1A'; for (let i = 0; i < 12; i++) g.fillRect(3 + i, 4 + Math.floor(i / 2), 1, 1); g.fillStyle = '#FFD21F'; g.fillRect(11, 8, 3, 3); g.fillStyle = '#E5333D'; g.fillRect(11, 11, 3, 4); break;
    case 'firepole': g.fillStyle = '#E5B81A'; g.fillRect(7, 0, 2, 16); g.fillStyle = '#FFF2A0'; g.fillRect(7, 0, 1, 16); g.fillStyle = '#8A8F96'; g.fillRect(4, 14, 8, 2); break;
    case 'hammock': g.fillStyle = '#6A4518'; g.fillRect(1, 2, 2, 13); g.fillRect(13, 2, 2, 13); g.fillStyle = '#4FA3F7'; for (let i = 0; i < 10; i++) g.fillRect(3 + i, 7 + Math.round(Math.sin(i / 3) * 2), 1, 3); break;
    case 'pulley': g.fillStyle = '#C9A26B'; g.fillRect(7, 0, 2, 8); g.fillStyle = '#6A4518'; g.fillRect(5, 0, 6, 2); g.fillStyle = '#A9793F'; g.fillRect(3, 8, 10, 7); g.fillStyle = '#6A4518'; g.fillRect(3, 8, 10, 1); g.fillRect(5, 10, 1, 5); g.fillRect(10, 10, 1, 5); break;
    case 'scope': g.fillStyle = '#E5B81A'; for (let i = 0; i < 9; i++) g.fillRect(3 + i, 7 - Math.floor(i / 2), 3, 3); g.fillStyle = '#333'; g.fillRect(12, 2, 2, 3); g.fillStyle = '#6A4518'; g.fillRect(7, 9, 2, 6); g.fillRect(4, 14, 8, 2); break;
    case 'birdhouse': g.fillStyle = '#B0503A'; for (let i = 0; i < 5; i++) g.fillRect(3 + i, 5 - i, 10 - i * 2, 1); g.fillStyle = '#A9793F'; g.fillRect(4, 5, 8, 7); g.fillStyle = '#2B2118'; g.fillRect(7, 7, 2, 2); g.fillStyle = '#6A4518'; g.fillRect(7, 12, 2, 4); break;
    case 'lantern': g.fillStyle = '#2B2B2B'; g.fillRect(4, 3, 8, 2); g.fillRect(4, 13, 8, 2); g.fillRect(7, 0, 2, 3); g.fillStyle = '#FFD27A'; g.fillRect(5, 5, 6, 8); g.fillStyle = '#FFF2C0'; g.fillRect(7, 7, 2, 4); break;
    case 'flag': g.fillStyle = '#6A4518'; g.fillRect(3, 1, 2, 15); g.fillStyle = '#E5333D'; g.fillRect(5, 2, 9, 6); g.fillStyle = '#FFD21F'; g.fillRect(8, 4, 2, 2); break;
    case 'rope': g.fillStyle = '#C9A26B'; for (let i = 0; i < 6; i++) { g.fillRect(3 + i, 3 + i, 4, 2); g.fillRect(9 - i, 9 + i, 4, 2); } g.fillStyle = '#A9793F'; g.fillRect(6, 7, 4, 2); break;
    case 'vine': g.fillStyle = '#3F8F2E'; g.fillRect(7, 0, 2, 16); g.fillStyle = '#5DBB48'; [1, 5, 9, 13].forEach((y, i) => g.fillRect(i % 2 ? 9 : 3, y, 4, 3)); break;
    case 'branch': g.fillStyle = '#7A4A22'; for (let i = 0; i < 12; i++) g.fillRect(2 + i, 13 - i, 2, 2); g.fillRect(8, 3, 2, 5); g.fillStyle = '#5DBB48'; g.fillRect(9, 1, 3, 3); g.fillRect(13, 2, 3, 2); break;
    case 'sunbed': g.fillStyle = '#4FA3F7'; g.fillRect(1, 8, 11, 3); g.fillRect(10, 4, 3, 5); g.fillStyle = '#FFF'; g.fillRect(2, 11, 1, 4); g.fillRect(10, 11, 1, 4); g.fillRect(3, 8, 1, 3); g.fillRect(6, 8, 1, 3); break;
    case 'shell': g.fillStyle = '#FFD9C2'; for (let i = 0; i < 7; i++) g.fillRect(8 - i, 3 + i, 1 + i * 2, 1); g.fillRect(2, 10, 12, 3); g.fillStyle = '#F2A98A'; [4, 6, 8, 10].forEach(x_ => g.fillRect(x_, 6, 1, 7)); g.fillStyle = '#E08A6A'; g.fillRect(6, 13, 4, 2); break;
    case 'rod': g.fillStyle = '#8A5A2E'; for (let i = 0; i < 13; i++) g.fillRect(2 + i, 14 - i, 2, 2); g.fillStyle = '#DDD'; g.fillRect(14, 1, 1, 10); g.fillStyle = '#FF3030'; g.fillRect(13, 11, 3, 2); g.fillStyle = '#444'; g.fillRect(4, 11, 3, 3); break;
    case 'fish': g.fillStyle = '#4FA3F7'; g.fillRect(3, 5, 9, 6); g.fillRect(5, 4, 5, 8); g.fillStyle = '#2F7BE8'; g.fillRect(12, 4, 3, 2); g.fillRect(12, 10, 3, 2); g.fillRect(11, 6, 2, 4); g.fillStyle = '#fff'; g.fillRect(5, 6, 2, 2); g.fillStyle = '#111'; g.fillRect(5, 7, 1, 1); break;
    case 'rail': g.fillStyle = '#7A5230'; [1, 5, 9, 13].forEach(y_ => g.fillRect(1, y_, 14, 2)); g.fillStyle = '#9A9A9A'; g.fillRect(3, 0, 2, 16); g.fillRect(11, 0, 2, 16); break;
    case 'prail': g.fillStyle = '#7A5230'; [1, 5, 9, 13].forEach(y_ => g.fillRect(1, y_, 14, 2)); g.fillStyle = '#F2C230'; g.fillRect(3, 0, 2, 16); g.fillRect(11, 0, 2, 16); g.fillStyle = '#FF3030'; g.fillRect(7, 6, 2, 4); break;
    case 'minecart': g.fillStyle = '#777'; g.fillRect(1, 4, 14, 8); g.fillStyle = '#999'; g.fillRect(2, 5, 12, 2); g.fillStyle = '#444'; g.fillRect(3, 12, 3, 3); g.fillRect(10, 12, 3, 3); g.fillStyle = '#5A5A5A'; g.fillRect(1, 4, 14, 1); break;
    case 'cupcake': g.fillStyle = '#FFB3D9'; g.fillRect(3, 3, 10, 5); g.fillRect(4, 2, 8, 1); g.fillStyle = '#E5333D'; g.fillRect(7, 0, 2, 2); g.fillStyle = '#C98A4A'; g.fillRect(4, 8, 8, 7); g.fillStyle = '#A9793F'; [5, 7, 9].forEach(x_ => g.fillRect(x_, 8, 1, 7)); g.fillStyle = '#FFE14D'; g.fillRect(5, 4, 1, 1); g.fillRect(9, 5, 1, 1); break;
    case 'donut': g.fillStyle = '#C98A4A'; g.fillRect(2, 4, 12, 9); g.fillRect(4, 2, 8, 13); g.fillStyle = '#FF8FC0'; g.fillRect(3, 4, 10, 6); g.fillRect(4, 3, 8, 8); g.fillStyle = '#FFF8E7'; g.fillRect(6, 6, 4, 4); g.fillStyle = '#4FA3F7'; g.fillRect(5, 4, 1, 1); g.fillStyle = '#FFE14D'; g.fillRect(10, 5, 1, 1); g.fillRect(6, 10, 1, 1); break;
    case 'icecream': g.fillStyle = '#FFB3D9'; g.fillRect(4, 1, 8, 6); g.fillStyle = '#FFF8E7'; g.fillRect(4, 5, 8, 3); g.fillStyle = '#E0A55A'; for (let i = 0; i < 7; i++) g.fillRect(5 + Math.floor(i / 2), 8 + i, 6 - i, 1); g.fillStyle = '#E5333D'; g.fillRect(7, 0, 2, 2); break;
    case 'pizza': g.fillStyle = '#E0A55A'; g.fillRect(1, 2, 14, 3); g.fillStyle = '#FFD21F'; for (let i = 0; i < 10; i++) g.fillRect(2 + Math.floor(i * .6), 5 + i, 12 - Math.floor(i * 1.2), 1); g.fillStyle = '#E5333D'; g.fillRect(5, 6, 2, 2); g.fillRect(9, 7, 2, 2); g.fillRect(7, 10, 2, 2); break;
    case 'sofa': g.fillStyle = '#FF8FC0'; g.fillRect(1, 7, 14, 5); g.fillRect(1, 4, 2, 8); g.fillRect(13, 4, 2, 8); g.fillStyle = '#E86FA6'; g.fillRect(3, 3, 10, 5); g.fillStyle = '#FFF8E7'; g.fillRect(4, 8, 3, 2); g.fillRect(9, 8, 3, 2); g.fillStyle = '#6A4518'; g.fillRect(2, 12, 2, 2); g.fillRect(12, 12, 2, 2); break;
    case 'tv': g.fillStyle = '#222'; g.fillRect(1, 2, 14, 10); g.fillStyle = '#7FD0FF'; g.fillRect(2, 3, 12, 8); g.fillStyle = '#FFE14D'; g.fillRect(4, 5, 3, 3); g.fillStyle = '#A9793F'; g.fillRect(3, 12, 10, 3); break;
    case 'cushion': g.fillStyle = '#9B5CE0'; g.fillRect(2, 6, 12, 7); g.fillRect(3, 5, 10, 9); g.fillStyle = '#FFF8E7'; g.fillRect(7, 8, 2, 2); break;
    case 'plant': g.fillStyle = '#3F9A3A'; g.fillRect(3, 1, 10, 7); g.fillRect(5, 0, 6, 9); g.fillStyle = '#52B848'; g.fillRect(4, 2, 3, 3); g.fillStyle = '#6A4518'; g.fillRect(7, 8, 2, 2); g.fillStyle = '#B0503A'; g.fillRect(4, 10, 8, 5); break;
    case 'curtain': g.fillStyle = '#F2C230'; g.fillRect(0, 1, 16, 1); g.fillStyle = '#E5533D'; g.fillRect(1, 2, 6, 13); g.fillRect(9, 2, 6, 13); g.fillStyle = '#B83A2A'; [2, 4, 10, 12].forEach(x_ => g.fillRect(x_, 2, 1, 13)); g.fillStyle = '#9FD8FF'; g.fillRect(7, 2, 2, 13); break;
    case 'fridge': g.fillStyle = '#F4F4F4'; g.fillRect(3, 0, 10, 16); g.fillStyle = '#A8A8A8'; g.fillRect(3, 6, 10, 1); g.fillRect(11, 2, 1, 3); g.fillRect(11, 8, 1, 4); g.fillRect(3, 0, 1, 16); g.fillRect(12, 0, 1, 16); break;
    case 'stove': g.fillStyle = '#F4F4F4'; g.fillRect(1, 4, 14, 12); g.fillStyle = '#333'; g.fillRect(2, 3, 5, 2); g.fillRect(9, 3, 5, 2); g.fillRect(3, 9, 10, 5); g.fillStyle = '#FF7A1A'; g.fillRect(3, 2, 3, 1); g.fillRect(10, 2, 3, 1); break;
    case 'sink': g.fillStyle = '#A9793F'; g.fillRect(1, 7, 14, 9); g.fillStyle = '#A8A8A8'; g.fillRect(1, 6, 14, 2); g.fillRect(7, 1, 2, 5); g.fillRect(7, 1, 4, 1); g.fillStyle = '#7FD0FF'; g.fillRect(10, 2, 1, 4); break;
    case 'bathtub': g.fillStyle = '#F4F4F4'; g.fillRect(1, 6, 14, 7); g.fillStyle = '#7FD0FF'; g.fillRect(2, 6, 12, 2); g.fillStyle = '#FFFFFF'; g.fillRect(4, 4, 2, 2); g.fillRect(8, 3, 3, 3); g.fillStyle = '#F2C230'; g.fillRect(2, 13, 2, 2); g.fillRect(12, 13, 2, 2); break;
    case 'basin': g.fillStyle = '#F4F4F4'; g.fillRect(2, 4, 12, 4); g.fillRect(6, 8, 4, 8); g.fillStyle = '#7FD0FF'; g.fillRect(4, 5, 8, 2); g.fillStyle = '#A8A8A8'; g.fillRect(7, 1, 2, 3); break;
    case 'mirror': g.fillStyle = '#F2C230'; g.fillRect(3, 0, 10, 16); g.fillStyle = '#CFEFFF'; g.fillRect(4, 1, 8, 14); g.fillStyle = '#FFFFFF'; g.fillRect(5, 3, 2, 6); break;
    case 'bunkbed': g.fillStyle = '#A9793F'; g.fillRect(1, 0, 2, 16); g.fillRect(13, 0, 2, 16); g.fillStyle = '#4FA3F7'; g.fillRect(3, 4, 10, 3); g.fillStyle = '#FF8FC0'; g.fillRect(3, 11, 10, 3); g.fillStyle = '#FFF8E7'; g.fillRect(3, 3, 3, 2); g.fillRect(3, 10, 3, 2); break;
    case 'toybox': g.fillStyle = '#4FA3F7'; g.fillRect(1, 7, 14, 8); g.fillStyle = '#A9793F'; g.fillRect(1, 6, 14, 2); g.fillStyle = '#C9873E'; g.fillRect(9, 2, 4, 4); g.fillStyle = '#E5333D'; g.fillRect(3, 3, 3, 3); g.fillStyle = '#FFE14D'; g.fillRect(5, 10, 6, 2); break;
    case 'chandelier': g.fillStyle = '#F2C230'; g.fillRect(7, 0, 2, 5); g.fillRect(1, 8, 14, 2); g.fillRect(2, 5, 1, 4); g.fillRect(13, 5, 1, 4); g.fillStyle = '#FFF8E7'; [2, 6, 10, 13].forEach(x_ => g.fillRect(x_, 10, 1, 3)); g.fillStyle = '#FF9F3A'; [2, 6, 10, 13].forEach(x_ => g.fillRect(x_, 13, 1, 2)); break;
    case 'lights': g.fillStyle = '#333'; g.fillRect(0, 3, 16, 1); [['#FF4D6D', 1], ['#FFD21F', 5], ['#3FD06A', 9], ['#4FA3F7', 13]].forEach(([c, x_]) => { g.fillStyle = c; g.fillRect(x_, 5, 2, 4); }); g.fillStyle = '#333'; g.fillRect(0, 10, 16, 1); [['#C77DFF', 3], ['#FF4D6D', 7], ['#FFD21F', 11]].forEach(([c, x_]) => { g.fillStyle = c; g.fillRect(x_, 12, 2, 3); }); break;
    case 'fountain': g.fillStyle = '#A8A8A8'; g.fillRect(1, 11, 14, 4); g.fillRect(7, 5, 2, 6); g.fillRect(4, 4, 8, 2); g.fillStyle = '#7FD0FF'; g.fillRect(2, 11, 12, 1); g.fillRect(7, 0, 2, 4); g.fillRect(4, 2, 1, 2); g.fillRect(11, 2, 1, 2); break;
    case 'swing': g.fillStyle = '#A9793F'; g.fillRect(0, 0, 16, 2); g.fillRect(0, 0, 2, 16); g.fillRect(14, 0, 2, 16); g.fillStyle = '#6A4518'; g.fillRect(5, 2, 1, 9); g.fillRect(10, 2, 1, 9); g.fillStyle = '#FF8FC0'; g.fillRect(4, 11, 8, 2); break;
    case 'mailbox': g.fillStyle = '#A9793F'; g.fillRect(7, 8, 2, 8); g.fillStyle = '#E5333D'; g.fillRect(2, 2, 12, 7); g.fillStyle = '#B82828'; g.fillRect(2, 8, 12, 1); g.fillStyle = '#F2C230'; g.fillRect(12, 0, 1, 4); g.fillRect(12, 0, 3, 2); break;
    case 'stairs': g.fillStyle = '#A9793F'; g.fillRect(0, 10, 16, 6); g.fillRect(5, 5, 11, 5); g.fillRect(10, 0, 6, 5); g.fillStyle = '#8A6234'; g.fillRect(0, 10, 16, 1); g.fillRect(5, 5, 11, 1); g.fillRect(10, 0, 6, 1); break;
    case 'slab': g.fillStyle = '#A9793F'; g.fillRect(0, 8, 16, 8); g.fillStyle = '#8A6234'; g.fillRect(0, 8, 16, 1); g.fillRect(0, 12, 16, 1); break;
    case 'flowerbox': g.fillStyle = '#A9793F'; g.fillRect(1, 10, 14, 5); g.fillStyle = '#3F9A3A'; [3, 7, 11].forEach(x_ => g.fillRect(x_ + 1, 6, 1, 4)); g.fillStyle = '#FF6FA0'; g.fillRect(3, 3, 3, 3); g.fillStyle = '#FFE14D'; g.fillRect(7, 3, 3, 3); g.fillStyle = '#9A3FB0'; g.fillRect(11, 3, 3, 3); break;
    case 'clock': g.fillStyle = '#8A6234'; g.fillRect(3, 1, 10, 14); g.fillStyle = '#FFF8E7'; g.fillRect(4, 2, 8, 7); g.fillStyle = '#111'; g.fillRect(7, 3, 2, 3); g.fillRect(8, 5, 3, 1); g.fillStyle = '#F2C230'; g.fillRect(7, 11, 2, 3); break;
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


const ITEMS = { ropeladder: '밧줄 사다리', bridge: '흔들 다리', zipline: '짚라인', firepole: '미끄럼 봉', hammock: '해먹', pulley: '도르래 바구니', scope: '망원경', birdhouse: '새집', lantern: '랜턴', flag: '깃발', rope: '밧줄', vine: '덩굴', branch: '잔가지', ladder: '사다리', candy_lollipop: '막대사탕', candy_choco: '초콜릿', candy_gummy: '젤리곰', candy_cotton: '솜사탕', owl_treat: '부엉이 간식', dragon_egg: '용의 알', potion_jump: '점프 물약', potion_speed: '스피드 물약', potion_glow: '반짝 물약', potion_grow: '쑥쑥 물약', bugjar: '곤충 병', caterpillar: '애벌레', wardrobe: '옷장', wood: '나무', stone: '돌', brick: '벽돌', glass: '유리', door: '문', dirt: '흙', cobble: '조약돌', log: '통나무', leaves: '나뭇잎', sand: '모래', copper: '구리', iron: '철', gold: '금', diamond: '다이아', emerald: '에메랄드', torch: '횃불', bed: '침대', fence: '울타리', flower: '꽃', sail: '돛', bone: '뼈다귀', seeds: '씨앗', wheat: '밀', egg: '달걀', milk: '우유', wool: '양털', bread: '빵', chest: '상자', apple: '사과', carrot: '당근', potato: '감자', baked_potato: '구운 감자', fried_egg: '달걀 프라이', cookie: '쿠키', cake: '케이크', beetroot: '비트', beet_seeds: '비트 씨앗', pumpkin: '호박', pumpkin_seeds: '호박씨', melon: '수박 조각', melon_seeds: '수박씨', gate: '울타리 문', chair: '의자', dtable: '식탁', bookshelf: '책장', flowerpot: '화분', painting: '그림 액자', lamp: '램프', rug: '카펫', dogbed: '룽지 방석', clock: '시계', wool_r: '빨간 양털', wool_o: '주황 양털', wool_y: '노란 양털', wool_g: '초록 양털', wool_b: '파란 양털', wslide: '워터슬라이드', parasol: '파라솔', sunbed: '선베드', shell: '조개껍데기', rod: '낚싯대', fish: '물고기', rail: '레일', prail: '가속 레일', minecart: '광산 수레', cupcake: '컵케이크', donut: '도넛', icecream: '아이스크림', pizza: '피자', sofa: '소파', tv: 'TV', cushion: '쿠션', plant: '큰 화분', curtain: '커튼', fridge: '냉장고', stove: '가스레인지', sink: '싱크대', bathtub: '욕조', basin: '세면대', mirror: '거울', bunkbed: '2층 침대', toybox: '장난감 상자', chandelier: '샹들리에', lights: '줄조명', fountain: '분수', swing: '그네', mailbox: '우편함', stairs: '계단', slab: '반 블록', flowerbox: '꽃상자', wool_p: '분홍 양털', wool_v: '보라 양털', wool_c: '하늘색 양털', wool_l: '연두 양털', wool_n: '갈색 양털', wool_e: '회색 양털', bucket: '양동이', water_bucket: '물 양동이', sponge: '스펀지', bugnet: '곤충 채집망', bfbox: '나비 상자', leash: '강아지 목줄', mushroom: '버섯', raspberry: '산딸기', mush_soup: '버섯 수프', berry_jam: '산딸기 잼', pumpkin_pie: '호박 파이', beet_soup: '비트 수프', carrot_soup: '당근 수프', melon_juice: '수박 주스', apple_pie: '사과 파이', pancake: '팬케이크', salad: '샐러드', potato_soup: '감자 수프', omelet: '오믈렛', pumpkin_soup: '호박 수프', raincoat: '우비', dogcoat: '룽지 우비', snowball: '눈덩이', stick: '나뭇가지', shears: '가위' };
// 음식: 배고픔 회복량
const FOOD = { mush_soup: 6, berry_jam: 4, fish: 3, cupcake: 4, donut: 3, icecream: 3, pizza: 6, apple: 2, carrot: 3, potato: 1, baked_potato: 5, bread: 5, fried_egg: 3, cookie: 2, cake: 7, milk: 2, beetroot: 1, melon: 2, pumpkin_pie: 8, beet_soup: 6, carrot_soup: 6, melon_juice: 4, apple_pie: 8, pancake: 6, salad: 5, potato_soup: 6, omelet: 6, pumpkin_soup: 6 };
// 게임 규칙 기본값 (부모가 모두 바꿀 수 있어요)
const RULES = { trainWarm: 10, trainChant: 2, trainCraft: 6, trainSpeed: 1, stepPass: 70, energyPer: 3, energyCap: 300, gameWk: 20, gameWe: 60, gameVac: 60, gameVacWe: 60, vacStart: '', vacEnd: '', rechargeOn: 1, rechargeN: 10, rechargeMin: 5, rechargeMax: 10, rechargeMaxWe: 10, rechargeMaxVac: 10, rechargeMaxVacWe: 10, bonusN: 5, hungerMin: 4, penCap: 6, cropMin: 1, autoJump: 1, checkinOn: 1, writeN: 1, showKo: 0, classDays: '12345', sunHelp: 5, sunDays: 3, flyOn: 1, tipsOn: 1, pasT: '1', tipSec: 8, magicOn: 1, playTown: 0, dogTalk: 3, goneBakery: 0, goneMart: 0, goneEmma: 0, goneMia: 0, gonePlay: 0, magicSec: 5, magicMax: 90, gbT: '', testOn: 1, testCycle: 14, testDow: 5, testDates: '', vacRounds: 3, vacRoundMin: 20, vacBreak: 60, vacMiniN: 10, vacMiniT: 'mix', vacWeOn: 1, vacOpen: 'mom', winterOn: 0 };
const TENSES17 = ['현재', '현재진행', '과거', '과거진행', '현재완료', '과거완료', 'will', 'be going to', 'would', 'may', 'might', 'can', 'could', 'must', 'have to', "don't have to", 'should'];
const MATOF = t => [null, 'dirt', 'dirt', 'wood', 'wood', 'stone', 'stone', 'copper', 'copper', 'iron', 'iron', 'iron', 'gold', 'gold', 'diamond', 'diamond', 'diamond', 'emerald'][t];

// ───────── 저장 ─────────
// 🧪 부모 체험판(?test=1): 저장 공간이 따로라 지오 기록을 건드리지 않아요
const TEST = /[?&]test=1/.test(location.search);
const KEY = TEST ? 'geoworld_test' : 'geoworld_v3';
const fresh = () => ({ cur: E.CI['B-1'], pin: '0000', goal: 100, opt: { neg: false }, blk: {}, said: 0, heard: 0, days: {}, streak: 0, dogName: '룽지', best: {}, pause: 2500, showPron: false, rate: 1, pass: 80, newPerDay: 2, inv: {}, stg: {}, world: null, signs: [], px: null, tools: { pick: 0, axe: 0, shovel: 0, hoe: 0, sword: 0 }, animals: null, crops: {}, clock: 0, hunger: 10, rules: {}, ani3d: null, gifts: {}, big: {}, dogWear: [], dogOn: '', seen: {}, ts: {} });
let S = fresh();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {}
if (!S.passMig) { if (S.pass === 90) S.pass = 80; S.passMig = 1; }   // 발음 통과 기준 기본값 90 → 80
// 체험판: 재료·에메랄드가 없어도 있는 것처럼(99개), 도구는 다이아, 체크인·시간 제한 없음
function testify() {
  if (!TEST) return;
  const real = S.inv && S.inv.__real ? S.inv.__real : (S.inv || {});
  S.inv = new Proxy(real, { get: (t, k) => k === '__real' ? t : (typeof k === 'string' && k in ITEMS ? Math.max(t[k] || 0, 99) : t[k]), set: (t, k, v) => { t[k] = Math.max(0, v); return true; } });
  S.tools = { pick: 5, axe: 5, shovel: 5, hoe: 5, sword: 5 };
  S.rules = Object.assign({}, S.rules, { checkinOn: 0, gameWk: 0, gameWe: 0, gameVac: 0, gameVacWe: 0 });
}
const R = () => Object.assign({}, RULES, S.rules || {});
// 평일 30분 · 충전 최대 10분으로 바꾸면서 예전 값 정리 (한 번만)
if (S && !S.mig1) { S.mig1 = 1; if (S.rules) { delete S.rules.gameWk; delete S.rules.rechargeMax; } }
// 평일 기본 20분 + 보너스(월드 영어 미션)로 바꾸면서 한 번 정리
if (S && !S.mig2) { S.mig2 = 1; if (S.rules) delete S.rules.gameWk; }
testify();
let saveErr = 0;
let frozen = false;
const save = () => { if (frozen) return; try { localStorage.setItem(KEY, JSON.stringify(S)); saveErr = 0; } catch (e) { if (!saveErr) { try { toast('⚠ 저장이 안 되고 있어요! 부모님께 알려 주세요'); } catch (_) {} } saveErr = Date.now(); } };
const day = () => { const k = dkey(); if (!S.days[k]) S.days[k] = { said: 0, heard: 0, done: false }; if (!S.days[k].newStages) S.days[k].newStages = []; return S.days[k]; };
const give = (k, n = 1) => { S.inv[k] = (S.inv[k] || 0) + n; };
const GAP = [0, 1, 3, 7, 14, 30, 60];
const isRust = b => b && b.due <= dkey();
function tstat(id) { const t = id.split('|')[3]; if (!S.ts) S.ts = {}; return S.ts[t] || (S.ts[t] = { n: 0, sum: 0, skip: 0 }); }
function skipped(id) { try { tstat(id).skip++; save(); } catch (e) {} }
function earn(id, pct, free) {
  const t = dkey(), b = free ? null : S.blk[id]; let kind = 'new';
  if (free) { if (pct) { const dd = day(); dd.pN = (dd.pN || 0) + 1; dd.pSum = (dd.pSum || 0) + pct; } }
  else if (pct) { const st = tstat(id); st.n++; st.sum += pct; const dd = day(); dd.pN = (dd.pN || 0) + 1; dd.pSum = (dd.pSum || 0) + pct; }
  if (free) {} else if (!b) S.blk[id] = { lv: 1, due: addDays(t, GAP[1]), n: 1 };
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
let LISTENING = false;
const audioBusy = () => { try { if (AUD && !AUD.paused && !AUD.ended) return true; if (window.speechSynthesis && speechSynthesis.speaking) return true; } catch (e) {} return false; };
// 🔊 짧은 단어·감탄사: 다른 소리·대화창·지오가 말하는 중이면 조용히 건너뛰어요 (겹침 방지)
function wordSay(t) { if (LISTENING || api.paused || audioBusy()) return; speak(t); }
const stopAudio = () => { try { if (SPK_CUR && SPK_CUR.fin) SPK_CUR.fin(); } catch (e) {} try { if (AUD) { AUD.onended = AUD.onerror = null; AUD.pause(); } } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
let SPK_T = 0, SPK_CUR = null; const SPK_PRE = {};   // 지금 나오는 말 (다른 사람 말이 끝나야 지오 차례)
function speak(text, slow, pre) {
  SPK_T = performance.now(); if (!LISTENING) SPK_PRE[text] = pre || '';
  const rate = (S.rate || 1) * (slow ? 0.72 : 1);
  if (LISTENING) return Promise.resolve();   // 지오가 말하는 중엔 소리 없음
  stopAudio(); const cur = { text, t: performance.now(), done: false }; let fin0;
  cur.p = new Promise(res0 => { fin0 = () => { if (!cur.done) { cur.done = true; res0(); } }; }); cur.fin = fin0; SPK_CUR = cur;
  return new Promise(res1 => {
    const res = () => { fin0(); res1(); };
    const a = new Audio((window.AUDIO_BASE || 'audio/') + (pre || '') + slug(text) + '.mp3'); AUD = a; a.playbackRate = rate; try { a.preservesPitch = true; } catch (e) {}
    let d = false; const f = () => { if (!d) { d = true; res(); } };
    a.onended = f; const fb = e => { if (d) return; d = true; if (AUD !== a || (e && e.name === 'AbortError')) return res(); ttsFallback(text, 0.85 * rate).then(res); };   // 다음 소리에 밀려 멈춘 건 기계음으로 다시 말하지 않아요 (겹침 방지)
    a.onerror = fb; a.play().catch(fb); setTimeout(f, 12000);
  });
}
const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
let REC = null;
function listen(target) { LISTENING = true; stopAudio(); return listen0(target).finally(() => { LISTENING = false; }); }
// 🎙 마이크 효과음 (기기마다 다른 시스템 '띵' 소리에 기대지 않고 게임이 직접 내요): 켤 때 뾰롱↑ · 끝날 때 띵↓
let EAR = null;
function earcon(up) { try { EAR = EAR || new (window.AudioContext || window.webkitAudioContext)(); if (EAR.state === 'suspended') EAR.resume(); const t = EAR.currentTime, o = EAR.createOscillator(), gn = EAR.createGain(); o.type = 'sine'; o.connect(gn); gn.connect(EAR.destination);
  o.frequency.setValueAtTime(up ? 660 : 990, t); o.frequency.exponentialRampToValueAtTime(up ? 990 : 620, t + .12); gn.gain.setValueAtTime(.001, t); gn.gain.exponentialRampToValueAtTime(.18, t + .02); gn.gain.exponentialRampToValueAtTime(.001, t + .16); o.start(t); o.stop(t + .18); } catch (e) {} }
function listen0(target) {
  return new Promise(res => {
    if (!SRc) return res({ best: 0, err: 'none' });
    earcon(true);
    try { if (REC) REC.abort(); } catch (e) {}
    const r = new SRc(); REC = r; r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    let best = 0, heard = '', ended = false;
    r.onresult = ev => { const rs = ev.results[ev.results.length - 1]; for (let i = 0; i < rs.length; i++) { const sc = E.score(rs[i].transcript, target); if (sc >= best) { best = sc; heard = rs[i].transcript; } } if (best >= 0.999) try { r.stop(); } catch (e) {} };
    const fin = err => { if (!ended) { ended = true; earcon(false); res({ best, heard, err }); } };
    r.onerror = ev => fin(ev.error); r.onend = () => fin();
    let started = false; const ab = r.abort.bind(r), sp = r.stop.bind(r); r.abort = () => { if (started) ab(); else fin('aborted'); }; r.stop = () => { if (started) sp(); else fin(); };   // 시작 전에 멈추면 바로 끝내요 (멈춤 방지)
    setTimeout(() => { if (ended) return; started = true; try { r.start(); } catch (e) { fin('start'); } }, 180);   // 효과음이 마이크에 섞이지 않게 살짝 뒤에 듣기 시작
    setTimeout(() => { try { r.stop(); } catch (e) {} }, 9180);
  });
}
const words = s => s.replace(/[.?!]/g, '').split(' ');
const EXP = { "don't": ['do', 'not'], "doesn't": ['does', 'not'], "didn't": ['did', 'not'], "isn't": ['is', 'not'], "aren't": ['are', 'not'], "wasn't": ['was', 'not'], "weren't": ['were', 'not'], "won't": ['will', 'not'], "can't": ['can', 'not'], "haven't": ['have', 'not'], "hasn't": ['has', 'not'], "hadn't": ['had', 'not'], "wouldn't": ['would', 'not'], "couldn't": ['could', 'not'], "shouldn't": ['should', 'not'] };
function diffWords(said, target) {
  const pool = said.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).flatMap(w => EXP[w] || [w]);
  return words(target).map(w => (EXP[w.toLowerCase()] || [w.toLowerCase().replace(/[^a-z']/g, '')]).every(p => { const i = pool.findIndex(h => E.eqW ? E.eqW(h, p) : h === p); if (i >= 0) { pool.splice(i, 1); return true; } return false; }));
}

// ───────── 화면 도구 ─────────
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
let STOP = 0;
const modal = $('#modal'), box = $('#box');
function openModal(html) { STOP++; if (performance.now() - SPK_T > 60) stopAudio();   // 바로 앞에서 막 시작한 말(대화창 여는 인사)은 끊지 않아요
  box.innerHTML = html; modal.classList.add('on'); api.paused = true; }
function closeModal() { STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} modal.classList.remove('on'); box.innerHTML = ''; api.paused = false; api.onChange && api.onChange(); }
const tenseChip = x => `<span class="tense"><img src="${img(MATOF(x.t))}">${x.t}. ${esc(T[x.t].name)} · ${esc(T[x.t].tip)}</span>`;
const formLabel = x => `${x.voice === 'a' ? '' : '수동 '}${{ s: '평서문', q: '의문문', n: '부정문' }[x.form]}`;

// ───────── 말하기 (원어민과 몇 % 같은지, 기준 이상이면 통과 · 언제든 넘기기 가능) ─────────
function sayBox(host, x, o) {
  const my = STOP; let tries = 0, busy = false, passed = false, lastPct = 0; host.classList.remove('waitTurn');
  const waitP = o.auto !== false && SPK_CUR && !SPK_CUR.done && SPK_CUR.text !== x.en && performance.now() - SPK_CUR.t < 15000 ? SPK_CUR.p : null;   // 👂 상대가 먼저 말하고 → 지오 차례
  const need = () => Math.max(60, S.pass - Math.max(0, tries - 1) * 5);   // 두 번 넘게 막히면 기준을 조금씩 낮춰요
  host.innerHTML = `${x.ko ? `<div class="ko">${esc(x.ko)}</div>` : ''}
    <div class="en">${words(x.en).map((w, i) => `<span>${esc(w)}</span>`).join(' ')}${/\?$/.test(x.en) ? '?' : '.'}</div>
    ${S.showPron ? `<div class="pr">${esc(x.pron)}</div>` : ''}
    <div class="row"><button class="bk" data-a="hear">🔊 듣기</button><button class="bk" data-a="slow">🐢 천천히</button><button class="bk r mic" data-a="mic">🎤 말하기</button>${SRc ? '' : '<button class="bk g" data-a="self">✋ 말했어요</button>'}</div>
    <div class="meter" style="display:none"><i></i><b></b></div><div class="res"></div><div class="help2 row" style="display:none"></div>
    <div class="nav">${o.prev ? '<button class="bk" data-a="prev">◀ 이전</button>' : '<span></span>'}<button class="bk" data-a="next">${o.nextLabel || '다음 ▶'}</button></div>`;
  const q = s => host.querySelector(s), A = a => host.querySelector(`[data-a="${a}"]`), spans = () => [...host.querySelectorAll('.en span')], res = q('.res');
  A('hear').onclick = () => speak(x.en);
  A('slow').onclick = () => slowRead();
  if (o.prev) A('prev').onclick = () => { STOP++; stopAudio(); o.prev(); };
  A('next').onclick = () => { if (!o.free) skipped(x.id); STOP++; stopAudio(); try { if (REC) REC.abort(); } catch (e) {} o.skip(); };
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
    lastPct = Math.max(lastPct, pct);
    if (pct >= need()) return pass(pct);
    tries++; res.className = 'res no';
    if (!r.heard) { res.textContent = '잘 안 들렸어요. 조금 더 크게!'; showHelp([]); return; }
    const ok = diffWords(r.heard, x.en), bad = []; spans().forEach((s, i) => { if (!ok[i]) { s.classList.add('bad'); bad.push(words(x.en)[i]); } });
    logHard(bad); showHelp(bad);
    if (tries === 1) { res.textContent = `빨간 단어를 잘 들어 봐요! ${need()}% 넘으면 통과`; await speak(x.en); }
    else { res.textContent = `한 단어씩 천천히 들어 봐요 · ${need()}% 넘으면 통과`; await slowRead(); }
  }
  A('mic').onclick = doListen;
  function showHelp(bad) {   // 🎯 막힌 단어만 따로 연습 (두 번째부터) · ✋ 네 번 넘게 막히면 넘어가는 길
    const hb = q('.help2'); if (!hb || STOP !== my) return; const bw = [...new Set(bad.map(w => w.replace(/[^A-Za-z']/g, '')).filter(Boolean))].slice(0, 3);
    hb.innerHTML = (tries >= 2 && bw.length ? `<button class="bk y" data-a="drill">🎯 빨간 단어만 연습</button>` : '') + (tries >= 4 ? `<button class="bk g" data-a="self2">✋ 말했어요</button>` : '');
    hb.style.display = hb.innerHTML ? '' : 'none';
    if (A('drill')) A('drill').onclick = () => drill(bw);
    if (A('self2')) A('self2').onclick = () => pass(Math.max(50, lastPct));
  }
  async function drill(list) {   // 단어 하나씩: 듣고 → 말하기 · 다 맞히면 문장 통과
    if (busy || STOP !== my) return; const hb = q('.help2'); busy = true; try {
    for (let k = 0; k < list.length; k++) {
      const w = list[k]; let got = false;
      for (let t = 0; t < 3 && !got; t++) {
        if (STOP !== my) return; hb.innerHTML = `<div class="en" style="font-size:30px;width:100%">🎯 ${esc(w)} <span class="note">(${k + 1}/${list.length})</span></div>`;
        res.className = 'res'; res.textContent = t ? '한 번 더! 천천히 또박또박' : '잘 듣고 따라 해요';
        await speak(w, t > 0); if (STOP !== my) return; const r = await listen(w); if (STOP !== my) return;
        got = (r.best || 0) >= .99; if (!got && r.heard) res.textContent = `"${r.heard}"(으)로 들렸어요`; if (!got) await sleep(700);
      }
      markHard(w, got); if (!got) { res.className = 'res no'; res.textContent = '괜찮아요! 이 단어는 엄마랑 같이 연습해요'; await sleep(1200); }
    }
    } finally { busy = false; }
    if (STOP !== my) return; hb.innerHTML = ''; hb.style.display = 'none'; pass(Math.max(need(), lastPct));
  }
  function pass(pct) { if (STOP !== my || passed) return; passed = true; const kind = earn(x.id, pct, o.free); res.className = 'res ok'; res.textContent = pct >= 98 ? '🌟 완벽해요! 보너스 블록!' : kind === 'fix' ? '🔧 녹슨 블록 수리!' : '✔ 통과!'; setTimeout(() => { if (STOP === my) o.pass(pct); }, 900); }
  if (o.auto !== false) {
    if (waitP) {   // 👂 친구가 먼저 말해요 → 다 끝나면 지오 차례
      host.classList.add('waitTurn'); res.className = 'res'; res.textContent = '👂 먼저 잘 들어 봐요…'; document.querySelectorAll('#box .dlgOff, #box .dlgOn, #box .npcB').forEach(e => e.classList.add('talking'));
      Promise.race([waitP, sleep(10000)]).then(() => sleep(350)).then(() => { host.classList.remove('waitTurn'); if (STOP !== my) return; document.querySelectorAll('#box .talking').forEach(e => e.classList.remove('talking')); res.textContent = '🧒 이제 지오 차례!';
        speak(x.en).then(() => { if (STOP === my && SRc) doListen(); }); });
    } else speak(x.en).then(() => { if (STOP === my && SRc) doListen(); });
  }
}
// 📝 자꾸 막히는 단어 (엄마 리모컨에서만 보여요)
function logHard(list) { try { const H = S.hardW = S.hardW || {}; list.forEach(w0 => { const w = w0.toLowerCase().replace(/[^a-z']/g, ''); if (!w || w.length < 2) return; const h = H[w] = H[w] || { n: 0, ok: 0 }; h.n++; h.d = dkey(); }); const ks = Object.keys(H); if (ks.length > 80) ks.sort((a, b) => (H[a].d < H[b].d ? -1 : 1)).slice(0, ks.length - 80).forEach(k => delete H[k]); save(); } catch (e) {} }
function markHard(w0, ok) { try { const w = w0.toLowerCase().replace(/[^a-z']/g, ''), h = (S.hardW || {})[w]; if (h && ok) { h.ok++; save(); } } catch (e) {} }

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
function parent(tab) {
  tab = tab || 'set';
  const R_ = R(), d = day();
  const num = (k, label, unit, note) => `<label>${label}<span><input type="number" inputmode="numeric" data-r="${k}" value="${R_[k]}" style="width:90px;font:400 17px Jua;padding:6px;border:3px solid #111;min-height:44px"> ${unit || ''}</span></label>${note ? `<p class="note" style="margin:-6px 0 0">${note}</p>` : ''}`;
  const onoff = (k, label) => `<label>${label}<input type="checkbox" data-c2="${k}" ${R_[k] ? 'checked' : ''}></label>`;
  const tabs = [['set', '⚙ 학습'], ['rule', '🎮 게임 규칙'], ['rep', '📊 리포트'], ...(api.sync ? [['remote', '📱 리모컨']] : []), ['help', '📘 설명서'], ['data', '💾 백업·초기화']];
  let body = '';
  if (tab === 'set') body = `<p class="note" style="text-align:left">🩺 버전 ${(document.querySelector('script[src*="game3d.js"]') || {}).src?.split('v=')[1] || '-'} · ${TEST ? '체험판' : '지오'} 저장 ${api.saveKB()}KB · 이 사이트 전체 ${api.allKB()}KB · ${saveErr ? '<b style="color:#E5533D">⚠ 저장 실패 중</b>' : '저장 정상'} · 블록 기록 ${Object.keys(S.vox3d || {}).length}개 · 제니 마을 ${S.jen ? (S.jen.built || 0) + '단계' : '안 열림'}</p>${api.train ? `<div class="row" style="justify-content:flex-start;margin:0 0 10px"><button class="bk b" id="testGo">${TEST ? '↩ 지오 화면으로' : '🧪 체험판 열기'}</button><button class="bk ${api.train.isDone() ? '' : 'y'}" id="skipT">${api.train.isDone() ? '✔ 오늘 체크인·훈련 완료 상태' : '⏭ 오늘 체크인·훈련 건너뛰기 (부모 확인용)'}</button>${S.peekD === dkey() && !TEST ? '<button class="bk g" id="peekBack">↩ 확인 끝 · 지오 기록으로 되돌리기</button>' : ''}</div>` : ''}<div class="set">
    <div class="h2" style="font-size:19px;text-align:left">🔁 수동태 연습 시제</div><p class="note" style="text-align:left">생활영어에서 나오는 수동태 문장(요리·눈사람·양털·제니 집짓기)의 시제예요. 여러 개를 고를 수 있고, <b>전체</b>는 상황에 맞는 시제가 나와요.</p>
    <div class="row" style="justify-content:flex-start;gap:5px;flex-wrap:wrap">${TENSES17.map((t, i) => { const sel = String(R_.pasT) === 'all' || String(R_.pasT).split(',').includes(String(i + 1)); return `<button class="bk ${sel ? 'g' : ''}" data-pt="${i + 1}" style="min-height:36px;font-size:14px;padding:2px 8px">${i + 1} ${t}</button>`; }).join('')}<button class="bk ${String(R_.pasT) === 'all' ? 'y' : ''}" data-pt="all" style="min-height:36px;font-size:14px;padding:2px 8px">🎲 전체 (상황에 맞게)</button></div>
    ${api.checkin ? `<div class="h2" style="font-size:19px;text-align:left">📚 수업 체크인</div>
    ${onoff('checkinOn', '훈련 전에 수업 체크인 (적기 미션 + 사진)')}
    <label>수업 있는 요일<span>${['일', '월', '화', '수', '목', '금', '토'].map((n, i) => `<label style="display:inline-flex;align-items:center;gap:2px;margin-left:6px;min-height:0;border:0;padding:0;background:none"><input type="checkbox" data-day="${i}" ${String(R_.classDays).includes(i) ? 'checked' : ''}>${n}</label>`).join('')}</span></label>
    ${num('writeN', '하루 적기 미션 개수', '개', '1개 = 3~5분. 익숙해지면 2~4개로 올려 주세요.')}
    <p class="note" style="text-align:left;margin:0">다음 강의: <b>${esc(api.checkin.label(api.checkin.nextLesson().u))} · LESSON ${api.checkin.nextLesson().n}</b> · ✏ 연속 적기 ${S.wStreak || 0}일</p>
    <div class="h2" style="font-size:19px;text-align:left;margin-top:10px">📖 학습</div>` : ''}
    <label>지금 배우는 권 <select id="cur">${CURR.map((c, i) => `<option value="${i}" ${i === S.cur ? 'selected' : ''}>${esc(c.label)} · ${esc(c.part)}</option>`).join('')}</select></label>
    <p class="note" style="margin:-6px 0 0">고른 권까지만 열려요. 책을 끝낼 때마다 다음 권으로 바꿔 주세요.</p>
    <label>발음 통과 기준<span><input type="number" id="pass" value="${S.pass}" style="width:90px;font:400 17px Jua;padding:6px;border:3px solid #111;min-height:44px"> %</span></label>
    <label>하루 새 스테이지 수<span><input type="number" id="npd" value="${S.newPerDay}" style="width:90px;font:400 17px Jua;padding:6px;border:3px solid #111;min-height:44px"> 개</span></label>
    <label>하루 목표 (말한 문장)<span><input type="number" id="goal" value="${S.goal}" style="width:90px;font:400 17px Jua;padding:6px;border:3px solid #111;min-height:44px"> 문장</span></label>
    ${num('trainWarm', '훈련장 몸풀기 복습', '문장')}
    ${num('trainChant', '훈련장 17시제 챈트', '회')}
    ${num('trainCraft', '훈련장 조립·변신', '문제')}
    ${onoff('trainSpeed', '훈련장 스피드 런 (17문장)')}
    ${num('stepPass', '훈련 단계 통과 기준', '%')}
    <label>부정문 열기 (책에서 아직 안 배움) <input type="checkbox" id="neg" ${S.opt.neg ? 'checked' : ''}></label>
    ${onoff('showKo', '마을 주민 영어 대사에 한글 뜻 보이기')}
    <p class="note" style="margin:-6px 0 0;text-align:left">끄면 영어와 소리만 나와요. 막히면 아이가 💡 힌트로 그림만 볼 수 있어요.</p>
    <label>영어 아래 한글 발음 보이기 <input type="checkbox" id="spr" ${S.showPron ? 'checked' : ''}></label>
    <label>영어 소리 빠르기 <select id="rate">${[[0.8, '천천히'], [0.9, '조금 천천히'], [1, '보통'], [1.1, '조금 빠르게']].map(([r, n]) => `<option value="${r}" ${r === (S.rate || 1) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>강아지 이름 <input type="text" id="dn" value="${esc(S.dogName)}" maxlength="8" style="width:140px"></label></div>`;
  if (tab === 'rule') {
    const lim = gameLimit(), used = Math.floor((d.play || 0) / 60);
    body = `<div class="set">
    <div class="h2" style="font-size:19px">⏰ 오늘(${({ wk: '학기 중 평일', we: '학기 중 주말', vac: '방학 평일', vacwe: '방학 주말' })[dayKind()]}) 게임 시간: ${used}분 사용 / ${lim ? lim + '분' : '무제한'}</div>
    <div class="row" style="justify-content:flex-start;margin:0"><button class="bk g" data-ext="10">오늘만 +10분</button><button class="bk g" data-ext="30">오늘만 +30분</button><button class="bk" data-ext="0">연장 취소</button></div>
    <div class="row" style="justify-content:flex-start;margin:6px 0 0">${d.forceEnd ? '<button class="bk g" id="fUn">🔓 오늘 잠금 풀기</button>' : '<button class="bk r" id="fEnd">⏹ 지금 끝내기 (오늘 월드 잠금)</button>'}</div>
    <p class="note" style="text-align:left;margin:4px 0 0">0분 = 무제한. 훈련장 시간은 빼고 월드에서 논 시간만 세요.</p>
    <div class="h2" style="font-size:18px;text-align:left;margin-top:6px">🏫 학기 중</div>
    ${num('gameWk', '평일 게임 시간', '분')}
    ${num('rechargeMax', '평일 보너스 최대', '분')}
    ${num('gameWe', '주말 게임 시간', '분')}
    ${num('rechargeMaxWe', '주말 보너스 최대', '분')}
    <div class="h2" style="font-size:18px;text-align:left;margin-top:6px">🏖 방학</div>
    ${num('gameVac', '방학 평일 게임 시간', '분')}
    ${num('rechargeMaxVac', '방학 평일 보너스 최대', '분')}
    ${num('gameVacWe', '방학 주말 게임 시간', '분')}
    ${num('rechargeMaxVacWe', '방학 주말 보너스 최대', '분')}
    <label>방학 기간<span><input type="date" data-vd="vacStart" value="${R_.vacStart || ''}" style="font:400 15px Jua;padding:4px;border:3px solid #111"> ~ <input type="date" data-vd="vacEnd" value="${R_.vacEnd || ''}" style="font:400 15px Jua;padding:4px;border:3px solid #111"></span></label>
    <p class="note" style="margin:-6px 0 0;text-align:left">방학 기간에는 방학 평일·주말 시간이 적용돼요. 비워 두면 방학 없음.</p>
    <div class="h2" style="font-size:18px;text-align:left;margin-top:6px">⏱ 시간 충전</div>
    ${onoff('rechargeOn', '보너스 시간 (영어로 시간 벌기)')}
    ${num('bonusN', '보너스: 월드 영어 미션', '개마다')}
    ${num('rechargeN', '보너스: 시간이 끝난 뒤 훈련장에서', '문장마다')}
    ${num('rechargeMin', '보너스 한 번에 늘어나는 시간', '분')}
    <p class="note" style="text-align:left;margin:0">아이 화면에는 기본 시간만 보이고, 보너스는 벌 때마다 따로 축하해요.</p>
    ${onoff('autoJump', '자동 점프 (한 칸 턱을 걸어서 올라가기)')}
    ${onoff('flyOn', '하늘 날기 (점프 버튼 빠르게 두 번)')}
    ${onoff('tipsOn', '💡 도움말 말풍선 (할 수 있는 것 알려주기)')}
    ${num('tipSec', '💡 팁 카드 보이는 시간', '초')}
    ${num('dogTalk', '🐶 룽지가 먼저 거는 대화 (0 = 끄기)', '번/하루')}
    <div class="h2" style="font-size:18px;text-align:left;margin-top:6px">🏘 마을 건물 (지오는 부술 수 없어요)</div>
    ${onoff('goneBakery', '🚚 빵집 이사 보내기')}
    ${onoff('goneMart', '🚚 마트 이사 보내기')}
    ${onoff('goneEmma', '🚚 옷가게 이사 보내기')}
    ${onoff('goneMia', '🚚 미용실 이사 보내기')}
    ${onoff('gonePlay', '🚧 놀이터 수리 중')}
    ${onoff('playTown', '🎈 놀이 동네 열기 (초원 남쪽 땅 · 놀이터) — 다음 접속부터')}
    ${onoff('magicOn', '✨ 룽지의 마법 공간 (대답 안 하면 결계)')}
    ${num('magicSec', '✨ 마법 공간이 생기기까지', '초')}
    ${num('magicMax', '✨ 마법 공간 최대 유지 (안전장치)', '초')}
    ${num('energyPer', '문장 1개당 곡괭이 충전', '블록')}
    ${num('energyCap', '곡괭이 최대치', '블록')}
    ${num('hungerMin', '배고픔 1칸 줄어드는 시간', '분')}
    ${num('penCap', '울타리 우리 하나에 동물', '마리')}
    ${num('cropMin', '작물 한 단계 자라는 시간', '분', '4단계라 기본 4분이면 수확. 물가(4칸 안)에 심으면 2배 빨라요.')}
    <div class="row" style="justify-content:flex-start"><button class="bk" id="rdef">기본값으로 되돌리기</button></div></div>`;
  }
  if (tab === 'rep') {
    const last = Array.from({ length: 14 }, (_, i) => addDays(dkey(), -i));
    const ts = S.ts || {}, rows = Array.from({ length: 17 }, (_, i) => { const t = ts[i + 1] || { n: 0, sum: 0, skip: 0 }; return { t: i + 1, n: t.n, avg: t.n ? Math.round(t.sum / t.n) : null, skip: t.skip }; });
    const weak = rows.filter(r => r.n + r.skip >= 3).sort((a, b) => ((a.avg || 0) - a.skip * 2) - ((b.avg || 0) - b.skip * 2)).slice(0, 3);
    const wk = last.slice(0, 7).map(k => S.days[k] || {}), wN = wk.reduce((a, x) => a + (x.pN || 0), 0), wS = wk.reduce((a, x) => a + (x.pSum || 0), 0);
    const cleared = Object.values(S.stg).filter(s => s.done).length;
    body = `<p style="text-align:left">오늘 원어민과 평균 <b>${d.pN ? Math.round(d.pSum / d.pN) + '%' : '–'}</b> · 최근 7일 평균 <b>${wN ? Math.round(wS / wN) + '%' : '–'}</b><br>말한 문장 <b>${S.said.toLocaleString()}</b> · 들은 문장 <b>${S.heard.toLocaleString()}</b> · 연속 <b>${S.streak}</b>일 · 끝낸 스테이지 <b>${cleared}</b> · 스피드 런 최고 <b>${S.best.speed3d ? S.best.speed3d + '초' : '–'}</b></p>
    ${(() => { const h = S.hintLog || {}, m = S.vmiss || {}, ks = [...new Set(Object.keys(h).concat(Object.keys(m)))].sort((a, b) => (h[b] || 0) + (m[b] || 0) - (h[a] || 0) - (m[a] || 0)).slice(0, 6); return ks.length ? `<p style="text-align:left">👂 듣기 어려워한 단어: ${ks.map(k => `<b>${esc(ITEMS[k] || k)}</b> (힌트 ${h[k] || 0} · 잘못 가져옴 ${m[k] || 0})`).join(' · ')}</p>` : ''; })()}
    <p style="text-align:left">🔎 약한 시제: ${weak.length ? weak.map(r => `<b>${r.t}. ${esc(T[r.t].name)}</b> (${r.avg == null ? '–' : r.avg + '%'}, 넘김 ${r.skip})`).join(' · ') : '아직 기록이 부족해요'}</p>
    <div style="overflow-x:auto"><table><tr><th>시제</th><th>말한 횟수</th><th>평균 %</th><th>넘김</th></tr>${rows.map(r => `<tr style="${weak.includes(r) ? 'background:#FFE3DC' : ''}"><td style="text-align:left">${r.t}. ${esc(T[r.t].name)}</td><td>${r.n}</td><td>${r.avg == null ? '–' : r.avg}</td><td>${r.skip}</td></tr>`).join('')}</table></div>
    ${api.checkin ? (() => { const p = api.checkin.photos(), ks = Object.keys(p).sort().reverse().slice(0, 14); return `<div class="h2" style="margin-top:14px">📷 적기 미션 사진 (✏ 연속 ${S.wStreak || 0}일)</div>${ks.length ? `<div style="display:flex;gap:8px;overflow-x:auto;padding:4px">${ks.map(k => `<button data-ph="${k}" style="border:3px solid #111;padding:0;background:#fff;flex:none;cursor:pointer"><img src="${p[k].img}" style="height:90px;display:block"><div style="font:400 13px Jua">${k.slice(5)} · ${esc(p[k].u)} L${p[k].n}</div></button>`).join('')}</div>` : '<p class="note">아직 올린 사진이 없어요</p>'}`; })() : ''}
    <div class="h2" style="margin-top:14px">최근 14일</div>
    <div style="overflow-x:auto"><table><tr><th>날짜</th><th>말한 문장</th><th>평균 %</th><th>게임</th><th>수업</th><th>훈련</th><th>목표</th></tr>${last.map(k => { const x = S.days[k] || {}; return `<tr><td>${k.slice(5)}</td><td>${x.said || 0}</td><td>${x.pN ? Math.round(x.pSum / x.pN) : '–'}</td><td>${x.play ? Math.round(x.play / 60) + '분' : '–'}</td><td>${x.ck && x.ck.done ? (x.ck.skip ? '부모' : `✅ ${esc(x.ck.u || '')} L${x.ck.n || ''}`) : '–'}</td><td>${x.train && x.train.done ? '✅' : '–'}</td><td>${x.done ? '✅' : '–'}</td></tr>`; }).join('')}</table></div>`;
  }
  if (tab === 'remote' && api.sync) body = api.sync.panel();
  if (tab === 'help') body = `<div style="text-align:left;font-size:16px;line-height:1.6">
    <b>하루 흐름</b><br>① 🏋 훈련장(약 15~20분): 몸풀기 복습 → 오늘 동사 17시제 챈트 → 조립·변신 → 스피드 런. 단계마다 통과 기준을 넘어야 다음으로 가요.<br>② 훈련을 마치면 🌍 월드가 열려요. 나무·화로·광석·제작대·동물 번식 때마다 영어 미션이 나오고, 미션은 누르는 물건과 상관없이 정해진 순서(책 진도)대로 나와요.<br>③ 스테이지(동사 1개)를 끝내면 🎁 선물 상자, 권(B-1 등) 하나를 다 끝내면 🎉 큰 선물이 열려요.<br><br>
    <b>영어와 게임의 연결</b><br>· 곡괭이는 블록을 캐고 놓을 때 줄고, 문장을 말할 때마다 충전돼요.<br>· 문장은 원어민과 통과 기준 % 이상 같아야 통과예요. 아이가 '다음'으로 넘길 수 있지만 보상은 없어요.<br>· 녹슨 문장(복습 날짜가 된 문장)은 훈련장 몸풀기에 먼저 나와요 (1·3·7·14·30·60일 간격).<br><br>
    <b>게임 시간</b><br>· 월드에서 논 시간만 세요. 5분 남으면 화면 위에 알려 주고, 끝나면 하던 미션까지 마친 뒤 1분 뒤 마무리돼요.<br>· 끝난 뒤에도 훈련장은 열려 있어요. '말하기로 시간 충전'을 켜 두면 훈련장에서 말한 문장만큼 시간이 늘어나요.<br>· '게임 규칙'에서 학기 중·방학을 평일/주말 따로 정하고, 오늘만 연장할 수 있어요. 방학 기간(시작일~끝일)을 넣으면 그 기간엔 방학 시간이 자동 적용돼요.<br><br>
    <b>책 진도 바꾸기</b><br>· '학습' 탭에서 지금 배우는 권을 바꾸면 그 권의 동사와 시제가 열려요. 교재 순서대로만 열려요.<br><br>
    <b>저장</b><br>· 이 기기 브라우저에 자동 저장돼요. 기기를 바꾸거나 브라우저 데이터를 지우기 전에 '백업'에서 파일로 저장해 두세요.</div>`;
  if (tab === 'data') body = `<div class="row" style="justify-content:flex-start"><button class="bk y" id="bk1">백업 파일 저장</button><label class="bk" style="display:inline-flex;align-items:center">백업 불러오기<input type="file" id="bk2" accept=".json,application/json" style="display:none"></label><button class="bk g" id="resetT">🔄 오늘만 처음부터</button><button class="bk r" id="reset">처음부터 다시 (전체 초기화)</button></div><p class="note">🔄 오늘만 처음부터: 오늘의 수업 체크인·훈련장·게임 시간·보너스만 다시 시작해요. 블록·동물·가방·진도는 그대로예요. (부모 확인용으로 건너뛴 날 되돌릴 때)</p>
    <p class="note" style="text-align:left">초기화하면 블록, 건물, 동물, 기록이 모두 지워져요. 먼저 백업 파일을 저장해 두세요.</p>
    <div class="h2" style="margin-top:14px">🔑 비밀번호 바꾸기</div><div class="row" style="justify-content:flex-start"><input type="text" id="np" inputmode="numeric" maxlength="4" placeholder="새 4자리" style="width:140px"><button class="bk" id="npb">바꾸기</button></div>`;
  openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">👪 부모 화면</div>
    <div class="row" style="margin:0 0 12px">${tabs.map(([k, n]) => `<button class="bk ${k === tab ? 'y' : ''}" data-tab="${k}" style="min-height:40px;padding:4px 10px;font-size:16px">${n}</button>`).join('')}</div>${body}`);
  box.querySelector('[data-c]').onclick = () => { closeModal(); api.reload && api.reload(); };
  box.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => parent(b.dataset.tab));
  if (tab === 'remote' && api.sync) api.sync.bind(() => parent('remote'));
  const on = (id, f) => { const e = $(id); if (e) e.onchange = ev => { f(ev.target); save(); }; };
  const pos = (v, min, max) => { v = Math.round(+v); return isNaN(v) ? null : Math.max(min, Math.min(max, v)); };
  box.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { const t = b.dataset.pt, cur = String(R().pasT); let v; if (t === 'all') v = cur === 'all' ? '1' : 'all'; else { const set = new Set(cur === 'all' ? [] : cur.split(',').filter(Boolean)); set.has(t) ? set.delete(t) : set.add(t); v = [...set].sort((a, b) => a - b).join(',') || t; } S.rules = Object.assign({}, S.rules, { pasT: v }); save(); parent('set'); });
  if ($('#testGo')) $('#testGo').onclick = () => { location.href = location.pathname + (TEST ? '' : '?test=1'); };
  if ($('#peekBack')) $('#peekBack').onclick = async () => { if (!confirm('부모 확인으로 한 것을 모두 지우고 지오가 마지막으로 한 상태로 되돌릴까요?')) return; await peekRestore(); if (api.etest) api.etest.undoToday(); const dd = day(); ['ck', 'train', 'play', 'ext', 'extraSaid', 'wMis', 'ended', 'forceEnd', 'warn5', 'luckGot', 'luckPend', 'bonusOpen', 'gbPend', 'gbGot', 'gbRes', 'gbLater', 'vr'].forEach(k => delete dd[k]); dd.newStages = []; save(); frozen = true; if (api.sync && api.sync.push) { try { await api.sync.push(); } catch (e) {} } location.reload(); };
  if ($('#skipT')) $('#skipT').onclick = async () => { if (api.train.isDone()) return; if (!(await peekStart())) return; const st = api.train.state(); st.done = true; st.step = 99; const dd = day(); dd.ck = Object.assign(dd.ck || {}, { done: true, skip: true }); save(); toast('오늘 훈련을 통과 처리했어요. ✕를 누르면 월드가 열려요'); parent('set'); };
  on('#cur', t => { S.cur = +t.value; toast(`${CURR[S.cur].label}까지 열었어요`); });
  on('#pass', t => { const v = pos(t.value, 30, 100); if (v != null) S.pass = v; t.value = S.pass; });
  on('#npd', t => { const v = pos(t.value, 1, 99); if (v != null) S.newPerDay = v; t.value = S.newPerDay; });
  on('#goal', t => { const v = pos(t.value, 1, 9999); if (v != null) S.goal = v; t.value = S.goal; });
  on('#neg', t => S.opt.neg = t.checked); on('#spr', t => S.showPron = t.checked); on('#rate', t => S.rate = +t.value);
  on('#dn', t => S.dogName = t.value.trim().slice(0, 8) || '룽지');
  box.querySelectorAll('[data-r]').forEach(e => e.onchange = () => { const v = pos(e.value, 0, 9999); if (v == null) { e.value = R()[e.dataset.r]; return; } S.rules = Object.assign({}, S.rules, { [e.dataset.r]: v }); save(); });
  box.querySelectorAll('[data-vd]').forEach(e => e.onchange = () => { S.rules = Object.assign({}, S.rules, { [e.dataset.vd]: e.value }); save(); parent('rule'); });
  box.querySelectorAll('[data-day]').forEach(e => e.onchange = () => { const v = [...box.querySelectorAll('[data-day]')].filter(x => x.checked).map(x => x.dataset.day).join(''); S.rules = Object.assign({}, S.rules, { classDays: v }); save(); });
  box.querySelectorAll('[data-c2]').forEach(e => e.onchange = () => { S.rules = Object.assign({}, S.rules, { [e.dataset.c2]: e.checked ? 1 : 0 }); save(); });
  box.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => api.checkin.gallery(b.dataset.ph));
  box.querySelectorAll('[data-ext]').forEach(b => b.onclick = () => { const n = +b.dataset.ext; d.ext = n ? (d.ext || 0) + n : 0; save(); toast(n ? `오늘 +${n}분 연장했어요` : '연장을 취소했어요'); parent('rule'); });
  if ($('#fEnd')) $('#fEnd').onclick = () => { d.forceEnd = true; save(); toast('오늘 모험을 끝냈어요. ✕를 누르면 마무리 화면이 나와요'); parent('rule'); };
  if ($('#fUn')) $('#fUn').onclick = () => { d.forceEnd = false; d.ended = false; save(); toast('잠금을 풀었어요'); parent('rule'); };
  if ($('#rdef')) $('#rdef').onclick = () => { S.rules = {}; save(); toast('기본값으로 되돌렸어요'); parent('rule'); };
  if ($('#npb')) $('#npb').onclick = () => { const p = $('#np').value; if (/^\d{4}$/.test(p)) { S.pin = p; save(); toast('바꿨어요'); } else toast('숫자 4자리'); };
  if ($('#bk1')) $('#bk1').onclick = () => { const b = new Blob([JSON.stringify(S)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `지오월드_백업_${dkey()}.json`; document.body.appendChild(a); a.click(); a.remove(); };
  if ($('#bk2')) $('#bk2').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); if (!o || typeof o.blk !== 'object') throw 0; S = Object.assign(fresh(), o); save(); toast('불러왔어요!'); location.reload(); } catch (er) { toast('백업 파일이 아니에요'); } }; rd.readAsText(f); };
  if ($('#resetT')) $('#resetT').onclick = () => {
    openModal(`<div class="h2">오늘만 처음부터 할까요?</div><p>오늘의 수업 체크인, 훈련장, 게임 시간, 보너스가 처음 상태로 돌아가요.<br>블록·동물·가방·책 진도는 그대로예요.</p><div class="row"><button class="bk g" id="yesT">네, 오늘만 처음부터</button><button class="bk" id="noT">아니요</button></div>`);
    $('#noT').onclick = () => parent('data');
    $('#yesT').onclick = () => { const d = day(); ['ck', 'train', 'play', 'ext', 'extraSaid', 'wMis', 'ended', 'forceEnd', 'warn5', 'luckGot', 'luckPend', 'bonusOpen'].forEach(k => delete d[k]); d.newStages = []; save(); location.reload(); };
  };
  if ($('#reset')) $('#reset').onclick = () => {
    openModal(`<div class="h2">정말 처음부터 다시 할까요?</div><p>블록, 건물, 동물, 가방, 기록이 모두 지워지고 되돌릴 수 없어요.<br>책 진도와 비밀번호, 설정은 그대로 남아요.</p><div class="row"><button class="bk r" id="yes">네, 초기화</button><button class="bk" id="no">아니요</button></div>`);
    $('#no').onclick = () => parent('data');
    $('#yes').onclick = () => { resetAll(); location.reload(); };
  };
}
// 오늘 번 보너스 시간(분): 월드 영어 미션 N개마다 + 시간이 끝난 뒤 훈련장에서 말한 문장
function bonusMax() { const R_ = R(); return ({ wk: R_.rechargeMax, we: R_.rechargeMaxWe, vac: R_.rechargeMaxVac, vacwe: R_.rechargeMaxVacWe })[dayKind()] || 0; }
function bonusMin() { const R_ = R(), d = day(); if (!R_.rechargeOn) return 0; const n = Math.floor((d.wMis || 0) / Math.max(1, R_.bonusN)) + Math.floor((d.extraSaid || 0) / Math.max(1, R_.rechargeN)); return Math.min(bonusMax(), n * R_.rechargeMin); }
// 오늘 게임 시간 한도(분). 0 = 무제한
function inVac() { const R_ = R(), t = dkey(); return !!(R_.vacStart && R_.vacEnd && t >= R_.vacStart && t <= R_.vacEnd); }
function dayKind() { const we = [0, 6].includes(new Date().getDay()); return inVac() ? (we ? 'vacwe' : 'vac') : (we ? 'we' : 'wk'); }
// 🐷 저금통 = 영어 미션 보너스 + 🍀 행운 보너스. 기본 시간이 끝난 뒤(bonusOpen)에 한꺼번에 열려요
function jarMin() { return bonusMin() + (day().luckGot || 0) + (day().gbGot || 0) + (day().etGot || 0); }
// 🏖 방학 회차제: 하루를 짧은 회차 여러 번으로 (회차마다 게임 시간이 따로 · 저금통은 마지막 회차에)
function vacRM() {
  const R_ = R(); if (!inVac()) return null; if (dayKind() === 'vacwe' && !+R_.vacWeOn) return null;
  const max = Math.min(4, Math.max(0, +R_.vacRounds || 0)); if (max < 2) return null;
  const d = day(); d.vr = d.vr || { n: 1, p0: 0, gift: 0, plan: [], did: [], mini: [] };
  return { v: d.vr, max, last: d.vr.n >= max, min: Math.max(5, +R_.vacRoundMin || 20), brk: Math.max(10, +R_.vacBreak || 60), mode: R_.vacOpen === 'auto' ? 'auto' : 'mom' };
}
function gameLimit() {
  const R_ = R(), d = day(), k = dayKind(), rm = vacRM();
  if (rm) return rm.v.p0 + rm.min + (rm.last && d.bonusOpen ? jarMin() : 0) + (d.ext || 0);
  const base = ({ wk: R_.gameWk, we: R_.gameWe, vac: R_.gameVac, vacwe: R_.gameVacWe })[k];
  if (!base) return 0;
  return base + (d.bonusOpen ? jarMin() : 0) + (d.ext || 0);
}

const api = { preOf: t => SPK_PRE[t], vacRM, wordSay, audioBusy, isListening: () => LISTENING, TENSES17, TEST, testify, resetAllTest, jarMin, bonusMax, bonusMin, inVac, dayKind, addDays, parent, R, RULES, FOOD, gameLimit, skipped, sayBox, tileBoard, chunks, listen, toolCanvas, toolImg, TOOLS, TIERN, E, T, CURR, S, $, esc, shuf, dkey, sleep, josa, canvas16, img, ITEMS, MATOF, save, day, give, earn, isRust, rustIds, speak, stopAudio, toast, openModal, closeModal, openMission, openBoss, stageSeq, bag, renameDog, radioMenu, parentGate, paused: false, onChange: null, reload: null };
// 전체 초기화: 책 진도·비밀번호·설정·리모컨 연결은 남겨요
function resetAllTest() { localStorage.removeItem(KEY); }
function resetAll() { const keep = { cur: S.cur, pin: S.pin, goal: S.goal, opt: S.opt, pass: S.pass, newPerDay: S.newPerDay, rate: S.rate, showPron: S.showPron, dogName: S.dogName, pause: S.pause, rules: S.rules, fam: S.fam, cmdSeq: S.cmdSeq, mig1: 1, mig2: 1 }; S = Object.assign(fresh(), keep); save(); }
// 백업에서 되돌리기 (리모컨 연결은 지금 것을 유지)
function loadState(o) { const keep = { fam: S.fam, cmdSeq: S.cmdSeq }; S = Object.assign(fresh(), o, keep); save(); }
api.resetAll = resetAll; api.saveErr = () => saveErr; api.saveKB = () => Math.round(((localStorage.getItem(KEY) || '').length) / 1024);
api.allKB = () => { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (e) {} return Math.round(n / 1024); }; api.loadState = loadState;
Object.defineProperty(api, 'S', { get: () => S, set: v => { S = v; } });
// 👪 부모 확인용: 훈련 건너뛰기로 들어가기 직전의 지오 기록을 통째로 보관 → 오늘 초기화(또는 다음 날 첫 실행)에 그대로 되돌려요
// 부모가 바꾼 설정(학습·게임 규칙·비밀번호·리모컨 연결)은 남겨요
const PEEK_KEEP = ['cur', 'pin', 'goal', 'opt', 'pause', 'showPron', 'rate', 'pass', 'newPerDay', 'rules', 'dogName', 'fam', 'cmdSeq', 'backupT', 'passMig', 'mig1', 'mig2'];
const idb = (mode, fn) => new Promise((res, rej) => { const o = indexedDB.open('geoworld_peek', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error);
  o.onsuccess = () => { const tx = o.result.transaction('kv', mode), st = tx.objectStore('kv'), r = fn(st); tx.oncomplete = () => { res(r && r.result); o.result.close(); }; tx.onerror = () => rej(tx.error); }; });
async function peekStart() {   // 부모가 '건너뛰기' 누를 때 (오늘 처음 한 번만 보관)
  if (TEST || S.peekD === dkey()) return true;
  try { const snap = JSON.parse(JSON.stringify(S)); await idb('readwrite', st => st.put({ d: dkey(), t: Date.now(), data: snap }, 'peek')); S.peekD = dkey(); save(); return true; }
  catch (e) { toast('⚠ 지오 기록 보관에 실패했어요. 건너뛰기를 멈췄어요'); return false; }
}
async function peekRestore() {   // 보관본으로 되돌리기 → 저장 후 다시 불러오기
  if (TEST || !S.peekD) return false;
  let p = null; try { p = await idb('readonly', st => st.get('peek')); } catch (e) {}
  if (!p || !p.data) { delete S.peekD; save(); return false; }
  const keep = {}; PEEK_KEEP.forEach(k => { if (k in S) keep[k] = S[k]; });
  S = Object.assign(fresh(), p.data, keep); delete S.peekD; save();
  try { await idb('readwrite', st => st.delete('peek')); } catch (e) {}
  return true;
}
api.peekStart = peekStart; api.peekRestore = peekRestore; api.freeze = () => { frozen = true; };
// 다음 날 첫 실행: 어제 부모 확인으로 했던 건 모두 지우고 지오가 마지막으로 한 상태로
if (!TEST && S.peekD && S.peekD < dkey()) { api.restoring = true; peekRestore().then(ok => { frozen = true; location.reload(); }); }
return api;
})();
