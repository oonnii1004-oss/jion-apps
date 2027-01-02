// 지오월드 3D — 블록 마을에서 지오와 룽지가 걷고, 캐고, 쌓고, 영어로 모험해요
import * as THREE from './three.module.min.js';
const g = window.G, E = g.E, $ = s => document.querySelector(s);
// 🌍 지역: 초원(meadow)과 기차로 가는 다른 지역들. 지역마다 쌓은 블록이 따로 저장돼요
const REGION = g.S.region || 'meadow', MEADOW = REGION === 'meadow';
const VS = () => { if (MEADOW) return g.S.vox3d || (g.S.vox3d = {}); g.S.rvox = g.S.rvox || {}; return g.S.rvox[REGION] || (g.S.rvox[REGION] = {}); };

// ───────── 블록 ─────────
const SZ0 = 112, EXT = MEADOW && (g.TEST || !!g.R().playTown);   // 🎈 놀이 동네: 초원을 남쪽으로 넓혀요 (체험판 또는 부모 설정)
const SX = 112, SZ = EXT ? 168 : SZ0, SY = 26, CH = 14;
const B = { air: 0, grass: 1, dirt: 2, stone: 3, bedrock: 4, log: 5, leaves: 6, wood: 7, cobble: 8, brick: 9, glass: 10, furnace: 11, table: 12, ore: 13, sand: 14, copper: 15, iron: 16, gold: 17, diamond: 18, emerald: 19, train: 20, wool: 21, fence: 22, farmland: 23, water: 24, pot: 25, gate: 26, gateo: 27, torch: 28, bed: 29, chest: 30, door: 31, doort: 32, dooro: 33, doorot: 34, wool_r: 35, wool_o: 36, wool_y: 37, wool_g: 38, wool_b: 39, chair: 40, dtable: 41, bookshelf: 42, flowerpot: 43, painting: 44, lamp: 45, rug: 46, dogbed: 47, clock: 48, wflow: 49, wardrobe: 50, bugjar: 51, ladder: 52, wool_p: 53, wool_v: 54, wool_c: 55, wool_l: 56, wool_n: 57, wool_e: 58, sofa: 59, tv: 60, cushion: 61, plant: 62, curtain: 63, fridge: 64, stove: 65, sink: 66, bathtub: 67, basin: 68, mirror: 69, bunkbed: 70, toybox: 71, chandelier: 72, lights: 73, fountain: 74, swing: 75, mailbox: 76, stairs: 77, slab: 78, flowerbox: 79, rail: 80, prail: 81, wslide: 82, parasol: 83, sunbed: 84, ropeladder: 85, bridge: 86, zipline: 87, firepole: 88, hammock: 89, pulley: 90, scope: 91, birdhouse: 92, lantern: 93, flag: 94 };
const isWater = id => id === B.water || id === B.wflow;   // 💧 wflow = 흘러온 물
const BN = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
const NAMEKO = { ladder: '사다리', bugjar: '곤충 병', caterpillar: '애벌레', wardrobe: '옷장', grass: '잔디', dirt: '흙', stone: '돌', log: '통나무', leaves: '나뭇잎', wood: '나무', cobble: '조약돌', brick: '벽돌', glass: '유리', sand: '모래', copper: '구리', iron: '철', gold: '금', diamond: '다이아', emerald: '에메랄드', wool: '양털', furnace: '화로', table: '제작대', fence: '울타리', farmland: '밭', pot: '요리 냄비', gate: '울타리 문', gateo: '울타리 문', torch: '횃불', bed: '침대', chest: '상자', door: '문', doort: '문', dooro: '문', doorot: '문', wool_r: '빨간 양털', wool_o: '주황 양털', wool_y: '노란 양털', wool_g: '초록 양털', wool_b: '파란 양털', wslide: '워터슬라이드', parasol: '파라솔', sunbed: '선베드', shell: '조개껍데기', rod: '낚싯대', fish: '물고기', rail: '레일', prail: '가속 레일', minecart: '광산 수레', cupcake: '컵케이크', donut: '도넛', icecream: '아이스크림', pizza: '피자', sofa: '소파', tv: 'TV', cushion: '쿠션', plant: '큰 화분', curtain: '커튼', fridge: '냉장고', stove: '가스레인지', sink: '싱크대', bathtub: '욕조', basin: '세면대', mirror: '거울', bunkbed: '2층 침대', toybox: '장난감 상자', chandelier: '샹들리에', lights: '줄조명', fountain: '분수', swing: '그네', mailbox: '우편함', stairs: '계단', slab: '반 블록', flowerbox: '꽃상자', wool_p: '분홍 양털', wool_v: '보라 양털', wool_c: '하늘색 양털', wool_l: '연두 양털', wool_n: '갈색 양털', wool_e: '회색 양털', chair: '의자', dtable: '식탁', bookshelf: '책장', flowerpot: '화분', painting: '그림 액자', lamp: '램프', rug: '카펫', dogbed: '룽지 방석', clock: '시계' };
const TRANS = new Set([B.glass, B.leaves, B.fence, B.water, B.wflow, B.gate, B.gateo]);
const FENCEY = new Set([B.fence, B.gate, B.gateo]);   // 울타리·문은 블록 대신 기둥·가로대 모델로 그려요
const DOORS = new Set([B.door, B.doort, B.dooro, B.doorot]);
const FURN = ['chair', 'dtable', 'bookshelf', 'flowerpot', 'painting', 'lamp', 'rug', 'dogbed', 'clock', 'wardrobe', 'bugjar', 'ladder', 'sofa', 'tv', 'cushion', 'plant', 'curtain', 'fridge', 'stove', 'sink', 'bathtub', 'basin', 'mirror', 'bunkbed', 'toybox', 'chandelier', 'lights', 'fountain', 'swing', 'mailbox', 'stairs', 'slab', 'flowerbox', 'rail', 'prail', 'wslide', 'parasol', 'sunbed', 'ropeladder', 'bridge', 'zipline', 'firepole', 'hammock', 'pulley', 'scope', 'birdhouse', 'lantern', 'flag'];   // 🛋 가구
const FURNID = new Set(FURN.map(k => B[k]));
const MODELED = new Set([...FENCEY, ...DOORS, B.torch, B.bed, B.chest, ...FURNID]);   // 블록 대신 모델로 그리는 것들
[B.torch, B.bed, B.chest, ...DOORS, ...FURNID].forEach(id => TRANS.add(id));
// 아틀라스: 텍스처 목록
const TEXK = ['grasstop', 'grass', 'dirt', 'stone', 'bedrock', 'log', 'logtop', 'leaves', 'wood', 'cobble', 'brick', 'glass', 'furnace', 'tabletop', 'ore_diamond', 'sand', 'copper', 'iron', 'gold', 'diamond', 'emerald', 'train', 'wool', 'fence', 'fencetop', 'farmland', 'water', 'pottop', 'potside', 'wool_r', 'wool_o', 'wool_y', 'wool_g', 'wool_b', 'wool_p', 'wool_v', 'wool_c', 'wool_l', 'wool_n', 'wool_e'];
const TX = Object.fromEntries(TEXK.map((k, i) => [k, i]));
// 블록별 [위, 옆, 아래]
const FACES = {
  [B.wflow]: ['water'],
  [B.grass]: ['grasstop', 'grass', 'dirt'], [B.dirt]: ['dirt'], [B.stone]: ['stone'], [B.bedrock]: ['bedrock'], [B.log]: ['logtop', 'log', 'logtop'], [B.leaves]: ['leaves'],
  [B.wood]: ['wood'], [B.cobble]: ['cobble'], [B.brick]: ['brick'], [B.glass]: ['glass'], [B.furnace]: ['cobble', 'furnace', 'cobble'], [B.table]: ['tabletop', 'wood', 'wood'],
  [B.ore]: ['ore_diamond'], [B.sand]: ['sand'], [B.copper]: ['copper'], [B.iron]: ['iron'], [B.gold]: ['gold'], [B.diamond]: ['diamond'], [B.emerald]: ['emerald'], [B.train]: ['train', 'brick', 'brick'], [B.wool]: ['wool'], [B.fence]: ['fencetop', 'fence', 'fencetop'], [B.gate]: ['fence'], [B.gateo]: ['fence'], [B.wool_r]: ['wool_r'], [B.wool_o]: ['wool_o'], [B.wool_y]: ['wool_y'], [B.wool_g]: ['wool_g'], [B.wool_b]: ['wool_b'], [B.rail]: ['wood'], [B.prail]: ['wood'], [B.wslide]: ['wood'], [B.parasol]: ['wood'], [B.sunbed]: ['wood'], [B.sofa]: ['wood'], [B.tv]: ['wood'], [B.cushion]: ['wood'], [B.plant]: ['wood'], [B.curtain]: ['wood'], [B.fridge]: ['wood'], [B.stove]: ['wood'], [B.sink]: ['wood'], [B.bathtub]: ['wood'], [B.basin]: ['wood'], [B.mirror]: ['wood'], [B.bunkbed]: ['wood'], [B.toybox]: ['wood'], [B.chandelier]: ['wood'], [B.lights]: ['wood'], [B.fountain]: ['wood'], [B.swing]: ['wood'], [B.mailbox]: ['wood'], [B.stairs]: ['wood'], [B.slab]: ['wood'], [B.flowerbox]: ['wood'], [B.wool_p]: ['wool_p'], [B.wool_v]: ['wool_v'], [B.wool_c]: ['wool_c'], [B.wool_l]: ['wool_l'], [B.wool_n]: ['wool_n'], [B.wool_e]: ['wool_e'], [B.torch]: ['wood'], [B.bed]: ['wool'], [B.chest]: ['wood'], [B.door]: ['wood'], [B.doort]: ['wood'], [B.dooro]: ['wood'], [B.doorot]: ['wood'], [B.chair]: ['wood'], [B.dtable]: ['wood'], [B.bookshelf]: ['wood'], [B.flowerpot]: ['brick'], [B.painting]: ['wood'], [B.lamp]: ['wood'], [B.rug]: ['wool'], [B.dogbed]: ['wool'], [B.clock]: ['wood'], [B.farmland]: ['farmland', 'dirt', 'dirt'], [B.water]: ['water'], [B.pot]: ['pottop', 'potside', 'potside']
};
const faceTex = (id, f) => { const a = FACES[id]; return TX[a.length === 1 ? a[0] : f === 'top' ? a[0] : f === 'bottom' ? a[2] : a[1]]; };
function extraCanvas(k) {
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (k === 'grasstop') { for (let y = 0; y < 16; y++) for (let xx = 0; xx < 16; xx++) P(['#5BB33D', '#4FA334', '#6CC04A', '#57AA38'][Math.floor(r() * 4)], xx, y); }
  if (k === 'logtop') { P('#B8864B', 0, 0, 16, 16); x.strokeStyle = '#8A6234'; [7, 5, 3].forEach(rr => x.strokeRect(8 - rr, 8 - rr, rr * 2, rr * 2)); P('#6E4A22', 0, 0, 16, 1); P('#6E4A22', 0, 15, 16, 1); P('#6E4A22', 0, 0, 1, 16); P('#6E4A22', 15, 0, 1, 16); }
  if (k === 'furnace') { x.drawImage(g.canvas16('cobble'), 0, 0); P('#222', 4, 7, 8, 6); P('#FF8A00', 5, 9, 6, 4); P('#FFE14D', 6, 11, 4, 2); }
  if (k === 'tabletop') { x.drawImage(g.canvas16('wood'), 0, 0); P('#9A9A9A', 2, 2, 5, 2); P('#6E4420', 4, 4, 1, 4); P('#E5533D', 9, 3, 4, 4); P('#5E3B1A', 0, 7, 16, 1); P('#5E3B1A', 7, 0, 1, 16); }
  if (k === 'water') { for (let y = 0; y < 16; y++) for (let xx = 0; xx < 16; xx++) P(['#2F6FD0', '#3A7FE0', '#2A62C0', '#4A8CEA'][Math.floor(r() * 4)], xx, y); P('#8FC0FF', 3, 4, 4, 1); P('#8FC0FF', 9, 10, 4, 1); }
  if (k === 'pottop') { P('#3A3A3A', 0, 0, 16, 16); P('#5A5A5A', 0, 0, 16, 2); P('#5A5A5A', 0, 14, 16, 2); P('#5A5A5A', 0, 0, 2, 16); P('#5A5A5A', 14, 0, 2, 16); P('#E07A10', 3, 3, 10, 10); P('#FFB04A', 5, 5, 3, 2); P('#4FA334', 9, 8, 2, 2); }
  if (k === 'potside') { P('#4A4A4A', 0, 0, 16, 16); P('#6A6A6A', 0, 0, 16, 2); P('#2A2A2A', 0, 13, 3, 3); P('#2A2A2A', 13, 13, 3, 3); P('#5A5A5A', 2, 5, 12, 1); P('#FF8A00', 4, 14, 8, 2); }
  if (k === 'fencetop') { P('#A9793F', 2, 2, 3, 3); P('#A9793F', 11, 2, 3, 3); P('#A9793F', 2, 11, 3, 3); P('#A9793F', 11, 11, 3, 3); P('#8A6234', 0, 7, 16, 2); P('#8A6234', 7, 0, 2, 16); }
  if (k === 'train') { P('#F2C230', 0, 0, 16, 16); P('#B88A10', 0, 0, 16, 1); P('#B88A10', 0, 15, 16, 1); P('#fff', 7, 2, 2, 12); P('#fff', 2, 7, 12, 2); P('#E5533D', 6, 6, 4, 4); }
  return c;
}
function makeAtlas() {
  const c = document.createElement('canvas'); c.width = 16 * TEXK.length; c.height = 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  TEXK.forEach((k, i) => x.drawImage(['grasstop', 'logtop', 'furnace', 'tabletop', 'train', 'fencetop', 'water', 'pottop', 'potside'].includes(k) ? extraCanvas(k) : g.canvas16(k), i * 16, 0));
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ───────── 월드 생성 (같은 씨앗으로 항상 같은 마을 + 바뀐 블록만 저장) ─────────
const vox = new Uint8Array(SX * SY * SZ);
const idx = (x, y, z) => x + SX * (z + SZ * y);
const get = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? (y < 0 ? B.bedrock : B.air) : vox[idx(x, y, z)];
const setRaw = (x, y, z, v) => { if (x >= 0 && y >= 0 && z >= 0 && x < SX && y < SY && z < SZ) vox[idx(x, y, z)] = v; };
const CX = 56, CZ = 56, BASE = 8;
const OX = 28, OZ = 26;   // 예전 집터(28,30) → 새 집터(56,56)로 옮긴 거리
// 🗺 지역: 집터를 가운데 두고 사방에 동네가 있어요
const ZONES = [
  { id: 'home', name: '🏡 지오 집터', x: 56, z: 56, r: 15 },
  { id: 'bakery', name: '🍞 빵집 마을', x: 56, z: 20, r: 11 },
  { id: 'farm', name: '🌾 톰의 농장', x: 93, z: 58, r: 13 },
  { id: 'forest', name: '🪓 숲과 채석장', x: 19, z: 58, r: 12 },
  { id: 'lake', name: '🏞 호수', x: 58, z: 93, r: 12 },
  { id: 'sun', name: '🌻 해바라기 마을', x: 92, z: 92, r: 13 },
  { id: 'station', name: '🚂 지오역', x: 20, z: 92, r: 10 }
];
const CAVE_HILL = { x: 99, z: 16 };
const PATHS = ZONES.slice(1).map(zn => [CX, CZ, zn.x, zn.z]).concat([[CX, CZ, 88, 25]]);
const segDist = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz); };
const pathDist = (x, z) => Math.min(...PATHS.map(p => segDist(x, z, p)));
const zonePathDist = (x, z) => Math.min(...PATHS.slice(0, ZONES.length - 1).map(p => segDist(x, z, p)));   // 동굴 길은 빼고
const HCACHE = new Int16Array(SX * SZ).fill(-1);
let H_NEW = false; const TOWN_ROAD = [58, 100, 58, 150];
const height = (x, z) => {
  const ci = x + z * SX; if (x >= 0 && z >= 0 && x < SX && z < SZ && HCACHE[ci] >= 0) return HCACHE[ci];
  let k = 1; for (const zn of ZONES) k = Math.min(k, Math.max(0, Math.min(1, (Math.hypot(x - zn.x, z - zn.z) - zn.r) / 8)));
  k = Math.min(k, Math.max(0, Math.min(1, (pathDist(x, z) - 2) / 5)));
  const hills = 2.2 * Math.sin(x / 7) + 1.8 * Math.cos(z / 6) + 1.6 * Math.sin((x + z) / 11) + 2;
  const ext = H_NEW && z >= 104;   // 넓힌 땅은 새 가장자리 기준 + 놀이 동네·큰길은 평평하게
  if (ext) { const ox = Math.max(36 - x, x - 80, 0), oz = Math.max(116 - z, z - 146, 0), lx = Math.max(84 - x, x - 106, 0), lz = Math.max(106 - z, z - 160, 0); k = Math.min(k, Math.max(0, Math.min(1, (Math.hypot(lx, lz) - 1) / 6)), Math.max(0, Math.min(1, (Math.hypot(ox, oz) - 1) / 7)), Math.max(0, Math.min(1, (segDist(x, z, TOWN_ROAD) - 2) / 5))); }
  const edge = Math.max(0, 10 - Math.min(x, z, SX - 1 - x, (ext ? SZ : SZ0) - 1 - z)) / 10;
  const bump = Math.max(0, 1 - Math.hypot(x - CAVE_HILL.x, z - CAVE_HILL.z) / 17);
  const h = Math.min(SY - 6, BASE + Math.round(Math.max(0, k * hills + edge * edge * 7 + bump * 8)));
  if (x >= 0 && z >= 0 && x < SX && z < SZ) HCACHE[ci] = h; return h;
};
function tree(x, z) { const h = height(x, z); for (let y = 1; y <= 4; y++) setRaw(x, h + y, z, B.log); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 3; dy <= 4; dy++) if (Math.abs(dx) + Math.abs(dz) < 4 && get(x + dx, h + dy, z + dz) === B.air) setRaw(x + dx, h + dy, z + dz, B.leaves); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) setRaw(x + dx, h + 5, z + dz, B.leaves); }
const CAVE = { entrance: null, ends: [] }, FIELD_CHESTS = [], SIGNS = [];
const zoneOf = id => ZONES.find(z => z.id === id);
const nearZone = (x, z, pad) => ZONES.some(zn => Math.hypot(x - zn.x, z - zn.z) < zn.r + pad);
function generate() {
  if (!MEADOW) { try { if (REGION === 'sea') genSea(); else if (REGION === 'forest') genForest(); else genRegion(REGION); } catch (e) { console.error(e); g.S.region = null; g.save(); location.reload(); } return; }
  vox.fill(0); let s = 20261201; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ0; z++) {   // 원래 초원 (넓혀도 똑같이 만들어져요)
    const h = height(x, z);
    for (let y = 0; y <= h; y++) setRaw(x, y, z, y === 0 ? B.bedrock : y === h ? B.grass : y > h - 3 ? B.dirt : (r() < .03 ? [B.copper, B.iron, B.gold, B.diamond, B.emerald][Math.floor(r() * 5)] : B.stone));
    if (pathDist(x, z) < 1.3 && !nearZone(x, z, -3)) setRaw(x, h, z, B.dirt);   // 흙길
  }
  // 🏞 호수 (남쪽): 가운데는 깊고, 둘레는 모래
  const lk = zoneOf('lake');
  for (let x = lk.x - 12; x <= lk.x + 12; x++) for (let z = lk.z - 10; z <= lk.z + 10; z++) {
    const d = Math.hypot((x - lk.x) / 1.2, z - lk.z);
    if (d < 7) { setRaw(x, BASE, z, B.water); if (d < 4.5) { setRaw(x, BASE - 1, z, B.water); setRaw(x, BASE - 2, z, B.sand); } else setRaw(x, BASE - 1, z, B.sand); }
    else if (d < 8.6) setRaw(x, BASE, z, B.sand);
  }
  // 🌳 나무: 숲은 빽빽하게, 나머지 들판엔 드문드문
  const fz = zoneOf('forest'); let tries = 0, made = 0;
  while (made < 26 && tries++ < 400) { const a = r() * 6.283, d = 4 + r() * 9, x = Math.round(fz.x + Math.cos(a) * d), z = Math.round(fz.z + Math.sin(a) * d); if (x >= 17 && x <= 28 && z >= 50 && z <= 61) continue; if (get(x, height(x, z) + 1, z) || pathDist(x, z) < 3) continue; tree(x, z); made++; }
  tries = 0; made = 0;
  while (made < 22 && tries++ < 600) { const x = 6 + Math.floor(r() * (SX - 12)), z = 6 + Math.floor(r() * (SZ0 - 12)); if (nearZone(x, z, 3) || pathDist(x, z) < 4 || Math.hypot(x - CAVE_HILL.x, z - CAVE_HILL.z) < 14 || get(x, height(x, z) + 1, z)) continue; tree(x, z); made++; }
  [[22, 24], [35, 22], [20, 37], [37, 38], [14, 28], [44, 30]].forEach(([x, z]) => tree(x + OX, z + OZ));   // 집터 주변 나무 (예전 자리)
  // ⛰ 채석장 (숲 서쪽): 풀을 걷어낸 돌산
  for (let x = 2; x <= 11; x++) for (let z = 50; z <= 70; z++) { const h = height(x, z); if (h > BASE + 1) { setRaw(x, h, z, B.stone); setRaw(x, h - 1, z, B.stone); setRaw(x, h - 2, z, B.stone); } }
  // 🏡 집터: 훈련장 · 화로 · 제작대 · 광석 바위 · 연못 · 처음 밭 · 요리 냄비
  const hx = 20 + OX, hz = 31 + OZ;
  for (let x = hx; x < hx + 6; x++) for (let z = hz; z < hz + 5; z++) for (let y = BASE + 1; y <= BASE + 4; y++) { const wall = x === hx || x === hx + 5 || z === hz || z === hz + 4; if (wall) setRaw(x, y, z, y === BASE + 4 ? B.brick : B.cobble); }
  for (let x = hx - 1; x < hx + 7; x++) for (let z = hz - 1; z < hz + 6; z++) setRaw(x, BASE + 5, z, B.brick);
  setRaw(hx + 5, BASE + 1, hz + 2, B.air); setRaw(hx + 5, BASE + 2, hz + 2, B.air);
  setRaw(hx + 2, BASE + 2, hz, B.glass); setRaw(hx + 3, BASE + 2, hz + 4, B.glass);
  setRaw(hx + 7, BASE + 1, hz + 2, B.train);
  setRaw(CX + 3, BASE + 1, CZ - 4, B.furnace); setRaw(CX + 5, BASE + 1, CZ - 4, B.table);
  for (const [dx, dy, dz] of [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1], [0, 2, 0], [1, 2, 1], [0, 2, 1]]) setRaw(CX + 8 + dx, BASE + dy, CZ + 3 + dz, dy === 2 && dx === 0 && dz === 1 ? B.ore : B.cobble);
  setRaw(CX + 9, BASE + 2, CZ + 3, B.ore);
  for (let x = 38 + OX; x <= 41 + OX; x++) for (let z = 24 + OZ; z <= 27 + OZ; z++) if (!((x === 38 + OX || x === 41 + OX) && (z === 24 + OZ || z === 27 + OZ))) setRaw(x, BASE, z, B.water);
  for (let x = 38 + OX; x <= 40 + OX; x++) for (let z = 29 + OZ; z <= 31 + OZ; z++) setRaw(x, BASE, z, B.farmland);
  setRaw(CX + 1, BASE + 1, CZ - 4, B.pot);
  const house = (x0, z0, wall, roof, doorZ) => {
    for (let x = x0; x < x0 + 4; x++) for (let z = z0; z < z0 + 4; z++) for (let y = BASE + 1; y <= BASE + 3; y++) if (x === x0 || x === x0 + 3 || z === z0 || z === z0 + 3) setRaw(x, y, z, wall);
    for (let x = x0 - 1; x <= x0 + 4; x++) for (let z = z0 - 1; z <= z0 + 4; z++) setRaw(x, BASE + 4, z, roof);
    const dz = doorZ ? z0 + 3 : z0; setRaw(x0 + 1, BASE + 1, dz, B.air); setRaw(x0 + 1, BASE + 2, dz, B.air);
    setRaw(x0, BASE + 2, z0 + 1, B.glass); setRaw(x0 + 3, BASE + 2, z0 + 1, B.glass);
  };
  // 🍞 빵집 마을 (북쪽): 벤의 빵집 + 이웃집 + 우물
  // 벤의 빵집: 안에 들어갈 수 있는 큰 가게 (카운터 · 진열대 · 오븐)
  for (let x = 48; x <= 57; x++) for (let z = 9; z <= 17; z++) for (let y = BASE + 1; y <= BASE + 3; y++) if (x === 48 || x === 57 || z === 9 || z === 17) setRaw(x, y, z, B.wood);
  for (let x = 47; x <= 58; x++) for (let z = 8; z <= 18; z++) setRaw(x, BASE + 4, z, B.brick);
  setRaw(52, BASE + 1, 17, B.air); setRaw(52, BASE + 2, 17, B.air); setRaw(53, BASE + 1, 17, B.air); setRaw(53, BASE + 2, 17, B.air);   // 넓은 입구
  [[48, 12], [48, 15], [57, 12], [57, 15]].forEach(([x, z]) => setRaw(x, BASE + 2, z, B.glass)); setRaw(50, BASE + 2, 17, B.glass); setRaw(55, BASE + 2, 17, B.glass);
  for (let x = 50; x <= 55; x++) setRaw(x, BASE + 1, 13, B.wood);   // 카운터
  setRaw(56, BASE + 1, 10, B.furnace); setRaw(49, BASE + 1, 10, B.chest);
  house(59, 13, B.cobble, B.wood, true);
  for (let x = 55; x <= 57; x++) for (let z = 19; z <= 21; z++) setRaw(x, BASE + 1, z, (x === 56 && z === 20) ? B.air : B.cobble);
  setRaw(56, BASE, 20, B.water);
  // 🌾 톰의 농장 (동쪽): 농가 + 물길 옆 큰 밭
  house(98, 50, B.wood, B.wood, true);
  for (let x = 84; x <= 94; x++) for (let z = 60; z <= 68; z++) setRaw(x, BASE, z, z === 64 ? B.water : B.farmland);
  // 🪓 벨라의 작업장 (숲 안)
  house(21, 51, B.cobble, B.wood, true);
  for (const [x, z] of [[27, 52], [28, 52], [27, 53]]) setRaw(x, BASE + 1, z, B.cobble);
  // 🎁 들판 보물상자 (호숫가 · 숲속)
  FIELD_CHESTS.length = 0; for (const [x, z] of [[70, 99], [12, 46]]) { const y = height(x, z) + 1; setRaw(x, y, z, B.chest); FIELD_CHESTS.push([x, y, z]); }
  // ⛏ 동굴: 북동쪽 산 입구 → 땅속 굴 (광석이 많고 끝에 보물상자)
  CAVE.ends = [];
  let cs = 777; const cr = () => (cs = (cs * 16807) % 2147483647) / 2147483647;
  const ORES = [B.iron, B.iron, B.iron, B.copper, B.copper, B.copper, B.gold, B.gold, B.diamond, B.emerald];
  const carve = (px, py, pz, rr) => {
    for (let x = Math.floor(px - rr - 1); x <= px + rr + 1; x++) for (let y = Math.floor(py - rr - 1); y <= py + rr + 1; y++) for (let z = Math.floor(pz - rr - 1); z <= pz + rr + 1; z++) {
      if (y < 1 || x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue;
      if (y >= BASE - 1 && (nearZone(x, z, 3) || zonePathDist(x, z) < 3)) continue;   // 동네·길 땅(맨 위 2층)은 건드리지 않아요
      const dd = Math.hypot(x + .5 - px, y + .5 - py, z + .5 - pz), id = get(x, y, z);
      if (dd <= rr) { if (id !== B.bedrock) setRaw(x, y, z, B.air); }
      else if (dd <= rr + 1 && id === B.stone && cr() < .06) setRaw(x, y, z, ORES[Math.floor(cr() * ORES.length)]);
    }
  };
  const walk = (x, y, z, ang, steps, out) => {
    for (let i = 0; i < steps; i++) {
      carve(x, y, z, 1.45);
      const stp = .8; ang += (cr() - .5) * (y > 5.5 ? .15 : .5); x += Math.cos(ang) * stp; z += Math.sin(ang) * stp;
      if (y > 5.5) y -= .5;   // 한 걸음에 반 칸씩만 내려가요 (다시 걸어서 올라올 수 있게) else if (y > 3.5) y -= .35; else y += (cr() - .5) * .3; y = Math.max(2.5, y);
      if (x < 66 || x > 106 || z < 6 || z > 44) ang += Math.PI * .6;
      x = Math.max(64, Math.min(107, x)); z = Math.max(4, Math.min(46, z));
      if (out && i === Math.floor(steps / 2)) out.push([x, y, z, ang]);
    }
    return [x, y, z];
  };
  const ex = 89, ez = 24, eh = height(ex, ez); CAVE.entrance = [ex, eh, ez];
  const mids = [], e1 = walk(ex + .5, eh + .5, ez + .5, -Math.PI / 4, 75, mids);
  const e2 = walk(mids[0][0], mids[0][1], mids[0][2], mids[0][3] + Math.PI / 2, 34, null);
  const e3 = walk(mids[0][0], mids[0][1], mids[0][2], mids[0][3] - Math.PI / 2, 28, null);
  [e1, e2, e3].forEach(([x, y, z]) => { x = Math.floor(x); z = Math.floor(z); let fy = Math.floor(y); while (fy > 1 && !solid(get(x, fy - 1, z))) fy--; if (!get(x, fy, z)) { setRaw(x, fy, z, B.chest); CAVE.ends.push([x, fy, z]); } });
  genStation(height);
  // 🛒 지오 마트 (빵집 마을 남동쪽): 줄무늬 지붕 · 선반 2줄 · 계산대
  { const Y = BASE + 1;
    for (let x = 59; x <= 66; x++) for (let z = 22; z <= 28; z++) { setRaw(x, BASE, z, (x > 59 && x < 66 && z > 22 && z < 28) ? B.wood : B.cobble); for (let y = Y; y <= Y + 4; y++) setRaw(x, y, z, 0); }
    for (let x = 59; x <= 66; x++) for (let z = 22; z <= 28; z++) for (let y = Y; y <= Y + 2; y++) if (x === 59 || x === 66 || z === 22 || z === 28) setRaw(x, y, z, B.brick);
    for (let x = 58; x <= 67; x++) for (let z = 21; z <= 29; z++) setRaw(x, Y + 3, z, x % 2 ? B.wool_r : B.wool);
    [24, 25].forEach(z => { setRaw(59, Y, z, 0); setRaw(59, Y + 1, z, 0); }); [22.9, 27].forEach(() => {}); setRaw(59, Y + 1, 23, B.glass); setRaw(59, Y + 1, 27, B.glass); setRaw(66, Y + 1, 25, B.glass);
    for (let x = 62; x <= 65; x++) { setRaw(x, Y, 23, B.wood); setRaw(x, Y, 27, B.wood); }
    setRaw(61, Y, 23, B.wood); setRaw(65, Y + 2, 25, B.torch);
  }
  genFashion(); if (EXT) genExt(); clearGone();
  // 저장된 변경 적용 (마을 기본 건물을 부순 기록은 지우고 원래대로)
  const VSm = VS(); Object.entries(VSm).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); if (protAt(x, y, z)) { delete VSm[k]; return; } setRaw(x, y, z, v); });
}
// 🚂 지오역 (남서쪽): 승강장 + 지붕 + 터널로 이어지는 선로 (초원·다른 지역 모두 같은 자리)
function genStation(hf) { const Y = BASE + 1, RZ = 92;
    for (let x = 1; x <= 30; x++) { setRaw(x, BASE, RZ, B.cobble); for (let z = RZ - 1; z <= RZ + 1; z++) for (let y = Y; y <= Y + 2; y++) setRaw(x, y, z, 0); if (hf(x, RZ) >= Y + 3) for (let z = RZ - 1; z <= RZ + 1; z++) setRaw(x, Y + 3, z, B.stone); }
    for (let y = Y; y <= Y + 3; y++) { setRaw(9, y, RZ - 2, B.brick); setRaw(9, y, RZ + 2, B.brick); } for (let z = RZ - 2; z <= RZ + 2; z++) setRaw(9, Y + 3, z, B.brick);
    for (let y = Y; y <= Y + 2; y++) for (let z = RZ - 1; z <= RZ + 1; z++) setRaw(0, y, z, B.bedrock);
    for (let x = 13; x <= 27; x++) for (let z = 93; z <= 95; z++) setRaw(x, Y, z, B.cobble);
    [[13, 93], [20, 93], [27, 93], [13, 95], [27, 95]].forEach(([x, z]) => { setRaw(x, Y + 1, z, B.fence); setRaw(x, Y + 2, z, B.fence); });
    for (let x = 12; x <= 28; x++) for (let z = 93; z <= 96; z++) setRaw(x, Y + 3, z, B.wood);
    for (let x = 14; x <= 26; x++) for (let y = Y; y <= Y + 2; y++) setRaw(x, y, 96, (y === Y + 1 && x % 4 === 0) ? B.glass : B.brick);
  }
function setBlock(x, y, z, v) { const was = get(x, y, z); setBlock0(x, y, z, v); relightAt(x, z); if (isWater(was) || isWater(v) || [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, c]) => isWater(get(x + a, y + b, z + c)))) flowAt(x, y, z); }
function setBlock0(x, y, z, v) { if (MODELED.has(get(x, y, z)) || MODELED.has(v)) fenceDirty = true; setRaw(x, y, z, v); VS()[x + ',' + y + ',' + z] = v; g.save(); dirty(x, z); }

// ───────── 메쉬 (보이는 면만) ─────────
const DIRS = [
  { n: [1, 0, 0], f: 'side', c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], l: .8 }, { n: [-1, 0, 0], f: 'side', c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], l: .8 },
  { n: [0, 1, 0], f: 'top', c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], l: 1 }, { n: [0, -1, 0], f: 'bottom', c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], l: .55 },
  { n: [0, 0, 1], f: 'side', c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], l: .7 }, { n: [0, 0, -1], f: 'side', c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], l: .9 }
];
const NT = TEXK.length;
let scene, matO, matT, chunks = {};
function buildChunk(cx, cz) {
  const key = cx + ',' + cz; if (chunks[key]) { chunks[key].forEach(m => { scene.remove(m); m.geometry.dispose(); }); }
  const geo = [[], []].map(() => ({ p: [], u: [], c: [], i: [] }));
  for (let y = 0; y < SY; y++) for (let z = cz * CH; z < Math.min(SZ, cz * CH + CH); z++) for (let x = cx * CH; x < Math.min(SX, cx * CH + CH); x++) {
    const id = get(x, y, z); if (!id || MODELED.has(id)) continue;
    const tr = (id === B.glass || isWater(id)) ? 1 : 0, G_ = geo[tr];
    for (const d of DIRS) {
      const nb = get(x + d.n[0], y + d.n[1], z + d.n[2]);
      if (nb && !(TRANS.has(nb) && nb !== id && !(isWater(nb) && isWater(id)))) continue;
      const t = faceTex(id, d.f), u0 = t / NT, u1 = (t + 1) / NT, base = G_.p.length / 3;
      d.c.forEach(([a, b, cc]) => G_.p.push(x + a, y + b, z + cc));
      const uv = d.f === 'side' ? [[u0, 0], [u0, 1], [u1, 1], [u1, 0]] : [[u0, 0], [u1, 0], [u1, 1], [u0, 1]];
      uv.forEach(q => G_.u.push(...q)); { const ax = x + d.n[0], ay = y + d.n[1], az = z + d.n[2], sk = skyAt(ax, ay, az), fr = d.l * shade(sk), fg = d.l * shade(blkAt(ax, ay, az)), top = d.n[1] === 1 && sk >= 15 && !isWater(id) ? 1 : 0; for (let k = 0; k < 4; k++) G_.c.push(fr, fg, top); }
      G_.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  chunks[key] = geo.map((G_, n) => {
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(G_.p, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(G_.u, 2)); bg.setAttribute('color', new THREE.Float32BufferAttribute(G_.c, 3)); bg.setIndex(G_.i);
    const m = new THREE.Mesh(bg, n ? matT : matO); scene.add(m); return m;
  });
}
const dirtySet = new Set();
// ───────── 빛: 하늘빛 + 횃불빛 (동굴 안은 어둡고, 횃불 주변은 밝아요) ─────────
let light = new Uint8Array(SX * SY * SZ).fill(15);
const passL = id => !id || TRANS.has(id);
const keyOfIdx = i => `${i % SX},${Math.floor(i / (SX * SZ))},${Math.floor(i / SX) % SZ}`;
const lampOn = i => !(g.S.lampOff && g.S.lampOff[keyOfIdx(i)]);
function lightBFS(L, q, x0, x1, z0, z1) {
  const SXZ = SX * SZ;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], v = L[i]; if (v <= 1) continue;
    const x = i % SX, z = Math.floor(i / SX) % SZ, y = Math.floor(i / SXZ);
    for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const nx = x + a, ny = y + b, nz = z + c; if (nx < x0 || ny < 0 || nz < z0 || nx > x1 || ny >= SY || nz > z1) continue;
      const j = idx(nx, ny, nz); if (L[j] >= v - 1 || !passL(vox[j])) continue; L[j] = v - 1; q.push(j);
    }
  }
}
const isLamp = i => vox[i] === B.torch || ((vox[i] === B.lamp || vox[i] === B.chandelier || vox[i] === B.lights || vox[i] === B.lantern) && lampOn(i));
let blight = new Uint8Array(SX * SY * SZ);   // 🔥 횃불·램프 빛 (밤에도 밝아요) — light는 ☀ 하늘빛
function computeLight() {
  const L = new Uint8Array(SX * SY * SZ), K = new Uint8Array(SX * SY * SZ), q = [], k = [];
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) for (let y = SY - 1; y >= 0; y--) { const id = get(x, y, z); if (!passL(id)) break; const i = idx(x, y, z); L[i] = 15; q.push(i); }
  for (let i = 0; i < vox.length; i++) if (isLamp(i)) { K[i] = 14; k.push(i); }
  lightBFS(L, q, 0, SX - 1, 0, SZ - 1); lightBFS(K, k, 0, SX - 1, 0, SZ - 1);
  blight = K; return L;
}
function relight() { light = computeLight(); }
// 블록 하나가 바뀌면 그 주변(±16칸)만 빛을 다시 계산해요 (넓은 땅에서도 버벅이지 않게)
function relightAt(cx, cz) {
  const R = 16, x0 = Math.max(0, cx - R), x1 = Math.min(SX - 1, cx + R), z0 = Math.max(0, cz - R), z1 = Math.min(SZ - 1, cz + R);
  const old = new Map(), q = [], k = [];
  for (let y = 0; y < SY; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = idx(x, y, z); old.set(i, light[i] * 16 + blight[i]); light[i] = 0; blight[i] = 0; }
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = SY - 1; y >= 0; y--) { const id = get(x, y, z); if (!passL(id)) break; const i = idx(x, y, z); light[i] = 15; q.push(i); }
  for (let y = 0; y < SY; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = idx(x, y, z); if (isLamp(i)) { blight[i] = 14; k.push(i); } }
  for (let y = 0; y < SY; y++) for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) { if (x >= x0 && x <= x1 && z >= z0 && z <= z1) continue; if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const i = idx(x, y, z); if (light[i] > 1) q.push(i); if (blight[i] > 1) k.push(i); }
  lightBFS(light, q, x0, x1, z0, z1); lightBFS(blight, k, x0, x1, z0, z1);
  old.forEach((v, i) => { if (light[i] * 16 + blight[i] !== v) dirty(i % SX, Math.floor(i / SX) % SZ); });
}
const skyAt = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? 15 : light[idx(x, y, z)];
const blkAt = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? 0 : blight[idx(x, y, z)];
const lightAt = (x, y, z) => Math.max(skyAt(x, y, z), blkAt(x, y, z));
const shade = lv => .16 + .84 * Math.pow(lv / 15, 1.6);
let fenceDirty = true;
function dirty(x, z) { const a = Math.floor(x / CH), b = Math.floor(z / CH); dirtySet.add(a + ',' + b); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { const c = Math.floor((x + dx) / CH), d = Math.floor((z + dz) / CH); if (c >= 0 && d >= 0) dirtySet.add(c + ',' + d); }); }

// ───────── 캐릭터 (지오 · 룽지 · 코치) ─────────
function faceTexture(draw) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); draw((col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; }
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(mat) ? mat : mat);
const lam = col => new THREE.MeshLambertMaterial({ color: col });
function makeGirl() { return dressGirl(new THREE.Group(), look()); }   // 👗 옷·머리는 dressGirl (패션 거리)
function makeDog() {
  const root = new THREE.Group(), fur = lam(0xE0A85A), dark = lam(0xB97A33), light = lam(0xF6DDB0);
  const body = box(.36, .3, .62, fur); body.position.y = .42;
  const belly = box(.3, .08, .5, light); belly.position.y = .27;
  const face = faceTexture(P => { P('#E0A85A', 0, 0, 16, 16); P('#F6DDB0', 3, 8, 10, 8); P('#111', 3, 4, 2, 2); P('#111', 11, 4, 2, 2); P('#111', 7, 9, 2, 2); P('#E5533D', 7, 13, 2, 2); });
  const head = box(.34, .32, .32, [fur, fur, fur, fur, new THREE.MeshLambertMaterial({ map: face }), fur]); head.position.set(0, .66, .36);
  const earL = box(.08, .14, .06, dark), earR = earL.clone(); earL.position.set(-.13, .86, .32); earR.position.set(.13, .86, .32);
  const tail = box(.08, .08, .26, fur); tail.position.set(0, .6, -.36); tail.rotation.x = .7;
  const legs = [[-.12, .22], [.12, .22], [-.12, -.22], [.12, -.22]].map(([x, z]) => { const l = box(.1, .26, .1, dark); l.geometry.translate(0, -.13, 0); l.position.set(x, .27, z); return l; });
  root.add(body, belly, head, earL, earR, tail, ...legs);
  root.userData = { legs, tail, body, belly, head, ears: [earL, earR] }; return root;
}
function makeCoach() {
  const root = new THREE.Group(), skin = lam(0xF2C9A0);
  const face = faceTexture(P => { P('#F2C9A0', 0, 0, 16, 16); P('#111', 4, 7, 2, 2); P('#111', 10, 7, 2, 2); P('#8B5A2B', 4, 12, 8, 1); });
  const head = box(.5, .5, .5, [skin, skin, lam(0xE5533D), skin, new THREE.MeshLambertMaterial({ map: face }), skin]); head.position.y = 1.55;
  const cap = box(.54, .12, .62, lam(0xE5533D)); cap.position.set(0, 1.83, .06);
  const body = box(.5, .6, .3, lam(0x2E7BB0)); body.position.y = 1.0;
  const legs = box(.4, .7, .25, lam(0x2B2B2B)); legs.position.y = .35;
  root.add(head, cap, body, legs); return root;
}
const LABELS = [], _lp = new THREE.Vector3();
function makeLabel(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '28px Jua'; const w = Math.ceil(x.measureText(text).width) + 20; c.width = w; c.height = 40;
  x.font = '28px Jua'; x.fillStyle = 'rgba(255,248,231,.95)'; x.fillRect(0, 0, w, 40); x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, 37); x.fillStyle = '#2B2118'; x.textBaseline = 'middle'; x.fillText(text, 10, 21);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(w / 130, .31, 1); s.renderOrder = 10; LABELS.push(s); return s;
}

// ───────── 물리 ─────────
const solid = id => !!id && !isWater(id) && id !== B.gateo && id !== B.torch && id !== B.dooro && id !== B.doorot && id !== B.chair && id !== B.rug && id !== B.dogbed && id !== B.ladder && id !== B.cushion && id !== B.curtain && id !== B.mirror && id !== B.chandelier && id !== B.lights && id !== B.rail && id !== B.prail && id !== B.wslide && id !== B.ropeladder && id !== B.firepole && id !== B.hammock && id !== B.lantern && id !== B.flag && id !== B.pulley;
function collides(p, w, h) { const x0 = Math.floor(p.x - w), x1 = Math.floor(p.x + w), y0 = Math.floor(p.y), y1 = Math.floor(p.y + h), z0 = Math.floor(p.z - w), z1 = Math.floor(p.z + w); for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (solid(get(x, y, z)) || (fenceHi(get(x, y - 1, z)) && p.y < y + .5)) return true; return false; }
// 울타리·닫힌 문은 1.5칸 높이라 동물도 지오도 못 넘어요
const fenceHi = id => id === B.fence || id === B.gate;
function moveBody(b, dt, grav = 25) {
  b.vel.y -= grav * dt; if (b.vel.y < -30) b.vel.y = -30;
  b.ground = false; b.hitWall = false;
  for (const ax of ['x', 'z', 'y']) {
    const old = b.pos[ax]; b.pos[ax] += b.vel[ax] * dt;
    if (collides(b.pos, b.w, b.h)) { b.pos[ax] = old; if (ax === 'y') { if (b.vel.y < 0) b.ground = true; } else b.hitWall = true; b.vel[ax] = 0; }
  }
}

// ───────── 게임 ─────────
const S = g.S, R = () => g.R(), FOOD = g.FOOD;
if (!S.energy && S.energy !== 0) S.energy = 60;
if (S.hunger == null) S.hunger = 10;
const today0 = () => g.dkey();
// 🗺 넓은 초원으로 바뀔 때 (한 번만): 예전 땅에 놓은 블록·작물·상자 물건은 가방으로 돌려주고, 지오 동물은 새 집터로 데려와요
if (S.worldVer !== 2 && (S.vox3d || S.ani3d)) {
  const back = {}, add = (k, n) => { if (k) back[k] = (back[k] || 0) + (n || 1); };
  const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
  Object.entries(S.vox3d || {}).forEach(([key, v]) => {
    if (!v) return; const k = NAME[v];
    if (k === 'gateo') add('gate'); else if (k === 'dooro' || k === 'door') add('door'); else if (['doort', 'doorot', 'water', 'farmland', 'grass', 'bedrock', 'train', 'furnace', 'table', 'ore', 'pot'].includes(k)) {} else add(k);
    if (k === 'chest' && S.chests && S.chests[key]) Object.entries(S.chests[key]).forEach(([ik, n]) => add(ik, n));
  });
  Object.values(S.crops3d || {}).forEach(c => add({ wheat: 'seeds', carrot: 'carrot', potato: 'potato', beetroot: 'beet_seeds', pumpkin: 'pumpkin_seeds', melon: 'melon_seeds' }[c.k]));
  Object.entries(back).forEach(([k, n]) => { S.inv[k] = (S.inv[k] || 0) + n; });
  S.vox3d = {}; S.crops3d = {}; S.chests = {}; S.bp = null; S.built = []; S.home3d = null; S.px3d = null; S.caveLoot = 0; S.caveOpened = {}; S.fixStack = 1;
  S.ani3d = (S.ani3d || []).filter(d => d.mine).map(d => Object.assign(d, { x: CX + 6 + Math.random() * 6, y: BASE + 1.01, z: CZ + 8 + Math.random() * 4 }));
  S.wildDay = today0(); S.needWild = 1; S.migMsg = Object.values(back).reduce((a, b) => a + b, 0);
}
S.worldVer = 2;
if (!S.starter3d) { S.starter3d = 1; g.give('wheat', 6); g.give('carrot', 3); g.give('seeds', 6); g.give('apple', 3); g.give('fence', 8); g.save(); }
if (!S.starter3d3) { S.starter3d3 = 1; g.give('gate', 1); g.save(); }
if (!S.starter3d2) { S.starter3d2 = 1; g.give('beet_seeds', 3); g.give('pumpkin_seeds', 2); g.give('melon_seeds', 2); g.give('potato', 2); g.save(); }
const today = () => g.dkey();
let renderer, camera, girl, dog, coach, sun, clock = new THREE.Clock();
const P_ = { pos: new THREE.Vector3(CX + .5, BASE + 1.01, CZ + 6.5), vel: new THREE.Vector3(), w: .28, h: 1.7, ground: false };
const D_ = { pos: new THREE.Vector3(CX - 1, BASE + 1.01, CZ + 7), vel: new THREE.Vector3(), w: .25, h: .8, ground: false };
let yaw = 0, pitch = -.35, firstPerson = false, mode = 'mine', sel = null, locked = false;
const move = { x: 0, z: 0 }, keys = {};

function init() {
  if (g.TEST) { const d = g.day(); d.train = Object.assign(d.train || {}, { step: 99, done: true }); if (!d.train.v) d.train.v = g.train.curVerb().base; d.ck = Object.assign(d.ck || {}, { done: true, skip: true }); g.save(); }
  renderer = new THREE.WebGLRenderer({ antialias: false }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  $('#game').appendChild(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x87CEEB); scene.fog = new THREE.Fog(0x87CEEB, 34, 78);
  camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, .05, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, .9)); sun = new THREE.DirectionalLight(0xffffff, .8); sun.position.set(20, 40, 10); scene.add(sun);
  const atlas = makeAtlas();
  matO = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: .5 });
  matT = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, transparent: true, opacity: .9, depthWrite: false });
  [matO, matT].forEach(dayShader);
  generate(); light = computeLight();
  for (let cx = 0; cx < Math.ceil(SX / CH); cx++) for (let cz = 0; cz < Math.ceil(SZ / CH); cz++) buildChunk(cx, cz);
  girl = makeGirl(); dog = makeDog(); coach = makeCoach(); scene.add(girl, dog, coach); setTimeout(() => { try { pupInit(); } catch (e) { console.warn(e); } }, 600);
  coach.position.set(26.6 + OX, MEADOW ? BASE + 1 : -100, 31.6 + OZ); coach.rotation.y = Math.PI / 2;
  if (MEADOW) { const cl = makeLabel('🏋 훈련장 코치'); cl.position.set(26.6 + OX, BASE + 3.2, 31.6 + OZ); scene.add(cl);
  const hl = makeLabel('훈련장'); hl.position.set(23 + OX, BASE + 6.8, 33.5 + OZ); scene.add(hl); }
  nameTag();
  applyWear();
  { let PX = MEADOW ? S.px3d : (S.rpx || {})[REGION];
    if (PX && !(PX[0] > .3 && PX[0] < SX - .3 && PX[2] > .3 && PX[2] < SZ - .3 && PX[1] > .5)) PX = null;   // 🛟 세상 밖·땅 밑에 저장된 자리면 안전한 곳에서 시작
    if (!PX && !MEADOW) PX = STATION_SPAWN;
    if (PX) { P_.pos.set(PX[0], PX[1], PX[2]); try { popUp(); } catch (e) {} } }
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  if (MEADOW && !S.fixStack) { S.fixStack = 1; let n = 0; Object.keys(S.vox3d || {}).sort((p, q) => +q.split(',')[1] - +p.split(',')[1]).forEach(k => { const [x, y, z] = k.split(',').map(Number); if (FENCEY.has(get(x, y, z)) && FENCEY.has(get(x, y - 1, z))) { setBlock(x, y, z, B.air); n++; } }); if (n) { g.give('fence', n); g.save(); setTimeout(() => g.toast(`위로 쌓인 울타리 ${n}개를 가방에 돌려놨어요`), 1500); } }
  if (MEADOW) { initAnimals(); initCrops(); initVillage(); initBuild(); if (!goneK('bakery')) initBakery(); initJenny(); drawSnowmen(); if (!goneK('mart')) initMart(); initFashion(); if (EXT && !goneK('playground')) initPlayground(); initNB(); cartsInit(); goneSigns(); dragonInit(); initFreeButterflies(); jarNotice(); } else if (REGION === 'sea') { try { seaInit(); } catch (e) { console.error(e); } } else if (REGION === 'forest') { try { forestInit(); } catch (e) { console.error(e); } } else regionInit();
  if (!MEADOW) drawSnowmen();
  initEnv(); initStation(); initCoats(); initSnowBtn(); testBanner();
  if (S.arrive) { const ar = regionOf(S.arrive); delete S.arrive; g.save(); setTimeout(() => { g.toast(`🚉 ${ar.icon} ${ar.ko}에 도착했어요!`); dogSay(MEADOW ? '집에 왔다! 🏡' : `${ar.ko}다! 신기한 게 가득해 ✨`); }, 1200); }
  // ⛏ 동굴 입구 표지판 + 보물상자 채우기 (처음 한 번)
  if (MEADOW && CAVE.entrance) { const [ex, ey, ez] = CAVE.entrance, lab = makeLabel('⛏ 동굴 입구'); lab.position.set(ex + .5, ey + 3.2, ez + .5); scene.add(lab); }
  if (!S.fieldLoot) { S.fieldLoot = 1; S.chests = S.chests || {}; const fl = [{ emerald: 3, melon_seeds: 4, cookie: 4 }, { emerald: 3, iron: 3, apple: 5, torch: 4 }]; FIELD_CHESTS.forEach((p, i) => { S.chests[p.join(',')] = fl[i % 2]; }); g.save(); }
  if (S.migMsg != null) { const n = S.migMsg; delete S.migMsg; g.save(); setTimeout(() => g.toast(`🗺 초원이 4배 넓어졌어요!${n ? ` 예전에 놓은 블록 ${n}개는 가방에 돌려놨어요` : ''}`), 2500); }
  if (!S.caveLoot) { S.caveLoot = 1; S.chests = S.chests || {}; const loot = [{ diamond: 3, emerald: 4, gold: 3, cake: 1 }, { diamond: 2, emerald: 3, iron: 4, torch: 6 }, { emerald: 5, gold: 2, cookie: 6, diamond: 1 }]; CAVE.ends.forEach((p, i) => { S.chests[p.join(',')] = loot[i % 3]; }); g.save(); }
  if (!S.starter3d4) { S.starter3d4 = 1; g.give('torch', 6); g.save(); } scene.add(fenceGroup); rebuildFences();
  controls(); hud(); paintHot();
  g.onEarn = () => {
    S.energy = Math.min(R().energyCap, (S.energy || 0) + R().energyPer);
    if (g.train.active && g.train.isDone()) { const d = g.day(); d.extraSaid = (d.extraSaid || 0) + 1; }
    chips();
  };
  g.onChange = () => { hud(); paintHot(); };
  g.reload = () => location.reload();
  if (g.sync) g.sync.onCmd = () => { recheck(); hud(); };
  setInterval(() => { const pp = [P_.pos.x, P_.pos.y, P_.pos.z]; if (MEADOW) S.px3d = pp; else (S.rpx = S.rpx || {})[REGION] = pp; saveAnimals(); g.save(); }, 2000);
  setInterval(() => { chips(); checkBonus(); }, 500);
  $('#loading').style.display = 'none';
  locked = overLimit();
  if (MEADOW && jen() && !jen().wel2) jenWelcome(() => recheck()); else if (MEADOW && kidsOpen() && !kidsS().wel) kidsWelcome(() => recheck()); else if (MEADOW && nbArriving()) nbWelcome(nbArriving(), () => recheck()); else gateCheck();   // 🌻 새 친구 이사 소식은 게임을 열자마자 선물로
  if (!S.seen.hello && worldOpen()) { S.seen.hello = 1; setTimeout(() => dogSay('안녕! 나무를 눌러 영어 미션을 해 보자!'), 1500); }
  renderer.setAnimationLoop(loop);
}

// ── 오늘의 훈련 먼저 · 게임 시간이 끝나면 내일 또 ──
function gateCheck() {
  const gate = $('#gate'), ckOn = g.checkin.need(), trainOn = ckOn || !g.train.isDone();
  if (ckOn) {
    const nx = g.checkin.nextLesson();
    gate.innerHTML = `<div class="box"><div class="h2">📚 오늘의 수업 체크인</div><p>수업 듣고 <b>한 줄 적기</b>를 하면<br>🏋 훈련장이 열려요!</p><p class="note">다음 강의: ${g.esc(g.checkin.label(nx.u))} · LESSON ${nx.n} · ✏ 연속 ${S.wStreak || 0}일</p><div class="row"><button class="bk g" id="gStart" style="font-size:24px">▶ 체크인 시작</button></div><div class="row"><button class="bk" id="gParent">👪 부모</button></div></div>`;
  } else if (trainOn && g.etest && g.etest.isToday()) {
    const ip = g.day().etest && g.day().etest.qs;
    gate.innerHTML = `<div class="box"><div class="h2">📝 오늘은 영어 테스트날이에요!</div><p>오늘은 훈련장 대신 <b>테스트</b>를 봐요.<br>테스트를 마치면 <b>지오월드</b>가 열려요! (약 15~20분)</p><div class="row"><button class="bk g" id="gStart" style="font-size:24px">${ip ? '▶ 테스트 이어서 보기' : '▶ 테스트 시작'}</button></div><div class="row"><button class="bk" id="gParent">👪 부모</button></div></div>`;
  } else if (trainOn) {
    gate.innerHTML = `<div class="box"><div class="h2">🏋 오늘의 훈련장</div><p>매일 훈련을 먼저 끝내면<br><b>지오월드</b>가 열려요! (약 15~20분)</p><div class="row"><button class="bk g" id="gStart" style="font-size:24px">▶ 훈련 시작</button></div><div class="row"><button class="bk" id="gParent">👪 부모</button></div></div>`;
  } else if (locked && g.vacRM() && g.vacRM().v.wait && !g.vacRM().v.stop && !g.day().forceEnd) {
    const rm = g.vacRM(), v = rm.v, can = vacCanOpen(rm), known = vacGiftKnown(rm), pl = (v.plan || []).filter(p => p.r === v.n).slice(-1)[0];
    gate.innerHTML = `<div class="box"><div style="font:400 64px Jua">${can ? '🎉' : '🎁'}</div><div class="h2">${can ? pick1(V_OPEN) : known ? '🎁 선물 상자가 기다리고 있어요' : pick1(V_MAYBE)}</div>
      ${can ? `<p style="font:400 22px Jua">${v.n + 1 >= rm.max ? '🌟 오늘의 마지막 모험이 열렸어요!' : '모험이 한 번 더 열렸어요!'}</p><div class="row"><button class="bk g" id="gStart" style="font-size:24px">▶ 모험 출발!</button></div>`
        : (known ? `<p style="font:400 22px Jua"><b>${vTime(v.endAt + rm.brk * 60000)}</b> 이후 언제든지 열려요</p>` : '') + '<button id="gStart" style="display:none"></button>'}
      ${pl ? `<p class="note">지오의 계획: ${g.esc(pl.ko)}${pl.en ? ' · ' + g.esc(pl.en) : ''}</p>` : `<div class="row"><button class="bk y" id="gPlan">🐶 쉬는 동안 할 일 정하기</button></div>`}
      <p class="note">${pick1(V_REST)}</p><div class="row"><button class="bk" id="gParent">👪 부모</button></div></div>`;
  } else if (locked) {
    const d = g.day(), R_ = R(), can = R_.rechargeOn && !d.forceEnd && gameBonus() < g.bonusMax(), won = g.jarMin();
    const left = R_.rechargeN - ((d.extraSaid || 0) % Math.max(1, R_.rechargeN));
    gate.innerHTML = `<div class="box"><div class="h2">🌅 오늘 모험 끝!</div><p>${g.esc(S.dogName)}: "오늘도 재밌었어! 내일 또 놀자 🐶"</p>
      ${won ? `<p style="font:400 22px Jua">🐷 오늘 모은 보너스 <b>+${won}분</b></p>` : '<p class="note">내일은 영어 미션으로 🐷 저금통을 채워 봐요!</p>'}
      <p>오늘 말한 문장 <b>${d.said}</b>개 · 원어민과 평균 <b>${d.pN ? Math.round(d.pSum / d.pN) + '%' : '–'}</b>${S.best.speed3d ? ` · 스피드 런 최고 <b>${S.best.speed3d}초</b>` : ''}</p>
      ${can ? `<p class="note">훈련장에서 문장을 ${left}개 더 말하면 게임 시간 ${R_.rechargeMin}분이 충전돼요!</p><div class="row"><button class="bk g" id="gStart" style="font-size:22px">🏋 훈련장에서 더 말하기</button></div>` : `<p class="note">월드는 내일 다시 열려요. 훈련장은 계속 열려 있어요!</p><div class="row"><button class="bk g" id="gStart">🏋 훈련장</button></div>`}
      <div class="row"><button class="bk" id="gParent">👪 부모</button></div></div>`;
  }
  gate.classList.toggle('on', trainOn || locked);
  if (locked) { scene.background.set(0xF0915A); scene.fog.color.set(0xF0915A); } else { scene.background.set(0x87CEEB); scene.fog.color.set(0x87CEEB); }
  if (!gate.classList.contains('on')) return;
  if (ckOn) { $('#gStart').onclick = () => { gate.classList.remove('on'); g.checkin.run(() => { recheck(); }); waitClose(); }; $('#gParent').onclick = () => { gate.classList.remove('on'); g.parentGate(); waitClose(); }; return; }
  $('#gStart').onclick = () => { gate.classList.remove('on'); if (trainOn && g.etest && g.etest.isToday()) { g.etest.run(() => { recheck(); hud(); if (!locked) say('테스트 끝! 월드가 열렸어! 🎉'); }); return waitClose(); } g.train.run(() => { recheck(); hud(); if (!locked) say('월드가 열렸어! 나무를 눌러 영어 미션을 해 봐!'); }); waitClose(); };
  $('#gParent').onclick = () => { gate.classList.remove('on'); g.parentGate(); waitClose(); };
  if (locked && !trainOn && g.vacRM() && g.vacRM().v.wait) { if ($('#gStart')) $('#gStart').onclick = () => { gate.classList.remove('on'); vacStart(); waitClose(); }; if ($('#gPlan')) $('#gPlan').onclick = () => { gate.classList.remove('on'); vacPlanAsk(() => { g.closeModal(); gateCheck(); }); }; }
}
function waitClose() { const t = setInterval(() => { if (!document.getElementById('modal').classList.contains('on')) { clearInterval(t); recheck(); } }, 500); }
function recheck() { locked = overLimit(); gateCheck(); hud(); }
const worldOpen = () => g.train.isDone() && !locked && !g.checkin.need();

// ── 게임 시간 ──
function gameBonus() { return g.bonusMin(); }
// 보너스가 늘면 크게 축하 (기쁨을 따로따로 느끼게)
let lastBonus = null, lastMis = null;
function checkBonus() {
  const b = gameBonus(); if (lastBonus == null) { lastBonus = b; return; }
  { const wm = g.day().wMis || 0; if (lastMis != null && wm > lastMis) luckTry(); lastMis = wm; }   // 영어 미션을 통과한 순간 = 행운이 터질 때
  if (b > lastBonus) { const add = b - lastBonus; lastBonus = b; g.save(); jarFx(add); hud(); } else lastBonus = b;
}
function bonusFx(add) {
  const el = $('#bonusFx'); el.innerHTML = `🎉 보너스 +${add}분!<small>영어로 번 시간이야!</small>`; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  dogSay(`보너스 +${add}분! 최고야! 🎉`); if (girl) for (let i = 0; i < 3; i++) setTimeout(() => hearts({ b: { pos: P_.pos, h: 1.8 } }, 4), i * 200);
}
function bonusHint() { const R_ = R(), d = g.day(); if (!R_.rechargeOn || gameBonus() >= g.bonusMax()) return ''; const left = R_.bonusN - ((d.wMis || 0) % Math.max(1, R_.bonusN)); return `영어 미션 ${left}개 하면 🐷 +${R_.rechargeMin}분!`; }
function remainSec() { const lim = g.gameLimit(); return lim ? lim * 60 - (g.day().play || 0) : Infinity; }
function overLimit() { const d = g.day(); return !!d.forceEnd || (remainSec() <= 0 && !!d.ended); }
let grace = 0;
let vacGateK = '';
function tickTime(dt) {
  if (!g.train.isDone() || g.paused || document.hidden) return;
  const d = g.day();
  if (!locked && d.forceEnd) { locked = true; grace = 0; d.ended = true; g.save(); endScene(); return; }
  if (locked) {
    const rmw = g.vacRM(); if (rmw && rmw.v.wait && !d.forceEnd) { const k = rmw.v.stop ? 'stop' : vacCanOpen(rmw) ? 'open' : vacGiftKnown(rmw) ? 'gift' : 'maybe'; if (k !== vacGateK) { vacGateK = k; gateCheck(); } return; }   // 🏖 쉬는 시간 (골든벨·행운은 다음 회차에)
    if ((d.gbPend > 0 || GBR) && !d.forceEnd && !gbRun && !g.paused) { if (GBR) gbStart(true); else gbArrive(true); return; }   // 🔔 끝난 뒤에 온 골든벨
    if (d.luckPend > 0 && !d.forceEnd) {   // 🍀 끝난 뒤에 온 행운: 깜짝 보너스 게임
      const n = d.luckPend; d.luckGot = (d.luckGot || 0) + n; d.luckPend = 0; d.bonusOpen = true; d.ended = false; locked = false; grace = 0; g.save(); gateCheck(); hud();
      g.openModal(`<div class="h2" style="font-size:32px">🎉 깜짝 보너스 게임!</div><div style="font:400 60px Jua">🍀</div><p style="font:400 22px Jua">오늘 정말 잘해서 행운이 찾아왔어요!<br><b style="color:#E0A800;font-size:34px">+${n}분</b></p><div class="nav"><button class="bk g" id="lkGo" style="font-size:24px">▶ 더 놀기!</button></div>`);
      $('#lkGo').onclick = () => { g.closeModal(); dogSay('깜짝 보너스다! 🍀🐶'); }; sfx('ding'); return;
    }
    if (remainSec() > 0 && !d.forceEnd) { locked = false; d.ended = false; grace = 0; gateCheck(); } return;
  }
  d.play = (d.play || 0) + dt;
  const rm = g.vacRM();
  if (rm && !rm.last && !rm.v.stop) {   // 🏖 방학 회차 (마지막이 아니면 저금통 없이 회차 끝)
    const r = remainSec();
    if (r <= 300 && r > 0 && !d.warn5) { d.warn5 = 1; dogSay('5분 남았어! ⏰'); }
    if (r <= 0) { if (!grace) dogSay('이제 마무리할 시간이야! 1분 남았어'); grace += dt; if (grace >= 60) roundEnd(rm); } else grace = 0;
    return;
  }
  if (remainSec() <= 0 && !d.bonusOpen) {   // ⏰ 기본 시간 끝 → 🐷 저금통 열기
    d.bonusOpen = true; d.warn5 = 0; g.save(); hud();
    if (g.jarMin() > 0) return bonusReveal();
  }
  const r = remainSec();
  if (r <= 300 && r > 0 && !d.warn5) { d.warn5 = 1; lifeMoment('bye'); const h = bonusHint(); dogSay(h ? `5분 남았어! ${h}` : '5분 남았어! ⏰'); g.toast(`⏰ 5분 남았어요${h ? ' · ' + h : ''}`); }
  if (r <= 0) {
    if (!grace) { dogSay('이제 마무리할 시간이야! 1분 남았어'); g.toast(g.jarMin() ? '⏰ 1분 뒤 보너스 타임이 끝나요' : '⏰ 1분 뒤 오늘 모험이 끝나요 · 내일은 영어 미션으로 🐷 저금통을 채워 봐요'); }
    grace += dt;
    if (grace >= 60) { d.ended = true; locked = true; grace = 0; g.save(); endScene(); }
  } else grace = 0;
}
// ───────── 🏖 방학 회차제: 회차가 끝나면 쉬는 시간 → (선물이 오면) 다음 회차: 확인 → 📝 미니 테스트 → 모험 ─────────
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const V_GIFT = ['🎁 깜짝 선물! 오늘은 모험이 한 번 더 열려요!', '🎁 우와, 선물 도착! 모험이 한 번 더 있대!', '🐶 룽지가 선물을 물어 왔어! 모험 한 번 더!', '✨ 오늘 운이 좋은데? 모험이 또 열려요!', '🎉 짜잔! 오늘의 깜짝 선물은… 모험 한 번 더!'];
const V_MAYBE = ['🎁 할 일을 잘하고 있으면 깜짝 선물이 올지도 몰라!', '✨ 멋진 하루를 보내면 선물이 찾아올지도 몰라!', '🐶 룽지가 선물 상자를 찾는 중이야… 기대해 볼까?', '🌈 오늘 하루를 멋지게 보내면 좋은 일이 생길지도!'];
const V_OPEN = ['🎁 선물 상자가 열렸어요!', '🎉 짜잔! 모험이 또 열렸어요!', '✨ 기다린 보람이 있어! 모험 출발!', '🐶 룽지가 문을 열어 놨어! 가자!'];
const V_REST = ['물 한 잔 마시고 몸 쭉 펴기! 🙆', '눈도 쉬어 줘야 해! 먼 곳 보기 👀', '스트레칭 한 번 하자! 🤸', '창밖도 한 번 보고 오자! 🌤'];
const V_PLAN = [['📖', '책 읽기', "I'm going to read a book."], ['🎨', '그림 그리기', "I'm going to draw a picture."], ['🏃', '밖에서 놀기', "I'm going to play outside."], ['🐾', '단어 공부', "I'm going to study words."], ['🍎', '간식 먹기', "I'm going to eat a snack."]];
// ✏ 직접 쓴 계획 → 아는 낱말이 있으면 영어 문장으로 (사전에 없으면 한국어 그대로 저장)
const V_DICT = [
  [/원리셈|연산|수학|문제집|문제 ?풀/, "I'm going to do my math workbook."], [/숙제/, "I'm going to do my homework."], [/일기/, "I'm going to write in my diary."],
  [/한자/, "I'm going to study Chinese characters."], [/한국사|역사/, "I'm going to read a history book."], [/영어|단어|영단어/, "I'm going to study English words."],
  [/책|읽/, "I'm going to read a book."], [/그림|그리|색칠/, "I'm going to draw a picture."], [/만들|공작|종이접기|접기/, "I'm going to make something."],
  [/레고|블록/, "I'm going to play with Lego."], [/줄넘기/, "I'm going to jump rope."], [/자전거/, "I'm going to ride my bike."], [/킥보드/, "I'm going to ride my scooter."],
  [/축구|공놀이/, "I'm going to play soccer."], [/수영/, "I'm going to go swimming."], [/산책/, "I'm going to take a walk."], [/운동|스트레칭|체조/, "I'm going to exercise."],
  [/놀이터|밖|나가/, "I'm going to play outside."], [/피아노/, "I'm going to practice the piano."], [/노래/, "I'm going to sing a song."], [/춤/, "I'm going to dance."],
  [/간식|과자|먹/, "I'm going to eat a snack."], [/점심|밥/, "I'm going to eat lunch."], [/물/, "I'm going to drink some water."], [/우유/, "I'm going to drink some milk."],
  [/낮잠|잠|쉬/, "I'm going to take a nap."], [/샤워|씻/, "I'm going to take a shower."], [/양치/, "I'm going to brush my teeth."], [/청소|정리/, "I'm going to clean my room."],
  [/설거지|빨래|도와|심부름/, "I'm going to help my mom."], [/강아지|개|산책시/, "I'm going to play with my dog."], [/동생|누나|형|언니|오빠/, "I'm going to play with my sister."],
  [/친구/, "I'm going to play with my friend."], [/엄마/, "I'm going to talk with my mom."], [/아빠/, "I'm going to play with my dad."], [/보드게임|게임/, "I'm going to play a board game."], [/편지/, "I'm going to write a letter."]
];
function vacEnMatch(t) { for (const [re, en] of V_DICT) if (re.test(t)) return en; return ''; }
const vTime = ms => { const t = new Date(ms + 59999); return `${t.getHours() > 12 ? '오후 ' + (t.getHours() - 12) : t.getHours() === 12 ? '낮 12' : '오전 ' + t.getHours()}시 ${t.getMinutes()}분`; };
function vacGiftKnown(rm) { const v = rm.v; return rm.mode === 'auto' ? !v.stop : (v.gift || 0) >= v.n; }
function vacCanOpen(rm) { const v = rm.v; return v.wait && !g.day().forceEnd && !v.stop && vacGiftKnown(rm) && Date.now() >= v.endAt + rm.brk * 60000; }
function roundEnd(rm) {   // 회차 끝 (마지막 회차가 아니면)
  const d = g.day(), v = rm.v; v.wait = 1; v.endAt = Date.now(); vacGateK = ''; d.ended = true; locked = true; grace = 0; d.warn5 = 0; g.save();
  girl.rotation.x = 0; say('모험 한 판 끝! 🎒'); scene.background.set(0xF0915A);
  setTimeout(() => {
    const known = vacGiftKnown(rm), lastNext = v.n + 1 >= rm.max;
    g.openModal(`<div style="font:400 60px Jua">🎁</div><div class="h2" style="font-size:26px">${known ? pick1(V_GIFT) : pick1(V_MAYBE)}</div>
      ${known ? `<p style="font:400 21px Jua"><b>${vTime(v.endAt + rm.brk * 60000)}</b> 이후 언제든지 열려요${lastNext ? '<br>마지막 모험에는 🐷 저금통도 열려요!' : ''}</p>` : ''}
      <p class="note">${pick1(V_REST)}</p><div class="nav"><span></span><button class="bk g" id="veNx">다음 ▶</button></div>`);
    sfx(known ? 'magic' : 'ding'); $('#veNx').onclick = () => vacPlanAsk(() => { g.closeModal(); gateCheck(); });
  }, 1200);
}
function vacPlanAsk(done) {   // 🐶 쉬는 동안 뭐 할 거야? → 스스로 정하기 (I'm going to ~)
  const rm = g.vacRM(); if (!rm) return done();
  g.openModal(`<div class="h2">🐶 ${g.esc(S.dogName)}: "쉬는 동안 뭐 할 거야?"</div>
    <div style="display:flex;flex-direction:column;gap:6px;align-items:center">${V_PLAN.map((p, i) => `<button class="bk" data-vp="${i}" style="min-width:300px;font:700 20px 'Gowun Dodum'">${p[0]} ${g.esc(p[2])}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><input id="vpTx" placeholder="✏️ 직접 쓰기 (예: 원리셈 풀 거야)" style="font:400 19px 'Gowun Dodum';min-height:46px;width:280px;padding:4px 8px;border:3px solid #111;border-radius:8px"><button class="bk y" id="vpGo">적기</button></div>
    <div class="nav"><button class="bk" id="vpBk">◀ 이전</button><span></span></div>`);
  $('#vpBk').onclick = () => { g.closeModal(); gateCheck(); };
  let saved = false; const save = (ko, en) => { if (saved) return; saved = true; rm.v.plan = (rm.v.plan || []).concat([{ r: rm.v.n, ko, en, t: Date.now() }]); g.save(); };
  const sayIt = (ko, en) => { g.openModal(`<div class="h2">🗣 내 계획을 영어로!</div><div id="vpBox"></div>`); g.sayBox($('#vpBox'), { en, ko: '', pron: '', id: 'plan' }, { free: true, nextLabel: '◀ 다시 고르기', skip: () => vacPlanAsk(done), pass: () => { if (saved) return; save(ko, en); dogSay('좋은 계획이야! 🐶'); setTimeout(done, 900); } }); };
  document.querySelectorAll('#box [data-vp]').forEach(b => b.onclick = () => { const p = V_PLAN[+b.dataset.vp]; sayIt(`${p[0]} ${p[1]}`, p[2]); });
  $('#vpGo').onclick = () => { const t = $('#vpTx').value.trim(); if (!t) return say('할 일을 적어 줘! ✏️'); const en = vacEnMatch(t); if (en) return sayIt(t, en); save(t, ''); dogSay('멋진 계획이야! 🐶'); done(); };
}
function vacStart() {   // 다음 회차: 계획 돌아보기 → 미니 테스트 → 출발
  const rm = g.vacRM(); if (!rm || !vacCanOpen(rm)) return gateCheck();
  const v = rm.v, pl = (v.plan || []).filter(p => p.r === v.n).slice(-1)[0];
  const go = () => {
    const n = +R().vacMiniN || 0;
    const begin = () => { v.n++; v.p0 = (g.day().play || 0) / 60; v.wait = 0; v.cur = null; const d = g.day(); d.ended = false; d.warn5 = 0; locked = false; grace = 0; g.save(); gateCheck(); hud(); const last = v.n >= rm.max; dogSay(last ? '🌟 오늘의 마지막 모험! 저금통도 열려 있어! 🐶' : `${v.n}번째 모험 출발! 🐶`); sfx('magic'); };
    if (!n) return begin();
    v.cur = v.cur && v.cur.r === v.n ? v.cur : { r: v.n, st: {} }; g.save();
    g.etest.runMini(v.cur.st, n, R().vacMiniT || 'mix', res => { v.mini = (v.mini || []).concat([Object.assign({ r: v.n + 1, t: Date.now() }, res)]); g.save(); }, begin);
  };
  const open = () => { g.openModal(`<div style="font:400 64px Jua">🎉</div><div class="h2" style="font-size:28px">${pick1(V_OPEN)}</div><p style="font:400 21px Jua">${v.n + 1 >= rm.max ? '🌟 오늘의 마지막 모험!<br>' : `${v.n + 1}번째 모험이에요!<br>`}${+R().vacMiniN ? '📝 미니 테스트 5분만 하면 출발!' : ''}</p><div class="nav"><span></span><button class="bk g" id="voGo" style="font-size:22px">좋아! ▶</button></div>`); sfx('magic'); $('#voGo').onclick = go; };
  if (pl && !(v.did || []).some(x => x.t === pl.t)) {   // 🐶 "책 다 읽었어?" 스스로 돌아보기 (벌칙 없음)
    g.openModal(`<div class="h2">🐶 ${g.esc(S.dogName)}: "아까 정한 거 했어?"</div><p style="font:700 22px 'Gowun Dodum'">${g.esc(pl.ko)}${pl.en ? `<br><span style="font-size:18px">${g.esc(pl.en)}</span>` : ''}</p>
      <div class="row"><button class="bk g" id="vdY" style="font-size:22px">Yes, I did! 😊</button><button class="bk" id="vdN" style="font-size:22px">Not yet.</button></div>`);
    const rec = ok => { v.did = (v.did || []).concat([{ t: pl.t, r: pl.r, ok }]); g.save(); g.speak(ok ? 'Yes, I did!' : 'Not yet.'); dogSay(ok ? '정말 멋져! 🐶' : '괜찮아, 다음에 하면 돼! 🐶'); setTimeout(open, 900); };
    $('#vdY').onclick = () => rec(1); $('#vdN').onclick = () => rec(0); return;
  }
  open();
}
function endScene() { girl.rotation.x = 0; say('오늘 모험 끝!'); dogSay('내일 또 놀자 🐶'); setTimeout(gateCheck, 1800); scene.background.set(0xF0915A); }

// ── 조작: 왼쪽 조이스틱 · 오른쪽 드래그 시점 · 짧게 톡 = 행동 ──
function controls() {
  // 왼쪽 아래 고정 조이스틱 (마인크래프트 태블릿판처럼). 나머지 화면은 둘러보기 · 톡 · 꾹
  const joy = $('#joy'), look = $('#look'), knob = $('#knob');
  let jid = null;
  const jset = e => { const r = joy.getBoundingClientRect(), M = r.width / 2 - 20; let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const L = Math.hypot(dx, dy); if (L > M) { dx *= M / L; dy *= M / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; move.x = dx / M; move.z = dy / M; };
  joy.addEventListener('pointerdown', e => { if (g.paused) return; jid = e.pointerId; joy.setPointerCapture(e.pointerId); jset(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jset(e); });
  const jend = e => { if (e.pointerId !== jid) return; jid = null; move.x = move.z = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
  let tap = null;
  // 오른쪽 화면: 짧게 톡 = 누르기(미션·동물·작물·놓기) · 꾹 누르기 = 블록 캐기 · 끌기 = 둘러보기
  // 왼쪽 조이스틱 쪽은 톡 해도 아무 일 없어요 (걷다가 실수로 캐지 않게)
  const ring = $('#ring'); let holdTimer = null;
  const cancelHold = () => { clearTimeout(holdTimer); holdTimer = null; ring.style.display = 'none'; ring.classList.remove('go'); };
  const tapStart = e => {
    tap = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, held: false };
    if (mode !== 'mine' || g.paused) return;
    ring.style.left = (e.clientX - 30) + 'px'; ring.style.top = (e.clientY - 30) + 'px';
    holdTimer = setTimeout(() => { ring.style.display = 'block'; void ring.offsetWidth; ring.classList.add('go');
      holdTimer = setTimeout(() => { if (tap) { tap.held = true; action(tap.x, tap.y, true); } cancelHold(); }, 450); }, 150);
  };
  const tapEnd = e => { const t = tap; cancelHold(); tap = null; if (t && t.id === e.pointerId && !t.held && performance.now() - t.t < 300 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12) action(e.clientX, e.clientY, false); };
  let lid = null, lx = 0, ly = 0;
  look.addEventListener('pointerdown', e => { if (g.paused) return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; look.setPointerCapture(e.pointerId); tapStart(e); });
  look.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 12) { cancelHold(); tap.held = true; } yaw -= (e.clientX - lx) * .006; pitch = Math.max(-1.3, Math.min(1.2, pitch - (e.clientY - ly) * .005)); lx = e.clientX; ly = e.clientY; });
  const lend = e => { if (e.pointerId !== lid) return; lid = null; tapEnd(e); };
  look.addEventListener('pointerup', lend); look.addEventListener('pointercancel', lend);
  $('#kJ').onpointerdown = e => { e.preventDefault(); jHeld = true; jump(); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => { $('#kJ').addEventListener(ev, () => jHeld = false); $('#kD').addEventListener(ev, () => dHeld = false); });
  $('#kD').onpointerdown = e => { e.preventDefault(); dHeld = true; };
  addEventListener('keyup', e => { if (e.code === 'Space') jHeld = false; if (e.code === 'ShiftLeft') dHeld = false; });
  $('#kM').onclick = () => { mode = mode === 'mine' ? 'place' : 'mine'; paintHot(); };
  $('#kV').onclick = () => { firstPerson = !firstPerson; $('#cross').style.display = firstPerson ? 'block' : 'none'; say(firstPerson ? '1인칭 시점!' : '3인칭 시점!'); };
  addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space' && !e.repeat) { jHeld = true; jump(); } if (e.code === 'ShiftLeft') dHeld = true; });
  addEventListener('keyup', e => { keys[e.code] = false; });
}
let flying = false, jHeld = false, dHeld = false, lastJ = 0, air = 10, airShow = -1;
function setFly(on) {
  flying = on; P_.vel.y = 0; lastJ = 0; $('#kD').style.display = on ? '' : 'none';   // 켜고 바로 누르는 건 '두 번'으로 안 세요
  if (on) { say('🕊 하늘을 날아요! ⤒ 위로 · ⤓ 아래로 · 점프 두 번 = 내려오기'); if (!S.seen.fly) { S.seen.fly = 1; g.save(); dogSay('우와, 날았다! 땅에 닿으면 다시 걸어요 🐶'); } }
}
function jump() {
  if (g.paused) return;
  const now = performance.now(), dbl = now - lastJ < 380; lastJ = now;
  if (flying) { if (dbl) { setFly(false); say('🪂 내려가요!'); } return; }
  const held = holding();
  if (held && B[held] && !MODELED.has(B[held]) && P_.ground && worldOpen()) return pillar(held);   // 블록을 들고 점프 = 발밑에 쌓고 올라가기
  if (P_.ground && stuck()) {   // 구덩이에 빠지면 블록을 안 골라도 알아서 쌓고 올라가요
    const k = ['dirt', 'cobble', 'stone', 'sand', 'wood', 'log', 'brick', 'wool', 'glass', 'fence', 'copper', 'iron'].find(k => S.inv[k] > 0);
    if (k) return pillar(k, true);
    return say('블록이 없어! 🏠 버튼을 누르면 집으로 가요');
  }
  if (P_.ground) P_.vel.y = potionOn('jump') || SPX.frog > 0 ? 12.5 : 8.6;
  else if (dbl && R().flyOn && worldOpen() && !inWater()) setFly(true);
}
// 사방이 두 칸 이상 막혀 있으면 구덩이에 빠진 것
function stuck() { const x = Math.floor(P_.pos.x), y = Math.floor(P_.pos.y + .05), z = Math.floor(P_.pos.z); return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => solid(get(x + a, y + 1, z + b))); }
function pillar(k, rescue) {
  const x = Math.floor(P_.pos.x), y = Math.floor(P_.pos.y + .05), z = Math.floor(P_.pos.z);
  if (S.energy <= 0 && !rescue) return say('곡괭이가 지쳤어! 영어 미션으로 충전해요');
  if (get(x, y, z) || solid(get(x, y + 2, z))) return say('위가 막혀 있어!');
  if (animalIn(x, y, z)) return say('동물이 밑에 있어!');
  P_.pos.set(x + .5, y + 1.01, z + .5); P_.vel.set(0, 0, 0);
  S.inv[k]--; if (!rescue) S.energy--; setBlock(x, y, z, B[k]); swing(); hud(); paintHot(); say(rescue ? `${g.ITEMS[k] || k} 쌓고 올라왔어! ⬆ 한 번 더!` : '한 칸 올라왔어! ⬆');
}

// ── 블록 고르기 (화면 위치 → 블록) ──
const ray = new THREE.Raycaster();
function aim(sx, sy) { const nd = new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1); ray.setFromCamera(firstPerson ? new THREE.Vector2(0, 0) : nd, camera); }
function pick() {
  const o = ray.ray.origin.clone(), d = ray.ray.direction.clone();
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
  const st = [Math.sign(d.x), Math.sign(d.y), Math.sign(d.z)], tD = [Math.abs(1 / d.x), Math.abs(1 / d.y), Math.abs(1 / d.z)];
  const tM = [(st[0] > 0 ? x + 1 - o.x : o.x - x) * tD[0], (st[1] > 0 ? y + 1 - o.y : o.y - y) * tD[1], (st[2] > 0 ? z + 1 - o.z : o.z - z) * tD[2]];
  let n = [0, 0, 0];
  // 3인칭: 카메라와 지오 사이에 있는 블록은 무시 (카메라가 블록 속에 들어가도 터치가 막히지 않게)
  const skipT = firstPerson ? 0 : Math.max(0, camera.position.distanceTo(new THREE.Vector3(P_.pos.x, P_.pos.y + 1.55, P_.pos.z)) - .8);
  for (let i = 0; i < 120; i++) {
    const id = get(x, y, z), tNow = Math.max(tM[0] - tD[0], tM[1] - tD[1], tM[2] - tD[2]);
    const skip = (i > 0 && tNow < skipT) || (i === 0 && !firstPerson) || (pickPlace && id === B.fence && n[1] === 1);   // 블록을 놓을 땐 울타리 윗면은 통과해서 뒤의 땅을 골라요 (울타리가 위로 쌓이지 않게)
    if (id && !skip && (!isWater(id) || pickWater)) { const dist = Math.hypot(x + .5 - P_.pos.x, y + .5 - (P_.pos.y + 1), z + .5 - P_.pos.z); return { x, y, z, id, n, dist, t: Math.min(...tM) }; }
    if (tM[0] < tM[1] && tM[0] < tM[2]) { x += st[0]; tM[0] += tD[0]; n = [-st[0], 0, 0]; } else if (tM[1] < tM[2]) { y += st[1]; tM[1] += tD[1]; n = [0, -st[1], 0]; } else { z += st[2]; tM[2] += tD[2]; n = [0, 0, -st[2]]; }
    if (y < 0 || y >= SY + 5) break;
  }
  return null;
}
let pickWater = false, pickPlace = false;
const holding = () => mode === 'place' && sel && (sel === 'hoe' ? S.tools.hoe > 0 : S.inv[sel] > 0) ? sel : null;
let holdHint = 0;
function action(sx, sy, hold) {
  if (g.paused) return;
  aim(sx, sy);
  if (ray.intersectObject(coach, true).length) return openTraining();
  const holdBlock = !!(holding() && B[holding()]);   // 블록을 들고 있으면 룽지·동물을 지나 땅을 눌러요
  const dogHit = ray.intersectObject(dog, true)[0], aniHit = ray.intersectObjects(animals.map(a_ => a_.m), true)[0];   // 룽지와 동물이 겹치면 더 가까운 쪽
  if (lifeCur && dogHit) return lifeConvo(lifeCur);   // 💬 룽지가 말을 걸었을 땐 룽지를 누르면 대답 카드
  if (!holdBlock && holding() !== 'shears' && dogHit && !(aniHit && aniHit.distance < dogHit.distance)) { const hf = holding(); if (hf && FOOD[hf] && worldOpen()) return feedDog(hf); return dogMenu(); }
  if (!holdBlock && hitPup()) return worldOpen() ? pupTap() : gateCheck();   // 🐶 강아지
  if (locked || !g.train.isDone()) { gateCheck(); return; }
  const dp = hitDrop(); if (dp) return pickDrop(dp);
  if (holding() === 'snowball' || smParts.length) { pickWater = pickPlace = false; const h0 = pick(); if (snowAction(h0, hold, sx, sy, true)) return; }
  { const mk = hitMart(); if (mk) return martTap(mk); }
  { const fs = MEADOW && hitFashion(); if (fs) return fashionTap(fs); }
  { const ct = MEADOW && hitCart(); if (ct) return cartTap(ct); }
  { const pg = MEADOW && EXT && hitPG(); if (pg) return pgTap(pg); const kd = MEADOW && EXT && hitKids(); if (kd) return kidsTap(kd); }
  if (!(broom && broom.dragon) && hitDragon()) return dragonTap();
  if (!MEADOW && REGION === 'magic') { const mp = hitMagicPlus(); if (mp) return magicPlusTap(mp); const kp = hitKeeper(); if (kp != null) return keeperTap(kp); const yd = hitYard(); if (yd != null) return feedYard(yd); }
  if (REGION === 'forest') { const bgf = hitBug(); if (bgf != null && !(holding() && B[holding()] != null)) return fCatch(bgf); const fk = hitForest(); if (fk) return forestTap(fk); }
  if (REGION === 'sea') { const sk = hitSea(); if (sk) return seaTap(sk); if (holding() === 'rod') { const pt = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(BASE + 1)), new THREE.Vector3()); if (pt && isWater(get(Math.floor(pt.x), BASE, Math.floor(pt.z)))) return fishCast({ x: Math.floor(pt.x), z: Math.floor(pt.z) }); } }
  if (REGION === 'magic') { const th = hitTreasure(); if (th === 'board') return boardTap(); if (th === 'x') return digX(); if (th === 'chest') return thChest.m.position.distanceTo(P_.pos) > 9 ? say('✨ 보물 상자에 더 가까이 가자!') : openThChest(); }
  if (REGION === 'magic') { const st = hitStudent(); if (st != null) return talkStudent(st); const bg = hitBug(); if (bg != null) return catchBug(bg); if (cauldron && ray.intersectObject(cauldron, true).length) return P_.pos.distanceTo(cauldron.position) > 5 ? say('마법 솥에 가까이 가자 🧪') : (ghostOn() ? ghostWho(t => say('🦉 Luna: ' + t)) : potionClass()); }
  if (REGION === 'magic' && hitLuna()) { if (Math.hypot(P_.pos.x - lunaG.position.x, P_.pos.z - lunaG.position.z) > 6) return say('루나에게 가까이 가자!'); if (ghostOn()) return ghostWho(t => say('🦉 Luna: ' + t)); return lunaMenu(); }
  if (hitTrain()) { if (P_.pos.distanceTo(new THREE.Vector3(20, BASE + 1, 93)) > 9) return say('기차역으로 가까이 가자!'); return worldMap(); }
  const dsp = hitDisplay(); if (dsp) { const ben = villagers.find(v => v.v.id === 'ben'); if (P_.pos.distanceTo(new THREE.Vector3(53, BASE + 1, 14)) > 7) return say('빵집 안으로 들어가자!'); if (ghostOn()) return ghostWho(t => say('👻 ' + t)); return orderItem(ben, VSHOP.ben.find(s_ => s_.k === dsp)); }
  const vl = hitVillager(); if (vl) { if (vl.b.pos.distanceTo(P_.pos) > 6) return say('조금 더 가까이 가자!'); if (ghostOn()) return ghostWho(vl.v.id === 'jenny' ? t => { jenBubble(t); jenSayT = 3; } : NBF[vl.v.id] ? t => nbSay(vl.v.id, t, 3) : t => say(`${vl.v.name || ''}: ${t}`), vl.v.id === 'jenny' ? 'jen_' : NBF[vl.v.id] ? vl.v.id + '_' : '');
    return vl.v.id === 'jenny' ? talkJenny(vl) : NBF[vl.v.id] ? talkNB(vl.v.id, vl) : talkVillager(vl); }
  const an = holdBlock ? null : hitAnimal(); if (an) return tapAnimal(an);
  const held = holding();
  pickWater = held === 'bucket' || held === 'sponge'; pickPlace = !!(held && B[held]); const h = pick(); pickWater = pickPlace = false; window.__lastAct = { h: h && [h.x, h.y, h.z, h.id, h.n.join(''), +h.dist.toFixed(1)], held, mode };
  const ck = hitCrop() || (h && h.id === B.farmland && h.n[1] === 1 && S.crops3d[h.x + ',' + (h.y + 1) + ',' + h.z] ? h.x + ',' + (h.y + 1) + ',' + h.z : null);
  if (ck) { const [cx, cy, cz] = ck.split(',').map(Number); if (Math.hypot(cx + .5 - P_.pos.x, cz + .5 - P_.pos.z) > 6) return say('조금 더 가까이 가자!'); return tapCrop(ck); }
  if (h && h.dist <= 6.5) {
    if (held === 'hoe' && (h.id === B.grass || h.id === B.dirt) && !get(h.x, h.y + 1, h.z)) { if (S.energy <= 0) return say('곡괭이가 지쳤어! 영어 미션으로 충전해요'); S.energy--; setBlock(h.x, h.y, h.z, B.farmland); swing(); hud(); return say('밭을 갈았어! 씨앗을 심어 봐 🌱'); }
    if (held === 'hoe') return say('잔디나 흙을 눌러서 밭을 갈아요');
    if (SEED2CROP[held] && h.id === B.farmland) return plant(h, held);
    if (held === 'sponge' && (isWater(h.id) || isWater(get(h.x + h.n[0], h.y + h.n[1], h.z + h.n[2])))) { swing(); return spongeSoak(h); }
    if (held === 'bucket') { if (h.id === B.wflow) { swing(); setBlock(h.x, h.y, h.z, 0); S.inv.bucket--; g.give('water_bucket'); g.save(); sel = 'water_bucket'; paintHot(); say('💧 흘러온 물을 떴어요! 물이 다시 차면 처음 부은 물을 떠 보거나 🧽 스펀지를 써요'); return; } if (h.id === B.water) { S.inv.bucket--; g.give('water_bucket'); g.save(); paintHot(); sel = 'water_bucket'; paintHot(); return say('물을 떴어! 💧 밭 옆에 부어 봐요'); } return say('연못 물을 눌러서 떠요'); }
    if (held === 'water_bucket') { const x = h.x + h.n[0], y = h.y + h.n[1], z = h.z + h.n[2]; if (get(x, y, z) && get(x, y, z) !== B.wflow) return; setBlock(x, y, z, B.water); S.inv.water_bucket--; g.give('bucket'); g.save(); sel = 'bucket'; paintHot(); swing(); return say('물을 부었어! 근처 작물이 2배 빨리 자라요'); }
  }
  if (held && held.startsWith('potion_')) return drinkPotion(held);
  if (held && held.startsWith('candy_')) return eatCandy(held);
  if (held === 'owl_treat') return feedPet();
  if (held === 'minecart') { if (!MEADOW) return say('🛒 수레는 초원 마을에서 놓을 수 있어요'); if (h && isRail(h.id)) { if (carts.some(c => c.x === h.x && c.y === h.y && c.z === h.z)) return say('여기엔 벌써 수레가 있어요'); S.inv.minecart--; cartAdd(h.x, h.y, h.z); paintHot(); g.speak('The minecart is on the rail!'); return say('🛒 수레를 레일에 올렸어요! 수레를 누르면 타요'); } return say('🛒 수레는 레일 위에 놓아요'); }
  if (held && !B[held]) { if (SEED2CROP[held] && !FOOD[held]) return say('괭이로 간 밭(갈색 줄무늬 땅)을 눌러서 심어요'); if (FOOD[held]) return smNo && smParts.length ? say(smNo) : eat(held); if (!h) return; }
  if (!h) { window.__why = 'nopick'; return; }
  if (h.id === B.train) return openTraining();
  if (h.dist > 6.5) return say('조금 더 가까이 가자!');
  if (h.id === B.pot) return potMenu(h);
  if ((h.id === B.gate || h.id === B.gateo) && !hold) return toggleGate(h);
  if (DOORS.has(h.id) && !hold) {
    if (MEADOW && JF.mode === 'visit' && JF.vk === 'home' && jenA && jenA.b.pos.distanceTo(new THREE.Vector3(h.x + .5, h.y, h.z + .5)) < 3.5) return jfVisitTap();   // 🚪 제니가 문 밖에서 똑똑
    if (MEADOW) { const kn = NB_IDS.find(id => NBF[id].st && NBF[id].st.mode === 'knock' && NBF[id].A.b.pos.distanceTo(new THREE.Vector3(h.x + .5, h.y, h.z + .5)) < 3.5); if (kn) return nbKnockAnswer(kn); }
    if (MEADOW && friendDoorTap(h)) return;
    return toggleDoor(h);
  }
  if (h.id === B.chest && !hold && REGION === 'sea' && h.x === WRECK[0] + 1 && h.z === WRECK[1]) return thChestTap();
  if (h.id === B.chest && !hold) return chestMenu(h);
  if (h.id === B.bed && !hold) return useBed(h);
  if (FURNID.has(h.id) && !hold) return furnTap(h);
  if (h.id === B.furnace) return furnaceMenu(h);
  if (h.id === B.table) return tableMenu(h);
  if (h.id === B.ore) return missionThen('💎 광석 캐기', pct => reward(h, g.shuf(['gold', 'diamond', 'emerald', 'iron', 'copper'])[0], pct));
  if (h.id === B.log && mode === 'mine' && REGION === 'forest' && VS()[`${h.x},${h.y},${h.z}`] !== B.log) { finnSpeak("We don't cut big trees!"); return say('🌳 숲의 나무는 베지 않아요! 땅에 떨어진 🪵 잔가지를 주워 써요'); }
  if (h.id === B.log && mode === 'mine') return missionThen('🌳 나무 베기', pct => chopTree(h, pct));
  if (mode === 'mine') {
    if (h.id === B.bedrock) return;
    if (jenOwn(h.x, h.y, h.z)) return say('제니가 지은 거야! 부수면 안 돼요 🙅');
    { const pr = protAt(h.x, h.y, h.z); if (pr) return say(`🛡 여긴 ${pr.ko}예요! 부수면 안 돼요. 지오 땅에 지어 봐요 🏗`); }
    lastWork = performance.now();
    if (!hold) { if (holdHint++ < 3) say('블록은 꾹 눌러야 캐져요 ⛏'); return; }
    if (S.energy <= 0) return say(`곡괭이가 지쳤어! 영어 미션으로 충전해요 (문장 1개 = 블록 ${R().energyPer}개)`);
    const hard = [B.stone, B.cobble, B.brick, B.copper, B.iron, B.gold, B.diamond, B.emerald].includes(h.id);
    if (hard && !(S.tools && S.tools.pick)) return say('돌은 곡괭이가 있어야 캘 수 있어! 제작대에서 만들어요');
    if (DOORS.has(h.id)) { const bot = (h.id === B.door || h.id === B.dooro) ? h.y : h.y - 1; setBlock(h.x, bot + 1, h.z, B.air); setBlock(h.x, bot, h.z, B.air); }
    if (h.id === B.chest) { const key = h.x + ',' + h.y + ',' + h.z, box_ = (S.chests || {})[key]; if (box_) { Object.entries(box_).forEach(([k, n]) => g.give(k, n)); delete S.chests[key]; say('상자 안의 물건을 가방에 담았어!'); } }
    setBlock(h.x, h.y, h.z, B.air); S.energy--;
    if (FURNID.has(h.id)) { const k = fkey(h.x, h.y, h.z); if (S.tfood && S.tfood[k]) { g.give(S.tfood[k]); delete S.tfood[k]; } ['rot', 'flower', 'paint', 'lampOff', 'rugc', 'fcol', 'tvOn', 'curtOpen', 'stoveOn'].forEach(m => { if (S[m]) delete S[m][k]; }); }
    const item = DOORS.has(h.id) ? 'door' : (h.id === B.gate || h.id === B.gateo) ? 'gate' : (h.id === B.grass || h.id === B.farmland) ? 'dirt' : h.id === B.stone ? 'cobble' : BN[h.id]; g.give(item); g.wordSay(ENN[item] || item); { const c = cnt(); c.mine[item] = (c.mine[item] || 0) + 1; }
    if (h.id === B.grass || h.id === B.dirt) { const r = Math.random(), f = [[.3, 'seeds'], [.37, 'carrot'], [.44, 'potato'], [.49, 'beet_seeds'], [.52, 'pumpkin_seeds'], [.55, 'melon_seeds']].find(([p]) => r < p); if (f) { g.give(f[1]); say(`${g.ITEMS[f[1]]} 발견!`); } }
    if (h.id === B.leaves && Math.random() < .2) { g.give('apple'); say('사과 발견! 🍎'); }
    g.save(); swing(); burst(h, h.id); hud(); paintHot(); if (S.bp) drawGhosts();
  } else {
    if (!held || !B[held]) return say(held ? '동물을 눌러 먹이를 줘요' : '아래에서 놓을 블록을 골라요');
    if (S.energy <= 0) return say('곡괭이가 지쳤어! 영어 미션으로 충전해요');
    const x = h.x + h.n[0], y = h.y + h.n[1], z = h.z + h.n[2];
    { const pr = protAt(x, y, z); if (pr) return say(`🛡 여긴 ${pr.ko}예요! 지오 땅에 지어 봐요 🏗`); }
    lastWork = performance.now();
    if (get(x, y, z) && get(x, y, z) !== B.wflow) return say('거긴 이미 채워져 있어요. 빈 땅을 눌러요!');
    if (FENCEY.has(B[held]) && FENCEY.has(get(x, y - 1, z))) return say('울타리 위에는 쌓을 수 없어요. 땅을 눌러요!');
    if (animalIn(x, y, z)) return say('동물이 있는 곳엔 놓을 수 없어요!');
    const pb = { x0: P_.pos.x - P_.w, x1: P_.pos.x + P_.w, y0: P_.pos.y, y1: P_.pos.y + P_.h, z0: P_.pos.z - P_.w, z1: P_.pos.z + P_.w };
    if (x + 1 > pb.x0 && x < pb.x1 && z + 1 > pb.z0 && z < pb.z1 && y + 1 > pb.y0 && y < pb.y1) { if (MODELED.has(B[held])) return say(`지오가 서 있는 곳엔 ${g.ITEMS[held]}을 놓을 수 없어요. 한 칸 옆을 눌러요!`); if (y <= P_.pos.y + .4 && !solid(get(Math.floor(P_.pos.x), y + 2, Math.floor(P_.pos.z))) && !solid(get(Math.floor(P_.pos.x), y + 3, Math.floor(P_.pos.z)))) { P_.pos.y = y + 1.01; P_.vel.y = 0; } else return say('머리 위가 막혀서 발밑엔 못 놓아요. 한 칸 옆을 눌러요!'); }
    if (held === 'door') { if (get(x, y + 1, z) || animalIn(x, y + 1, z)) return say('문은 2칸 높이라 위가 비어 있어야 해요'); if (x + 1 > pb.x0 && x < pb.x1 && z + 1 > pb.z0 && z < pb.z1 && y + 2 > pb.y0 && y < pb.y1) return say('한 칸 옆을 눌러요!'); S.inv.door--; S.energy--; setBlock(x, y, z, B.door); setBlock(x, y + 1, z, B.doort); swing(); hud(); paintHot(); bpCheck(); return; }
    if (held === 'torch' && !solid(get(x, y - 1, z))) return say('횃불은 바닥 위에 세워요');
    if (FURN.includes(held)) {   // 가구: 지오 쪽을 보게 놓고, 처음엔 영어 단어 고르기
      const hang = held === 'chandelier' || held === 'lights', rl = held === 'ropeladder' || held === 'firepole', brg = held === 'bridge';
      if (brg && !(solid(get(x, y - 1, z)) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => solid(get(x + a, y, z + b)) || get(x + a, y, z + b) === B.bridge))) return say('🌉 흔들 다리는 바닥이나 다른 다리·블록 옆에 이어 놓아요');
      if (!brg && (rl ? !(solid(get(x, y + 1, z)) || solid(get(x, y - 1, z)) || get(x, y + 1, z) === B[held] || get(x, y - 1, z) === B[held] || solid(get(x + 1, y, z)) || solid(get(x - 1, y, z)) || solid(get(x, y, z + 1)) || solid(get(x, y, z - 1))) : hang ? !solid(get(x, y + 1, z)) : (!solid(get(x, y - 1, z)) && !(held === 'ladder' && get(x, y - 1, z) === B.ladder)))) return say(rl ? `${g.ITEMS[held]}은 벽·천장·바닥 옆에 달아요` : hang ? `${g.ITEMS[held]}은 천장 바로 아래 칸에 달아요 (위에 블록이 있어야 해요)` : held === 'ladder' ? '사다리는 바닥이나 사다리 위에 놓아요' : '가구는 바닥 위에 놓아요');
      const a = Math.atan2(P_.pos.x - (x + .5), P_.pos.z - (z + .5)), r = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4;
      return wordQuiz(held, () => { if (get(x, y, z) || !(S.inv[held] > 0)) return; (S.rot = S.rot || {})[fkey(x, y, z)] = r; (S.fcol = S.fcol || {})[fkey(x, y, z)] = Math.floor(Math.random() * FCOL.length); S.inv[held]--; S.energy--; setBlock(x, y, z, B[held]); swing(); hud(); paintHot(); bpCheck(); cozyCheck(); jtipCheck(held); say(`${enOf(held)}! 🛋`); });
    }
    if (held === 'torch') did('torch');
    S.inv[held]--; S.energy--; setBlock(x, y, z, B[held]); swing(); hud(); paintHot(); bpCheck(); jenReact('build');
    if (held === 'chest' && !S.seen.chest) { S.seen.chest = 1; dogSay('상자를 톡 누르면 물건을 넣어 둘 수 있어!'); }
    if (held === 'bed' && !S.seen.bed) { S.seen.bed = 1; dogSay('침대를 톡 누르면 🏠 집 버튼이 여기로 바뀌어!'); }
  }
}
// 영어 미션: 스테이지 순서대로 (2D와 같은 진행). 순서가 보스면 돌 골렘, 다 했으면 복습
let warnedNew = false;
function missionThen(label, onPass, onSkip) {
  const vs = E.verbsOpen(S); let v = vs.find(w => !(S.stg[w.base] && S.stg[w.base].done));
  let m = null, st = null;
  if (v) {
    st = S.stg[v.base];
    if (!st || !st.started) {
      const d = g.day();
      if (d.newStages.length >= S.newPerDay) { st = null; if (!warnedNew) { warnedNew = true; g.toast('오늘 새 스테이지는 다 열었어요! 오늘은 복습 미션이에요'); } }
      else { st = S.stg[v.base] = { started: true, i: 0, seq: g.stageSeq(v), boss: false, stars: 0 }; d.newStages.push(v.base); g.save(); }
    }
    if (st) {
      m = st.seq[st.i];
      if (m && m.k === 'boss') return bossFight(v, st);
      if (!m) { m = null; st = null; }
    }
  }
  if (!m) { const w = g.shuf(vs)[0]; m = { k: 'review', id: `${w.base}|a|s|${1 + Math.floor(Math.random() * 17)}` }; }
  g.openMission(m, label, (ok, pct) => { if (ok) { if (st) { st.i++; } const d = g.day(); if (worldOpen()) d.wMis = (d.wMis || 0) + 1; g.save(); onPass(pct || 90); checkBonus(); } else onSkip && onSkip(); hud(); });
}
function bossFight(v, st) {
  g.toast(`👑 돌 골렘 등장! ${v.base} 스테이지 마지막 시험`);
  g.openBoss(v, () => { chips(); }, (stars, sec) => {
    st.done = true; st.stars = stars; g.save(); hud();
    g.toast(`🏆 ${v.base} 스테이지 완료! 별 ${'⭐'.repeat(stars)}`);
    setTimeout(() => smallGift(v, () => bigGiftCheck(v)), 600);
  });
}
function reward(h, item, pct) { luckTry(); setTimeout(() => g.wordSay('Wow!'), 300); const n = 2 + (pct >= 98 ? 1 : 0); g.give(item, n); g.save(); swing(); burst(h, B[item] || h.id); say(`${NAMEKO[item] || g.ITEMS[item]} +${n}!`); hud(); paintHot(); }
function chopTree(h, pct) {
  did('log');
  let n = 0, leaves = 0; const seen = new Set(), q = [[h.x, h.y, h.z]];
  while (q.length && n < 40) { const [x, y, z] = q.pop(), k = x + ',' + y + ',' + z; if (seen.has(k)) continue; seen.add(k); const id = get(x, y, z); if (id !== B.log && id !== B.leaves) continue; if (id === B.log) n++; else leaves++; setRaw(x, y, z, B.air); if (!S.vox3d) S.vox3d = {}; S.vox3d[k] = 0; dirty(x, z); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => q.push([x + a, y + b, z + c])); }
  const wood = n * 2 + (pct >= 98 ? 2 : 0), apples = leaves ? 1 + Math.floor(Math.random() * 2) : 0;
  g.give('wood', wood); if (apples) g.give('apple', apples); if (Math.random() < .6) g.give('seeds', 1 + Math.floor(Math.random() * 2));
  relightAt(h.x, h.z); g.save(); swing(); burst(h, B.log); say(`나무 +${wood}${apples ? ` · 사과 +${apples} 🍎` : ''}`); hud(); paintHot();
}
function openTraining() { if (g.checkin.need()) { gateCheck(); return; } if (g.etest && g.etest.isToday() && !g.train.isDone()) { gateCheck(); return; } if (g.train.isDone()) { g.toast(locked && R().rechargeOn ? '훈련장에서 말하면 게임 시간이 충전돼요!' : '오늘 훈련은 끝났어요! 한 번 더 하면 곡괭이가 충전돼요'); } g.day().train = Object.assign(g.train.state(), g.train.isDone() ? { step: 0, done: true } : {}); $('#gate').classList.remove('on'); g.train.run(() => { recheck(); }); waitClose(); }

// ───────── 음식 · 배고픔 ─────────
function eat(k) {
  jenReact('eat');
  if (!(S.inv[k] > 0)) return;
  if (S.hunger >= 9.9) return say('배불러! 나중에 먹자');
  S.inv[k]--; S.hunger = Math.min(10, S.hunger + FOOD[k]); hungryWarned = false; g.save(); eatFx(k);
  say(`냠냠! ${g.ITEMS[k]} 🍗+${FOOD[k]}`); swing(); paintHot(); chips(); lifeMoment('eat');
}
let hungryWarned = false;
function tickHunger(dt) {
  if (!worldOpen() || g.paused || document.hidden) return;
  S.hunger = Math.max(0, S.hunger - dt / (Math.max(.5, R().hungerMin) * 60));
  if (S.hunger <= 3 && !hungryWarned) { hungryWarned = true; dogSay(S.hunger <= 0 ? '너무 배고파서 느려졌어! 뭐 좀 먹자' : '배고파 보여~ 빵 먹을래?'); }
}

// ───────── 화로 · 제작대 ─────────
function recipeMenu(title, note, list, st, kind) {
  const has = r => Object.entries(r.need).every(([k, n]) => (S.inv[k] || 0) >= n);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${title}</div><p class="note">${note}</p>
    <div class="inv">${list.map((r, i) => `<div style="${has(r) ? '' : 'opacity:.55'}"><img src="${r.img}">${g.esc(r.name)}<br><span style="font-size:12px">${Object.entries(r.need).map(([k, n]) => `${g.ITEMS[k]} ${S.inv[k] || 0}/${n}`).join(' · ') || '재료 없이'}</span><br><button class="bk ${has(r) ? 'g' : ''}" data-r="${i}" style="min-height:36px;padding:4px 8px;font-size:15px;margin-top:4px">만들기</button></div>`).join('')}</div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-r]').forEach(b => b.onclick = () => {
    const r = list[+b.dataset.r];
    if (!has(r)) return g.toast('재료가 부족해요! ' + Object.entries(r.need).filter(([k, n]) => (S.inv[k] || 0) < n).map(([k]) => g.ITEMS[k]).join(', '));
    g.closeModal();
    missionThen(`${title.split(' ')[0]} ${r.name}`, pct => {
      Object.entries(r.need).forEach(([k, n]) => S.inv[k] -= n);
      const outs = [], og = g.give; g.give = (k, n = 1) => { outs.push([k, n]); }; try { r.give(pct); } finally { g.give = og; }   // 바로 가방에 넣지 않고 튀어나오게
      g.save(); swing(); paintHot(); hud();
      if (!outs.length) outs.push([null, 1, r.img, r.tool ? ENN[r.tool] : '']);   // 도구는 그림만 튀어나와요
      const k0 = outs[0] && outs[0][0], sent = r.tool ? `The ${ENN[r.tool]} is made.` : SENT[k0] || null;
      craftFx(st || { x: Math.floor(P_.pos.x), y: Math.floor(P_.pos.y), z: Math.floor(P_.pos.z) }, kind || 'table', r.need, outs, sent, null);
    });
  });
}
function furnaceMenu(h) {
  lifeMoment('cookStart');
  const list = [
    { name: '구운 감자', img: g.img('baked_potato'), from: 'potato', to: 'baked_potato', id: 'baked_potato' },
    { name: '달걀 프라이', img: g.img('fried_egg'), from: 'egg', to: 'fried_egg', id: 'fried_egg' },
    { name: '유리', img: g.img('glass'), from: 'sand', to: 'glass' }
  ].map(r => { const n = Math.min(4, Math.max(1, S.inv[r.from] || 0)); return { id: r.id, name: `${r.name} ×${n}`, img: r.img, need: { [r.from]: n }, give: () => { g.give(r.to, n); return `${r.name} ${n}개`; } }; });
  list.push({ name: '벽돌 굽기', img: g.img('brick'), need: {}, give: pct => { const it = (S.inv.brick || 0) <= (S.inv.glass || 0) ? 'brick' : 'glass', n = 2 + (pct >= 98 ? 1 : 0); g.give(it, n); burst(h, B[it]); return `${g.ITEMS[it]} ${n}개`; } });
  recipeMenu('🔥 화로', '재료를 넣고 영어 미션 하나로 구워요! (한 번에 4개까지)', list, h, 'furnace');
}
const FOPEN = () => g.TEST || regionOpen(regionOf('forest'));   // 숲 재료(덩굴·잔가지·밧줄) 레시피는 숲이 열린 뒤에만
function tableMenu(h) {
  const T_ = S.tools, HEAD = { pick: 3, axe: 3, shovel: 1, hoe: 2, sword: 2 }, MAT = [null, 'wood', 'cobble', 'iron', 'gold', 'diamond'];
  const tools = Object.keys(g.TOOLS).filter(t => T_[t] < 5).map(t => { const n = T_[t] + 1, need = { [MAT[n]]: HEAD[t] }; if (n > 1) need.wood = (need.wood || 0) + 2; return { tool: t, name: `${g.TIERN[n]} ${g.TOOLS[t]}`, img: g.toolImg(t, n), need, give: () => { T_[t] = n; } }; });
  const items = [
    { id: 'fence', name: '울타리 ×4', need: { wood: 2 }, give: () => g.give('fence', 4) },
    { id: 'gate', name: '울타리 문', need: { wood: 4 }, give: () => g.give('gate', 1) },
    { id: 'torch', name: '횃불 ×4', need: { wood: 2 }, give: () => g.give('torch', 4) },
    { id: 'door', name: '문', need: { wood: 6 }, give: () => g.give('door', 1) },
    { id: 'bed', name: '침대', need: { wool: 3, wood: 3 }, give: () => g.give('bed', 1) },
    { id: 'chest', name: '상자', need: { wood: 8 }, give: () => g.give('chest', 1) },
    { id: 'chair', name: 'chair', need: { wood: 4 }, give: () => g.give('chair', 1) },
    { id: 'dtable', name: 'table', need: { wood: 5 }, give: () => g.give('dtable', 1) },
    { id: 'bookshelf', name: 'bookshelf', need: { wood: 6 }, give: () => g.give('bookshelf', 1) },
    { id: 'flowerpot', name: 'flowerpot', need: { brick: 3 }, give: () => g.give('flowerpot', 1) },
    { id: 'painting', name: 'painting', need: { wool: 1, wood: 2 }, give: () => g.give('painting', 1) },
    { id: 'lamp', name: 'lamp', need: { glass: 2, torch: 1 }, give: () => g.give('lamp', 1) },
    { id: 'rug', name: 'rug', need: { wool: 2 }, give: () => g.give('rug', 1) },
    { id: 'dogbed', name: 'dog bed', need: { wool: 3, wood: 1 }, give: () => g.give('dogbed', 1) },
    { id: 'clock', name: 'clock', need: { gold: 2, glass: 1 }, give: () => g.give('clock', 1) },
    { id: 'wardrobe', name: 'wardrobe', need: { wood: 6 }, give: () => g.give('wardrobe', 1) },
    { id: 'bugjar', name: 'bug jar', need: { glass: 2 }, give: () => g.give('bugjar', 1) },
    { id: 'rail', name: 'rail ×8', need: { iron: 3, wood: 1 }, give: () => g.give('rail', 8) },
    { id: 'prail', name: 'powered rail ×4', need: { gold: 2, iron: 1 }, give: () => g.give('prail', 4) },
    { id: 'minecart', name: 'minecart', need: { iron: 4 }, give: () => g.give('minecart', 1) },
    { id: 'wslide', name: 'water slide ×8', need: { wool_b: 2, glass: 1 }, give: () => g.give('wslide', 8) },
    { id: 'parasol', name: 'beach umbrella', need: { wool_r: 2, wood: 1 }, give: () => g.give('parasol', 1) },
    ...(FOPEN() ? [{ id: 'rope', name: 'rope', need: { vine: 3 }, give: () => g.give('rope', 1) }] : []),
    ...(FOPEN() ? [{ id: 'wood', name: '나무 판자 (잔가지)', need: { branch: 3 }, give: () => g.give('wood', 1) }] : []),
    ...(FOPEN() ? [{ id: 'ropeladder', name: 'rope ladder ×2', need: { rope: 1, branch: 2 }, give: () => g.give('ropeladder', 2) }] : []),
    ...(FOPEN() ? [{ id: 'bridge', name: 'rope bridge ×4', need: { wood: 2, rope: 1 }, give: () => g.give('bridge', 4) }] : []),
    ...(FOPEN() ? [{ id: 'zipline', name: 'zipline ×2', need: { wood: 3, rope: 2 }, give: () => g.give('zipline', 2) }] : []),
    { id: 'firepole', name: 'fire pole ×3', need: { iron: 2 }, give: () => g.give('firepole', 3) },
    ...(FOPEN() ? [{ id: 'hammock', name: 'hammock', need: { rope: 2, wool: 1 }, give: () => g.give('hammock', 1) }] : []),
    ...(FOPEN() ? [{ id: 'pulley', name: 'pulley basket', need: { rope: 2, wood: 1 }, give: () => g.give('pulley', 1) }] : []),
    { id: 'scope', name: 'telescope', need: { glass: 2, iron: 1 }, give: () => g.give('scope', 1) },
    ...(FOPEN() ? [{ id: 'birdhouse', name: 'birdhouse', need: { wood: 2, branch: 1 }, give: () => g.give('birdhouse', 1) }] : []),
    { id: 'lantern', name: 'lantern ×2', need: { glass: 1, torch: 1 }, give: () => g.give('lantern', 2) },
    ...(FOPEN() ? [{ id: 'flag', name: 'flag', need: { wool_r: 1, branch: 1 }, give: () => g.give('flag', 1) }] : []),
    { id: 'sunbed', name: 'sunbed', need: { wood: 2, wool: 1 }, give: () => g.give('sunbed', 1) },
    { id: 'sofa', name: 'sofa', need: { wool: 3, wood: 2 }, give: () => g.give('sofa', 1) },
    { id: 'tv', name: 'TV', need: { glass: 2, iron: 2 }, give: () => g.give('tv', 1) },
    { id: 'cushion', name: 'cushion', need: { wool: 2 }, give: () => g.give('cushion', 1) },
    { id: 'plant', name: 'plant', need: { brick: 2, leaves: 3 }, give: () => g.give('plant', 1) },
    { id: 'curtain', name: 'curtains', need: { wool: 3 }, give: () => g.give('curtain', 1) },
    { id: 'fridge', name: 'fridge', need: { iron: 4 }, give: () => g.give('fridge', 1) },
    { id: 'stove', name: 'stove', need: { iron: 3, cobble: 2 }, give: () => g.give('stove', 1) },
    { id: 'sink', name: 'sink', need: { iron: 2, wood: 2 }, give: () => g.give('sink', 1) },
    { id: 'bathtub', name: 'bathtub', need: { iron: 4 }, give: () => g.give('bathtub', 1) },
    { id: 'basin', name: 'washbasin', need: { iron: 2 }, give: () => g.give('basin', 1) },
    { id: 'mirror', name: 'mirror', need: { glass: 2, gold: 1 }, give: () => g.give('mirror', 1) },
    { id: 'bunkbed', name: 'bunk bed', need: { wood: 6, wool: 4 }, give: () => g.give('bunkbed', 1) },
    { id: 'toybox', name: 'toy box', need: { wood: 4 }, give: () => g.give('toybox', 1) },
    { id: 'chandelier', name: 'chandelier', need: { gold: 3, torch: 2 }, give: () => g.give('chandelier', 1) },
    { id: 'lights', name: 'string lights', need: { glass: 2, torch: 2 }, give: () => g.give('lights', 1) },
    { id: 'fountain', name: 'fountain', need: { cobble: 6 }, give: () => g.give('fountain', 1) },
    { id: 'swing', name: 'swing', need: { wood: 5, wool: 1 }, give: () => g.give('swing', 1) },
    { id: 'mailbox', name: 'mailbox', need: { wood: 3 }, give: () => g.give('mailbox', 1) },
    { id: 'stairs', name: 'stairs ×4', need: { wood: 3 }, give: () => g.give('stairs', 4) },
    { id: 'slab', name: 'half block ×4', need: { wood: 2 }, give: () => g.give('slab', 4) },
    { id: 'flowerbox', name: 'flower box', need: { wood: 2, seeds: 1 }, give: () => g.give('flowerbox', 1) },
    { id: 'raincoat', name: '🧥 우비', need: { wool_y: 3 }, give: () => g.give('raincoat', 1) },
    { id: 'dogcoat', name: '🐶 룽지 우비', need: { wool_y: 2 }, give: () => g.give('dogcoat', 1) },
    { id: 'stick', name: '나뭇가지 ×4', need: { wood: 1 }, give: () => g.give('stick', 4) },
    ...(g.TEST || (S.jen && S.jen.built > JVIL) ? [{ id: 'ladder', name: '🪜 ladder ×3', need: { stick: 4 }, give: () => g.give('ladder', 3) }] : []),
    { id: 'shears', name: '✂ 가위', need: { iron: 2 }, give: () => g.give('shears', 1) },
    ...[['wool_r', 'beetroot'], ['wool_o', 'carrot'], ['wool_y', 'pumpkin'], ['wool_g', 'seeds'], ['wool_b', 'water_bucket']].map(([w, dye]) => ({ id: w, name: `${g.ITEMS[w]} ×4`, need: { wool: 4, [dye]: 1 }, give: () => { g.give(w, 4); if (dye === 'water_bucket') g.give('bucket', 1); } })),
    ...[['wool_p', { wool: 2, wool_r: 2 }, 'Red and white make pink!'], ['wool_v', { wool_r: 2, wool_b: 2 }, 'Red and blue make purple!'], ['wool_c', { wool: 2, wool_b: 2 }, 'Blue and white make sky blue!'], ['wool_l', { wool_y: 2, wool_g: 2 }, 'Yellow and green make lime!'], ['wool_n', { wool: 4, dirt: 1 }, 'Brown like the dirt!'], ['wool_e', { wool: 4, stone: 1 }, 'Gray like the stone!']].map(([w, need, mixEn]) => ({ id: w, name: `🎨 ${g.ITEMS[w]} ×4`, need, give: () => { g.give(w, 4); setTimeout(() => g.speak(mixEn), 900); } })),
    { id: 'bread', name: '빵', need: { wheat: 3 }, give: () => g.give('bread', 1) },
    { id: 'cookie', name: '쿠키 ×4', need: { wheat: 2, egg: 1 }, give: () => g.give('cookie', 4) },
    { id: 'cake', name: '케이크', need: { milk: 2, wheat: 3, egg: 1 }, give: () => g.give('cake', 1) },
    { id: 'pumpkin_pie', name: '호박 파이', need: { pumpkin: 1, egg: 1, wheat: 1 }, give: () => g.give('pumpkin_pie', 1) },
    { id: 'bucket', name: '양동이', need: { iron: 3 }, give: () => g.give('bucket', 1) },
    { id: 'sponge', name: '🧽 스펀지', need: { wool: 2 }, give: () => g.give('sponge', 1) }
  ].map(r => Object.assign(r, { img: g.img(r.id) }));
  recipeMenu('🛠 제작대', `재료가 있으면 영어 미션 하나로 만들 수 있어요! · 지금 도구: ${Object.keys(g.TOOLS).map(t => `${g.TOOLS[t]} ${T_[t] ? g.TIERN[T_[t]] : '없음'}`).join(' · ')}`, items.concat(tools));
}

// ───────── 동물 ─────────
const KIND = {
  cow: { ko: '소', food: ['wheat'], prod: 'milk', w: .45, h: 1.4, gap: 1.5 },
  sheep: { ko: '양', food: ['wheat'], prod: 'wool', w: .45, h: 1.3, gap: 1.5 },
  pig: { ko: '돼지', food: ['carrot', 'potato', 'beetroot'], prod: null, w: .4, h: .9, gap: 1.3 },
  chicken: { ko: '닭', food: ['seeds'], prod: 'egg', w: .2, h: .7, gap: .8 }
};
const josa = (w, a, b) => g.josa(w, a, b);
function spotTex(base, spot, seed) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return faceTexture(P => { P(base, 0, 0, 16, 16); for (let i = 0; i < 5; i++) P(spot, Math.floor(r() * 12), Math.floor(r() * 12), 3 + Math.floor(r() * 3), 2 + Math.floor(r() * 3)); }); }
function animalModel(k) {
  const root = new THREE.Group(), legs = [];
  const leg = (mat, w, h, x, y, z) => { const l = box(w, h, w, mat); l.geometry.translate(0, -h / 2, 0); l.position.set(x, y, z); legs.push(l); root.add(l); };
  let head;
  if (k === 'cow') {
    const hide = new THREE.MeshLambertMaterial({ map: spotTex('#F4F0E8', '#2B2118', 11) });
    const face = faceTexture(P => { P('#F4F0E8', 0, 0, 16, 16); P('#2B2118', 0, 0, 7, 7); P('#111', 3, 5, 2, 2); P('#111', 11, 5, 2, 2); P('#F2A0A8', 3, 10, 10, 5); P('#B5606A', 5, 12, 2, 1); P('#B5606A', 9, 12, 2, 1); });
    const body = box(.9, .8, 1.4, hide); body.position.y = 1.0; root.add(body);
    head = box(.56, .56, .45, [hide, hide, hide, hide, new THREE.MeshLambertMaterial({ map: face }), hide]); head.position.set(0, 1.3, .9); root.add(head);
    const hornL = box(.08, .16, .08, lam(0xE8DDC8)), hornR = hornL.clone(); hornL.position.set(-.3, 1.62, .9); hornR.position.set(.3, 1.62, .9); root.add(hornL, hornR);
    const ud = box(.3, .12, .3, lam(0xF2A0A8)); ud.position.set(0, .56, -.2); root.add(ud);
    const L = lam(0x2B2118); [[-.28, .5], [.28, .5], [-.28, -.5], [.28, -.5]].forEach(([x, z]) => leg(L, .22, .62, x, .62, z));
  } else if (k === 'pig') {
    const pink = lam(0xF2A0A8);
    const face = faceTexture(P => { P('#F2A0A8', 0, 0, 16, 16); P('#fff', 2, 4, 3, 3); P('#111', 3, 5, 2, 2); P('#fff', 11, 4, 3, 3); P('#111', 11, 5, 2, 2); P('#E07A88', 5, 9, 6, 4); P('#8A3A48', 6, 10, 1, 2); P('#8A3A48', 9, 10, 1, 2); });
    const body = box(.8, .62, 1.15, pink); body.position.y = .68; root.add(body);
    head = box(.56, .52, .48, [pink, pink, pink, pink, new THREE.MeshLambertMaterial({ map: face }), pink]); head.position.set(0, .82, .76); root.add(head);
    const snout = box(.26, .18, .08, lam(0xE07A88)); snout.position.set(0, .76, 1.03); root.add(snout);
    [[-.24, .38], [.24, .38], [-.24, -.38], [.24, -.38]].forEach(([x, z]) => leg(pink, .2, .38, x, .38, z));
  } else if (k === 'sheep') {
    const wool = new THREE.MeshLambertMaterial({ map: spotTex('#F4F4F4', '#E2E2E2', 23) }), skin = lam(0xC9B8A8);
    const face = faceTexture(P => { P('#C9B8A8', 0, 0, 16, 16); P('#F4F4F4', 0, 0, 16, 4); P('#fff', 3, 6, 3, 2); P('#111', 4, 6, 1, 2); P('#fff', 10, 6, 3, 2); P('#111', 11, 6, 1, 2); P('#E7A0A8', 6, 11, 4, 2); });
    const body = box(.95, .85, 1.3, wool); body.position.y = .98; root.add(body); body.userData.woolBody = { wool, skin };
    head = box(.42, .46, .46, [skin, skin, wool, skin, new THREE.MeshLambertMaterial({ map: face }), skin]); head.position.set(0, 1.25, .8); root.add(head);
    [[-.28, .44], [.28, .44], [-.28, -.44], [.28, -.44]].forEach(([x, z]) => leg(skin, .18, .58, x, .58, z));
  } else {
    const white = lam(0xFAFAFA);
    const face = faceTexture(P => { P('#FAFAFA', 0, 0, 16, 16); P('#111', 2, 5, 3, 3); P('#111', 11, 5, 3, 3); });
    const body = box(.4, .42, .55, white); body.position.y = .52; root.add(body);
    head = box(.28, .36, .24, [white, white, white, white, new THREE.MeshLambertMaterial({ map: face }), white]); head.position.set(0, .86, .26); root.add(head);
    const beak = box(.18, .08, .14, lam(0xF2B230)); beak.position.set(0, .86, .44); root.add(beak);
    const comb = box(.08, .12, .18, lam(0xE5333D)); comb.position.set(0, 1.08, .28); root.add(comb);
    const wat = box(.1, .1, .06, lam(0xE5333D)); wat.position.set(0, .76, .42); root.add(wat);
    const wL = box(.06, .26, .38, white), wR = wL.clone(); wL.position.set(-.23, .55, 0); wR.position.set(.23, .55, 0); root.add(wL, wR);
    const L = lam(0xF2B230); [[-.08, 0], [.08, 0]].forEach(([x, z]) => leg(L, .06, .3, x, .31, z));
  }
  root.userData.legs = legs; root.userData.head = head; return root;
}
let animals = [], aid = 0;
const isBaby = d => d.born === today();
function topY(x, z) { for (let y = SY - 1; y >= 0; y--) if (solid(get(x, y, z))) return y + 1; return BASE + 1; }
function spawnSpot() {
  for (let i = 0; i < 80; i++) {
    const zn = Math.random() < .65 ? zoneOf('farm') : zoneOf('home'), ang = Math.random() * 6.283, r = 3 + Math.random() * (zn.r - 3), x = Math.floor(zn.x + Math.cos(ang) * r), z = Math.floor(zn.z + Math.sin(ang) * r);
    if (x >= 46 && x <= 57 && z >= 55 && z <= 63) continue;
    if (x >= 83 && x <= 95 && z >= 59 && z <= 69) continue;
    const y = topY(x, z); if (y > BASE + 3 || get(x, y, z) || get(x, y + 1, z)) continue;
    return [x + .5, y + .01, z + .5];
  }
  return [CX + .5, BASE + 1.01, CZ + .5];
}
const inJenLand = (x, z) => MEADOW && x >= 80 && x <= 104 && z >= 80 && z <= 103;   // 제니네 땅 (우리·닭장 포함)
function newWild(k) { const [x, y, z] = spawnSpot(); return { k, x, y, z, mine: 0 }; }
function initAnimals() {
  if (S.needWild) { delete S.needWild; ['cow', 'cow', 'sheep', 'sheep', 'pig', 'pig', 'chicken', 'chicken', 'chicken'].forEach(k => S.ani3d.push(newWild(k))); }
  if (!S.ani3d) { S.ani3d = []; ['cow', 'cow', 'sheep', 'sheep', 'pig', 'pig', 'chicken', 'chicken', 'chicken'].forEach(k => S.ani3d.push(newWild(k))); S.wildDay = today(); }
  if (S.wildDay !== today()) { S.wildDay = today(); const wild = S.ani3d.filter(d => !d.mine).length; if (wild < 5) { const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) S.ani3d.push(newWild(g.shuf(Object.keys(KIND))[0])); } }
  S.ani3d.forEach(d => { if (d.mine && inJenLand(d.x, d.z)) d.mine = 0; });   // 제니네 우리에 잘못 들어가 지오 동물이 된 아이들은 다시 돌아다니는 동물로
  S.ani3d.forEach(addAnimal); g.save();
}
function addAnimal(d) {
  const sp = KIND[d.k], m = animalModel(d.k); scene.add(m);
  const a = { d, m, b: { pos: new THREE.Vector3(d.x, d.y, d.z), vel: new THREE.Vector3(), w: sp.w, h: sp.h, ground: false }, tgt: null, tt: Math.random() * 3, love: 0, partner: null, kiss: 0, leader: false, walk: Math.random() * 6, baby: null, follow: false };
  m.traverse(o => { o.userData.ani = a; });
  animals.push(a); sheepLook(a); return a;
}
function saveAnimals() { animals.forEach(a => { a.d.x = +a.b.pos.x.toFixed(2); a.d.y = +a.b.pos.y.toFixed(2); a.d.z = +a.b.pos.z.toFixed(2); }); }
function hitAnimal() {
  const hs = ray.intersectObjects(animals.map(a => a.m), true); if (!hs.length) return null;
  const bh = pick(); if (bh && bh.t < hs[0].distance - .3) return null;   // 블록 뒤에 가려진 동물은 안 눌려요
  return hs[0].object.userData.ani;
}
// 울타리 우리 찾기: 동물이 선 높이에서 막힌 공간이고 울타리가 하나라도 있으면 우리
function penOf(a) {
  const y = Math.floor(a.b.pos.y + .05), seen = new Set(), q = [[Math.floor(a.b.pos.x), Math.floor(a.b.pos.z)]]; let fence = false, minK = null;
  while (q.length) {
    const [x, z] = q.pop(), k = x + ',' + z; if (seen.has(k)) continue;
    if (x < 0 || z < 0 || x >= SX || z >= SZ) return null;
    const id = get(x, y, z); if (solid(id)) { if (!seen.size) return null; if (id === B.fence || id === B.gate) fence = true; continue; }
    seen.add(k); if (seen.size > 120) return null;
    if (!minK || k < minK) minK = k;
    q.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
  }
  return fence ? { key: y + ':' + minK, n: seen.size } : null;
}
function tapAnimal(a) {
  const d = a.d, sp = KIND[d.k], held = holding(), dist = a.b.pos.distanceTo(P_.pos);
  if (dist > 5) return say('조금 더 가까이 가자!');
  if (held === 'shears') return shearSheep(a);
  if (!d.mine) {   // 돌아다니는 동물은 아무것도 안 줘요: 먼저 지오 동물로 만들어야 해요
    const gift = sp.prod ? `${josa(g.ITEMS[sp.prod], '을', '를')} 줄 거야` : '하트를 줄 거야', food = sp.food.map(f => g.ITEMS[f]).join('·');
    say(`${sp.ko}: "나의 주인이 되어 줘! 💕"`); hearts(a, 1);
    dogSay(held && sp.food.includes(held) ? `따라오고 있어! 울타리 우리에 넣어 주면 지오 ${sp.ko}가 돼서 ${gift}! 🐶` : `${josa(food, '을', '를')} 들고 가면 따라와! 울타리 우리에 넣어 주면 지오 ${sp.ko}가 돼서 ${gift}! 🐶`);
    return;
  }
  if (held && sp.food.includes(held)) {
    if (isBaby(d)) return say(`아기 ${sp.ko}는 내일이면 어른이 돼요!`);
    if (d.bred === today()) return say(`${sp.ko}는 오늘 쉬어야 해요. 내일 또!`);
    if (a.love > 0) return say('벌써 하트가 떴어! 다른 한 마리에게도 줘요');
    const pen = penOf(a);
    if (pen) { const cnt = animals.filter(o => o.d.mine && penOf(o)?.key === pen.key).length; if (cnt >= R().penCap) return say(`우리가 꽉 찼어요! (${R().penCap}마리) 울타리로 우리를 하나 더 지어요`); }
    const mate = animals.find(o => o !== a && o.d.k === d.k && o.d.mine && o.love > 0 && !o.partner && o.b.pos.distanceTo(a.b.pos) < 10);
    S.inv[held]--; paintHot(); g.save();
    if (!mate) { a.love = 30; hearts(a, 4); say(`하트! 다른 ${sp.ko}에게도 ${g.ITEMS[held]}을 줘요`); return; }
    return missionThen(`🐣 아기 ${sp.ko} 탄생`, () => { a.love = mate.love = 25; a.partner = mate; mate.partner = a; hearts(a, 6); hearts(mate, 6); say('하트 하트! 💕'); }, () => { g.give(held); paintHot(); say('다음에 다시 해 보자!'); });
  }
  if (isBaby(d)) return say(`아기 ${sp.ko}! 내일이면 어른이 돼요`);
  if (sp.prod) {
    if (d.got === today()) return say(`${sp.ko}: 내일 또 줄게!`);
    d.got = today(); g.give(sp.prod); g.save(); paintHot(); hearts(a, 2);
    return say(`${g.ITEMS[sp.prod]} +1! ${d.k === 'cow' ? '🥛' : d.k === 'sheep' ? '🐑' : '🥚'}`);
  }
  say(`${sp.ko}가 꿀꿀! ${sp.food.map(f => g.ITEMS[f]).join('·')}을 주면 하트가 떠요`);
}
function birth(a) {
  did('baby');
  const b = a.partner, sp = KIND[a.d.k], p = a.b.pos.clone().add(b.b.pos).multiplyScalar(.5);
  const d = { k: a.d.k, x: p.x, y: p.y + .1, z: p.z, mine: 1, born: today() };
  S.ani3d.push(d); const c = addAnimal(d);
  [a, b].forEach(o => { o.d.bred = today(); o.love = 0; o.partner = null; o.kiss = 0; o.leader = false; o.m.rotation.x = 0; });
  hearts(c, 10); say(`아기 ${sp.ko} 탄생! 🍼`); dogSay(`우와! 아기 ${sp.ko}야! 내일이면 어른이 돼`);
  if (!S.seen.baby) { S.seen.baby = 1; g.toast(`🐣 첫 아기 ${sp.ko}! 엄마 아빠는 하루에 한 번만 아기를 낳아요`); }
  saveAnimals(); g.save();
}
const heartTex = (() => { const t = new THREE.CanvasTexture(g.canvas16('heart')); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
const hearts_ = [];
function hearts(a, n) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); s.scale.set(.35, .35, 1); s.position.set(a.b.pos.x + (Math.random() - .5) * .8, a.b.pos.y + a.b.h + Math.random() * .4, a.b.pos.z + (Math.random() - .5) * .8); s.userData.life = 1.2 + Math.random() * .5; scene.add(s); hearts_.push(s); } }
let penT = 0;
function tickAnimals(dt) {
  const held = holding();
  penT -= dt;
  const checkPen = penT <= 0; if (checkPen) penT = 1.5;
  for (const a of animals) {
    const d = a.d, sp = KIND[d.k], baby = isBaby(d);
    if (a.baby !== baby) { a.baby = baby; a.m.scale.setScalar(baby ? .55 : 1); a.b.h = sp.h * (baby ? .55 : 1); a.b.w = sp.w * (baby ? .6 : 1); }
    let tx = null, tz = null, spd = 1.1, mayJump = false;
    const dp = Math.hypot(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    a.follow = false;
    if (a.kiss > 0) {
      a.kiss -= dt; const o = a.partner; a.b.vel.x = a.b.vel.z = 0;
      if (o) { a.m.rotation.y = Math.atan2(o.b.pos.x - a.b.pos.x, o.b.pos.z - a.b.pos.z); a.m.rotation.x = Math.sin(performance.now() / 70) * .08; }
      if (Math.random() < dt * 4) hearts(a, 1);
      if (a.kiss <= 0 && a.leader && o) birth(a);
    } else {
      if (a.love > 0) { a.love -= dt; if (Math.random() < dt * 2) hearts(a, 1); if (a.love <= 0) { a.partner = null; } }
      if (a.love > 0 && a.partner) {
        const o = a.partner; tx = o.b.pos.x; tz = o.b.pos.z; spd = 2.2; mayJump = true;
        if (Math.hypot(tx - a.b.pos.x, tz - a.b.pos.z) < sp.gap && o.kiss <= 0) { a.kiss = o.kiss = 1.6; a.leader = true; o.leader = false; tx = null; }
      } else if (!g.paused && held && sp.food.includes(held) && dp < 9 && worldOpen()) {
        a.follow = true; a.luredT = performance.now(); if (!D_ID('lure')) did('lure');
        if (dp > 1.8) { tx = P_.pos.x; tz = P_.pos.z; spd = 3; mayJump = true; }
        if (!d.mine && !S.seen.lure) { S.seen.lure = 1; dogSay('따라온다! 울타리로 우리를 만들어 넣어 주면 지오 동물이 돼!'); }
      } else if (isNight()) { a.tgt = null; a.tt = 1;   // 🌙 밤에는 쿨쿨
      } else {
        a.tt -= dt;
        if (a.tt <= 0) { a.tt = 3 + Math.random() * 5; a.tgt = Math.random() < .45 ? null : [a.b.pos.x + (Math.random() - .5) * 8, a.b.pos.z + (Math.random() - .5) * 8]; }
        if (a.tgt) { tx = a.tgt[0]; tz = a.tgt[1]; }
      }
      if (tx != null) {
        const dx = tx - a.b.pos.x, dz = tz - a.b.pos.z, dd = Math.hypot(dx, dz);
        if (dd > .3) { a.b.vel.x = dx / dd * spd; a.b.vel.z = dz / dd * spd; } else { a.b.vel.x = a.b.vel.z = 0; a.tgt = null; }
      } else { a.b.vel.x = a.b.vel.z = 0; }
      if (S.hunger <= 0 && a.follow) { a.b.vel.x *= .6; a.b.vel.z *= .6; }
    }
    if (g.paused) { a.b.vel.x = a.b.vel.z = 0; }
    moveBody(a.b, dt);
    if (a.b.hitWall && a.b.ground) {
      const vx = a.b.vel.x || (tx != null ? tx - a.b.pos.x : 0), vz = a.b.vel.z || (tz != null ? tz - a.b.pos.z : 0), L = Math.hypot(vx, vz) || 1;
      const fx = Math.floor(a.b.pos.x + vx / L * (a.b.w + .4)), fz = Math.floor(a.b.pos.z + vz / L * (a.b.w + .4)), fy = Math.floor(a.b.pos.y + .05);
      if (mayJump && get(fx, fy, fz) !== B.fence && !solid(get(fx, fy + 1, fz))) a.b.vel.y = 7.2; else { a.tt = 0; a.tgt = null; }
    }
    if (a.b.pos.y < -5) { const [x, y, z] = spawnSpot(); a.b.pos.set(x, y + 1, z); a.b.vel.set(0, 0, 0); }
    a.m.position.copy(a.b.pos);
    const mv = Math.hypot(a.b.vel.x, a.b.vel.z);
    if (mv > .2 && a.kiss <= 0) a.m.rotation.y = Math.atan2(a.b.vel.x, a.b.vel.z);
    a.walk += dt * mv * 4; const sw = mv > .2 ? Math.sin(a.walk) * .6 : 0;
    a.m.userData.legs.forEach((l, i) => l.rotation.x = (i === 0 || i === 3) ? sw : -sw);
    if (d.k === 'chicken' && mv < .2) a.m.userData.head.rotation.x = Math.sin(performance.now() / 300 + a.walk) > .7 ? .4 : 0;
    // 야생 동물이 울타리 우리에 들어오면 지오 동물!
    if (checkPen) unstick(a);
    if (checkPen && !d.mine && performance.now() - (a.luredT || 0) < 20000 && !inJenLand(a.b.pos.x, a.b.pos.z) && !protAt(Math.floor(a.b.pos.x), Math.floor(a.b.pos.y + .05), Math.floor(a.b.pos.z))) {   // 지오가 데려와서 지오 땅 우리에 넣었을 때만
      const pen = penOf(a);
      if (pen) {
        d.mine = 1; hearts(a, 8); g.save();
        const n = S.ani3d.filter(o => o.mine).length;
        say(`${sp.ko}가 지오 동물이 됐어! 💕`); g.toast(`🎉 ${sp.ko}가 지오의 동물이 됐어요! (내 동물 ${n}마리)`);
        if (!S.seen.mine) { S.seen.mine = 1; setTimeout(() => dogSay(`같은 동물 두 마리에게 먹이를 주면 아기가 태어나!`), 2500); }
      }
    }
    if (!d.mine && dp < 6 && !S.seen.wild && worldOpen()) { S.seen.wild = 1; dogSay(`${sp.ko}다! ${g.ITEMS[sp.food[0]]}을 들고 가면 따라와!`); }
  }
}


// ───────── 울타리 · 울타리 문 (마인크래프트처럼 기둥 + 가로대, 옆과 자동 연결) ─────────
const fenceGroup = new THREE.Group();
const woodM = new THREE.MeshLambertMaterial({ color: 0xB08048 }), woodD = new THREE.MeshLambertMaterial({ color: 0x8A6234 });
const connects = id => FENCEY.has(id) || (solid(id) && !TRANS.has(id) && id !== B.pot && id !== B.train);
function addBox(w, h, d, x, y, z, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); fenceGroup.add(b); }
function rebuildFences() {
  fenceDirty = false; torches.length = 0; spinners.length = 0; fountains.length = 0; ZIPS.length = 0;
  fenceGroup.children.slice().forEach(c => { fenceGroup.remove(c); c.geometry.dispose(); });
  for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) {
    const id = get(x, y, z); if (!MODELED.has(id)) continue;
    if (!FENCEY.has(id)) { drawModel(id, x, y, z); continue; }
    const cx = x + .5, cz = z + .5, nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => connects(get(x + a, y, z + b)));
    if (id === B.fence) {
      addBox(.25, 1, .25, cx, y + .5, cz, woodM);
      nb.forEach((on, i) => { if (!on) return; const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]][i];
        [.4, .78].forEach(h => addBox(a ? .5 : .12, .16, b ? .5 : .12, cx + a * .25, y + h, cz + b * .25, woodD)); });
    } else {
      const alongX = nb[0] || nb[1] || !(nb[2] || nb[3]);   // 문이 놓인 방향 (옆 울타리 쪽)
      const end = (o, h) => alongX ? addBox(.12, h, .12, cx + o, y + h / 2 + .2, cz, woodM) : addBox(.12, h, .12, cx, y + h / 2 + .2, cz + o, woodM);
      end(-.44, .8); end(.44, .8);
      if (id === B.gate) {
        [.42, .78].forEach(h => alongX ? addBox(.8, .14, .1, cx, y + h, cz, woodD) : addBox(.1, .14, .8, cx, y + h, cz, woodD));
        alongX ? addBox(.1, .5, .1, cx, y + .6, cz, woodD) : addBox(.1, .5, .1, cx, y + .6, cz, woodD);
      } else {   // 열린 문: 양쪽으로 접혀 있어요
        [-1, 1].forEach(sd => [.42, .78].forEach(h => alongX ? addBox(.1, .14, .4, cx + sd * .44, y + h, cz + .22, woodD) : addBox(.4, .14, .1, cx + .22, y + h, cz + sd * .44, woodD)));
      }
    }
  }
  zipLines();
}
const flameM = new THREE.MeshBasicMaterial({ color: 0xFFC21A }), flameIn = new THREE.MeshBasicMaterial({ color: 0xFF7A1A }), stickM = new THREE.MeshLambertMaterial({ color: 0x8A6234 });
const bedYel = new THREE.MeshLambertMaterial({ color: 0xFFD21F }), bedRed = new THREE.MeshLambertMaterial({ color: 0xD9302A }), bedWhite = new THREE.MeshLambertMaterial({ color: 0xF4F4F4 }), chestM = new THREE.MeshLambertMaterial({ color: 0xA8742E }), chestD = new THREE.MeshLambertMaterial({ color: 0x6A4518 }), metalM = new THREE.MeshLambertMaterial({ color: 0xC9C9C9 });
const doorM = new THREE.MeshLambertMaterial({ color: 0xB08048 }), doorWin = new THREE.MeshLambertMaterial({ color: 0xBFE6FF });
const torches = [];
function drawModel(id, x, y, z) {
  const cx = x + .5, cz = z + .5;
  if (FURNID.has(id)) return drawFurn(id, x, y, z);
  if (id === B.torch) { addBox(.12, .6, .12, cx, y + .3, cz, stickM); addBox(.18, .18, .18, cx, y + .68, cz, flameM); addBox(.1, .1, .1, cx, y + .8, cz, flameIn); torches.push(fenceGroup.children[fenceGroup.children.length - 2]); }
  if (id === B.bed) { addBox(.96, .22, .96, cx, y + .2, cz, doorM); addBox(.92, .2, .66, cx, y + .4, cz + .13, MEADOW && jenOwn(x, y, z) ? bedYel : bedRed); addBox(.8, .16, .26, cx, y + .4, cz - .32, bedWhite); [[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]].forEach(([a, b]) => addBox(.1, .12, .1, cx + a, y + .05, cz + b, stickM)); }
  if (id === B.chest) { addBox(.86, .5, .86, cx, y + .26, cz, chestM); addBox(.88, .26, .88, cx, y + .64, cz, chestM); addBox(.9, .05, .9, cx, y + .5, cz, chestD); addBox(.14, .2, .06, cx, y + .48, cz + .45, metalM); }
  if (DOORS.has(id)) {
    const top = id === B.doort || id === B.doorot, open = id === B.dooro || id === B.doorot;
    const by = top ? y - 1 : y, alongX = solid(get(x - 1, by, z)) || solid(get(x + 1, by, z)) || !(solid(get(x, by, z - 1)) || solid(get(x, by, z + 1)));
    if (!open) { alongX ? addBox(1, 1, .16, cx, y + .5, cz, doorM) : addBox(.16, 1, 1, cx, y + .5, cz, doorM); if (top) alongX ? addBox(.6, .4, .17, cx, y + .55, cz, doorWin) : addBox(.17, .4, .6, cx, y + .55, cz, doorWin); else alongX ? addBox(.08, .08, .2, cx + .35, y + .9, cz, metalM) : addBox(.2, .08, .08, cx, y + .9, cz + .35, metalM); }
    else { alongX ? addBox(.16, 1, 1, x + .08, y + .5, cz + .5 - .5, doorM) : addBox(1, 1, .16, cx, y + .5, z + .08, doorM); }
  }
}
// 문: 위·아래 두 칸이 같이 열리고 닫혀요
function toggleDoor(h) {
  const bot = (h.id === B.door || h.id === B.dooro) ? h.y : h.y - 1, open = get(h.x, bot, h.z) === B.door;
  setBlock(h.x, bot, h.z, open ? B.dooro : B.door); setBlock(h.x, bot + 1, h.z, open ? B.doorot : B.doort); swing(); sfx('pop');
  say(open ? '문을 열었어! 🚪' : '문을 닫았어!');
}
function toggleGate(h) {
  const open = h.id === B.gate; setBlock(h.x, h.y, h.z, open ? B.gateo : B.gate); swing();
  say(open ? '문을 열었어! 🚪' : '문을 닫았어!');
  if (open && !S.seen.gate) { S.seen.gate = 1; dogSay('동물을 데리고 들어간 다음 문을 꼭 닫아 줘!'); }
}
const animalIn = (x, y, z) => animals.some(a => { const p = a.b.pos, w = a.b.w; return p.x + w > x && p.x - w < x + 1 && p.z + w > z && p.z - w < z + 1 && p.y + a.b.h > y && p.y < y + 1; });
// 블록 안에 끼인 동물은 옆 빈칸으로 빼 줘요
function unstick(a) { unstickBody(a.b); }
function unstickBody(bd) {
  if (!collides(bd.pos, bd.w, bd.h)) return false;
  const a = { b: bd };
  const x0 = Math.floor(a.b.pos.x), y0 = Math.floor(a.b.pos.y + .05), z0 = Math.floor(a.b.pos.z);
  for (let r = 1; r <= 3; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (const dy of [0, 1, -1]) {
    const x = x0 + dx, y = y0 + dy, z = z0 + dz;
    if (!solid(get(x, y, z)) && !solid(get(x, y + 1, z)) && !fenceHi(get(x, y - 1, z)) && solid(get(x, y - 1, z))) { a.b.pos.set(x + .5, y + .01, z + .5); a.b.vel.set(0, 0, 0); return true; }
  }
}

// ───────── 농사 ─────────
// 씨앗 → 작물. 4단계로 자라고, 물가(4칸 안)면 2배 빨리 자라요
const CROP = {
  wheat: { ko: '밀', seed: 'seeds', drop: () => [['wheat', 1 + rnd(2)], ['seeds', 1 + rnd(2)]] },
  carrot: { ko: '당근', seed: 'carrot', drop: () => [['carrot', 2 + rnd(2)]] },
  potato: { ko: '감자', seed: 'potato', drop: () => [['potato', 2 + rnd(2)]] },
  beetroot: { ko: '비트', seed: 'beet_seeds', drop: () => [['beetroot', 1 + rnd(2)], ['beet_seeds', 1 + rnd(2)]] },
  pumpkin: { ko: '호박', seed: 'pumpkin_seeds', drop: () => [['pumpkin', 1], ['pumpkin_seeds', 1 + rnd(2)]] },
  melon: { ko: '수박', seed: 'melon_seeds', drop: () => [['melon', 3 + rnd(3)], ['melon_seeds', 1 + rnd(2)]] }
};
const rnd = n => Math.floor(Math.random() * n);
const SEED2CROP = Object.fromEntries(Object.entries(CROP).map(([k, c]) => [c.seed, k]));
function cropCanvas(k, st) {
  if (k === 'wheat') return g.canvas16('wheat' + st);
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const leafH = [3, 6, 9, 10][st], leaf = st < 2 ? '#6CC04A' : '#4FA334';
  if (k === 'pumpkin' || k === 'melon') { P(leaf, 2, 15 - Math.min(leafH, 6), 12, 1); [3, 7, 11].forEach(a => P(leaf, a, 16 - Math.min(leafH, 6), 2, Math.min(leafH, 6))); if (st >= 2) { P('#FFE14D', 6, 9, 2, 2); } return c; }
  [3, 7, 11].forEach((a, i) => { P(leaf, a, 16 - leafH, 2, leafH); P(leaf, a - 1, 16 - leafH + 1, 4, 2); });
  if (st === 3) { const top = { carrot: '#F28A1E', potato: '#C9A15E', beetroot: '#9A1E3A' }[k]; [3, 7, 11].forEach(a => P(top, a - 1, 13, 4, 3)); }
  return c;
}
const cropMat = {};
function cropMaterial(k, st) { const key = k + st; if (cropMat[key]) return cropMat[key]; const t = new THREE.CanvasTexture(cropCanvas(k, st)); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return cropMat[key] = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide }); }
const cropGeo = new THREE.PlaneGeometry(.9, .9);
const crops = {};   // key → { mesh, st }
const cropGroup = new THREE.Group();
const nearWater = (x, y, z) => { for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) for (let dy = -1; dy <= 0; dy++) if (isWater(get(x + dx, y + dy, z + dz))) return true; return false; };
function cropStage(key) {
  const c = S.crops3d[key]; if (!c) return 0;
  const [x, y, z] = key.split(',').map(Number), per = Math.max(.1, R().cropMin) * 60 * (nearWater(x, y - 1, z) ? .5 : 1);
  return Math.min(3, Math.floor((Date.now() - c.t) / 1000 / per));
}
function cropLeft(key) { const c = S.crops3d[key], [x, y, z] = key.split(',').map(Number), per = Math.max(.1, R().cropMin) * 60 * (nearWater(x, y - 1, z) ? .5 : 1); return Math.max(0, Math.ceil((c.t / 1000 + per * 3 - Date.now() / 1000) / 60)); }
function drawCrop(key) {
  const c = S.crops3d[key], old = crops[key];
  if (old) { cropGroup.remove(old.mesh); }
  if (!c) { delete crops[key]; return; }
  const st = cropStage(key), [x, y, z] = key.split(',').map(Number), grp = new THREE.Group();
  const m1 = new THREE.Mesh(cropGeo, cropMaterial(c.k, st)), m2 = m1.clone(); m1.rotation.y = Math.PI / 4; m2.rotation.y = -Math.PI / 4; grp.add(m1, m2);
  if (st === 3 && (c.k === 'pumpkin' || c.k === 'melon')) {
    const fruit = box(.62, .55, .62, c.k === 'pumpkin' ? lam(0xE07A10) : new THREE.MeshLambertMaterial({ map: spotTex('#3F9A2A', '#9AD86A', 31) })); fruit.position.y = -.17; grp.add(fruit);
  }
  grp.position.set(x + .5, y + .45, z + .5); grp.userData.cropKey = key; grp.traverse(o => o.userData.cropKey = key);
  cropGroup.add(grp); crops[key] = { mesh: grp, st };
}
function initCrops() { if (!S.crops3d) S.crops3d = {}; scene.add(cropGroup); Object.keys(S.crops3d).forEach(drawCrop); }
let cropT = 0;
function tickCrops(dt) {
  if (!MEADOW) return;
  if ((cropT -= dt) > 0) return; cropT = 1;
  const rainy = env().w === 'rain';   // 🌧 비 오면 2배 빨리
  for (const key of Object.keys(S.crops3d)) {
    const [x, y, z] = key.split(',').map(Number);
    if (get(x, y - 1, z) !== B.farmland || get(x, y, z)) { const c = S.crops3d[key]; delete S.crops3d[key]; drawCrop(key); g.give(CROP[c.k].seed); continue; }   // 밭이 없어지면 씨앗이 튀어나와요
    if (rainy) S.crops3d[key].t -= 1000;
    if (!crops[key] || crops[key].st !== cropStage(key)) drawCrop(key);
  }
}
function plant(h, seed) {
  did('plant');
  const k = SEED2CROP[seed], x = h.x, y = h.y + 1, z = h.z, key = x + ',' + y + ',' + z;
  if (get(x, y, z) || S.crops3d[key]) return say('여기는 이미 심었어!');
  S.inv[seed]--; S.crops3d[key] = { k, t: Date.now() }; drawCrop(key); g.save(); paintHot(); swing();
  say(`${CROP[k].ko} 심었어! 🌱${nearWater(x, h.y, z) ? ' 물가라 2배 빨리 자라요' : ''}`);
  if (!S.seen.plant) { S.seen.plant = 1; dogSay(`${CROP[k].ko}가 다 자라면 톡 눌러서 수확해!`); }
}
function tapCrop(key) {
  const c = S.crops3d[key], cp = CROP[c.k], st = cropStage(key);
  if (st < 3) return say(`${cp.ko} 자라는 중… 약 ${cropLeft(key)}분 남았어요`);
  delete S.crops3d[key]; drawCrop(key);
  const got = cp.drop(); got.forEach(([it, n]) => g.give(it, n)); { const c = cnt(); c.harv[got[0][0]] = (c.harv[got[0][0]] || 0) + got[0][1]; } g.save(); paintHot(); swing();
  say(`수확! ${got.map(([it, n]) => `${g.ITEMS[it]} +${n}`).join(' · ')}`); g.wordSay(ENN[got[0][0]] || got[0][0]); did('harvest'); luckTry();
  const [x, y, z] = key.split(',').map(Number); burst({ x, y: y - .5, z }, B.leaves);
}
function hitCrop() { if (!MEADOW) return null; const hs = ray.intersectObject(cropGroup, true); if (!hs.length) return null; const bh = pick(); if (bh && bh.t < hs[0].distance - .3) return null; return hs[0].object.userData.cropKey; }

// ───────── 요리 레시피북 ─────────
const RECIPES = [
  { id: 'baked_potato', where: 'furnace', need: { potato: 1 }, en: 'baked potato' },
  { id: 'fried_egg', where: 'furnace', need: { egg: 1 }, en: 'fried egg' },
  { id: 'bread', where: 'table', need: { wheat: 3 }, en: 'bread' },
  { id: 'cookie', where: 'table', need: { wheat: 2, egg: 1 }, n: 4, en: 'cookies' },
  { id: 'cake', where: 'table', need: { milk: 2, wheat: 3, egg: 1 }, en: 'cake' },
  { id: 'pumpkin_pie', where: 'table', need: { pumpkin: 1, egg: 1, wheat: 1 }, en: 'pumpkin pie' },
  { id: 'pancake', where: 'pot', need: { wheat: 2, egg: 1, milk: 1 }, n: 2, en: 'pancakes' },
  { id: 'omelet', where: 'pot', need: { egg: 2, milk: 1 }, en: 'omelet' },
  { id: 'carrot_soup', where: 'pot', need: { carrot: 2, potato: 1 }, en: 'carrot soup' },
  { id: 'potato_soup', where: 'pot', need: { potato: 2, milk: 1 }, en: 'potato soup' },
  { id: 'beet_soup', where: 'pot', need: { beetroot: 3 }, en: 'beet soup' },
  { id: 'pumpkin_soup', where: 'pot', need: { pumpkin: 1, milk: 1 }, en: 'pumpkin soup' },
  { id: 'salad', where: 'pot', need: { carrot: 1, beetroot: 1, apple: 1 }, en: 'salad' },
  { id: 'melon_juice', where: 'pot', need: { melon: 3 }, en: 'melon juice' },
  { id: 'apple_pie', where: 'pot', need: { apple: 2, wheat: 2, egg: 1 }, en: 'apple pie' }
];
const WHERE = { furnace: '🔥 화로', table: '🛠 제작대', pot: '🍲 요리 냄비' };
const ING = ['wheat', 'egg', 'milk', 'apple', 'carrot', 'potato', 'beetroot', 'pumpkin', 'melon'];
const known = r => r.where !== 'pot' || (S.book && S.book[r.id]);
function discover(r) {
  if (!S.book) S.book = {}; if (S.book[r.id]) return false;
  S.book[r.id] = 1; g.save();
  setTimeout(() => {
    g.openModal(`<div class="h2">📖 새 레시피 발견!</div><img src="${g.img(r.id)}" style="width:96px;height:96px;image-rendering:pixelated"><div class="ko">${g.ITEMS[r.id]}</div><div class="en">${g.esc(r.en)}</div>
      <p class="note">${Object.entries(r.need).map(([k, n]) => `${g.ITEMS[k]} ${n}`).join(' + ')}</p><div class="row"><button class="bk" id="rsay">🔊 듣기</button><button class="bk g" id="rok">좋아! ▶</button></div>`);
    $('#rsay').onclick = () => g.speak(r.en); g.speak(r.en); $('#rok').onclick = () => g.closeModal();
  }, 400);
  return true;
}
let potAt = null;
function potMenu(h) { potAt = h || potAt; lifeMoment('cookStart');
  const put = {};
  const paint = () => {
    const sum = Object.values(put).reduce((a, b) => a + b, 0);
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🍲 요리 냄비</div><p class="note">재료를 넣고 요리하면 새 레시피를 발견할 수 있어요! (📖 레시피북에 힌트)</p>
      <div class="slot" style="min-height:70px;background:#3A3A3A;border-color:#E07A10">${sum ? Object.entries(put).map(([k, n]) => `<button class="tile" data-out="${k}" style="background:#FFF4D0;display:inline-flex;align-items:center;gap:4px"><img src="${g.img(k)}" style="width:28px;height:28px;image-rendering:pixelated">×${n}</button>`).join('') : '<span style="color:#FFB04A">아래 재료를 눌러 냄비에 넣어요</span>'}</div>
      <div class="inv" style="margin-top:10px">${ING.map(k => { const left = (S.inv[k] || 0) - (put[k] || 0); return `<div style="${left > 0 ? '' : 'opacity:.4'}"><img src="${g.img(k)}">${g.ITEMS[k]}<br>${left}<br><button class="bk ${left > 0 ? 'y' : ''}" data-in="${k}" style="min-height:34px;padding:3px 8px;font-size:15px">넣기</button></div>`; }).join('')}</div>
      <div class="row"><button class="bk" id="pclr">비우기</button><button class="bk g" id="pcook" style="font-size:22px">🍳 요리하기</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal();
    document.querySelectorAll('#box [data-in]').forEach(b => b.onclick = () => { const k = b.dataset.in; if ((S.inv[k] || 0) - (put[k] || 0) > 0) { put[k] = (put[k] || 0) + 1; paint(); } });
    document.querySelectorAll('#box [data-out]').forEach(b => b.onclick = () => { const k = b.dataset.out; if (--put[k] <= 0) delete put[k]; paint(); });
    $('#pclr').onclick = () => { Object.keys(put).forEach(k => delete put[k]); paint(); };
    $('#pcook').onclick = () => {
      if (!Object.keys(put).length) return g.toast('재료를 먼저 넣어요!');
      const r = RECIPES.find(r => r.where === 'pot' && Object.keys(r.need).length === Object.keys(put).length && Object.entries(r.need).every(([k, n]) => put[k] === n));
      if (!r) { const close = RECIPES.find(r => r.where === 'pot' && Object.keys(put).every(k => r.need[k])); return g.toast(close ? '음… 거의 다 왔어! 재료 수를 바꿔 볼까?' : '이 재료로는 요리가 안 돼요. 레시피북 힌트를 봐요!'); }
      g.closeModal();
      missionThen(`🍲 ${g.ITEMS[r.id]} 요리`, () => { cookDone(r); });
    };
  };
  paint();
}
function cookDone(r, mult) {
  did('cook'); dinc('cook'); setTimeout(() => lifeMoment('cook'), 2500);
  mult = mult || 1;
  Object.entries(r.need).forEach(([k, n]) => S.inv[k] -= n * mult); const n = (r.n || 1) * mult; g.save();
  swing(); paintHot(); hud();
  craftFx(potAt || { x: CX + 1, y: BASE + 1, z: CZ - 4 }, 'pot', r.need, [[r.id, n]], SENT[r.id], () => discover(r));
}
function recipeBook() {
  const groups = Object.keys(WHERE).map(w => [w, RECIPES.filter(r => r.where === w)]);
  const found = RECIPES.filter(known).length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📖 레시피북 · 단어장 (요리 ${found}/${RECIPES.length})</div>
    ${groups.map(([w, rs]) => `<div class="h2" style="font-size:18px;text-align:left;margin-top:8px">${WHERE[w]}</div><div class="inv">${rs.map((r, i) => known(r)
      ? `<div><img src="${g.img(r.id)}">${g.ITEMS[r.id]}<br><b style="font-family:'Gowun Dodum';font-size:15px">${g.esc(r.en)}</b><br><span style="font-size:12px">${Object.entries(r.need).map(([k, n]) => `${g.ITEMS[k]} ${n}`).join(' + ')}</span><br><button class="bk" data-sp="${r.id}" style="min-height:32px;padding:2px 8px;font-size:14px">🔊</button></div>`
      : `<div style="background:#E8E0D0"><div style="font:400 34px Jua;height:34px;line-height:34px">❓</div>???<br><span style="font-size:12px">재료 ${Object.keys(r.need).length}가지<br>힌트: <img src="${g.img(Object.keys(r.need)[0])}" style="width:18px;height:18px;display:inline;vertical-align:-4px"> 가 들어가요</span></div>`).join('')}</div>`).join('')}
    <p class="note">🍲 요리 냄비는 화로 옆에 있어요. 재료를 섞어서 ❓ 레시피를 찾아봐요!</p>
    <div class="h2" style="font-size:20px;margin-top:14px">🔤 지오의 단어장 (${FURN.filter(k => ((S.words || {})[k] || 0) >= 3).length}/${FURN.length} ⭐)</div>
    <div class="inv">${FURN.map(k => { const n = (S.words || {})[k] || 0; return n ? `<div><img src="${g.img(k)}"><b style="font-family:'Gowun Dodum';font-size:16px">${g.esc(enOf(k))}</b><br>${'⭐'.repeat(Math.min(3, n))}${'☆'.repeat(Math.max(0, 3 - n))}<br><button class="bk" data-ws="${k}" style="min-height:30px;padding:2px 8px;font-size:14px">🔊</button></div>` : `<div style="background:#E8E0D0"><div style="font:400 30px Jua">❓</div><span style="font-size:12px">가구를 놓으면<br>생겨요</span></div>`; }).join('')}</div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-sp]').forEach(b => b.onclick = () => g.speak(RECIPES.find(r => r.id === b.dataset.sp).en));
  document.querySelectorAll('#box [data-ws]').forEach(b => b.onclick = () => g.speak(enOf(b.dataset.ws)));
}

// ───────── 만들기 연출: 재료가 날아가고 → 반짝/연기 → 완성품이 툭 튀어나와 줍기 ─────────
const SENT = { sponge: 'The sponge is made.', ropeladder: 'The rope ladder is made.', bridge: 'The rope bridge is made.', zipline: 'The zipline is made.', firepole: 'The fire pole is made.', hammock: 'The hammock is made.', pulley: 'The pulley basket is made.', scope: 'The telescope is made.', birdhouse: 'The birdhouse is made.', lantern: 'The lantern is made.', flag: 'The flag is made.', rope: 'The rope is made.', baked_potato: 'The potato is baked.', fried_egg: 'The egg is fried.', bread: 'The bread is baked.', cookie: 'The cookies are baked.', cake: 'The cake is baked.', pumpkin_pie: 'The pie is baked.', apple_pie: 'The pie is baked.', pancake: 'The pancakes are cooked.', omelet: 'The omelet is cooked.', carrot_soup: 'The soup is cooked.', potato_soup: 'The soup is cooked.', beet_soup: 'The soup is cooked.', pumpkin_soup: 'The soup is cooked.', salad: 'The salad is made.', melon_juice: 'The juice is made.', fence: 'The fence is made.', gate: 'The gate is made.', torch: 'The torches are made.', chair: 'The chair is made.', dtable: 'The table is made.', bookshelf: 'The bookshelf is made.', flowerpot: 'The flowerpot is made.', painting: 'The painting is made.', lamp: 'The lamp is made.', rug: 'The rug is made.', dogbed: 'The dog bed is made.', clock: 'The clock is made.', wardrobe: 'The wardrobe is made.', bugjar: 'The bug jar is made.', door: 'The door is made.', bed: 'The bed is made.', chest: 'The chest is made.', wool_r: 'The wool is dyed.', wool_o: 'The wool is dyed.', wool_y: 'The wool is dyed.', wool_g: 'The wool is dyed.', wool_b: 'The wool is dyed.', rail: 'The rails are made.', prail: 'The powered rails are made.', minecart: 'The minecart is made.', wslide: 'The water slide is made.', parasol: 'The beach umbrella is made.', sunbed: 'The sunbed is made.', sofa: 'The sofa is made.', tv: 'The TV is made.', cushion: 'The cushion is made.', plant: 'The plant is made.', curtain: 'The curtains are made.', fridge: 'The fridge is made.', stove: 'The stove is made.', sink: 'The sink is made.', bathtub: 'The bathtub is made.', basin: 'The washbasin is made.', mirror: 'The mirror is made.', bunkbed: 'The bunk bed is made.', toybox: 'The toy box is made.', chandelier: 'The chandelier is made.', lights: 'The string lights are made.', fountain: 'The fountain is made.', swing: 'The swing is made.', mailbox: 'The mailbox is made.', stairs: 'The stairs are made.', slab: 'The half block is made.', flowerbox: 'The flower box is made.', wool_p: 'The wool is dyed.', wool_v: 'The wool is dyed.', wool_c: 'The wool is dyed.', wool_l: 'The wool is dyed.', wool_n: 'The wool is dyed.', wool_e: 'The wool is dyed.', bucket: 'The bucket is made.', raincoat: 'The raincoat is made.', dogcoat: 'The raincoat is made.', stick: 'The sticks are made.', shears: 'The shears are made.', glass: 'The glass is made.', brick: 'The bricks are baked.' };
const ENN = { sponge: 'sponge', ropeladder: 'rope ladder', bridge: 'rope bridge', zipline: 'zipline', firepole: 'fire pole', hammock: 'hammock', pulley: 'pulley basket', scope: 'telescope', birdhouse: 'birdhouse', lantern: 'lantern', flag: 'flag', rope: 'rope', vine: 'vine', branch: 'branch', wslide: 'water slide', parasol: 'beach umbrella', sunbed: 'sunbed', shell: 'shell', rod: 'fishing rod', fish: 'fish', rail: 'rail', prail: 'powered rail', minecart: 'minecart', cupcake: 'cupcake', donut: 'donut', icecream: 'ice cream', pizza: 'pizza', ladder: 'ladder', bugjar: 'bug jar', wardrobe: 'wardrobe', shears: 'shears', raincoat: 'raincoat', dogcoat: 'raincoat', stick: 'sticks', snowball: 'snowballs', chair: 'chair', dtable: 'table', bookshelf: 'bookshelf', flowerpot: 'flowerpot', painting: 'painting', lamp: 'lamp', rug: 'rug', dogbed: 'dog bed', clock: 'clock', flower: 'flower', heart: 'heart', emerald: 'emeralds', diamond: 'diamond', iron: 'iron', gold: 'gold', copper: 'copper', wood: 'wood', log: 'log', cobble: 'cobblestone', stone: 'stone', dirt: 'dirt', sand: 'sand', leaves: 'leaves', wheat: 'wheat', seeds: 'seeds', carrot: 'carrot', potato: 'potato', apple: 'apple', egg: 'egg', milk: 'milk', wool: 'wool', beetroot: 'beetroot', beet_seeds: 'beetroot seeds', pumpkin: 'pumpkin', pumpkin_seeds: 'pumpkin seeds', melon: 'melon', melon_seeds: 'melon seeds', water_bucket: 'water bucket', torch: 'torches', door: 'door', bed: 'bed', chest: 'chest', wool_r: 'red wool', wool_o: 'orange wool', wool_y: 'yellow wool', wool_g: 'green wool', wool_b: 'blue wool', sofa: 'sofa', tv: 'TV', cushion: 'cushion', plant: 'plant', curtain: 'curtains', fridge: 'fridge', stove: 'stove', sink: 'sink', bathtub: 'bathtub', basin: 'washbasin', mirror: 'mirror', bunkbed: 'bunk bed', toybox: 'toy box', chandelier: 'chandelier', lights: 'string lights', fountain: 'fountain', swing: 'swing', mailbox: 'mailbox', stairs: 'stairs', slab: 'half block', flowerbox: 'flower box', wool_p: 'pink wool', wool_v: 'purple wool', wool_c: 'sky blue wool', wool_l: 'lime wool', wool_n: 'brown wool', wool_e: 'gray wool', fence: 'fence', gate: 'gate', bucket: 'bucket', glass: 'glass', brick: 'bricks', pick: 'pickaxe', axe: 'axe', shovel: 'shovel', hoe: 'hoe', sword: 'sword' };
const enOf = k => (RECIPES.find(r => r.id === k) || {}).en || ENN[k] || k;
const texCache = {};
function texOf(url) { if (texCache[url]) return texCache[url]; const t = new THREE.TextureLoader().load(url); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return texCache[url] = t; }
let AC = null;
function sfx(type) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain(); o.connect(gn); gn.connect(AC.destination);
    if (type === 'ding') { o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1320, t + .12); gn.gain.setValueAtTime(.25, t); gn.gain.exponentialRampToValueAtTime(.001, t + .7); o.start(t); o.stop(t + .7); }
    else if (type === 'magic') { o.type = 'triangle'; [660, 880, 1100, 1320, 1760].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * .07)); gn.gain.setValueAtTime(.001, t); gn.gain.linearRampToValueAtTime(.2, t + .03); gn.gain.exponentialRampToValueAtTime(.001, t + .8); o.start(t); o.stop(t + .82); }
    else if (type === 'whistle') { o.type = 'square'; o.frequency.setValueAtTime(740, t); o.frequency.setValueAtTime(880, t + .25); gn.gain.setValueAtTime(.001, t); gn.gain.linearRampToValueAtTime(.07, t + .05); gn.gain.setValueAtTime(.07, t + .45); gn.gain.linearRampToValueAtTime(.001, t + .7); o.start(t); o.stop(t + .72); }
    else if (type === 'owl') { o.type = 'sine'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(330, t + .35); o.frequency.setValueAtTime(420, t + .55); o.frequency.exponentialRampToValueAtTime(320, t + 1.05); gn.gain.setValueAtTime(.001, t); gn.gain.linearRampToValueAtTime(.18, t + .08); gn.gain.linearRampToValueAtTime(.001, t + .4); gn.gain.linearRampToValueAtTime(.18, t + .62); gn.gain.linearRampToValueAtTime(.001, t + 1.1); o.start(t); o.stop(t + 1.15); }
    else if (type === 'tap') { o.type = 'square'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(140, t + .05); gn.gain.setValueAtTime(.07, t); gn.gain.exponentialRampToValueAtTime(.001, t + .07); o.start(t); o.stop(t + .07); }   // 🔨 톡
    else if (type === 'pop') { o.type = 'triangle'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1100, t + .08); gn.gain.setValueAtTime(.25, t); gn.gain.exponentialRampToValueAtTime(.001, t + .15); o.start(t); o.stop(t + .15); }
    else if (type === 'whoosh') { o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(700, t + .2); gn.gain.setValueAtTime(.08, t); gn.gain.exponentialRampToValueAtTime(.001, t + .25); o.start(t); o.stop(t + .25); }
    else if (type === 'crunch') { o.disconnect(); const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .12, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; n.connect(f); f.connect(gn); gn.connect(AC.destination); gn.gain.setValueAtTime(.35, t); [0, .16, .32].forEach(dl => { const nn = AC.createBufferSource(); nn.buffer = b; nn.connect(f); nn.start(t + dl); }); }
  } catch (e) {}
}
const flyers = [], fxs = [], drops = [];
function spriteOf(url, sc) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texOf(url), transparent: true, depthWrite: false })); s.scale.set(sc, sc, 1); scene.add(s); return s; }
function puff(pos, kind) {   // 반짝이·연기·불꽃 알갱이
  const col = kind === 'spark' ? 0xFFE14D : kind === 'fire' ? 0xFF7A1A : kind === 'water' ? 0x7FD0FF : 0xDDDDDD; const sp_ = kind === 'spark' || kind === 'water';
  const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), new THREE.MeshBasicMaterial({ color: col, transparent: true }));
  m.position.copy(pos).add(new THREE.Vector3((Math.random() - .5) * .6, Math.random() * .2, (Math.random() - .5) * .6));
  m.userData = { v: new THREE.Vector3((Math.random() - .5) * (sp_ ? (kind === 'water' ? 1.2 : 3) : .4), sp_ ? 2 + Math.random() * 2 : .8 + Math.random() * .6, (Math.random() - .5) * (sp_ ? (kind === 'water' ? 1.2 : 3) : .4)), life: kind === 'smoke' ? 1.4 : .8, max: kind === 'smoke' ? 1.4 : .8, grow: kind === 'smoke' };
  scene.add(m); fxs.push(m);
}
// st: 만드는 곳 {x,y,z}, kind: table/furnace/pot, need: 재료, outs: [[아이템, 개수]], sentence, onPick: 다 주운 뒤
function craftFx(st, kind, need, outs, sentence, onPick) {
  if (kind === 'table') did('craft');
  const top = new THREE.Vector3(st.x + .5, st.y + 1.15, st.z + .5), from = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.2, P_.pos.z);
  const ings = []; Object.entries(need).forEach(([k, n]) => { for (let i = 0; i < Math.min(n, 4); i++) ings.push(k); });
  ings.forEach((k, i) => setTimeout(() => { const s = spriteOf(g.img(k), .42); s.position.copy(from); flyers.push({ s, a: from.clone(), b: top.clone(), t: 0, dur: .55 }); sfx('whoosh'); }, i * 140));
  const cookT = kind === 'table' ? 300 : 2400, t0 = ings.length * 140 + 600;
  setTimeout(() => {
    const n = kind === 'table' ? 0 : Math.floor(cookT / 120);
    for (let i = 0; i < n; i++) setTimeout(() => { puff(top, 'smoke'); if (i % 2) puff(top.clone().add(new THREE.Vector3(0, -.3, 0)), 'fire'); }, i * 120);
    if (kind !== 'table') say(kind === 'furnace' ? '굽는 중… 🔥' : '보글보글 끓는 중… 🍲');
    if (Object.keys(need).length) g.wordSay(kind === 'furnace' ? 'Bake!' : kind === 'pot' ? 'Cook!' : 'Make!');
  }, t0);
  setTimeout(() => {
    for (let i = 0; i < 14; i++) puff(top, 'spark');
    sfx('ding'); if (sentence) g.speak(sentence);
    let left = outs.length || 1;
    outs.forEach(([k, n, img, en]) => spawnDrop(top, k, n, img, en, () => { if (--left <= 0 && onPick) onPick(); }));
  }, t0 + cookT);
}
function spawnDrop(pos, k, n, img, enx, onPick) {
  const url = img || g.img(k), m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ map: texOf(url), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
  const toP = new THREE.Vector3(P_.pos.x - pos.x, 0, P_.pos.z - pos.z).normalize();
  m.position.copy(pos); scene.add(m);
  const en = k ? enOf(k) : enx || '', lab = makeLabel(`${en}${k && g.ITEMS[k] ? '  ' + g.ITEMS[k] : ''}${n > 1 ? ' ×' + n : ''}`); lab.position.set(0, .55, 0); m.add(lab);
  m.userData.drop = true;
  drops.push({ m, k, n, en, onPick, v: new THREE.Vector3(toP.x * 1.6, 4.5, toP.z * 1.6), t: 0, ground: false });
  sfx('pop');
}
const RUNGJI_YUM = ['냄새 좋다! 나도 한 입만~', '우와, 맛있겠다!', '지오 요리사 최고! 🐶', '멍멍! 나도 먹고 싶어!'];
function pickDrop(d) {
  const i = drops.indexOf(d); if (i < 0) return; drops.splice(i, 1);
  scene.remove(d.m); d.m.geometry.dispose();
  if (d.k) { g.give(d.k, d.n); sel = d.k; mode = 'place'; }
  g.save(); paintHot(); hud(); sfx('pop');
  say(`${d.en}${d.k ? ' · ' + g.ITEMS[d.k] : ''} +${d.n || 1}! 🎒`);
  if (d.k && FOOD[d.k] && Math.random() < .7) setTimeout(() => dogSay(RUNGJI_YUM[Math.floor(Math.random() * RUNGJI_YUM.length)]), 900);
  d.onPick && d.onPick();
}
function tickFx(dt) {
  for (let i = flyers.length - 1; i >= 0; i--) { const f = flyers[i]; f.t += dt; const u = Math.min(1, f.t / f.dur); f.s.position.lerpVectors(f.a, f.b, u); f.s.position.y += Math.sin(u * Math.PI) * .8; if (u >= 1) { scene.remove(f.s); flyers.splice(i, 1); puff(f.b, 'spark'); } }
  for (let i = fxs.length - 1; i >= 0; i--) { const m = fxs[i], u = m.userData; u.life -= dt; m.position.addScaledVector(u.v, dt); if (!u.grow) u.v.y -= 6 * dt; else m.scale.setScalar(1 + (1 - u.life / u.max) * 2.5); m.material.opacity = Math.max(0, u.life / u.max); if (u.life <= 0) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); fxs.splice(i, 1); } }
  for (const d of drops.slice()) {
    d.t += dt;
    if (!d.ground) { d.v.y -= 15 * dt; const np = d.m.position.clone().addScaledVector(d.v, dt); if (solid(get(Math.floor(np.x), Math.floor(np.y - .3), Math.floor(np.z)))) { d.ground = true; d.base = Math.floor(np.y - .3) + 1.35; d.m.position.x = np.x; d.m.position.z = np.z; } else if (solid(get(Math.floor(np.x), Math.floor(np.y), Math.floor(np.z)))) { d.v.x = d.v.z = 0; d.m.position.y = np.y; } else d.m.position.copy(np); }
    else d.m.position.y = d.base + Math.sin(d.t * 3) * .08;
    d.m.rotation.y += dt * 2.2;
    const dist = Math.hypot(P_.pos.x - d.m.position.x, P_.pos.z - d.m.position.z);
    if (d.t > 20) d.m.position.lerp(new THREE.Vector3(P_.pos.x, P_.pos.y + 1, P_.pos.z), .1);   // 너무 오래 두면 지오에게 날아와요
    if ((d.t > .8 && dist < 1.5 && Math.abs(P_.pos.y + .8 - d.m.position.y) < 2.2) || d.t > 21) pickDrop(d);
    else if (d.t > 1.2 && d.t < 1.3 && dist >= 1.5) say('반짝이는 걸 주우러 가자! ✨');
  }
}
function hitDrop() { const hs = ray.intersectObjects(drops.map(d => d.m), false); if (!hs.length) return null; return drops.find(d => d.m === hs[0].object); }
addEventListener('pagehide', () => { drops.slice().forEach(d => { if (d.k) g.give(d.k, d.n); }); drops.length = 0; g.save(); });
// 먹을 때: 부스러기 + 냠냠 소리
function eatFx(k) { sfx('crunch'); const head = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.45, P_.pos.z); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), new THREE.MeshBasicMaterial({ color: [0xE0A060, 0xC9873E, 0xFFE08A][i % 3], transparent: true })); m.position.copy(head); m.userData = { v: new THREE.Vector3((Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2), life: .7, max: .7 }; scene.add(m); fxs.push(m); } const c = document.getElementById('cFood'); if (c) { c.style.transition = 'none'; c.style.background = '#6CC04A'; setTimeout(() => { c.style.transition = 'background 1s'; c.style.background = ''; }, 300); } }

// ───────── 🎯 목표 ① 룽지의 오늘의 부탁 ─────────
const DREQ = [
  { t: 'feed', k: 'cake', ko: '케이크 먹고 싶어!', en: 'I want some cake.' },
  { t: 'feed', k: 'bread', ko: '빵 먹고 싶어!', en: 'I want some bread.' },
  { t: 'feed', k: 'cookie', ko: '쿠키 먹고 싶어!', en: 'I want a cookie.' },
  { t: 'feed', k: 'apple', ko: '사과 먹고 싶어!', en: 'I want an apple.' },
  { t: 'feed', k: 'baked_potato', ko: '구운 감자 먹고 싶어!', en: 'I want a baked potato.' },
  { t: 'feed', k: 'fried_egg', ko: '달걀 프라이 먹고 싶어!', en: 'I want a fried egg.' },
  { t: 'ani', k: 'sheep', ko: '양 친구가 한 마리 더 있으면 좋겠어!', en: 'I want a new sheep friend.' },
  { t: 'ani', k: 'cow', ko: '소 친구가 한 마리 더 있으면 좋겠어!', en: 'I want a new cow friend.' },
  { t: 'ani', k: 'pig', ko: '돼지 친구가 한 마리 더 있으면 좋겠어!', en: 'I want a new pig friend.' },
  { t: 'ani', k: 'chicken', ko: '닭 친구가 한 마리 더 있으면 좋겠어!', en: 'I want a new chicken friend.' },
  { t: 'harv', k: 'wheat', n: 5, ko: '밀 5개 수확해 줘!', en: 'Please harvest five wheat.' },
  { t: 'harv', k: 'carrot', n: 3, ko: '당근 3개 수확해 줘!', en: 'Please harvest three carrots.' },
  { t: 'harv', k: 'potato', n: 3, ko: '감자 3개 수확해 줘!', en: 'Please harvest three potatoes.' },
  { t: 'mine', k: 'cobble', n: 8, ko: '돌 8개 캐 줘!', en: 'Please dig up eight stones.', pick: true },
  { t: 'help', n: 1, ko: '마을 사람 한 명을 도와줘!', en: 'Please help a villager.' }
];
const cnt = () => S.cnt || (S.cnt = { harv: {}, mine: {}, help: 0 });
const mineCount = k => S.ani3d.filter(d => d.mine && d.k === k).length;
function todayReq() {
  const t = today();
  if (!S.dreq || S.dreq.date !== t) {
    let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pool = DREQ.map((r, i) => i).filter(i => !DREQ[i].pick || S.tools.pick);
    const i = pool[h % pool.length], r = DREQ[i], c = cnt();
    S.dreq = { date: t, i, done: false, base: r.t === 'ani' ? mineCount(r.k) : r.t === 'harv' ? (c.harv[r.k] || 0) : r.t === 'mine' ? (c.mine[r.k] || 0) : r.t === 'help' ? c.help : 0, shown: false };
    g.save();
  }
  return { q: S.dreq, r: DREQ[S.dreq.i] };
}
function reqProgress() {
  const { q, r } = todayReq(), c = cnt();
  if (q.done) return [1, 1];
  if (r.t === 'feed') return [0, 1];
  if (r.t === 'ani') return [Math.min(1, mineCount(r.k) - q.base), 1];
  if (r.t === 'harv') return [Math.min(r.n, (c.harv[r.k] || 0) - q.base), r.n];
  if (r.t === 'mine') return [Math.min(r.n, (c.mine[r.k] || 0) - q.base), r.n];
  if (r.t === 'help') return [Math.min(r.n, c.help - q.base), r.n];
  return [0, 1];
}
function reqText() { const { q, r } = todayReq(), [a, b] = reqProgress(); return q.done ? '🐶 오늘의 부탁 완료! 내일 또 부탁할게 💕' : `🐶 오늘의 부탁: ${r.ko}${b > 1 || r.t !== 'feed' ? ` (${a}/${b})` : ''}`; }
let reqT = 0;
function tickReq(dt) {
  if (!worldOpen() || (reqT -= dt) > 0) return; reqT = 1;
  const { q, r } = todayReq();
  if (!q.shown && !g.paused && !ghostOn()) { q.shown = true; g.save(); dogSay(r.ko); setTimeout(() => g.speak(r.en), 400); hud(); return; }
  if (!q.done && r.t !== 'feed') { const [a, b] = reqProgress(); if (a >= b) reqDone(); }
  const e = document.getElementById('qReq'); if (e) e.textContent = reqText();
}
function reqDone() {
  const { q, r } = todayReq(); if (q.done) return; q.done = true;
  const free = Object.keys(WEAR).filter(w => !(S.dogWear || []).includes(w)); let gift;
  if (free.length && Math.random() < .5) { (S.dogWear = S.dogWear || []).push(free[0]); gift = { t: `${S.dogName} 옷: ${WEAR[free[0]]}` }; }
  else { g.give('emerald', 2); g.give('diamond', 1); gift = { t: '에메랄드 2 + 다이아 1', img: g.img('emerald') }; }
  g.save(); hearts({ b: { pos: D_.pos, h: .9 } }, 10); dogSay('Thank you! 고마워 💕'); setTimeout(() => g.speak('Thank you!'), 300);
  setTimeout(() => giftReveal('🐶 오늘의 부탁 완료!', [{ t: r.ko }, gift]), 900);
  hud();
}
// 룽지에게 음식 주기 (먹고 싶다던 음식일 때)
function feedDog(k) {
  const { q, r } = todayReq();
  if (r.t === 'feed' && !q.done && r.k === k) { S.inv[k]--; eatFxAt(D_.pos); paintHot(); reqDone(); return true; }
  dogSay(q.done ? '배불러~ 고마워!' : r.t === 'feed' ? `나는 지금 ${g.ITEMS[r.k]}가 먹고 싶어!` : r.ko);
  return true;
}
function eatFxAt(pos) { sfx('crunch'); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), new THREE.MeshBasicMaterial({ color: [0xE0A060, 0xC9873E, 0xFFE08A][i % 3], transparent: true })); m.position.set(pos.x, pos.y + .7, pos.z); m.userData = { v: new THREE.Vector3((Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2), life: .7, max: .7 }; scene.add(m); fxs.push(m); } }

// ───────── 🎯 목표 ② 마을 주민 (영어로 부탁 → 가져다주면 영어 미션 → 에메랄드) ─────────
const VILL = [
  { id: 'tom', name: 'Tom', ko: '농부 톰', robe: 0x5A9A3A, hat: 0xE8C84A, x: 95.5, z: 56, box: [86, 101, 54, 59], quests: [
    { need: { wheat: 5 }, en: 'Please bring me five wheat.', ko: '밀 5개 가져다줄래?', gift: ['beet_seeds', 3] },
    { need: { carrot: 4 }, en: 'Please bring me four carrots.', ko: '당근 4개 가져다줄래?', gift: ['pumpkin_seeds', 2] },
    { need: { potato: 4 }, en: 'Please bring me four potatoes.', ko: '감자 4개 가져다줄래?', gift: ['melon_seeds', 2] },
    { need: { pumpkin: 1 }, en: 'Please bring me a pumpkin.', ko: '호박 1개 가져다줄래?', gift: ['cake', 1] },
    { need: { bread: 2 }, en: 'Please bring me some bread.', ko: '빵 2개 가져다줄래?', gift: ['diamond', 1] }] },
  { id: 'bella', name: 'Bella', ko: '건축가 벨라', robe: 0xE07A10, hat: 0xF2C230, x: 24.5, z: 58, box: [17, 30, 56, 62], quests: [
    { need: { wood: 8 }, en: 'Please bring me eight pieces of wood.', ko: '나무 8개 가져다줄래?', gift: ['fence', 8] },
    { need: { cobble: 10 }, en: 'Please bring me ten stones.', ko: '조약돌 10개 가져다줄래?', gift: ['gate', 1] },
    { need: { brick: 6 }, en: 'Please bring me six bricks.', ko: '벽돌 6개 가져다줄래?', gift: ['glass', 4] },
    { need: { glass: 4 }, en: 'Please bring me four glass blocks.', ko: '유리 4개 가져다줄래?', gift: ['iron', 3] },
    { need: { fence: 8 }, en: 'Please bring me eight fences.', ko: '울타리 8개 가져다줄래?', gift: ['diamond', 1] }] },
  { id: 'ben', name: 'Ben', ko: '제빵사 벤', robe: 0xF4F4F4, hat: 0xFFFFFF, x: 52.5, z: 11.5, box: [50.5, 55.5, 10.5, 12.3], quests: [
    { need: { apple: 3 }, en: 'Please bring me three apples.', ko: '사과 3개 가져다줄래?', gift: ['cookie', 4] },
    { need: { egg: 3 }, en: 'Please bring me three eggs.', ko: '달걀 3개 가져다줄래?', gift: ['bucket', 1] },
    { need: { milk: 2 }, en: 'Please bring me some milk.', ko: '우유 2개 가져다줄래?', gift: ['pumpkin_pie', 1] },
    { need: { cookie: 4 }, en: 'Please bring me four cookies.', ko: '쿠키 4개 가져다줄래?', gift: ['apple_pie', 1] },
    { need: { cake: 1 }, en: 'Please bring me a cake.', ko: '케이크 1개 가져다줄래?', gift: ['diamond', 1] }] }
];
const SHOP = [
  { k: 'beet_seeds', n: 4, cost: 1 }, { k: 'pumpkin_seeds', n: 3, cost: 1 }, { k: 'melon_seeds', n: 3, cost: 1 },
  { k: 'torch', n: 4, cost: 1 }, { k: 'bed', n: 1, cost: 3 }, { k: 'chest', n: 1, cost: 2 }, { k: 'door', n: 1, cost: 1 },
  { k: 'fence', n: 8, cost: 1 }, { k: 'gate', n: 1, cost: 1 }, { k: 'bucket', n: 1, cost: 2 }, { k: 'cake', n: 1, cost: 2 }, { k: 'diamond', n: 1, cost: 3 }
];
const villagers = [];
function makeVillager(v) {
  const root = new THREE.Group(), skin = lam(0xE8B890);
  const face = faceTexture(P => { P('#E8B890', 0, 0, 16, 16); P('#fff', 3, 6, 3, 2); P('#2B6B2B', 4, 6, 2, 2); P('#fff', 10, 6, 3, 2); P('#2B6B2B', 10, 6, 2, 2); P('#C98A60', 7, 8, 2, 4); P('#8B5A2B', 5, 13, 6, 1); });
  const head = box(.5, .55, .5, [skin, skin, lam(v.hat), skin, new THREE.MeshLambertMaterial({ map: face }), skin]); head.position.y = 1.58;
  const hat = box(.6, .12, .6, lam(v.hat)); hat.position.y = 1.9;
  const robe = box(.55, 1.05, .38, lam(v.robe)); robe.position.y = .78;
  const arms = box(.62, .2, .3, lam(v.robe)); arms.position.set(0, 1.0, .12);
  const shoes = box(.5, .2, .4, lam(0x3A2A1A)); shoes.position.y = .1;
  root.add(head, hat, robe, arms, shoes);
  const lab = makeLabel(`${v.ko} ${v.name}`); lab.position.set(0, 2.35, 0); root.add(lab);
  const mark = makeLabel('❗'); mark.position.set(0, 2.75, 0); mark.visible = false; root.add(mark); root.userData.mark = mark;
  return root;
}
function initVillage() {
  VILL.forEach(v => { const m = makeVillager(v); m.position.set(v.x, BASE + 1, v.z); scene.add(m); m.traverse(o => o.userData.vill = v.id);
    villagers.push({ v, m, b: { pos: new THREE.Vector3(v.x, BASE + 1.01, v.z), vel: new THREE.Vector3(), w: .28, h: 1.9, ground: false }, tgt: null, tt: Math.random() * 3 }); });
  // 지역 이름표 + 길 표지판
  ZONES.forEach(zn => { if (zn.id === 'home' || zn.id === 'sun' || zn.id === 'station') return; const lab = makeLabel(zn.name); const y = (zn.id === 'lake' ? BASE + 3 : BASE + 6); lab.position.set(zn.x + .5, y, zn.z + .5); scene.add(lab); });
  ZONES.slice(1).forEach(zn => { const dx = zn.x - CX, dz = zn.z - CZ, d = Math.hypot(dx, dz), px = CX + dx / d * 16, pz = CZ + dz / d * 16; const lab = makeLabel(`➡ ${zn.name}`); lab.position.set(px + .5, height(Math.round(px), Math.round(pz)) + 2.4, pz + .5); scene.add(lab); });
}
// 매번 달라지는 부탁: 물건·개수·말투를 섞어서 외울 수 없게 (모든 조합 원어민 음성)
const VREQ = {"nums": ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], "items": {"wheat": {"one": "one bundle of wheat", "pl": "bundles of wheat", "max": 8}, "carrot": {"one": "one carrot", "pl": "carrots", "max": 8}, "potato": {"one": "one potato", "pl": "potatoes", "max": 8}, "apple": {"one": "one apple", "pl": "apples", "max": 6}, "egg": {"one": "one egg", "pl": "eggs", "max": 5}, "pumpkin": {"one": "one pumpkin", "pl": "pumpkins", "max": 3}, "beetroot": {"one": "one beetroot", "pl": "beetroots", "max": 5}, "wood": {"one": "one piece of wood", "pl": "pieces of wood", "max": 10}, "cobble": {"one": "one cobblestone", "pl": "cobblestones", "max": 10}, "brick": {"one": "one brick", "pl": "bricks", "max": 8}, "glass": {"one": "one glass block", "pl": "glass blocks", "max": 6}, "fence": {"one": "one fence", "pl": "fences", "max": 8}, "torch": {"one": "one torch", "pl": "torches", "max": 6}, "milk": {"one": "one bottle of milk", "pl": "bottles of milk", "max": 3}, "cookie": {"one": "one cookie", "pl": "cookies", "max": 6}, "bread": {"one": "one loaf of bread", "pl": "loaves of bread", "max": 3}, "cake": {"one": "one cake", "pl": "cakes", "max": 2}}, "pools": {"tom": ["wheat", "carrot", "potato", "pumpkin", "beetroot", "egg"], "bella": ["wood", "cobble", "brick", "glass", "fence", "torch"], "ben": ["apple", "egg", "milk", "wheat", "cookie", "bread", "cake"], "jenny": ["apple", "carrot", "wheat", "egg", "torch", "bread", "cookie"]}, "frames": ["Please bring me {X}.", "Can you bring me {X}?", "I need {X}.", "Could you get me {X}, please?"]};
const VGIFT = { tom: [['beet_seeds', 3], ['pumpkin_seeds', 2], ['melon_seeds', 2], ['seeds', 5], ['bucket', 1]], bella: [['fence', 6], ['gate', 1], ['iron', 2], ['torch', 4], ['glass', 3]], jenny: [['flowerpot', 1], ['cake', 1], ['pumpkin_seeds', 2], ['wool_y', 4], ['cookie', 3]], ben: [['cookie', 4], ['cake', 1], ['pumpkin_pie', 1], ['apple_pie', 1], ['bread', 2]] };
const vq = id => { if (!S.vq) S.vq = {}; return S.vq[id] || 0; };
function vreq(id) {
  if (!S.vreq) S.vreq = {};
  if (!S.vreq[id]) {
    const pool = VREQ.pools[id], last = S.vlast && S.vlast[id], ks = pool.filter(k => k !== last), k = ks[Math.floor(Math.random() * ks.length)], it = VREQ.items[k];
    const maxN = Math.min(it.max, 3 + vq(id)), n = (k === 'wheat' ? 2 : 1) + Math.floor(Math.random() * Math.max(1, maxN - (k === 'wheat' ? 1 : 0)));
    S.vreq[id] = { k, n: Math.min(n, it.max), f: Math.floor(Math.random() * VREQ.frames.length), heard: 0 }; g.save();
  }
  return S.vreq[id];
}
const reqX = r => { const it = VREQ.items[r.k]; return r.n === 1 ? it.one : `${VREQ.nums[r.n]} ${it.pl}`; };
const reqSentence = (r, f) => VREQ.frames[f == null ? r.f : f].replace('{X}', reqX(r));
function tickVillagers(dt) {
  for (const a of villagers) {
    if (a.v.id === 'jenny') { tickJenny(a, dt); continue; }
    if (NBF[a.v.id]) { tickNB(a, dt); continue; }
    const dp = Math.hypot(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    if ((dp < 3.5 && !ghostOn()) || g.paused) { a.b.vel.x = a.b.vel.z = 0; if (dp < 3.5 && !ghostOn()) a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z); }
    else {
      a.tt -= dt; if (a.tt <= 0) { a.tt = 3 + Math.random() * 5; const bx = a.v.box; a.tgt = Math.random() < .5 ? null : [Math.max(bx[0], Math.min(bx[1], a.b.pos.x + (Math.random() - .5) * 6)), Math.max(bx[2], Math.min(bx[3], a.b.pos.z + (Math.random() - .5) * 4))]; }
      if (a.tgt) { const dx = a.tgt[0] - a.b.pos.x, dz = a.tgt[1] - a.b.pos.z, d = Math.hypot(dx, dz); if (d > .3) { a.b.vel.x = dx / d * .9; a.b.vel.z = dz / d * .9; a.m.rotation.y = Math.atan2(dx, dz); } else { a.b.vel.x = a.b.vel.z = 0; a.tgt = null; } } else a.b.vel.x = a.b.vel.z = 0;
    }
    moveBody(a.b, dt); if (a.b.hitWall) { a.tgt = null; a.tt = 0; }
    if (a.b.pos.y < -5) a.b.pos.set(a.v.x, BASE + 2, a.v.z);
    a.m.position.copy(a.b.pos);
    const r = vreq(a.v.id); a.m.userData.mark.visible = !!r.heard && (S.inv[r.k] || 0) >= r.n;   // 한 번 들어 본 부탁만 ❗
  }
}
function hitVillager() { const hs = ray.intersectObjects(villagers.map(a => a.m), true); if (!hs.length) return null; const id = hs[0].object.userData.vill; return villagers.find(a => a.v.id === id); }
function talkVillager(a, again) {
  const v = a.v, r = vreq(v.id), en = again ? 'Hmm, ' + reqSentence(r, 2).replace(/^I/, 'I') : reqSentence(r), has = (S.inv[r.k] || 0) >= r.n, showKo = R().showKo;
  r.heard = (r.heard || 0) + 1; g.save();
  g.speak(again ? reqSentence(r, 2) : reqSentence(r), false, v.voice);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${g.esc(v.name)}</div>
    <div class="en" style="font-size:28px">"${g.esc(en)}"</div>
    ${showKo ? `<div class="ko">${g.ITEMS[r.k]} ${r.n}개 가져다줄래?</div>` : ''}
    <div id="vHint" style="min-height:10px"></div>
    <div class="row"><button class="bk" id="vSay">🔊 다시 듣기</button><button class="bk" id="vHintB">💡 힌트</button></div>
    <div class="row"><button class="bk ${has ? 'g' : ''}" id="vGive" style="font-size:20px">🤝 가져왔어요!</button>${VSHOP[v.id] ? `<button class="bk y" id="vShop">🛒 가게 (💎 ${S.inv.emerald || 0})</button>` : ''}</div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#vSay').onclick = () => g.speak(again ? reqSentence(r, 2) : reqSentence(r), false, v.voice);
  $('#vHintB').onclick = () => {   // 그림만 보여줘요 (한글 없이)
    if (!S.hintLog) S.hintLog = {}; S.hintLog[r.k] = (S.hintLog[r.k] || 0) + 1; g.save();
    $('#vHint').innerHTML = `<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:6px 0">${Array.from({ length: r.n }, () => `<img src="${g.img(r.k)}" style="width:40px;height:40px;image-rendering:pixelated;border:2px solid #111;background:#fff">`).join('')}</div>`;
  };
  if ($('#vShop')) $('#vShop').onclick = () => shopMenu(a);
  $('#vGive').onclick = () => {
    if (!has) { if (!S.vmiss) S.vmiss = {}; S.vmiss[r.k] = (S.vmiss[r.k] || 0) + 1; g.save(); return talkVillager(a, true); }   // 잘못 알아들었으면 다시 말해 줘요
    g.closeModal();
    missionThen(`🤝 ${v.ko} 도와주기`, () => {
      S.inv[r.k] -= r.n; S.vq[v.id] = vq(v.id) + 1; cnt().help++; luckTry(); if (!S.vlast) S.vlast = {}; S.vlast[v.id] = r.k; S.vreq[v.id] = null; g.save(); paintHot();
      g.speak('Thank you so much!', false, v.voice); hearts({ b: { pos: a.b.pos, h: 2 } }, 8); if (v.id === 'jenny') jenXP('help');
      const gift = VGIFT[v.id][Math.floor(Math.random() * VGIFT[v.id].length)], outs = [['emerald', 1 + Math.ceil(r.n / 3)], gift];
      craftFx({ x: Math.floor(a.b.pos.x), y: Math.floor(a.b.pos.y) - 1, z: Math.floor(a.b.pos.z) }, 'table', {}, outs, null, null);
      say(`${v.name}: Thank you so much! 💕`);
      if (S.vq[v.id] % 3 === 0) { const w = g.giveWear && g.giveWear(); if (w) setTimeout(() => g.toast(`🎁 ${v.ko}가 ${S.dogName} 옷을 선물했어요: ${w}`), 2500); }
    });
  };
}



// ───────── 🗣 생활영어 순간 ─────────
// 일상 장면이 오면 룽지가 말을 걸고 지오 머리 위에 🗣 말풍선이 떠요. 누르면 대답 카드를 골라 말해요 (안 누르면 사라져요).
// 장면마다 하루 한 번 · 3번 말하면 2단계(조금 긴 문장) · 6번이면 3단계(요리는 수동태 현재형). 말하면 🐷 저금통에 쌓여요.
const dspeak = t => g.speak(t, false, 'dog_');
const LIFE = {
  greet: { ko: '👋 인사', d: 'Hi, Jio! Let\'s play!', c: [["Hi, Rungji!", "Let's go!"], ["Hi, Rungji! How are you today?", "Let's go! What should we do today?"]] },
  morning: { ko: '🌅 아침', d: 'Good morning, Jio!', c: [["Good morning, Rungji!", "Good morning!"], ["Good morning, Rungji! Did you sleep well?", "Good morning! It's a beautiful day!"]] },
  hungry: { ko: '🍽 배고파요', d: 'Are you hungry?', c: [["I'm hungry.", "Yes, I'm hungry."], ["I'm so hungry. Let's eat something!", "Yes! Let's have some food."]] },
  eat: { ko: '😋 냠냠', d: 'Yummy! How is it?', c: [["It's delicious!", "I'm full."], ["It's really delicious!", "I'm full. Thank you!"]] },
  cook: { ko: '🍳 요리', d: 'Wow! What did you make?', c: [["I made it!", "Let's eat!"], ["I made it myself!", "It smells good! Let's eat!"], ["It is cooked!", "The food is cooked!"]] },
  bed: { ko: '🌙 잘 시간', d: "It's late. I'm sleepy.", c: [["It's time for bed.", "Good night, Rungji!"], ["It's time for bed. Let's go home!", "Good night, Rungji! See you tomorrow!"]] },
  bye: { ko: '👋 마무리', d: 'We have to go home soon.', c: [["Okay!", "See you tomorrow!"], ["Okay! I had so much fun today!", "See you tomorrow, Rungji!"]] }
};
const lifeLv = k => { const n = (S.life || {})[k] || 0; return n >= 3 && LIFE[k].c[1] ? 2 : 1; };
let lifeQ = [], lifeCur = null, lifeT = 0, lifeEl = null, greetT = 3;
function lifeMoment(k) {
  const d = g.day(); d.life = d.life || {};
  if (MEADOW && S.jen && !S.jen.wel2) return;   // 제니 이사 소식부터
  if (d.life[k] || lifeQ.includes(k) || lifeCur === k || !worldOpen()) return;
  lifeQ.push(k);
}
function lifeBubble() {
  if (!lifeEl) { lifeEl = document.createElement('button'); lifeEl.id = 'lifeB'; lifeEl.style.cssText = 'position:fixed;z-index:5;right:16px;bottom:96px;background:#fff;border:4px solid #111;border-radius:18px;padding:6px 12px;font:400 20px Jua,sans-serif;box-shadow:3px 3px 0 rgba(0,0,0,.35);display:none;animation:lbob 1s ease-in-out infinite alternate'; document.body.appendChild(lifeEl); const st = document.createElement('style'); st.textContent = '@keyframes lbob{from{margin-top:0}to{margin-top:-6px}}'; document.head.appendChild(st); lifeEl.onclick = () => { const k = lifeCur; hideLife(); if (k) lifeConvo(k); }; }
  return lifeEl;
}
function hideLife() { lifeCur = null; if (lifeEl) lifeEl.style.display = 'none'; }
let lifeMark = null, magic = null, lastWork = -1e9, lastTalkEnd = -1e9;
{ const cm = g.closeModal; g.closeModal = (...a) => { lastTalkEnd = performance.now(); return cm(...a); }; }
function tickLife(dt) {
  if (!worldOpen()) { if (lifeCur) { lifeCur = null; endMagic(false); dogBubbleT = .1; } return; }
  if (ghostOn() && !lifeCur) return;   // 👻 투명할 땐 룽지도 지오를 못 찾아요
  if ((greetT -= dt) <= 0 && greetT > -1) { greetT = -5; lifeMoment('greet'); }
  if (S.hunger <= 3) lifeMoment('hungry');
  if (lifeCur) {
    if (g.paused) return;
    lifeT += dt;
    const wait = Math.max(1, R().magicSec || 5);
    if (S.rungjiMagic) { if (!magic && R().magicOn && lifeT > wait) startMagic(); }   // ✨ 마법 마을에서 마법을 배운 뒤
    else if (lifeT > wait) { lifeT = 0; blockJio(); }   // 배우기 전: 앞으로 달려와 가로막고 다시 말해요
    if (magic) { magic.t += dt; magic.g.rotation.y += dt * .6; if (magic.t > Math.max(10, R().magicMax || 90)) { endMagic(false); lifeCur = null; dogSay('마법이 풀렸어! 다음에 꼭 얘기하자 🐶', { life: true }); } }
    return;
  }
  if (g.paused || !lifeQ.length) return;
  { const lim = R().dogTalk, d = g.day(); d.life = d.life || {};   // 🐶 룽지가 먼저 거는 대화: 부모가 정한 하루 횟수만 (0 = 끄기)
    if (lim <= 0 || (d.dogTalkN || 0) >= lim) { lifeQ.forEach(k => d.life[k] = 1); lifeQ.length = 0; g.save(); return; }
    if (performance.now() - lastWork < 20000 || performance.now() - lastTalkEnd < 20000) return;   // 짓거나 캐는 중, 친구와 이야기한 직후엔 기다렸다가
    if (jenA && (JF.mode === 'follow' || JF.mode === 'hide' || jenA.b.pos.distanceTo(P_.pos) < 8)) return;   // 제니와 노는 중엔 끼어들지 않아요
    d.dogTalkN = (d.dogTalkN || 0) + 1; g.save(); }
  lifeCur = lifeQ.shift(); lifeT = 0;
  const L = LIFE[lifeCur]; dogSay(`💬 ${L.d}  👆 톡!`, { life: true, stay: true }); dspeak(L.d); sfx('pop');
}
function blockJio() {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), mv = Math.hypot(P_.vel.x, P_.vel.z) > .3 ? Math.atan2(P_.vel.x, P_.vel.z) : Math.atan2(-fx, -fz);
  D_.pos.set(P_.pos.x + Math.sin(mv) * 1.4, P_.pos.y + .2, P_.pos.z + Math.cos(mv) * 1.4); D_.vel.set(0, 3, 0);
  for (let i = 0; i < 6; i++) puff(new THREE.Vector3(D_.pos.x, D_.pos.y + .3, D_.pos.z), 'spark');
  const L = LIFE[lifeCur]; dogSay(`멍멍! 💬 ${L.d}  👆 톡!`, { life: true, stay: true }); dspeak(L.d); sfx('pop');
}
function buildDome(c) {
  const R_ = 3.2, gp = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R_, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(R_ - .2, R_, 56), new THREE.MeshBasicMaterial({ color: 0xFFE14D, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06;
  const rune = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.22, 6), new THREE.MeshBasicMaterial({ color: 0xFFF3A0, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); rune.rotation.x = -Math.PI / 2; rune.position.y = .07;
  gp.add(dome, ring, rune);
  for (let i = 0; i < 10; i++) { const st = box(.12, .12, .12, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xFFE14D : 0xFFFFFF })); const a_ = i / 10 * Math.PI * 2; st.position.set(Math.cos(a_) * (R_ - .1), .6 + (i % 3) * .6, Math.sin(a_) * (R_ - .1)); gp.add(st); }
  gp.position.copy(c); scene.add(gp); return { c, R: R_, g: gp, t: 0 };
}
// ✨ 룽지의 마법 공간: 대답을 안 하면 반짝! 투명한 결계 안에 지오와 룽지만. 대화를 마치면 펑!
function startMagic() {
  if (flying) setFly(false);
  const c = new THREE.Vector3(P_.pos.x, P_.pos.y, P_.pos.z), R_ = 3.2; magic = buildDome(c);
  D_.pos.set(P_.pos.x + 1.1, P_.pos.y + .3, P_.pos.z); D_.vel.set(0, 0, 0);
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:8;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,1),rgba(255,225,77,.85) 45%,rgba(120,180,255,.6));opacity:0;transition:opacity .25s'; document.body.appendChild(f);
  requestAnimationFrame(() => { f.style.opacity = '1'; setTimeout(() => { f.style.transition = 'opacity .7s'; f.style.opacity = '0'; }, 280); setTimeout(() => f.remove(), 1100); });
  sfx('magic'); for (let i = 0; i < 24; i++) { const a_ = i / 24 * Math.PI * 2; puff(new THREE.Vector3(c.x + Math.cos(a_) * R_, c.y + .5, c.z + Math.sin(a_) * R_), 'spark'); }
  const el = $('#bonusFx'); el.innerHTML = '✨ 룽지의 마법 공간!<small>룽지를 톡 눌러서 대답해 줘요 🐾</small>'; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  setTimeout(() => { if (lifeCur) { const L = LIFE[lifeCur]; dogSay(`✨ 💬 ${L.d}  👆 톡!`, { life: true, stay: true }); dspeak(L.d); } }, 900);
}
function endMagic(pop) {
  if (!magic) return; const c = magic.c, R_ = magic.R; scene.remove(magic.g); magic = null;
  if (pop) { sfx('pop'); for (let i = 0; i < 18; i++) { const a_ = i / 18 * Math.PI * 2; puff(new THREE.Vector3(c.x + Math.cos(a_) * R_, c.y + 1, c.z + Math.sin(a_) * R_), 'spark'); } say('펑! ✨'); }
}
function magicClamp(b) {
  if (!magic) return; const dx = b.pos.x - magic.c.x, dz = b.pos.z - magic.c.z, d = Math.hypot(dx, dz), m = magic.R - .45;
  if (d > m) { b.pos.x = magic.c.x + dx / d * m; b.pos.z = magic.c.z + dz / d * m; }
}
function lifeConvo(k) {
  const L = LIFE[k], lv = lifeLv(k), cards = L.c[lv - 1].slice();
  if (L.pas) { const p = typeof L.pas === 'function' ? L.pas() : L.pas; cards.push(pasForm(pickTense(p.phase), p.s, p.pp)); }
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🐶 ${g.esc(S.dogName)} · ${L.ko} <span style="font-size:16px">${'⭐'.repeat(lv)}</span></div>
    <div class="en" style="font-size:26px">"${g.esc(L.d)}"</div>
    <div class="row"><button class="bk" id="lHear">🔊 다시 듣기</button></div>
    <p class="note">🗣 대답을 하나 골라서 소리 내어 말해요</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${cards.map((c, i) => `<button class="bk ${L.pas && i === cards.length - 1 ? 'b' : ''}" data-lc="${i}" style="font:700 22px 'Gowun Dodum',sans-serif;min-width:260px">${L.pas && i === cards.length - 1 ? '🔁 ' : ''}${g.esc(c)}</button>`).join('')}</div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#lHear').onclick = () => dspeak(L.d);
  document.querySelectorAll('#box [data-lc]').forEach(b => b.onclick = () => {
    const en = cards[+b.dataset.lc];
    g.openModal(`<div class="h2">🐶 ${L.ko}</div><div id="lcBox"></div>`);
    g.sayBox($('#lcBox'), { en, ko: '', pron: '', id: 'life' }, {
      free: true, nextLabel: '◀ 다른 대답', skip: () => lifeConvo(k),
      pass: () => {
        const d = g.day(); d.life = d.life || {}; d.life[k] = 1; d.wMis = (d.wMis || 0) + 1; if (lifeCur === k) { lifeCur = null; endMagic(true); }
        S.life = S.life || {}; const before = lifeLv(k); S.life[k] = (S.life[k] || 0) + 1; g.save(); checkBonus(); hud();
        g.closeModal(); hearts({ b: { pos: D_.pos, h: .9 } }, 6); dogSay('멍멍! 잘했어! 🐶', { life: true });
        if (lifeLv(k) > before) setTimeout(() => g.toast(`⭐ ${L.ko} 대화가 ${lifeLv(k)}단계로 올라갔어요! 다음엔 조금 더 긴 문장이에요`), 900);
      }
    });
  });
}

// ───────── 🌧 우비 · ❄️ 눈놀이 ─────────
LIFE.rain = { ko: '🌧 비', d: "Look! It's raining!", c: [["It's raining!", "Oh no, it's raining!"], ["It's raining. Let's put on our raincoats!", "It's raining. Where is my umbrella?"]] };
LIFE.snow = { ko: '❄️ 눈', d: "It's snowing! Let's play!", c: [["It's snowing!", "I love snow!"], ["It's snowing! Let's make a snowman!", "I love snow! Let's play outside!"]] };
LIFE.snowman = { ko: '⛄ 눈사람', d: 'Wow! What a cute snowman!', c: [["I made a snowman!", "It's so cute!"], ["I made a snowman with a carrot nose!", "Look! It has stick arms!"], ["The snowman is made!", "The snowman is made of snow!"]] };
let coatG = null, dogCoatG = null, coatWas = false, shakeT = 5, shakeA = 0, rollT = 6, rollA = 0, rollSaid = false;
function initCoats() {
  const y = lam(0xF2C21B), yd = lam(0xD9A800);
  coatG = new THREE.Group(); const b1 = box(.52, .5, .36, y); b1.position.y = 1.0; const b2 = box(.66, .4, .46, y); b2.position.y = .66; const zip = box(.04, .8, .02, yd); zip.position.set(0, .85, .19); const hood = box(.58, .32, .58, y); hood.position.set(0, 1.76, -.04);
  coatG.add(b1, b2, zip, hood); coatG.visible = false; girl.add(coatG);
  dogCoatG = new THREE.Group(); const d1 = box(.4, .22, .54, y); d1.position.y = .55; dogCoatG.add(d1); dogCoatG.visible = false; dog.add(dogCoatG);
}
function tickRainSnow(dt) {
  if (!coatG) return;
  const E_ = env(), raining = E_.w === 'rain', open = worldOpen();
  coatG.visible = raining && S.inv.raincoat > 0; dogCoatG.visible = raining && S.inv.dogcoat > 0;
  if (coatG.visible && !coatWas && open) { g.toast("🧥 우비를 입었어요! Let's put on our raincoats!"); }
  coatWas = coatG.visible;
  if (open && raining) lifeMoment('rain');
  if (open && E_.w === 'snow') lifeMoment('snow');
  // 🌧 우비 없는 룽지는 비를 맞으면 몸을 부르르
  const covered = skyAt(Math.floor(D_.pos.x), Math.floor(D_.pos.y + 1), Math.floor(D_.pos.z)) < 15;
  if (raining && !dogCoatG.visible && !covered && (shakeT -= dt) <= 0) { shakeT = 7 + Math.random() * 5; shakeA = .9; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .05), new THREE.MeshBasicMaterial({ color: 0x7FB0F0 })); m.position.set(D_.pos.x, D_.pos.y + .5, D_.pos.z); m.userData.v = new THREE.Vector3((Math.random() - .5) * 4, 2 + Math.random() * 2, (Math.random() - .5) * 4); m.userData.life = .6; scene.add(m); parts.push(m); } }
  if (shakeA > 0) { shakeA -= dt; dog.rotation.z = Math.sin(shakeA * 40) * .35 * Math.min(1, shakeA * 3); }
  // ❄️ 룽지는 눈을 좋아해요: 쌓인 눈 위에서 데굴데굴
  else if (E_.snow > .3 && !covered && open && D_.vel.x === 0 && D_.vel.z === 0 && (rollT -= dt) <= 0 && rollA <= 0) { rollT = 8 + Math.random() * 6; rollA = 1.2; if (!rollSaid) { rollSaid = true; dogSay('Rungji loves snow! ❄️ 데굴데굴~'); } }
  if (rollA > 0) { rollA -= dt; dog.rotation.z = (1 - Math.max(0, rollA) / 1.2) * Math.PI * 2; if (Math.random() < .5) { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), new THREE.MeshBasicMaterial({ color: 0xFFFFFF })); m.position.set(D_.pos.x, D_.pos.y + .2, D_.pos.z); m.userData.v = new THREE.Vector3((Math.random() - .5) * 3, 2, (Math.random() - .5) * 3); m.userData.life = .5; scene.add(m); parts.push(m); } if (rollA <= 0) dog.rotation.z = 0; }
  else if (shakeA <= 0) dog.rotation.z = 0;
  tickSnowballs(dt);
}
// ❄️ 눈덩이: 눈 덮인 땅을 톡 → 모으기 · 들고 친구를 누르면 던지기 · 가까운 땅에 3개면 눈사람
const snowOn = () => env().snow > .15;   // 땅이 하얗게 보이기 시작하면 바로 눈덩이를 모을 수 있어요
const balls = [];
function throwSnow(from, dir, who) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshLambertMaterial({ color: 0xFFFFFF })); m.position.copy(from); scene.add(m);
  balls.push({ m, v: dir.clone().multiplyScalar(16), who, t: 0 }); sfx('whoosh');
}
function snowPuff(p) { for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .08), new THREE.MeshBasicMaterial({ color: 0xFFFFFF })); m.position.copy(p); m.userData.v = new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4); m.userData.life = .5; scene.add(m); parts.push(m); } sfx('pop'); }
function tickSnowballs(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const B_ = balls[i]; B_.t += dt; B_.v.y -= 9 * dt; B_.m.position.addScaledVector(B_.v, dt); const p = B_.m.position; let hit = null;
    if (B_.who === 'jio') { for (const a of villagers) if (Math.hypot(a.b.pos.x - p.x, a.b.pos.z - p.z) < .55 && p.y > a.b.pos.y && p.y < a.b.pos.y + 2) { hit = a; break; } }
    else if (Math.hypot(P_.pos.x - p.x, P_.pos.z - p.z) < .5 && p.y > P_.pos.y && p.y < P_.pos.y + 1.9) hit = 'jio';
    if (hit || solid(get(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) || B_.t > 3) {
      snowPuff(p); scene.remove(B_.m); balls.splice(i, 1);
      if (hit === 'jio') { if (B_.who === 'jenny' && JF.mode === 'snow') { JF.got = (JF.got || 0) + 1; jfSay(g.shuf(['Got you! ❄️', 'Ha ha! Got you!'])[0], 1.5); } say('앗 차가워! ❄️😆'); g.wordSay('Oops!'); const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:rgba(255,255,255,.55);z-index:4;pointer-events:none;transition:opacity .6s'; document.body.appendChild(f); setTimeout(() => f.style.opacity = '0', 80); setTimeout(() => f.remove(), 700); }
      else if (hit) {
        did('throw'); g.speak('Got you!'); say('Got you! ❄️'); hearts({ b: { pos: hit.b.pos, h: 2 } }, 4);
        const isJ = hit.v.id === 'jenny'; if (isJ && JF.mode === 'snow') { jfSnowHit(); continue; } if (isJ && JF.mode === 'follow' && !isNight()) { jfSnowStart(true); continue; } setTimeout(() => { isJ ? (jspeak('My turn!'), jenBubble('My turn! ❄️')) : g.speak('My turn!');
          const from = new THREE.Vector3(hit.b.pos.x, hit.b.pos.y + 1.4, hit.b.pos.z), to = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.2, P_.pos.z), d = to.clone().sub(from), dist = d.length();
          d.normalize(); d.y += dist * .018; throwSnow(from, d.normalize(), hit.v.id); }, 900);
      }
    }
  }
}
// ⛄ 눈사람: 만든 지역에만 있어요 (초원은 예전 그대로 S.snowmen, 다른 지역은 S.smen[지역])
const smL = () => MEADOW ? S.snowmen || (S.snowmen = []) : (S.smen || (S.smen = {}))[REGION] || (S.smen[REGION] = []);
const smParts = []; let smG = null;
function drawSnowmen() {
  if (smG) { scene.remove(smG); smParts.length = 0; } smG = new THREE.Group(); scene.add(smG);
  smL().forEach((s_, i) => {
    const w = lam(0xF8FBFF), bk = lam(0x222222), gp = new THREE.Group();
    const b1 = box(.9, .8, .9, w); b1.position.y = .4; const b2 = box(.68, .6, .68, w); b2.position.y = 1.1; const b3 = box(.5, .48, .5, w); b3.position.y = 1.64;
    const e1 = box(.07, .07, .02, bk), e2 = e1.clone(); e1.position.set(-.1, 1.7, .26); e2.position.set(.1, 1.7, .26);
    gp.add(b1, b2, b3, e1, e2); [0, 1, 2].forEach(k => { const m = box(.05, .05, .02, bk); m.position.set(-.08 + k * .08, 1.52, .26); gp.add(m); }); [0, 1].forEach(k => { const m = box(.06, .06, .02, bk); m.position.set(0, 1.02 + k * .18, .35); gp.add(m); });
    if (s_.nose) { const n = box(.07, .07, .26, lam(0xFF8A1F)); n.position.set(0, 1.62, .36); gp.add(n); }
    if (s_.arms) [-1, 1].forEach(sd => { const a = box(.5, .05, .05, lam(0x6E4A22)); a.position.set(sd * .55, 1.2, 0); a.rotation.z = sd * .45; gp.add(a); });
    gp.position.set(s_.x + .5, s_.y, s_.z + .5); gp.rotation.y = s_.r || 0; smG.add(gp);
    gp.traverse(o => { if (o.isMesh) { o.userData.sm = i; smParts.push(o); } });
  });
}
let smNo = '';   // 눈사람을 가리켰지만 못 누를 때의 안내 (먹을 것을 들고 있으면 먹지 않고 이 말을 해요)
function hitSnowman() {   // 화면에 실제로 보이는 가까운 눈사람만 (벽 뒤·먼 눈사람이 다른 것 누르기를 가로채지 않게)
  smNo = ''; const hs = ray.intersectObjects(smParts, false); if (!hs.length) return null;
  const i = hs[0].object.userData.sm, s_ = smL()[i]; if (!s_) return null;
  const o = ray.ray.origin, d = ray.ray.direction, t0 = firstPerson ? 0 : Math.max(0, camera.position.distanceTo(new THREE.Vector3(P_.pos.x, P_.pos.y + 1.55, P_.pos.z)) - .8);   // 3인칭: 카메라와 지오 사이 블록은 무시 (pick과 같게)
  const cell = t => [Math.floor(o.x + d.x * t), Math.floor(o.y + d.y * t), Math.floor(o.z + d.z * t)], k0 = firstPerson ? '' : cell(t0).join();   // 문틀·낮은 천장 아래에 서 있을 때 그 칸도 무시
  for (let t = t0; t < hs[0].distance; t += .1) {
    const c = cell(t), id = get(...c); if (!solid(id) || c.join() === k0 || (c[0] === s_.x && c[2] === s_.z && c[1] >= s_.y)) continue;
    if (TRANS.has(id)) smNo = '눈사람 앞이 막혀 있어요. 돌아서 가까이 가자!'; return null;
  }
  if (Math.hypot(s_.x + .5 - P_.pos.x, s_.z + .5 - P_.pos.z) > 6.5) { smNo = '조금 더 가까이 가자!'; return null; }
  return i;
}
function tapSnowman(i, hold) {
  const s_ = smL()[i], held = holding();
  if (Math.hypot(s_.x + .5 - P_.pos.x, s_.z + .5 - P_.pos.z) > 5) return say('조금 더 가까이 가자!');
  if (hold && mode === 'mine') { smL().splice(i, 1); g.give('snowball', 3); if (s_.nose) g.give('carrot'); if (s_.arms) g.give('stick', 2); g.save(); drawSnowmen(); paintHot(); return say('눈사람을 치웠어요. 눈덩이 3개를 돌려받았어요'); }
  if (!s_.arms && held !== 'carrot' && (S.inv.stick || 0) < 2) { const d = g.day(); if ((d.stickGift || 0) < 3) { d.stickGift = (d.stickGift || 0) + 1; g.give('stick', 2); paintHot(); g.save(); dogSay('나뭇가지 없어? 내가 주워 왔어! 멍! 🌿 눈사람을 한 번 더 톡!'); return; } return say('🌿 나뭇가지는 제작대에서 나무 1개로 4개 만들어요'); }
  if (!s_.arms && held !== 'carrot' && (S.inv.stick || 0) >= 2) { S.inv.stick -= 2; s_.arms = 1; g.save(); drawSnowmen(); paintHot(); sfx('pop'); say('나뭇가지 팔! 🌿'); }
  else if (!s_.nose && held !== 'stick' && (S.inv.carrot || 0) > 0 && held !== 'carrot') { S.inv.carrot--; s_.nose = 1; g.save(); drawSnowmen(); paintHot(); sfx('pop'); say('당근 코! 🥕'); }
  else if (held === 'carrot' && !s_.nose) { S.inv.carrot--; s_.nose = 1; g.save(); drawSnowmen(); paintHot(); sfx('pop'); say('당근 코! 🥕'); }
  else if (held === 'stick' && !s_.arms) { if ((S.inv.stick || 0) < 2) return say('나뭇가지가 2개 필요해요 (제작대에서 만들어요)'); S.inv.stick -= 2; s_.arms = 1; g.save(); drawSnowmen(); paintHot(); sfx('pop'); say('나뭇가지 팔! 🌿'); }
  else return say(s_.nose && s_.arms ? '귀여운 눈사람이에요 ⛄' : `${s_.nose ? '' : '🥕 당근을 들고 누르면 코! '}${s_.arms ? '' : '🌿 나뭇가지를 들고 누르면 팔!'}`);
  if (s_.nose && s_.arms) { did('snowman'); hearts({ b: { pos: new THREE.Vector3(s_.x + .5, s_.y, s_.z + .5), h: 2 } }, 10); setTimeout(() => lifeMoment('snowman'), 1200); }
}
// ❄️ 눈 버튼: 톡 = 눈 뭉치기 · 톡톡 = 던지기 · 꾹 = 눈사람 (눈이 쌓였거나 눈덩이가 있을 때만 보여요)
let snowLastTap = 0, snowPressT = null, snowLong = false;
function snowGroundOK() { const x = Math.floor(P_.pos.x), z = Math.floor(P_.pos.z), y = Math.floor(P_.pos.y + .05); return snowOn() && skyAt(x, y, z) >= 15 && !inWater(); }
function snowScoop() {
  if (!snowGroundOK()) return say(S.inv.snowball > 0 ? '❄️ 두 번 톡 = 던지기 · 꾹 = 눈사람' : '눈이 쌓인 바깥에서 뭉쳐요 ❄️');
  if ((S.inv.snowball || 0) >= 16) return say('눈덩이는 16개까지 들 수 있어요');
  g.give('snowball'); did('snowball'); g.save(); paintHot(); swing(); snowPuff(new THREE.Vector3(P_.pos.x, P_.pos.y + .2, P_.pos.z)); say(`눈덩이 +1 ❄️ (${S.inv.snowball})`); snowBtn();
}
function snowAim(dir, from) {   // 앞쪽 60° 안, 16칸 안의 친구가 있으면 그 친구에게 날아가요
  let best = null, bd = 99; for (const a of villagers) { if (!a.m.visible) continue; const v = new THREE.Vector3(a.b.pos.x - from.x, a.b.pos.y + 1.1 - from.y, a.b.pos.z - from.z), d = v.length(); if (d > 16 || d < .6) continue; const h = new THREE.Vector2(v.x, v.z).normalize(), f = new THREE.Vector2(dir.x, dir.z).normalize(); if (h.dot(f) < .5) continue; if (d < bd) { bd = d; best = v; } }
  if (!best) return dir; best.normalize(); best.y += bd * .018; return best.normalize();
}
function snowThrow() {
  if (!(S.inv.snowball > 0)) return say('눈덩이가 없어요. ❄️ 톡 해서 먼저 뭉쳐요');
  S.inv.snowball--; paintHot(); swing(); g.save();
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir); dir.y = Math.max(dir.y, -.1) + .1; dir.normalize();
  const fr = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.4, P_.pos.z), ad = snowAim(dir, fr); girl.rotation.y = Math.atan2(ad.x, ad.z); throwSnow(fr, ad, 'jio'); snowBtn();
}
function snowMan() {
  if ((S.inv.snowball || 0) < 3) return say('눈사람은 눈덩이 3개! ❄️ 톡 해서 더 뭉쳐요');
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), x = Math.floor(P_.pos.x + fx * 1.6), z = Math.floor(P_.pos.z + fz * 1.6);
  let y = Math.floor(P_.pos.y + 1); while (y > 1 && !solid(get(x, y - 1, z))) y--;
  if (get(x, y, z) || get(x, y + 1, z) || Math.abs(y - P_.pos.y) > 2) return say('앞에 눈사람 만들 빈 땅이 없어요');
  S.inv.snowball -= 3; smL().push({ x, y, z, r: Math.atan2(P_.pos.x - (x + .5), P_.pos.z - (z + .5)) }); g.save(); drawSnowmen(); paintHot(); swing(); snowPuff(new THREE.Vector3(x + .5, y + .5, z + .5));
  dogSay('눈사람이다! 당근 코랑 나뭇가지 팔을 달아 줘! ⛄'); snowBtn();
}
function snowBtn() { const b = $('#kS'); if (!b) return; const on = worldOpen() && !g.paused && (snowOn() || S.inv.snowball > 0); b.style.display = on ? '' : 'none'; b.innerHTML = `❄️<small style="position:absolute;right:2px;bottom:0;font:700 13px Jua">${S.inv.snowball || ''}</small>`; }
function initSnowBtn() {
  const b = $('#kS'); if (!b) return;
  b.onpointerdown = e => { e.preventDefault(); snowLong = false; clearTimeout(snowPressT); snowPressT = setTimeout(() => { snowLong = true; snowLastTap = 0; snowMan(); }, 600); };
  b.onpointerup = e => { e.preventDefault(); clearTimeout(snowPressT); if (snowLong) return; const t = performance.now(); if (t - snowLastTap < 380) { snowLastTap = 0; snowThrow(); } else { snowLastTap = t; snowScoop(); } };
  ['pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => clearTimeout(snowPressT)));
  setInterval(() => { snowBtn(); if (snowOn() && worldOpen() && !g.day().snowBtnHint) { g.day().snowBtnHint = 1; g.save(); dogSay('눈이 쌓였어! ❄️ 버튼: 톡 = 뭉치기 · 톡톡 = 던지기 · 꾹 = 눈사람'); } }, 700);
}
function snowAction(h, hold, sx, sy, early) {   // action()에서 먼저 불러요. 처리했으면 true
  const held = holding(), smi = hitSnowman();
  if (smi != null) { tapSnowman(smi, hold); return true; }
  if (held === 'snowball' && worldOpen()) {
    const target = hitVillager();
    const near = h && h.n[1] === 1 && h.dist <= 3.2 && !target && solid(h.id) && !get(h.x, h.y + 1, h.z) && !get(h.x, h.y + 2, h.z);
    if (near && (S.inv.snowball || 0) >= 3) {
      S.inv.snowball -= 3; smL().push({ x: h.x, y: h.y + 1, z: h.z, r: Math.atan2(P_.pos.x - (h.x + .5), P_.pos.z - (h.z + .5)) }); g.save(); drawSnowmen(); paintHot(); swing(); snowPuff(new THREE.Vector3(h.x + .5, h.y + 1.5, h.z + .5));
      dogSay('눈사람이다! 당근 코랑 나뭇가지 팔을 달아 줘! ⛄'); return true;
    }
    if (near) return say('눈덩이가 3개 있어야 눈사람을 만들어요 ❄️'), true;
    S.inv.snowball--; paintHot(); swing();
    { const fr = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.4, P_.pos.z); throwSnow(fr, snowAim(ray.ray.direction.clone().add(new THREE.Vector3(0, .08, 0)).normalize(), fr), 'jio'); } return true;
  }
  return false;
}


// ───────── ✂ 양털 깎기 ─────────
// 가위를 들고 양을 누르면 양털 1~3개. 털 깎인 양은 맨몸이 되고 3분 뒤 다시 자라요 (마인크래프트처럼)
const REGROW = 180000;
LIFE.shear = { ko: '✂ 양털 깎기', d: 'Wow! Look at the sheep!', c: [["I got some wool!", "It looks so funny!"], ["I got some soft wool!", "The sheep looks so funny!"]] };
function sheepLook(a) {
  if (a.d.k !== 'sheep') return;
  a.m.traverse(o => { const w = o.userData.woolBody; if (!w) return; const bald = !!a.d.sheared; o.material = bald ? w.skin : w.wool; o.scale.set(bald ? .8 : 1, bald ? .82 : 1, bald ? .9 : 1); });
}
function shearSheep(a) {
  const d = a.d;
  if (d.k !== 'sheep') return say('가위는 양털을 깎을 때 써요 ✂🐑');
  if (!d.mine) { say('양: "나의 주인이 되어 줘! 💕"'); return dogSay('밀을 들고 가면 따라와! 울타리 우리에 넣어 주면 지오 양이 돼서 털을 깎을 수 있어! 🐶'); }
  if (isBaby(d)) return say('아기 양은 털이 아직 짧아요 🐑');
  if (d.sheared) return say(`털이 다시 자라는 중이에요 🐑 (약 ${Math.max(1, Math.ceil((REGROW - (Date.now() - d.sheared)) / 60000))}분)`);
  const n = 1 + Math.floor(Math.random() * 3); g.give('wool', n); d.sheared = Date.now(); g.save(); sheepLook(a); paintHot(); swing(); sfx('pop');
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), new THREE.MeshBasicMaterial({ color: 0xF4F4F4 })); m.position.set(a.b.pos.x, a.b.pos.y + 1, a.b.pos.z); m.userData.v = new THREE.Vector3((Math.random() - .5) * 4, 2 + Math.random() * 2, (Math.random() - .5) * 4); m.userData.life = .8; scene.add(m); parts.push(m); }
  say(`Snip snip! ✂ 양털 +${n}`); g.wordSay('wool'); did('shear'); setTimeout(() => lifeMoment('shear'), 1200);
}
let regrowT = 0;
function tickRegrow(dt) {
  if ((regrowT -= dt) > 0) return; regrowT = 2;
  animals.forEach(a => { if (a.d.sheared && Date.now() - a.d.sheared > REGROW) { delete a.d.sheared; sheepLook(a); g.save(); if (a.b.pos.distanceTo(P_.pos) < 10) say('양털이 다시 자랐어요! 🐑'); } });
}

// ───────── 🛒 지오 마트 (빵집 마을) ─────────
// 계산대의 Amy에게 가면 룽지가 영어로 장보기 목록을 말해요 → 선반에서 찾아 담기 → 계산대에서 "How much is it?" · "Here you are!"
const MART_ITEMS = { milk: 'milk', egg: 'eggs', bread: 'bread', apple: 'apples', carrot: 'carrots', potato: 'potatoes', cookie: 'cookies', melon: 'melons' };
const MART_LISTS = [['milk', 'egg'], ['apple', 'bread'], ['carrot', 'potato', 'milk'], ['egg', 'bread', 'apple'], ['cookie', 'milk'], ['potato', 'egg'], ['bread', 'milk', 'carrot'], ['apple', 'cookie', 'egg'], ['carrot', 'apple'], ['milk', 'bread', 'potato']];
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five'];
const listSentence = l => { const w = l.map(k => MART_ITEMS[k]); return 'We need ' + (w.length === 2 ? `${w[0]} and ${w[1]}` : `${w[0]}, ${w[1]}, and ${w[2]}`) + '.'; };
const priceSentence = n => `It's ${NUMW[n]} emerald${n > 1 ? 's' : ''}.`;
const mspeak = t => g.speak(t, false, 'amy_');
const martDisp = [], martClerk = []; let amyG = null;
function initMart() {
  const Y = BASE + 1, put = (k, x, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: texOf(g.img(k)), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    m.position.set(x, Y + 1.35, z); m.userData.mk = k; scene.add(m); martDisp.push(m);
    const l = makeLabel(MART_ITEMS[k]); l.position.set(x, Y + .95, z); l.scale.multiplyScalar(.55); scene.add(l);
  };
  ['milk', 'egg', 'bread', 'apple'].forEach((k, i) => put(k, 62.5 + i, 23.5));
  ['carrot', 'potato', 'cookie', 'melon'].forEach((k, i) => put(k, 62.5 + i, 27.5));
  amyG = makeVillager({ robe: 0xE5533D, hat: 0x3A8FD8, ko: '🛒 계산원', name: 'Amy' }); amyG.position.set(60.5, Y, 23.6); amyG.rotation.y = Math.PI / 2; scene.add(amyG); amyG.traverse(o => { if (o.isMesh) martClerk.push(o); });
  const lm = makeLabel('🛒 Jio Mart'); lm.position.set(62.5, Y + 4.4, 25); scene.add(lm);
}
function hitMart() {
  const hs = ray.intersectObjects(martDisp.concat(martClerk), false); if (!hs.length) return null;
  return hs[0].object.userData.mk || 'amy';
}
const martList = () => S.mart && S.mart.list != null ? MART_LISTS[S.mart.list] : null;
function martText() { const l = martList(); if (!l) return ''; return '🛒 ' + l.map(k => `${MART_ITEMS[k]} ${S.mart.got.includes(k) ? '✅' : '⬜'}`).join(' · '); }
function martTap(k) {
  if (Math.hypot(P_.pos.x - 62.5, P_.pos.z - 25) > 7) return say('마트 안으로 들어가자! 🛒');
  if (k === 'amy') return ghostOn() ? ghostWho(t => say('Amy: ' + t)) : martClerkTalk();
  const l = martList();
  if (!l) return say('먼저 계산대의 Amy를 눌러서 장보기를 시작해요 🛒');
  if (!l.includes(k)) { dspeak("We don't need that!"); return dogSay("We don't need that! 🙅"); }
  if (S.mart.got.includes(k)) return say(`${MART_ITEMS[k]}은 벌써 담았어요 🛒`);
  S.mart.got.push(k); g.save(); g.speak(MART_ITEMS[k]); sfx('pop'); say(`🛒 ${MART_ITEMS[k]} ✅`); hud();
  if (S.mart.got.length === l.length) setTimeout(() => dogSay('다 찾았어! 계산대로 가자 🛒'), 700);
}
function martClerkTalk() {
  const l = martList();
  if (!l) {
    let i; do { i = Math.floor(Math.random() * MART_LISTS.length); } while (S.martLast === i && MART_LISTS.length > 1);
    S.mart = { list: i, got: [] }; S.martLast = i; g.save(); hud();
    const sen = listSentence(MART_LISTS[i]); mspeak('Hello! Welcome to Jio Mart!'); setTimeout(() => dspeak(sen), 1800);
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🛒 Jio Mart</div>
      <p style="font:400 18px Jua">Amy: "Hello! Welcome to Jio Mart!"</p>
      <p>🐶 ${g.esc(S.dogName)}가 장보기 목록을 말해요. 잘 듣고 선반에서 찾아 담아요!</p>
      <div class="en" style="font-size:26px">"${g.esc(sen)}"</div>
      <div class="row"><button class="bk" id="mHear">🔊 다시 듣기</button><button class="bk y" id="mHint">💡 그림 힌트</button></div><div id="mPics"></div>
      <div class="nav"><button class="bk g" id="mGo">🛒 장보기 시작!</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#mGo').onclick = () => g.closeModal(); $('#mHear').onclick = () => dspeak(sen);
    $('#mHint').onclick = () => { $('#mPics').innerHTML = `<div class="row">${MART_LISTS[i].map(k => `<img src="${g.img(k)}" style="width:48px;height:48px;image-rendering:pixelated;border:3px solid #111;background:#fff">`).join('')}</div>`; };
    return;
  }
  if (S.mart.got.length < l.length) {
    const sen = listSentence(l); dspeak(sen);
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🛒 아직 다 못 찾았어요 (${S.mart.got.length}/${l.length})</div><div class="en" style="font-size:24px">"${g.esc(sen)}"</div><p>${martText()}</p>
      <div class="nav"><button class="bk" id="mHear">🔊 다시 듣기</button><button class="bk r" id="mQuit">장보기 그만</button><button class="bk g" id="mOk">계속 찾기 ▶</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#mOk').onclick = () => g.closeModal(); $('#mHear').onclick = () => dspeak(sen);
    $('#mQuit').onclick = () => { S.mart = {}; g.save(); hud(); g.closeModal(); };
    return;
  }
  martCheckout();
}
function martCheckout() {
  const l = martList(), n = l.length, price = priceSentence(n);
  const step = (title, line, en, then) => {
    mspeak(line);
    g.openModal(`<div class="h2">🛒 ${title}</div><p style="font:400 20px Jua">Amy: "${g.esc(line)}"</p><div id="mcBox"></div>`);
    g.sayBox($('#mcBox'), { en, ko: '', pron: '', id: 'mart' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); hud(); then(); } });
  };
  step('계산하기', 'Did you find everything?', 'Yes! How much is it?', () => {
    if ((S.inv.emerald || 0) < n) { mspeak(price); g.closeModal(); dspeak('Oh no! We need more emeralds.'); return dogSay(`에메랄드가 ${n}개 필요해! 마을 사람 부탁을 들어주고 다시 오자 💎`); }
    step(`${n}💎`, price, 'Here you are!', () => {
      S.inv.emerald -= n; l.forEach(k => g.give(k, k === 'egg' ? 3 : 2)); S.mart = {}; did('mart'); g.save(); paintHot(); hud();
      mspeak('Thank you! Have a nice day!'); sfx('ding');
      g.openModal(`<div class="h2">🛍 장보기 끝!</div><p style="font:400 20px Jua">Amy: "Thank you! Have a nice day!"</p><div class="row">${l.map(k => `<img src="${g.img(k)}" style="width:52px;height:52px;image-rendering:pixelated;border:3px solid #111;background:#fff">`).join('')}</div><p>🎒 가방에 쏙 들어갔어요 · 💎 -${n}</p><div class="nav"><button class="bk g" id="mEnd">확인 ▶</button></div>`);
      $('#mEnd').onclick = () => { g.closeModal(); dogSay('장보기 성공! 🛒🐶'); };
    });
  });
}


// 🔁 수동태 카드: 엄마가 고른 시제(부모설정·리모컨)로 만들어요. 🎲 전체 = 장면에 맞는 시제만 (전 · 하는 중 · 다 한 뒤)
const PHASE_T = { before: [7, 8, 10, 11, 12, 13, 14, 15, 16, 17], during: [2], after: [1, 3, 5] };
function pasForm(t, s_, pp) {
  return [null, `${s_} is ${pp}.`, `${s_} is being ${pp}.`, `${s_} was ${pp}.`, `${s_} was being ${pp}.`, `${s_} has been ${pp}.`, `${s_} had been ${pp}.`, `${s_} will be ${pp}.`, `${s_} is going to be ${pp}.`, `${s_} would be ${pp}.`, `${s_} may be ${pp}.`, `${s_} might be ${pp}.`, `${s_} can be ${pp}.`, `${s_} could be ${pp}.`, `${s_} must be ${pp}.`, `${s_} has to be ${pp}.`, `${s_} doesn't have to be ${pp}.`, `${s_} should be ${pp}.`][t];
}
function pickTense(phase) {
  const v = String(R().pasT || '1'), fit = PHASE_T[phase] || [1];
  if (v === 'all') return g.shuf(fit)[0];
  const set = v.split(',').map(Number).filter(n => n >= 1 && n <= 17); if (!set.length) return 1;
  const ok = set.filter(t => fit.includes(t)); return g.shuf(ok.length ? ok : set)[0];
}
const JNOUN = ['The tent', 'The house', 'The pen', 'The garden', 'The well', 'The chicken house', 'The lamp post', 'The picnic table', 'The gate'];
LIFE.cook.pas = { phase: 'after', s: 'The food', pp: 'cooked' };
LIFE.snowman.pas = { phase: 'after', s: 'The snowman', pp: 'made' };
LIFE.shear.pas = { phase: 'after', s: 'The sheep', pp: 'sheared' };
LIFE.cookStart = { ko: '🍳 요리 시작', d: 'What are you going to make?', c: [["I'm going to cook!", "Let's cook something!"], ["I'm going to cook something yummy!", "Let's cook together!"]], pas: { phase: 'before', s: 'The food', pp: 'cooked' } };
LIFE.jenBuild = { ko: '🔨 제니 집짓기', d: 'Look! Jenny is busy!', c: [["Wow, it's so cool!", "Jenny is working hard!"], ["Wow, it's so cool! I want one too!", "Jenny is working hard! Let's help her!"]], pas: () => ({ phase: 'during', s: JNOUN[Math.min(JNOUN.length - 1, (jen() && jen().built) || 0)], pp: 'built' }) };
delete LIFE.cook.c[2]; LIFE.cook.c.length = 2; LIFE.snowman.c.length = 2;


// ───────── 🐶 룽지에게 영어로 명령하기 ─────────
const DOGCMD = [
  { k: 'sit', en: 'Sit!', ic: '🪑', ko: '앉아' }, { k: 'come', en: 'Come here!', ic: '🏃', ko: '이리 와' }, { k: 'stay', en: 'Stay!', ic: '✋', ko: '기다려' }, { k: 'jump', en: 'Jump!', ic: '⬆', ko: '점프' },
  { k: 'spin', en: 'Spin!', ic: '🌀', ko: '빙글' }, { k: 'roll', en: 'Roll over!', ic: '🔄', ko: '데굴' }, { k: 'shake', en: 'Shake!', ic: '🐾', ko: '손' }, { k: 'good', en: 'Good boy!', ic: '💛', ko: '착하다' }
];
let dAct = null;
function cmdMenu() {
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🗣 ${g.esc(S.dogName)}에게 영어로 명령하기</div>
    <p class="note">카드를 골라 소리 내어 말하면 ${g.esc(S.dogName)}가 그대로 해요!</p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${DOGCMD.map(c => `<button class="bk" data-dc="${c.k}" style="min-height:74px;font:700 19px 'Gowun Dodum',sans-serif;line-height:1.2">${c.ic}<br>${g.esc(c.en)}<br><span style="font:400 12px Jua;color:#777">${c.ko} · ${(S.cmdN || {})[c.k] || 0}번</span></button>`).join('')}</div>
    <div class="nav"><button class="bk" id="dcBack">◀ 룽지 메뉴</button><button class="bk g" id="dcOk">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#dcOk').onclick = () => g.closeModal(); $('#dcBack').onclick = () => dogMenu();
  document.querySelectorAll('#box [data-dc]').forEach(b => b.onclick = () => {
    const c = DOGCMD.find(x => x.k === b.dataset.dc);
    g.openModal(`<div class="h2">🗣 ${c.ic} ${c.ko}</div><div id="dcBox"></div>`);
    g.sayBox($('#dcBox'), { en: c.en, ko: '', pron: '', id: 'dogcmd' }, { free: true, nextLabel: '◀ 다른 명령', skip: cmdMenu, pass: () => {
      const d = g.day(); d.wMis = (d.wMis || 0) + 1; S.cmdN = S.cmdN || {}; S.cmdN[c.k] = (S.cmdN[c.k] || 0) + 1; did('dogcmd'); g.save(); checkBonus(); hud(); g.closeModal(); dogDo(c.k);
    } });
  });
}
function dogDo(k) {
  const front = () => { const fx = Math.sin(yaw), fz = Math.cos(yaw); return [P_.pos.x - fx * 1.5, P_.pos.z - fz * 1.5]; };
  dAct = { k, t: 0 }; sfx('pop');
  if (k === 'sit') dogSay('앉았어! 🐾');
  if (k === 'come') { dAct.to = front(); dogSay('달려간다! 🏃'); }
  if (k === 'stay') { dAct.x = D_.pos.x; dAct.z = D_.pos.z; dogSay('여기서 기다릴게! ✋ ("Come here!" 하면 갈게)'); }
  if (k === 'jump') { D_.vel.y = 9.5; dogSay('점프! ⬆'); }
  if (k === 'spin') dogSay('빙글빙글~ 🌀');
  if (k === 'roll') { rollA = 1.2; dogSay('데굴데굴~ 🔄'); }
  if (k === 'shake') { dAct.to = front(); dogSay('손! 🐾'); }
  if (k === 'good') { dogSay('Woof! 나 착하지? 💛'); for (let i = 0; i < 3; i++) setTimeout(() => hearts({ b: { pos: D_.pos, h: .9 } }, 5), i * 200); }
}
function tickDogAct(dt) {   // 룽지 속도 정하기 (moveBody 전에)
  if (lifeCur && !dAct) {   // 💬 말을 걸 땐 지오 앞으로 와서 멈춰요
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tx = P_.pos.x + fx * 1.2 - fz * 1.1, tz = P_.pos.z + fz * 1.2 + fx * 1.1, dx = tx - D_.pos.x, dz = tz - D_.pos.z, d = Math.hypot(dx, dz);   // 카메라에서 보이게 지오의 앞 대각선
    if (d > .35 && !collides(new THREE.Vector3(tx, D_.pos.y, tz), D_.w, D_.h)) { D_.vel.x = dx / d * Math.min(6, d * 3); D_.vel.z = dz / d * Math.min(6, d * 3); } else { D_.vel.x = D_.vel.z = 0; }
    return;
  }
  if (!dAct) return; const A = dAct; A.t += dt;
  const stop = () => { D_.vel.x = D_.vel.z = 0; };
  if (A.k === 'sit' || A.k === 'spin' || A.k === 'good' || A.k === 'roll' || A.k === 'jump') stop();
  if (A.k === 'stay') { const dx = A.x - D_.pos.x, dz = A.z - D_.pos.z, d = Math.hypot(dx, dz); if (d > .3) { D_.vel.x = dx / d * 3; D_.vel.z = dz / d * 3; } else stop(); if (A.t > 60) dAct = null; }
  if (A.k === 'come' || A.k === 'shake') { const dx = A.to[0] - D_.pos.x, dz = A.to[1] - D_.pos.z, d = Math.hypot(dx, dz); if (d > .4 && A.t < 4) { D_.vel.x = dx / d * 7; D_.vel.z = dz / d * 7; } else { stop(); if (A.k === 'come' && !A.arr) { A.arr = 1; A.t = 0; dAct = { k: 'sit', t: 0 }; } else if (A.k === 'shake' && !A.arr) { A.arr = 1; A.t = 0; } } }
  if (A.k === 'sit' && A.t > 5) dAct = null; if ((A.k === 'spin' || A.k === 'jump') && A.t > 1.2) dAct = null; if (A.k === 'roll' && A.t > 1.4) dAct = null; if (A.k === 'good' && A.t > 2) dAct = null; if (A.k === 'shake' && A.arr && A.t > 2.5) dAct = null;
}
// 🐕 앉아 자세: 엉덩이를 바닥에 붙이고 앞다리는 쭉, 뒷다리는 접고, 고개는 들어요
let sitK = 0;
function sitPose(on) {
  const ud = dog.userData; if (!ud.body) return;
  sitK += ((on ? 1 : 0) - sitK) * .25; if (sitK < .002 && !on) { sitK = 0; }
  const k = sitK, L = (a, b) => a + (b - a) * k;
  ud.body.rotation.x = L(0, -.85); ud.body.position.set(0, L(.42, .40), L(0, -.08));
  ud.belly.rotation.x = L(0, -.85); ud.belly.position.set(0, L(.27, .30), L(0, .03));
  ud.head.position.set(0, L(.66, .92), L(.36, .22));
  ud.ears.forEach((e, i) => e.position.set(i ? .13 : -.13, L(.86, 1.12), L(.32, .18)));
  if (dogLabel) dogLabel.position.set(0, L(0, .26), L(0, -.14));
  ud.legs.forEach((l, i) => {
    if (i < 2) { l.position.set(l.position.x, L(.27, .5), L(.22, .14)); l.scale.y = L(1, 1.9); if (k > .01) l.rotation.x = 0; }
    else { l.position.set(l.position.x, L(.27, .09), L(-.22, -.24)); l.rotation.x = L(0, -Math.PI / 2); }
  });
  if (k > .01) { ud.tail.position.set(0, L(.6, .06), L(-.36, -.46)); ud.tail.rotation.x = L(.7, 0); }
  else { ud.tail.position.set(0, .6, -.36); ud.tail.rotation.x = .7; }
}
function postDogAct() {   // 룽지 자세 (위치를 옮긴 뒤)
  const ud = dog.userData;
  if (lifeCur) { dog.rotation.y = Math.atan2(P_.pos.x - D_.pos.x, P_.pos.z - D_.pos.z); ud.tail.rotation.y = Math.sin(performance.now() / 70) * .7; if (Math.hypot(P_.vel.x, P_.vel.z) < .2) girl.rotation.y = Math.atan2(D_.pos.x - P_.pos.x, D_.pos.z - P_.pos.z); }
  dog.rotation.x = 0; sitPose(dAct && dAct.k === 'sit');
  if (dAct && dAct.k === 'spin') dog.rotation.y += dAct.t * .9;
  if (dAct && (dAct.k === 'sit' || dAct.k === 'shake' || dAct.k === 'good')) dog.rotation.y = Math.atan2(P_.pos.x - D_.pos.x, P_.pos.z - D_.pos.z);
  if (dAct && dAct.k === 'shake' && dAct.arr) ud.legs[0].rotation.x = -1.3 + Math.sin(dAct.t * 10) * .2;
  if (dAct && dAct.k === 'good') ud.tail.rotation.y = Math.sin(performance.now() / 40) * .9;
  if (window.__dogYaw != null) dog.rotation.y = window.__dogYaw;   // 테스트용
}

// ───────── 🚂 지오역 · 🌍 세계 지도 (맛보기) ─────────
const trainParts = [], smoke = []; let trainG = null, smokeT = 0, whistled = false;
function initStation() {
  trainG = new THREE.Group(); const Y = BASE + 1, RZ = 92.5;
  const iron = lam(0x8A8F96), tie = lam(0x6E4A22);
  for (const dz of [-.28, .28]) { const r_ = box(30, .08, .08, iron); r_.position.set(16, Y + .06, RZ + dz); trainG.add(r_); }
  for (let x = 1; x <= 30; x++) { const t = box(.2, .06, 1, tie); t.position.set(x + .5, Y + .02, RZ); trainG.add(t); }
  const car = (x0, len, col, cab) => {
    const g_ = new THREE.Group(), body = box(len, 1.05, 1.2, lam(col)); body.position.set(0, .82, 0); g_.add(body);
    const roof = box(len + .1, .14, 1.3, lam(0x3A3A3A)); roof.position.y = 1.42; g_.add(roof);
    for (let i = 0; i < Math.floor(len / .9); i++) for (const sd of [-.61, .61]) { const w = box(.45, .38, .02, lam(0xBFE3FF)); w.position.set(-len / 2 + .55 + i * .9, .95, sd); g_.add(w); }
    for (const wx of [-len / 2 + .45, len / 2 - .45]) for (const sd of [-.55, .55]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .12, 12), lam(0x222222)); wh.rotation.x = Math.PI / 2; wh.position.set(wx, .3, sd); g_.add(wh); }
    if (cab) { const boiler = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, len * .55, 14), lam(0x2B2B2B)); boiler.rotation.z = Math.PI / 2; boiler.position.set(-len * .18, .95, 0); g_.add(boiler); const ch = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, .6, 10), lam(0x2B2B2B)); ch.position.set(-len * .32, 1.65, 0); g_.add(ch); g_.userData.chimney = new THREE.Vector3(x0 - len * .32, Y + 2, RZ); const front = box(.1, .5, .9, lam(0xFFE14D)); front.position.set(-len / 2 - .05, .7, 0); g_.add(front); }
    g_.position.set(x0, Y, RZ); trainG.add(g_); g_.traverse(o => { if (o.isMesh) trainParts.push(o); }); return g_;
  };
  const loco = car(15.6, 3.2, 0xE5533D, true); trainG.userData.chimney = loco.userData.chimney;
  car(19.3, 3, 0x3A8FD8); car(22.8, 3, 0xF2C21B);
  scene.add(trainG);
  const l1 = makeLabel(MEADOW ? '🚂 지오역 · Jio Station' : REGION === 'sea' ? '⛴ 섬 항구역 · Island Station' : REGION === 'forest' ? '🌲 숲속역 · Forest Station' : '🚂 마법역 · Magic Station'); l1.position.set(20.5, Y + 4.6, 94.5); scene.add(l1);
  const l2 = makeLabel(MEADOW ? '🌍 World Map 🌊✨❄️🏜🏰' : '🌾 To the Meadow'); l2.position.set(20.5, Y + 3.4, 95.5); l2.scale.multiplyScalar(.8); scene.add(l2);
}
function tickStation(dt) {
  if (!trainG) return; const near = Math.hypot(P_.pos.x - 20, P_.pos.z - 93) < 24;
  if (near && !whistled) { whistled = true; sfx('whistle'); }
  if (!near) { if (Math.hypot(P_.pos.x - 20, P_.pos.z - 93) > 40) whistled = false; }
  if (near && (smokeT -= dt) <= 0) { smokeT = .5; const c = trainG.userData.chimney, m = box(.35, .35, .35, new THREE.MeshLambertMaterial({ color: 0xEEEEEE, transparent: true, opacity: .8 })); m.position.copy(c); m.userData.v = new THREE.Vector3((Math.random() - .5) * .4, 1.2, (Math.random() - .5) * .4); m.userData.life = 2.2; scene.add(m); smoke.push(m); }
  for (let i = smoke.length - 1; i >= 0; i--) { const m = smoke[i]; m.position.addScaledVector(m.userData.v, dt); m.scale.multiplyScalar(1 + dt * .6); m.material.opacity = Math.max(0, m.userData.life / 2.2 * .8); if ((m.userData.life -= dt) <= 0) { scene.remove(m); m.geometry.dispose(); smoke.splice(i, 1); } }
}
function hitTrain() { return ray.intersectObjects(trainParts, false).length > 0; }

// ───────── 🌍 지역 이동 · 🚂 시제 기차 · ✨ 마법 마을 ─────────
const REGIONS = [
  { id: 'meadow', icon: '🌾', ko: '초원', en: 'Meadow', need: null, built: true },
  { id: 'magic', icon: '✨', ko: '마법 마을', en: 'Magic Village', need: 'B-2', built: true },
  { id: 'sea', icon: '🌊', ko: '바다 섬', en: 'Sea Island', need: 'B-4', built: true },
  { id: 'forest', icon: '🌲', ko: '깊은 숲', en: 'Deep Forest', need: 'B-6', built: true },
  { id: 'snow', icon: '❄️', ko: '겨울왕국', en: 'Winter Kingdom', need: 'B-8', sw: 'winterOn' },
  { id: 'desert', icon: '🏜', ko: '사막', en: 'Desert', need: 'B-10' },
  { id: 'castle', icon: '🏰', ko: '성 마을', en: 'Castle Town', need: 'B-12' }
];
const regionOf = id => REGIONS.find(r => r.id === id) || REGIONS[0];
const regionOpen = r => !r.need || g.TEST || (E.CI[r.need] != null && S.cur > E.CI[r.need]);
const regionReady = r => !!r.built && regionOpen(r) && (g.TEST || !r.sw || !!+g.R()[r.sw]);   // sw: 엄마 리모컨 스위치까지 켜져야 갈 수 있는 지역 (지오에겐 그냥 Coming soon)
const STATION_SPAWN = [20.5, BASE + 2.01, 94.5];
function travel(dest) {
  if (TRAVELING) return; TRAVELING = true; rideTok++;
  S.region = dest === 'meadow' ? null : dest; S.rpx = S.rpx || {};
  if (dest === 'meadow') S.px3d = STATION_SPAWN.slice(); else S.rpx[dest] = STATION_SPAWN.slice();
  S.arrive = dest; g.save();
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:20;background:#2B2118;color:#fff;display:flex;align-items:center;justify-content:center;font:400 34px Jua,sans-serif;opacity:0;transition:opacity .4s';
  const seaWay = dest === 'sea' || REGION === 'sea';
  if (seaWay) {   // ⛴ 바다 여행 장면 → 끝나면 도착 (저장은 위에서 이미 끝났어요)
    try { g.closeModal(); g.paused = true; seaTrip(dest === 'sea', () => { f.textContent = dest === 'sea' ? '🏝' : regionOf(dest).icon; document.body.appendChild(f); requestAnimationFrame(() => f.style.opacity = 1); setTimeout(() => location.reload(), 500); }, dest); return; }
    catch (e) { console.warn(e); const o = document.getElementById('tripOv'); if (o) o.remove(); }
  }
  f.textContent = `🚂 칙칙폭폭… ${regionOf(dest).icon} ${regionOf(dest).ko}`; document.body.appendChild(f); requestAnimationFrame(() => f.style.opacity = '1');
  setTimeout(() => location.reload(), 700);
}
// ⛴ 바다 여행 장면: 항구에서 배 타기 → 바다 위 (지오 한마디 · 깜짝 바다 친구) → 도착 · ◀ 이전 / 다음 ▶ · 저장은 먼저 끝나 있어요
let TRAVELING = false;
const TRIP_CH = {
  'All aboard! Next stop, Sea Island!': [['All aboard!', '모두 타세요!'], ['Next stop,', '다음 정류장은'], ['Sea Island!', '바다 섬!']],
  'All aboard! Next stop, the train station!': [['All aboard!', '모두 타세요!'], ['Next stop,', '다음 정류장은'], ['the train station!', '기차역!']],
  'Welcome to Magic Village!': [['Welcome', '어서 와요'], ['to Magic Village!', '마법 마을에!']],
  'Welcome to the Deep Forest!': [['Welcome', '어서 와요'], ['to the Deep Forest!', '깊은 숲에!']],
  'Wow! The sea is so blue!': [['Wow!', '와!'], ['The sea', '바다가'], ['is so blue!', '정말 파래!']],
  'Bye, Sea Island! See you!': [['Bye, Sea Island!', '안녕, 바다 섬!'], ['See you!', '또 만나!']],
  'Welcome to Sea Island!': [['Welcome', '어서 와요'], ['to Sea Island!', '바다 섬에!']],
  'Welcome back to the meadow!': [['Welcome back', '돌아온 걸 환영해요'], ['to the meadow!', '초원에!']],
  'A dolphin!': [['A dolphin!', '돌고래다!']], 'A whale!': [['A whale!', '고래다!']], 'A seagull!': [['A seagull!', '갈매기다!']] };
function seaTrip(toSea, done, dest) {
  const toMagic = dest === 'magic', toForest = dest === 'forest';
  let fin = false; const finish = () => { if (fin) return; fin = true; try { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); g.closeModal(); g.paused = true; ov.remove(); } catch (e) {} done(); };
  const ov = document.createElement('div'); ov.id = 'tripOv'; ov.style.cssText = 'position:fixed;inset:0;z-index:40;background:#000;touch-action:none';
  ov.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <div id="tpCap" style="position:absolute;left:50%;top:16px;transform:translateX(-50%);max-width:92%;text-align:center"></div>
    <div id="tpSay" class="box" style="position:absolute;left:50%;bottom:86px;transform:translateX(-50%);width:min(620px,92%);display:none;padding:10px 12px;max-height:calc(100% - 110px);overflow:auto;animation:none"></div>
    <div style="position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:space-between;padding:0 18px"><button class="bk" id="tpPrev">◀ 이전</button><button class="bk g" id="tpNext">다음 ▶</button></div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('canvas'), c = cv.getContext('2d'); let W = 0, H = 0;
  const fit = () => { const r = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
  fit(); window.addEventListener('resize', fit);
  const SC = toSea ? [{ k: 'port', T: 4.5, who: 'sam_', L: 'All aboard! Next stop, Sea Island!' }, { k: 'sail', T: 6, jio: 'Wow! The sea is so blue!' }, { k: 'land', T: 3.5, who: 'sam_', L: 'Welcome to Sea Island!' }]
    : [{ k: 'port', T: 4.5, who: 'sam_', L: 'All aboard! Next stop, the train station!' }, { k: 'sail', T: 6, jio: 'Bye, Sea Island! See you!' }, { k: 'land', T: 3.5, who: 'cond_', L: toMagic ? 'Welcome to Magic Village!' : toForest ? 'Welcome to the Deep Forest!' : 'Welcome back to the meadow!' }];
  const ANI = g.shuf([['🐬', 'A dolphin!'], ['🐳', 'A whale!'], ['🐦', 'A seagull!']])[0];
  let entTok = 0, jioDone = false, si = 0, st = 0, ani = null, aniHit = null, raf = 0, last = performance.now(), sayOpen = false;
  const cap = (L, who) => { const ch = TRIP_CH[L]; $('#tpCap').innerHTML = `<div class="npcB" style="padding-right:96px;background:#FFF8E7"><span class="en" style="font-size:26px">${g.esc(L)}</span><button class="bk npcR" data-tr="1" style="right:48px">🔍</button><button class="bk npcR" data-rp="1">🔊</button></div><div id="tpKo" style="display:none;font:400 18px Jua;color:#fff;text-shadow:0 2px 3px #000;margin-top:4px">${ch ? ch.map(([e, k]) => `${g.esc(e)} <b style="color:#FFE14D">${g.esc(k)}</b>`).join(' · ') : ''}</div>`;
    ov.querySelector('[data-tr]').onclick = () => { const k = $('#tpKo'); k.style.display = k.style.display === 'none' ? '' : 'none'; };
    ov.querySelector('[data-rp]').onclick = () => g.speak(L, false, g.preOf(L) || who || ''); };
  const enter = i => {
    g.closeModal(); g.paused = true;   // 듣던 마이크·소리를 멈춰요
    si = Math.max(0, Math.min(SC.length - 1, i)); st = 0; ani = null; aniHit = null; sayOpen = false;
    const s = SC[si], box_ = $('#tpSay'); box_.style.display = 'none'; box_.innerHTML = ''; $('#tpCap').innerHTML = '';
    $('#tpPrev').disabled = si === 0; $('#tpNext').textContent = si === SC.length - 1 ? (toSea ? '🏝 도착 ▶' : toMagic ? '✨ 도착 ▶' : toForest ? '🌲 도착 ▶' : '🌾 도착 ▶') : '다음 ▶';
    const tk = ++entTok; if (s.L) { cap(s.L, s.who); const sp = () => { if (fin || SC[si] !== s || tk !== entTok) return; if (g.isListening()) return setTimeout(sp, 150); g.speak(s.L, false, s.who); }; sp(); }   // 마이크가 꺼진 뒤 말해요
  };
  const openJio = s => {   // 🧒 지오 한마디 (여행마다 한 번 · 바다 친구가 지나간 뒤)
    if (jioDone || fin) return; jioDone = true; sayOpen = true; cap(s.jio); const box_ = $('#tpSay'), my = si; box_.style.display = '';
    const close = () => { if (si === my) { sayOpen = false; box_.style.display = 'none'; } };
    g.sayBox(box_, { en: s.jio, ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '건너뛰기 ▶', skip: close, pass: close });
  };
  $('#tpPrev').onclick = () => enter(si - 1);
  $('#tpNext').onclick = () => { if (si >= SC.length - 1) return finish(); enter(si + 1); };
  cv.addEventListener('pointerdown', e => { if (aniHit && Math.hypot(e.clientX - aniHit[0], e.clientY - aniHit[1]) < 70) { const L = ANI[1]; if (ani) { ani.hit = 1.6; ani.tapped = 1; } g.speak(L); cap(L); } });
  const sunset = !toSea;
  function draw(t, dt) {
    const s = SC[si], k = Math.min(1, st / s.T);
    // 하늘 · 해
    const sk = c.createLinearGradient(0, 0, 0, H * .6); sk.addColorStop(0, sunset ? '#FF9A6B' : '#5EB8FF'); sk.addColorStop(1, sunset ? '#FFD39A' : '#CFEFFF'); c.fillStyle = sk; c.fillRect(0, 0, W, H * .6);
    c.fillStyle = sunset ? '#FF6B3D' : '#FFE14D'; c.beginPath(); c.arc(W * (sunset ? .25 : .8), H * (sunset ? .48 : .14), Math.min(W, H) * .06, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((i * W * .33 - t * 12) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * .15, y = H * (.08 + i * .07); c.beginPath(); c.ellipse(x, y, 60, 18, 0, 0, 7); c.ellipse(x + 40, y + 6, 46, 14, 0, 0, 7); c.fill(); }
    // 섬 (가는 길: 점점 커져요 · 돌아가는 길: 점점 작아져요)
    const isl = s.k === 'port' ? (toSea ? .15 : .55) : s.k === 'sail' ? (toSea ? .15 + .55 * k : .55 - .4 * k) : (toSea ? .7 + .5 * k : .15);
    if (s.k !== 'port' || !toSea) { const ix = W * (toSea ? .72 : .3), iy = H * .6, sz = Math.min(W, H) * .35 * isl;
      c.fillStyle = '#F2D98C'; c.beginPath(); c.ellipse(ix, iy, sz * 1.3, sz * .28, 0, Math.PI, 0); c.fill(); c.fillStyle = '#5DAA3E'; c.beginPath(); c.ellipse(ix, iy - sz * .08, sz * .9, sz * .3, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#fff'; c.fillRect(ix + sz * .5, iy - sz * .75, sz * .12, sz * .6); c.fillStyle = '#E5533D'; c.fillRect(ix + sz * .5, iy - sz * .55, sz * .12, sz * .08); c.fillRect(ix + sz * .48, iy - sz * .82, sz * .16, sz * .08);
      c.fillStyle = '#7A4A22'; c.fillRect(ix - sz * .5, iy - sz * .55, sz * .05, sz * .4); c.fillStyle = '#2FA34A'; c.beginPath(); c.ellipse(ix - sz * .48, iy - sz * .58, sz * .2, sz * .07, 0, 0, 7); c.fill(); }
    if (!toSea && s.k === 'land') {   // 🌾 돌아오는 길: 초원과 해바라기가 다가와요 (마법 마을이면 보랏빛 언덕)
      const gx = W * (1.05 - .5 * k); c.fillStyle = toMagic ? '#B9A0E8' : toForest ? '#2F6E22' : '#6CC04A'; c.beginPath(); c.ellipse(gx + W * .3, H * .6, W * .55, H * .16, 0, Math.PI, 0); c.fill();
      for (let i = 0; i < 9; i++) { const x = gx - W * .1 + i * W * .07, y = H * .55 - (i % 3) * 8; c.fillStyle = '#3F8F2E'; c.fillRect(x - 2, y, 4, 22); c.fillStyle = toMagic ? '#FF8FD8' : toForest ? '#1F5A18' : '#FFD21F'; c.beginPath(); c.arc(x, y, toForest ? 14 : 9, 0, 7); c.fill(); if (!toForest) { c.fillStyle = '#7A4A22'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } } }
    // 바다 · 물결
    const sea = c.createLinearGradient(0, H * .6, 0, H); sea.addColorStop(0, sunset ? '#3B7DC8' : '#2A9BE0'); sea.addColorStop(1, '#155C9E'); c.fillStyle = sea; c.fillRect(0, H * .6, W, H * .4);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let r = 0; r < 6; r++) { const y = H * (.64 + r * .06), sp = 30 + r * 25; c.beginPath(); for (let x = -40; x < W + 40; x += 80) { const xx = ((x - t * sp) % (W + 80) + W + 80) % (W + 80) - 40; c.moveTo(xx, y); c.quadraticCurveTo(xx + 18, y - 8, xx + 36, y); } c.stroke(); }
    // 항구 (출발할 때: 왼쪽으로 멀어져요)
    if (s.k === 'port') { const px = W * .05 - k * W * .5; c.fillStyle = '#8A5A2B'; c.fillRect(px, H * .55, W * .32, H * .05); for (let i = 0; i < 5; i++) c.fillRect(px + i * W * .07, H * .55, 8, H * .18); c.fillStyle = '#C9302C'; c.fillRect(px + W * .02, H * .42, W * .05, H * .13); c.fillStyle = '#fff'; c.fillRect(px + W * .02, H * .46, W * .05, H * .03); }
    // 갈매기
    c.strokeStyle = '#333'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const x = (W * (.2 + i * .25) + Math.sin(t * .5 + i) * 40), y = H * (.22 + i * .05) + Math.sin(t + i) * 10, f = Math.sin(t * 6 + i) * 6; c.beginPath(); c.moveTo(x - 14, y - f); c.quadraticCurveTo(x - 6, y - 8, x, y); c.quadraticCurveTo(x + 6, y - 8, x + 14, y - f); c.stroke(); }
    // 🐬 깜짝 바다 친구 (바다 위 장면 1초 뒤)
    if (s.k === 'sail' && (ani || st > 1) && (!ani || ani.t < 3.6)) { if (!ani) ani = { t: 0, hit: 0 }; ani.t += dt; const a = ani.t / 3.2, x = W * (.22 + .5 * a), y = H * .6 - Math.sin(Math.min(1, a) * Math.PI) * H * .26;   // 하늘 쪽으로 높이 (말하기 창에 안 가려요)
      c.font = `${Math.round(Math.min(W, H) * .1 * (1 + (ani.hit > 0 ? .25 : 0)))}px sans-serif`; c.textAlign = 'center'; c.fillText(ANI[0], x, y); aniHit = [x, y - 20];
      if (ani.hit <= 0 && !ani.tapped) { c.font = '400 20px Jua'; c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeText('👆 눌러 봐요!', x, y + 34); c.fillText('👆 눌러 봐요!', x, y + 34); }
      if (ani.hit > 0) { ani.hit -= dt; c.font = '400 26px Jua'; c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeText(ANI[1], x, y - 60); c.fillText(ANI[1], x, y - 60); }
    } else aniHit = null;
    // 배 난간 (앞쪽)
    c.fillStyle = '#C98A4A'; c.fillRect(0, H * .86, W, H * .14); c.fillStyle = '#7A4A22'; c.fillRect(0, H * .8, W, 10); for (let x = 20; x < W; x += 70) c.fillRect(x, H * .8, 8, H * .06);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.font = '400 20px Jua'; c.textAlign = 'center'; c.fillText(toSea ? '⛴ → 🌊 바다 섬' : toMagic ? '⛴ → ✨ 마법 마을' : toForest ? '⛴ → 🌲 깊은 숲' : '⛴ → 🌾 초원', W / 2, H * .94);
  }
  const loop = now => { if (fin) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    try { if (!sayOpen) st += dt; draw(t, dt); } catch (e) { console.warn(e); return finish(); }
    const s = SC[si]; if (s.jio && !jioDone && ani && (ani.t >= 3.6 || (ani.tapped && ani.hit <= 0))) openJio(s);
    if (st >= s.T && !sayOpen) { if (si >= SC.length - 1) return finish(); enter(si + 1); }
    raf = requestAnimationFrame(loop); };
  enter(0); raf = requestAnimationFrame(loop);
  const safe = n => setTimeout(() => (sayOpen && n < 2 ? safe(n + 1) : finish()), n ? 30000 : 70000); safe(0);   // 🛟 늦어도 70초(말하는 중이면 최대 +60초) 뒤엔 도착
}
// ───────── 🌲 깊은 숲 (B-6) ① 땅 · 역 · 숲지기 Toby ─────────
const fStation = (x, z) => x >= 1 && x <= 34 && z >= 84 && z <= 100;
const F_CABIN = [36, 42, 78, 83], F_TREE = [60, 48], F_HILL = [26, 42], F_LAKE = [92, 20], F_CAVE = [14, 14];
const fRiverX = z => 86 + Math.sin(z / 9) * 3;
function fWater(x, z) { if (Math.hypot(x - F_LAKE[0], z - F_LAKE[1]) < 9) return 3; if (x >= 94 && x <= 98 && z >= 45 && z <= 51) return 2; if (z >= 47 && z <= 49 && x > fRiverX(z) + 1 && x < 94) return 2; /* 💧 계곡: 폭포 웅덩이 · 개울 */ if (z > 26 && z < 104 && Math.abs(x - fRiverX(z)) < 2.2) return 2; return 0; }
const F_PATHS = [[32, 92, 40, 86], [40, 86, 56, 60], [56, 60, 40, 46], [44, 84, 56, 84], [56, 84, 64, 84], [60, 38, 56, 30], [70, 48, 78, 48], [30, 32, 22, 26], [40, 46, 30, 32], [68, 40, 74, 34]];
const fPathD = (x, z) => Math.min(...F_PATHS.map(p => segDist(x, z, p)));
function hForest(x, z) {
  if (fStation(x, z)) return BASE;
  if (fWater(x, z)) return BASE - fWater(x, z);
  if (x >= 99 && z >= 43 && z <= 53) return BASE + 9;   // 💧 폭포 절벽
  let h = BASE + 1 + Math.round(Math.max(0, Math.sin(x / 8) + Math.cos(z / 10)) * .7);
  const dh = Math.hypot(x - F_HILL[0], z - F_HILL[1]); if (dh < 14) h = Math.max(h, BASE + 1 + Math.round((14 - dh) * .3));   // 🌸 꽃 언덕
  const dc = Math.hypot(x - F_CAVE[0], z - F_CAVE[1]); if (dc < 13) h = Math.max(h, BASE + 1 + Math.round((13 - dc) * .55));   // 💎 동굴 언덕
  if (Math.hypot(x - F_TREE[0], z - F_TREE[1]) < 12 || Math.hypot(x - F_JTREE[0] - .5, z - F_JTREE[1] - .5) < 8 || (x >= 34 && x <= 46 && z >= 74 && z <= 88) || fPathD(x, z) < 1.6 || Math.hypot(x - 80, z - 24) < 7) h = BASE + 1;   // ⛺ 캠핑장도 평평하게   // 광장 · 오두막 · 길은 평평하게
  const edge = Math.max(0, 8 - Math.min(x, z, SX - 1 - x, SZ - 1 - z)) / 8;
  return Math.min(SY - 9, h + Math.round(edge * edge * 6));
}
function fOak(x, z, h) { const t = 4 + ((x * 7 + z * 3) % 2); for (let y = 1; y <= t; y++) setRaw(x, h + y, z, B.log); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = t - 1; dy <= t + 1; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - t) < 4 && !get(x + dx, h + dy, z + dz)) setRaw(x + dx, h + dy, z + dz, B.leaves); }
function fPine(x, z, h) { const t = 6; for (let y = 1; y <= t; y++) setRaw(x, h + y, z, B.log); for (let dy = 2; dy <= t + 1; dy++) { const r = dy > t ? 0 : Math.max(0, Math.round((t + 1 - dy) / 2)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r && !get(x + dx, h + dy, z + dz)) setRaw(x + dx, h + dy, z + dz, B.leaves); } }
function genForest() {
  vox.fill(0); let rs = 11; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
    const h = hForest(x, z), w = fWater(x, z); setRaw(x, 0, z, B.bedrock);
    if (w) { for (let y = 1; y < h; y++) setRaw(x, y, z, B.stone); setRaw(x, h, z, B.sand); for (let y = h + 1; y <= BASE; y++) setRaw(x, y, z, B.water); continue; }
    for (let y = 1; y <= h; y++) setRaw(x, y, z, y === h ? B.grass : y > h - 3 ? B.dirt : B.stone);
    if (!fStation(x, z) && fPathD(x, z) < 1.3) setRaw(x, h, z, B.dirt);   // 흙길
  }
  // 🌳 큰 나무 (3×3 줄기 · 넓은 잎) — 트리하우스를 지을 곳
  const [tx, tz] = F_TREE, ty = BASE + 1;
  for (let x = tx - 1; x <= tx + 1; x++) for (let z = tz - 1; z <= tz + 1; z++) for (let y = ty; y <= BASE + 12; y++) setRaw(x, y, z, B.log);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { for (let i = 2; i <= (dx === 1 ? 6 : 4); i++) setRaw(tx + dx * i, BASE + 10 + (i > 3 ? 1 : 0), tz + dz * i, B.log); });   // 동쪽 가지는 잎 밖까지 (밤에 부엉이 자리)
  for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) for (let y = BASE + 11; y <= Math.min(SY - 2, BASE + 15); y++) { const d = Math.hypot(dx, dz, (y - BASE - 13) * 1.6); if (d < 6.2 && !get(tx + dx, y, tz + dz)) setRaw(tx + dx, y, tz + dz, B.leaves); }
  // 🏡 Toby의 견본 트리하우스 (큰 나무 · 바닥 BASE+7) — 밧줄 사다리 · 난간 · 랜턴 · 깃발 · 해먹 · 망원경 · 도르래 · 미끄럼 봉 · 짚라인
  { const FY = BASE + 7; for (let x = tx - 3; x <= tx + 3; x++) for (let z = tz - 3; z <= tz + 3; z++) { if (Math.abs(x - tx) <= 1 && Math.abs(z - tz) <= 1) continue; setRaw(x, FY, z, B.wood); const edge = Math.abs(x - tx) === 3 || Math.abs(z - tz) === 3; if (edge && !(x === tx && z === tz + 3) && !(x === tx - 3 && z === tz)) setRaw(x, FY + 1, z, B.fence); }
    for (let y = BASE + 2; y <= FY; y++) setRaw(tx, y, tz + 4, B.ropeladder);
    for (let y = BASE + 2; y <= FY + 1; y++) setRaw(tx - 4, y, tz, B.firepole);
    setRaw(tx + 3, FY + 2, tz + 3, B.lantern); setRaw(tx - 3, FY + 2, tz - 3, B.flag); setRaw(tx + 2, FY + 1, tz - 2, B.hammock); setRaw(tx - 2, FY + 1, tz + 2, B.scope); setRaw(tx + 2, FY + 1, tz + 2, B.zipline); setRaw(tx - 2, FY + 1, tz - 2, B.pulley); setRaw(tx + 2, FY + 2, tz - 3, B.birdhouse);
    const [zx, zz] = ZIP_ANCHOR; setRaw(zx, hForest(zx, zz) + 1, zz, B.zipline); }
  // 🌳 지오 나무 (2×2 줄기) — 지오가 트리하우스를 짓는 곳
  { const [jx, jz] = F_JTREE; for (let x = jx; x <= jx + 1; x++) for (let z = jz; z <= jz + 1; z++) for (let y = BASE + 1; y <= BASE + 11; y++) setRaw(x, y, z, B.log);
    for (let dx = -5; dx <= 6; dx++) for (let dz = -5; dz <= 6; dz++) for (let y = BASE + 10; y <= BASE + 14; y++) { const d = Math.hypot(dx - .5, dz - .5, (y - BASE - 12) * 1.5); if (d < 4.8 && !get(jx + dx, y, jz + dz)) setRaw(jx + dx, y, jz + dz, B.leaves); } }
  // 🏡 Toby의 오두막 (통나무 벽 · 남쪽 문 · 창문)
  const [cx0, cx1, cz0, cz1] = F_CABIN, cy = BASE + 2;
  for (let x = cx0; x <= cx1; x++) for (let z = cz0; z <= cz1; z++) { setRaw(x, BASE + 1, z, B.wood); for (let y = cy; y <= cy + 3; y++) { const wall = x === cx0 || x === cx1 || z === cz0 || z === cz1; setRaw(x, y, z, !wall ? B.air : (x === cx0 || x === cx1) && (z === cz0 || z === cz1) ? B.log : y === cy + 1 && (x === cx0 + 2 || x === cx1 - 2) && z === cz1 ? B.glass : y === cy + 1 && z === (cz0 + cz1 >> 1) && (x === cx0 || x === cx1) ? B.glass : B.wood); } }
  for (let x = cx0 - 1; x <= cx1 + 1; x++) for (let z = cz0 - 1; z <= cz1 + 1; z++) setRaw(x, cy + 4, z, B.log);
  const dx_ = cx0 + 3; setRaw(dx_, cy, cz1, B.door); setRaw(dx_, cy + 1, cz1, B.doort);
  setRaw(cx0 + 1, cy, cz0 + 1, B.bed); setRaw(cx1 - 1, cy, cz0 + 1, B.dtable); setRaw(cx1 - 1, cy, cz0 + 2, B.chair); setRaw(cx0 + 1, cy, cz1 - 1, B.bookshelf); setRaw(cx1 - 1, cy + 2, cz0 + 2, B.lamp);
  for (let x = cx0; x <= cx1; x++) setRaw(x, BASE + 1, cz1 + 1, B.wood);   // 현관 마루
  // 🌲 나무 · 덤불 · 쓰러진 통나무 · 바위
  const clear = (x, z) => fStation(x, z) || x < 3 || z < 3 || x > SX - 4 || z > SZ - 4 || fPathD(x, z) < 2.6 || Math.hypot(x - tx, z - tz) < 12 || (x >= 32 && x <= 48 && z >= 72 && z <= 90) || Math.hypot(x - F_HILL[0], z - F_HILL[1]) < 12.5 || Math.hypot(x - 80, z - 24) < 8 || Math.hypot(x - F_JTREE[0] - .5, z - F_JTREE[1] - .5) < 9 || Math.hypot(x - ZIP_ANCHOR[0], z - ZIP_ANCHOR[1]) < 3 || fWater(x, z) || Math.abs(x - fRiverX(z)) < 4.5 || Math.hypot(x - F_LAKE[0], z - F_LAKE[1]) < 12;
  for (let x = 3; x < SX - 3; x += 1) for (let z = 3; z < SZ - 3; z += 1) {
    if (clear(x, z)) continue; const bush = x >= 50 && x <= 76 && z >= 68 && z <= 100, p = rnd();
    if (p < (bush ? .03 : .045)) { const h = hForest(x, z); if (get(x, h + 1, z) || get(x + 1, h + 1, z) || get(x - 1, h + 1, z) || get(x, h + 1, z + 1) || get(x, h + 1, z - 1)) continue; (rnd() < .45 ? fPine : fOak)(x, z, h); }
    else if (bush && p < .09) { const h = hForest(x, z); if (!get(x, h + 1, z)) { setRaw(x, h + 1, z, B.leaves); if (rnd() < .3 && !get(x + 1, h + 1, z)) setRaw(x + 1, h + 1, z, B.leaves); } }
    else if (p > .997) { const h = hForest(x, z); if (!get(x, h + 1, z)) setRaw(x, h + 1, z, B.cobble); }
  }
  F_LOGS.forEach(([x, z, dir]) => { for (let i = 0; i < 4; i++) { const xx = x + (dir ? 0 : i), zz = z + (dir ? i : 0), h = hForest(xx, zz); if (!get(xx, h + 1, zz)) setRaw(xx, h + 1, zz, B.log); } });
  // 💧 계곡: 폭포 물줄기 · 징검다리 · 계곡 경계 울타리 (입구는 x=79 잠금 문)
  for (let x = 80; x <= SX - 1; x++) for (let z = 40; z <= 56; z++) for (let y = BASE + 1; y < SY; y++) { const v = get(x, y, z); if (v === B.log || v === B.leaves) setRaw(x, y, z, 0); }   // 계곡 안은 탁 트이게
  for (let z = 47; z <= 49; z++) for (let y = BASE + 1; y <= BASE + 8; y++) setRaw(98, y, z, B.water);
  for (let x = 80; x <= 88; x++) if (fWater(x, 46) === 2 && x % 2 === 1) setRaw(x, BASE, 46, B.cobble);
  [41, 55].forEach(z => { for (let x = 80; x <= SX - 1; x++) { const h = hForest(x, z); if (fWater(x, z)) { setRaw(x, BASE, z, B.fence); setRaw(x, BASE + 1, z, B.fence); } else { setRaw(x, h + 1, z, B.fence); if (get(x, h + 2, z)) setRaw(x, h + 2, z, 0); } } });
  // 🍄 버섯 숲 (x41..70 · z3..28): 경계 울타리 (입구는 z=29 잠금 문 x50..62) · 큰 버섯 · 산딸기 덤불
  { const clr = (x, z, y0) => { for (let y = y0; y < SY; y++) { const v = get(x, y, z); if (v === B.log || v === B.leaves) setRaw(x, y, z, 0); } };   // 울타리 양옆 · 토비 자리 · 숲 안 낮은 잎 정리 (잎 다리로 넘어오지 않게)
    for (let z = 0; z <= 31; z++) [39, 40, 41, 70, 71, 72].forEach(x => clr(x, z, hForest(x, z) + 1));
    for (let x = 39; x <= 72; x++) [28, 29, 30].forEach(z => clr(x, z, hForest(x, z) + 1));
    for (let x = 54; x <= 59; x++) for (let z = 23; z <= 28; z++) clr(x, z, hForest(x, z) + 1);
    for (let x = 41; x <= 70; x++) for (let z = 3; z <= 28; z++) { const h = hForest(x, z); for (let y = h + 1; y <= h + 2; y++) if (get(x, y, z) === B.leaves) setRaw(x, y, z, 0); } }
  for (let x = 40; x <= 71; x++) { if (x >= 50 && x <= 62) continue; const h = hForest(x, 29); setRaw(x, h + 1, 29, B.fence); if (get(x, h + 2, 29)) setRaw(x, h + 2, 29, 0); }
  for (let z = 0; z <= 28; z++) [40, 71].forEach(x => { const h = hForest(x, z); setRaw(x, h + 1, z, B.fence); for (let y = h + 2; y <= h + 8; y++) if (get(x, y, z) === B.leaves) setRaw(x, y, z, 0); });
  for (let z = 30; z <= 31; z++) { const h = hForest(71, z); setRaw(71, h + 1, z, B.fence); }
  MUSH_BIG.forEach(([x, z, t, c]) => { const h = hForest(x, z); for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) for (let y = h + 1; y <= h + t + 2; y++) { const v = get(x + dx, y, z + dz); if (v === B.log || v === B.leaves) setRaw(x + dx, y, z + dz, 0); }
    for (let y = h + 1; y <= h + t; y++) setRaw(x, y, z, B.wool); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) + Math.abs(dz) < 4) { setRaw(x + dx, h + t + 1, z + dz, (dx * 3 + dz * 5) % 4 === 0 && c === B.wool_r ? B.wool : c); if (Math.abs(dx) + Math.abs(dz) < 2) setRaw(x + dx, h + t + 2, z + dz, c); } });
  MUSH_BERRY.forEach(([x, z]) => { const h = hForest(x, z); [[0, 0], [1, 0], [0, 1]].forEach(([dx, dz]) => { if (!get(x + dx, h + 1, z + dz)) setRaw(x + dx, h + 1, z + dz, B.leaves); }); });
  // 💎 반짝 동굴 (동굴 언덕 안): 굴 입구(동쪽) · 둥근 방 · 벽 보석 · 경계 울타리 z=25 (입구 x16..26 잠금 문)
  { const cx = F_CAVE[0], cz = F_CAVE[1] - 1;
    for (let x = cx - 7; x <= cx + 7; x++) for (let z = cz - 7; z <= cz + 7; z++) { const r = Math.hypot((x - cx) / 6, (z - cz) / 5.5); if (r >= 1) continue; const top = BASE + 2 + Math.round(3.4 * Math.sqrt(1 - r * r)); setRaw(x, BASE + 1, z, B.stone); for (let y = BASE + 2; y <= top; y++) setRaw(x, y, z, 0); }
    for (let x = cx + 4; x <= cx + 13; x++) for (let z = cz - 1; z <= cz + 1; z++) { setRaw(x, BASE + 1, z, B.stone); for (let y = BASE + 2; y <= BASE + 4; y++) setRaw(x, y, z, 0); }   // 굴 입구는 동쪽 (울타리 안쪽)
    [[-6, 0, 3], [6, -1, 3], [0, -6, 4], [-4, -4, 3], [4, 4, 2], [-5, 3, 2], [5, -4, 4]].forEach(([dx, dz, dy], i) => { const x = cx + dx, z = cz + dz, y = BASE + 1 + dy; if (get(x, y, z)) setRaw(x, y, z, [B.diamond, B.emerald, B.gold][i % 3]); }); }
  { const clr = (x, z) => { for (let y = hForest(x, z) + 1; y < SY; y++) { const v = get(x, y, z); if (v === B.log || v === B.leaves) setRaw(x, y, z, 0); } };
    for (let x = 2; x <= 40; x++) [24, 25, 26].forEach(z => clr(x, z));
    for (let x = 24; x <= 33; x++) for (let z = 8; z <= 18; z++) clr(x, z);   // 굴 입구 앞은 탁 트이게
    for (let x = 2; x <= 39; x++) { if (x >= 16 && x <= 26) continue; const h = hForest(x, 25); setRaw(x, h + 1, 25, B.fence); } }
  // 🔒 아직 잠긴 곳으로 가는 길목: 통나무 울타리
  F_LOCKS.forEach(L => { if (fLockOpen(L.k)) return; L.cells.forEach(([x, z]) => { const h = hForest(x, z); if (!get(x, h + 1, z)) setRaw(x, h + 1, z, B.fence); }); });
  genStation(x_ => BASE);
  const VSr = VS(); Object.entries(VSr).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); if (protAt(x, y, z)) { const nm = v === B.door || v === B.dooro ? 'door' : v === B.gateo ? 'gate' : (v === B.doort || v === B.doorot || !v) ? '' : BN[v]; if (nm && g.ITEMS[nm]) g.give(nm, 1); delete VSr[k]; return; } setRaw(x, y, z, v); });   // 지오가 놓고 부순 블록 되살리기 (보호 구역에 남은 건 가방으로)
}
const F_LOCKS = [
  { k: 'valley', ic: '💧', ko: '계곡·폭포', at: [79, 48], cells: Array.from({ length: 13 }, (_, i) => [79, 42 + i]) },
  { k: 'mush', ic: '🍄', ko: '버섯 숲', at: [56, 29], cells: Array.from({ length: 13 }, (_, i) => [50 + i, 29]) },
  { k: 'cave', ic: '💎', ko: '반짝 동굴', at: [21, 25], cells: Array.from({ length: 11 }, (_, i) => [16 + i, 25]) },
  { k: 'camp', ic: '⛺', ko: '호숫가 캠핑장', at: [75, 33], cells: [...Array.from({ length: 11 }, (_, i) => [72 + i, 32]), ...Array.from({ length: 5 }, (_, i) => [77, 33 + i]), ...Array.from({ length: 16 }, (_, i) => [88 + i, 32])] }];
const F_BADGES = [
  { k: 'detective', ic: '🐿', ko: '동물 탐정', en: 'Animal Detective' }, { k: 'builder', ic: '🏡', ko: '나무 위 건축가', en: 'Tree House Builder' },
  { k: 'butterfly', ic: '🦋', ko: '나비 지킴이', en: 'Butterfly Keeper' }, { k: 'valley', ic: '🐟', ko: '계곡 탐험가', en: 'Valley Explorer' },
  { k: 'cook', ic: '🍄', ko: '숲 요리사', en: 'Forest Cook' }, { k: 'cave', ic: '🔦', ko: '동굴 탐험가', en: 'Cave Explorer' }, { k: 'night', ic: '🌙', ko: '밤 숲 친구', en: 'Night Forest Friend' }];
const fS = () => S.forest || (S.forest = { met: 0, bd: {} });
const fDlg = () => Object.assign(DLG, {
  "Hi! I'm Toby. I'm a forest ranger. Welcome to the Deep Forest!": [["Hi! I'm Toby.", '안녕! 나는 토비야.'], ["I'm a forest ranger.", '나는 숲지기야.'], ['Welcome', '어서 와'], ['to the Deep Forest!', '깊은 숲에!']],
  'Do you want to be a junior ranger?': [['Do you want', '되고 싶니?'], ['to be', '~가'], ['a junior ranger?', '어린이 숲지기']],
  "Great! Here is your ranger notebook. Let's collect badges!": [['Great!', '좋아!'], ['Here is', '여기 있어'], ['your ranger notebook.', '네 숲지기 수첩이'], ["Let's collect", '모아 보자'], ['badges!', '배지를!']],
  'Hi, Jio! What do you want to do?': [['Hi, Jio!', '안녕, 지오!'], ['What', '뭐'], ['do you want to do?', '하고 싶어?']],
  'My cabin is next to the station.': [['My cabin', '내 오두막은'], ['is next to', '옆에 있어'], ['the station.', '기차역']],
  'The big tree is in the middle of the forest.': [['The big tree', '큰 나무는'], ['is in the middle of', '한가운데에 있어'], ['the forest.', '숲의']],
  'The bush woods are behind my cabin.': [['The bush woods', '덤불 숲은'], ['are behind', '뒤에 있어'], ['my cabin.', '내 오두막']],
  'The flower hill is on the left.': [['The flower hill', '꽃 언덕은'], ['is on the left.', '왼쪽에 있어.']],
  'Bye, Jio! Come back soon!': [['Bye, Jio!', '안녕, 지오!'], ['Come back soon!', '또 금방 와!']],
  ...Object.fromEntries(Object.values(FA).map(A_ => [`Where is the ${A_.en}?`, [['Where is', '어디 있을까?'], [`the ${A_.en}?`, `${A_.ko}${A_.jb ? '은' : '는'}`]]])),
  ...Object.fromEntries(FA_DAY.flatMap(k => FA_AREAS.map(a => [`I saw the ${FA[k].en} ${a[0]}.`, [['I saw', '나 봤어'], [`the ${FA[k].en}`, `${FA[k].ko}${FA[k].jb ? '을' : '를'}`], [a[0] + '.', a[3]]]]))),
  'Look at my tree house! Do you want to build one?': [['Look at', '봐'], ['my tree house!', '내 트리하우스를!'], ['Do you want', '하고 싶니?'], ['to build one?', '하나 짓기를']],
  'Great! Build it on your tree. Here are some tools!': [['Great!', '좋아!'], ['Build it', '지어 봐'], ['on your tree.', '네 나무 위에'], ['Here are', '여기 있어'], ['some tools!', '도구들이!']],
  'Wow! Your tree house is amazing!': [['Wow!', '와!'], ['Your tree house', '네 트리하우스'], ['is amazing!', '정말 멋지다!']], 'You are a tree house builder!': [['You are', '너는'], ['a tree house builder!', '트리하우스 건축가야!']],
  "We don't cut big trees!": [["We don't cut", '우리는 베지 않아'], ['big trees!', '큰 나무를!']],
  'Here is a bug net. Catch bugs gently!': [['Here is', '여기 있어'], ['a bug net.', '곤충 채집망이'], ['Catch bugs', '곤충을 잡아'], ['gently!', '살살!']],
  'Raise a butterfly and let it go in the garden!': [['Raise', '키워 봐'], ['a butterfly', '나비를'], ['and let it go', '그리고 놓아줘'], ['in the garden!', '정원에서!']],
  'Wow! The butterflies love the garden!': [['Wow!', '와!'], ['The butterflies', '나비들이'], ['love', '정말 좋아해'], ['the garden!', '정원을!']],
  'You are a butterfly keeper!': [['You are', '너는'], ['a butterfly keeper!', '나비 지킴이야!']],
  'Great job, Jio! The camp is open now!': [['Great job, Jio!', '정말 잘했어, 지오!'], ['The camp', '캠핑장이'], ['is open now!', '이제 열렸어!']],
  "Let's camp tonight! Let's wait for the night.": [["Let's camp", '캠핑하자'], ['tonight!', '오늘 밤에!'], ["Let's wait", '기다리자'], ['for the night.', '밤이 될 때까지']],
  "Let's make a campfire!": [["Let's make", '피우자'], ['a campfire!', '모닥불을!']],
  'Do you want a marshmallow?': [['Do you want', '먹을래?'], ['a marshmallow?', '마시멜로']],
  "Wow! It's golden!": [['Wow!', '와!'], ["It's golden!", '노릇노릇해!']], "Oops! It's burnt!": [['Oops!', '앗!'], ["It's burnt!", '탔어!']],
  'Look at the stars!': [['Look at', '봐'], ['the stars!', '별들을!']], 'Look! A shooting star!': [['Look!', '봐!'], ['A shooting star!', '별똥별이야!']],
  'Put out the fire!': [['Put out', '꺼'], ['the fire!', '불을!']], 'Put out the fire first!': [['Put out', '꺼'], ['the fire', '불을'], ['first!', '먼저!']],
  'Good night, Jio! Sweet dreams!': [['Good night, Jio!', '잘 자, 지오!'], ['Sweet dreams!', '좋은 꿈 꿔!']],
  'Good morning! Did you sleep well?': [['Good morning!', '좋은 아침!'], ['Did you sleep', '잤니?'], ['well?', '잘']],
  "It's okay. Hold my hand!": [["It's okay.", '괜찮아.'], ['Hold', '잡아'], ['my hand!', '내 손을!']],
  'You are a night forest friend!': [['You are', '너는'], ['a night forest friend!', '밤 숲 친구야!']],
  'What do you want to do?': [['What', '뭐'], ['do you want to do?', '하고 싶어?']],
  'Great job, Jio! The valley is open now!': [['Great job, Jio!', '정말 잘했어, 지오!'], ['The valley', '계곡이'], ['is open now!', '이제 열렸어!']],
  "Let's go fishing!": [["Let's go", '가자'], ['fishing!', '낚시하러!']], "Let's skip stones!": [["Let's skip", '튀기자'], ['stones!', '돌을!']],
  'You are a valley explorer!': [['You are', '너는'], ['a valley explorer!', '계곡 탐험가야!']], 'You did it!': [['You did it!', '해냈구나!']],
  'Great job, Jio! The mushroom forest is open now!': [['Great job, Jio!', '정말 잘했어, 지오!'], ['The mushroom forest', '버섯 숲이'], ['is open now!', '이제 열렸어!']],
  "Don't eat it! Ask Toby first!": [["Don't eat it!", '먹지 마!'], ['Ask Toby', '토비에게 물어봐'], ['first!', '먼저!']],
  "Yes! It's safe. Put it in your basket.": [['Yes!', '응!'], ["It's safe.", '안전해.'], ['Put it', '넣어'], ['in your basket.', '네 바구니에.']],
  "No! Don't eat it. It's poisonous!": [['No!', '안 돼!'], ["Don't eat it.", '먹지 마.'], ["It's poisonous!", '독이 있어!']],
  "Let's make mushroom soup!": [["Let's make", '만들자'], ['mushroom soup!', '버섯 수프를!']], "Let's make berry jam!": [["Let's make", '만들자'], ['berry jam!', '산딸기 잼을!']],
  'Taste it!': [['Taste it!', '맛봐!']], 'You are a forest cook!': [['You are', '너는'], ['a forest cook!', '숲 요리사야!']],
  'Great job, Jio! The cave is open now!': [['Great job, Jio!', '정말 잘했어, 지오!'], ['The cave', '동굴이'], ['is open now!', '이제 열렸어!']],
  'You are a cave explorer!': [['You are', '너는'], ['a cave explorer!', '동굴 탐험가야!']],
  'Congratulations, Jio! You are a Junior Ranger!': [['Congratulations, Jio!', '축하해, 지오!'], ['You are', '너는'], ['a Junior Ranger!', '어린이 숲지기야!']],
  'Look again!': [['Look again!', '다시 봐!']], 'You found it! Great job!': [['You found it!', '찾았구나!'], ['Great job!', '정말 잘했어!']], 'You are an animal detective!': [['You are', '너는'], ['an animal detective!', '동물 탐정이야!']] });
const finnSpeak = t => g.speak(t, false, 'tob_');
let finnG = null, fDeco = [];
const makeToby = () => makeKid({ skin: 0xE9C19A, hair: 0x7A4A22, hairC: '#7A4A22', shirt: 0x8C7A4A, low: 0x3E6B2E, shoe: 0x5A3A1A, label: '숲지기 토비 Toby',
  extra: r => { const brim = box(.74, .05, .74, lam(0x6B5A2E)); brim.position.set(0, 1.77, 0); const crown = box(.46, .2, .46, lam(0x6B5A2E)); crown.position.set(0, 1.88, 0); const band = box(.47, .05, .47, lam(0x3E6B2E)); band.position.set(0, 1.82, 0); r.add(brim, crown, band);
    const bino = box(.24, .1, .08, lam(0x222222)); bino.position.set(0, 1.08, .18); r.add(bino);
    const sq = new THREE.Group(), sb = box(.16, .14, .22, lam(0xC0692A)); sb.position.set(0, .07, 0); const sh = box(.12, .12, .12, lam(0xC0692A)); sh.position.set(0, .16, .12); const st = box(.12, .26, .1, lam(0xD9893F)); st.position.set(0, .2, -.14); sq.add(sb, sh, st); sq.position.set(.3, 1.26, 0); r.add(sq); r.userData.sq = sq; } });
function forestInit() {
  fDlg(); try { window.ENG.addNames(['Toby']); } catch (e) {}
  finnG = makeToby(); finnG.position.set(40.5, hForest(40, 85) + 1, 85.6); scene.add(finnG); finnG.traverse(o => o.userData.fo = 'finn');
  const mk = (t, x, y, z) => { const l = makeLabel(t); l.position.set(x, y, z); scene.add(l); fDeco.push(l); };
  mk('🌲 깊은 숲 · Deep Forest', 20.5, BASE + 6.5, 87.5); mk("🏡 Toby's Cabin", 39.5, BASE + 7, 84.5); mk('🌳 큰 나무 광장 · Big Tree', F_TREE[0] + .5, BASE + 4, F_TREE[1] + 8);
  mk('🔍 덤불 숲 · Bush Woods', 56.5, BASE + 4, 84.5); mk('🌸 꽃 언덕 · 🦋 나비 정원', F_HILL[0] + .5, BASE + 8.4, F_HILL[1] + .5);
  F_LOCKS.forEach(L => { const l = makeLabel(fLockOpen(L.k) ? `${L.ic} ${L.ko} · 이쪽이에요!` : (L.k === 'camp' || L.k === 'valley' || L.k === 'mush' || L.k === 'cave') ? `🔒 ${L.ic} ${L.ko} · 배지 ${F_LOCK_N[L.k]}개면 열려요` : `🔒 ${L.ic} ${L.ko} · 준비 중이에요`); l.position.set(L.at[0] + .5, hForest(L.at[0], L.at[1]) + 3.2, L.at[1] + .5); scene.add(l); fDeco.push(l); fLockLbl[L.k] = l; });
  // 🌸 꽃 언덕의 꽃 · 🍄 덤불 숲 버섯 (보기만 해요)
  let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, stem = lam(0x3F8F2E), cols = [0xFF8FC0, 0xFFD21F, 0xFFFFFF, 0xB08CFF, 0xFF6B6B].map(lam);
  for (let i = 0; i < 110; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 12, x = Math.floor(F_HILL[0] + Math.cos(a) * d), z = Math.floor(F_HILL[1] + Math.sin(a) * d), h = hForest(x, z); if (get(x, h + 1, z) || get(x, h, z) !== B.grass) continue;
    const f = new THREE.Group(), s_ = box(.05, .3, .05, stem); s_.position.y = .15; const hd = box(.18, .1, .18, cols[i % cols.length]); hd.position.y = .33; f.add(s_, hd); f.position.set(x + .2 + rnd() * .6, h + 1, z + .2 + rnd() * .6); scene.add(f); fDeco.push(f); }
  const cap = lam(0xE5333D), dot = lam(0xFFFFFF), mstem = lam(0xF3E9D2);
  for (let i = 0; i < 26; i++) { const x = 50 + Math.floor(rnd() * 27), z = 68 + Math.floor(rnd() * 32), h = hForest(x, z); if (get(x, h + 1, z) || get(x, h, z) !== B.grass) continue;
    const m = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .22, 6), mstem); st.position.y = .11; const cp = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6, 0, 6.283, 0, 1.6), cap); cp.position.y = .2; const dt = box(.05, .02, .05, dot); dt.position.set(.06, .34, .02); m.add(st, cp, dt); m.position.set(x + .5, h + 1, z + .5); scene.add(m); fDeco.push(m); }
  if (!fLockOpen('cave') && P_.pos.x < 40 && P_.pos.z < 25) P_.pos.set(21.5, hForest(21, 27) + 1.01, 27.5);   // 잠긴 동굴 쪽이면 입구 밖으로
  if (!fLockOpen('mush') && P_.pos.x > 40.7 && P_.pos.x < 71 && P_.pos.z < 29) P_.pos.set(56.5, hForest(56, 31) + 1.01, 31.5);   // 잠긴 버섯 숲 안이면 입구 밖으로
  if (!fLockOpen('valley') && P_.pos.x >= 79.5 && P_.pos.z > 40.5 && P_.pos.z < 55.5) P_.pos.set(77.5, hForest(77, 48) + 1.01, 48.5);   // 잠긴 계곡 안이면 입구 밖으로
  faBigShrooms(); faPlace(); fpkPlace(); try { fvDlg(); fBugsInit(); gardenInit(); campInit(); dragonInit(); muInit(); cvInit(); } catch (e) { console.warn(e); } faDayKey = today();
  mk('🌳 지오 나무 · Jio\'s Tree', F_JTREE[0] + 1, BASE + 4.5, F_JTREE[1] - 1.5); mk("🏡 Toby's Tree House", F_TREE[0] + .5, BASE + 10.6, F_TREE[1] + 4.5);
  if (!fS().met) setTimeout(() => dogSay('저기 모자 쓴 친구가 있어! 가 보자! 🌲'), 2500);
}
let faDayKey = '';
function hitForest() { if (!finnG) return null; const objs = []; [finnG, ...(fLockOpen('cave') ? cvM : []), ...(fLockOpen('mush') ? muM : []), ...(FV.a ? [FV.a.m] : []), ...(gardenG ? [gardenG] : []), ...(campG && campG.visible ? [campG] : []), ...pkM, ...Object.values(faM).filter(o => o.m.visible).map(o => o.m)].forEach(m => m.traverse(o => { if (o.isMesh) objs.push(o); })); const hs = ray.intersectObjects(objs, false); if (!hs.length || hs[0].distance > (hs[0].object.userData.fa === 'owl' ? 16 : 10)) return null; if ((hs[0].object.userData.fa || hs[0].object.userData.pk || hs[0].object.userData.fg || hs[0].object.userData.mu || (hs[0].object.userData.cv && holding() !== 'lantern')) && holding() && B[holding()] != null) return null; if (hs[0].object.userData.fa !== 'owl') { const bh = pick(); if (bh && bh.t < hs[0].distance - .3) return null; } return hs[0].object.userData.pk ? 'pk:' + hs[0].object.userData.pk : hs[0].object.userData.fa ? 'fa:' + hs[0].object.userData.fa : hs[0].object.userData.cv ? 'cv:' + hs[0].object.userData.cv : hs[0].object.userData.mu ? 'mu:' + hs[0].object.userData.mu : hs[0].object.userData.fv ? 'fv' : hs[0].object.userData.fg ? (hs[0].object.userData.fg === 'camp' ? 'camp' : 'garden') : 'finn'; }
function forestTap(k) { if (k === 'finn' && ghostOn()) return ghostWho(t => say('🌲 Toby: ' + t), 'tob_'); if (k.startsWith('cv:')) return cvTap(k.slice(3)); if (k.startsWith('mu:')) return muTap(k.slice(3)); if (k === 'fv') return fvTalk(); if (k === 'finn') return finnTalk(); if (k === 'garden') return gardenView(); if (k === 'camp') return ghostOn() ? say('👻 투명할 땐 토비가 지오를 못 봐요') : campMenu(); if (k.startsWith('pk:')) return pkTap(k.slice(3)); if (k.startsWith('fa:')) { if (!fS().met) { dogSay('먼저 오두막 앞의 토비를 만나 보자! 🌲'); return; } return faTap(k.slice(3)); } }
function finnTalk(menu) {
  const F = fS();
  if (!F.met) {   // 처음 만남: 토비가 먼저 → 지오 대답 → 숲지기 수첩
    const L1 = "Hi! I'm Toby. I'm a forest ranger. Welcome to the Deep Forest!"; finnSpeak(L1);
    g.openModal(`<div class="h2">🌲 숲지기 토비 Toby</div>${dlgLine(L1)}<div class="row">${dlgBtn()}</div><div id="fnBox"></div>`); dlgBind();
    return g.sayBox($('#fnBox'), { en: "Hi, Toby! I'm Jio.", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
      const L2 = 'Do you want to be a junior ranger?'; finnSpeak(L2);
      g.openModal(`<div class="h2">🌲 숲지기 토비 Toby</div>${dlgLine(L2)}<div class="row">${dlgBtn()}</div><div id="fnBox"></div>`); dlgBind();
      g.sayBox($('#fnBox'), { en: 'Yes, I do!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
        F.met = today(); g.save(); hud(); g.closeModal(); const L3 = "Great! Here is your ranger notebook. Let's collect badges!"; finnSpeak(L3);
        giftReveal('📒 숲지기 수첩을 받았어요!', [{ t: L3 }, { t: '🏅 배지 7개를 모으면 Junior Ranger!' }, { t: '토비를 누르면 🗺 숲 안내와 📒 수첩을 볼 수 있어요' }], () => {}); } }); } });
  }
  if (fBadgeGive()) return;   // 어제 못 받은 배지 먼저
  if (campOpenCheck() || valOpenCheck() || muOpenCheck() || cvOpenCheck() || rangerCheck()) return;   // ⛺ 배지 3개 → 캠핑장 · 💧 4개 → 계곡
  if (tobyCamp && !menu) return campMenu();
  if (tobyVal && !menu) return valMenu();
  if (tobyMu && !menu) return muMenu();
  if (tobyCv && !menu) return cvMenu();
  const L = faHintLine() || 'Hi, Jio! What do you want to do?'; finnSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🌲 숲지기 토비 Toby</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="fnBook" style="min-width:260px">📒 숲지기 수첩 (🏅 ${Object.keys(F.bd).length}/7)</button><button class="bk g" id="fnDex" style="min-width:260px">📗 숲 도감 (${Object.keys(fDex()).length}/6)</button><button class="bk y" id="fnTh" style="min-width:260px">🏡 트리하우스 ${fS().th ? (fS().th.all ? '✔' : `${TH_REQ.filter(([q]) => (fS().th.ok || {})[q]).length}/${TH_REQ.length}`) : '짓기'}</button><button class="bk y" id="fnGd" style="min-width:260px">🦋 나비 정원 (${fS().bg || 0}마리)</button><button class="bk b" id="fnMap" style="min-width:260px">🗺 숲 안내 듣기</button><button class="bk" id="fnBye" style="min-width:260px">👋 See you later!</button></div>
    <div class="nav"><button class="bk" id="fnX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#fnX').onclick = () => g.closeModal();
  $('#fnBook').onclick = () => fBook(0); $('#fnGd').onclick = () => gardenView(true); $('#fnMap').onclick = () => fTour(0); $('#fnDex').onclick = fDexView; $('#fnTh').onclick = () => fS().th ? thView() : treeStart();
  $('#fnBye').onclick = () => { g.closeModal(); g.speak('See you later, Toby!'); setTimeout(() => finnSpeak('Bye, Jio! Come back soon!'), 1300); };
}
function fBook(pg) {   // 📒 배지 수첩: 한 쪽에 4개 · ◀ 이전 / 다음 ▶
  const F = fS(), L_ = F_BADGES.slice(pg * 4, pg * 4 + 4), last = (pg + 1) * 4 >= F_BADGES.length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📒 숲지기 수첩 · Ranger Notebook (${pg + 1}/2)</div><p class="note">🏅 ${Object.keys(F.bd).length} / 7 · 다 모으면 🎖 Junior Ranger!</p>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:8px 0">${L_.map(b => { const got = F.bd[b.k]; return `<div style="border:4px solid #111;background:${got ? '#FFF3B0' : '#E8E8E8'};padding:8px;text-align:center"><div style="font-size:38px;${got ? '' : 'filter:grayscale(1);opacity:.45'}">${b.ic}</div><div style="font:400 17px Jua">${got ? b.ko : '❓ ' + b.ko}</div><div style="font-size:13px;color:#555">${b.en}</div></div>`; }).join('')}</div>
    <div class="nav"><button class="bk" id="fbP">◀ 이전</button><button class="bk g" id="fbN">${last ? '닫기 ▶' : '다음 ▶'}</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#fbP').onclick = () => pg ? fBook(pg - 1) : finnTalk(true); $('#fbN').onclick = () => last ? g.closeModal() : fBook(pg + 1);
}
const F_TOUR = [['My cabin is next to the station.', '🏡 오두막'], ['The big tree is in the middle of the forest.', '🌳 큰 나무 광장'], ['The bush woods are behind my cabin.', '🔍 덤불 숲'], ['The flower hill is on the left.', '🌸 꽃 언덕']];
function fTour(i) {   // 🗺 숲 안내: 위치 말하기 (next to · in the middle of · behind · on the left)
  const [L, ko] = F_TOUR[i]; finnSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🗺 숲 안내 ${i + 1}/${F_TOUR.length} · ${ko}</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><p class="note">🔒 💧 계곡 · 🍄 버섯 숲 · 💎 동굴 · ⛺ 캠핑장은 배지를 모으면 열려요</p>
    <div class="nav"><button class="bk" id="ftP">◀ 이전</button><button class="bk g" id="ftN">${i === F_TOUR.length - 1 ? '닫기 ▶' : '다음 ▶'}</button></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#ftP').onclick = () => i ? fTour(i - 1) : finnTalk(true); $('#ftN').onclick = () => i === F_TOUR.length - 1 ? g.closeModal() : fTour(i + 1);
}
function tickForest(dt) {
  if (faDayKey && faDayKey !== today() && !g.paused) { faDayKey = today(); faPlace(); fpkPlace(); try { fBugsInit(); muInit(); } catch (e) { console.warn(e); } }
  try { tickBugs(dt, performance.now() / 1000); tickGarden(dt); tickCamp(dt); tickForestVisit(dt); } catch (e) { console.warn(e); }
  try { tickBroom(dt); tickDragon(dt); } catch (e) { console.warn(e); }   // 🐉 숲 위 비행
  if ((thScanT -= dt) <= 0) { thScanT = 3; if (thS()) thScan(); }   // 자정이 지나면 새 숨는 곳
  tickForestAnimals(dt);
  if (finnG) { if (!ghostOn()) finnG.rotation.y = Math.atan2(P_.pos.x - finnG.position.x, P_.pos.z - finnG.position.z); const sq = finnG.userData.sq; if (sq) sq.rotation.y = Math.sin(performance.now() / 600) * .5; if (finnG.userData.mark) finnG.userData.mark.visible = !fS().met; }
  if (Math.random() < dt * .25 && P_.pos.distanceTo(new THREE.Vector3(F_TREE[0], P_.pos.y, F_TREE[1])) < 16) puff(new THREE.Vector3(F_TREE[0] + (Math.random() - .5) * 10, BASE + 14, F_TREE[1] + (Math.random() - .5) * 10), 'spark');   // 🍃 큰 나무 반짝
}
// 🔍 ② 숨은 동물 찾기 · 숲 도감 — 날마다 숨는 곳이 바뀌어요 · "Where is the rabbit?" → 카드 고르고 "It's under the mushroom."
const F_LOGS = [[66, 76, 0], [54, 92, 1], [72, 90, 0], [48, 64, 1]];
const F_SHROOMS = [[58, 74], [70, 80], [62, 94], [52, 86]];
const FA = {
  squirrel: { ic: '🐿', en: 'squirrel', ko: '다람쥐', rel: ['tree', 'log', 'rockTop'] }, rabbit: { ic: '🐰', en: 'rabbit', ko: '토끼', rel: ['mush', 'flowers', 'rockSide'] },
  deer: { ic: '🦌', en: 'deer', ko: '사슴', jb: 1, rel: ['tree', 'flowers', 'rockSide'] }, fox: { ic: '🦊', en: 'fox', ko: '여우', rel: ['tree', 'rockSide', 'log'] },
  hedgehog: { ic: '🦔', en: 'hedgehog', ko: '고슴도치', rel: ['mush', 'log', 'flowers'] }, owl: { ic: '🦉', en: 'owl', ko: '부엉이', rel: ['branch'], night: 1 } };
const FA_DAY = ['squirrel', 'rabbit', 'deer', 'fox', 'hedgehog'];
const FA_REL = { tree: "It's behind the tree.", log: "It's on the log.", rockTop: "It's on the rock.", rockSide: "It's next to the rock.", mush: "It's under the mushroom.", flowers: "It's in the flowers.", branch: "It's on the branch." };
const faOpen = (x, z) => x >= 6 && x < 78 && z > 31 && z <= 100 && !(x >= 35 && x <= 43 && z >= 77 && z <= 84) && Math.hypot(x - F_CAVE[0], z - F_CAVE[1]) > 16 && !fStation(x, z);
let faUsed = new Set(), faM = {}, faSpots = null, faSniffT = 20, faSniffAt = -1e9;
const fDex = () => fS().dex || (fS().dex = {});
const fDay = () => { const F = fS(); if (!F.fd || F.fd.d !== today()) F.fd = { d: today(), got: [] }; return F.fd; };
function faFindSpots() {   // 숨을 곳 모으기 (지금 땅 그대로 · 지오가 나무를 베면 그 자리는 빠져요)
  const sp = { tree: [], log: [], rockTop: [], rockSide: [], mush: [], flowers: [], branch: [] }, free = (x, y, z) => !get(x, y, z) && !get(x, y + 1, z) && solid(get(x, y - 1, z));
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let x = 4; x < 78; x++) for (let z = 32; z < SZ - 4; z++) {
    if (!faOpen(x, z)) continue; const h = hForest(x, z);
    if (get(x, h + 1, z) === B.log && get(x, h + 2, z) === B.log && get(x, h, z) !== B.log && (x < F_TREE[0] - 2 || x > F_TREE[0] + 2 || z < F_TREE[1] - 2 || z > F_TREE[1] + 2)) { const d = D4.find(([a, b]) => free(x + a, h + 1, z + b)); if (d && (x * 3 + z) % 3 === 0) sp.tree.push([x + d[0] + .5, h + 1, z + d[1] + .5, Math.atan2(d[0], d[1])]); }
    if (get(x, h + 1, z) === B.cobble) { if (!get(x, h + 2, z) && !get(x, h + 3, z)) sp.rockTop.push([x + .5, h + 2, z + .5]); const d = D4.find(([a, b]) => free(x + a, h + 1, z + b)); if (d) sp.rockSide.push([x + d[0] + .5, h + 1, z + d[1] + .5, Math.atan2(d[0], d[1])]); }
  }
  F_LOGS.forEach(([x, z, dir]) => { for (let i = 1; i < 3; i++) { const xx = x + (dir ? 0 : i), zz = z + (dir ? i : 0), h = hForest(xx, zz); if (get(xx, h + 1, zz) === B.log && !get(xx, h + 2, zz)) sp.log.push([xx + .5, h + 2, zz + .5]); } });
  F_SHROOMS.forEach(([x, z]) => { const h = hForest(x, z); if (!get(x, h + 1, z) && !get(x, h + 2, z) && !get(x, h + 3, z)) sp.mush.push([x + .62, h + 1, z + .62]); });
  for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 3 + (i % 8), x = Math.floor(F_HILL[0] + Math.cos(a) * d), z = Math.floor(F_HILL[1] + Math.sin(a) * d), h = hForest(x, z); if (free(x, h + 1, z)) sp.flowers.push([x + .5, h + 1, z + .5]); }
  if (get(F_TREE[0] + 6, BASE + 11, F_TREE[1]) === B.log && !get(F_TREE[0] + 6, BASE + 12, F_TREE[1])) sp.branch.push([F_TREE[0] + 6.5, BASE + 12, F_TREE[1] + .5]);
  return sp;
}
function faMesh(k) {   // 블록 동물 (작게)
  const g_ = new THREE.Group(), A = (w, h, d, c, x, y, z) => { const m = box(w, h, d, lam(c)); m.position.set(x, y, z); g_.add(m); return m; }, eye = 0x111111;
  if (k === 'squirrel') { A(.26, .22, .34, 0xC0692A, 0, .16, 0); A(.2, .2, .2, 0xC0692A, 0, .3, .2); A(.2, .4, .14, 0xD9893F, 0, .38, -.24); A(.04, .04, .02, eye, -.05, .33, .31); A(.04, .04, .02, eye, .05, .33, .31); A(.05, .08, .04, 0xC0692A, -.06, .43, .2); A(.05, .08, .04, 0xC0692A, .06, .43, .2); }
  if (k === 'rabbit') { A(.3, .26, .38, 0xF2F2F2, 0, .17, 0); A(.24, .22, .22, 0xF2F2F2, 0, .34, .2); g_.userData.ears = [A(.06, .26, .05, 0xF2F2F2, -.06, .56, .18), A(.06, .26, .05, 0xF2F2F2, .06, .56, .18)]; A(.04, .04, .02, eye, -.06, .37, .31); A(.04, .04, .02, eye, .06, .37, .31); A(.05, .04, .02, 0xFF8FB0, 0, .32, .32); A(.1, .1, .08, 0xFFFFFF, 0, .2, -.22); }
  if (k === 'deer') { A(.36, .34, .7, 0xA86A3A, 0, .7, 0); [[-.12, .28], [.12, .28], [-.12, -.28], [.12, -.28]].forEach(([x, z]) => A(.08, .55, .08, 0x8A5530, x, .28, z)); A(.16, .36, .16, 0xA86A3A, 0, .98, .3); A(.22, .22, .3, 0xA86A3A, 0, 1.14, .4); A(.05, .05, .02, eye, -.07, 1.18, .55); A(.05, .05, .02, eye, .07, 1.18, .55); A(.04, .2, .04, 0x6B4423, -.07, 1.34, .36); A(.04, .2, .04, 0x6B4423, .07, 1.34, .36); [[-.1, .1], [.08, -.15], [.1, .05]].forEach(([x, z]) => A(.06, .02, .06, 0xFFFFFF, x, .88, z)); }
  if (k === 'fox') { A(.28, .26, .5, 0xE5733D, 0, .32, 0); [[-.09, .18], [.09, .18], [-.09, -.18], [.09, -.18]].forEach(([x, z]) => A(.07, .2, .07, 0x2B2118, x, .1, z)); A(.24, .22, .24, 0xE5733D, 0, .46, .3); A(.12, .08, .12, 0xFFFFFF, 0, .4, .44); A(.06, .1, .04, 0xE5733D, -.08, .62, .3); A(.06, .1, .04, 0xE5733D, .08, .62, .3); A(.04, .04, .02, eye, -.06, .5, .43); A(.04, .04, .02, eye, .06, .5, .43); A(.14, .14, .34, 0xE5733D, 0, .36, -.38); A(.12, .12, .1, 0xFFFFFF, 0, .36, -.56); }
  if (k === 'hedgehog') { A(.3, .2, .36, 0xE9C89A, 0, .12, 0); A(.36, .2, .38, 0x5A3A1A, 0, .24, -.02); for (let i = 0; i < 6; i++) A(.05, .1, .05, 0x3A2412, -.12 + (i % 3) * .12, .38, -.12 + Math.floor(i / 3) * .16); A(.04, .04, .02, eye, -.05, .16, .19); A(.04, .04, .02, eye, .05, .16, .19); A(.05, .05, .03, 0x111111, 0, .12, .21); }
  if (k === 'owl') { A(.34, .44, .3, 0x8A5A2B, 0, .26, 0); A(.26, .22, .02, 0xE9C89A, 0, .26, .16); [-.07, .07].forEach(x => { const e = box(.1, .1, .02, new THREE.MeshBasicMaterial({ color: 0xFFE14D })); e.position.set(x, .4, .17); g_.add(e); }); /* 밤에 반짝이는 눈 */ A(.04, .04, .02, eye, -.07, .4, .18); A(.04, .04, .02, eye, .07, .4, .18); A(.06, .06, .04, 0xE5A13D, 0, .33, .18); A(.06, .1, .04, 0x6B4423, -.12, .53, 0); A(.06, .1, .04, 0x6B4423, .12, .53, 0); }
  g_.traverse(o => { if (o.isMesh) o.userData.fa = k; }); return g_;
}
function faPlace() {   // 오늘의 숨는 곳 (날짜로 정해져요 · 다시 열어도 같아요)
  Object.values(faM).forEach(o => { scene.remove(o.m); o.m.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); }); faM = {}; faSpots = faFindSpots();
  const rnd = mulberry(today().split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), used = faUsed = new Set();
  Object.keys(FA).forEach(k => {
    const A_ = FA[k], opts = []; A_.rel.forEach(r => (faSpots[r] || []).forEach(p => { const key = p.map(Math.floor).join(','); if (!used.has(key)) opts.push([r, p, key]); }));
    if (!opts.length) return; const [rel, p, key] = opts[Math.floor(rnd() * opts.length)]; used.add(key);
    const m = faMesh(k); m.position.set(p[0], p[1], p[2]); m.rotation.y = p[3] != null ? p[3] : rnd() * 6.28; /* 나무·바위 옆이면 바깥을 봐요 */ scene.add(m); faM[k] = { m, rel, p, ph: rnd() * 6 };
  });
}
function faBigShrooms() { const cap = lam(0xE5333D), dot = lam(0xFFFFFF), st = lam(0xF3E9D2);   // 🍄 큰 버섯 (토끼·고슴도치가 밑에 숨어요)
  F_SHROOMS.forEach(([x, z]) => { const h = hForest(x, z); if (get(x, h + 1, z) || get(x, h + 2, z) || get(x, h + 3, z)) return; const m = new THREE.Group(), s_ = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .9, 8), st); s_.position.set(.12, .45, .12); const c_ = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8, 0, 6.283, 0, 1.5), cap); c_.position.set(.38, .85, .38);
    m.add(s_, c_); [[0, .22], [.3, -.1], [-.28, -.05], [.1, .3]].forEach(([a, b]) => { const d = box(.14, .04, .14, dot); d.position.set(.38 + a, 1.5, .38 + b); m.add(d); }); m.position.set(x, h + 1, z); scene.add(m); fDeco.push(m); }); }
function tickForestAnimals(dt) {
  const t = performance.now() / 1000, nt = isNight(), got = fDay().got;
  Object.entries(faM).forEach(([k, o]) => { const vis = FA[k].night ? nt : true; o.m.visible = vis; if (!vis) return; o.m.position.y = o.p[1] + Math.abs(Math.sin(t * 2 + o.ph)) * (k === 'rabbit' && !got.includes(k) ? .06 : .02); if (o.m.userData.ears) o.m.userData.ears.forEach((e, i) => e.rotation.z = Math.sin(t * 3 + i) * .15); if (o.hop > 0) { o.hop -= dt; o.m.position.y += Math.sin(o.hop * 8) * .25; } });
  if ((faSniffT -= dt) <= 0) { faSniffT = 2; const near = Object.entries(faM).find(([k, o]) => o.m.visible && !got.includes(k) && o.m.position.distanceTo(P_.pos) < 7);
    if (near && !g.paused && performance.now() - faSniffAt > 40000) { faSniffAt = performance.now(); dogSay('킁킁… 근처에 누가 숨어 있어! 🐾'); } }
}
const FA_AREAS = [['near my cabin', 39, 81, '내 오두막 근처에서'], ['near the big tree', 60, 48, '큰 나무 근처에서'], ['in the bush woods', 63, 84, '덤불 숲에서'], ['on the flower hill', 26, 42, '꽃 언덕에서'], ['near the station', 18, 92, '기차역 근처에서']];
function faHintLine() {   // 토비가 대화 중에 자연스럽게: "I saw the fox in the bush woods."
  const got = fDay().got, k = FA_DAY.find(x => faM[x] && !got.includes(x)); if (!k) return null;
  const p = faM[k].p, a = FA_AREAS.reduce((b, c) => Math.hypot(p[0] - c[1], p[2] - c[2]) < Math.hypot(p[0] - b[1], p[2] - b[2]) ? c : b);
  return `I saw the ${FA[k].en} ${a[0]}.`;
}
function faTap(k) {
  if (ghostOn()) return ghostWho(t => say('🌲 Toby: ' + t), 'tob_');
  const A_ = FA[k], o = faM[k]; if (!o) return; o.hop = .6; const day = fDay();
  if (day.got.includes(k)) { g.speak(`${/^[aeiou]/.test(A_.en) ? 'An' : 'A'} ${A_.en}!`); return say(`${A_.ic} 오늘은 벌써 찾았어요! 내일은 다른 곳에 숨어요`); }
  const Q = `Where is the ${A_.en}?`, right = FA_REL[o.rel], wrong = g.shuf(Object.values(FA_REL).filter(s_ => s_ !== right)).slice(0, 2), cards = g.shuf([right, ...wrong]);
  finnSpeak(Q);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🔍 ${A_.ic} 숨은 동물 · 📒 Toby</div>${dlgLine(Q)}<div class="row">${dlgBtn()}</div><p class="note">👀 어디에 숨어 있었는지 골라요</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center" id="faCards">${cards.map((c, i) => `<button class="bk y" data-fc="${i}" style="min-width:300px;font:600 22px 'Gowun Dodum',sans-serif">${g.esc(c)}</button>`).join('')}</div><div id="faBox"></div>
    <div class="nav"><button class="bk" id="faX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#faX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-fc]').forEach(b => b.onclick = () => {
    const c = cards[+b.dataset.fc]; if (c !== right) { b.disabled = true; b.style.opacity = .4; finnSpeak('Look again!'); return say('👀 Look again! 다시 봐요'); }
    $('#faCards').style.display = 'none'; const nv = document.querySelector('#box .nav'); if (nv) nv.style.display = 'none';
    g.sayBox($('#faBox'), { en: right, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: () => g.closeModal(), pass: () => faFound(k) });
  });
}
function faFound(k) {
  const A_ = FA[k], day = fDay(), dex = fDex(), first = !dex[k]; if (day.got.includes(k)) return g.closeModal();
  day.got.push(k); dex[k] = { n: (dex[k] ? dex[k].n : 0) + 1, last: FA_REL[faM[k].rel], d: today() }; g.give('emerald', 1); g.save(); paintHot(); hud(); sfx('ding');
  g.closeModal(); finnSpeak('You found it! Great job!'); hearts({ b: { pos: faM[k].m.position.clone(), h: .6 } }, 4); fvReact(`Wow! You found ${FA_THE(k)}!`, A_.ic, 2600);
  if (first) giftReveal(`🔍 도감에 새 동물! ${A_.ic}`, [{ t: `${A_.en} · ${A_.ko}` }, { t: dex[k].last }, { t: '💎 에메랄드 1개' }], () => {}); else say(`${A_.ic} 찾았다! 💎 +1 (도감 ${A_.ko} ${dex[k].n}번째)`);
  if (FA_DAY.every(x => dex[x])) fBadge('detective', 'You are an animal detective!');
}
function fBadge(k, line) {   // 🏅 배지는 하루 1개까지 (남은 건 다음 날 토비에게 받아요)
  const F = fS(); if (F.bd[k]) return; F.pend = F.pend || []; if (!F.pend.includes(k)) F.pend.push(k);
  if (F.bdD === today()) { g.save(); return; } fBadgeGive();
}
function fBadgeGive() {
  const F = fS(); if (!F.pend || !F.pend.length || F.bdD === today()) return false; const k = F.pend.shift(), b = F_BADGES.find(x => x.k === k); if (!b || F.bd[k]) { g.save(); return false; }
  F.bd[k] = today(); F.bdD = today(); g.save(); hud(); const line = { detective: 'You are an animal detective!', builder: 'You are a tree house builder!', butterfly: 'You are a butterfly keeper!', valley: 'You are a valley explorer!', cook: 'You are a forest cook!', cave: 'You are a cave explorer!', night: 'You are a night forest friend!' }[k] || 'You got a new badge!';
  setTimeout(() => { finnSpeak(line); giftReveal(`🏅 배지를 받았어요! ${b.ic}`, [{ t: `${b.en} · ${b.ko}` }, { t: line }, { t: `🏅 ${Object.keys(F.bd).length} / 7` }], () => {}); }, 1500);
  return true;
}
function fDexView() {   // 📗 숲 도감
  const dex = fDex(), ks = Object.keys(FA), n = ks.filter(k => dex[k]).length, got = fDay().got;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📗 숲 도감 · Forest Animals (${n}/${ks.length})</div><p class="note">🔍 오늘 찾은 동물 ${got.filter(k => FA_DAY.includes(k)).length}/${FA_DAY.length} · 날마다 숨는 곳이 바뀌어요</p>
    <div style="display:grid;grid-template-columns:repeat(${innerWidth < 560 ? 2 : 3},1fr);gap:8px;margin:8px 0">${ks.map(k => { const A_ = FA[k], d = dex[k]; return `<div style="border:4px solid #111;background:${d ? '#E8F7D8' : '#E8E8E8'};padding:6px;text-align:center"><div style="font-size:34px;${d ? '' : 'filter:grayscale(1);opacity:.35'}">${A_.ic}</div>
      <div style="font:400 17px Jua">${d ? `${A_.en} · ${A_.ko}` : '❓❓'}</div><div style="font-size:13px;color:#555">${d ? `${d.n}번 찾음 · ${g.esc(d.last)}` : A_.night ? '🌙 밤에만 나와요' : '숨어 있어요'}${got.includes(k) ? ' · ✔ 오늘' : ''}</div></div>`; }).join('')}</div>
    <div class="nav"><button class="bk" id="fdP">◀ 이전</button><button class="bk g" id="fdN">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#fdP').onclick = () => finnTalk(true); $('#fdN').onclick = () => g.closeModal();
}
// 🐞 ④ 숲 곤충 (사슴벌레·장수풍뎅이·매미·잠자리·개미 + 애벌레·나비) — 날마다 자리가 바뀌어요 · 🥅 채집망으로 잡고 이름을 알면 놓아줘요
function fBugDay() { const F = fS(); if (!F.bugd || F.bugd.d !== today()) F.bugd = { d: today(), got: [] }; return F.bugd; }
function fBugsInit() {
  bugs.forEach(b => scene.remove(b.o)); bugs = []; bugHits = [];
  const rnd = mulberry(today().split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 23)), got = fBugDay().got, SD = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const trunk = [], high = [], leaf = [];
  for (let x = 4; x < SX - 4; x++) for (let z = 4; z < SZ - 4; z++) {
    if (x > 77 || x < 8 || z < 36 || z > SZ - 8 || fStation(x, z) || (x >= F_CABIN[0] - 1 && x <= F_CABIN[1] + 1 && z >= F_CABIN[2] - 1 && z <= F_CABIN[3] + 1)) continue;   // 잠긴 곳 · 오두막 · 역은 빼요
    if (Math.hypot(x - F_TREE[0], z - F_TREE[1]) < 3 || (x >= F_JTREE[0] - 1 && x <= F_JTREE[0] + 2 && z >= F_JTREE[1] - 1 && z <= F_JTREE[1] + 2)) continue;
    const h = hForest(x, z);
    if (get(x, h + 1, z) === B.log && get(x, h + 2, z) === B.log && get(x, h + 3, z) === B.log) SD.forEach(sd => {
      if (!get(x + sd[0], h + 2, z + sd[1]) && !get(x + sd[0], h + 1, z + sd[1])) trunk.push({ p: [x + .5 + sd[0] * .62, h + 2.2, z + .5 + sd[1] * .62], sd });
      if (get(x, h + 4, z) === B.log && !get(x + sd[0], h + 4, z + sd[1])) high.push({ p: [x + .5 + sd[0] * .62, h + 4.3, z + .5 + sd[1] * .62], sd }); });
    else if (x >= 50 && x <= 76 && z >= 68 && z <= 100 && get(x, h + 1, z) === B.leaves && !get(x, h + 2, z)) leaf.push({ p: [x + .5, h + 2.05, z + .5], sd: [0, 0] });
  }
  const take = (arr, n) => { const out = []; for (let i = 0; i < n && arr.length; i++) out.push(arr.splice(Math.floor(rnd() * arr.length), 1)[0]); return out; };
  const plan = [];
  take(trunk, 2).forEach(s_ => plan.push({ k: 'stag_beetle', s: s_, m: 'cling' })); take(trunk, 2).forEach(s_ => plan.push({ k: 'rhino_beetle', s: s_, m: 'cling' }));
  (high.length >= 2 ? take(high, 2) : take(trunk, 2).map(t_ => ({ p: [t_.p[0], t_.p[1] + .9, t_.p[2]], sd: t_.sd }))).forEach(s_ => plan.push({ k: 'cicada', s: s_, m: 'cling' })); take(leaf, 2).forEach(s_ => plan.push({ k: 'caterpillar', s: s_, m: 'cling' }));
  F_LOGS.slice(0, 3).forEach(([x, z, dir]) => { const cx = x + (dir ? 2.4 : 2), cz = z + (dir ? 2 : 2.4), h = hForest(Math.floor(cx), Math.floor(cz)); if (get(Math.floor(cx), h + 1, Math.floor(cz))) return; plan.push({ k: 'ant', c: [cx, h + 1.02, cz], m: 'crawl' }); });
  [66, 80, 94].forEach(z => plan.push({ k: 'dragonfly', c: [fRiverX(z) + .5, BASE + 1.3, z + .5], m: 'fly', r: 1.8, h: 0 }));
  [[60, 84], [66, 92], [56, 76], [78, 29], [83, 28]].forEach(([x, z]) => plan.push({ k: 'firefly', c: [x + .5, hForest(x, z) + 2.2, z + .5], m: 'drift', when: 'night' }));   // ✨ 밤 반딧불이
  [[-4, 3], [3, -4], [4, 4]].forEach(([dx, dz]) => { const x = F_HILL[0] + dx, z = F_HILL[1] + dz; plan.push({ k: 'butterfly', c: [x + .5, hForest(x, z) + 1, z + .5], m: 'fly', r: 1.6, h: 1.4 }); });
  plan.forEach((pl, i) => {
    const o = makeBug(pl.k); scene.add(o);
    if (pl.m === 'cling') { const [x, y, z] = pl.s.p, sd = pl.s.sd; o.position.set(x, y, z); if (sd[0]) o.rotation.z = -sd[0] * Math.PI / 2; else o.rotation.x = sd[1] * Math.PI / 2; }
    else o.position.set(...pl.c);
    const b = Object.assign({ o, id: i, on: !got.includes(i), a: rnd() * 6, hopT: rnd() * 3, vy: 0 }, pl); o.userData.hit.userData.bug = i; bugHits.push(o.userData.hit); bugs.push(b);
  });
}
function fBugFly(k) {   // 놓아준 곤충이 하늘로 날아가요
  const o = makeBug(k), from = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.3, P_.pos.z); o.position.copy(from); scene.add(o); let tt = 0;
  const step = () => { tt += .016; o.position.set(from.x + Math.sin(tt * 3) * tt * 1.5, from.y + tt * 2.2, from.z + Math.cos(tt * 3) * tt * 1.5); (o.userData.wings || []).forEach(w => w.rotation.z = w.userData.s * Math.sin(tt * 40) * .8); if (tt < 2.2) requestAnimationFrame(step); else scene.remove(o); }; step();
}
function fCatch(i) {
  const b = bugs[i], B_ = b && BUGS[b.k]; if (!b || !bugAvail(b)) return;
  if (!fS().met) return dogSay('먼저 오두막 앞의 토비를 만나 보자! 🌲');
  if (b.o.position.distanceTo(P_.pos) > 7) return say(`${B_.ko}에게 더 가까이 가자!`);
  if (!(S.inv.bugnet > 0)) {   // 처음엔 토비가 채집망을 줘요
    if (ghostOn()) return say('👻 투명할 땐 토비가 지오를 못 봐요');
    const L = 'Here is a bug net. Catch bugs gently!'; g.give('bugnet', 1); g.save(); paintHot(); finnSpeak(L);
    return giftReveal('🥅 토비가 곤충 채집망을 줬어요!', [{ t: L }, { t: '곤충을 누르면 채집망으로 잡아요 · 이름을 알고 나면 놓아줘요' }], () => {});
  }
  const D = fBugDay(); b.on = false; if (!D.got.includes(i)) D.got.push(i); g.save(); swing(); sfx('ding'); for (let n = 0; n < 8; n++) puff(b.o.position.clone(), 'spark');
  const nm = B_.en[0].toUpperCase() + B_.en.slice(1);
  g.openModal(`<div class="h2">🥅 잡았다!</div><div style="text-align:center">${bugImg(b.k, 96)}</div><div id="fcBox"></div>`);
  g.sayBox($('#fcBox'), { en: 'I caught it!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 놓아주기', skip: () => { b.on = true; D.got = D.got.filter(x => x !== i); g.save(); g.closeModal(); }, pass: () => {
    const bs = bugSeen(), first = !bs.seen[b.k]; bs.seen[b.k] = (bs.seen[b.k] || 0) + 1; dinc('bug_' + b.k); g.save(); hud(); g.speak(B_.en); fvReact(`Wow! ${/^[aeiou]/.test(B_.en) ? 'An' : 'A'} ${B_.en}!`, '🐞', 1500);
    if (b.k === 'caterpillar') { g.give('caterpillar', 1); if (!S.gotJar) { S.gotJar = 1; g.give('bugjar', 1); } g.save(); paintHot(); g.closeModal(); g.toast(`${first ? '📖 도감에 새 곤충! ' : ''}애벌레 · Caterpillar → 🫙 곤충 병에 넣어 키워요 · 나비가 되면 🌸 나비 정원으로!`); return; }
    g.openModal(`<div class="h2">${first ? '📖 도감에 새 곤충!' : '🐞 곤충 도감'}</div><div style="text-align:center">${bugImg(b.k, 96)}<div style="font:700 26px 'Gowun Dodum'">${nm}</div><div style="font:400 18px Jua">${B_.ko} · ${B_.pr}</div><button class="bk" id="fcHear">🔊 듣기</button></div><p class="note">숲의 곤충은 이름을 알고 나면 놓아줘요 · 📖 곤충 도감 ${Object.keys(BUGS).filter(k => bs.seen[k]).length}/${Object.keys(BUGS).length}</p><div id="fcBox"></div>`);
    $('#fcHear').onclick = () => g.speak(B_.en);
    const bye = () => { g.closeModal(); fBugFly(b.k); g.toast(`👋 ${nm}! 숲으로 돌아갔어요 · 내일 또 만나요`); };
    g.sayBox($('#fcBox'), { en: `Bye, ${B_.en}!`, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 그냥 놓아주기', skip: bye, pass: () => { const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); bye(); } });
  } });
}
// 🌸 나비 정원 (꽃 언덕 꼭대기 꽃 아치) — 곤충 병에서 키운 나비를 여기서 날려 보내요 → 🦋 나비 지킴이 배지
let gardenG = null, gBf = [];
const gSpot = () => { const x = F_HILL[0], z = F_HILL[1]; return [x + .5, hForest(x, z) + 1, z + .5]; };
function gardenInit() {
  const [x, y, z] = gSpot(); gardenG = new THREE.Group(); const wd = lam(0xF5F0E6), fl = [0xFF8FC0, 0xFFD21F, 0xB08CFF, 0xFF6B6B, 0xFFFFFF].map(lam), lf = lam(0x4CAF50);
  [-1.1, 1.1].forEach(dx => { const p = box(.16, 2.4, .16, wd); p.position.set(dx, 1.2, 0); gardenG.add(p); for (let i = 0; i < 6; i++) { const f = box(.16, .16, .16, i % 2 ? lf : fl[i % fl.length]); f.position.set(dx + (i % 2 ? .1 : -.1), .4 + i * .36, .1); gardenG.add(f); } });
  const top = box(2.5, .18, .2, wd); top.position.set(0, 2.45, 0); gardenG.add(top);
  for (let i = 0; i < 9; i++) { const f = box(.18, .18, .18, i % 3 === 1 ? lf : fl[i % fl.length]); f.position.set(-1.1 + i * .275, 2.6, .05); gardenG.add(f); }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, .8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 1.4, 0); gardenG.add(hit);
  gardenG.position.set(x, y, z + 2); gardenG.traverse(o => o.userData.fg = 1); scene.add(gardenG);
  gBf.forEach(b => scene.remove(b.o)); gBf = []; for (let i = 0; i < Math.min(16, fS().bg || 0); i++) addGardenBf();
}
function addGardenBf() { if (gBf.length >= 16) return; const o = makeBug('butterfly'); scene.add(o); gBf.push({ o, a: Math.random() * 6.28, r: 2 + Math.random() * 3.5, h: 1 + Math.random() * 2 }); }
function tickGarden(dt) {
  if (!gBf.length) return; const [x, y, z] = gSpot(), t = performance.now() / 1000;
  gBf.forEach(b => { b.a += dt * .7; b.o.position.set(x + Math.cos(b.a) * b.r, y + b.h + Math.sin(b.a * 2.1) * .4, z + Math.sin(b.a * .8) * b.r); b.o.rotation.y = -b.a; (b.o.userData.wings || []).forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 12 + b.r) * .9); });
}
function gardenAdd(fromJar) {
  const F = fS(); F.bg = (F.bg || 0) + 1; if (!fromJar) { const bs = bugSeen(); bs.rel = (bs.rel || 0) + 1; bs.seen.butterfly = (bs.seen.butterfly || 0) + 1; }
  g.save(); hud(); addGardenBf(); sfx('ding');
  setTimeout(() => g.toast(`🦋 나비 정원에 나비가 ${F.bg}마리 살아요!`), 700);
  if (!F.bd.butterfly) fBadge('butterfly');
}
function gardenView(fromToby) {
  const F = fS(), n = F.bg || 0, has = (S.inv.bfbox || 0) > 0, near = REGION === 'forest' && gardenG && gardenG.position.distanceTo(P_.pos) < 9;
  const L = n ? 'Wow! The butterflies love the garden!' : 'Raise a butterfly and let it go in the garden!'; if (fromToby) finnSpeak(L);
  const jarN = Object.values(S.jars || {}).filter(j => j && j.seen).length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🦋 나비 정원 · Butterfly Garden</div>${fromToby ? `${dlgLine(L)}<div class="row">${dlgBtn()}</div>` : ''}
    <p style="font:400 18px Jua;text-align:center">정원의 나비 <b>${n}</b>마리 ${'🦋'.repeat(Math.min(n, 10))}</p>
    <div style="border:3px solid #111;background:#FFF8E0;padding:8px;font:400 16px Jua;line-height:1.6">🐛 덤불 숲에서 애벌레 잡기 (애벌레 ${S.inv.caterpillar || 0})<br>🫙 곤충 병에 넣어 키우기 · 하루에 한 단계 (키우는 병 ${jarN})<br>🦋 나비가 되면 <b>🌸 나비 정원으로</b> 버튼 → 나비 상자 ${S.inv.bfbox || 0}<br>🌸 꽃 언덕 꽃 아치에서 "Fly away, butterfly!"</div>
    ${has && !near ? '<p class="note">🌸 꽃 언덕 꼭대기의 꽃 아치를 누르면 날려 보낼 수 있어요</p>' : ''}${F.bd.butterfly ? '<p class="note">🏅 🦋 나비 지킴이 배지를 받았어요!</p>' : ''}
    <div class="nav"><button class="bk" id="gdP">◀ 이전</button>${has && near ? '<button class="bk y" id="gdFly">🗣 날려 보내기</button>' : ''}<button class="bk g" id="gdN">닫기 ▶</button></div>`); if (fromToby) dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#gdP').onclick = () => fromToby ? finnTalk(true) : g.closeModal(); $('#gdN').onclick = () => g.closeModal();
  if ($('#gdFly')) $('#gdFly').onclick = () => {
    g.openModal(`<div class="h2">🦋 날려 보내요</div><div style="text-align:center">${bugImg('butterfly', 80)}</div><div id="gdBox"></div>`);
    g.sayBox($('#gdBox'), { en: 'Fly away, butterfly!', ko: '', pron: '', id: 'bug' }, { free: true, nextLabel: '◀ 이전', skip: () => gardenView(fromToby), pass: () => {
      if (!((S.inv.bfbox || 0) > 0)) return g.closeModal(); S.inv.bfbox--; const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.closeModal(); paintHot(); gardenAdd(false);
    } });
  };
}
// ⛺ ⑤ 밤 숲 · 호숫가 캠핑장 — 배지 3개면 열려요 (계곡·버섯 숲·동굴은 4·5·6개) · 모닥불 → 마시멜로 → 별 → 불 끄기 = 🌙 밤 숲 친구 배지
const F_LOCK_N = { camp: 3, valley: 4, mush: 5, cave: 6 }, fLockLbl = {};
const fLockOpen = k => { const F = S.forest; return !!(F && F.open && F.open[k]); };
const CAMP = [80, 24], CAMP_TOBY = [78.5, 26.6];
let tobyVal = false, tobyMu = false, tobyCv = false, campG = null, fireG = null, tobyCamp = false, campFx = 0, campLbl = null, n1Busy = false;
const campS = () => { const F = fS(); if (!F.cp || F.cp.d !== today()) F.cp = { d: today(), fire: 0, done: {} }; return F.cp; };
function campOpenCheck() {   // 배지 3개 → 토비가 먼저 "캠핑장이 열렸어!" → 지오 대답 → 울타리가 사라져요
  const F = fS(); if (fLockOpen('camp') || Object.keys(F.bd || {}).length < F_LOCK_N.camp || F.cpAsk === today()) return false; F.cpAsk = today(); g.save();
  const L = 'Great job, Jio! The camp is open now!'; finnSpeak(L);
  g.openModal(`<div class="h2">⛺ 호숫가 캠핑장</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="cpBox"></div>`); dlgBind();
  g.sayBox($('#cpBox'), { en: "Yay! Let's go camping!", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    F.open = F.open || {}; F.open.camp = today(); g.save(); g.closeModal();
    const Lk = F_LOCKS.find(x => x.k === 'camp'); Lk.cells.forEach(([x, z]) => { const h = hForest(x, z); if (get(x, h + 1, z) === B.fence && VS()[`${x},${h + 1},${z}`] == null) { setRaw(x, h + 1, z, 0); dirty(x, z); } }); fenceDirty = true;
    if (campG) campG.visible = true; if (campLbl) campLbl.visible = true;
    const ol = fLockLbl.camp; if (ol) { scene.remove(ol); const l = makeLabel('⛺ 호숫가 캠핑장 · 이쪽이에요!'); l.position.copy(ol.position); scene.add(l); fDeco.push(l); fLockLbl.camp = l; }
    giftReveal('⛺ 호숫가 캠핑장이 열렸어요!', [{ t: '🔒 울타리가 사라졌어요 · 큰 나무 광장 북동쪽 호숫가로 가요' }, { t: '🔥 모닥불 · 🍡 마시멜로 · ⭐ 별 보기 · ⛺ 텐트에서 자기' }, { t: '토비도 캠핑장에서 기다려요!' }], () => {});
  } });
  return true;
}
function campInit() {
  const h = hForest(CAMP[0], CAMP[1]) + 1; campG = new THREE.Group(); campG.position.set(CAMP[0] + .5, h, CAMP[1] + .5); scene.add(campG);
  const stone = lam(0x8A8A8A), wood = lam(0x7A4A22), dark = lam(0x4A2E14);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, st = box(.26, .2, .26, stone); st.position.set(Math.cos(a) * .62, .1, Math.sin(a) * .62); campG.add(st); }
  [0, 1.05, 2.1].forEach(a => { const lg = box(.9, .14, .14, dark); lg.position.set(0, .12, 0); lg.rotation.y = a; campG.add(lg); });
  fireG = new THREE.Group(); [[0xFF5A1F, .32, .7], [0xFFA41F, .22, .55], [0xFFE14D, .12, .4]].forEach(([c, r, hh], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 6), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 })); m.position.y = .2 + hh / 2; fireG.add(m); });
  const glow = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFB347, transparent: true, opacity: .18, depthWrite: false })); glow.position.y = .5; fireG.add(glow); fireG.visible = false; campG.add(fireG);
  [[0, 2.1, 0], [2.1, 0, Math.PI / 2], [-2.1, 0, Math.PI / 2]].forEach(([dx, dz, r]) => { const seat = box(1.6, .36, .36, wood); seat.position.set(dx, .18, dz); seat.rotation.y = r; campG.add(seat); });
  const tent = new THREE.Group(), cloth = new THREE.MeshBasicMaterial({ color: 0xF2A03D, side: THREE.DoubleSide }), cloth2 = new THREE.MeshBasicMaterial({ color: 0xD9822B, side: THREE.DoubleSide });
  [-1, 1].forEach(sd => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), sd < 0 ? cloth : cloth2); p.position.set(sd * .5, .7, 0); p.rotation.y = Math.PI / 2; p.rotation.x = sd * .62; tent.add(p); });
  const door = new THREE.Mesh(new THREE.CircleGeometry(.45, 3), lam(0x5A3A1A)); door.position.set(0, .45, 1.1); tent.add(door);
  const thit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 2.3), new THREE.MeshBasicMaterial({ visible: false })); thit.position.y = .75; tent.add(thit);
  tent.position.set(-4, 0, -3); tent.rotation.y = .5; campG.add(tent);
  const fhit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), new THREE.MeshBasicMaterial({ visible: false })); fhit.position.y = .5; campG.add(fhit);
  campG.traverse(o => o.userData.fg = 'camp');
  const l = makeLabel('⛺ 호숫가 캠핑장 · Camp'); l.position.set(CAMP[0] + .5, h + 3, CAMP[1] + .5); scene.add(l); fDeco.push(l); campLbl = l;
  fireG.visible = !!campS().fire; campG.visible = l.visible = fLockOpen('camp');
}
function tickCamp(dt) {
  const F = fS(); if (!campG || !finnG) return;
  if (fireG && fireG.visible) { const t = performance.now() / 1000; fireG.children.forEach((m, i) => { if (i < 3) m.scale.set(1 + Math.sin(t * 9 + i) * .12, 1 + Math.sin(t * 13 + i * 2) * .25, 1 + Math.cos(t * 9 + i) * .12); }); if ((campFx -= dt) <= 0) { campFx = .25; puff(new THREE.Vector3(CAMP[0] + .5 + (Math.random() - .5) * .4, campG.position.y + 1, CAMP[1] + .5), 'spark'); } }
  // 🌲 토비 자리: 지오가 캠핑장 근처(16칸)에 오면 캠핑장, 아니면 오두막 (둘은 멀리 떨어져 있어 바뀌는 게 안 보여요)
  const wantC = fLockOpen('cave') && P_.pos.x < 39 && P_.pos.z < 30, wantM = !wantC && fLockOpen('mush') && P_.pos.x > 38 && P_.pos.x < 71 && P_.pos.z < 31, want = !wantM && fLockOpen('camp') && Math.hypot(P_.pos.x - CAMP[0], P_.pos.z - CAMP[1]) < 16 && P_.pos.x >= 71, wantV = !want && !wantM && fLockOpen('valley') && Math.hypot(P_.pos.x - 88, P_.pos.z - 48) < 22;   // 💧 계곡 · 🍄 버섯 숲
  if (want !== tobyCamp || wantV !== tobyVal || wantM !== tobyMu || wantC !== tobyCv) { tobyCamp = want; tobyVal = wantV; tobyMu = wantM; tobyCv = wantC; if (wantC) finnG.position.set(CV_TOBY[0], hForest(Math.floor(CV_TOBY[0]), Math.floor(CV_TOBY[1])) + 1, CV_TOBY[1]); else if (wantM) finnG.position.set(MU_TOBY[0], hForest(Math.floor(MU_TOBY[0]), Math.floor(MU_TOBY[1])) + 1, MU_TOBY[1]); else if (want) finnG.position.set(CAMP_TOBY[0], hForest(Math.floor(CAMP_TOBY[0]), Math.floor(CAMP_TOBY[1])) + 1, CAMP_TOBY[1]); else if (wantV) finnG.position.set(VAL_TOBY[0], hForest(80, 44) + 1, VAL_TOBY[1]); else finnG.position.set(40.5, hForest(40, 85) + 1, 85.6); }
  try { tickValley(dt); } catch (e) { console.warn(e); }
  try { tickMush(dt); } catch (e) { console.warn(e); }
  try { tickCave(dt); } catch (e) { console.warn(e); }
  // 🌙 숲의 첫 밤: "I'm scared." → 토비 "It's okay. Hold my hand!" → 🏮 랜턴
  if (F.met && !F.n1 && !n1Busy && !broom && isNight() && !g.paused && worldOpen() && !ghostOn() && !document.querySelector('#modal.on')) { n1Busy = true; setTimeout(firstNight, 1200); }
}
function firstNight() {
  if (g.paused || document.querySelector('#modal.on')) { n1Busy = false; return; }   // 다른 창이 열려 있으면 다음에
  const later = () => { g.closeModal(); setTimeout(() => n1Busy = false, 60000); };   // 나중에 → 1분 뒤 다시
  g.openModal(`<div class="h2">🌙 깜깜한 밤 숲</div><p style="font:400 18px Jua;text-align:center">숲이 깜깜해졌어요… 🦉 부엉 부엉</p><div id="n1Box"></div>`);
  g.sayBox($('#n1Box'), { en: "I'm scared.", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: later, pass: () => {
    const L = "It's okay. Hold my hand!"; finnSpeak(L);
    g.openModal(`<div class="h2">🌲 토비가 달려왔어요!</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="n1Box"></div>`); dlgBind();
    g.sayBox($('#n1Box'), { en: "I'm brave!", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: later, pass: () => {
      g.closeModal(); fS().n1 = today(); n1Busy = false; if (!(S.inv.lantern > 0)) g.give('lantern', 1); g.save(); paintHot();
      giftReveal('🏮 토비가 랜턴을 줬어요!', [{ t: '밤에 랜턴을 손에 들면 주변이 환해져요' }, { t: '✨ 밤에는 반딧불이와 🦉 부엉이가 나와요' }], () => {});
    } });
  } });
}
function campLine(L, en, then, back) {   // 토비가 먼저 → 지오 대답
  finnSpeak(L);
  g.openModal(`<div class="h2">⛺ 캠핑 · 토비</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="cpBox"></div>`); dlgBind();
  g.sayBox($('#cpBox'), { en, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: back || campMenu, pass: then });
}
const CAMP_STEPS = [['fire', '🔥 모닥불 피우기'], ['mm', '🍡 마시멜로 굽기'], ['star', '⭐ 별 보기'], ['out', '🧯 불 끄기']];
function campDone(k) {
  const C = campS(); if (!C.done[k]) { const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } C.done[k] = 1; g.save();
  if (CAMP_STEPS.every(([q]) => C.done[q]) && !fS().bd.night) fBadge('night');
}
function campReopen() { if (!document.querySelector('#modal.on')) campMenu(); }
function campMenu() {
  if (!fLockOpen('camp')) return;
  if (Math.hypot(P_.pos.x - CAMP[0], P_.pos.z - CAMP[1]) > 12) return say('⛺ 모닥불 가까이 가자!');
  const C = campS(), night = isNight() || phaseOf(env().t) === 'dusk';
  if (!night) return campLine("Let's camp tonight! Let's wait for the night.", "Okay! Let's wait!", () => {
    g.closeModal(); const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#1A1440;opacity:0;transition:opacity 1s;z-index:50;display:flex;align-items:center;justify-content:center;font:400 38px Jua;color:#fff'; f.textContent = '🌇 해가 져요… 🌙'; document.body.appendChild(f);
    requestAnimationFrame(() => f.style.opacity = '1'); setTimeout(() => { env().t = .81; lastPhase = 'night'; hud(); f.style.opacity = '0'; setTimeout(() => { f.remove(); campMenu(); }, 1100); }, 1600);
  }, () => g.closeModal());
  const L = 'What do you want to do?'; finnSpeak(L);
  const st = ([k, t]) => `${C.done[k] ? '✅' : '⬜'} ${t}`;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">⛺ 호숫가 캠핑장 · 🌙 밤</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <p class="note">${CAMP_STEPS.map(st).join(' · ')}${fS().bd.night ? ' · 🏅 🌙 밤 숲 친구' : ' → 다 하면 🌙 배지!'}</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${C.fire ? '' : '<button class="bk y" id="cpFire" style="min-width:260px">🔥 모닥불 피우기</button>'}${C.fire ? '<button class="bk y" id="cpMm" style="min-width:260px">🍡 마시멜로 굽기</button><button class="bk b" id="cpStar" style="min-width:260px">⭐ 별 보기</button><button class="bk" id="cpOut" style="min-width:260px">🧯 불 끄기</button>' : '<button class="bk b" id="cpStar" style="min-width:260px">⭐ 별 보기</button>'}<button class="bk g" id="cpTent" style="min-width:260px">⛺ 텐트에서 자기</button><button class="bk" id="cpToby" style="min-width:260px">🌲 토비 메뉴 (수첩·도감)</button></div>
    <div class="nav"><button class="bk" id="cpX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#cpX').onclick = () => g.closeModal(); $('#cpToby').onclick = () => finnTalk(true);
  if ($('#cpFire')) $('#cpFire').onclick = () => campLine("Let's make a campfire!", "Yes! Let's make a fire!", () => { C.fire = 1; fireG.visible = true; campDone('fire'); sfx('ding'); g.closeModal(); say('🔥 모닥불이 타올라요! 따뜻해요'); setTimeout(campReopen, 1800); });
  if ($('#cpMm')) $('#cpMm').onclick = () => campLine('Do you want a marshmallow?', 'Yes, please!', () => roastMm(0));
  $('#cpStar').onclick = () => starShow();
  if ($('#cpOut')) $('#cpOut').onclick = () => campLine('Put out the fire!', 'Okay! Put out the fire!', () => { C.fire = 0; fireG.visible = false; for (let i = 0; i < 14; i++) puff(new THREE.Vector3(CAMP[0] + .5 + (Math.random() - .5), campG.position.y + .6 + Math.random(), CAMP[1] + .5 + (Math.random() - .5)), 'smoke'); campDone('out'); g.closeModal(); say('💨 치익~ 불을 껐어요! 숲을 지켰어요'); setTimeout(campReopen, 1800); });
  $('#cpTent').onclick = () => {
    if (C.fire) { const L2 = 'Put out the fire first!'; finnSpeak(L2); g.openModal(`<div class="h2">⛺ 잠깐!</div>${dlgLine(L2)}<div class="row">${dlgBtn()}</div><p class="note">불을 켜 둔 채로 자면 위험해요 · 🧯 불 끄기 먼저!</p><div class="nav"><button class="bk" id="cpB">◀ 이전</button><span></span></div>`); dlgBind(); $('#cpB').onclick = campMenu; return; }
    g.openModal(`<div class="h2">⛺ 텐트에서 자요</div><div id="cpBox"></div>`);
    g.sayBox($('#cpBox'), { en: 'Good night, Toby!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: campMenu, pass: () => {
      const L3 = 'Good night, Jio! Sweet dreams!'; finnSpeak(L3); g.closeModal(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); did('sleep');
      const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#0A0F24;opacity:0;transition:opacity 1s;z-index:50;display:flex;align-items:center;justify-content:center;font:400 40px Jua;color:#fff'; f.textContent = '⛺ 💤 Zzz…'; document.body.appendChild(f);
      requestAnimationFrame(() => f.style.opacity = '1');
      setTimeout(() => { env().t = .055; newMorning(); lastPhase = 'dawn'; f.style.opacity = '0'; setTimeout(() => { f.remove(); campLine('Good morning! Did you sleep well?', 'Yes, I did!', () => { g.closeModal(); say('☀️ 숲에서 맞는 아침! 새소리가 들려요 🐦'); }, () => g.closeModal()); }, 1100); }, 2600);
    } });
  };
}
function roastMm(tries) {   // 🍡 마시멜로 굽기: 노릇노릇할 때 꺼내요 · 오래 두면 타요
  let v = 0, run = true;
  g.openModal(`<div class="h2">🍡 마시멜로 굽기</div><div style="text-align:center;font-size:64px" id="mmI">🍡</div>
    <div style="position:relative;height:30px;border:3px solid #111;margin:6px 10px;background:linear-gradient(90deg,#FFFFFF 0%,#FFFFFF 55%,#F5C26B 55%,#E09A3A 80%,#3A2A1A 80%)"><div id="mmN" style="position:absolute;top:-6px;width:6px;height:38px;background:#E5333D;left:0"></div></div>
    <p class="note" id="mmT">⬜ 하얀색 → 🟧 노릇노릇 → ⬛ 탐 · 노릇노릇할 때 꺼내요!</p>
    <div class="nav"><button class="bk" id="mmB">◀ 이전</button><button class="bk y" id="mmGo">🍡 꺼내기</button></div>`);
  const stop = () => { run = false; };
  $('#mmB').onclick = () => { stop(); campMenu(); };
  const burnt = () => { stop(); campLine("Oops! It's burnt!", "Let's try again!", () => roastMm(tries + 1), campMenu); };
  let last = performance.now(); const spd = Math.max(.15, .25 - tries * .03);   // 다시 할수록 천천히 익어요
  const step = () => { if (!run || !$('#mmN')) return; const now = performance.now(); v += Math.min(.1, (now - last) / 1000) * spd; last = now; $('#mmN').style.left = `calc(${Math.min(100, v * 100)}% - 3px)`; if (v >= 1) return burnt(); requestAnimationFrame(step); }; step();
  $('#mmGo').onclick = () => {
    if (v < .55) { $('#mmT').textContent = '🤍 아직 하얘요! 조금 더 구워요'; return; }
    stop(); if (v >= .8) return burnt();
    const L = "Wow! It's golden!"; finnSpeak(L); campDone('mm'); sfx('ding');
    g.openModal(`<div class="h2">🍡 노릇노릇!</div><div style="text-align:center;font-size:64px">🍡✨</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><p class="note">냠냠! 달콤해요 😋</p><div class="nav"><button class="bk" id="mmB2">◀ 이전</button><button class="bk g" id="mmN2">다음 ▶</button></div>`); dlgBind();
    $('#mmB2').onclick = campMenu; $('#mmN2').onclick = campMenu;
  };
}
function starShow() {   // ⭐ 별 보기: 토비 "Look at the stars!" → 지오 → 별똥별 → "Make a wish!"
  const cv = () => { const c = document.createElement('canvas'); c.width = 560; c.height = 220; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, '#05081C'); gr.addColorStop(1, '#1A2A5A'); x.fillStyle = gr; x.fillRect(0, 0, 560, 220);
    for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(255,255,${200 + Math.random() * 55},${.4 + Math.random() * .6})`; const r = Math.random() < .1 ? 2 : 1; x.fillRect(Math.random() * 560, Math.random() * 200, r, r); }
    x.fillStyle = '#FFF6C8'; x.beginPath(); x.arc(470, 50, 22, 0, 6.283); x.fill(); x.fillStyle = '#05081C'; x.beginPath(); x.arc(480, 44, 20, 0, 6.283); x.fill();
    x.fillStyle = '#0A1A10'; for (let i = 0; i < 14; i++) { const px = i * 42; x.beginPath(); x.moveTo(px, 220); x.lineTo(px + 21, 150 + Math.random() * 30); x.lineTo(px + 42, 220); x.fill(); } return c.toDataURL(); };
  const img = cv();
  const sky = extra => `<div style="position:relative;overflow:hidden;border:3px solid #111"><img src="${img}" style="width:100%;display:block">${extra || ''}</div>`;
  campLine('Look at the stars!', 'Wow! The stars are so pretty!', () => {
    const L = 'Look! A shooting star!'; finnSpeak(L);
    g.openModal(`<div class="h2">⭐ 별 보기</div>${sky('<div id="shoot" style="position:absolute;left:8%;top:10%;width:70px;height:3px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff);transform:rotate(18deg);transition:all 1.6s ease-out"></div>')}${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="stBox"></div>`); dlgBind();
    setTimeout(() => { const sh = $('#shoot'); if (sh) { sh.style.left = '70%'; sh.style.top = '55%'; sh.style.opacity = '0'; } }, 300);
    g.sayBox($('#stBox'), { en: 'Make a wish!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: campMenu, pass: () => { campDone('star'); g.closeModal(); say('🌠 소원을 빌었어요!'); setTimeout(campReopen, 1600); } });
  });
  setTimeout(() => { const h2 = document.querySelector('#box .h2'); if (h2 && h2.textContent.includes('캠핑')) h2.insertAdjacentHTML('afterend', sky()); }, 0);
}
// 🐶 ⑥ 떠돌이 강아지 — 덤불 숲의 겁먹은 하얀 강아지 (숲에선 꼬질꼬질) · 하루에 한 단계씩 친해지기 → 진짜 엄마에게 영어로 묻기 → 엄마 리모컨 허락 → 이름 짓기 → 초원 집 입양식(목욕·파란 목걸이)
const PUP_DEF = { t: 0, td: '', ask: '', ok: '', name: '', adopted: '', bath: 0 };
const pupS = () => { const p = S.pup || (S.pup = {}); for (const k in PUP_DEF) if (p[k] == null) p[k] = PUP_DEF[k]; if (!p.care || typeof p.care !== 'object') p.care = {}; return p; };   // 빠진 칸만 채워요 (같은 객체 유지)
const PUP_SPOT = [69, 93];
let pupBathT = 0, pupG = null, pupMats = null, pupCollar = null, pupBub = null, pupBubT = 0, pupMode = '', pupIdle = 0, pupWalk = null, pupBall = null, pupBubD = '';
const PUP_B = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), w: .22, h: .6, ground: false };
function makePup() {
  const root = new THREE.Group(), fur = lam(0xFFFFFF), fur2 = lam(0xF2F2F2), pink = lam(0xFFB3C1);
  pupMats = [fur, fur2];
  const face = faceTexture(P => { P('#FFFFFF', 0, 0, 16, 16); P('#111', 3, 6, 2, 3); P('#111', 11, 6, 2, 3); P('#fff', 3, 6, 1, 1); P('#fff', 11, 6, 1, 1); P('#111', 6, 10, 4, 2); P('#FFB3C1', 7, 13, 2, 2); });
  const faceM = new THREE.MeshLambertMaterial({ map: face }); pupMats.faceM = faceM;
  const body = box(.32, .28, .46, fur); body.position.y = .34;
  const fluff = [[0, .5, .1, .3], [-.12, .42, -.12, .2], [.12, .42, -.12, .2], [0, .48, -.18, .22]].map(([x, y, z, r]) => { const b = box(r, r * .8, r, fur2); b.position.set(x, y, z); return b; });
  const head = box(.34, .32, .3, [fur, fur, fur, fur, faceM, fur]); head.position.set(0, .6, .3);
  const ear = sx => { const e = box(.1, .16, .08, fur2); e.position.set(sx * .17, .62, .26); e.rotation.z = sx * .4; return e; };
  const tail = box(.12, .12, .2, fur2); tail.position.set(0, .5, -.28); tail.rotation.x = .9;
  const legs = [[-.1, .15], [.1, .15], [-.1, -.15], [.1, -.15]].map(([x, z]) => { const l = box(.09, .2, .09, fur); l.geometry.translate(0, -.1, 0); l.position.set(x, .2, z); return l; });
  pupCollar = box(.36, .06, .32, lam(0x2E7BFF)); pupCollar.position.set(0, .47, .26); pupCollar.visible = false;
  const tag = box(.06, .06, .02, lam(0xFFD21F)); tag.position.set(0, -.05, .17); pupCollar.add(tag);
  root.add(body, ...fluff, head, ear(-1), ear(1), tail, ...legs, pupCollar);
  root.userData = { legs, tail, head }; root.scale.setScalar(1.05); return root;
}
function pupLook() {   // 숲에선 꼬질꼬질 회갈색 → 목욕하면 새하얘요 · 파란 목걸이
  if (!pupG) return; const P = pupS(), clean = !!P.bath;
  pupMats[0].color.set(clean ? 0xFFFFFF : 0xB8AA98); pupMats[1].color.set(clean ? 0xF4F4F4 : 0xA89A88); pupMats.faceM.color.set(clean ? 0xFFFFFF : 0xC8BCAC);
  pupCollar.visible = !!P.adopted && clean;
}
function pupHome() {   // 숨어 있는 자리: 덤불 숲 (입양 전)
  const [x, z] = PUP_SPOT; return [x + .5, (REGION === 'forest' ? hForest(x, z) + 1 : groundY(x, z)) + .01, z + .5];   // 덤불 밑 바닥 (잎 위 말고)
}
function pupInit() {
  const P = pupS(); if (pupG) return;
  if (P.name) try { window.ENG.addNames(P.name.toLowerCase().split(/\s+/)); } catch (e) {}
  const here = P.name ? true : (REGION === 'forest' && S.forest && S.forest.met);
  if (!here) return;
  pupG = makePup(); scene.add(pupG); pupLook(); pupG.traverse(o => o.userData.pup = 1);
  if (P.name) { PUP_B.pos.set(P_.pos.x - 1.6, P_.pos.y + .2, P_.pos.z - 1.6); pupMode = 'follow'; }
  else { PUP_B.pos.set(...pupHome()); pupMode = 'wait'; }
  pupG.position.copy(PUP_B.pos);
}
function hitPup() { if (!pupG || !pupG.visible) return false; const h = ray.intersectObject(pupG, true)[0]; return !!(h && h.distance < 10); }
function pupSay(t, sec = 3) { if (!pupG) return; if (pupBub) pupG.remove(pupBub); pupBub = makeLabel(t); pupBub.position.set(0, 1.25, 0); pupBub.scale.multiplyScalar(.8); pupG.add(pupBub); pupBubT = sec; }
function tickPup(dt) {
  if (!pupG) { if (REGION === 'forest' && S.forest && S.forest.met && !pupS().name) pupInit(); return; }
  const P = pupS(), t = performance.now() / 1000;
  const riding = !!(broom || ZIP || CART); pupG.visible = !riding; if (riding) { PUP_B.pos.set(P_.pos.x - 1, P_.pos.y, P_.pos.z - 1); PUP_B.vel.set(0, 0, 0); return; }   // 🧹 빗자루·짚라인·수레 탈 땐 잠깐 숨어요
  if (pupBub && (pupBubT -= dt) <= 0) { pupG.remove(pupBub); pupBub = null; }
  if (S.forest && P.ok && !P.name && REGION === 'forest' && pupMode !== 'run' && pupMode !== 'named' && worldOpen() && !g.paused) pupMode = 'run';   // 엄마가 허락했어요 → 지오에게 달려와요
  const dx0 = P_.pos.x - PUP_B.pos.x, dz0 = P_.pos.z - PUP_B.pos.z, dp = Math.hypot(dx0, dz0);
  let tx = PUP_B.pos.x, tz = PUP_B.pos.z, spd = 0;
  if (pupMode === 'wait') {   // 덤불 뒤: 처음엔 겁먹어 물러나고, 친해질수록 꼬리를 흔들며 다가와요
    const [hx, , hz] = pupHome(); tx = hx; tz = hz; spd = 2;
    if (dp < 3 && P.t < 2) { tx = hx + (PUP_B.pos.x - P_.pos.x) * .3; tz = hz + (PUP_B.pos.z - P_.pos.z) * .3; if (Math.random() < dt * .5) pupSay('🐶 낑낑…', 1.6); }
    if (P.t >= 3 && dp < 8 && dp > 2) { tx = hx + dx0 * .4; tz = hz + dz0 * .4; }
  } else if (pupMode === 'run') {
    tx = P_.pos.x; tz = P_.pos.z; spd = 7;
    if (dp < 1.6 && !g.paused && worldOpen()) { pupMode = 'named'; pupNameScene(); }
    else if (dp > 40) { PUP_B.pos.set(P_.pos.x - 8, P_.pos.y + .3, P_.pos.z - 8); }
    if (dp < (PUP_B.bestD || 1e9) - .3) { PUP_B.bestD = dp; PUP_B.stuckT = 0; } else if ((PUP_B.stuckT = (PUP_B.stuckT || 0) + dt) > 3) { PUP_B.stuckT = 0; PUP_B.bestD = 1e9; PUP_B.pos.set(P_.pos.x + 1.5, P_.pos.y + .3, P_.pos.z); PUP_B.vel.set(0, 0, 0); try { unstickBody(PUP_B); } catch (e) {} }   // 막히면 지오 옆으로
  } else if (pupMode === 'follow' || pupMode === 'named') {
    const ry = girl.rotation.y, bx = P_.pos.x - Math.sin(ry) * 2 + Math.cos(ry) * .9, bz = P_.pos.z - Math.cos(ry) * 2 - Math.sin(ry) * .9;   // 뒤쪽 자리 (룽지는 옆)
    const still = Math.hypot(P_.vel.x, P_.vel.z) < .2; pupIdle = still ? pupIdle + dt : 0;
    if (ghostOn()) { tx = PUP_B.pos.x + Math.sin(t * 1.3) * .8; tz = PUP_B.pos.z + Math.cos(t * 1.1) * .8; spd = 1.5; }
    else if (pupBall) { tx = pupBall.x; tz = pupBall.z; spd = 7; if (Math.hypot(PUP_B.pos.x - tx, PUP_B.pos.z - tz) < .8) { if (pupBall.back) { scene.remove(pupBall.m); pupBall = null; pupSay('🐶 멍! 🎾', 2); sfx('ding'); } else { pupBall.back = 1; pupBall.x = P_.pos.x; pupBall.z = P_.pos.z; } } if (pupBall && pupBall.back) { pupBall.m.position.set(PUP_B.pos.x, PUP_B.pos.y + .55, PUP_B.pos.z); pupBall.x = P_.pos.x; pupBall.z = P_.pos.z; } }
    else if (pupIdle > 3 && Math.hypot(D_.pos.x - P_.pos.x, D_.pos.z - P_.pos.z) < 5) { const a = t * 1.6; tx = D_.pos.x + Math.cos(a) * 1.3; tz = D_.pos.z + Math.sin(a) * 1.3; spd = 3.5; }   // 룽지랑 빙글빙글 장난
    else { tx = bx; tz = bz; spd = Math.min(6.5, Math.hypot(bx - PUP_B.pos.x, bz - PUP_B.pos.z) * 3); }
    if (!ghostOn() && (dp > 14 || PUP_B.pos.y < P_.pos.y - 5)) { const fx = Math.floor(bx), fz = Math.floor(bz); PUP_B.pos.set(bx, (flying ? groundY(fx, fz) : P_.pos.y) + .2, bz); PUP_B.vel.set(0, 0, 0); try { unstickBody(PUP_B); } catch (e) {} }
    if ((PUP_B.usT = (PUP_B.usT || 0) - dt) <= 0) { PUP_B.usT = .5; try { unstickBody(PUP_B); } catch (e) {} }
    if (pupWalk) { pupWalk.d += Math.hypot(P_.vel.x, P_.vel.z) * dt; pupLeash(); if (pupWalk.d >= 40) pupWalkEnd(); }
  }
  const ddx = tx - PUP_B.pos.x, ddz = tz - PUP_B.pos.z, dd = Math.hypot(ddx, ddz);
  if (dd > .35 && spd > 0) { PUP_B.vel.x = ddx / dd * Math.min(spd, dd * 3); PUP_B.vel.z = ddz / dd * Math.min(spd, dd * 3); } else { PUP_B.vel.x = PUP_B.vel.z = 0; }
  if (g.paused) PUP_B.vel.x = PUP_B.vel.z = 0;
  moveBody(PUP_B, dt); if (PUP_B.hitWall && PUP_B.ground) PUP_B.vel.y = 8; if (PUP_B.pos.y < 0) PUP_B.pos.set(...(P.name ? [P_.pos.x - 1, P_.pos.y + .3, P_.pos.z - 1] : pupHome()));
  try { magicClamp(PUP_B); } catch (e) {}
  pupG.position.copy(PUP_B.pos); const mv = dd > .35 && spd > 0;
  if (mv) pupG.rotation.y = Math.atan2(ddx, ddz); else if (pupMode === 'wait' && P.t >= 1 && dp < 8 && !ghostOn()) pupG.rotation.y = Math.atan2(dx0, dz0);
  const sw = mv ? Math.sin(t * 16) * .7 : 0; pupG.userData.legs.forEach((l, i) => l.rotation.x = i % 2 ? sw : -sw);
  const happy = P.name || P.t >= 2; pupG.userData.tail.rotation.y = Math.sin(t * (happy ? 18 : 3)) * (happy ? .6 : .15);
  pupG.position.y += (pupMode === 'wait' && P.t < 1 && dp < 5) ? Math.sin(t * 40) * .01 : 0;   // 덜덜
  // 🛁 초원에 처음 오면 입양식
  if (MEADOW && P.name && !P.bath && worldOpen() && !g.paused && !document.querySelector('#modal.on') && performance.now() > pupBathT) { pupBathT = performance.now() + 30000; setTimeout(pupBath, 4000); }   // 다른 창에 덮이면 30초 뒤 다시
}
const PUP_STEPS = [
  { en: "It's okay. I'm your friend.", ic: '🤝', ko: '말 걸기', dog: '겁먹은 강아지야! 천천히 다가가서 다정하게 말해 줘' },
  { en: "Here's a treat for you!", ic: '🦴', ko: '간식 주기', dog: '내 간식을 나눠 줄게! 강아지한테 줘 봐 🦴' },
  { en: "Let's play with the ball!", ic: '🎾', ko: '공놀이', dog: '공을 굴려 줘! 강아지가 좋아할 거야 🎾' },
  { en: 'Rungji, this is my new friend!', ic: '🐕', ko: '룽지 소개', dog: '나도 인사할래! 나를 소개해 줘 🐾' }];
function pupTap() {
  const P = pupS();
  if (P.name) return pupCare();
  if (!S.forest || !S.forest.met) return;
  if (P.ok) return pupMode === 'named' ? pupNameScene() : undefined;   // 달려오는 중 · 이름 창이 덮였으면 다시
  if (P.t >= 4) return pupAsk();
  if (P.td === today()) { pupSay('🐶 멍… 💕', 2); return say('🐶 오늘은 조금 친해졌어요! 내일 또 만나요'); }
  const st = PUP_STEPS[P.t]; dogSay(st.dog);
  g.openModal(`<div class="h2">🐶 덤불 속 강아지 · ${st.ic} ${st.ko} (${P.t + 1}/4)</div><div style="text-align:center;font-size:58px">${['🐶💧', '🐶', '🐶🎾', '🐶🐕'][P.t]}</div>
    <p class="note">${['덤불 뒤에서 덜덜 떨고 있어요…', '조금 마음을 열었어요. 배가 고픈가 봐요', '꼬리를 살랑살랑! 같이 놀고 싶어 해요', '이제 지오가 좋아요! 룽지랑도 친구가 될까요?'][P.t]} · 하루에 한 걸음씩 친해져요</p><div id="ppBox"></div>`);
  g.sayBox($('#ppBox'), { en: st.en, ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    P.t++; P.td = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); g.closeModal(); sfx('ding');
    if (P.t === 3) { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xC6F03A })); m.position.set(PUP_B.pos.x + 1.5, PUP_B.pos.y + .14, PUP_B.pos.z); scene.add(m); setTimeout(() => scene.remove(m), 4000); }
    pupSay(['🐶 낑… 💕', '🐶 냠냠! 🦴', '🐶 멍멍! 🎾', '🐶🐕 킁킁 멍!'][P.t - 1], 3);
    setTimeout(() => dogSay(['강아지가 조금 덜 무서워해! 내일 또 오자', '간식을 맛있게 먹었어! 내일은 공놀이 해 볼까?', '신나게 놀았어! 내일은 나도 인사할래', '이제 다 친해졌어! 내일 강아지한테 와 봐 🐾'][P.t - 1]), 900);
  } });
}
function pupAsk() {   // 다 친해지면: 룽지 "엄마한테 영어로 물어봐!" → 지오 연습 → 진짜 엄마에게 묻기 (엄마 리모컨 🐶 입양 허락)
  const P = pupS(); dogSay('이제 다 친해졌어! 엄마한테 영어로 물어봐! 🙏');
  const wait = !!P.ask;
  g.openModal(`<div class="h2">🐶 강아지를 데려가고 싶어요</div><div style="text-align:center;font-size:56px">🐶💕</div>
    <p style="font:400 18px Jua;text-align:center">${wait ? '📱 진짜 엄마에게 영어로 물어봤나요?<br>엄마가 허락하면 강아지가 달려와요!' : '진짜 엄마에게 영어로 물어봐요!<br>먼저 여기서 연습해요 👇'}</p><div id="ppBox"></div>
    ${g.TEST ? '<div class="row"><button class="bk y" id="ppTest">🧪 체험판: 엄마 허락 누르기</button></div>' : ''}`);
  if ($('#ppTest')) $('#ppTest').onclick = () => { P.ok = today(); g.save(); g.closeModal(); };
  g.sayBox($('#ppBox'), { en: 'Mom, can I keep the puppy?', ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    if (!P.ask) { P.ask = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } g.save(); try { g.sync && g.sync.push(); } catch (e) {}
    g.openModal(`<div class="h2">📱 이제 진짜 엄마에게!</div><div style="text-align:center;font-size:56px">🙋‍♂️👩</div><p style="font:400 20px Jua;text-align:center">엄마에게 가서 영어로 물어봐요<br><b>"Mom, can I keep the puppy?"</b><br>엄마가 허락하면 강아지가 지오에게 달려와요 🐶</p>
      ${g.TEST ? '<div class="row"><button class="bk y" id="ppTest2">🧪 체험판: 엄마 허락 누르기</button></div>' : ''}<div class="nav"><span></span><button class="bk g" id="ppOk">알겠어요 ▶</button></div>`);
    $('#ppOk').onclick = () => g.closeModal(); if ($('#ppTest2')) $('#ppTest2').onclick = () => { P.ok = today(); g.save(); g.closeModal(); };
  } });
}
const PUP_NAMES = ['Snowy', 'Cotton', 'Cloud', 'Milky', 'Bubble'];
function pupNameScene() {   // 엄마 허락 → 강아지가 달려와요 → 지오가 이름 짓기
  const P = pupS(); sfx('ding'); pupSay('🐶 멍멍! 💕💕', 3);
  const step2 = () => {
    g.openModal(`<div class="h2">🐶 이름을 지어 줘요</div><div style="text-align:center;font-size:56px">🐶✨</div>
      <p class="note">영어 이름을 골라도 되고, 직접 써도 돼요 (8글자까지)</p>
      <div class="row" style="flex-wrap:wrap">${PUP_NAMES.map(n => `<button class="bk" data-pn="${n}">${n}</button>`).join('')}</div>
      <input id="ppName" maxlength="8" placeholder="이름 쓰기" style="width:100%;font:400 22px Jua;padding:8px;border:3px solid #111;margin:6px 0;text-align:center">
      <div class="nav"><span></span><button class="bk g" id="ppNameOk">이 이름으로! ▶</button></div>`);
    document.querySelectorAll('#box [data-pn]').forEach(b => b.onclick = () => { $('#ppName').value = b.dataset.pn; g.speak(b.dataset.pn); });
    $('#ppNameOk').onclick = () => {
      const nm = ($('#ppName').value || '').replace(/[<>&"'`]/g, '').trim().slice(0, 8); if (!nm) return g.toast('이름을 골라 줘요!');
      try { window.ENG.addNames([nm]); } catch (e) {}
      const line = `Your name is ${nm}!`;
      g.openModal(`<div class="h2">🐶 ${g.esc(nm)}</div><div style="text-align:center;font-size:56px">🐶💙</div><div id="ppBox"></div>`);
      g.sayBox($('#ppBox'), { en: line, ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '◀ 이전', skip: step2, pass: () => {
        P.name = nm; P.adopted = today(); pupMode = 'follow'; g.save(); g.closeModal(); pupLook(); pupSay(`🐶 ${nm}! 멍! 💕`, 3);
        giftReveal(`🐶 ${josa(nm, '이', '가')} 지오의 강아지가 됐어요!`, [{ t: '이제 어디든 지오를 따라다녀요 (기차도 같이 타요)' }, { t: '🏡 초원 집에 가면 목욕하고 입양식을 해요!' }], () => {});
      } });
    };
  };
  g.openModal(`<div class="h2">🐶 강아지가 달려왔어요!</div><div style="text-align:center;font-size:58px">🐶💨💕</div><p style="font:400 18px Jua;text-align:center">엄마가 허락했어요! 이제 지오의 강아지예요</p><div id="ppBox"></div>`);
  g.sayBox($('#ppBox'), { en: 'You can come home with me!', ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '이름 짓기 ▶', skip: step2, pass: step2 });
}
function pupBath() {   // 🛁 초원 집 입양식: 목욕 → 새하얀 털 · 파란 목걸이 → 목줄·강아지 침대 선물
  const P = pupS(); if (!P.name || P.bath) return; if (document.querySelector('#modal.on') || g.paused) { pupBathT = 0; return; }
  const nm = P.name; dogSay(`${josa(nm, '이', '')} 목욕시켜 주자! 그러면 새하얘질 거야 🛁`);
  g.openModal(`<div class="h2">🛁 입양식 · ${g.esc(nm)}</div><div style="text-align:center;font-size:58px">🐶🛁🫧</div><p class="note">숲에서 놀다 와서 털이 꼬질꼬질해요</p><div id="ppBox"></div>`);
  g.sayBox($('#ppBox'), { en: `Bath time, ${nm}!`, ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '◀ 나중에', skip: () => { g.closeModal(); pupBathT = performance.now() + 60000; }, pass: () => {
    P.bath = 1; if (!(S.inv.leash > 0)) g.give('leash', 1); g.give('dogbed', 1); g.save(); paintHot(); pupLook(); for (let i = 0; i < 16; i++) puff(new THREE.Vector3(PUP_B.pos.x + (Math.random() - .5), PUP_B.pos.y + .5 + Math.random() * .6, PUP_B.pos.z + (Math.random() - .5)), 'spark');
    g.openModal(`<div class="h2">✨ 새하얘졌어요!</div><div style="text-align:center;font-size:58px">🐶💙✨</div><p class="note">파란 목걸이도 걸어 줬어요 · 룽지는 빨간 목걸이, ${g.esc(josa(nm, '은', '는'))} 파란 목걸이</p><div id="ppBox"></div>`);
    g.sayBox($('#ppBox'), { en: `Welcome home, ${nm}!`, ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '다음 ▶', skip: done, pass: done });
  } });
  function done() { g.closeModal(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); paintHot(); giftReveal('🎁 입양 선물!', [{ t: '🦮 목줄 · 🛏 강아지 침대' }, { t: `${josa(nm, '을', '를')} 누르면 🍖 밥 주기 · 🦮 산책 · 🎾 공놀이를 해요` }, { t: '돌봄을 안 해도 아프거나 떠나지 않아요 💙' }], () => {}); }
}
function pupCare() {   // 🐶 하루 돌봄: 밥 · 산책 · 공놀이 (안 해도 아프거나 떠나지 않아요 · 오랜만이면 "I missed you!")
  const P = pupS(), nm = P.name, C = P.care.d === today() ? P.care : (P.care = { d: today(), fed: 0, walk: 0, prev: P.care.d || '' }); g.save();
  if (!C.miss) { C.miss = 1; if (C.prev && C.prev < addDaysK(today(), -1)) { pupSay('🐶 I missed you! 💕', 3); g.speak('I missed you!'); } }
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🐶 ${g.esc(nm)}</div><div style="text-align:center;font-size:52px">${P.bath ? '🐶💙' : '🐶'}</div>
    <p class="note">오늘 ${C.fed ? '✅' : '⬜'} 🍖 밥 · ${C.walk ? '✅' : '⬜'} 🦮 산책${P.bath ? '' : ' · 🏡 초원 집에 가면 목욕하고 입양식을 해요'}</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="pcFood" style="min-width:240px">🍖 밥 주기</button><button class="bk b" id="pcWalk" style="min-width:240px" ${S.inv.leash > 0 ? '' : 'disabled'}>🦮 산책${S.inv.leash > 0 ? '' : ' (입양식 뒤 목줄)'}</button><button class="bk g" id="pcBall" style="min-width:240px">🎾 공놀이</button></div>
    <div class="nav"><button class="bk" id="pcX">◀ 이전</button><span></span></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#pcX').onclick = () => g.closeModal();
  const talk = (en, then) => { g.openModal(`<div class="h2">🐶 ${g.esc(nm)}</div><div id="ppBox"></div>`); g.sayBox($('#ppBox'), { en, ko: '', pron: '', id: 'pup' }, { free: true, nextLabel: '◀ 이전', skip: pupCare, pass: () => { g.closeModal(); then(); } }); };
  $('#pcFood').onclick = () => talk(`Here's your food, ${nm}!`, () => { if (!C.fed) { C.fed = 1; const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } g.save(); pupSay('🐶 냠냠냠! 🍖', 2.5); sfx('ding'); });
  $('#pcWalk').onclick = () => talk("Let's go for a walk!", () => { pupWalk = { d: 0, line: null }; pupSay('🐶 멍! 산책이다! 🦮', 2.5); say('🦮 목줄을 했어요! 함께 걸어요 (40걸음)'); });
  $('#pcBall').onclick = () => talk('Fetch!', () => { const ry = girl.rotation.y, bx = P_.pos.x + Math.sin(ry) * 6, bz = P_.pos.z + Math.cos(ry) * 6, m = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xC6F03A })); m.position.set(bx, groundY(Math.floor(bx), Math.floor(bz)) + .14, bz); scene.add(m); if (pupBall) scene.remove(pupBall.m); pupBall = { m, x: bx, z: bz, back: 0 }; setTimeout(() => { if (pupBall && pupBall.m === m) { scene.remove(m); pupBall = null; } }, 15000); });
}
const addDaysK = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
function pupLeash() { if (!pupWalk) return; if (!pupWalk.line) { pupWalk.line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xE5333D })); pupWalk.line.frustumCulled = false; scene.add(pupWalk.line); } const pa = pupWalk.line.geometry.attributes.position; pa.setXYZ(0, P_.pos.x, P_.pos.y + .9, P_.pos.z); pa.setXYZ(1, PUP_B.pos.x, PUP_B.pos.y + .47, PUP_B.pos.z); pa.needsUpdate = true; }
function pupWalkEnd() { const P = pupS(); if (pupWalk.line) { scene.remove(pupWalk.line); pupWalk.line.geometry.dispose(); pupWalk.line.material.dispose(); } pupWalk = null; const C = P.care; if (C.d === today() && !C.walk) { C.walk = 1; const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } g.save(); pupSay('🐶 신나는 산책! 💙', 3); g.speak(`Good walk, ${P.name}!`); say(`🦮 산책 끝! Good walk, ${P.name}!`); }
// 🚂 ⑦ 친구가 기차 타고 숲에 놀러 와요 (바다섬 배 방문처럼 하루 한 명, 돌아가며) · 역에서 내려 지오에게 와서 먼저 인사 · 지오가 한 일에 맞춰 반응해요
const FV = { a: null, id: '', mode: '', T: 0, bub: null, sayT: 0, wait: 45, did: {}, hunt: 0 };
const FA_THE = k => ({ owl: 'the owl' }[k] || 'the ' + k);
const fvDlg = () => Object.assign(DLG, {
  'Hi, Jio! I came by train! Can I play in the forest?': [['Hi, Jio!', '안녕, 지오!'], ['I came', '나 왔어'], ['by train!', '기차 타고!'], ['Can I play', '놀아도 돼?'], ['in the forest?', '숲에서?']],
  'Wow! Your tree house is so cool!': [['Wow!', '와!'], ['Your tree house', '네 트리하우스'], ['is so cool!', '정말 멋지다!']],
  'Wow! So many butterflies!': [['Wow!', '와!'], ['So many', '정말 많다'], ['butterflies!', '나비들이!']],
  "Let's find the animals together!": [["Let's find", '찾자'], ['the animals', '동물들을'], ['together!', '같이!']],
  "Wow! You're so fast!": [['Wow!', '와!'], ["You're", '너'], ['so fast!', '정말 빠르다!']], 'Wow! You are a real ranger!': [['Wow!', '와!'], ['You are', '너는'], ['a real ranger!', '진짜 숲지기야!']] });
const fvSpeak = t => FV.id && g.speak(t, false, SV_INFO[FV.id].pre);
const fvName = () => FV.id ? SV_INFO[FV.id].name : '';
function fvSay(t, sec) { t = ghostFix(t, ' 👀'); if (!FV.a) return; if (FV.bub) FV.a.m.remove(FV.bub); FV.bub = makeLabel(t); FV.bub.position.set(0, 3, 0); FV.a.m.add(FV.bub); FV.sayT = sec || 4; }
function fvWho() { const L = ['jen', ...['leo', 'sop'].filter(id => g.TEST || (nbS(id) && nbS(id).d))], n = Math.floor(Date.parse(today() + 'T00:00') / 864e5); return L[(n + 1) % L.length]; }   // 바다섬과 하루 엇갈려요
const fvBusy = () => !!(ZIP || broom || g.paused || document.querySelector('#modal.on'));
const fvNear = (r = 14) => FV.a && FV.mode === 'follow' && !ghostOn() && Math.hypot(P_.pos.x - FV.a.b.pos.x, P_.pos.z - FV.a.b.pos.z) < r;
function fvReact(L, ic, delay = 1800) { if (!fvNear()) return; setTimeout(() => { if (!fvNear()) return; fvSay(L + ' ' + (ic || '')); fvSpeak(L); hearts(FV.a, 3); }, delay); }   // 지오가 한 일 바로 뒤에 친구가 칭찬해요
function fvArrive() {
  const F = fS(); F.vis = { d: today(), id: fvWho() }; g.save(); FV.id = F.vis.id; FV.did = {}; FV.hunt = 0;
  const m = SV_INFO[FV.id].mk(); scene.add(m); m.traverse(o => o.userData.fv = 1);
  const [x, y, z] = STATION_SPAWN; FV.a = { v: { id: 'fv', name: fvName() }, m, b: { pos: new THREE.Vector3(x + 1, y, z), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false }, tgt: null, tt: 0, homeOK: true };
  m.position.copy(FV.a.b.pos); FV.mode = 'coming'; FV.T = 0; fvSay('👋', 3); sfx('pop');
  dogSay(`🚂 칙칙폭폭! ${{ jen: '제니', leo: '레오', sop: '소피' }[FV.id]}가 기차 타고 숲에 놀러 왔어!`);
}
function fvSpawn() {   // 숲에선 나무 위 말고 땅 위로 (발밑이 나뭇잎·통나무면 다시 골라요)
  for (let i = 0; i < 10; i++) { const v = navSpawnNear(12); if (!v) continue; const x = Math.floor(v.x), z = Math.floor(v.z), y = hForest(x, z) + 1; if (!get(x, y, z) && !get(x, y + 1, z) && !isWater(get(x, y - 1, z))) { v.y = y + .01; return v; } }
  return null;
}
function fvLeave(line) { if (!FV.a || FV.mode === 'going') return; FV.mode = 'going'; FV.a.nav = null; if (line) { fvSay(line + ' 👋'); fvSpeak(line); } }
function fvGone() { if (FV.a) scene.remove(FV.a.m); FV.a = null; FV.mode = 'done'; }
function tickForestVisit(dt) {
  const F = fS();
  if (!FV.mode) {   // 오늘 아직이면: 숲에 온 지 45초 뒤 (낮 · 토비를 만난 뒤 · 다른 창 없을 때)
    if ((F.vis && F.vis.d === today()) || isNight() || !F.met || fvBusy()) return;
    if (svGroupDay()) { F.vis = { d: today(), id: '' }; g.save(); return; }   // 주말엔 친구들이 다 바다섬에 가요
    if ((FV.wait -= dt) <= 0) { if (Math.hypot(P_.pos.x - STATION_SPAWN[0], P_.pos.z - STATION_SPAWN[2]) < 18) { FV.wait = 8; return; } fvArrive(); } return;   // 역에 지오가 있으면 조금 뒤에 (기차 없이 뿅 나타나지 않게)
  }
  if (FV.mode === 'done' || !FV.a) return;
  const a = FV.a, p = a.b.pos, dp = Math.hypot(P_.pos.x - p.x, P_.pos.z - p.z);
  if (FV.sayT > 0 && (FV.sayT -= dt) <= 0 && FV.bub) { a.m.remove(FV.bub); FV.bub = null; }
  const walk = (tx, tz, sp) => { const r = navTo(a, tx, tz, sp, dt); a.m.position.copy(p); return r; };
  if (FV.mode === 'coming') {
    FV.T += dt; if (FV.T > 50 && dp > 20 && navHidden(p)) { const v = fvSpawn(); if (v) { p.copy(v); a.nav = null; } }
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.5; }
    else if (walk(P_.pos.x, P_.pos.z, 3.4) < 2.6 || dp < 2.6) { a.b.vel.set(0, 0, 0); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z);
      if (isNight()) return fvLeave('I have to go home now. Bye, Jio!');
      if (!fvBusy()) { FV.mode = 'follow'; FV.T = 0; fvGreet(); } }
    return;
  }
  if (FV.mode === 'follow') {   // 같이 다녀요 · 8분 뒤나 밤이면 기차역으로
    if (!fvBusy()) { FV.T += dt; if (isNight() || FV.T > 480) return fvLeave('I have to go home now. Bye, Jio!'); }
    if (ZIP) { a.b.vel.x = a.b.vel.z = 0; a.m.position.copy(p); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); return; }   // 짚라인 타는 동안은 아래에서 구경
    if (dp > 28 && !ghostOn() && navHidden(p)) { const v = fvSpawn(); if (v) { p.copy(v); a.nav = null; } }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tx = P_.pos.x - fz * 1.6 - fx * .8, tz = P_.pos.z + fx * 1.6 - fz * .8;
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.4; }
    else if (Math.hypot(tx - p.x, tz - p.z) > 1.2 && !inWater()) walk(tx, tz, 3.6); else { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); }
    return;
  }
  if (FV.mode === 'going') { if ((dp > 24 && navHidden(p)) || walk(STATION_SPAWN[0], STATION_SPAWN[2], 3.4) < 1.2) fvGone(); }
}
function fvGreet() {
  const L = 'Hi, Jio! I came by train! Can I play in the forest?', nm = fvName(); fvSay(L + ' 🚂'); fvSpeak(L);
  g.openModal(`<div class="h2">🚂 ${nm}</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="fvBox"></div>`); dlgBind();
  g.sayBox($('#fvBox'), { en: 'Sure! Welcome to the forest!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { g.closeModal(); if (!FV.a) return; hearts(FV.a, 4); say(`🌲 ${josa(nm, '이랑', '랑')} 숲에서 같이 놀아요! (친구를 누르면 할 것을 골라요)`); } });
}
function fvTalk() {
  if (ghostOn()) return ghostWho(t => say(t), (SV_INFO[FV.id] || {}).pre);
  if (!FV.a) return g.closeModal(); const nm = fvName(), F = fS(), P = pupS(), L = 'What do you want to do?';
  if (FV.mode === 'coming') { FV.mode = 'follow'; FV.T = 0; return fvGreet(); }
  if (FV.mode === 'going') { g.closeModal(); return say(`👋 ${josa(nm, '이가', '가')} 기차 타러 가요`); }
  if (FV.mode !== 'follow') return g.closeModal();
  const inTH = P_.pos.x >= TH_BOX[0] - 3 && P_.pos.x <= TH_BOX[1] + 3 && P_.pos.z >= TH_BOX[2] - 3 && P_.pos.z <= TH_BOX[3] + 3;
  const atGd = gardenG && gardenG.position.distanceTo(P_.pos) < 12;
  fvSpeak(L);
  const it = [['th', '🏡 내 트리하우스 보여 주기', inTH && F.th && F.th.all && !FV.did.th, '트리하우스 옆에서 골라요'],
    ['gd', '🦋 나비 정원 보여 주기', atGd && (F.bg || 0) > 0 && !FV.did.gd, '꽃 언덕 나비 정원에서 골라요'],
    ['pup', `🐶 ${g.esc(P.name || '')} 소개하기`, !!P.name && !FV.did.pup, ''],
    ['guide', '🎖 친구에게 숲 안내하기', !!F.ranger && !FV.did.guide, ''], ['hunt', '🔍 같이 숨은 동물 찾기', !FV.hunt && FA_DAY.some(k => faM[k] && !fDay().got.includes(k)), ''], ['bye', '👋 잘 가! 인사하기', 1, '']];
  const hint = it.filter(q => !q[2] && q[3] && !FV.did[q[0]] && (q[0] !== 'th' || (F.th && F.th.all)) && (q[0] !== 'gd' || (F.bg || 0) > 0)).map(q => q[1] + ' → ' + q[3]);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🚂 ${nm}</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div style="display:flex;flex-direction:column;gap:8px;align-items:center">${it.filter(q => q[2]).map(([k, t]) => `<button class="bk y" data-fv="${k}" style="min-width:280px">${t}</button>`).join('')}</div>${hint.length ? `<p class="note">${hint.join('<br>')}</p>` : ''}${FV.hunt ? '<p class="note">🔍 숨은 동물을 찾으면 친구가 칭찬해 줘요</p>' : ''}<div class="nav"><button class="bk" id="fvX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#fvX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-fv]').forEach(b => b.onclick = () => fvDo(b.dataset.fv));
}
function fvDo(k) {
  const nm = fvName(), pn = pupS().name;
  const R = { th: ['Welcome to my tree house!', 'Wow! Your tree house is so cool!'], gd: ['Look at my butterfly garden!', 'Wow! So many butterflies!'], pup: [`This is my puppy, ${pn}!`, `So cute! Hi, ${pn}!`], hunt: ["Let's find the animals together!", "Let's find the animals together!"], guide: ["Follow me! I'll show you the forest!", 'Wow! You are a real ranger!'], bye: ['Bye! Come again!', 'Bye, Jio! See you!'] }[k];
  g.openModal(`<div class="h2">🚂 ${nm}</div><div id="fvBox"></div>`);
  g.sayBox($('#fvBox'), { en: R[0], ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: fvTalk, pass: () => {
    if (!FV.a || FV.mode !== 'follow') return g.closeModal();
    if (k === 'bye') { g.closeModal(); fvLeave(R[1]); return; }
    if (k === 'hunt') FV.hunt = 1; else FV.did[k] = 1;
    const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus();
    if (k === 'pup') { pupSay('🐶 멍멍! 💕', 3); }
    if (k !== 'hunt') { fvSay(R[1], 4); fvSpeak(R[1]); hearts(FV.a, 3); }
    else { g.closeModal(); fvSay("Let's go! 🔍", 3); return say(`🔍 ${josa(nm, '이랑', '랑')} 같이 숨은 동물을 찾아요! 오늘의 동물 힌트는 토비 수첩에 있어요`); }
    g.openModal(`<div class="h2">🚂 ${nm}</div>${dlgLine(R[1])}<div class="row">${dlgBtn()}</div><div class="nav"><button class="bk" id="fvB">◀ 이전</button><button class="bk g" id="fvN">다음 ▶</button></div>`); dlgBind();
    $('#fvB').onclick = fvTalk; $('#fvN').onclick = () => g.closeModal();
  } });
}
// 💧 ⑨ 계곡·폭포 — 배지 4개면 열려요 · 🎣 송어·가재 낚시(잡고 놓아주기) · 🪨 물수제비(3번 이상) · 🪨 징검다리 건너기 · 💦 폭포 보기 = 🐟 계곡 탐험가 배지
const VAL_TOBY = [80.5, 44.5], VAL_FALL = [96, 48]; let valFallAway = false;
const valS = () => { const F = fS(); return F.val || (F.val = { fish: {}, skip: 0, st: '', fall: '' }); };
const VAL_STEPS = [['fish', '🎣 송어·가재 잡기'], ['skip', '🪨 물수제비 3번'], ['st', '🪨 징검다리 건너기'], ['fall', '💦 폭포 보기']];
const valDone = k => { const V = valS(); return k === 'fish' ? !!(V.fish.trout && V.fish.crayfish) : k === 'skip' ? V.skip >= 3 : !!V[k]; };
function valCheck() { if (VAL_STEPS.every(([k]) => valDone(k)) && !fS().bd.valley) fBadge('valley'); }
function valOpenCheck() {
  const F = fS(); if (!fLockOpen('camp') || fLockOpen('valley') || Object.keys(F.bd || {}).length < F_LOCK_N.valley || F.vAsk === today()) return false; F.vAsk = today(); g.save();
  const L = 'Great job, Jio! The valley is open now!'; finnSpeak(L);
  g.openModal(`<div class="h2">💧 계곡·폭포</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="vlBox"></div>`); dlgBind();
  g.sayBox($('#vlBox'), { en: "Yay! Let's go to the valley!", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    F.open = F.open || {}; F.open.valley = today(); g.save(); g.closeModal();
    F_LOCKS.find(x => x.k === 'valley').cells.forEach(([x, z]) => { const h = hForest(x, z); if (get(x, h + 1, z) === B.fence && VS()[`${x},${h + 1},${z}`] == null) { setRaw(x, h + 1, z, 0); dirty(x, z); } }); fenceDirty = true;
    const ol = fLockLbl.valley; if (ol) { scene.remove(ol); const l = makeLabel('💧 계곡·폭포 · 이쪽이에요!'); l.position.copy(ol.position); scene.add(l); fDeco.push(l); fLockLbl.valley = l; }
    giftReveal('💧 계곡·폭포가 열렸어요!', [{ t: '🔒 울타리가 사라졌어요 · 큰 나무 광장 동쪽 길 끝이에요' }, { t: '🎣 송어·가재 낚시 · 🪨 물수제비 · 🪨 징검다리 · 💦 폭포' }, { t: '토비도 계곡 입구에서 기다려요!' }], () => {});
  } });
  return true;
}
function valLine(L, en, then, back) { finnSpeak(L); g.openModal(`<div class="h2">💧 계곡 · 토비</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="vlBox"></div>`); dlgBind(); g.sayBox($('#vlBox'), { en, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: back || valMenu, pass: then }); }
function valMenu() {
  if (!fLockOpen('valley')) return; const V = valS(), L = 'What do you want to do?'; finnSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">💧 계곡·폭포</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <p class="note">${VAL_STEPS.map(([k, t]) => `${valDone(k) ? '✅' : '⬜'} ${t}`).join(' · ')}${fS().bd.valley ? ' · 🏅 🐟 계곡 탐험가' : ' → 다 하면 🐟 배지!'}</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="vlFish" style="min-width:260px">🎣 개울 낚시 (🐟 ${V.fish.trout || 0} · 🦞 ${V.fish.crayfish || 0})</button><button class="bk b" id="vlSkip" style="min-width:260px">🪨 물수제비${V.skip ? ` (최고 ${V.skip}번)` : ''}</button><button class="bk" id="vlTB" style="min-width:260px">🌲 토비 메뉴 (수첩·도감)</button></div>
    <p class="note">🪨 징검다리로 개울을 건너 💦 폭포까지 가 봐요</p><div class="nav"><button class="bk" id="vlX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#vlX').onclick = () => g.closeModal(); $('#vlTB').onclick = () => finnTalk(true);
  $('#vlFish').onclick = () => valLine("Let's go fishing!", "Yes! Let's go fishing!", () => valFish());
  $('#vlSkip').onclick = () => valLine("Let's skip stones!", "Okay! Let's skip stones!", () => valSkip());
}
function valFish() {   // 🎣 던지기 → 기다리기 → 🐟 입질! 당기기(1.6초 안에) → "I caught a trout!" → "Bye, trout!"
  let st = 'idle', tm = null; const V = valS();
  g.openModal(`<div class="h2">🎣 개울 낚시</div><div style="text-align:center;font-size:60px" id="vfI">🌊</div><p class="note" id="vfT">🎣 던지고 기다려요 · 입질이 오면 바로 당겨요!</p>
    <div class="nav"><button class="bk" id="vfB">◀ 이전</button><button class="bk y" id="vfGo">🎣 던지기</button></div>`);
  const stop = () => { clearTimeout(tm); st = 'x'; };
  $('#vfB').onclick = () => { stop(); valMenu(); };
  $('#vfGo').onclick = () => {
    if (st === 'idle' || st === 'miss') { st = 'wait'; $('#vfI').textContent = '🎣〰️🌊'; $('#vfT').textContent = '조용히 기다려요…'; $('#vfGo').textContent = '⏳ 기다리는 중'; tm = setTimeout(() => { if (st !== 'wait' || !$('#vfI')) return; st = 'bite'; sfx('pop'); $('#vfI').textContent = '🐟❗'; $('#vfT').textContent = '입질! 지금 당겨요!'; $('#vfGo').textContent = '🎣 당기기!'; tm = setTimeout(() => { if (st !== 'bite' || !$('#vfI')) return; st = 'miss'; $('#vfI').textContent = '💨🌊'; $('#vfT').textContent = '앗, 놓쳤어요! 다시 던져요'; $('#vfGo').textContent = '🎣 다시 던지기'; }, 1600); }, 1500 + Math.random() * 2500); return; }
    if (st === 'wait') { st = 'miss'; clearTimeout(tm); $('#vfI').textContent = '💨🌊'; $('#vfT').textContent = '너무 빨리 당겼어요! 입질을 기다려요'; $('#vfGo').textContent = '🎣 다시 던지기'; return; }
    if (st !== 'bite') return; stop();
    const sp = !V.fish.trout ? 'trout' : !V.fish.crayfish ? 'crayfish' : (Math.random() < .6 ? 'trout' : 'crayfish'), ic = sp === 'trout' ? '🐟' : '🦞', ko = sp === 'trout' ? '송어' : '가재';
    g.openModal(`<div class="h2">${ic} 잡았다! · ${ko}</div><div style="text-align:center;font-size:64px">${ic}✨</div><p class="note">${sp === 'trout' ? 'Trout · 송어 (트라웃)' : 'Crayfish · 가재 (크레이피시)'}</p><div id="vlBox"></div>`); g.speak(sp);
    g.sayBox($('#vlBox'), { en: `I caught a ${sp}!`, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: valMenu, pass: () => {
      V.fish[sp] = (V.fish[sp] || 0) + 1; const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); fvReact(`Wow! A ${sp}!`, ic, 1200);
      g.openModal(`<div class="h2">${ic} 놓아줘요</div><div style="text-align:center;font-size:56px">${ic}💦</div><p class="note">숲의 물고기도 보고 나면 개울로 돌려보내요</p><div id="vlBox"></div>`);
      g.sayBox($('#vlBox'), { en: `Bye, ${sp}!`, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 그냥 놓아주기', skip: () => { g.closeModal(); valCheck(); }, pass: () => { g.closeModal(); sfx('ding'); say(`${ic} 첨벙! 개울로 돌아갔어요`); valCheck(); } });
    } });
  };
}
const SKIPW = ['', 'One', 'Two', 'Three', 'Four', 'Five'];
function valSkip() {   // 🪨 물수제비: 움직이는 표시가 가운데 올 때 던지면 많이 튀어요 → "Three skips!"
  let v = 0, dir = 1, run = true, last = performance.now(); const V = valS();
  g.openModal(`<div class="h2">🪨 물수제비</div><div style="text-align:center;font-size:44px" id="vsI">🪨 🌊🌊🌊🌊🌊</div>
    <div style="position:relative;height:30px;border:3px solid #111;margin:6px 10px;background:linear-gradient(90deg,#BFE3F5 0%,#7CC8FF 35%,#2E8BFF 45%,#2E8BFF 55%,#7CC8FF 65%,#BFE3F5 100%)"><div id="vsN" style="position:absolute;top:-6px;width:6px;height:38px;background:#E5333D;left:0"></div></div>
    <p class="note">가운데(진한 파랑)에서 던지면 많이 튀어요!</p><div class="nav"><button class="bk" id="vsB">◀ 이전</button><button class="bk y" id="vsGo">🪨 던지기!</button></div>`);
  $('#vsB').onclick = () => { run = false; valMenu(); };
  const step = () => { if (!run || !$('#vsN')) return; const now = performance.now(); v += dir * Math.min(.1, (now - last) / 1000) * .9; last = now; if (v > 1) { v = 1; dir = -1; } if (v < 0) { v = 0; dir = 1; } $('#vsN').style.left = `calc(${v * 100}% - 3px)`; requestAnimationFrame(step); }; step();
  $('#vsGo').onclick = () => {
    if (!run) return; run = false; $('#vsGo').disabled = true; const dd = Math.abs(v - .5), n = dd < .05 ? 5 : dd < .12 ? 4 : dd < .22 ? 3 : dd < .35 ? 2 : 1, w = `${SKIPW[n]} skip${n > 1 ? 's' : ''}!`;
    let i = 0; const hop = () => { if (!$('#vsI')) return; i++; $('#vsI').textContent = '🪨 ' + Array.from({ length: 5 }, (_, j) => j < i ? '💦' : '🌊').join(''); if (i < n) setTimeout(hop, 300); }; sfx('pop'); hop();
    setTimeout(() => {
      g.openModal(`<div class="h2">🪨 ${n}번 튀었어요!</div><div style="text-align:center;font-size:44px">${'💦'.repeat(n)}</div><div id="vlBox"></div>`);
      g.sayBox($('#vlBox'), { en: w, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: valMenu, pass: () => {
        const first3 = V.skip < 3 && n >= 3; V.skip = Math.max(V.skip || 0, n); if (first3) { const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } g.save(); g.closeModal();
        say(n >= 3 ? `🪨 ${n}번! 멋져요!` : '🪨 3번 이상 튀겨 봐요! 다시 도전!'); valCheck(); if (n < 3) setTimeout(() => { if (!document.querySelector('#modal.on')) valSkip(); }, 1400);
      } });
    }, n * 300 + 500);
  };
}
function tickValley(dt) {   // 🪨 징검다리 건너면 · 💦 폭포 가까이 가면
  if (!fLockOpen('valley') || g.paused || document.querySelector('#modal.on')) return; const V = valS(), p = P_.pos;
  if (!V.st && p.x >= 86.5 && p.z > 41 && p.z < 47 && P_.ground && !inWater() && !broom) { V.st = today(); g.save(); if (!ghostOn()) finnSpeak('You did it!'); say('🪨 징검다리를 건넜어요! 토비: "You did it!"'); sfx('ding'); valCheck(); }
  const dF = Math.hypot(p.x - VAL_FALL[0], p.z - VAL_FALL[1]); if (dF > 8) valFallAway = false;
  if (!V.fall && dF < 6 && !broom && !valFallAway) {
    valFallAway = true; g.openModal(`<div class="h2">💦 폭포</div><div style="text-align:center;font-size:60px">🏞️💦</div><p class="note">쏴아아— 시원한 물소리가 들려요</p><div id="vlBox"></div>`);
    g.sayBox($('#vlBox'), { en: 'Wow! What a big waterfall!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { V.fall = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); g.closeModal(); fvReact('Wow! So cool!', '💦', 1200); valCheck(); } });
  }
  if (Math.random() < dt * 6 && Math.hypot(p.x - VAL_FALL[0], p.z - VAL_FALL[1]) < 30) puff(new THREE.Vector3(97.5 + Math.random(), BASE + 1.2, 47 + Math.random() * 3), 'spark');   // 물보라
}
// 🍄 ⑩ 버섯 숲 — 배지 5개면 열려요 · 버섯을 보면 "Toby, can I eat this?" 꼭 물어봐요 (토비가 안전한지 알려 줘요) · 🍲 버섯 수프 · 🍓 산딸기 잼 = 🍄 숲 요리사 배지
const MUSH_BIG = [[46, 10, 5, B.wool_r], [54, 7, 6, B.wool_o], [63, 11, 5, B.wool_r], [49, 21, 4, B.wool_v], [66, 22, 5, B.wool_o], [58, 17, 6, B.wool_r]];
const MUSH_BERRY = [[44, 16], [61, 5], [68, 15], [52, 25]];
const MU_TOBY = [56.5, 25.5];
const MU_KINDS = { button: { ic: '⚪', ko: '양송이', safe: 1, cap: 0xF4F1E8, st: 0xFFFFFF }, shiitake: { ic: '🟤', ko: '표고', safe: 1, cap: 0x8A5A2B, st: 0xF3E9D2 }, chanter: { ic: '🟡', ko: '꾀꼬리버섯', safe: 1, cap: 0xF2B233, st: 0xF6D27A },
  redcap: { ic: '🔴', ko: '빨간 점박이 버섯', safe: 0, cap: 0xE5333D, st: 0xFFFFFF, dots: 1 }, purple: { ic: '🟣', ko: '보라 버섯', safe: 0, cap: 0x8E44AD, st: 0xD9C2E8 } };
let muM = [];
const muS = () => { const F = fS(); if (!F.mu) F.mu = { learn: {}, warn: '', soup: 0, jam: 0 }; if (!F.mu.day || F.mu.day.d !== today()) F.mu.day = { d: today(), got: [], bb: [] }; return F.mu; };
function muInit() {   // 날마다 작은 버섯 10개 · 산딸기 덤불 4개
  muM.forEach(m => scene.remove(m)); muM = []; if (REGION !== 'forest') return; const U = muS(), rnd = mulberry(today().split('').reduce((a, c) => a * 29 + c.charCodeAt(0) | 0, 7)), ks = Object.keys(MU_KINDS);
  const spots = []; for (let i = 0; i < 400 && spots.length < 10; i++) { const x = 42 + Math.floor(rnd() * 28), z = 3 + Math.floor(rnd() * 25), h = hForest(x, z); if (get(x, h + 1, z) || get(x, h + 2, z) || get(x, h, z) !== B.grass || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !get(x + a, hForest(x + a, z + b) + 1, z + b) && !get(x + a, hForest(x + a, z + b) + 2, z + b)) || spots.some(p => Math.hypot(p[0] - x, p[1] - z) < 3)) continue; spots.push([x, z, h]); }
  spots.forEach(([x, z, h], i) => { const id = 'm' + i, k = ks[i % ks.length]; if (U.day.got.includes(id)) return; const K = MU_KINDS[k], m = new THREE.Group();
    const st = box(.12, .26, .12, lam(K.st)); st.position.y = .13; const cp = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 6, 0, 6.283, 0, 1.6), lam(K.cap)); cp.position.y = .26; m.add(st, cp);
    if (K.dots) [[.1, .05], [-.08, .1], [.02, -.12]].forEach(([a, b]) => { const d = box(.06, .03, .06, lam(0xFFFFFF)); d.position.set(a, .45, b); m.add(d); });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = .3; m.add(hit);
    m.position.set(x + .5, h + 1, z + .5); m.userData.k = k; m.traverse(o => o.userData.mu = id); scene.add(m); muM.push(m); });
  MUSH_BERRY.forEach(([x, z], i) => { const id = 'b' + i; if (U.day.bb.includes(id)) return; const h = hForest(x, z), m = new THREE.Group(), red = lam(0xE5333D);
    [[.3, .3], [.7, .5], [.5, .8], [1.3, .4], [.4, 1.4]].forEach(([a, b]) => { const r = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), red); r.position.set(a, 1.02, b); m.add(r); });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 2), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(1, .6, 1); m.add(hit);
    m.position.set(x, h + 1, z); m.traverse(o => o.userData.mu = id); scene.add(m); muM.push(m); });
}
function muOpenCheck() {
  const F = fS(); if (!fLockOpen('valley') || fLockOpen('mush') || Object.keys(F.bd || {}).length < F_LOCK_N.mush || F.mAsk === today()) return false; F.mAsk = today(); g.save();
  const L = 'Great job, Jio! The mushroom forest is open now!'; finnSpeak(L);
  g.openModal(`<div class="h2">🍄 버섯 숲</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="muBox"></div>`); dlgBind();
  g.sayBox($('#muBox'), { en: "Yay! Let's go to the mushroom forest!", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    F.open = F.open || {}; F.open.mush = today(); g.save(); g.closeModal();
    F_LOCKS.find(x => x.k === 'mush').cells.forEach(([x, z]) => { const h = hForest(x, z); if (get(x, h + 1, z) === B.fence && VS()[`${x},${h + 1},${z}`] == null) { setRaw(x, h + 1, z, 0); dirty(x, z); } }); fenceDirty = true;
    const ol = fLockLbl.mush; if (ol) { scene.remove(ol); const l = makeLabel('🍄 버섯 숲 · 이쪽이에요!'); l.position.copy(ol.position); scene.add(l); fDeco.push(l); fLockLbl.mush = l; }
    giftReveal('🍄 버섯 숲이 열렸어요!', [{ t: '🔒 울타리가 사라졌어요 · 큰 나무 광장 북쪽 길 끝이에요' }, { t: '⚠️ 버섯은 먹기 전에 꼭 토비에게 물어봐요!' }, { t: '🍲 버섯 수프 · 🍓 산딸기 잼 만들기' }], () => {});
  } });
  return true;
}
function muLine(L, en, then, back) { finnSpeak(L); g.openModal(`<div class="h2">🍄 버섯 숲 · 토비</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="muBox"></div>`); dlgBind(); g.sayBox($('#muBox'), { en, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: back || muMenu, pass: then }); }
function muTap(id) {
  if (!fLockOpen('mush')) return; const U = muS(), m = muM.find(o => o.userData.mu === id || (o.children[0] && o.children[0].userData.mu === id)); if (!m) return;
  if (m.position.distanceTo(P_.pos) > 5) return say('🍄 조금 더 가까이 가자!');
  if (ghostOn()) return say('👻 투명할 땐 토비가 지오를 못 봐요');
  if (id[0] === 'b') {   // 🍓 산딸기 따기
    U.day.bb.push(id); g.give('raspberry', 3); g.save(); scene.remove(m); muM = muM.filter(o => o !== m); paintHot(); sfx('ding'); g.speak('raspberry'); return say('🍓 산딸기 3개를 땄어요! (Raspberry)');
  }
  const k = m.userData.k, K = MU_KINDS[k];
  const ask = () => { g.openModal(`<div class="h2">🍄 이 버섯은…?</div><div style="text-align:center;font-size:56px">${K.ic}🍄</div><p class="note">먹기 전에 꼭 토비에게 물어봐요</p><div id="muBox"></div>`);
    g.sayBox($('#muBox'), { en: 'Toby, can I eat this?', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
      const first = !U.learn[k]; U.learn[k] = 1; U.day.got.push(id); g.save(); scene.remove(m); muM = muM.filter(o => o !== m);
      const d = g.day(); if (first) { d.wMis = (d.wMis || 0) + 1; checkBonus(); }
      if (K.safe) { const L = "Yes! It's safe. Put it in your basket."; finnSpeak(L); g.give('mushroom', 1); g.save(); paintHot();
        g.openModal(`<div class="h2">✅ 먹어도 되는 버섯 · ${K.ko}</div><div style="text-align:center;font-size:56px">${K.ic}🧺</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><p class="note">🧺 바구니에 넣었어요 · 버섯 ${S.inv.mushroom || 0}개${first ? ' · 📖 버섯 도감에 새로 적었어요' : ''}</p><div class="nav"><span></span><button class="bk g" id="muN">다음 ▶</button></div>`); dlgBind(); $('#muN').onclick = () => { g.closeModal(); muCheck(); }; }
      else { const L = "No! Don't eat it. It's poisonous!"; finnSpeak(L);
        g.openModal(`<div class="h2">⛔ 독버섯 · ${K.ko}</div><div style="text-align:center;font-size:56px">${K.ic}⚠️</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="muBox"></div>`); dlgBind();
        g.sayBox($('#muBox'), { en: "Okay! I won't eat it.", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '다음 ▶', skip: () => { g.closeModal(); muCheck(); }, pass: () => { g.closeModal(); say(`⚠️ ${josa(K.ko, '은', '는')} 독버섯! 먹으면 안 돼요`); muCheck(); } }); }
    } }); };
  if (!U.warn) return muLine("Don't eat it! Ask Toby first!", 'Okay!', () => { U.warn = today(); g.save(); ask(); }, () => g.closeModal());
  ask();
}
const MU_STEPS = [['learn', '📖 버섯 5가지 알기'], ['soup', '🍲 버섯 수프'], ['jam', '🍓 산딸기 잼']];
const muDone = k => { const U = muS(); return k === 'learn' ? Object.keys(MU_KINDS).every(q => U.learn[q]) : !!U[k]; };
function muCheck() { if (MU_STEPS.every(([k]) => muDone(k)) && !fS().bd.cook) fBadge('cook'); }
function muBook() {
  const U = muS();
  g.openModal(`<div class="h2">📖 버섯 도감</div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">${Object.entries(MU_KINDS).map(([k, K]) => `<div style="border:3px solid #111;padding:6px;background:${U.learn[k] ? (K.safe ? '#E8F8E0' : '#FFE2E2') : '#eee'};font:400 16px Jua;text-align:center">${U.learn[k] ? `<div style="font-size:30px">${K.ic}🍄</div>${K.ko}<br>${K.safe ? '✅ safe · 먹어도 돼요' : '⛔ poisonous · 독버섯'}` : '<div style="font-size:30px">❔</div>아직 몰라요'}</div>`).join('')}</div>
    <p class="note">모르는 버섯은 절대 먹지 않아요 · 꼭 어른에게 물어봐요</p><div class="nav"><button class="bk" id="mbP">◀ 이전</button><button class="bk g" id="mbN">닫기 ▶</button></div>`);
  $('#mbP').onclick = muMenu; $('#mbN').onclick = () => g.closeModal();
}
function muMenu() {
  if (!fLockOpen('mush')) return; const U = muS(), L = 'What do you want to do?'; finnSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🍄 버섯 숲</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <p class="note">${MU_STEPS.map(([k, t]) => `${muDone(k) ? '✅' : '⬜'} ${t}`).join(' · ')}${fS().bd.cook ? ' · 🏅 🍄 숲 요리사' : ' → 다 하면 🍄 배지!'}</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="muSoup" style="min-width:260px">🍲 버섯 수프 만들기 (버섯 ${S.inv.mushroom || 0}/3)</button><button class="bk y" id="muJam" style="min-width:260px">🍓 산딸기 잼 만들기 (산딸기 ${S.inv.raspberry || 0}/3)</button><button class="bk b" id="muBk" style="min-width:260px">📖 버섯 도감 (${Object.keys(U.learn).length}/5)</button><button class="bk" id="muTB" style="min-width:260px">🌲 토비 메뉴 (수첩·도감)</button></div>
    <p class="note">🍄 버섯을 누르면 토비에게 물어봐요 · 🍓 빨간 열매 덤불을 누르면 산딸기를 따요</p><div class="nav"><button class="bk" id="muX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#muX').onclick = () => g.closeModal(); $('#muTB').onclick = () => finnTalk(true); $('#muBk').onclick = muBook;
  $('#muSoup').onclick = () => (S.inv.mushroom || 0) < 3 ? say('🍄 먹어도 되는 버섯이 3개 있어야 해요') : muCook('soup');
  $('#muJam').onclick = () => (S.inv.raspberry || 0) < 3 ? say('🍓 산딸기가 3개 있어야 해요') : muCook('jam');
}
function muCook(k) {   // 🍲 토비 "Let's make…" → 지오 → 넣기 → 젓기 → 토비 "Taste it!" → 맛 표현
  const U = muS(), soup = k === 'soup', item = soup ? 'mushroom' : 'raspberry', ic = soup ? '🍲' : '🍓';
  const steps = [soup ? 'Put in the mushrooms.' : 'Put in the berries.', 'Stir, stir, stir!'];
  const run = i => {
    if (i < steps.length) { g.openModal(`<div class="h2">${ic} ${soup ? '버섯 수프' : '산딸기 잼'} 만들기 (${i + 1}/3)</div><div style="text-align:center;font-size:56px">${i ? (soup ? '🥄🍲' : '🥄🍯') : (soup ? '🍄➡️🍲' : '🍓➡️🍯')}</div><div id="muBox"></div>`);
      return g.sayBox($('#muBox'), { en: steps[i], ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 그만하기', skip: muMenu, pass: () => { if (!i && (S.inv[item] || 0) < 3) return muMenu(); sfx('pop'); run(i + 1); } }); }
    muLine('Taste it!', soup ? "Yum! It's delicious!" : "Yum! It's sweet!", () => {
      if ((S.inv[item] || 0) < 3) return muMenu(); S.inv[item] -= 3; const first = !U[k]; U[k] = (U[k] || 0) + 1; g.give(soup ? 'mush_soup' : 'berry_jam', 1);   // 재료는 다 만들었을 때 써요 if (first) { const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); } g.save(); paintHot(); g.closeModal(); sfx('ding');
      giftReveal(`${ic} ${soup ? '버섯 수프' : '산딸기 잼'} 완성!`, [{ t: '🎒 가방에 넣었어요 · 배고플 때 먹어요' }], () => muCheck());
    }, muMenu);
  };
  muLine(soup ? "Let's make mushroom soup!" : "Let's make berry jam!", soup ? "Yes! Let's make soup!" : "Yes! Let's make jam!", () => run(0));
}
function tickMush(dt) { if (!muM.length) return; const t = performance.now() / 1000; muM.forEach((m, i) => { if (m.userData.k) m.rotation.y = Math.sin(t * .5 + i) * .2; }); }
// 💎 ⑪ 반짝 동굴 — 배지 6개면 열려요 · 무섭지 않은 동굴: 🏮 랜턴 들고 들어가기 · 💎 보석 5색 찾기 · 🗣 메아리 "Hello!" · 🦇 잠자는 박쥐 "Shh!" = 🔦 동굴 탐험가 배지 → 7개면 🎖 Junior Ranger
const CV_TOBY = [18.5, 24.5], CV_C = [F_CAVE[0], F_CAVE[1] - 1];
const CV_GEMS = { red: [0xFF3B5C, -4, 1], blue: [0x3B8BFF, 3, -3], green: [0x2ECC71, -2, -4], purple: [0xB06BFF, 4, 2], yellow: [0xFFD21F, 0, 3] };
let cvM = [], cvEchoT = 0, cvLampSkip = 0;   // 나중에 → 동굴을 나갔다 오면 다시 물어요
const cvS = () => { const F = fS(); return F.cv || (F.cv = { lamp: '', gems: {}, echo: '', bat: '' }); };
const cvIn = () => { const p = P_.pos, c = CV_C; return p.y < BASE + 4.5 && ((Math.hypot((p.x - c[0] - .5) / 6, (p.z - c[1] - .5) / 5.5) < 1) || (p.x >= c[0] + 4 && p.x <= c[0] + 7 && p.z >= c[1] - 1 && p.z <= c[1] + 2)); };
function cvInit() {
  cvM.forEach(m => scene.remove(m)); cvM = []; const C = cvS(), [cx, cz] = CV_C, y0 = BASE + 2;
  Object.entries(CV_GEMS).forEach(([k, [col, dx, dz]]) => { if (C.gems[k]) return; const m = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: col });
    [[0, 0, .5], [.18, -.05, .32], [-.16, -.06, .3]].forEach(([a, b, h]) => { const c_ = new THREE.Mesh(new THREE.OctahedronGeometry(.18, 0), mt); c_.scale.set(1, h * 3.2, 1); c_.position.set(a, h * .5, b); m.add(c_); });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false })); glow.position.y = .3; m.add(glow);
    m.position.set(cx + .5 + dx, y0, cz + .5 + dz); m.traverse(o => o.userData.cv = 'gem:' + k); scene.add(m); cvM.push(m); });
  { const m = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: 0x9FE8FF }); [[0, 0, 1.4], [.3, .2, .9], [-.3, .1, 1]].forEach(([a, b, h]) => { const c_ = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), mt); c_.scale.set(1, h * 2.2, 1); c_.position.set(a, h * .7, b); m.add(c_); });
    const l = makeLabel('🗣 메아리 수정'); l.position.set(0, 2.6, 0); l.scale.multiplyScalar(.7); m.add(l); m.position.set(cx + .5, y0, cz - 2.5); m.traverse(o => o.userData.cv = 'echo'); scene.add(m); cvM.push(m); }
  { const m = new THREE.Group(), bk = lam(0x3A2E4A), pk = lam(0xFFB3C1); [-.6, 0, .6].forEach((a, i) => { const b = new THREE.Group(), bd = box(.22, .3, .18, bk), w1 = box(.12, .26, .05, bk), w2 = box(.12, .26, .05, bk); w1.position.set(-.16, 0, 0); w2.position.set(.16, 0, 0); const e = box(.05, .05, .05, pk); e.position.set(0, -.1, .1); b.add(bd, w1, w2, e); b.position.set(a, -.2, i * .2); m.add(b); });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1), new THREE.MeshBasicMaterial({ visible: false })); m.add(hit); m.position.set(cx + 3.5, BASE + 4.8, cz + 1.5); m.traverse(o => o.userData.cv = 'bat'); scene.add(m); cvM.push(m); }
  const sign = makeLabel('💎 반짝 동굴 · 🏮 랜턴을 들고 들어가요'); sign.position.set(cx + 14.5, BASE + 5, cz + .5); scene.add(sign); fDeco.push(sign);
}
function cvOpenCheck() {
  const F = fS(); if (!fLockOpen('mush') || fLockOpen('cave') || Object.keys(F.bd || {}).length < F_LOCK_N.cave || F.cAsk === today()) return false; F.cAsk = today(); g.save();
  const L = 'Great job, Jio! The cave is open now!'; finnSpeak(L);
  g.openModal(`<div class="h2">💎 반짝 동굴</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="cvBox"></div>`); dlgBind();
  g.sayBox($('#cvBox'), { en: "Yay! Let's go to the cave!", ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    F.open = F.open || {}; F.open.cave = today(); g.save(); g.closeModal();
    F_LOCKS.find(x => x.k === 'cave').cells.forEach(([x, z]) => { const h = hForest(x, z); if (get(x, h + 1, z) === B.fence && VS()[`${x},${h + 1},${z}`] == null) { setRaw(x, h + 1, z, 0); dirty(x, z); } }); fenceDirty = true;
    const ol = fLockLbl.cave; if (ol) { scene.remove(ol); const l = makeLabel('💎 반짝 동굴 · 이쪽이에요!'); l.position.copy(ol.position); scene.add(l); fDeco.push(l); fLockLbl.cave = l; }
    if (!(S.inv.lantern > 0)) g.give('lantern', 1); g.save(); paintHot();
    giftReveal('💎 반짝 동굴이 열렸어요!', [{ t: '🔒 울타리가 사라졌어요 · 꽃 언덕 북쪽 길 끝 · 굴 입구는 언덕 동쪽이에요' }, { t: '🏮 동굴 안은 깜깜해요 · 랜턴을 손에 들고 들어가요' }, { t: '💎 보석 · 🗣 메아리 · 🦇 박쥐가 기다려요' }], () => {});
  } });
  return true;
}
const CV_STEPS = [['lamp', '🏮 랜턴 들고 들어가기'], ['gems', '💎 보석 5색'], ['echo', '🗣 메아리'], ['bat', '🦇 박쥐']];
const cvDone = k => { const C = cvS(); return k === 'gems' ? Object.keys(CV_GEMS).every(q => C.gems[q]) : !!C[k]; };
function cvCheck() { if (CV_STEPS.every(([k]) => cvDone(k)) && !fS().bd.cave) fBadge('cave'); }
function cvMenu() {
  if (!fLockOpen('cave')) return; const C = cvS(), L = 'What do you want to do?'; finnSpeak(L); if (!(S.inv.lantern > 0)) { g.give('lantern', 1); g.save(); paintHot(); setTimeout(() => say('🏮 토비가 랜턴을 하나 더 줬어요'), 400); }
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">💎 반짝 동굴</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <p class="note">${CV_STEPS.map(([k, t]) => `${cvDone(k) ? '✅' : '⬜'} ${t}`).join(' · ')}${fS().bd.cave ? ' · 🏅 🔦 동굴 탐험가' : ' → 다 하면 🔦 배지!'}</p>
    <div style="text-align:center;font-size:30px">${Object.entries(CV_GEMS).map(([k]) => C.gems[k] ? { red: '🔴', blue: '🔵', green: '🟢', purple: '🟣', yellow: '🟡' }[k] : '⚪').join(' ')}</div>
    <p class="note">🏮 랜턴을 손에 들고 동굴에 들어가요 · 무섭지 않아요! 반짝반짝 보석이 많아요</p>
    <div class="nav"><button class="bk" id="cvX">◀ 이전</button><button class="bk" id="cvTB">🌲 토비 메뉴</button></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#cvX').onclick = () => g.closeModal(); $('#cvTB').onclick = () => finnTalk(true);
}
function cvSay(title, ic, en, then) { g.openModal(`<div class="h2">${title}</div><div style="text-align:center;font-size:56px">${ic}</div><div id="cvBox"></div>`); g.sayBox($('#cvBox'), { en, ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: then }); }
function cvTap(k) {
  if (!fLockOpen('cave')) return; const C = cvS(), m = cvM.find(o => o.userData.cv === k); if (!m) return;
  if (m.position.distanceTo(P_.pos) > 6) return say('💎 조금 더 가까이 가자!');
  if (k.startsWith('gem:')) { const c = k.slice(4); return cvSay(`💎 ${{ red: '빨간', blue: '파란', green: '초록', purple: '보라', yellow: '노란' }[c]} 보석!`, { red: '🔴💎', blue: '🔵💎', green: '🟢💎', purple: '🟣💎', yellow: '🟡💎' }[c], `I found a ${c} gem!`, () => {
    if (C.gems[c]) return g.closeModal(); C.gems[c] = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); g.closeModal(); scene.remove(m); cvM = cvM.filter(o => o !== m); sfx('ding');
    say(`💎 ${c} gem! 보석 ${Object.keys(C.gems).length}/5`); fvReact(`Wow! A ${c} gem!`, '💎', 1200); cvCheck(); }); }
  if (k === 'echo') return cvSay('🗣 메아리 수정', '🗣️〰️', 'Hello!', () => {
    g.closeModal(); try { const a = new Audio((window.AUDIO_BASE || 'audio/') + 'echo_hello.mp3'); a.play().catch(() => {}); } catch (e) {} say('🗣 Hello… hello… hello… 메아리가 대답했어요!');
    if (!C.echo) { C.echo = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); } setTimeout(cvCheck, 2600); });
  if (k === 'bat') return cvSay('🦇 쉿! 박쥐가 자고 있어요', '🦇💤', 'Shh! The bats are sleeping.', () => {
    g.closeModal(); say('🦇 쿨쿨… 조용히 지나가요'); if (!C.bat) { C.bat = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); } cvCheck(); });
}
function tickCave(dt) {
  if (!cvM.length && !fLockOpen('cave')) return; const t = performance.now() / 1000;
  cvM.forEach(m => { if (m.userData.cv && m.userData.cv.startsWith('gem:')) m.rotation.y = t * .8; if (m.userData.cv === 'bat') m.children.forEach((b, i) => { if (b.children) b.rotation.z = Math.sin(t * 1.2 + i) * .08; }); });
  if (!fLockOpen('cave') || g.paused || document.querySelector('#modal.on')) return; const C = cvS(), inC = cvIn();
  if (!inC) cvLampSkip = 0;
  if (inC && !C.lamp) { if (holding() === 'lantern' && !cvLampSkip) { cvLampSkip = 1; cvSay('🏮 깜깜한 동굴', '🏮✨', "It's dark, but I'm not scared!", () => { C.lamp = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); g.closeModal(); say('🏮 랜턴 덕분에 환해요! 반짝이는 보석을 찾아봐요'); cvCheck(); }); }
    else if (holding() !== 'lantern' && (cvEchoT -= dt) <= 0) { cvEchoT = 12; dogSay('깜깜해! 🏮 랜턴을 손에 들어 봐! (가방에서 골라요)'); } }
}
function rangerCheck() {   // 🎖 배지 7개 → Junior Ranger
  const F = fS(); if (F.ranger || Object.keys(F.bd || {}).length < 7 || (F.pend && F.pend.length) || F.rgAsk === today()) return false; F.rgAsk = today(); g.save();
  const L = 'Congratulations, Jio! You are a Junior Ranger!'; finnSpeak(L);
  g.openModal(`<div class="h2">🎖 Junior Ranger</div><div style="text-align:center;font-size:60px">🎖🌲</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="rgBox"></div>`); dlgBind();
  g.sayBox($('#rgBox'), { en: 'Thank you, Toby! I love the forest!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    F.ranger = today(); const d = g.day(); d.wMis = (d.wMis || 0) + 2; g.save(); checkBonus(); g.closeModal(); hud(); g.give('emerald', 10); paintHot();
    giftReveal('🎖 Junior Ranger가 됐어요!', [{ t: '🏅 배지 7개를 모두 모았어요!' }, { t: '💎 에메랄드 10개 선물' }, { t: '🚂 놀러 온 친구에게 숲을 안내할 수 있어요' }], () => {});
  } });
  return true;
}
// 🏡 ③ 트리하우스 · 짚라인 · 숲 재료 (나뭇가지·덩굴 줍기 → 밧줄) · Toby 견본 + 짓기 체크리스트
const F_JTREE = [70, 60], TH_BOX = [62, 79, 52, 69], ZIP_ANCHOR = [47, 68];
const TH_REQ = [['floor', '🪵 나무 바닥 12칸', 'a floor'], ['ladder', '🪜 밧줄 사다리 3칸', 'a rope ladder'], ['rail', '🚧 울타리 난간 4칸', 'a railing'], ['lamp', '🏮 랜턴 1개', 'a lantern'], ['zip', '🛝 짚라인 (2개 연결)', 'a zipline'], ['deco', '🚩 깃발이나 🐦 새집', 'a flag']];
let ZIP = null, ZIPS = [], zipGroup = null, pkM = [], thScanT = 3;
function zipLines() {   // 🛝 짚라인: 가장 가까운 짚라인끼리 줄로 이어져요 (8~40칸)
  if (!zipGroup) { zipGroup = new THREE.Group(); scene.add(zipGroup); }
  zipGroup.children.slice().forEach(c => { zipGroup.remove(c); c.geometry.dispose(); });
  const mat = lam(0x3A2A1A), done = new Set();
  ZIPS.forEach((a, i) => { const j = zipPairIdx(i); if (j < 0) return; const key = [Math.min(i, j), Math.max(i, j)].join(); if (done.has(key)) return; done.add(key);
    const b = ZIPS[j], A_ = new THREE.Vector3(a[0] + .5, a[1] + 2.6, a[2] + .5), B_ = new THREE.Vector3(b[0] + .5, b[1] + 2.6, b[2] + .5), L = A_.distanceTo(B_);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, L, 5), mat); m.position.copy(A_).add(B_).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B_.clone().sub(A_).normalize()); zipGroup.add(m); });
}
const zipToby = a => REGION === 'forest' && ((a[0] === ZIP_ANCHOR[0] && a[2] === ZIP_ANCHOR[1]) || (a[0] === F_TREE[0] + 2 && a[1] === BASE + 8 && a[2] === F_TREE[1] + 2));   // Toby의 짚라인 두 개는 서로만 이어요
function zipPairIdx(i) { const a = ZIPS[i], fa = zipToby(a); let best = -1, bd = 1e9; ZIPS.forEach((b, j) => { if (j === i || zipToby(b) !== fa) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d >= 8 && d <= 40 && d < bd) { bd = d; best = j; } }); return best; }
function zipStart(h) {
  if (ZIP || CART || FLY || broom) return;
  const i = ZIPS.findIndex(a => a[0] === h.x && a[1] === h.y && a[2] === h.z), j = i < 0 ? -1 : zipPairIdx(i);
  if (j < 0) return say('🛝 짚라인은 2개를 이어야 해요! 8~40칸 떨어진 곳에 하나 더 놓아요');
  const a = ZIPS[i], b = ZIPS[j], A_ = new THREE.Vector3(a[0] + .5, a[1] + 2.6 - 2.05, a[2] + .5), B_ = new THREE.Vector3(b[0] + .5, b[1] + 2.6 - 2.05, b[2] + .5);
  ZIP = { A: A_, B: B_, t: 0, T: Math.max(1.5, A_.distanceTo(B_) / 7), b }; sitting = true; g.speak('Wheee!'); say('🛝 짚라인 슝~!'); fvReact("Wow! You're so fast!", '🛝', 1200);
}
function tickZip(dt) {
  if (!ZIP) return; ZIP.t += dt; const k = Math.min(1, ZIP.t / ZIP.T), e = k * k * (3 - 2 * k);
  P_.pos.lerpVectors(ZIP.A, ZIP.B, e); P_.pos.y = Math.max(Math.min(ZIP.A.y, ZIP.B.y), P_.pos.y - Math.sin(k * Math.PI) * .4); P_.vel.set(0, 0, 0); sitting = true;
  girl.rotation.y = Math.atan2(ZIP.B.x - ZIP.A.x, ZIP.B.z - ZIP.A.z) + Math.PI;
  if (k >= 1) { const b = ZIP.b, d = new THREE.Vector3(ZIP.B.x - ZIP.A.x, 0, ZIP.B.z - ZIP.A.z).normalize(); ZIP = null; sitting = false;
    const cand = []; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) cand.push([dx, dz]); cand.sort((p, q) => (p[0] * d.x + p[1] * d.z) - (q[0] * d.x + q[1] * d.z));   // 출발한 쪽(뒤)부터
    let spot = null; for (const [dx, dz] of cand) { for (const dy of [0, 1, -1]) { const x = b[0] + dx, z = b[2] + dz, y = b[1] + dy, v = new THREE.Vector3(x + .5, y + .01, z + .5); if (solid(get(x, y - 1, z)) && !collides(v, .28, 1.8)) { spot = v; break; } } if (spot) break; }
    P_.pos.copy(spot || new THREE.Vector3(b[0] + .5, b[1] + 1.6, b[2] + .5)); g.speak('That was fun!'); }
}
const isLad = id => id === B.ladder || id === B.ropeladder;
const onPole = () => { const x = Math.floor(P_.pos.x), z = Math.floor(P_.pos.z); return get(x, Math.floor(P_.pos.y + .5), z) === B.firepole || get(x, Math.floor(P_.pos.y + 1.2), z) === B.firepole; };
// 🪵 땅에 떨어진 나뭇가지 · 🌿 나무에 늘어진 덩굴 (날마다 새로 · 주우면 그날은 끝)
function fpkPlace() {
  pkM.forEach(m => scene.remove(m)); pkM = []; const F = fS(); if (!F.pk || F.pk.d !== today()) F.pk = { d: today(), got: [] };
  const rnd = mulberry(today().split('').reduce((a, c) => a * 37 + c.charCodeAt(0) | 0, 3)), sp = faSpots || faFindSpots(), br = lam(0x7A4A22), vn = lam(0x3F8F2E), lf = lam(0x5DBB48);
  const pts = [...(sp.flowers || []).slice(0, 12), ...(sp.rockSide || []), ...(sp.tree || [])].filter(p => !faUsed.has(p.map(Math.floor).join(',')));   // 동물 자리는 피해요
  for (let i = 0; i < 14 && pts.length; i++) { const id = 'p' + i, vine = i % 7 >= 5, p = pts.splice(Math.floor(rnd() * pts.length), 1)[0]; if (F.pk.got.includes(id)) continue;
    const m = new THREE.Group(); if (vine) { for (let j = 0; j < 4; j++) { const s_ = box(.06, .3, .06, vn); s_.position.set(Math.sin(j) * .05, 1.6 - j * .28, 0); m.add(s_); const l = box(.14, .06, .12, lf); l.position.set(.06, 1.55 - j * .28, 0); m.add(l); } }
    else { const a = box(.7, .08, .08, br); a.position.y = .05; a.rotation.y = rnd() * 3; const b_ = box(.3, .06, .06, br); b_.position.set(.15, .06, .1); b_.rotation.y = 1; m.add(a, b_); }
    m.position.set(p[0] + (rnd() - .5) * .4, p[1], p[2] + (rnd() - .5) * .4); m.traverse(o => o.userData.pk = id); m.userData.vine = vine; scene.add(m); pkM.push(m); }
}
function pkTap(id) {
  const m = pkM.find(q => q.userData.pk === id); if (!m) return; const F = fS(); if (F.pk.got.includes(id)) return;
  F.pk.got.push(id); scene.remove(m); pkM.splice(pkM.indexOf(m), 1); const vine = m.userData.vine; g.give(vine ? 'vine' : 'branch', vine ? 1 : 2); g.save(); paintHot(); sfx('pop');
  g.speak(vine ? 'A vine!' : 'Branches!'); say(vine ? '🌿 덩굴 1개! (덩굴 3개 → 제작대에서 밧줄)' : '🪵 잔가지 2개! (제작대에서 나무 판자나 사다리 재료로)');
}
function thS() { const F = fS(); return F.th || null; }
function thScan() {   // 지오 나무(TH_BOX) 안에 지오가 놓은 블록만 세요
  const T = thS(); if (!T || T.all) return; const [x0, x1, z0, z1] = TH_BOX, V = VS(), c = { floor: 0, ladder: 0, rail: 0, lamp: 0, zipIn: 0, zip: 0, deco: 0 };
  Object.entries(V).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); if (v === B.zipline) c.zip++; if (x < x0 || x > x1 || z < z0 || z > z1) return;
    if ((v === B.wood || v === B.bridge || v === B.slab) && y >= BASE + 5) c.floor++; if (v === B.ropeladder) c.ladder++; if (v === B.fence && y >= BASE + 5) c.rail++; if (v === B.lantern) c.lamp++; if (v === B.zipline) c.zipIn++; if (v === B.flag || v === B.birdhouse) c.deco++; });
  const zipOk = ZIPS.some((a, i) => a[0] >= x0 && a[0] <= x1 && a[2] >= z0 && a[2] <= z1 && V[a.join(',')] === B.zipline && zipPairIdx(i) >= 0);   // 진짜로 줄이 이어졌는지
  const ok = { floor: c.floor >= 12, ladder: c.ladder >= 3, rail: c.rail >= 4, lamp: c.lamp >= 1, zip: zipOk, deco: c.deco >= 1 }, before = JSON.stringify(T.ok || {}); T.ok = ok;
  if (JSON.stringify(ok) !== before) { g.save(); hud(); const nw = TH_REQ.find(([k]) => ok[k] && !JSON.parse(before)[k]); if (nw) { sfx('ding'); say(`✔ ${nw[1]} 완성!`); } }
  if (TH_REQ.every(([k]) => ok[k]) && !ghostOn()) { T.all = today(); g.save(); hud(); setTimeout(() => { const L = 'Wow! Your tree house is amazing!'; finnSpeak(L); fBadge('builder'); giftReveal('🏡 트리하우스 완성!', [{ t: L }, { t: '🏅 나무 위 건축가 배지' }], () => {}); }, 800); }
}
const thLine = () => { const T = thS(); if (!T || T.all) return ''; const ok = T.ok || {}; return ` · 🏡 ${TH_REQ.filter(([k]) => ok[k]).length}/${TH_REQ.length}`; };
function thView() {
  const T = thS(), ok = (T && T.ok) || {};
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🏡 트리하우스 체크리스트</div><p class="note">🌳 큰 나무 광장 동쪽의 <b>지오 나무</b>에 지어요 · Toby의 트리하우스를 보고 따라 해 봐요</p>
    <div style="display:flex;flex-direction:column;gap:6px;align-items:center">${TH_REQ.map(([k, ko]) => `<div style="min-width:300px;border:3px solid #111;padding:6px 10px;background:${ok[k] ? '#D8F5C8' : '#FFF'};font:400 19px Jua;text-align:left">${ok[k] ? '✅' : '⬜'} ${ko}</div>`).join('')}</div>
    <p class="note">${T && T.all ? '🎉 완성했어요!' : '바닥과 난간은 나무 높이 5칸 위에 · 짚라인은 다른 곳에 하나 더 놓아 이어요'}</p><div class="nav"><button class="bk" id="thP">◀ 이전</button><button class="bk g" id="thN">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#thP').onclick = finnTalk; $('#thN').onclick = () => g.closeModal();
}
function treeStart() {   // Toby이 먼저 → 지오 대답 → 재료 선물 → 체크리스트
  const L1 = 'Look at my tree house! Do you want to build one?'; finnSpeak(L1);
  g.openModal(`<div class="h2">🌲 숲지기 토비 Toby</div>${dlgLine(L1)}<div class="row">${dlgBtn()}</div><div id="thBox"></div>`); dlgBind();
  g.sayBox($('#thBox'), { en: 'Yes! I want to build a tree house!', ko: '', pron: '', id: 'forest' }, { free: true, nextLabel: '◀ 이전', skip: finnTalk, pass: () => {
    const F = fS(); if (F.th) return thView(); F.th = { st: today(), ok: {} };
    const kit = [['wood', 16], ['fence', 6], ['ropeladder', 4], ['zipline', 2], ['lantern', 1], ['flag', 1], ['rope', 2]]; kit.forEach(([k, n]) => g.give(k, n)); g.save(); paintHot(); hud(); g.closeModal();
    const L2 = 'Great! Build it on your tree. Here are some tools!'; finnSpeak(L2);
    giftReveal('🎁 트리하우스 재료를 받았어요!', [{ t: L2 }, { t: kit.map(([k, n]) => `${g.ITEMS[k]} ×${n}`).join(' · ') }, { t: '🌳 큰 나무 광장 동쪽 "지오 나무"에 지어요' }], () => thView()); } });
}
// ✨ 마법 마을 땅
function hMagic(x, z) {
  const k1 = Math.max(0, Math.min(1, (Math.hypot(x - 56, z - 58) - 30) / 12));
  const k2 = Math.max(0, Math.min(1, (segDist(x, z, [20, 92, 56, 62]) - 2) / 5));
  const k3 = Math.max(0, Math.min(1, (Math.hypot(x - 20, z - 93) - 11) / 6));
  const k4 = Math.max(0, Math.min(1, (hFlatShops(x, z) - 1) / 4));
  const k = Math.min(k1, k2, k3, k4), edge = Math.max(0, 10 - Math.min(x, z, SX - 1 - x, SZ - 1 - z)) / 10;
  return Math.min(SY - 6, BASE + Math.round(Math.max(0, k * (2 * Math.sin(x / 6) + 2 * Math.cos(z / 7) + 2.5) + edge * edge * 7)));
}
const MAGIC_CHEST = [66, BASE + 1, 50];
function genRegion(r) {
  vox.fill(0);
  const hf = hMagic, Y = BASE + 1, PATH = [[20, 92, 56, 62], [56, 62, 56, 47]];
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
    const h = hf(x, z);
    for (let y = 0; y <= h; y++) setRaw(x, y, z, y === 0 ? B.bedrock : y === h ? B.grass : y > h - 3 ? B.dirt : B.stone);
    if (Math.min(...PATH.map(p => segDist(x, z, p))) < 1.3) setRaw(x, h, z, B.dirt);
    if (Math.hypot(x - 56, z - 62) < 9) setRaw(x, h, z, B.cobble);   // 광장
  }
  // ⛲ 마법 분수
  for (let x = 53; x <= 59; x++) for (let z = 59; z <= 65; z++) { const rim = x === 53 || x === 59 || z === 59 || z === 65; if (rim) setRaw(x, Y, z, B.cobble); else setRaw(x, BASE, z, B.water); }
  for (let y = BASE; y <= BASE + 2; y++) setRaw(56, y, 62, B.gold); setRaw(56, BASE + 3, 62, B.glass);
  // 🏰 루나의 마법 학교 (탑)
  for (let x = 51; x <= 61; x++) for (let z = 36; z <= 46; z++) {
    setRaw(x, BASE, z, B.wood);
    for (let y = Y; y <= Y + 8; y++) { setRaw(x, y, z, 0); if (x === 51 || x === 61 || z === 36 || z === 46) { const corner = (x === 51 || x === 61) && (z === 36 || z === 46); setRaw(x, y, z, corner ? B.brick : (y - Y) % 3 === 2 ? B.wool : B.wool_b); } }
  }
  for (let x = 55; x <= 57; x++) for (let y = Y; y <= Y + 2; y++) setRaw(x, y, 46, 0);   // 큰 문
  [[51, 41], [61, 41], [56, 36]].forEach(([x, z]) => { setRaw(x, Y + 4, z, B.glass); setRaw(x, Y + 5, z, B.glass); });
  for (let i = 0; i <= 5; i++) for (let x = 51 + i; x <= 61 - i; x++) for (let z = 36 + i; z <= 46 - i; z++) setRaw(x, Y + 9 + i, z, i % 2 ? B.wool_r : B.wool_b);
  setRaw(56, Y + 15, 41, B.gold); setRaw(56, Y + 16, 41, B.glass);
  for (let x = 52; x <= 60; x += 2) setRaw(x, Y, 37, B.bookshelf);
  for (let z = 38; z <= 45; z++) setRaw(56, BASE, z, B.wool_b);   // 파란 카펫 길
  [39, 40, 42].forEach(z => [52, 60].forEach(x => { setRaw(x, Y, z, B.bookshelf); setRaw(x, Y + 1, z, B.bookshelf); }));
  setRaw(53, Y, 44, B.lamp); setRaw(59, Y, 44, B.lamp);
  // 🏠 마을 집들
  const hut = (x0, z0, wall, roof) => { for (let x = x0; x <= x0 + 4; x++) for (let z = z0; z <= z0 + 4; z++) { const hh = hf(x, z); for (let y = hh + 1; y <= hh + 3; y++) if (x === x0 || x === x0 + 4 || z === z0 || z === z0 + 4) setRaw(x, y, z, (x === x0 + 2 && z === z0 + 4 && y <= hh + 2) ? 0 : wall); setRaw(x, hh + 4, z, roof); } };
  hut(34, 56, B.wool_y, B.wool_r); hut(74, 58, B.wool_g, B.wool_b); hut(70, 74, B.wool, B.wool_b);
  // 🌳 마법 나무 · 💎 수정
  [[30, 44], [42, 34], [72, 36], [82, 48], [84, 70], [64, 84], [44, 88], [28, 66], [80, 88], [36, 50], [90, 58], [48, 28]].forEach(([x, z], i) => {
    const hh = hf(x, z); for (let y = hh + 1; y <= hh + 4; y++) setRaw(x, y, z, B.log);
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy < 2; dy++) if (Math.abs(dx) + Math.abs(dz) < 4 && !get(x + dx, hh + 4 + dy, z + dz)) setRaw(x + dx, hh + 4 + dy, z + dz, (dx + dz + i) % 4 === 0 ? B.wool : i % 2 ? B.wool_b : B.wool_r);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) setRaw(x + dx, hh + 6, z + dz, i % 2 ? B.wool_b : B.wool_r);
  });
  [[46, 52], [66, 54], [62, 70], [48, 70], [26, 84], [74, 46], [86, 80], [40, 40]].forEach(([x, z], i) => { const hh = hf(x, z); setRaw(x, hh, z, B.diamond); for (let y = hh + 1; y <= hh + 1 + (i % 3); y++) setRaw(x, y, z, B.glass); });
  // 🔒 마법 상자 (Open sesame!)
  setRaw(MAGIC_CHEST[0], MAGIC_CHEST[1], MAGIC_CHEST[2], B.chest);
  // 🔥 길가 횃불
  for (let t = .1; t < 1; t += .15) { const x = Math.round(20 + 36 * t) + 2, z = Math.round(92 - 30 * t) + 2; const hh = hf(x, z); if (!get(x, hh + 1, z)) setRaw(x, hh + 1, z, B.torch); }
  genVillage(hf); genMagicPlus(hf); genTreasureWorld(hf);
  genStation(hf);
  const VSr = VS(); Object.entries(VSr).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); if (protAt(x, y, z)) { delete VSr[k]; return; } setRaw(x, y, z, v); });
}
// 🔮 마법사 루나 · 마법 레벨 · 마나 · 주문
const lspeak = t => g.speak(t, false, 'luna_');
const MG_LV = [0, 3, 7, 12, 18];
const mg = () => { S.mg = S.mg || { xp: 0, sp: {}, mana: 0, md: '', prac: '' }; const M = S.mg; if (M.md !== today()) { M.md = today(); M.mana = manaMax(); } return M; };
const mgLevel = () => MG_LV.filter(t => (S.mg ? S.mg.xp : 0) >= t).length;
const manaMax = () => 2 + mgLevel();
const SPELLS = [
  { id: 'light', en: 'Light up!', ko: '환하게 밝히기', ic: '💡', lv: 1, cost: 1, lesson: [{ j: "It's so dark at night. What do we need?", cards: [{ en: 'We need some light.', r: 'Yes! Light makes us brave.' }, { en: 'We need a lamp.', r: 'Yes! Light makes us brave.' }] }] },
  { id: 'grow', en: 'Grow, grow, grow!', ko: '작물 쑥쑥 자라기', ic: '🌱', lv: 2, cost: 2, lesson: [{ j: 'Plants need water and sunlight. What do you grow?', cards: [{ en: 'I grow carrots.', r: 'Wonderful! Plants love kind farmers.' }, { en: 'I grow wheat.', r: 'Wonderful! Plants love kind farmers.' }] }] },
  { id: 'snow', en: 'Let it snow!', ko: '눈 내리기', ic: '❄️', lv: 3, cost: 2, lesson: [{ j: 'Do you like snow?', cards: [{ en: 'Yes, I love snow!', r: 'Then this spell is for you!' }, { en: 'I like to make snowmen.', r: 'Then this spell is for you!' }] }] },
  { id: 'home', en: 'Take me home!', ko: '집으로 순간이동', ic: '🏠', lv: 4, cost: 1, lesson: [{ j: 'Where is your home?', cards: [{ en: 'My home is in the meadow.', r: 'Home is the warmest place.' }, { en: 'My home is near the lake.', r: 'Home is the warmest place.' }] }] },
  { id: 'open', en: 'Open sesame!', ko: '마법 상자 열기', ic: '🗝', lv: 5, cost: 1, lesson: [{ j: 'This chest is locked. How can we open it?', cards: [{ en: 'We need a magic word.', r: 'Clever! Here is the secret word.' }, { en: "Let's try a spell!", r: 'Clever! Here is the secret word.' }] }] },
  { id: 'disappear', en: 'Disappear!', ko: '투명 인간 되기', ic: '👻', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'Can you hide from your friends?', cards: [{ en: 'Yes, I can hide!', r: 'Shh! Nobody can see you now.' }, { en: 'I want to be invisible!', r: 'Shh! Nobody can see you now.' }] }] },
  { id: 'freeze', en: 'Freeze!', ko: '얼음! 모두 멈추기', ic: '🧊', lv: 1, cost: 2, nw: 1, lesson: [{ j: 'Everything is moving. How can we stop it?', cards: [{ en: "Let's stop everything!", r: 'Brr! Everything will stop.' }, { en: 'I can say freeze!', r: 'Brr! Everything will stop.' }] }] },
  { id: 'float', en: 'Float up!', ko: '둥실 떠오르기', ic: '🎈', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'Do you want to fly like a bird?', cards: [{ en: 'Yes, I want to fly!', r: 'Up, up, and away!' }, { en: 'I want to touch the sky!', r: 'Up, up, and away!' }] }] },
  { id: 'frog', en: 'Hop hop frog!', ko: '개구리 점프', ic: '🐸', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'How does a frog move?', cards: [{ en: 'A frog hops!', r: "Ribbit! Let's hop together." }, { en: 'A frog jumps high!', r: "Ribbit! Let's hop together." }] }] },
  { id: 'butterfly', en: 'Come butterflies!', ko: '나비 부르기', ic: '🦋', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'What flies around the flowers?', cards: [{ en: 'Butterflies do!', r: 'They love kind children.' }, { en: 'Pretty butterflies!', r: 'They love kind children.' }] }] },
  { id: 'rainbow', en: 'Rainbow come out!', ko: '무지개 띄우기', ic: '🌈', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'How many colors are in a rainbow?', cards: [{ en: 'Seven colors!', r: "Beautiful! Let's make one." }, { en: 'Red, orange, yellow!', r: "Beautiful! Let's make one." }] }] },
  { id: 'way', en: 'Show me the way!', ko: '길 안내 반짝이', ic: '✨', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'Are you lost? Where do you want to go?', cards: [{ en: 'I want to go home.', r: 'Follow the sparkles!' }, { en: 'Please show me the way.', r: 'Follow the sparkles!' }] }] },
  { id: 'dance', en: 'Dance dance!', ko: '모두 춤추기', ic: '💃', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'Do you like to dance?', cards: [{ en: 'Yes, I love to dance!', r: 'Everybody, dance!' }, { en: "Let's dance together!", r: 'Everybody, dance!' }] }] },
  { id: 'big', en: 'Big bigger biggest!', ko: '점점 커지기', ic: '🦖', lv: 1, cost: 1, nw: 1, lesson: [{ j: 'Do you want to be big like a giant?', cards: [{ en: 'Yes, I want to be big!', r: 'Big, bigger, biggest!' }, { en: 'I want to be a giant!', r: 'Big, bigger, biggest!' }] }] },
  { id: 'night', en: 'Good night sun!', ko: '밤으로 바꾸기', ic: '🌙', lv: 1, cost: 2, nw: 1, lesson: [{ j: 'The sun is tired. What can we say?', cards: [{ en: 'Good night, sun!', r: 'Sweet dreams, sun!' }, { en: "It's time to sleep, sun.", r: 'Sweet dreams, sun!' }] }] }
];
function mgXP(n, why) {
  const before = mgLevel(); mg().xp += n; g.save(); hud();
  if (mgLevel() > before) { mg().mana = manaMax(); setTimeout(() => giftReveal(`⭐ 마법 레벨 ${mgLevel()}!`, [{ t: `🔮 마나 ${manaMax()}개로 늘었어요` }, { t: '루나에게 새 주문을 배울 수 있는지 봐요' }]), 400); }
  else g.toast(`✨ 마법 경험치 +${n} (${why})`);
}
const lunaTop = () => { const lv = mgLevel(), nx = MG_LV[lv]; return `<div class="h2">🔮 Luna · 마법 레벨 ${'⭐'.repeat(lv)}</div><p class="note">경험치 ${mg().xp}${nx != null ? ` / ${nx} (다음 레벨)` : ' · 최고 레벨!'} · 🔮 마나 ${mg().mana}/${manaMax()} · 🐞 ${mg().bt || 0}</p>`; };
function lunaConvo(turns, done) {   // 루나가 말하고 → 대답 카드 고르기 → 소리 내어 말하기 → 루나 대답
  let i = 0, passes = 0;
  const choose = () => {
    const t = turns[i]; if (!t) return done(passes);
    lspeak(t.j);
    g.openModal(`<button class="bk close" data-c="1">✕</button>${lunaTop()}<div class="en" style="font-size:24px">"${g.esc(t.j)}"</div>
      <div class="row"><button class="bk" id="lnHear">🔊 다시 듣기</button></div><p class="note">🗣 대답을 골라 소리 내어 말해요</p>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${t.cards.map((c, k) => `<button class="bk ${c.spell ? 'y' : ''}" data-lnc="${k}" style="font:700 22px 'Gowun Dodum',sans-serif;min-width:260px">${c.spell ? '🪄 ' : ''}${g.esc(c.en)}</button>`).join('')}</div>`);
    document.querySelector('#box [data-c]').onclick = () => { g.closeModal(); done(-1); }; $('#lnHear').onclick = () => lspeak(t.j);
    document.querySelectorAll('#box [data-lnc]').forEach(b => b.onclick = () => say_(t.cards[+b.dataset.lnc]));
  };
  const say_ = c => {
    g.openModal(`${lunaTop()}<div id="lnBox"></div>`);
    g.sayBox($('#lnBox'), { en: c.en, ko: '', pron: '', id: 'luna' }, { free: true, nextLabel: '◀ 다른 대답', skip: choose, pass: () => {
      passes++; const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); hud();
      if (c.act) c.act();
      if (!c.r) { i++; return choose(); }
      lspeak(c.r);
      g.openModal(`${lunaTop()}<div class="en" style="font-size:24px">"${g.esc(c.r)}"</div><div class="nav"><button class="bk" id="lnPrev">◀ 이전</button><button class="bk g" id="lnNext">다음 ▶</button></div>`);
      $('#lnPrev').onclick = choose; $('#lnNext').onclick = () => { i++; choose(); };
    } });
  };
  choose();
}
let lunaParts = [], lunaG = null;
function lunaMenu() {
  const M = mg(), lv = mgLevel(), pracDone = M.prac === today();
  lspeak('Welcome to my magic school!');
  g.openModal(`<button class="bk close" data-c="1">✕</button>${lunaTop()}
    <p style="font:400 18px Jua">Luna: "Welcome to my magic school!"</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:stretch;max-width:420px;margin:0 auto">
      ${S.rungjiMagic ? `<button class="bk" disabled>🎓 ${g.esc(S.dogName)} 마법 배지 ✅</button>` : `<button class="bk y" id="lnTest">🎓 ${g.esc(S.dogName)}의 결계 마법 시험</button>`}
      ${mg().house ? `<button class="bk" disabled>${HOUSES[mg().house].ko}</button>` : '<button class="bk y" id="lnHouse">🏆 우리 팀 고르기</button>'}
      <button class="bk b" id="lnLearn">📖 주문 배우기</button>
      <button class="bk" id="lnPot" style="background:#C9F2C0">🧪 물약 수업${mg().pot === today() ? ' ✔' : ''}</button>
      <button class="bk ${pracDone ? '' : 'g'}" id="lnPrac" ${pracDone ? 'disabled' : ''}>${pracDone ? '✔ 오늘의 마법 연습 완료' : '✨ 오늘의 마법 연습 (경험치 +1)'}</button>
    </div>
    <div class="nav"><button class="bk" id="lnBye">◀ 닫기</button></div>`);
  const close = () => g.closeModal(); document.querySelector('#box [data-c]').onclick = close; $('#lnBye').onclick = close;
  if ($('#lnTest')) $('#lnTest').onclick = rungjiTest;
  $('#lnLearn').onclick = learnMenu; $('#lnPot').onclick = potionClass; if ($('#lnHouse')) $('#lnHouse').onclick = () => chooseHouse(lunaMenu);
  if (!pracDone) $('#lnPrac').onclick = () => {
    const known = SPELLS.filter(s_ => M.sp[s_.id]);
    const turns = [{ j: "Let's practice your spells!", cards: (known.length ? known : [{ en: 'Abracadabra!' }]).map(s_ => ({ en: s_.en, spell: 1 })) }];
    lunaConvo(turns, p => { if (p > 0) { M.prac = today(); mgXP(1, '오늘의 마법 연습'); lspeak('Great job!'); } lunaMenu(); });
  };
}
function learnMenu() {
  const M = mg(), lv = mgLevel();
  g.openModal(`<button class="bk close" data-c="1">✕</button>${lunaTop()}<div class="h2" style="font-size:20px">📖 주문 배우기</div><p class="note">오늘 새 주문 ${learnedToday()} / ${LEARN_DAY}개</p>
    <div style="display:flex;flex-direction:column;gap:6px;text-align:left">${SPELLS.map(s_ => { const has = M.sp[s_.id], can = lv >= s_.lv; return `<div style="border:3px solid #111;background:${has ? '#D8F5C8' : can ? '#FFF8E0' : '#E6E6E6'};padding:6px 10px;display:flex;align-items:center;gap:8px"><span style="font-size:28px">${s_.ic}</span><span style="flex:1"><b style="font-family:'Gowun Dodum'">${g.esc(s_.en)}</b><br><span class="note">${s_.ko} · 🔮 ${s_.cost} · 레벨 ${s_.lv}${has ? '' : ` · 🐞 곤충 ${SPELL_BT[s_.id]}마리`}</span></span>${has ? '✅' : can ? `<button class="bk ${learnedToday() >= LEARN_DAY ? '' : 'g'}" data-ls="${s_.id}">${learnedToday() >= LEARN_DAY ? '내일 🌙' : '배우기'}</button>` : '🔒'}</div>`; }).join('')}</div>
    <div class="nav"><button class="bk" id="lnBack">◀ 루나</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#lnBack').onclick = lunaMenu;
  document.querySelectorAll('#box [data-ls]').forEach(b => b.onclick = () => {
    const s_ = SPELLS.find(x => x.id === b.dataset.ls), need = SPELL_BT[s_.id];
    if (learnedToday() >= LEARN_DAY) { lspeak("That's enough for today. Come back tomorrow!"); return g.openModal(`${lunaTop()}<div class="en" style="font-size:22px">"That's enough for today. Come back tomorrow!"</div><p style="font:400 18px Jua">🪄 새 주문은 하루 ${LEARN_DAY}개까지 배워요. 내일 또 와요!</p><div class="nav"><button class="bk" id="lnBk3">◀ 주문 목록</button></div>`), $('#lnBk3').onclick = learnMenu; }
    if (beetlesHave() < need) { lspeak('You need magic bugs for this spell.'); return g.openModal(`${lunaTop()}<div class="en" style="font-size:22px">"You need magic bugs for this spell."</div><p style="font:400 18px Jua">🐞 ${beetlesHave()} / ${need} · 마법 마을에서 곤충을 찾아 잡아요! (애벌레 빼고 모두 재료)</p><div class="nav"><button class="bk" id="lnBk2">◀ 주문 목록</button></div>`), $('#lnBk2').onclick = learnMenu; }
    const turns = s_.lesson.concat([{ j: 'Now say the magic words!', cards: [{ en: s_.en, spell: 1, r: 'Excellent! You learned a new spell!' }] }]);
    lunaConvo(turns, p => { if (p >= turns.length) { M.sp[s_.id] = 1; if (M.lnD !== today()) { M.lnD = today(); M.lnN = 0; } M.lnN = (M.lnN || 0) + 1; M.bt = Math.max(0, (M.bt || 0) - need); g.save(); mgXP(2, `${s_.ic} ${s_.en} 배움`); hud(); setTimeout(() => giftReveal(`🪄 새 주문: ${s_.en}`, [{ t: `${s_.ic} ${s_.ko} · 🔮 마나 ${s_.cost}` }, { t: '위쪽 🪄 버튼으로 언제든 써요' }]), 300); } else learnMenu(); });
  });
}
// 🎓 룽지의 결계 마법 시험: ① 팀워크(영어 명령 3개) ② "Shield up!" 3번 ③ 진짜 결계 안에서 최종 질문
function miniShield() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }));
  m.position.copy(D_.pos); scene.add(m); sfx('magic'); for (let i = 0; i < 8; i++) puff(new THREE.Vector3(D_.pos.x, D_.pos.y + .6, D_.pos.z), 'spark');
  setTimeout(() => scene.remove(m), 1000);
}
function rungjiTest() {
  const dn = S.dogName;
  const step1 = [{ j: 'Show me your teamwork!', cards: [{ en: 'Sit!', act: () => dogDo('sit') }] }, { j: 'Good! Next one.', cards: [{ en: 'Stay!', act: () => dogDo('stay') }] }, { j: 'Now call your dog.', cards: [{ en: 'Come here!', act: () => dogDo('come') }] }];
  const step2 = [1, 2, 3].map(n => ({ j: n === 1 ? 'Now, the shield spell. Say: Shield up!' : n === 2 ? 'Again!' : 'One more time!', cards: [{ en: 'Shield up!', spell: 1, act: miniShield }] }));
  g.openModal(`<div class="h2">🎓 ${g.esc(dn)}의 결계 마법 시험</div><p>① 팀워크: ${g.esc(dn)}에게 영어로 명령하기<br>② 주문 연습: "Shield up!" 3번<br>③ 최종 시험: 결계 안에서 루나의 질문에 대답</p><div class="nav"><button class="bk" id="tsNo">◀ 나중에</button><button class="bk g" id="tsGo">▶ 시험 시작!</button></div>`);
  $('#tsNo').onclick = lunaMenu;
  $('#tsGo').onclick = () => lunaConvo(step1, p1 => {
    if (p1 < step1.length) return lunaMenu();
    lunaConvo(step2, p2 => {
      if (p2 < step2.length) return lunaMenu();
      const c = new THREE.Vector3(P_.pos.x, P_.pos.y, P_.pos.z); magic = buildDome(c); sfx('magic');
      lunaConvo([{ j: 'Are you ready to be a magic team?', cards: [{ en: 'Yes, we are ready!' }, { en: 'Of course! We are a team!' }] }], p3 => {
        endMagic(p3 > 0); if (p3 <= 0) return lunaMenu();
        S.rungjiMagic = 1; g.save(); lspeak('You are a magic team now!'); mgXP(2, '결계 시험 통과');
        setTimeout(() => giftReveal(`🎓 ${dn} 마법 배지!`, [{ t: `✨ 이제 ${dn}가 마법 공간을 쓸 수 있어요` }, { t: `${dn}가 말을 걸 때 대답을 안 하면 결계가 생겨요` }]), 900);
      });
    });
  });
}
// 🪄 주문책: 배운 주문을 소리 내어 말하면 써져요 (마나 소모)
let lightT = 0;
function spellBook() {
  const M = mg(), known = SPELLS.filter(s_ => M.sp[s_.id]);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🪄 지오의 주문책</div><p class="note">마법 레벨 ${'⭐'.repeat(mgLevel())} · 🔮 마나 ${M.mana}/${manaMax()} (매일 다시 차요)</p>
    ${known.length ? `<div style="display:flex;flex-direction:column;gap:6px">${known.map(s_ => `<button class="bk ${M.mana >= s_.cost ? 'y' : ''}" data-cs="${s_.id}" style="font:700 20px 'Gowun Dodum',sans-serif">${s_.ic} ${g.esc(s_.en)} <span style="font:400 14px Jua">· ${s_.ko} · 🔮${s_.cost}</span></button>`).join('')}</div>` : '<p>아직 배운 주문이 없어요. ✨ 마법 마을의 루나에게 배워요!</p>'}
    <div class="nav"><button class="bk g" id="sbOk">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#sbOk').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-cs]').forEach(b => b.onclick = () => {
    const s_ = SPELLS.find(x => x.id === b.dataset.cs);
    if (M.mana < s_.cost) return g.toast(`🔮 마나가 부족해요 (${s_.cost}개 필요). 내일 다시 차요!`);
    g.openModal(`<div class="h2">🪄 ${s_.ic} ${s_.ko}</div><div id="csBox"></div>`);
    g.sayBox($('#csBox'), { en: s_.en, ko: '', pron: '', id: 'spell' }, { free: true, nextLabel: '◀ 주문책', skip: spellBook, pass: () => { const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); g.closeModal(); castSpell(s_); } });
  });
}
function castFx(text) {
  sfx('magic'); for (let i = 0; i < 20; i++) { const a_ = i / 20 * Math.PI * 2; puff(new THREE.Vector3(P_.pos.x + Math.cos(a_) * 1.2, P_.pos.y + .3 + (i % 4) * .4, P_.pos.z + Math.sin(a_) * 1.2), 'spark'); }
  const el = $('#bonusFx'); el.innerHTML = `✨ ${text}`; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
}
// 🪄 새 주문 10개의 효과 (SPX = 남은 초)
const SPX = { float: 0, fall: 0, frog: 0, big: 0, bigS: 1, ghost: 0, freeze: 0, dance: 0, way: 0, wayT: 0, flyB: 0, rain: 0 };
let spxBflies = [], spxRainbow = null, spxGhostOn = false;
function spxNear(r) { const out = []; villagers.forEach(a => { if (a.m.visible && a.b.pos.distanceTo(P_.pos) < r) out.push(a.m); }); animals.forEach(a => { if (a.b.pos.distanceTo(P_.pos) < r) out.push(a.m); }); if (typeof students !== 'undefined' && !MEADOW) students.forEach(s => { if (s.m.visible && s.m.position.distanceTo(P_.pos) < r) out.push(s.m); }); return out; }
function spxFriendSay(t) { for (const id of NB_IDS) { const A = NBF[id].A; if (A && A.m.visible && A.b.pos.distanceTo(P_.pos) < 10) { nbSay(id, t); nbTalk(id, t); return; } } if (MEADOW && jenA && jenA.m.visible && jenA.b.pos.distanceTo(P_.pos) < 10) { jenBubble(t); jspeak(t); } }
function spxWayTarget() {
  if (MEADOW && S.guide) return [S.guide.x, S.guide.z, S.guide.name];
  if (MEADOW && S.home3d) return [S.home3d[0], S.home3d[2], '🏠 지오 집'];
  if (REGION === 'magic') return [56.5, 46, '✨ 마법 학교'];
  return null;
}
function ghostSpin(a, dt) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(a.b.pos); a.m.rotation.y += dt * 1.4; }
function ghostOn() { try { return SPX.ghost > 0; } catch (e) { return false; } }
/* 👻 안전망: 투명할 때 친구가 지오 이름을 부르는 말(인사·고마워 등)은 어디서든 "Who's there?"로 바뀌어요 (지오가 연 대화창 안은 그대로) */
const GHOST_SKIP = /Jio Mart|Jio Station|Jio's|Where are you|There you are|Dear Jio|I'm Jio|지오/;
function ghostFix(t, tail) { try { if (typeof t === 'string' && /\bJio\b/.test(t) && !GHOST_SKIP.test(t) && ghostOn() && !g.paused) return "Who's there? I can't see you!" + (tail || ''); } catch (e) {} return t; }
const GHOST_PRE = ['coco_', 'ella_', 'tob_', 'finn_', 'jen_', 'leo_', 'lily_', 'max_', 'mia_', 'noah_', 'sam_', 'sop_', 'sunny_'];
{ const sp0 = g.speak; g.speak = (t, ...a) => { const t2 = ghostFix(t); if (t2 !== t) { a[1] = GHOST_PRE.includes(a[1]) ? a[1] : ''; } return sp0(t2, ...a); }; }   // 👻 투명 인간: 친구들은 지오를 못 봐요
const GHOST_L = "Who's there? I can't see you!";
function ghostWho(bub, pre) { bub && bub(GHOST_L + ' 👀'); g.speak(GHOST_L, false, pre || ''); }
const SPX_FN = {
  disappear: () => { SPX.ghost = 20; dogSay('어? 지오가 사라졌다! 어디 있어? 🐶'); setTimeout(() => spxFriendSay('Where are you, Jio?'), 800); },
  freeze: () => { const n = spxNear(14); if (!n.length) return '근처에 멈출 친구나 동물이 없어요 🧊'; SPX.freeze = 10; n.forEach(m => { for (let i = 0; i < 6; i++) puff(m.position.clone().add(new THREE.Vector3(0, .5 + i * .2, 0)), 'spark'); }); dogSay('모두 얼음! 🧊 나도 꼼짝 못 하겠어!'); },
  float: () => { if (inWater()) return '물속에서는 못 떠요 🎈'; SPX.float = 15; SPX.floatY = P_.pos.y + 3.5; dogSay('지오가 둥실 떠올라! 점프는 위로, ⬇은 아래로 🎈'); $('#kD').style.display = ''; },
  frog: () => { SPX.frog = 20; dogSay('개굴개굴! 폴짝폴짝 🐸'); },
  butterfly: () => { spxBflies.forEach(b => scene.remove(b.m)); spxBflies = []; const cols = [0xFF8FD8, 0xFFD93D, 0x8FD3FF, 0xC77DFF, 0xFF9F43, 0x7CE08A];
    for (let i = 0; i < 12; i++) { const m = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide }); const wl = new THREE.Mesh(new THREE.PlaneGeometry(.22, .18), mat), wr = wl.clone(); wl.position.x = -.11; wr.position.x = .11; const bd = box(.04, .04, .2, lam(0x333333)); m.add(wl, wr, bd); m.userData.w = [wl, wr]; scene.add(m); spxBflies.push({ m, a: Math.random() * 6.28, r: 1.2 + Math.random() * 1.6, h: .6 + Math.random() * 1.6, sp: .6 + Math.random() * .8, ph: Math.random() * 6 }); }
    SPX.flyB = 30; dogSay('나비다! 예쁘다 🦋'); },
  rainbow: () => { if (spxRainbow) scene.remove(spxRainbow); const g_ = new THREE.Group(), cols = [0xFF3B30, 0xFF9500, 0xFFD60A, 0x34C759, 0x0A84FF, 0x5E5CE6, 0xBF5AF2];
    cols.forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(26 - i * 1.1, .55, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false })); g_.add(t); });
    g_.position.set(P_.pos.x + Math.sin(yaw) * -38, BASE - 2, P_.pos.z + Math.cos(yaw) * -38); g_.rotation.y = yaw; scene.add(g_); spxRainbow = g_; SPX.rain = 60; dogSay('우와! 무지개다! 🌈'); },
  way: () => { const t = spxWayTarget(); if (!t) return '여기서는 갈 곳이 없어요 ✨'; SPX.way = 10; SPX.wayTo = t; dogSay(`반짝이를 따라가! ${t[2]}(으)로 가는 길이야 ✨`); },
  dance: () => { SPX.dance = 8; dogSay('신난다! 다 같이 춤춰! 💃'); setTimeout(() => spxFriendSay("Let's dance!"), 600); },
  big: () => { SPX.big = 20; SPX.bigS = 1.35; setTimeout(() => { if (SPX.big > 0) SPX.bigS = 1.75; }, 900); setTimeout(() => { if (SPX.big > 0) SPX.bigS = 2.2; }, 1800); dogSay('지오가 거인이 됐어! 🦖'); },
  night: () => { if (isNight()) return '벌써 밤이에요 🌙'; env().t = .81; lastPhase = null; hud(); dogSay('해님 잘 자! 밤이 됐어 🌙'); },
};
function spxGhost(on) {
  if (on === spxGhostOn) return; spxGhostOn = on;
  const set = new Set(); girl.traverse(o => { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); });
  set.forEach(m => { if (on) { if (m.userData.gO == null) { m.userData.gT = m.transparent; m.userData.gO = m.opacity; } m.transparent = true; m.opacity = .18; } else if (m.userData.gO != null) { m.transparent = !!m.userData.gT; m.opacity = m.userData.gO; delete m.userData.gO; delete m.userData.gT; } m.needsUpdate = true; });
}
function tickSpellFx(dt) {
  const T = performance.now() / 1000;
  if (SPX.float > 0 && (SPX.float -= dt) <= 0) { SPX.fall = 4; if (!flying && !onLadder()) $('#kD').style.display = 'none'; say('🎈 둥실 마법이 끝났어요 — 사뿐히 내려가요'); }
  if (SPX.fall > 0) SPX.fall -= dt;
  if (SPX.frog > 0 && (SPX.frog -= dt) <= 0) say('🐸 개구리 마법 끝!');
  if (SPX.big > 0 && (SPX.big -= dt) <= 0) { SPX.bigS = 1; say('🦖 원래 크기로 돌아왔어요'); }
  if (SPX.ghost > 0) { spxGhost(true); if ((SPX.ghost -= dt) <= 0) { spxGhost(false); dogSay('찾았다! 지오 다시 보여 👀'); spxFriendSay('There you are, Jio!'); } }
  if (SPX.freeze > 0) { if (Math.random() < dt * 4) spxNear(14).forEach(m => puff(m.position.clone().add(new THREE.Vector3((Math.random() - .5) * .6, 1 + Math.random(), (Math.random() - .5) * .6)), 'spark')); if ((SPX.freeze -= dt) <= 0) dogSay('얼음 풀렸다! 땡! 🐶'); }
  if (SPX.dance > 0) { SPX.dance -= dt; const ms = spxNear(15).concat([dog]), end = SPX.dance <= 0; ms.forEach((m, i) => { m.rotation.z = end ? 0 : Math.sin(T * 8 + i) * .35; if (!end) m.rotation.y = T * 3 + i; }); if (end) dogSay('휴~ 재밌었다! 🐶'); }
  if (SPX.way > 0) { SPX.way -= dt; if ((SPX.wayT -= dt) <= 0) { SPX.wayT = .12; const [tx, tz] = SPX.wayTo, dx = tx - P_.pos.x, dz = tz - P_.pos.z, d = Math.hypot(dx, dz); if (d < 4) SPX.way = 0; else for (let k = 1; k <= 3; k++) { const f = Math.min(d, (Math.random() * 18)) / d; const x = P_.pos.x + dx * f, z = P_.pos.z + dz * f; puff(new THREE.Vector3(x, groundY(Math.floor(x), Math.floor(z)) + .4, z), 'spark'); } } }
  if (spxBflies.length) { SPX.flyB -= dt; const leave = SPX.flyB <= 0;
    spxBflies.forEach(b => { b.a += dt * b.sp; if (leave) b.h += dt * 3; b.m.position.set(P_.pos.x + Math.cos(b.a) * b.r, P_.pos.y + b.h + Math.sin(T * 3 + b.ph) * .2, P_.pos.z + Math.sin(b.a) * b.r); b.m.rotation.y = -b.a; const f = Math.sin(T * 18 + b.ph) * .9; b.m.userData.w[0].rotation.y = f; b.m.userData.w[1].rotation.y = -f; });
    if (leave && SPX.flyB < -3) { spxBflies.forEach(b => scene.remove(b.m)); spxBflies = []; } }
  if (spxRainbow) { SPX.rain -= dt; const op = Math.max(0, Math.min(.6, Math.min(60 - SPX.rain, SPX.rain) / 3 * .6)); spxRainbow.children.forEach(c => c.material.opacity = op); if (SPX.rain <= 0) { scene.remove(spxRainbow); spxRainbow = null; } }
}
function castSpell(s_) {
  const M = mg(), use = () => { M.mana -= s_.cost; g.save(); hud(); castFx(s_.en); };
  if (s_.id === 'light') { use(); lightT = 60; dogSay('우와! 주변이 환해졌어 💡'); }
  if (s_.id === 'grow') {
    if (!MEADOW) return say('여기엔 작물이 없어요. 초원 밭에서 써 봐요 🌱');
    const near = Object.keys(S.crops3d || {}).filter(k => { const [x, , z] = k.split(',').map(Number); return Math.hypot(x + .5 - P_.pos.x, z + .5 - P_.pos.z) < 10 && cropStage(k) < 3; });
    if (!near.length) return say('근처에 자라는 중인 작물이 없어요 🌱');
    use(); near.forEach(k => { const [x, y, z] = k.split(',').map(Number), per = Math.max(.1, R().cropMin) * 60 * (nearWater(x, y - 1, z) ? .5 : 1); S.crops3d[k].t -= per * 1000; drawCrop(k); for (let i = 0; i < 3; i++) puff(new THREE.Vector3(x + .5, y + .5, z + .5), 'spark'); }); g.save(); say(`작물 ${near.length}개가 쑥쑥! 🌱`);
  }
  if (s_.id === 'snow') { use(); env().w = 'snow'; env().snow = Math.max(env().snow, .5); lastPhase = null; hud(); dogSay('눈이다! ❄️'); }
  if (s_.id === 'home') { use(); if (MEADOW) setTimeout(goHome, 600); else setTimeout(() => travel('meadow'), 700); }
  if (SPX_FN[s_.id]) { const r = SPX_FN[s_.id](); if (r) return say(r); use(); return; }
  if (s_.id === 'open') {
    if (REGION !== 'magic' || Math.hypot(P_.pos.x - MAGIC_CHEST[0] - .5, P_.pos.z - MAGIC_CHEST[2] - .5) > 4) return say('🗝 마법 마을의 잠긴 상자 앞에서 써요!');
    if (S.mchest === today()) return say('오늘은 이미 열었어요. 내일 또 열려요 🗝');
    use(); S.mchest = today(); const loot = g.shuf([['diamond', 2], ['emerald', 4], ['gold', 3], ['cake', 1], ['cookie', 4], ['wool_b', 6]]).slice(0, 3);
    loot.forEach(([k, n]) => g.give(k, n)); g.save(); paintHot(); g.wordSay('Wow!');
    giftReveal('🗝 마법 상자가 열렸어요!', loot.map(([k, n]) => ({ t: `${g.ITEMS[k]} ×${n}`, img: g.img(k) })));
  }
}
// 🚂 시제 기차: 오늘의 동사로 역마다 한 문장. 하루 첫 탑승은 17역(수동 노선은 엄마가 고른 시제), 그다음부턴 3역
function trainRide(dest) {
  const d = g.day(), here = REGION || 'meadow', R_ = regionOf(dest);
  // 🎫 왕복 승차권: 오늘 탄 기차의 돌아가는 길은 문제 없이 바로
  if (d.ticket && d.ticket.from === dest && d.ticket.to === here) {
    g.openModal(`<div class="h2">🎫 왕복 승차권</div><p style="font:400 22px Jua">${R_.icon} ${R_.ko}(으)로 돌아가요!</p><p class="note">오늘 승차권으로 돌아가는 길은 바로 출발해요</p><div class="nav"><button class="bk" id="tkX">◀ 이전</button><button class="bk g" id="tkGo">🚂 출발 ▶</button></div>`);
    $('#tkX').onclick = () => g.closeModal(); $('#tkGo').onclick = () => { d.ticket = null; g.save(); sfx('whistle'); travel(dest); }; return;
  }
  const vs = E.verbsOpen(S), pool = vs.filter(v => v.base !== S.lastRideV), v = (pool.length ? pool : vs)[Math.floor(Math.random() * (pool.length || vs.length))];
  const tens = g.shuf(Array.from({ length: 17 }, (_, i) => i + 1)).slice(0, 3);
  let i = 0, stars = 0;
  if (!document.getElementById('trCss')) { const st = document.createElement('style'); st.id = 'trCss'; st.textContent = `
    .trWin{position:relative;height:118px;border:6px solid #5A3A1A;border-radius:14px;overflow:hidden;background:linear-gradient(#8FD3FF,#D8F1FF 70%);margin:6px auto 8px;max-width:520px;box-shadow:inset 0 0 0 3px #C98A4A}
    .trWin i{position:absolute;left:0;width:200%;background-repeat:repeat-x;animation:trMove linear infinite}
    .trWin .cl{top:8px;height:36px;background-image:radial-gradient(ellipse 34px 14px at 50px 18px,#fff 96%,transparent),radial-gradient(ellipse 24px 10px at 170px 12px,#fff 96%,transparent);background-size:260px 36px;animation-duration:22s;opacity:.9}
    .trWin .hl{bottom:18px;height:58px;background-image:radial-gradient(ellipse 90px 46px at 90px 58px,var(--h1) 98%,transparent),radial-gradient(ellipse 70px 34px at 220px 58px,var(--h2) 98%,transparent);background-size:300px 58px;animation-duration:9s}
    .trWin .tr{bottom:14px;height:44px;background-image:linear-gradient(#7A4A22,#7A4A22),radial-gradient(circle 15px at 12px 14px,var(--t) 96%,transparent);background-size:4px 18px,24px 30px;background-position:10px 26px,0 0;background-repeat:repeat-x;animation-duration:3.4s;opacity:.95}
    .trWin .gr{bottom:0;height:18px;background:repeating-linear-gradient(90deg,#5DAA3E 0 30px,#69B848 30px 60px);animation-duration:1.4s}
    .trWin .pole{bottom:0;height:118px;background-image:linear-gradient(#444,#444);background-size:5px 118px;background-position:0 0;background-repeat:repeat-x;background-size:5px 118px;animation-duration:1.1s;opacity:.35;width:200%;-webkit-mask:linear-gradient(90deg,#000 2.5px,transparent 2.5px) 0 0/240px 100% repeat-x;mask:linear-gradient(90deg,#000 2.5px,transparent 2.5px) 0 0/240px 100% repeat-x}
    .trWin.stop i{animation-play-state:paused}
    .trWin.sea{background:linear-gradient(#5EB8FF,#CFEFFF 70%)}.trWin.sea .gr{background:repeating-linear-gradient(90deg,#F2D98C 0 30px,#E8CC78 30px 60px)}
    .trWin .wv{bottom:16px;height:46px;background-image:radial-gradient(ellipse 22px 6px at 20px 5px,#fff 90%,transparent),linear-gradient(#2A9BE0,#1F86C8);background-size:80px 46px,100% 46px;background-repeat:repeat-x;animation-duration:6s}
    .trWin .sign{position:absolute;right:18px;bottom:22px;background:#FFF8E7;border:3px solid #111;border-radius:6px;padding:2px 10px;font:400 18px Jua;display:none}
    .trWin.stop .sign{display:block}
    @keyframes trMove{from{transform:translateX(0)}to{transform:translateX(-50%)}}`; document.head.appendChild(st); }
  const scen = { magic: ['#B9A0E8', '#9C7FD8', '#FF8FD8'], meadow: ['#7CC85A', '#5DAA3E', '#3F8F2E'], forest: ['#3F8F2E', '#2F6E22', '#1F5A18'] }[dest] || ['#7CC85A', '#5DAA3E', '#3F8F2E'];
  const win = stopLbl => { const sea = (dest === 'sea' && i >= 2) || (here === 'sea' && i === 0), sc = sea ? ['#2A9BE0', '#57B8F0', '#2FA34A'] : scen;   // 🌊 바다 쪽 구간은 바닷가 풍경
    return `<div class="trWin ${stopLbl ? 'stop' : ''} ${sea ? 'sea' : ''}" style="--h1:${sc[0]};--h2:${sc[1]};--t:${sc[2]}"><i class="cl"></i><i class="hl"></i>${sea ? '<i class="wv"></i>' : '<i class="tr"></i>'}<i class="gr"></i><div class="sign">${stopLbl || ''}</div></div>`; };
  const track = () => `<div style="display:flex;justify-content:center;align-items:center;gap:4px;font:400 15px Jua">${['1역', '2역', `${R_.icon} 도착`].map((n, k) => `<span style="padding:2px 8px;border:2px solid #111;border-radius:8px;background:${k < i ? '#6CC04A' : k === i ? '#FFE14D' : '#EEE'}">${n}</span>`).join('<span>━</span>')}</div>`;
  sfx('whistle');
  const ride = () => {   // 달리는 창밖 → 역에 멈춤
    g.openModal(`<div class="h2">🚂 지오 기차 → ${R_.icon} ${R_.ko}</div>${win('')}${track()}<p style="font:400 20px Jua">칙칙폭폭… ${i === 2 ? '곧 도착해요!' : `${i + 1}번째 역으로 가요`}</p>
      ${g.TEST ? '<div class="nav"><button class="bk" id="trSkip">⏩ 체험판: 바로 도착</button></div>' : ''}`);
    if ($('#trSkip')) $('#trSkip').onclick = () => travel(dest);
    const my = ++rideTok; setTimeout(() => { if (my === rideTok) stop(); }, 2600);
  };
  const stop = () => {
    const t = tens[i], x = E.byId(`${v.base}|a|s|${t}`), lbl = i === 2 ? `🚉 ${R_.ko}` : `🚉 ${i + 1}역`;
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2" style="margin-bottom:2px">🚂 ${lbl} · <span style="font-size:18px">${g.TENSES17[t - 1]}</span></div>${win(lbl)}${track()}
      <p class="note">한글 문장을 영어 블록으로 맞추고, 소리 내어 말하면 출발!</p><div id="trMb"></div><div id="trMs"></div>`);
    document.querySelector('#box [data-c]').onclick = () => { rideTok++; g.closeModal(); };
    const next = ok => { if (ok) { stars++; sfx('ding'); } i++; if (i >= 3) return arrive(); ride(); };
    g.tileBoard($('#trMb'), x, { skip: () => next(false), onDone: () => { $('#trMb').style.display = 'none'; g.sayBox($('#trMs'), x, { nextLabel: '출발 ▶', skip: () => next(false), pass: () => next(true) }); } });
  };
  const arrive = () => {
    d.rides = (d.rides || 0) + 1; d.ticket = { from: here, to: dest }; S.lastRideV = v.base; dinc('train'); g.save();
    g.openModal(`<div class="h2">🚉 ${R_.icon} ${R_.ko} 도착!</div>${win(`🚉 ${R_.ko}`)}<p style="font:400 26px Jua">⭐ ${stars} / 3 · 오늘의 기차 동사 <b style="font-family:'Gowun Dodum'">${g.esc(v.base)}</b></p><p class="note">🎫 왕복 승차권: 돌아갈 때는 바로 출발해요</p><div class="nav"><button class="bk g" id="trOff">🚪 내리기 ▶</button></div>`);
    $('#trOff').onclick = () => travel(dest);
  };
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🚂 지오 기차 → ${R_.icon} ${R_.ko}</div>${win('')}
    <p style="font:400 20px Jua">이번 기차의 동사: <b style="font-family:'Gowun Dodum';font-size:26px">${g.esc(v.base)}</b></p><p class="note">역 3곳에서 한 문제씩! 한글 → 영어 블록 맞추기 → 말하기</p>
    <div class="nav"><button class="bk" id="trX">◀ 이전</button><button class="bk g" id="trGo">🎫 탑승 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#trX').onclick = () => g.closeModal(); $('#trGo').onclick = () => { g.speak(v.base); ride(); };
}
let rideTok = 0;
function worldMap() {
  did('station');
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🌍 세계 지도 · World Map</div>
    <p class="note">🚂 기차역의 기차를 타고 다른 지역으로 떠나요!</p>
    <div style="display:grid;grid-template-columns:repeat(${innerWidth < 560 ? 2 : 4},1fr);gap:8px;margin:8px 0">${REGIONS.map(r => {
      const here = r.id === REGION, open = regionOpen(r), ready = regionReady(r);
      return `<div style="position:relative;border:4px solid #111;background:${here ? '#D8F5C8' : ready ? '#FFF8E0' : '#D9E4EE'};padding:8px 4px;text-align:center;min-height:128px">
        <div style="font-size:40px;${open ? '' : 'filter:blur(3px) grayscale(.4);opacity:.75'}">${r.icon}</div>
        <div style="font:400 18px Jua">${open ? r.ko : '❓❓'}</div>
        <div style="font-size:13px;color:#555">${here ? '📍 지금 여기' : !open ? `☁️ ${r.need} 끝내면 열려요` : !ready ? '🚧 Coming soon!' : ''}</div>
        ${ready && !here ? `<button class="bk g" data-go="${r.id}" style="min-height:34px;font-size:15px;padding:2px 8px">🚂 출발!</button>` : ''}
        ${open ? `<button class="bk" data-wm="${r.id}" style="min-height:28px;font-size:13px;padding:1px 6px;margin-top:3px">🔊 ${r.en}</button>` : ''}</div>`; }).join('')}</div>
    <p class="note">새 지역마다 새 친구가 기다리고 있어요 ❓</p>
    <div class="nav">${MEADOW ? '<button class="bk" id="wmMap">◀ 초원 지도</button>' : ''}<button class="bk g" id="wmOk">확인 ▶</button></div>`);
  const close = () => g.closeModal(); document.querySelector('#box [data-c]').onclick = close; $('#wmOk').onclick = close; if ($('#wmMap')) $('#wmMap').onclick = () => mapMenu();
  document.querySelectorAll('#box [data-wm]').forEach(b => b.onclick = () => g.speak(regionOf(b.dataset.wm).en));
  document.querySelectorAll('#box [data-go]').forEach(b => b.onclick = () => { if (Math.hypot(P_.pos.x - 20, P_.pos.z - 93) > 10) { close(); return say('🚂 기차역으로 가서 기차를 눌러요!'); } trainRide(b.dataset.go); });
}
// 지역 꾸미기 (초원이 아닐 때)
function regionInit() {
  lunaG = makeVillager({ robe: 0x7A4FC8, hat: 0x4A2A8A, ko: '🔮 마법사', name: 'Luna' });
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.34, .7, 8), lam(0x4A2A8A)); hat.position.y = 2.15; const brim = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .05, 12), lam(0x4A2A8A)); brim.position.y = 1.86;
  const star = box(.12, .12, .04, lam(0xFFE14D)); star.position.set(0, 2.15, .2); lunaG.add(hat, brim, star);
  lunaG.position.set(54.2, BASE + 1, 40.2); lunaG.scale.setScalar(1.12); /* 교탁 옆에 서요 */ scene.add(lunaG); lunaG.traverse(o => { if (o.isMesh) lunaParts.push(o); });
  [['✨ 루나의 마법 학교 · Magic School', 56.5, BASE + 18, 41.5], ['✨ 마법 마을 · Magic Village', 56.5, BASE + 6.5, 62.5], ['🔒 마법 상자 · Open sesame!', MAGIC_CHEST[0] + .5, BASE + 2.6, MAGIC_CHEST[2] + .5]].forEach(([t, x, y, z]) => { const l = makeLabel(t); l.position.set(x, y, z); scene.add(l); });
  schoolInit();
}
let sparkT = 0;
function tickRegion(dt) {
  tickAsk(); tickInvite(); tickCandy(dt); tickPet(dt); tickPlayground(dt); tickFreeBf(dt); if (MEADOW) tickDragon(dt); tickPotion(dt); tickOwl(dt);
  if (MEADOW) return;
  if (REGION === 'sea') return tickSea(dt);
  if (REGION === 'forest') { try { tickForest(dt); } catch (e) { console.warn(e); } return; }
  tickSchool(dt); tickTreasure(dt); tickMagicPlus(dt); tickVillage(dt);
  if (lunaG) { if (!ghostOn()) lunaG.rotation.y = Math.atan2(P_.pos.x - lunaG.position.x, P_.pos.z - lunaG.position.z); if (lunaG.userData.mark) lunaG.userData.mark.visible = !S.rungjiMagic || mg().prac !== today(); }
  if ((sparkT -= dt) <= 0) { sparkT = .25; puff(new THREE.Vector3(P_.pos.x + (Math.random() - .5) * 14, P_.pos.y + 1 + Math.random() * 3, P_.pos.z + (Math.random() - .5) * 14), 'spark'); }
}
function hitLuna() { return lunaParts.length && ray.intersectObjects(lunaParts, false).length > 0; }
// ───────── 🏰 마법 학교 꾸미기: 학생들 · 🪲 마법 딱정벌레 · 신비로운 것들 ─────────
const STU = [
  { n: 'Max', robe: 0x3F6FD8, hat: 0x22336B, lines: ["Hi! I'm Max.", "I'm practicing magic!", 'Watch this! Sparkle, sparkle!'], desk: [53.5, 42.4] },
  { n: 'Ella', robe: 0xE05A9A, hat: 0x8A2458, lines: ["Hi! I'm Ella.", 'Do you like my hat?', 'My hat has a star on it!'], desk: [59.5, 42.4] },
  { n: 'Noah', robe: 0x3FAF6B, hat: 0x1F5A36, lines: ["Hi! I'm Noah.", 'Have you seen the magic beetles?', 'They glow on the leaves!'], a: 0 },
  { n: 'Lily', robe: 0xF0A030, hat: 0x8A5A10, lines: ["Hi! I'm Lily.", 'Luna is a great teacher!', 'I want to learn a new spell.'], a: 2.1 },
  { n: 'Finn', robe: 0x8A5AD8, hat: 0x3A2468, lines: ["Hi! I'm Finn.", 'Abracadabra! Oops!', 'Magic is fun!'], a: 4.2 }
];
const BEETLE_TREES = [[30, 44], [42, 34], [72, 36], [82, 48], [84, 70], [64, 84], [44, 88], [28, 66], [80, 88], [36, 50], [90, 58], [48, 28]];
const SPELL_BT = { light: 1, grow: 2, snow: 2, home: 3, open: 3, disappear: 1, freeze: 1, float: 1, frog: 1, butterfly: 1, rainbow: 1, way: 1, dance: 1, big: 1, night: 1 };
const LEARN_DAY = 2;   // 새 주문은 하루 2개까지 배워요
const learnedToday = () => { const M = mg(); return M.lnD === today() ? (M.lnN || 0) : 0; };   // 주문 배울 때 필요한 🪲
const BEETLE_DAY = 8;   // 하루에 나타나는 딱정벌레 수
const stuParts = [], beetleParts = [], floaters = [];
let students = [], beetles = [], stuBub = null, stuBubT = 0, cauldron = null;
const beetlesHave = () => mg().bt || 0;
function beetleDay() { const M = mg(); if (!M.bd || M.bd.d !== today()) M.bd = { d: today(), got: [] }; return M.bd; }
function schoolInit() {
  const Y = BASE + 1, grp = new THREE.Group(); scene.add(grp);
  scene.fog.near = 16; scene.fog.far = 64;
  // 🧙 학생 5명 (꼬깔모자 · 지팡이)
  STU.forEach((st, i) => {
    const m = makeVillager({ robe: st.robe, hat: st.hat, ko: '🧙', name: st.n });
    m.children.filter(c => c.isSprite).forEach(c => c.position.y += .45);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(.3, .72, 8), lam(st.hat)); cone.position.y = 2.25; cone.rotation.z = i % 2 ? .12 : -.12;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .05, 12), lam(st.hat)); brim.position.y = 1.93;
    const star = box(.1, .1, .03, new THREE.MeshBasicMaterial({ color: 0xFFE14D })); star.position.set(0, 2.15, .19);
    const wand = box(.04, .04, .45, lam(0x5A3A1A)); wand.position.set(.32, 1.0, .38); wand.rotation.x = -.5;
    const tip = box(.08, .08, .08, new THREE.MeshBasicMaterial({ color: 0xFFF3A0 })); tip.position.set(.32, 1.12, .6);
    m.add(cone, brim, star, wand, tip); m.userData.tip = tip;
    if (st.desk) { m.position.set(st.desk[0], Y, st.desk[1]); m.rotation.y = Math.PI; }
    scene.add(m); m.traverse(o => { if (o.isMesh) { o.userData.stu = i; stuParts.push(o); } });
    students.push({ st, m, i: 0, a: st.a || 0, wait: Math.random() * 3, cast: 2 + Math.random() * 4 });
  });
  // 🏫 교실: 책상 · 교탁 · 보글보글 마법 솥 · 별 천장
  const wood = lam(0x8A5A2B), paper = lam(0xF6F0DC);
  [[53.5, 41.5], [59.5, 41.5], [53.5, 43.6], [59.5, 43.6]].forEach(([x, z], i) => {
    const d = box(1.1, .08, .6, wood); d.position.set(x, Y + .72, z); grp.add(d); [-.45, .45].forEach(dx => { const l = box(.08, .7, .5, wood); l.position.set(x + dx, Y + .36, z); grp.add(l); });
    const bk = box(.32, .05, .24, lam([0xC0392B, 0x2E86DE, 0x27AE60, 0x8E44AD][i])); bk.position.set(x - .2, Y + .79, z); grp.add(bk); const pg = box(.28, .02, .2, paper); pg.position.set(x - .2, Y + .82, z); grp.add(pg);
  });
  const pod = box(1.0, 1.0, .5, lam(0x5A3A1A)); pod.position.set(56.5, Y + .5, 39.8); grp.add(pod); const pt = box(1.1, .06, .6, lam(0x7A4FC8)); pt.position.set(56.5, Y + 1.02, 39.8); grp.add(pt);
  cauldron = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .32, .6, 12), lam(0x2B2B33)); pot.position.y = .3; const soup = new THREE.Mesh(new THREE.CircleGeometry(.38, 14), new THREE.MeshBasicMaterial({ color: 0x7CFF6B })); soup.rotation.x = -Math.PI / 2; soup.position.y = .58; cauldron.add(pot, soup); cauldron.position.set(57.5, Y, 45.0); grp.add(cauldron);
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 128, 20, 128, 128, 180); gr.addColorStop(0, '#2A2A6A'); gr.addColorStop(1, '#0C0C2A'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { x.fillStyle = ['#FFFFFF', '#FFE14D', '#BFE6FF'][i % 3]; const s = 1 + (i % 4 === 0 ? 2 : 1); x.fillRect(Math.random() * 256, Math.random() * 256, s, s); }
    x.fillStyle = '#FFE14D'; x.font = '28px serif'; x.fillText('☾', 40, 70); x.fillText('✦', 190, 200); x.fillText('✧', 160, 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: t })); sky.rotation.x = Math.PI / 2; sky.position.set(56.5, Y + 8.98, 41.5); grp.add(sky); }
  // 🕯 떠다니는 촛불 · 📚 날아다니는 책 · 💎 도는 수정 · 🍄 빛나는 버섯 · ✨ 별빛 길
  const flame = new THREE.MeshBasicMaterial({ color: 0xFFD25A }), wax = new THREE.MeshBasicMaterial({ color: 0xFFF6E0 });
  const candle = (x, y, z) => { const c = new THREE.Group(), w = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .3, 6), wax), f = box(.07, .1, .07, flame); f.position.y = .2; c.add(w, f); c.position.set(x, y, z); grp.add(c); floaters.push({ o: c, k: 'bob', y, p: Math.random() * 6 }); };
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 9.5 + (i % 3); candle(56.5 + Math.cos(a) * r, Y + 2.2 + (i % 4) * .4, 62.5 + Math.sin(a) * r); }
  for (let i = 0; i < 10; i++) candle(53 + (i % 5) * 1.8, Y + 5.5 + (i % 2) * .8, 38.5 + Math.floor(i / 5) * 4.5);
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Group(), col = lam([0xC0392B, 0x2E86DE, 0x27AE60, 0x8E44AD, 0xE67E22, 0x16A085, 0xD35400, 0x2C3E50][i]);
    [-1, 1].forEach(sd => { const cv = box(.3, .03, .4, col); cv.position.x = sd * .15; cv.rotation.z = sd * .35; b.add(cv); const pg = box(.27, .03, .36, paper); pg.position.set(sd * .14, .03, 0); pg.rotation.z = sd * .35; b.add(pg); });
    grp.add(b); floaters.push({ o: b, k: 'orbit', c: [56.5, 41.5], r: 8 + (i % 2) * 1.5, y: Y + 6 + (i % 4) * 1.2, a: i / 8 * Math.PI * 2, sp: .25 + (i % 3) * .05 });
  }
  [[46, 52], [66, 54], [62, 70], [48, 70], [26, 84], [74, 46], [86, 80], [40, 40]].forEach(([x, z], i) => {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(.42), new THREE.MeshBasicMaterial({ color: [0x7FE8FF, 0xFF8FD8, 0xC9A0FF, 0x9CFFB0][i % 4], transparent: true, opacity: .85 }));
    const y = hMagic(x, z) + 2 + (i % 3) + 1.4; c.position.set(x + .5, y, z + .5); grp.add(c); floaters.push({ o: c, k: 'spin', y, p: i });
  });
  const capMs = [0xFF6FD8, 0x5CE1E6, 0xB08CFF].map(c => new THREE.MeshBasicMaterial({ color: c })), stemM = lam(0xF4EEDC);
  let mushN = 0; for (let t = 0; t < 400 && mushN < 34; t++) {
    const x = 14 + Math.floor(Math.random() * 84), z = 14 + Math.floor(Math.random() * 84), h = hMagic(x, z);
    if (get(x, h, z) !== B.grass || get(x, h + 1, z)) continue; if (Math.hypot(x - 56, z - 62) < 11 || (x > 49 && x < 63 && z > 34 && z < 48) || Math.hypot(x - 20, z - 93) < 12) continue;
    const m = new THREE.Group(), st = box(.08, .18, .08, stemM), cp = box(.26, .1, .26, capMs[mushN % 3]); st.position.y = .09; cp.position.y = .22; m.add(st, cp); m.position.set(x + .3 + Math.random() * .4, h + 1, z + .3 + Math.random() * .4); m.scale.setScalar(.9 + Math.random() * .6); grp.add(m); mushN++;
  }
  const starM = new THREE.MeshBasicMaterial({ color: 0xFFF3A0 });
  [[20, 92, 56, 62], [56, 62, 56, 47]].forEach(([ax, az, bx, bz]) => { const L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let d = 2; d < L; d += 2.5) [-1, 1].forEach(sd => { const x = ax + (bx - ax) * d / L + nx * sd * 1.9, z = az + (bz - az) * d / L + nz * sd * 1.9, h = hMagic(Math.floor(x), Math.floor(z)); if (get(Math.floor(x), h + 1, Math.floor(z))) return; const s = box(.12, .12, .12, starM); s.position.set(x, h + 1.15, z); grp.add(s); floaters.push({ o: s, k: 'twinkle', p: Math.random() * 6 }); }); });
  bugsInit(grp);   // 🐞 곤충들
  const dl = makeLabel('🚪 Magic School · 루나 선생님은 안에 있어요'); dl.position.set(56.5, Y + 3.7, 47); scene.add(dl);
  friendsInit(); treasureInit(); magicPlusInit(); villageInit();
}
function tickSchool(dt) {
  const t = performance.now() / 1000;
  floaters.forEach(f => {
    if (f.k === 'bob') f.o.position.y = f.y + Math.sin(t * 1.3 + f.p) * .18;
    if (f.k === 'orbit') { f.a += f.sp * dt; f.o.position.set(f.c[0] + Math.cos(f.a) * f.r, f.y + Math.sin(t + f.a * 3) * .3, f.c[1] + Math.sin(f.a) * f.r); f.o.rotation.y = -f.a; f.o.children.forEach((c, i) => { if (c.rotation.z) c.rotation.z = Math.sign(c.rotation.z) * (.35 + Math.sin(t * 6) * .25); }); }
    if (f.k === 'spin') { f.o.rotation.y += dt * 1.2; f.o.position.y = f.y + Math.sin(t + f.p) * .25; }
    if (f.k === 'twinkle') f.o.scale.setScalar(.6 + (Math.sin(t * 3 + f.p) + 1) * .4);
  });
  tickBugs(dt, t);
  if (cauldron && Math.random() < dt * 4) { const p = new THREE.Vector3(cauldron.position.x + (Math.random() - .5) * .4, cauldron.position.y + .65, cauldron.position.z + (Math.random() - .5) * .4); puff(p, 'smoke'); }
  tickFriends(dt, t); tickShots(dt);
}
function hitStudent() { if (!stuParts.length) return null; const hs = ray.intersectObjects(stuParts, false); return hs.length ? hs[0].object.userData.stu : null; }
// ───────── 🧙 마법 학교 친구들: 알아보기 · 시간표 · 대화 · 우정 하트 ─────────
const FRIEND = {
  Max: { col: 'blue', likes: '🧪 물약 천재', convos: [
    [{ s: 'I made a potion!', c: ['What color is it?', 'Can I see it?'], r: "It's green and bubbly!" }, { s: 'Do you like magic?', c: ['Yes, I love magic!', 'Magic is fun!'], r: 'Me too!' }],
    [{ s: 'Potions are fun!', c: ['I like potions, too!', 'Can you teach me?'], r: 'Sure! Stir, stir, stir!' }, { s: 'What potion do you want?', c: ['A jump potion!', 'A speed potion!'], r: 'Good choice!' }]] },
  Ella: { col: 'pink', likes: '🎩 모자를 좋아해요', convos: [
    [{ s: 'Do you like my hat?', c: ["Yes, it's pretty!", 'I love the star!'], r: 'Thank you, Jio!' }, { s: 'What is your favorite color?', c: ['My favorite color is pink.', 'I like blue.'], r: "That's a nice color!" }],
    [{ s: 'I want a new hat.', c: ["Let's go shopping!", 'A red hat is nice.'], r: 'Good idea!' }, { s: 'Do you like dresses?', c: ['Yes, I do!', 'I like hoodies.'], r: 'Me too!' }]] },
  Noah: { col: 'green', likes: '🐞 곤충 박사', convos: [
    [{ s: 'Do you like bugs?', c: ['Yes, I love bugs!', 'I like butterflies.'], r: 'Me too! Bugs are cool!' }, { s: 'What bug did you find?', c: ['I found a ladybug.', 'I found a bee.'], r: 'Wow! Good job!' }],
    [{ s: 'Look! A beetle!', c: ["Wow, it's shiny!", "It's so small!"], r: 'It glows at night, too!' }, { s: 'Can you catch bugs?', c: ['Yes, I can!', 'I can try!'], r: "Let's catch them together!" }]] },
  Lily: { col: 'yellow', likes: '📚 책벌레', convos: [
    [{ s: 'I like to read books.', c: ['Me too!', 'What are you reading?'], r: 'A book about dragons!' }, { s: 'Do you like dragons?', c: ['Yes, they are cool!', 'They are scary!'], r: 'Ha ha! Dragons are big!' }],
    [{ s: 'Luna is a great teacher.', c: ['I like Luna, too.', 'She is kind.'], r: 'Yes! She is the best!' }, { s: 'Do you like school?', c: ['Yes, I do!', 'School is fun!'], r: 'Me too!' }]] },
  Finn: { col: 'purple', likes: '🐸 장난꾸러기', convos: [
    [{ s: 'Abracadabra! Oops!', c: ['Are you okay?', 'What happened?'], r: 'I made a frog! Ribbit!', frog: 1 }, { s: 'Can you help me?', c: ['Sure!', "Let's try again!"], r: 'Thank you, Jio!' }],
    [{ s: 'I can fly! Oh no!', c: ['Be careful!', 'Are you okay?'], r: "I'm okay! Ha ha!" }, { s: 'Do you want to play?', c: ['Yes, I do!', "Let's play tag!"], r: "Yay! You're it!" }]] }
};
const stuData = n => { S.stu = S.stu || {}; if (S.stu.Zoe && !S.stu.Lily) { S.stu.Lily = S.stu.Zoe; delete S.stu.Zoe; } return S.stu[n] || (S.stu[n] = { h: 0, d: '', gift: 0 }); };
const fHearts = n => '❤️'.repeat(stuData(n).h) + '🤍'.repeat(5 - stuData(n).h);
const spk = (s, t) => g.speak(t, false, s.st.n.toLowerCase() + '_');
const phaseNow = () => { const t = env().t; return isNight() ? 'night' : t < .42 ? 'class' : 'play'; };
const DESKS = [[53.5, 42.4], [59.5, 42.4], [53.5, 44.5], [59.5, 44.5], [56.5, 45.3]];
function friendsInit() {
  students.forEach((s, i) => {
    const arm = new THREE.Group(), ab = box(.13, .44, .13, lam(s.st.robe)); ab.position.y = .2; const hand = box(.12, .1, .12, lam(0xE8B890)); hand.position.y = .44; arm.add(ab, hand); arm.position.set(-.34, 1.18, 0); arm.visible = false; s.m.add(arm); s.arm = arm;
    s.lab = s.m.children.find(c => c.isSprite && c !== s.m.userData.mark); s.greet = 0; s.wave = 0; s.mode = null; s.idx = i; s.bob = Math.random() * 6;
    relabel(s);
  });
  actInit();
}
function relabel(s) { const y = s.lab ? s.lab.position.y : 2.8; if (s.lab) s.m.remove(s.lab); s.lab = makeLabel(`🧙 ${s.st.n} ${'❤️'.repeat(stuData(s.st.n).h)}`); s.lab.position.set(0, y, 0); s.m.add(s.lab); }
function fBubble(s, text, sec = 3.2) { text = ghostFix(text, ' 👀'); if (stuBub && stuBub.parent) stuBub.parent.remove(stuBub); stuBub = makeLabel(`💬 ${text}`); stuBub.position.set(0, 3.35, 0); s.m.add(stuBub); stuBubT = sec; }
function placeFriend(s, ph) {
  const Y = BASE + 1, i = s.idx;
  if (ph === 'night') { const [x, z] = DESKS[i]; s.m.position.set(x, Y, z); s.m.rotation.y = Math.PI; }
  s.mode = ph; for (let k = 0; k < 8; k++) puff(new THREE.Vector3(s.m.position.x, s.m.position.y + 1, s.m.position.z), 'spark');
}
function tickFriends(dt, t) {
  const ph = phaseNow(); let complimented = false;
  students.forEach(s => {
    if (s.mode !== ph) placeFriend(s, ph);
    const near = !ghostOn() && s.m.position.distanceTo(P_.pos) < 4.5, look = () => { s.m.rotation.y = Math.atan2(P_.pos.x - s.m.position.x, P_.pos.z - s.m.position.z); };
    if (ph === 'night') { if (s.broomM) s.broomM.visible = false; s.m.rotation.x = 0; near ? look() : s.m.rotation.y = Math.PI; } else actTick(s, dt, t, near);
    // 👋 가까이 오면 손 흔들고 이름 부르기 (하루 한 번은 목소리로)
    if (near && !ghostOn() && performance.now() - s.greet > 45000 && performance.now() - greetAll > 15000 && !g.paused && !lifeCur) {
      s.greet = greetAll = performance.now(); s.wave = 2.2;
      const sd = stuData(s.st.n);
      if (ph === 'night') { fBubble(s, "I'm sleepy. Good night, Jio! 💤"); if (sd.gd !== today() + 'n') { sd.gd = today() + 'n'; spk(s, "I'm sleepy. Good night, Jio!"); } }
      else if (s.st.n === 'Ella' && !complimented && sd.cd !== today() && (S.wear || {}).dress !== 'dress:purple') { complimented = true; sd.cd = today(); const w = S.wear || {}, id = w.hat || w.dress || w.top; if (id) { const line = `I like your ${clothEn(id)}!`; fBubble(s, line); spk(s, line); } }
      else { fBubble(s, 'Hi, Jio! 👋'); if (sd.gd !== today()) { sd.gd = today(); spk(s, 'Hi, Jio!'); } }
      g.save();
    }
    if (s.m.userData.mark) s.m.userData.mark.visible = ph !== 'night' && stuData(s.st.n).d !== today();   // ❗ = 오늘 이야기할 수 있어요
    if (s.wave > 0) { s.wave -= dt; s.arm.visible = true; s.arm.rotation.z = -2.6 + Math.sin(t * 12) * .35; if (s.wave > 1.6 && ph === 'play') s.m.position.y += Math.max(0, Math.sin((2.2 - s.wave) * 10)) * .04; } else s.arm.visible = false;
    if ((s.cast -= dt) <= 0) { s.cast = 3 + Math.random() * 5; const w = new THREE.Vector3(); s.m.userData.tip.getWorldPosition(w); for (let k = 0; k < 6; k++) puff(w, 'spark'); }
  });
  if (stuBub && (stuBubT -= dt) <= 0) { stuBub.parent && stuBub.parent.remove(stuBub); stuBub = null; }
}
function talkStudent(i) {
  const s = students[i];
  if (ghostOn()) return ghostWho(t => fBubble(s, t), s.st.n.toLowerCase() + '_');
  if (s.m.position.distanceTo(P_.pos) > 7) return say(`${s.st.n}에게 가까이 가자!`);
  if (s.act && s.act.k === 'fly' && s.st2.ph === 'fly' && phaseNow() !== 'night') return say('🧹 Lily가 하늘을 날고 있어요! 분수 옆에 내려오면 이야기해요');
  const F = FRIEND[s.st.n], sd = stuData(s.st.n); s.wait = 6;
  if (phaseNow() === 'night') { fBubble(s, "I'm sleepy. Good night, Jio! 💤"); return spk(s, "I'm sleepy. Good night, Jio!"); }
  if (sd.d === today() && !g.TEST) { const line = s.st.lines[s.i++ % s.st.lines.length]; fBubble(s, line); return spk(s, line); }
  const turns = F.convos[(sd.n || 0) % F.convos.length]; let ti = 0;
  const top = () => `<div class="h2">🧙 ${s.st.n} <span style="font-size:18px">${fHearts(s.st.n)}</span></div><p class="note">${F.likes}</p>`;
  const ask = () => {
    const tn = turns[ti]; spk(s, tn.s);
    g.openModal(`<button class="bk close" data-c="1">✕</button>${top()}${dlgLine(tn.s)}
      <div class="row"><button class="bk" id="fcHear">🔊 다시 듣기</button>${dlgBtn()}</div><p class="note">🗣 대답을 골라 소리 내어 말해요</p>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${tn.c.map((c, k) => `<button class="bk" data-fc="${k}" style="font:700 22px 'Gowun Dodum',sans-serif;min-width:260px">${dlgCard(c)}</button>`).join('')}</div>
      <div class="nav"><button class="bk" id="fcPrev" ${ti ? '' : 'disabled'}>◀ 이전</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#fcHear').onclick = () => spk(s, tn.s); dlgBind();
    $('#fcPrev').onclick = () => { if (ti) { ti--; ask(); } };
    document.querySelectorAll('#box [data-fc]').forEach(b => b.onclick = () => answer(tn, tn.c[+b.dataset.fc]));
  };
  const answer = (tn, c) => {
    g.openModal(`${top()}<div id="fcBox"></div>`);
    g.sayBox($('#fcBox'), { en: c, ko: '', pron: '', id: 'friend' }, { free: true, nextLabel: '◀ 다른 대답', skip: ask, pass: () => {
      const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); hud();
      spk(s, tn.r); s.wave = 1.5; if (tn.frog) frogPop(s);
      g.openModal(`${top()}${dlgLine(tn.r)}<div class="row"><button class="bk" id="fcHear2">🔊 다시 듣기</button>${dlgBtn()}</div>
        <div class="nav"><button class="bk" id="fcBack">◀ 이전</button><button class="bk g" id="fcNext">${ti < turns.length - 1 ? '다음 ▶' : '❤️ 끝! ▶'}</button></div>`);
      $('#fcHear2').onclick = () => spk(s, tn.r); dlgBind(); $('#fcBack').onclick = ask;
      $('#fcNext').onclick = () => { if (ti < turns.length - 1) { ti++; ask(); } else done(); };
    } });
  };
  const done = () => {
    sd.d = today(); sd.n = (sd.n || 0) + 1; addHP(1, `${s.st.n}와 이야기`); const before = sd.h; sd.h = Math.min(5, sd.h + 1); g.save(); relabel(s); g.closeModal(); sfx('ding');
    for (let k = 0; k < 10; k++) puff(new THREE.Vector3(s.m.position.x, s.m.position.y + 2, s.m.position.z), 'spark');
    if (sd.h > before) g.toast(`❤️ ${s.st.n}와 더 친해졌어요! ${fHearts(s.st.n)}`);
    if (sd.h >= 3 && !sd.gift) { sd.gift = 1; const id = 'wizhat:' + FRIEND[s.st.n].col; if (!S.closet) look(); if (!S.closet.includes(id)) S.closet.push(id); g.save(); fenceDirty = true;
      setTimeout(() => { spk(s, 'This is for you, Jio!'); giftReveal(`🎁 ${s.st.n}의 선물!`, [{ t: `"This is for you, Jio!"` }, { t: `🧙 ${clothKo(id)} → 🚪 옷장에 걸었어요`, img: clothIcon(id) }]); }, 700); }
    else if (sd.h === 5 && before < 5) setTimeout(() => giftReveal(`🏅 ${s.st.n}와 단짝 친구!`, [{ t: '❤️❤️❤️❤️❤️ 우정 하트 5개!' }]), 700);
  };
  ask();
}
function frogPop(s) {
  const f = new THREE.Group(), gm = lam(0x5BBF4A); const b = box(.4, .26, .36, gm); b.position.y = .13; f.add(b); [-1, 1].forEach(sd => { const e = box(.1, .1, .1, lam(0xFFFFFF)); e.position.set(sd * .11, .3, .12); const p = box(.05, .05, .02, lam(0x111111)); p.position.set(sd * .11, .3, .175); f.add(e, p); });
  f.position.set(s.m.position.x + .8, s.m.position.y, s.m.position.z + .4); scene.add(f); for (let k = 0; k < 8; k++) puff(f.position, 'spark');
  let t = 0; const hop = () => { t += .03; f.position.y = s.m.position.y + Math.abs(Math.sin(t * 6)) * .5; if (t < 3) requestAnimationFrame(hop); else { for (let k = 0; k < 8; k++) puff(f.position, 'spark'); scene.remove(f); } }; hop();
}

// ───────── 🐞 곤충 채집 · 📖 곤충 도감 · 🫙 나비 한살이 병 ─────────
const BUGS = {
  ladybug: { en: 'ladybug', ko: '무당벌레', pr: '레이디버그', where: '나뭇잎 옆에 붙어 있어요' },
  beetle: { en: 'beetle', ko: '딱정벌레', pr: '비틀', where: '나무 기둥에 붙어 있어요' },
  butterfly: { en: 'butterfly', ko: '나비', pr: '버터플라이', where: '풀밭 위를 팔랑팔랑 날아요' },
  bee: { en: 'bee', ko: '벌', pr: '비', where: '수정 둘레를 윙윙 날아요' },
  grasshopper: { en: 'grasshopper', ko: '메뚜기', pr: '그래스하퍼', where: '풀밭에서 폴짝 뛰어요' },
  snail: { en: 'snail', ko: '달팽이', pr: '스네일', where: '비 오는 날에만 나와요' },
  firefly: { en: 'firefly', ko: '반딧불이', pr: '파이어플라이', where: '밤에만 반짝여요' },
  caterpillar: { en: 'caterpillar', ko: '애벌레', pr: '캐터필러', where: '나뭇잎 위를 기어가요 · 🫙 병에 넣어 키워요' },
  stag_beetle: { en: 'stag beetle', ko: '사슴벌레', pr: '스태그 비틀', where: '🌲 깊은 숲 나무 기둥에 붙어 있어요', forest: 1 },
  rhino_beetle: { en: 'rhino beetle', ko: '장수풍뎅이', pr: '라이노 비틀', where: '🌲 깊은 숲 나무 기둥에 붙어 있어요', forest: 1 },
  cicada: { en: 'cicada', ko: '매미', pr: '시카다', where: '🌲 깊은 숲 나무 높은 곳에서 맴맴 울어요', forest: 1 },
  dragonfly: { en: 'dragonfly', ko: '잠자리', pr: '드래곤플라이', where: '🌲 깊은 숲 물 위를 쌩쌩 날아요', forest: 1 },
  ant: { en: 'ant', ko: '개미', pr: '앤트', where: '🌲 깊은 숲 쓰러진 통나무 옆을 줄지어 걸어요', forest: 1 }
};
const LIFE_ST = [{ k: 'egg', en: 'egg', ko: '알', pr: '에그' }, { k: 'caterpillar', en: 'caterpillar', ko: '애벌레', pr: '캐터필러' }, { k: 'chrysalis', en: 'chrysalis', ko: '번데기', pr: '크리설리스' }, { k: 'butterfly', en: 'butterfly', ko: '나비', pr: '버터플라이' }];
const bugIconC = {};
function bugIcon(k) {   // 16×16 픽셀 그림
  if (bugIconC[k]) return bugIconC[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d'), P = (c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, K = '#1A1A2A';
  if (k === 'ladybug') { P(K, 6, 2, 4, 3); P('#E5333D', 3, 5, 10, 9); P('#E5333D', 4, 4, 8, 1); P(K, 7, 5, 2, 9); P(K, 4, 7, 2, 2); P(K, 10, 7, 2, 2); P(K, 5, 11, 2, 2); P(K, 9, 11, 2, 2); P('#fff', 6, 3, 1, 1); P('#fff', 9, 3, 1, 1); }
  if (k === 'beetle') { P(K, 6, 1, 4, 3); P(K, 4, 0, 1, 2); P(K, 11, 0, 1, 2); P('#2FBF71', 3, 4, 10, 10); P('#7CFF6B', 4, 5, 3, 4); P('#1E7A4A', 7, 4, 2, 10); P(K, 1, 6, 2, 1); P(K, 13, 6, 2, 1); P(K, 1, 10, 2, 1); P(K, 13, 10, 2, 1); }
  if (k === 'butterfly') { P('#FF8FD8', 1, 2, 6, 6); P('#FFB347', 9, 2, 6, 6); P('#C77DFF', 2, 8, 5, 5); P('#5CE1E6', 9, 8, 5, 5); P('#fff', 3, 4, 2, 2); P('#fff', 11, 4, 2, 2); P(K, 7, 2, 2, 12); P(K, 6, 0, 1, 2); P(K, 9, 0, 1, 2); }
  if (k === 'bee') { P('#DDF3FF', 3, 1, 4, 4); P('#DDF3FF', 9, 1, 4, 4); P('#FFD93D', 3, 5, 10, 8); P(K, 5, 5, 2, 8); P(K, 9, 5, 2, 8); P(K, 13, 8, 2, 2); P(K, 1, 7, 2, 3); }
  if (k === 'grasshopper') { P('#4CB84A', 2, 7, 11, 4); P('#3A8F38', 11, 5, 4, 4); P(K, 13, 6, 1, 1); P('#2E6E2C', 4, 4, 6, 3); P('#2E6E2C', 3, 11, 2, 4); P('#2E6E2C', 8, 11, 1, 4); P('#2E6E2C', 1, 3, 4, 1); }
  if (k === 'snail') { P('#A0662F', 4, 3, 8, 8); P('#D69A55', 6, 5, 4, 4); P('#7A4A20', 7, 6, 2, 2); P('#E8D48A', 1, 11, 14, 3); P('#E8D48A', 12, 7, 3, 4); P(K, 13, 5, 1, 2); P(K, 15, 5, 1, 2); }
  if (k === 'firefly') { P('#FFF7A0', 3, 7, 10, 8); P('#FFE14D', 5, 9, 6, 5); P(K, 6, 1, 4, 6); P('#DDF3FF', 2, 2, 4, 3); P('#DDF3FF', 10, 2, 4, 3); }
  if (k === 'caterpillar') { [[1, 9], [4, 8], [7, 9], [10, 8]].forEach(([a, b]) => P('#7CD65A', a, b, 3, 4)); P('#4C9A2A', 12, 5, 4, 5); P(K, 14, 6, 1, 1); P(K, 13, 3, 1, 2); P(K, 15, 3, 1, 2); P('#4C9A2A', 1, 13, 12, 1); }
  if (k === 'stag_beetle') { P('#5A3418', 4, 5, 8, 10); P('#7A4A24', 5, 6, 3, 7); P('#3A2210', 7, 5, 2, 10); P('#3A2210', 6, 3, 4, 2); P('#6B4020', 3, 0, 2, 4); P('#6B4020', 11, 0, 2, 4); P('#6B4020', 5, 1, 1, 2); P('#6B4020', 10, 1, 1, 2); P(K, 2, 8, 2, 1); P(K, 12, 8, 2, 1); P(K, 2, 12, 2, 1); P(K, 12, 12, 2, 1); }
  if (k === 'rhino_beetle') { P('#3A2410', 3, 6, 10, 9); P('#5A3A1E', 4, 7, 3, 6); P('#2A180A', 7, 6, 2, 9); P('#3A2410', 6, 3, 4, 3); P('#4A2E14', 7, 0, 2, 4); P('#4A2E14', 6, 0, 1, 1); P(K, 1, 9, 2, 1); P(K, 13, 9, 2, 1); P(K, 1, 13, 2, 1); P(K, 13, 13, 2, 1); }
  if (k === 'cicada') { P('#DDF3FF', 1, 4, 6, 10); P('#DDF3FF', 9, 4, 6, 10); P('#BFE3F5', 2, 6, 4, 6); P('#BFE3F5', 10, 6, 4, 6); P('#6B7A3A', 6, 2, 4, 12); P('#4A5A26', 5, 2, 6, 3); P('#E5333D', 5, 3, 1, 1); P('#E5333D', 10, 3, 1, 1); }
  if (k === 'dragonfly') { P('#DDF3FF', 0, 3, 7, 3); P('#DDF3FF', 9, 3, 7, 3); P('#DDF3FF', 1, 7, 6, 3); P('#DDF3FF', 9, 7, 6, 3); P('#2E8BFF', 7, 1, 2, 14); P('#1A5FCC', 6, 0, 4, 3); P('#7CF0FF', 6, 1, 1, 1); P('#7CF0FF', 9, 1, 1, 1); }
  if (k === 'ant') { P(K, 2, 7, 4, 4); P(K, 7, 8, 2, 2); P(K, 10, 6, 5, 6); P(K, 1, 4, 1, 3); P(K, 4, 4, 1, 3); P(K, 6, 11, 1, 4); P(K, 9, 11, 1, 4); P(K, 12, 12, 1, 3); P(K, 6, 4, 1, 4); P(K, 12, 3, 1, 3); P('#5A5A70', 11, 7, 2, 2); }
  if (k === 'egg') { P('#5E9E3A', 1, 10, 14, 4); [[3, 6], [7, 5], [11, 7]].forEach(([a, b]) => { P('#FFF8DC', a, b, 3, 4); P('#E8DFB0', a + 2, b + 2, 1, 2); }); }
  if (k === 'chrysalis') { P('#5A3A1A', 7, 0, 2, 3); P('#8CC56A', 5, 3, 6, 10); P('#6FA24E', 6, 4, 4, 8); P('#FFE14D', 6, 6, 1, 1); P('#FFE14D', 9, 9, 1, 1); P('#8CC56A', 6, 13, 4, 2); }
  return bugIconC[k] = cv.toDataURL();
}
const bugImg = (k, sz = 48) => `<img src="${bugIcon(k)}" style="width:${sz}px;height:${sz}px;image-rendering:pixelated">`;
function bugSeen() { S.bugs = S.bugs || { seen: {}, rel: 0 }; return S.bugs; }
// 마을에 사는 곤충 (날짜마다 자리가 바뀌고, 잡으면 내일 다시)
let bugs = [], bugHits = [], wordPop = null, wordPopT = 0;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeBug(k) {
  const g_ = new THREE.Group(), MB = c => new THREE.MeshBasicMaterial({ color: c }), K = MB(0x1A1A2A), add = (m, x, y, z) => { m.position.set(x, y, z); g_.add(m); return m; };
  const ell = (r, sx, sy, sz, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), MB(c)); m.scale.set(sx, sy, sz); return m; };
  let glowC = 0xFFFFFF, wings = [];
  if (k === 'ladybug') { add(ell(.17, 1, .62, 1.15, 0xE5333D), 0, 0, 0); add(box(.015, .08, .38, K), 0, .07, 0); [[-.08, .06], [.08, .06], [-.09, -.08], [.09, -.08], [-.04, -.16], [.04, -.16]].forEach(([a, b]) => add(box(.05, .03, .05, K), a, .1, b)); add(ell(.08, 1, .8, 1, 0x1A1A2A), 0, .01, .2); [-1, 1].forEach(s => add(box(.025, .025, .025, MB(0xFFFFFF)), s * .035, .05, .26)); glowC = 0xFF6B6B; }
  if (k === 'beetle') { add(ell(.16, 1, .6, 1.35, 0x2FBF71), 0, 0, 0); add(box(.015, .08, .4, MB(0x14583A)), 0, .07, 0); add(ell(.075, 1, .8, 1, 0x1A1A2A), 0, .01, .23); [-1, 1].forEach(s => add(box(.02, .02, .16, K), s * .05, .04, .32)); glowC = 0x7CFF6B; }
  if (k === 'caterpillar') { for (let i = 0; i < 5; i++) add(ell(.075, 1, 1, 1, i % 2 ? 0x8CE06A : 0x7CD65A), 0, .07, -.24 + i * .11); add(ell(.085, 1, 1, 1, 0x4C9A2A), 0, .09, .32); [-1, 1].forEach(s => add(box(.015, .09, .015, K), s * .04, .19, .33)); glowC = 0xB6FF8A; }
  if (k === 'stag_beetle') { add(ell(.15, 1, .6, 1.35, 0x5A3418), 0, 0, 0); add(box(.015, .08, .38, MB(0x3A2210)), 0, .07, 0); add(ell(.08, 1, .8, 1, 0x3A2210), 0, .01, .22); [-1, 1].forEach(s => { const j = add(box(.03, .03, .2, MB(0x6B4020)), s * .06, .04, .36); j.rotation.y = -s * .35; }); glowC = 0xD9A066; }
  if (k === 'rhino_beetle') { add(ell(.17, 1, .65, 1.3, 0x3A2410), 0, 0, 0); add(box(.015, .09, .4, MB(0x2A180A)), 0, .08, 0); add(ell(.09, 1, .8, 1, 0x2A180A), 0, .02, .22); const hn = add(box(.04, .04, .22, MB(0x4A2E14)), 0, .1, .34); hn.rotation.x = -.6; glowC = 0xC08A50; }
  if (k === 'cicada') { add(ell(.11, 1, .8, 1.5, 0x6B7A3A), 0, 0, 0); add(ell(.08, 1, .8, 1, 0x4A5A26), 0, .02, .18); [-1, 1].forEach(s => { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(.14, .32), new THREE.MeshBasicMaterial({ color: 0xDDF3FF, side: THREE.DoubleSide, transparent: true, opacity: .7 })), s * .07, .09, -.04); w.rotation.x = -Math.PI / 2; w.rotation.z = s * .25; }); glowC = 0xCFE8A0; }
  if (k === 'ant') { [[-.14, .06], [0, .05], [.13, .07]].forEach(([z, r]) => add(ell(r, 1, .9, 1.2, 0x1A1A2A), 0, .05, z)); [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { const l = add(box(.11, .012, .012, K), s * .06, .03, -.04 + i * .05); l.rotation.y = s * (i - 1) * .4; } }); glowC = 0xFFD9A0; }
  if (k === 'butterfly' || k === 'bee' || k === 'firefly' || k === 'dragonfly') {
    if (k === 'butterfly') add(box(.05, .05, .3, K), 0, 0, 0);
    if (k === 'dragonfly') { add(box(.045, .045, .52, MB(0x2E8BFF)), 0, 0, -.06); add(ell(.06, 1, .9, 1, 0x1A5FCC), 0, 0, .22); }
    if (k === 'bee') { add(ell(.11, 1, .9, 1.3, 0xFFD93D), 0, 0, 0); [-.05, .06].forEach(z => add(box(.2, .2, .04, K), 0, 0, z)); }
    if (k === 'firefly') { add(box(.06, .06, .18, K), 0, 0, .06); add(ell(.07, 1, 1, 1.2, 0xFFF06A), 0, 0, -.08); }
    const wc = k === 'butterfly' ? [0xFF8FD8, 0xFFB347, 0xC77DFF, 0x5CE1E6][Math.floor(Math.random() * 4)] : 0xE6F6FF, ws = k === 'butterfly' ? .28 : k === 'dragonfly' ? .3 : .12;
    [-1, 1].forEach(s => { const piv = new THREE.Group(); const w = new THREE.Mesh(new THREE.PlaneGeometry(ws, ws * (k === 'butterfly' ? 1.3 : 1)), new THREE.MeshBasicMaterial({ color: wc, side: THREE.DoubleSide, transparent: k !== 'butterfly', opacity: .75 })); w.rotation.x = -Math.PI / 2; w.position.x = s * ws / 2; piv.add(w); piv.userData.s = s; g_.add(piv); wings.push(piv); });
    glowC = k === 'butterfly' ? wc : k === 'bee' ? 0xFFE14D : k === 'dragonfly' ? 0x7CC8FF : 0xFFF06A;
  }
  if (k === 'grasshopper') { add(box(.1, .1, .36, MB(0x4CB84A)), 0, .08, 0); add(box(.1, .11, .1, MB(0x3A8F38)), 0, .1, .22); [-1, 1].forEach(s => { const l = add(box(.03, .03, .26, MB(0x2E6E2C)), s * .07, .14, -.08); l.rotation.x = .6; }); glowC = 0x9CFF8A; }
  if (k === 'snail') { add(ell(.14, .8, 1, 1, 0xA0662F), 0, .15, -.03); add(ell(.07, .8, 1, 1, 0xD69A55), .07, .17, -.03); add(box(.1, .06, .42, MB(0xE8D48A)), 0, .03, .02); [-1, 1].forEach(s => add(box(.015, .1, .015, K), s * .03, .1, .22)); glowC = 0xFFE9A8; }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8), new THREE.MeshBasicMaterial({ color: glowC, transparent: true, opacity: k === 'firefly' ? .45 : .2, depthWrite: false })); g_.add(glow);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.65, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); g_.add(hit);
  g_.scale.setScalar(k === 'firefly' ? 1.3 : k === 'ant' ? 1.4 : 1.6); g_.userData = { wings, glow, hit }; return g_;
}
function bugDay() { const M = mg(); if (!M.bugd || M.bugd.d !== today()) M.bugd = { d: today(), got: [] }; return M.bugd; }
function bugsInit(grp) {
  const rnd = mulberry(today().split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 11)), got = bugDay().got;
  const TREES = [[30, 44], [42, 34], [72, 36], [82, 48], [84, 70], [64, 84], [44, 88], [28, 66], [80, 88], [36, 50], [90, 58], [48, 28]], SD = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const leaf = [], trunk = [], ground = [];
  TREES.forEach(([tx, tz]) => { const hh = hMagic(tx, tz); SD.forEach(sd => {
    if (get(tx + sd[0] * 2, hh + 4, tz + sd[1] * 2) && !get(tx + sd[0] * 3, hh + 4, tz + sd[1] * 3)) leaf.push({ p: [tx + .5 + sd[0] * 2.62, hh + 4.55, tz + .5 + sd[1] * 2.62], sd });
    if (get(tx, hh + 2, tz) === B.log && !get(tx + sd[0], hh + 2, tz + sd[1])) trunk.push({ p: [tx + .5 + sd[0] * .62, hh + 2.4, tz + .5 + sd[1] * .62], sd });
  }); });
  for (let t = 0; t < 600 && ground.length < 40; t++) { const x = 14 + Math.floor(rnd() * 84), z = 14 + Math.floor(rnd() * 84), h = hMagic(x, z); if (get(x, h, z) !== B.grass || get(x, h + 1, z)) continue; if (Math.hypot(x - 56, z - 62) < 10 || (x > 49 && x < 63 && z > 34 && z < 48) || Math.hypot(x - 20, z - 93) < 12) continue; ground.push([x + .5, h + 1, z + .5]); }
  const take = (arr, n) => { const out = []; for (let i = 0; i < n && arr.length; i++) out.push(arr.splice(Math.floor(rnd() * arr.length), 1)[0]); return out; };
  const plan = [];
  take(leaf, 4).forEach(s => plan.push({ k: 'ladybug', s, m: 'cling' })); take(leaf, 2).forEach(s => plan.push({ k: 'caterpillar', s, m: 'cling' }));
  take(trunk, 3).forEach(s => plan.push({ k: 'beetle', s, m: 'cling' }));
  take(ground, 3).forEach(p => plan.push({ k: 'butterfly', c: p, m: 'fly', r: 1.6, h: 1.6 }));
  [[46, 52], [66, 54], [62, 70]].forEach(([x, z]) => plan.push({ k: 'bee', c: [x + .5, hMagic(x, z) + 2.6, z + .5], m: 'fly', r: 1.1, h: 0 }));
  take(ground, 2).forEach(p => plan.push({ k: 'grasshopper', c: p, m: 'hop' }));
  take(ground, 3).forEach(p => plan.push({ k: 'snail', c: p, m: 'crawl', when: 'rain' }));
  take(ground, 5).forEach(p => plan.push({ k: 'firefly', c: [p[0], p[1] + 1.2, p[2]], m: 'drift', when: 'night' }));
  plan.forEach((pl, i) => {
    const o = makeBug(pl.k); grp.add(o);
    if (pl.m === 'cling') { const [x, y, z] = pl.s.p, sd = pl.s.sd; o.position.set(x, y, z); if (sd[0]) o.rotation.z = -sd[0] * Math.PI / 2; else o.rotation.x = sd[1] * Math.PI / 2; o.rotation.y = 0; }
    else o.position.set(...(pl.c || [0, 0, 0]));
    const b = Object.assign({ o, id: i, on: !got.includes(i), a: rnd() * 6, hopT: rnd() * 3, vy: 0 }, pl); o.userData.hit.userData.bug = i; bugHits.push(o.userData.hit); bugs.push(b);
  });
}
const bugAvail = b => b.on && (!b.when || (b.when === 'rain' ? env().w === 'rain' : isNight()));
function tickBugs(dt, t) {
  bugs.forEach(b => {
    const vis = bugAvail(b); b.o.visible = vis; if (!vis) return; const o = b.o, ud = o.userData;
    ud.wings.forEach(w => w.rotation.z = w.userData.s * (b.k === 'butterfly' ? Math.sin(t * 12 + b.a) * .9 : Math.sin(t * 40) * .6));
    ud.glow.material.opacity = (b.k === 'firefly' ? .25 : .1) + (Math.sin(t * 2.5 + b.a) + 1) * (b.k === 'firefly' ? .25 : .1);
    if (b.m === 'fly') { b.a += dt * (b.k === 'bee' ? 2.2 : .9); const x = b.c[0] + Math.cos(b.a) * b.r, z = b.c[2] + Math.sin(b.a * (b.k === 'bee' ? 1 : .7)) * b.r; o.position.set(x, b.c[1] + b.h + Math.sin(b.a * 2.3) * .35, z); o.rotation.y = -b.a; }
    if (b.m === 'drift') { b.a += dt * .4; o.position.set(b.c[0] + Math.sin(b.a) * 1.5, b.c[1] + Math.sin(b.a * 1.7) * .5, b.c[2] + Math.cos(b.a * .8) * 1.5); }
    if (b.m === 'hop') { b.hopT -= dt; if (b.hopT <= 0 && b.vy === 0) { b.vy = 3.2; b.hopT = 1.5 + Math.random() * 2.5; b.dir = Math.random() * 6.28; o.rotation.y = b.dir; } if (b.vy !== 0 || o.position.y > b.c[1]) { b.vy -= 9.8 * dt; o.position.y += b.vy * dt; const nx = o.position.x + Math.sin(b.dir) * dt * 1.2, nz = o.position.z + Math.cos(b.dir) * dt * 1.2; if (Math.hypot(nx - b.c[0], nz - b.c[2]) < 3) { o.position.x = nx; o.position.z = nz; } if (o.position.y <= b.c[1]) { o.position.y = b.c[1]; b.vy = 0; } } }
    if (b.m === 'crawl') { b.a += dt * .15; o.position.set(b.c[0] + Math.sin(b.a) * .8, b.c[1], b.c[2] + Math.cos(b.a) * .8); o.rotation.y = b.a + Math.PI / 2; }
  });
  if (wordPop && (wordPopT -= dt) <= 0) { scene.remove(wordPop); wordPop = null; }
  if (wordPop) wordPop.position.set(P_.pos.x, P_.pos.y + 2.9, P_.pos.z);
}
function hitBug() { if (!bugHits.length) return null; const hb = ray.intersectObjects(bugHits, false).find(h => bugAvail(bugs[h.object.userData.bug])); if (!hb || hb.distance > 10) return null; const i = hb.object.userData.bug, bc = ray.ray.origin.distanceTo(bugs[i].o.position), bh = pick(); return (!bh || bh.t >= bc - .5) ? i : null; }   // 블록 너머 곤충은 못 눌러요
function catchBug(i) {
  const b = bugs[i], B_ = BUGS[b.k]; if (!bugAvail(b)) return;
  if (b.o.position.distanceTo(P_.pos) > 9) return say(`${B_.ko}에게 더 가까이 가자!`);
  b.on = false; bugDay().got.push(i); dinc('bug_' + b.k); const bs = bugSeen(), first = !bs.seen[b.k]; bs.seen[b.k] = (bs.seen[b.k] || 0) + 1;
  const M = mg(); if (b.k === 'caterpillar') { g.give('caterpillar', 1); if (!S.gotJar) { S.gotJar = 1; g.give('bugjar', 1); } } else M.bt = (M.bt || 0) + 1;
  g.save(); hud(); paintHot();
  const from = b.o.position.clone(); for (let k = 0; k < 10; k++) puff(from, 'spark'); g.speak(B_.en); sfx('ding');
  let tt = 0; const fly = () => { tt += .04; b.o.position.lerpVectors(from, new THREE.Vector3(P_.pos.x, P_.pos.y + 1.2, P_.pos.z), Math.min(1, tt)); b.o.scale.setScalar(Math.max(.05, 1.6 - tt * 1.4)); if (tt < 1) requestAnimationFrame(fly); else b.o.visible = false; }; fly();
  if (wordPop) scene.remove(wordPop); wordPop = makeLabel(`${B_.en[0].toUpperCase() + B_.en.slice(1)}! · ${B_.pr}`); scene.add(wordPop); wordPopT = 2.8;
  g.toast(`${first ? '📖 도감에 새 곤충! ' : ''}${B_.ko} · ${B_.en} (${B_.pr})${b.k === 'caterpillar' ? ' → 🫙 병에 넣어 키워요' : ` · 🐞 마법 재료 ${M.bt}`}`);
  if (b.k === 'caterpillar' && first) setTimeout(() => dogSay('애벌레다! 🫙 곤충 병을 집에 놓고 넣어 주면 하루하루 자라서 나비가 돼!'), 900);
  else if (!S.seen.bug1) { S.seen.bug1 = 1; g.save(); setTimeout(() => dogSay('곤충을 잡으면 영어 이름을 알려줘! 위쪽 🐞 버튼이 곤충 도감이야'), 900); }
}
function bugBook(back) {
  const bs = bugSeen(), keys = Object.keys(BUGS), n = keys.filter(k => bs.seen[k]).length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📖 곤충 도감 · Bug Book</div><p class="note">찾은 곤충 ${n} / ${keys.length} · 🐞 마법 재료 ${mg().bt || 0} · 🦋 날려 보낸 나비 ${bs.rel || 0}</p>
    <div style="display:grid;grid-template-columns:repeat(${innerWidth < 560 ? 2 : 4},1fr);gap:6px">${keys.map(k => { const B_ = BUGS[k], has = bs.seen[k]; return `<div style="border:3px solid #111;background:${has ? '#FFF8E0' : '#E6E6E6'};padding:6px 4px;text-align:center">${has ? bugImg(k, 52) : `<div style="font-size:40px;height:52px;filter:grayscale(1);opacity:.5">❓</div>`}
      <div style="font:700 18px 'Gowun Dodum'">${has ? B_.en : '???'}</div><div style="font:400 14px Jua">${has ? `${B_.ko} · ${B_.pr}` : B_.where}</div>${has ? `<div class="note">×${has}</div><button class="bk" data-bs="${k}" style="min-height:30px;font-size:14px;padding:1px 8px">🔊 듣기</button>` : ''}</div>`; }).join('')}</div>
    <div class="h2" style="font-size:18px;margin-top:8px">🦋 나비의 한살이 · Life Cycle</div>
    <div style="display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:wrap">${LIFE_ST.map((s_, i) => `${i ? '<b>→</b>' : ''}<button data-ls2="${s_.en}" style="border:2px solid #111;background:#fff;padding:2px 6px;font:400 13px Jua">${bugImg(s_.k, 34)}<br>${s_.en}<br>${s_.pr}</button>`).join('')}</div>
    <div class="nav">${back ? '<button class="bk" id="bbBack">◀ 이전</button>' : ''}<button class="bk g" id="bbOk">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#bbOk').onclick = () => g.closeModal(); if ($('#bbBack')) $('#bbBack').onclick = back;
  document.querySelectorAll('#box [data-bs]').forEach(b_ => b_.onclick = () => g.speak(BUGS[b_.dataset.bs].en));
  document.querySelectorAll('#box [data-ls2]').forEach(b_ => b_.onclick = () => g.speak(b_.dataset.ls2));
}
// 🫙 곤충 병 (가구): 애벌레 → 번데기 → 나비 → 날려 보내면 알 → 다시 애벌레… 하루에 한 단계
const daysSince = d => Math.max(0, Math.round((new Date(today() + 'T00:00') - new Date(d + 'T00:00')) / 864e5));
const jarOf = k => (S.jars || {})[k];
const jarStage = j => j ? Math.min(3, j.s0 + daysSince(j.d)) : -1;
function jarMenu(k, view) {
  const j = jarOf(k), st = jarStage(j);
  if (!j) {
    const has = (S.inv.caterpillar || 0) > 0;
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🫙 곤충 병 · Bug Jar</div><p style="font:400 18px Jua">비어 있어요</p>${has ? `${bugImg('caterpillar', 72)}<p>🐛 애벌레 ${S.inv.caterpillar}마리가 있어요</p>` : '<p class="note">✨ 마법 마을 나뭇잎 위에서 🐛 애벌레를 찾아요</p>'}
      <div class="nav"><button class="bk" id="jrBook">📖 곤충 도감</button>${has ? '<button class="bk g" id="jrPut">🐛 애벌레 넣기 ▶</button>' : '<button class="bk g" id="jrOk">닫기 ▶</button>'}</div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#jrBook').onclick = () => bugBook(() => jarMenu(k));
    if ($('#jrOk')) $('#jrOk').onclick = () => g.closeModal();
    if ($('#jrPut')) $('#jrPut').onclick = () => { S.inv.caterpillar--; (S.jars = S.jars || {})[k] = { s0: 1, d: today(), seen: 1 }; g.save(); fenceDirty = true; paintHot(); g.speak('caterpillar'); jarMenu(k); };
    return;
  }
  const v = view == null ? st : view, s_ = LIFE_ST[v]; j.seen = Math.max(j.seen || 0, st); g.save();
  if (view == null) g.speak(s_.en);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🫙 나비의 한살이</div>
    <div style="display:flex;justify-content:center;gap:4px;margin:4px 0">${LIFE_ST.map((x, i) => `<div style="border:3px solid ${i === v ? '#E0A800' : '#111'};background:${i <= st ? '#FFF8E0' : '#E6E6E6'};padding:2px 4px;min-width:62px;font:400 12px Jua">${i <= st ? bugImg(x.k, 30) : '<div style="font-size:22px;height:30px">❓</div>'}<br>${i <= st ? x.en : i === st + 1 ? '내일!' : '…'}</div>`).join('')}</div>
    ${bugImg(s_.k, 96)}<div style="font:700 34px 'Gowun Dodum'">${s_.en}</div><p style="font:400 20px Jua;margin:0">${s_.ko} · 🗣 ${s_.pr}</p>
    <div class="row"><button class="bk" id="jrHear">🔊 듣기</button></div>
    ${v === st && st < 3 ? `<p class="note">🌙 내일이면 <b>${LIFE_ST[st + 1].en}</b>(${LIFE_ST[st + 1].ko})가 돼요!</p>` : ''}
    ${v === 3 && st === 3 ? '<p style="font:400 18px Jua">🦋 나비가 됐어요! 하늘로 날려 보내 줘요</p>' : ''}
    <div class="nav"><button class="bk" id="jrPrev" ${v <= 0 ? 'disabled' : ''}>◀ 이전</button>${st === 3 && v === 3 ? `<button class="bk y" id="jrFly">🗣 날려 보내기</button>${REGION !== 'forest' && S.forest && S.forest.met ? '<button class="bk b" id="jrBox2">🌸 나비 정원으로</button>' : ''}` : ''}<button class="bk g" id="jrNext" ${v >= st ? 'disabled' : ''}>다음 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#jrHear').onclick = () => g.speak(s_.en);
  $('#jrPrev').onclick = () => { jarMenu(k, v - 1); g.speak(LIFE_ST[v - 1].en); }; $('#jrNext').onclick = () => { jarMenu(k, v + 1); g.speak(LIFE_ST[v + 1].en); };
  if ($('#jrBox2')) $('#jrBox2').onclick = () => {   // 🌸 나비 상자에 담아 깊은 숲 나비 정원으로
    g.give('bfbox', 1); S.jars[k] = { s0: 0, d: today(), seen: 0 }; g.save(); fenceDirty = true; g.closeModal(); hud(); paintHot();
    giftReveal('🦋 나비를 나비 상자에 담았어요!', [{ t: '🌲 깊은 숲 🌸 꽃 언덕의 나비 정원에서 날려 보내요' }, { t: '🥚 병에는 알이 하나 남았어요. 내일은 애벌레가 나와요' }], () => {});
  };
  if ($('#jrFly')) $('#jrFly').onclick = () => {
    g.openModal(`<div class="h2">🦋 날려 보내요</div>${bugImg('butterfly', 80)}<div id="jrBox"></div>`);
    g.sayBox($('#jrBox'), { en: 'Fly away, butterfly!', ko: '', pron: '', id: 'bug' }, { free: true, nextLabel: '◀ 이전', skip: () => jarMenu(k), pass: () => {
      const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus();
      const bs = bugSeen(); bs.rel = (bs.rel || 0) + 1; bs.seen.butterfly = (bs.seen.butterfly || 0) + 1; S.jars[k] = { s0: 0, d: today(), seen: 0 }; g.save(); fenceDirty = true; g.closeModal(); hud();
      const [x, y, z] = k.split(',').map(Number); releaseButterfly(new THREE.Vector3(x + .5, y + .6, z + .5)); sfx('ding'); if (REGION === 'forest') { try { gardenAdd(true); } catch (e) {} }
      setTimeout(() => { g.toast('🦋 나비가 날아가면서 🥚 알을 하나 낳았어요! 내일은 애벌레가 나와요'); dogSay('Bye, butterfly! 🦋'); }, 1200);
    } });
  };
}
// 날려 보낸 나비들: 초원 집 근처를 날아다녀요
const freeBf = [];
function releaseButterfly(from) { const o = makeBug('butterfly'); o.position.copy(from); scene.add(o); freeBf.push({ o, c: from.clone(), a: Math.random() * 6, up: 1.8 }); }
function initFreeButterflies() { const n = Math.min(6, bugSeen().rel || 0); for (let i = 0; i < n; i++) { const c = new THREE.Vector3(CX + .5 + Math.cos(i * 1.3) * 7, BASE + 1, CZ + .5 + Math.sin(i * 1.3) * 7); const o = makeBug('butterfly'); scene.add(o); freeBf.push({ o, c, a: i, up: 1.8 }); } }
function tickFreeBf(dt) {
  if (!freeBf.length) return; const t = performance.now() / 1000;
  freeBf.forEach(f => { f.a += dt * .8; f.o.position.set(f.c.x + Math.cos(f.a) * 2.2, f.c.y + f.up + Math.sin(f.a * 2.1) * .5, f.c.z + Math.sin(f.a * .7) * 2.2); f.o.rotation.y = -f.a; f.o.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 12 + f.a) * .9); });
}
function jarNotice() {   // 하루가 지나 자랐으면 룽지가 알려줘요
  Object.entries(S.jars || {}).forEach(([k, j]) => { const st = jarStage(j); if (st > (j.seen || 0)) setTimeout(() => dogSay(`🫙 병 속을 봐! ${LIFE_ST[st].ko}(${LIFE_ST[st].en})가 됐어!`), 2500); });
}

// ───────── 🧪 물약 수업 · 🦉 부엉이 우편 ─────────
const dinc = (k, n = 1) => { const d = g.day(); d.cnt = d.cnt || {}; d.cnt[k] = (d.cnt[k] || 0) + n; g.save(); };
const dc = k => ((g.day().cnt || {})[k] || 0);
const INGR = { berry: { en: 'red berry', pl: 'red berries', ko: '빨간 열매', c: '#E5333D' }, leaf: { en: 'blue leaf', pl: 'blue leaves', ko: '파란 잎', c: '#3F8FE0' }, flower: { en: 'yellow flower', pl: 'yellow flowers', ko: '노란 꽃', c: '#FFD93D' }, mush: { en: 'green mushroom', pl: 'green mushrooms', ko: '초록 버섯', c: '#4CB84A' }, crystal: { en: 'purple crystal', pl: 'purple crystals', ko: '보라 수정', c: '#B06BD8' }, feather: { en: 'white feather', pl: 'white feathers', ko: '하얀 깃털', c: '#F4F1EA' } };
const NUM3 = ['', 'one', 'two', 'three'];
const POTIONS = { jump: { ko: '점프 물약', en: 'jump potion', c: '#6CD46A', fx: '1분 동안 높이 점프!' }, speed: { ko: '스피드 물약', en: 'speed potion', c: '#4FA3F7', fx: '1분 동안 빨리 달려요!' }, glow: { ko: '반짝 물약', en: 'glow potion', c: '#C77DFF', fx: '1분 동안 몸에서 빛이 나요!' }, grow: { ko: '쑥쑥 물약', en: 'grow potion', c: '#FFD93D', fx: '근처 밭 작물이 쑥 자라요!' } };
const ingrIconC = {};
function ingrIcon(k) {
  if (ingrIconC[k]) return ingrIconC[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d'), P = (c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, c = INGR[k].c;
  if (k === 'berry') { [[3, 6], [8, 5], [6, 9]].forEach(([a, b]) => { P(c, a, b, 5, 5); P('#fff', a + 1, b + 1, 1, 1); }); P('#4CB84A', 7, 2, 3, 3); }
  if (k === 'leaf') { P(c, 4, 3, 8, 10); P(c, 6, 1, 4, 2); P('#1F5FA8', 7, 3, 2, 12); }
  if (k === 'flower') { [[6, 1], [1, 6], [11, 6], [6, 11]].forEach(([a, b]) => P(c, a, b, 4, 4)); P('#E08A00', 6, 6, 4, 4); }
  if (k === 'mush') { P(c, 2, 3, 12, 5); P('#fff', 5, 4, 2, 2); P('#fff', 10, 5, 2, 2); P('#F4EEDC', 6, 8, 4, 7); }
  if (k === 'crystal') { P(c, 6, 1, 4, 14); P(c, 3, 5, 3, 8); P(c, 10, 4, 3, 9); P('#E8D0FF', 7, 2, 1, 6); }
  if (k === 'feather') { P('#9A9A9A', 3, 13, 2, 2); for (let i = 0; i < 10; i++) P(c, 4 + i, 12 - i, 3, 3); P('#C8C8C8', 5, 11, 8, 1); }
  return ingrIconC[k] = cv.toDataURL();
}
function potionRecipe() {   // 날짜마다 바뀌는 오늘의 레시피 (마법 레벨이 오르면 길어져요)
  const rnd = mulberry(today().split('').reduce((a, c) => a * 37 + c.charCodeAt(0) | 0, 5) + (g.TEST ? Math.floor(performance.now()) : 0));
  const lv = mgLevel(), nAdd = 2 + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0), kinds = Object.keys(INGR).sort(() => rnd() - .5).slice(0, nAdd), steps = [];
  kinds.forEach((k, i) => { const n = 1 + Math.floor(rnd() * 3), I = INGR[k]; steps.push({ t: 'add', k, n, en: `${i % 2 ? 'Add' : 'Put in'} ${NUM3[n]} ${n > 1 ? I.pl : I.en}.`, ko: `${I.ko} ${n}개 넣기` }); });
  const s = 2 + Math.floor(rnd() * 2); steps.push({ t: 'stir', n: s, en: `Stir it ${NUM3[s]} times!`, ko: `🥄 국자로 ${s}번 젓기` });
  return { steps, type: ['jump', 'speed', 'glow', 'grow'][Math.floor(rnd() * 4)] };
}
const mixHex = cols => { if (!cols.length) return '#6A5A8A'; const s = [0, 0, 0]; cols.forEach(h => { const n = parseInt(h.slice(1), 16); s[0] += n >> 16; s[1] += (n >> 8) & 255; s[2] += n & 255; }); return '#' + s.map(v => Math.round(v / cols.length).toString(16).padStart(2, '0')).join(''); };
function potionClass() {
  const M = mg();
  if (M.pot === today() && !g.TEST) {
    lspeak('Great job!');
    return g.openModal(`<button class="bk close" data-c="1">✕</button>${lunaTop()}<div class="h2">🧪 오늘 물약 수업 끝!</div><p style="font:400 20px Jua">내일 새 레시피로 또 만들어요 🌙</p><div class="nav"><button class="bk g" id="pcOk">확인 ▶</button></div>`), document.querySelector('#box [data-c]').onclick = $('#pcOk').onclick = () => g.closeModal();
  }
  const R_ = potionRecipe(); let si = 0, cnt = 0, miss = 0; const pot = [];
  lspeak('Welcome to potion class! Listen carefully!');
  const paint = (flash) => {
    const st = R_.steps[si];
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🧪 물약 수업 · Potion Class</div>
      <p class="note">${si + 1} / ${R_.steps.length} 단계 · 👂 루나의 말을 듣고 따라 해요</p>
      <div class="row"><button class="bk y" id="pcHear" style="font-size:20px">🔊 다시 듣기</button></div>
      <div style="min-height:52px">${miss >= 1 ? `<div class="en" style="font-size:24px">"${g.esc(st.en)}"</div>` : ''}${miss >= 2 ? `<p style="font:400 17px Jua;margin:0;color:#8A4A10">💡 ${st.ko}</p>` : ''}</div>
      <div style="position:relative;width:150px;height:110px;margin:4px auto">
        <div style="position:absolute;left:10px;right:10px;top:8px;height:34px;border-radius:50%;background:${mixHex(pot)};box-shadow:0 0 18px ${mixHex(pot)};transition:background .4s"></div>
        <div style="position:absolute;left:0;right:0;top:20px;bottom:0;background:#2B2B33;border-radius:0 0 60px 60px;border:4px solid #111"></div>
        <div style="position:absolute;left:0;right:0;bottom:6px;text-align:center;color:#FFE14D;font:400 15px Jua">${st.t === 'stir' ? '🥄'.repeat(cnt) : '●'.repeat(cnt)}</div></div>
      <div style="display:grid;grid-template-columns:repeat(${innerWidth < 560 ? 3 : 6},1fr);gap:6px;margin-top:6px">${Object.keys(INGR).map(k => `<button class="bk" data-ig="${k}" style="min-height:76px;padding:2px;font:700 13px 'Gowun Dodum'"><img src="${ingrIcon(k)}" style="width:40px;height:40px;image-rendering:pixelated"><br>${INGR[k].en}</button>`).join('')}</div>
      <div class="row" style="margin-top:6px"><button class="bk b" id="pcStir" style="font-size:22px;min-width:180px">🥄 Stir! 젓기</button></div>
      ${flash ? `<p style="font:400 18px Jua;color:#C0392B;margin:2px">${flash}</p>` : ''}`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal();
    $('#pcHear').onclick = () => lspeak(st.en);
    const wrong = () => { miss++; g.wordSay('Oops!'); paint(miss === 1 ? '앗, 다시 들어 봐요! 이제 글자도 보여요' : '힌트를 보고 해 봐요!'); setTimeout(() => lspeak(st.en), 500); };
    const good = () => { cnt++; sfx('pop'); if (cnt >= st.n) { si++; cnt = 0; miss = 0; if (si >= R_.steps.length) return finish(); paint(); setTimeout(() => lspeak(R_.steps[si].en), 450); } else paint(); };
    document.querySelectorAll('#box [data-ig]').forEach(b => b.onclick = () => { if (st.t === 'add' && b.dataset.ig === st.k) { pot.push(INGR[st.k].c); good(); } else wrong(); });
    $('#pcStir').onclick = () => { if (st.t === 'stir') good(); else wrong(); };
  };
  const finish = () => {
    const P = POTIONS[R_.type];
    g.openModal(`<div class="h2">🧪 마지막 주문!</div><div style="width:90px;height:90px;margin:0 auto;border-radius:50%;background:${mixHex(pot)};box-shadow:0 0 30px ${mixHex(pot)}"></div><div id="pcBox"></div>`);
    g.sayBox($('#pcBox'), { en: 'Bubble, bubble!', ko: '', pron: '', id: 'potion' }, { free: true, nextLabel: '◀ 이전', skip: () => g.closeModal(), pass: () => {
      const M2 = mg(); M2.pot = today(); g.give('potion_' + R_.type, 1); dinc('potion'); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); paintHot(); sfx('ding');
      if (cauldron) cauldron.children[1].material.color.set(mixHex(pot));
      for (let i = 0; i < 16; i++) puff(new THREE.Vector3(57.5, BASE + 2, 45), 'spark');
      lspeak('Your potion is ready!'); mgXP(2, '물약 수업'); addHP(3, '물약 수업');
      setTimeout(() => giftReveal(`🧪 ${P.ko} 완성!`, [{ t: `${P.en} · ${P.fx}`, img: g.img('potion_' + R_.type) }, { t: '🎒 더보기 → 🧰 기타에서 골라 화면을 톡 하면 마셔요' }]), 600);
    } });
  };
  paint(); setTimeout(() => lspeak(R_.steps[0].en), 2600);
}
// 물약 마시기 (1분 효과)
let potFx = { k: null, t: 0 };
const potionOn = k => potFx.k === k && potFx.t > 0;
function drinkPotion(id) {
  const k = id.slice(7), P = POTIONS[k]; if (!P) return;
  S.inv[id]--; g.save(); paintHot(); sfx('pop'); g.speak(P.en);
  for (let i = 0; i < 14; i++) puff(new THREE.Vector3(P_.pos.x, P_.pos.y + 1, P_.pos.z), 'spark');
  if (k === 'grow') { const sp = SPELLS.find(s_ => s_.id === 'grow'); const near = MEADOW ? Object.keys(S.crops3d || {}).filter(c => { const [x, , z] = c.split(',').map(Number); return Math.hypot(x + .5 - P_.pos.x, z + .5 - P_.pos.z) < 10 && cropStage(c) < 3; }) : [];
    if (!near.length) return say('🌱 밭 가까이에서 마셔야 작물이 자라요! (물약은 사라졌어요)');
    near.forEach(c => { const [x, y, z] = c.split(',').map(Number), per = Math.max(.1, R().cropMin) * 60 * (nearWater(x, y - 1, z) ? .5 : 1); S.crops3d[c].t -= per * 1000; drawCrop(c); }); g.save(); return say(`🌱 작물 ${near.length}개가 쑥쑥!`); }
  potFx = { k, t: 60 }; if (k === 'glow') lightT = 60;
  say(`${P.ko}! ${P.fx}`);
}
function tickPotion(dt) {
  if (potFx.t <= 0) return; potFx.t -= dt;
  if (Math.random() < dt * 6) puff(new THREE.Vector3(P_.pos.x, P_.pos.y + .3 + Math.random() * 1.4, P_.pos.z), potFx.k === 'glow' ? 'spark' : 'smoke');
  if (potFx.t <= 0) { say('물약 효과가 끝났어요'); potFx.k = null; }
}
// 🦉 부엉이 우편: 하루 첫 접속에 편지 한 통 · 미션 · 끝내면 선물
const magicOpen = () => { const r = regionOf('magic'); return r.built && regionOpen(r); };
const OWL_MS = [
  { id: 'ladybug', ch: [['Please find', '찾아 줘'], ['three ladybugs', '무당벌레 세 마리를'], ['today.', '오늘']], n: 3, en: 'Please find three ladybugs today.', ko: '오늘 무당벌레 세 마리를 찾아 줘.', ok: magicOpen, p: () => dc('bug_ladybug') },
  { id: 'butterfly', ch: [['Please find', '찾아 줘'], ['two butterflies', '나비 두 마리를'], ['today.', '오늘']], n: 2, en: 'Please find two butterflies today.', ko: '오늘 나비 두 마리를 찾아 줘.', ok: magicOpen, p: () => dc('bug_butterfly') },
  { id: 'bee', ch: [['Please find', '찾아 줘'], ['two bees', '벌 두 마리를'], ['today.', '오늘']], n: 2, en: 'Please find two bees today.', ko: '오늘 벌 두 마리를 찾아 줘.', ok: magicOpen, p: () => dc('bug_bee') },
  { id: 'potion', ch: [['Please make', '만들어 줘'], ['a magic potion', '마법 물약 하나를'], ['today.', '오늘']], n: 1, en: 'Please make a magic potion today.', ko: '오늘 마법 물약을 하나 만들어 줘.', ok: magicOpen, p: () => dc('potion') },
  { id: 'train', ch: [['Please ride', '타 줘'], ['the tense train', '시제 기차를'], ['today.', '오늘']], n: 1, en: 'Please ride the tense train today.', ko: '오늘 시제 기차를 타 줘.', ok: () => true, p: () => dc('train') },
  { id: 'wear', ch: [['Please wear', '입어 줘'], ['something new', '새로운 무언가를'], ['today.', '오늘']], n: 1, en: 'Please wear something new today.', ko: '오늘 새 옷으로 갈아입어 줘.', ok: () => true, p: () => dc('wear') },
  { id: 'hair', ch: [['Please try', '해 봐'], ['a new hairstyle', '새 머리 모양을'], ['today.', '오늘']], n: 1, en: 'Please try a new hairstyle today.', ko: '오늘 새 머리 모양을 해 봐.', ok: () => true, p: () => dc('hair') },
  { id: 'cook', ch: [['Please cook', '요리해 줘'], ['something yummy', '맛있는 무언가를'], ['today.', '오늘']], n: 1, en: 'Please cook something yummy today.', ko: '오늘 맛있는 요리를 하나 해 줘.', ok: () => true, p: () => dc('cook') },
  { id: 'dog', ch: [['Please help', '도와줘'], ['Rungji', '룽지를'], ['today.', '오늘']], n: 1, en: 'Please help Rungji today.', ko: '오늘 룽지의 부탁을 들어줘.', ok: () => true, p: () => (todayReq().q.done ? 1 : 0) },
  { id: 'test', get ch() { return g.etest.letter().ch; }, get en() { return g.etest.letter().en; }, n: 1, ko: '오늘 훈련장 연습', ok: () => false, p: () => (g.train.isDone() ? 1 : 0) }   // 📝 테스트 D-3 편지 (훈련장 끝내면 미션 완료)
];
const letterToday = () => (S.letters || []).find(l => l.d === today());
const owlM = id => OWL_MS.find(m => m.id === id);
function newLetter() {
  const prev = (S.letters || []).slice(-1)[0], pool = OWL_MS.filter(m => m.ok() && (!prev || prev.id !== m.id));
  if (g.etest) { const n = g.etest.daysTo(), nx = g.etest.nextDate(); if (n >= 1 && n <= 3 && !(S.letters || []).some(l => l.id === 'test' && l.tn === nx)) { const L = { d: today(), id: 'test', tn: nx, done: 0, paid: 0 }; (S.letters = S.letters || []).push(L); if (S.letters.length > 40) S.letters.shift(); g.save(); return L; } }
  const rnd = mulberry(today().split('').reduce((a, c) => a * 41 + c.charCodeAt(0) | 0, 3)), m = pool[Math.floor(rnd() * pool.length)];
  const L = { d: today(), id: m.id, done: 0, paid: 0 }; (S.letters = S.letters || []).push(L); if (S.letters.length > 40) S.letters.shift(); g.save(); return L;
}
let owlP = null, owlState = null, owlWait = 6, owlChk = 0;
function makeOwl(bc = 0x8A5A2B, lc = 0xE8D2A8) {
  const o = new THREE.Group(), br = lam(bc), lt = lam(lc), MB = c => new THREE.MeshBasicMaterial({ color: c });
  const body = box(.5, .6, .42, br); body.position.y = .3; const belly = box(.36, .4, .02, lt); belly.position.set(0, .25, .22);
  const head = box(.5, .36, .42, br); head.position.y = .76; [-1, 1].forEach(s => { const e = box(.14, .14, .02, MB(0xFFFFFF)); e.position.set(s * .12, .8, .22); const p = box(.07, .07, .02, MB(0x1A1A2A)); p.position.set(s * .12, .8, .235); const t = box(.08, .14, .08, br); t.position.set(s * .2, 1.0, 0); o.add(e, p, t); });
  const beak = box(.07, .08, .06, lam(0xF0A030)); beak.position.set(0, .7, .24);
  const env_ = box(.42, .28, .04, MB(0xFFF8E7)); env_.position.set(0, -.06, .1); const seal = box(.08, .08, .02, MB(0xE5333D)); seal.position.set(0, -.06, .125);
  const wings = [-1, 1].map(s => { const piv = new THREE.Group(); const w = box(.08, .45, .34, br); w.position.set(s * .04, -.2, 0); piv.add(w); piv.position.set(s * .27, .55, 0); piv.userData.s = s; o.add(piv); return piv; });
  o.add(body, belly, head, beak, env_, seal); o.userData = { wings, env: [env_, seal] }; o.scale.setScalar(1.3); return o;
}
function owlArrive(reward) {
  if (owlP) return; owlP = mg().pet ? makeOwl(petCol().c, petCol().l) : makeOwl(); scene.add(owlP); sfx('whoosh');
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), to = new THREE.Vector3(P_.pos.x + fx * 2.2, P_.pos.y + 2.2, P_.pos.z + fz * 2.2), from = to.clone().add(new THREE.Vector3(-fz * 14, 9, fx * 14 - 4));
  owlP.position.copy(from); owlState = { ph: 'in', t: 0, from, to, reward };
  if (!reward) setTimeout(() => dogSay('부엉이가 편지를 가져왔어! 🦉✉️'), 600);
}
function tickOwl(dt) {
  if ((owlChk -= dt) <= 0) {
    owlChk = 1;
    const L = letterToday(), free = worldOpen() && !ghostOn() && !document.querySelector('#box.show, .modal.show') && !g.paused && !lifeCur && !magic;
    if (!L && free && !owlP && (owlWait -= 1) <= 0) { newLetter(); owlArrive(false); }
    if (L && !L.done) { const m = owlM(L.id); if (m && m.p() >= m.n) { L.done = 1; g.save(); hud(); } }
    if (L && L.done && !L.paid && free && !owlP) { owlArrive(true); }
  }
  if (!owlP) return; const s = owlState, t = performance.now() / 1000; s.t += dt;
  owlP.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 14) * .7);
  if (s.ph === 'in') { const k = Math.min(1, s.t / 2.4), e = 1 - Math.pow(1 - k, 2); owlP.position.lerpVectors(s.from, s.to, e); owlP.lookAt(P_.pos.x, owlP.position.y, P_.pos.z); if (k >= 1) { s.ph = 'drop'; s.t = 0; } }
  else if (s.ph === 'drop') { owlP.position.y = s.to.y + Math.sin(s.t * 4) * .1; if (s.t > .8 && !g.paused && !document.querySelector('#modal.on')) {   /* 다른 창이 열려 있으면 닫힐 때까지 기다려요 */ s.ph = 'out'; s.t = 0; owlP.userData.env.forEach(e => e.visible = false); sfx('ding'); s.reward ? owlReward() : letterOpen(letterToday()); } }
  else { owlP.position.add(new THREE.Vector3(0, dt * 4, 0)).add(s.from.clone().sub(s.to).normalize().multiplyScalar(dt * 7)); if (s.t > 2.5) { scene.remove(owlP); owlP = null; } }
}
function letterText(L) { const m = owlM(L.id); return { en: m.en, ko: m.ko }; }
function letterOpen(L, back) {
  if (!L) return; const m = owlM(L.id); let kor = false; const prog = Math.min(m.n, m.p()), isToday = L.d === today();
  const read = () => lspeak(`Dear Jio. ${m.en} Love, Luna.`);
  const chunk = (e, k_, fs) => `<span data-ck="${g.esc(e)}" style="display:inline-block;vertical-align:top;cursor:pointer;margin:2px 3px;padding:${kor ? '2px 5px' : '0'};${kor ? 'border:2px dashed #C9A227;border-radius:6px;background:#FFFDF4;' : ''}text-align:center"><span style="font:700 ${fs}px 'Gowun Dodum'">${g.esc(e)}</span>${kor ? `<br><span style="font:400 15px Jua;color:#8A4A10">${k_}</span>` : ''}</span>`;
  const paint = () => {
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🦉 부엉이 편지 ${isToday ? '· 오늘' : '· ' + L.d.slice(5).replace('-', '/')}</div>
      <div style="background:#FFF8E7;border:4px solid #C9A227;border-radius:8px;padding:14px 16px;text-align:left;max-width:460px;margin:0 auto;box-shadow:4px 4px 0 rgba(0,0,0,.2)">
        <div>${chunk('Dear Jio,', '지오에게', 22)}</div>
        <div style="margin:10px 0 10px 12px;line-height:1.35">${m.ch.map(([e, k_]) => chunk(e, k_, 26)).join(' ')}</div>
        <div style="text-align:right">${chunk('Love,', '사랑을 담아', 20)} ${chunk('Luna', '루나가', 20)} 🦉</div></div>
      <p class="note" style="margin:4px">👆 덩어리를 톡 하면 그 부분만 들려줘요</p>
      <div class="row"><button class="bk y" id="ltHear">🔊 읽어 주기</button><button class="bk" id="ltKo">${kor ? '🙈 직독직해 숨기기' : '🔍 직독직해'}</button></div>
      ${isToday ? `<p style="font:400 19px Jua">${L.done ? '✅ 미션 완료!' + (L.paid ? ' 선물도 받았어요 🎁' : ' 부엉이가 선물을 가져올 거예요 🎁') : `🎯 오늘의 미션 ${prog} / ${m.n}`}</p>` : `<p class="note">${L.done ? '✅ 완료한 미션' : '지난 편지'}</p>`}
      <div class="nav"><button class="bk" id="ltBox">◀ 📬 편지함</button><button class="bk g" id="ltOk">확인 ▶</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#ltOk').onclick = () => back ? back() : g.closeModal();
    $('#ltHear').onclick = read; document.querySelectorAll('#box [data-ck]').forEach(c => c.onclick = () => g.speak(c.dataset.ck.replace(/[.,]/g, ''))); $('#ltKo').onclick = () => { kor = !kor; paint(); }; $('#ltBox').onclick = () => letterBox();
  };
  paint(); if (isToday && !L.read) { L.read = 1; g.save(); } setTimeout(read, 300);
}
function owlReward() {
  const L = letterToday(); if (!L || L.paid) return; L.paid = 1; g.give('emerald', 2); g.save(); paintHot(); hud();
  lspeak('Great job, Jio!');
  giftReveal('🦉 Great job, Jio!', [{ t: `${owlM(L.id).ko.replace('오늘 ', '').replace(/ 줘\.|봐\.|어\.$/, '')} 미션 완료!` }, { t: '에메랄드 2개 선물', img: g.img('emerald') }]);
}
function letterBox() {
  const Ls = (S.letters || []).slice().reverse();
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📬 편지함</div>
    <div style="display:flex;flex-direction:column;gap:6px;max-width:460px;margin:0 auto">${Ls.length ? Ls.map((L, i) => `<button class="bk" data-lt="${i}" style="text-align:left;font:700 16px 'Gowun Dodum';min-height:46px">${L.done ? '✅' : '✉️'} ${L.d.slice(5).replace('-', '/')} · ${g.esc(owlM(L.id).en)}</button>`).join('') : '<p class="note">아직 편지가 없어요</p>'}</div>
    <div class="nav"><button class="bk g" id="lbOk">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#lbOk').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-lt]').forEach(b => b.onclick = () => letterOpen(Ls[+b.dataset.lt], letterBox));
}

function setTemp(x, y, z, v) { setRaw(x, y, z, v); delete VS()[x + ',' + y + ',' + z]; dirty(x, z); relightAt(x, z); }   // 저장하지 않는 변화 (보물 상자 · 비밀 책장)
// ───────── 🗝 마법 마을 보물찾기 · 📜 단서 · 🗺 지도 조각 · 🕳 비밀 지하 통로 ─────────
// 직독직해 카드: 영어 덩어리 + (🔍 누르면) 뜻. 덩어리를 톡 하면 그 부분만 들려줘요
function chunkHTML(ch, kor, fs = 26) {
  return ch.map(([e, k]) => `<span data-ck="${g.esc(e)}" style="display:inline-block;vertical-align:top;cursor:pointer;margin:2px 3px;padding:${kor ? '2px 5px' : '0'};${kor ? 'border:2px dashed #C9A227;border-radius:6px;background:#FFFDF4;' : ''}text-align:center"><span style="font:700 ${fs}px 'Gowun Dodum'">${g.esc(e)}</span>${kor ? `<br><span style="font:400 15px Jua;color:#8A4A10">${k}</span>` : ''}</span>`).join(' ');
}
function bindChunks() { document.querySelectorAll('#box [data-ck]').forEach(c => c.onclick = () => g.speak(c.dataset.ck.replace(/[.,!?]/g, ''))); }
// 🔍 대화 직독직해: 영어 덩어리 + 우리말 뜻 (처음엔 숨김, 덩어리를 톡 하면 소리)
const DLG = {"Hi Jio! How are you doing?": [["Hi Jio!", "안녕 지오!"], ["How are you doing?", "어떻게 지내?"]], "Good to see you, Jio! How are you today?": [["Good to see you, Jio!", "만나서 반가워, 지오!"], ["How are you", "너는 어때"], ["today?", "오늘"]], "Hey Jio! How's it going?": [["Hey Jio!", "안녕 지오!"], ["How's it going?", "어떻게 지내?"]], "Good evening, Jio! How are you doing?": [["Good evening, Jio!", "좋은 저녁이야, 지오!"], ["How are you doing?", "어떻게 지내?"]], "Good morning, Jio! How are you today?": [["Good morning, Jio!", "좋은 아침이야, 지오!"], ["How are you", "너는 어때"], ["today?", "오늘"]], "I'm good, thanks!": [["I'm good,", "나는 좋아,"], ["thanks!", "고마워!"]], "That's great!": [["That's great!", "잘됐다!"]], "I'm great! How about you?": [["I'm great!", "나는 아주 좋아!"], ["How about you?", "너는 어때?"]], "I'm great too, thanks for asking!": [["I'm great too,", "나도 아주 좋아,"], ["thanks for asking!", "물어봐 줘서 고마워!"]], "I'm a little tired.": [["I'm", "나는"], ["a little tired.", "조금 피곤해"]], "Oh no! Let's take it easy today.": [["Oh no!", "저런!"], ["Let's take it easy", "쉬엄쉬엄 하자"], ["today.", "오늘은"]], "What's your favorite food?": [["What's", "무엇이니"], ["your favorite food?", "네가 제일 좋아하는 음식은"]], "I like bread.": [["I like", "나는 좋아해"], ["bread.", "빵을"]], "I like apples.": [["I like", "나는 좋아해"], ["apples.", "사과를"]], "I like cake.": [["I like", "나는 좋아해"], ["cake.", "케이크를"]], "Yum! I like that too!": [["Yum!", "냠!"], ["I like that too!", "나도 그거 좋아해!"]], "What's your favorite color?": [["What's", "무엇이니"], ["your favorite color?", "네가 제일 좋아하는 색은"]], "I like pink.": [["I like", "나는 좋아해"], ["pink.", "분홍색을"]], "I like blue.": [["I like", "나는 좋아해"], ["blue.", "파란색을"]], "I like purple.": [["I like", "나는 좋아해"], ["purple.", "보라색을"]], "My favorite color is yellow, like sunflowers!": [["My favorite color", "내가 제일 좋아하는 색은"], ["is yellow,", "노란색이야,"], ["like sunflowers!", "해바라기처럼!"]], "Do you like animals?": [["Do you like", "너는 좋아하니"], ["animals?", "동물을"]], "Yes, I love dogs!": [["Yes,", "응,"], ["I love", "나는 정말 좋아해"], ["dogs!", "강아지를"]], "Yes, I like cats.": [["Yes,", "응,"], ["I like", "나는 좋아해"], ["cats.", "고양이를"]], "I like pigs.": [["I like", "나는 좋아해"], ["pigs.", "돼지를"]], "Me too! I have two sheep.": [["Me too!", "나도!"], ["I have", "나는 있어"], ["two sheep.", "양 두 마리가"]], "What did you do today?": [["What did you do", "뭐 했어"], ["today?", "오늘"]], "I went to school.": [["I went", "나는 갔어"], ["to school.", "학교에"]], "I studied English.": [["I studied", "나는 공부했어"], ["English.", "영어를"]], "I played with my dog.": [["I played", "나는 놀았어"], ["with my dog.", "내 강아지랑"]], "Sounds fun!": [["Sounds fun!", "재밌었겠다!"]], "What are you building these days?": [["What are you building", "뭘 짓고 있어"], ["these days?", "요즘"]], "I'm building a house.": [["I'm building", "나는 짓고 있어"], ["a house.", "집을"]], "I'm building a fence.": [["I'm building", "나는 짓고 있어"], ["a fence.", "울타리를"]], "I'm making a farm.": [["I'm making", "나는 만들고 있어"], ["a farm.", "농장을"]], "Wow, that's so cool!": [["Wow,", "와,"], ["that's so cool!", "정말 멋지다!"]], "What do you want to do tomorrow?": [["What do you want to do", "뭘 하고 싶어"], ["tomorrow?", "내일"]], "I want to plant flowers.": [["I want to plant", "나는 심고 싶어"], ["flowers.", "꽃을"]], "I want to build a house.": [["I want to build", "나는 짓고 싶어"], ["a house.", "집을"]], "I want to play with you.": [["I want to play", "나는 놀고 싶어"], ["with you.", "너랑"]], "Let's do it together!": [["Let's do it", "그거 하자"], ["together!", "같이"]], "Do you like winter?": [["Do you like", "너는 좋아하니"], ["winter?", "겨울을"]], "Yes, I love snow!": [["Yes,", "응,"], ["I love", "나는 정말 좋아해"], ["snow!", "눈을"]], "No, it's too cold.": [["No,", "아니,"], ["it's too cold.", "너무 추워"]], "I like summer more.": [["I like summer", "나는 여름이 좋아"], ["more.", "더"]], "I like spring. Flowers bloom in spring!": [["I like spring.", "나는 봄이 좋아."], ["Flowers bloom", "꽃이 피거든"], ["in spring!", "봄에는"]], "Can you help me with my garden?": [["Can you help me", "나 좀 도와줄래"], ["with my garden?", "내 정원 일을"]], "Sure, I can help!": [["Sure,", "물론이지,"], ["I can help!", "도와줄 수 있어!"]], "Of course!": [["Of course!", "당연하지!"]], "Thank you! You're so kind.": [["Thank you!", "고마워!"], ["You're so kind.", "너는 정말 친절해"]], "See you tomorrow, Jio!": [["See you", "또 보자"], ["tomorrow, Jio!", "내일, 지오!"]], "See you tomorrow!": [["See you", "또 보자"], ["tomorrow!", "내일"]], "Bye, Jenny!": [["Bye, Jenny!", "안녕, 제니!"]], "Good night, Jio! Sweet dreams!": [["Good night, Jio!", "잘 자, 지오!"], ["Sweet dreams!", "좋은 꿈 꿔!"]], "Good night, Jenny!": [["Good night, Jenny!", "잘 자, 제니!"]], "Good night!": [["Good night!", "잘 자!"]], "How's the weather today?": [["How's the weather", "날씨가 어때"], ["today?", "오늘"]], "It's sunny.": [["It's sunny.", "날씨가 맑아"]], "Yes! It's a beautiful day!": [["Yes!", "맞아!"], ["It's a beautiful day!", "정말 좋은 날이야!"]], "It's cloudy.": [["It's cloudy.", "구름이 꼈어"]], "Yes, it's a little gray today.": [["Yes,", "맞아,"], ["it's a little gray", "조금 흐려"], ["today.", "오늘은"]], "It's raining.": [["It's raining.", "비가 와"]], "Yes! Let's stay dry!": [["Yes!", "맞아!"], ["Let's stay dry!", "비 맞지 말자!"]], "It's snowing.": [["It's snowing.", "눈이 와"]], "Yes! Let's make a snowman!": [["Yes!", "맞아!"], ["Let's make", "만들자"], ["a snowman!", "눈사람을"]], "Hi! I'm Jenny. I just moved here. What's your name?": [["Hi!", "안녕!"], ["I'm Jenny.", "나는 제니야."], ["I just moved", "나 막 이사 왔어"], ["here.", "여기로"], ["What's your name?", "네 이름은 뭐야?"]], "I'm Jio. Nice to meet you!": [["I'm Jio.", "나는 지오야."], ["Nice to meet you!", "만나서 반가워!"]], "Nice to meet you too, Jio!": [["Nice to meet you", "만나서 반가워"], ["too, Jio!", "나도, 지오!"]], "Hi Jenny! My name is Jio.": [["Hi Jenny!", "안녕 제니!"], ["My name is Jio.", "내 이름은 지오야"]], "I love flowers and animals. Do you want to be friends?": [["I love", "나는 정말 좋아해"], ["flowers and animals.", "꽃과 동물을"], ["Do you want", "너 하고 싶니"], ["to be friends?", "친구가 되는 걸"]], "Yes! Let's be friends!": [["Yes!", "응!"], ["Let's be friends!", "친구 하자!"]], "Yay! We are friends now!": [["Yay!", "야호!"], ["We are friends", "우리는 친구야"], ["now!", "이제"]], "Sure! I love animals too.": [["Sure!", "좋아!"], ["I love animals too.", "나도 동물을 정말 좋아해"]], "I'm so happy we're friends!": [["I'm so happy", "나는 정말 기뻐"], ["we're friends!", "우리가 친구라서"]], "Me too!": [["Me too!", "나도!"]], "This is for you. It's my favorite flowerpot!": [["This is for you.", "이건 너를 위한 거야."], ["It's my favorite flowerpot!", "내가 제일 좋아하는 화분이야!"]], "Thank you so much!": [["Thank you so much!", "정말 고마워!"]], "Let's plant flowers together!": [["Let's plant flowers", "꽃을 심자"], ["together!", "같이"]], "Okay, let's go!": [["Okay,", "좋아,"], ["let's go!", "가자!"]], "Sounds great!": [["Sounds great!", "좋아!"]], "You're my best friend, Jio!": [["You're my best friend,", "너는 내 단짝 친구야,"], ["Jio!", "지오!"]], "You're my best friend too!": [["You're my best friend too!", "너도 내 단짝 친구야!"]], "I made a potion!": [["I made", "나는 만들었어"], ["a potion!", "물약을"]], "What color is it?": [["What color is it?", "그건 무슨 색이야?"]], "Can I see it?": [["Can I see it?", "그거 봐도 돼?"]], "It's green and bubbly!": [["It's green", "초록색이고"], ["and bubbly!", "보글보글해!"]], "Do you like magic?": [["Do you like", "너는 좋아하니"], ["magic?", "마법을"]], "Yes, I love magic!": [["Yes,", "응,"], ["I love magic!", "나는 마법을 정말 좋아해!"]], "Magic is fun!": [["Magic is fun!", "마법은 재밌어!"]], "Potions are fun!": [["Potions are fun!", "물약은 재밌어!"]], "I like potions, too!": [["I like potions, too!", "나도 물약을 좋아해!"]], "Can you teach me?": [["Can you teach me?", "나 가르쳐 줄래?"]], "Sure! Stir, stir, stir!": [["Sure!", "좋아!"], ["Stir, stir, stir!", "저어, 저어, 저어!"]], "What potion do you want?": [["What potion", "어떤 물약을"], ["do you want?", "원하니?"]], "A jump potion!": [["A jump potion!", "점프 물약!"]], "A speed potion!": [["A speed potion!", "스피드 물약!"]], "Good choice!": [["Good choice!", "잘 골랐어!"]], "Do you like my hat?": [["Do you like", "좋아하니"], ["my hat?", "내 모자를"]], "Yes, it's pretty!": [["Yes,", "응,"], ["it's pretty!", "예뻐!"]], "I love the star!": [["I love", "정말 좋아"], ["the star!", "그 별이"]], "Thank you, Jio!": [["Thank you, Jio!", "고마워, 지오!"]], "What is your favorite color?": [["What is", "무엇이니"], ["your favorite color?", "네가 제일 좋아하는 색은"]], "My favorite color is pink.": [["My favorite color", "내가 제일 좋아하는 색은"], ["is pink.", "분홍색이야"]], "That's a nice color!": [["That's a nice color!", "좋은 색이다!"]], "I want a new hat.": [["I want", "나는 갖고 싶어"], ["a new hat.", "새 모자를"]], "Let's go shopping!": [["Let's go shopping!", "쇼핑하러 가자!"]], "A red hat is nice.": [["A red hat", "빨간 모자가"], ["is nice.", "좋아"]], "Good idea!": [["Good idea!", "좋은 생각이야!"]], "Do you like dresses?": [["Do you like", "좋아하니"], ["dresses?", "원피스를"]], "Yes, I do!": [["Yes, I do!", "응, 좋아해!"]], "I like hoodies.": [["I like", "나는 좋아해"], ["hoodies.", "후드티를"]], "Do you like bugs?": [["Do you like", "좋아하니"], ["bugs?", "곤충을"]], "Yes, I love bugs!": [["Yes,", "응,"], ["I love bugs!", "나는 곤충을 정말 좋아해!"]], "I like butterflies.": [["I like", "나는 좋아해"], ["butterflies.", "나비를"]], "Me too! Bugs are cool!": [["Me too!", "나도!"], ["Bugs are cool!", "곤충은 멋져!"]], "What bug did you find?": [["What bug", "어떤 곤충을"], ["did you find?", "찾았어?"]], "I found a ladybug.": [["I found", "나는 찾았어"], ["a ladybug.", "무당벌레를"]], "I found a bee.": [["I found", "나는 찾았어"], ["a bee.", "벌을"]], "Wow! Good job!": [["Wow!", "와!"], ["Good job!", "잘했어!"]], "Look! A beetle!": [["Look!", "봐!"], ["A beetle!", "딱정벌레야!"]], "Wow, it's shiny!": [["Wow,", "와,"], ["it's shiny!", "반짝반짝해!"]], "It's so small!": [["It's so small!", "정말 작다!"]], "It glows at night, too!": [["It glows", "그건 빛나"], ["at night, too!", "밤에도!"]], "Can you catch bugs?": [["Can you catch", "잡을 수 있니"], ["bugs?", "곤충을"]], "Yes, I can!": [["Yes, I can!", "응, 할 수 있어!"]], "I can try!": [["I can try!", "해 볼게!"]], "Let's catch them together!": [["Let's catch them", "그것들을 잡자"], ["together!", "같이"]], "I like to read books.": [["I like to read", "나는 읽는 걸 좋아해"], ["books.", "책을"]], "What are you reading?": [["What are you reading?", "뭘 읽고 있어?"]], "A book about dragons!": [["A book", "책이야"], ["about dragons!", "용에 대한"]], "Do you like dragons?": [["Do you like", "좋아하니"], ["dragons?", "용을"]], "Yes, they are cool!": [["Yes,", "응,"], ["they are cool!", "멋져!"]], "They are scary!": [["They are scary!", "무서워!"]], "Ha ha! Dragons are big!": [["Ha ha!", "하하!"], ["Dragons are big!", "용은 커!"]], "Luna is a great teacher.": [["Luna is", "루나는"], ["a great teacher.", "훌륭한 선생님이야"]], "I like Luna, too.": [["I like Luna, too.", "나도 루나가 좋아"]], "She is kind.": [["She is kind.", "선생님은 친절해"]], "Yes! She is the best!": [["Yes!", "맞아!"], ["She is the best!", "선생님이 최고야!"]], "Do you like school?": [["Do you like", "좋아하니"], ["school?", "학교를"]], "School is fun!": [["School is fun!", "학교는 재밌어!"]], "Abracadabra! Oops!": [["Abracadabra!", "수리수리 마수리!"], ["Oops!", "어이쿠!"]], "Are you okay?": [["Are you okay?", "괜찮아?"]], "What happened?": [["What happened?", "무슨 일이야?"]], "I made a frog! Ribbit!": [["I made a frog!", "개구리를 만들었어!"], ["Ribbit!", "개굴!"]], "Can you help me?": [["Can you help me?", "나 도와줄래?"]], "Sure!": [["Sure!", "물론!"]], "Let's try again!": [["Let's try again!", "다시 해 보자!"]], "I can fly! Oh no!": [["I can fly!", "나 날 수 있어!"], ["Oh no!", "앗!"]], "Be careful!": [["Be careful!", "조심해!"]], "I'm okay! Ha ha!": [["I'm okay!", "나 괜찮아!"], ["Ha ha!", "하하!"]], "Do you want to play?": [["Do you want to play?", "놀고 싶어?"]], "Let's play tag!": [["Let's play tag!", "술래잡기 하자!"]], "Yay! You're it!": [["Yay!", "야호!"], ["You're it!", "네가 술래야!"]], "Welcome to my magic school!": [["Welcome", "어서 와"], ["to my magic school!", "나의 마법 학교에"]], "I'm setting up my tent here.": [["I'm setting up", "나는 세우고 있어"], ["my tent here.", "내 텐트를 여기에"]], "Look! I'm building the walls.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["the walls.", "벽을"]], "Look! I'm building the roof.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["the roof.", "지붕을"]], "Look! I'm building a well.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["a well.", "우물을"]], "Look! I'm building a terrace.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["a terrace.", "테라스를"]], "Look! I'm putting up the lights.": [["Look!", "봐!"], ["I'm putting up", "나는 달고 있어"], ["the lights.", "조명을"]], "Look! I'm planting flowers.": [["Look!", "봐!"], ["I'm planting", "나는 심고 있어"], ["flowers.", "꽃을"]], "Look! I'm building a sheep pen.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["a sheep pen.", "양 우리를"]], "Look! I'm building a chicken coop.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["a chicken coop.", "닭장을"]], "Look! I'm putting up the lamps.": [["Look!", "봐!"], ["I'm putting up", "나는 달고 있어"], ["the lamps.", "가로등을"]], "Look! I'm building a big gate.": [["Look!", "봐!"], ["I'm building", "나는 짓고 있어"], ["a big gate.", "큰 대문을"]], "I'm going to bed now.": [["I'm going to bed", "나는 자러 가"], ["now.", "이제"]], "I'm watering my flowers.": [["I'm watering", "나는 물 주고 있어"], ["my flowers.", "내 꽃에"]], "Okay! What do you want to play?": [["Okay!", "좋아!"], ["What do you want", "뭐 하고 싶어"], ["to play?", "놀이로"]], "It's late. Let's play tomorrow!": [["It's late.", "늦었어."], ["Let's play", "놀자"], ["tomorrow!", "내일"]], "Here, have a cookie!": [["Here,", "자,"], ["have a cookie!", "쿠키 먹어!"]], "Let's eat something together!": [["Let's eat something", "뭐 좀 먹자"], ["together!", "같이"]], "Me too, but it's bedtime!": [["Me too,", "나도 그래,"], ["but it's bedtime!", "그런데 잘 시간이야!"]], "Let's play hide-and-seek!": [["Let's play", "하자"], ["hide-and-seek!", "숨바꼭질"]], "Bye, Jio! See you later!": [["Bye, Jio!", "안녕, 지오!"], ["See you later!", "나중에 봐!"]], "I'm practicing magic!": [["I'm practicing", "나는 연습하고 있어"], ["magic!", "마법을"]], "I'm reading in class.": [["I'm reading", "나는 읽고 있어"], ["in class.", "교실에서"]], "I'm looking for bugs!": [["I'm looking for", "나는 찾고 있어"], ["bugs!", "곤충을"]], "I'm flying on my broom!": [["I'm flying", "나는 날고 있어"], ["on my broom!", "내 빗자루를 타고"]], "I'm casting a spell!": [["I'm casting", "나는 걸고 있어"], ["a spell!", "주문을"]], "Sure! Let's play!": [["Sure!", "좋아!"], ["Let's play!", "놀자!"]], "Here, have a lollipop!": [["Here,", "자,"], ["have a lollipop!", "막대사탕 먹어!"]], "Let's fly on our brooms!": [["Let's fly", "날자"], ["on our brooms!", "우리 빗자루 타고"]], "See you, Jio!": [["See you, Jio!", "또 봐, 지오!"]], "Do you want to have a snowball fight?": [["Do you want", "하고 싶어?"], ["to have a snowball fight?", "눈싸움을"]], "Yay! Get ready!": [["Yay!", "야호!"], ["Get ready!", "준비해!"]], "Okay! See you later, Jio!": [["Okay!", "알았어!"], ["See you later, Jio!", "나중에 봐, 지오!"]], "Do you want to play with me?": [["Do you want", "하고 싶어?"], ["to play", "놀기를"], ["with me?", "나랑"]], "Yay! Let's go!": [["Yay!", "야호!"], ["Let's go!", "가자!"]], "Yes! I love snow!": [["Yes!", "응!"], ["I love snow!", "나는 눈이 정말 좋아!"]], "Let's have a snowball fight!": [["Let's have", "하자"], ["a snowball fight!", "눈싸움을"]], "Yes! Let's play!": [["Yes!", "응!"], ["Let's play!", "놀자!"]], "Maybe later.": [["Maybe later.", "나중에 할래."]], "I'm having a snowball fight with you!": [["I'm having", "나는 하고 있어"], ["a snowball fight", "눈싸움을"], ["with you!", "너랑"]], "I'm playing with you!": [["I'm playing", "나는 놀고 있어"], ["with you!", "너랑"]], "I'm visiting your house!": [["I'm visiting", "나는 놀러 와 있어"], ["your house!", "너의 집에"]], "I'm chasing a butterfly!": [["I'm chasing", "나는 쫓고 있어"], ["a butterfly!", "나비를"]], "I'm playing with Rungji!": [["I'm playing", "나는 놀고 있어"], ["with Rungji!", "룽지랑"]], "Sorry, I have no more cookies.": [["Sorry,", "미안해,"], ["I have no more cookies.", "쿠키가 더 없어."]], "I'm going to class.": [["I'm going", "나는 가고 있어"], ["to class.", "수업에"]], "Sure! Let's fly together!": [["Sure!", "좋아!"], ["Let's fly", "날자"], ["together!", "같이"]], "Sorry, I have no more candy.": [["Sorry,", "미안해,"], ["I have no more candy.", "사탕이 더 없어."]], "See you later!": [["See you later!", "나중에 봐!"]], "Bye! See you!": [["Bye!", "안녕!"], ["See you!", "또 봐!"]], "Goodbye!": [["Goodbye!", "잘 가!"]], "Good morning!": [["Good morning!", "좋은 아침!"]], "I'm hungry.": [["I'm hungry.", "나는 배고파."]], "It's delicious!": [["It's delicious!", "그건 맛있어!"]], "I'm full.": [["I'm full.", "나는 배불러."]], "It's time for bed.": [["It's time", "시간이야"], ["for bed.", "잘"]], "Let's play!": [["Let's play!", "놀자!"]], "What are you doing?": [["What are you doing?", "뭐 하고 있어?"]], "I'm bored.": [["I'm bored.", "나는 심심해."]], "I made it!": [["I made it!", "내가 그걸 만들었어!"]], "How are you today?": [["How are you", "어떻게 지내?"], ["today?", "오늘"]], "Thank you!": [["Thank you!", "고마워!"]], "Light up!": [["Light up!", "환하게 밝혀라!"]], "Grow, grow, grow!": [["Grow, grow, grow!", "자라라, 자라라, 자라라!"]], "Let it snow!": [["Let it snow!", "눈이 내리게 해라!"]], "Take me home!": [["Take me home!", "나를 집에 데려다 줘!"]], "Open sesame!": [["Open sesame!", "열려라 참깨!"]], "Look! I'm putting a ladder in my house.": [["Look!", "봐!"], ["I'm putting a ladder", "나는 사다리를 놓고 있어"], ["in my house.", "내 집 안에"]], "Oh no, my roof has holes! I'm fixing my roof.": [["Oh no,", "이런,"], ["my roof has holes!", "내 지붕에 구멍이 있어!"], ["I'm fixing", "나는 고치고 있어"], ["my roof.", "내 지붕을"]], "Look! I'm making a fireplace.": [["Look!", "봐!"], ["I'm making", "나는 만들고 있어"], ["a fireplace.", "벽난로를"]], "Look! I'm setting up my kitchen.": [["Look!", "봐!"], ["I'm setting up", "나는 꾸미고 있어"], ["my kitchen.", "내 부엌을"]], "Look! I'm putting a table and chairs here.": [["Look!", "봐!"], ["I'm putting", "나는 놓고 있어"], ["a table and chairs", "식탁과 의자를"], ["here.", "여기에"]], "Look! I'm decorating my living room.": [["Look!", "봐!"], ["I'm decorating", "나는 꾸미고 있어"], ["my living room.", "내 거실을"]], "Look! I'm decorating my bedroom.": [["Look!", "봐!"], ["I'm decorating", "나는 꾸미고 있어"], ["my bedroom.", "내 침실을"]], "My house is ready! Come in, Jio!": [["My house is ready!", "내 집이 다 됐어!"], ["Come in, Jio!", "들어와, 지오!"]], "Welcome to my house, Jio!": [["Welcome", "환영해"], ["to my house, Jio!", "내 집에 온 걸, 지오!"]], "This is my fireplace. It's so warm!": [["This is my fireplace.", "이건 내 벽난로야."], ["It's so warm!", "정말 따뜻해!"]], "This is my kitchen.": [["This is my kitchen.", "이건 내 부엌이야."]], "This chair is for you, Jio!": [["This chair", "이 의자는"], ["is for you, Jio!", "너를 위한 거야, 지오!"]], "Let's climb the ladder! My bedroom is upstairs.": [["Let's climb", "올라가자"], ["the ladder!", "사다리를"], ["My bedroom", "내 침실은"], ["is upstairs.", "위층에 있어."]], "This is my bedroom. My bed is yellow like a sunflower!": [["This is my bedroom.", "이건 내 침실이야."], ["My bed is yellow", "내 침대는 노란색이야"], ["like a sunflower!", "해바라기처럼!"]], "Thank you for coming, Jio! Here, have a cookie!": [["Thank you", "고마워"], ["for coming, Jio!", "와 줘서, 지오!"], ["Here,", "자,"], ["have a cookie!", "쿠키 먹어!"]], "Sure! I'm coming!": [["Sure!", "좋아!"], ["I'm coming!", "지금 갈게!"]], "I'm already here, Jio!": [["I'm already here,", "나 벌써 여기 있어,"], ["Jio!", "지오!"]], "Jenny, can you come to my house?": [["Jenny,", "제니,"], ["can you come", "올 수 있어?"], ["to my house?", "우리 집에"]], "Hi, Jio! Can I play with you?": [["Hi, Jio!", "안녕, 지오!"], ["Can I play", "놀아도 돼?"], ["with you?", "너랑"]], "You look busy. See you later!": [["You look busy.", "너 바빠 보여."], ["See you later!", "나중에 봐!"]]};
// 부엉이 편지와 똑같이: 평소엔 영어만, 🔍 직독직해를 누를 때만 덩어리 뜻 (화면마다 처음엔 숨김)
function dlgLine(en, fs = 26) { const ch = DLG[en], rep = `<button class="bk npcR" data-rep="${g.esc(en)}">🔊</button>`;   // 💬 상대방 말풍선 (🔊 다시 듣기)
  if (!ch) return `<div><div class="npcB"><span class="en" style="font-size:${fs}px">${g.esc(en)}</span>${rep}</div></div>`;
  return `<div><div class="npcB"><div class="dlgOff" style="margin:2px 0">${chunkHTML(ch, false, fs)}</div><div class="dlgOn" style="display:none;margin:2px 0">${chunkHTML(ch, true, fs)}</div>${rep}</div></div>`; }
const dlgCard = en => g.esc(en);
const dlgBtn = () => `<button class="bk" id="dlgT">🔍 직독직해</button>`;
function dlgBind() { bindChunks(); document.querySelectorAll('#box [data-rep]').forEach(b => b.onclick = e => { e.stopPropagation(); const t = b.dataset.rep; g.speak(t, false, g.preOf(t) || ''); }); const b = $('#dlgT'); if (!b) return; let on = false; if (!document.querySelector('#box .dlgOn')) { b.remove(); return; }
  b.onclick = () => { on = !on; document.querySelectorAll('#box .dlgOn').forEach(e => e.style.display = on ? 'block' : 'none'); document.querySelectorAll('#box .dlgOff').forEach(e => e.style.display = on ? 'none' : 'block'); b.textContent = on ? '🙈 직독직해 숨기기' : '🔍 직독직해'; }; }
const TH_SPOTS = {   // 보물이 숨는 곳들 (단서 = 직독직해 덩어리)
  tree: { ch: [['Look up!', '위를 봐!'], ['It is in the tree', '그건 나무에 있어'], ['near the school.', '학교 근처의']] },
  fountain: { ch: [['It is on top of', '그건 꼭대기에 있어'], ['the fountain.', '분수의']] },
  roof: { ch: [['Look', '봐'], ['on the roof', '지붕 위를'], ['of a little house.', '작은 집의']] },
  behind: { ch: [['It is', '그건 있어'], ['behind the school.', '학교 뒤에']] },
  crystal: { ch: [['Find', '찾아'], ['the shiny crystals.', '반짝이는 수정들을']] },
  station: { ch: [['It is', '그건 있어'], ['on the roof', '지붕 위에'], ['of the train station.', '기차역의']] },
  mushroom: { ch: [['It is on top of', '그건 꼭대기에 있어'], ['the big mushroom.', '큰 버섯의']] },
  books: { ch: [['It is', '그건 있어'], ["on Luna's desk.", '루나 선생님 책상 위에']] },
  bridge: { ch: [['Look', '봐'], ['under the rainbow bridge.', '무지개 다리 아래를']] },
  nest: { ch: [['It is', '그건 있어'], ["in the dragon's nest.", '용의 둥지 안에']] },
  owl: { ch: [['Look at', '봐'], ['the big owl', '큰 부엉이를'], ['on the Owl Shop.', '부엉이 가게의']] },
  island: { ch: [['It is', '그건 있어'], ['on the sky island.', '하늘섬 위에']] },
  secret: { ch: [['Say', '말해'], ['"Open sesame!"', '"열려라 참깨!"를'], ['to the magic bookshelf.', '마법 책장에게']] }
};
const TH_POS = {};   // genRegion이 채워요: id → [x, y, z]
const SECRET_SHELF = [56, BASE + 1, 37], X_SPOT = [88, 80];
function genTreasureWorld(hf) {   // 지형 꾸미기 (매번 똑같이 만들어져요)
  const Y = BASE + 1, top = (x, z) => { let y = SY - 2; while (y > 0 && !get(x, y, z)) y--; return y; };
  // 🍄 큰 버섯
  { const x0 = 88, z0 = 64, h = hf(x0, z0); for (let y = h + 1; y <= h + 4; y++) setRaw(x0, y, z0, B.wool); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) + Math.abs(dz) < 4) setRaw(x0 + dx, h + 5, z0 + dz, (dx + dz) % 2 ? B.wool : B.wool_r); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) setRaw(x0 + dx, h + 6, z0 + dz, B.wool_r); TH_POS.mushroom = [x0 + 1, h + 1, z0 + 1]; }
  // 🏠 지붕에 오르는 돌계단 (작은 집 34,56)
  { const h = hf(33, 58); setRaw(31, h + 1, 58, B.cobble); setRaw(32, h + 1, 58, B.cobble); setRaw(32, h + 2, 58, B.cobble); setRaw(33, h + 1, 58, B.cobble); setRaw(33, h + 2, 58, B.cobble); setRaw(33, h + 3, 58, B.cobble); TH_POS.roof = [36, top(36, 58) + 1, 58]; }
  TH_POS.tree = [48, hf(48, 28) + 3, 29];
  TH_POS.fountain = [56, top(56, 62) + 1, 62];
  TH_POS.bridge = [59, BASE + .55, 50]; TH_POS.nest = [67, top(67, 42) + 1, 42]; TH_POS.island = [OBS[0] - 3, OBS[1], OBS[2] - 2]; TH_POS.owl = [44, Y + 3.3, 76.4]; TH_POS.mushroom = [88, top(88, 64) + 1, 64];
  TH_POS.behind = [56, hf(56, 33) + 1, 33];
  TH_POS.crystal = [47, hf(47, 53) + 1, 53];
  TH_POS.station = [16, Y + 4, 94];
  TH_POS.books = [56, Y + 1.05, 39.3];
  // 🕳 비밀 통로: 책장(56,·,37) 뒤 → 계단 → 지하 복도 → 보물방(서쪽) · 보석방(동쪽)
  const air = (x0, x1, y0, y1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) setRaw(x, y, z, 0); };
  const F = BASE - 5;   // 지하 바닥 위 칸
  [[35, BASE], [34, BASE - 1], [33, BASE - 2], [32, BASE - 3], [31, BASE - 4]].forEach(([z, y]) => { air(55, 57, y, y + 2, z, z); for (let x = 55; x <= 57; x++) setRaw(x, y - 1, z, B.cobble); });   // 넓은 계단 (카메라가 벽에 안 끼게)
  air(55, 57, F, F + 2, 20, 30); air(46, 57, F, F + 2, 21, 23); air(55, 65, F, F + 2, 25, 27);
  air(41, 47, F, F + 3, 18, 26); air(65, 71, F, F + 3, 22, 30);
  for (let x = 41; x <= 71; x++) for (let z = 18; z <= 31; z++) if (get(x, F - 1, z)) setRaw(x, F - 1, z, B.cobble);
  [[42, 19], [46, 25], [50, 21], [55, 24], [57, 29], [61, 25], [66, 23], [70, 29]].forEach(([x, z]) => setRaw(x, F, z, B.torch));
  [[72, F, 25], [72, F + 1, 27], [72, F + 2, 29], [72, F, 23], [72, F + 1, 24]].forEach(([x, y, z], i) => setRaw(x, y, z, [B.diamond, B.emerald, B.gold, B.diamond, B.emerald][i]));   // 💎 보석 벽 (캘 수 있어요)
  for (let x = 66; x <= 70; x += 2) { setRaw(x, F + 1, 31, B.gold); setRaw(x + 1, F, 21, B.emerald); }
  TH_POS.secret = [44, F, 22];
}
const thDay = () => { const M = mg(); if (!M.th || M.th.d !== today()) { const rnd = mulberry(today().split('').reduce((a, c) => a * 43 + c.charCodeAt(0) | 0, 9)); const pool = ['tree', 'fountain', 'roof', 'behind', 'crystal', 'station', 'mushroom', 'books', 'bridge', 'nest', 'owl', 'island'].sort(() => rnd() - .5); M.th = { d: today(), spots: pool.slice(0, 4).concat(['secret']), found: 0, read: 0 }; } return M.th; };
let thChest = null, thBoard = null, xMark = null, shelfOpen = false;
function placeThChest() {   // 지금 찾을 상자 하나만 놓여요 (단서를 따라가요)
  if (thChest) { scene.remove(thChest.m); thChest = null; }
  const T = thDay(); if (T.found >= 5 || !T.read) return;
  const p = TH_POS[T.spots[T.found]]; if (!p) return; const m = makeChest(); m.position.set(p[0] + .5, p[1], p[2] + .5); m.rotation.y = Math.random() * 6; scene.add(m); thChest = { p, m, y: p[1] };
}
function treasureInit() {
  const Y = BASE + 1, G_ = new THREE.Group(); scene.add(G_);
  const post = box(.14, 1.6, .14, lam(0x5A3A1A)); post.position.set(62.5, Y + .8, 56.2); const bd = box(1.6, 1.1, .1, lam(0x8A5A2B)); bd.position.set(62.5, Y + 1.6, 56.2);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 88; const x = cv.getContext('2d'); x.fillStyle = '#F4E3B5'; x.fillRect(4, 4, 120, 80); x.fillStyle = '#5A3A1A'; x.font = 'bold 20px sans-serif'; x.fillText('TREASURE', 12, 34); x.fillText('HUNT 🗝', 22, 64);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.45, .95), new THREE.MeshBasicMaterial({ map: tx })); face.position.set(62.5, Y + 1.6, 56.26);
  thBoard = new THREE.Group(); thBoard.add(post, bd, face); G_.add(thBoard); thBoard.traverse(o => { if (o.isMesh) o.userData.th = 'board'; });
  const l = makeLabel('📜 보물찾기 · Treasure Hunt'); l.position.set(62.5, Y + 2.8, 56.2); scene.add(l);
  placeThChest(); drawX();
}
function drawX() {
  if (xMark) { scene.remove(xMark); xMark = null; }
  if ((mg().mapP || 0) < 4) return;
  const [x, z] = X_SPOT, y = hMagic(x, z) + 1; xMark = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xE5333D });
  [Math.PI / 4, -Math.PI / 4].forEach(r => { const b = box(1.3, .04, .22, m); b.rotation.y = r; xMark.add(b); }); xMark.position.set(x + .5, y + .03, z + .5); xMark.userData.th = 'x'; xMark.children.forEach(c => c.userData.th = 'x'); scene.add(xMark);
}
function hitTreasure() { const objs = []; if (thBoard) thBoard.traverse(o => { if (o.isMesh) objs.push(o); }); if (xMark) xMark.children.forEach(c => objs.push(c)); if (thChest) thChest.m.traverse(o => { if (o.isMesh) objs.push(o); }); if (!objs.length) return null; const hs = ray.intersectObjects(objs, false); return hs.length ? hs[0].object.userData.th : null; }
function clueModal(spot, head, back) {
  let kor = false; const ch = TH_SPOTS[spot].ch, en = ch.map(c => c[0]).join(' ');
  const paint = () => {
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${head}</div>
      <div style="background:#F4E3B5;border:4px solid #8A5A2B;border-radius:8px;padding:14px;max-width:440px;margin:0 auto">📜 ${chunkHTML(ch, kor)}</div>
      <p class="note" style="margin-top:6px"><img src="${chestImg()}" style="width:40px;image-rendering:pixelated;vertical-align:middle"> 이렇게 생긴 ✨반짝이는 보물 상자를 찾아요!</p>
      <div class="row"><button class="bk y" id="clHear">🔊 듣기</button><button class="bk" id="clKo">${kor ? '🙈 직독직해 숨기기' : '🔍 직독직해'}</button></div>
      <p class="note">${mapPieceLine()}</p>
      <div class="nav">${back ? '<button class="bk" id="clBack">◀ 이전</button>' : ''}<button class="bk g" id="clOk">찾으러 가기 ▶</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#clOk').onclick = () => g.closeModal(); if ($('#clBack')) $('#clBack').onclick = back;
    $('#clHear').onclick = () => g.speak(en); $('#clKo').onclick = () => { kor = !kor; paint(); }; bindChunks();
  };
  paint(); setTimeout(() => g.speak(en), 300);
}
const mapPieceLine = () => `🗺 보물 지도 조각 ${Math.min(4, mg().mapP || 0)} / 4${(mg().mapP || 0) >= 4 ? ' · 지도 완성! ❌ 표시를 찾아요' : ''}`;
function boardTap() {
  const T = thDay();
  if (P_.pos.distanceTo(new THREE.Vector3(62.5, BASE + 1, 56)) > 7) return say('게시판에 가까이 가자 📜');
  if ((mg().mapP || 0) >= 4) return mapModal();
  if (T.found >= 5) return g.openModal(`<div class="h2">🗝 오늘 보물 다 찾았어요!</div><p style="font:400 20px Jua">내일 새 보물이 숨겨져요 🌙</p><p class="note">${mapPieceLine()}</p><div class="nav"><button class="bk g" id="bdOk">확인 ▶</button></div>`), $('#bdOk').onclick = () => g.closeModal();
  if (!T.read) { T.read = 1; g.save(); placeThChest(); }
  clueModal(T.spots[T.found], `📜 단서 ${T.found + 1} / 5`);
}
const TH_LOOT = [['emerald', 2], ['gold', 2], ['diamond', 1], ['cookie', 3], ['cake', 1], ['wool_b', 6], ['wool_r', 6], ['apple_pie', 1]];
function openThChest() {
  const T = thDay(), spot = T.spots[T.found], [x, y, z] = thChest.p; scene.remove(thChest.m); thChest = null;
  for (let i = 0; i < 16; i++) puff(new THREE.Vector3(x + .5, y + .6, z + .5), 'spark'); sfx('ding'); g.wordSay('Wow!');
  const rnd = Math.random, loot = [TH_LOOT[Math.floor(rnd() * TH_LOOT.length)]], gifts = loot.map(([k, n]) => ({ t: `${g.ITEMS[k]} ×${n}`, img: g.img(k) }));
  loot.forEach(([k, n]) => g.give(k, n));
  if (rnd() < .25) { const hats = ['sunhat', 'beret', 'cap'], c = Object.keys(CCOL)[Math.floor(rnd() * 8)], id = hats[Math.floor(rnd() * 3)] + ':' + c; look(); if (!S.closet.includes(id)) { S.closet.push(id); gifts.push({ t: `👒 ${clothKo(id)} → 🚪 옷장`, img: clothIcon(id) }); } }
  const piece = T.found === 2 || T.found === 4; if (piece) { mg().mapP = (mg().mapP || 0) + 1; gifts.push({ t: `🗺 보물 지도 조각! (${Math.min(4, mg().mapP)}/4)` }); }
  T.found++; dinc('treasure'); addHP(1, '보물 상자'); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); paintHot(); hud();
  const done = T.found >= 5;
  giftReveal(done ? '🗝 오늘의 보물 5개 모두 찾았어요!' : `🗝 보물 상자 ${T.found} / 5`, gifts);
  if (!done) setTimeout(() => { const ok = () => { if (document.querySelector('#box') && g.paused) return setTimeout(ok, 500); placeThChest(); clueModal(T.spots[T.found], `📜 다음 단서 ${T.found + 1} / 5`); }; ok(); }, 1500);
  if ((mg().mapP || 0) >= 4) { drawX(); setTimeout(() => dogSay('보물 지도가 완성됐어! ❌ 표시를 찾아가 보자! 🗺'), 2500); }
}
function mapModal() {
  const cv = document.createElement('canvas'), P = 2; cv.width = SX * P; cv.height = SZ * P; const c = cv.getContext('2d');
  c.fillStyle = '#E8D5A0'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#C9B37A';
  for (let x = 0; x < SX; x += 2) for (let z = 0; z < SZ; z += 2) { const y = hMagic(x, z); if (get(x, y, z) === B.water) { c.fillStyle = '#7FB3D5'; c.fillRect(x * P, z * P, P * 2, P * 2); } else if (y > BASE + 2) { c.fillStyle = '#B8A06A'; c.fillRect(x * P, z * P, P * 2, P * 2); } }
  c.fillStyle = '#7A4FC8'; c.fillRect(51 * P, 36 * P, 11 * P, 11 * P); c.fillStyle = '#5FA0D8'; c.beginPath(); c.arc(56 * P, 62 * P, 5 * P, 0, 7); c.fill();
  c.strokeStyle = '#E5333D'; c.lineWidth = 5; const [xx, zz] = X_SPOT; c.beginPath(); c.moveTo((xx - 4) * P, (zz - 4) * P); c.lineTo((xx + 4) * P, (zz + 4) * P); c.moveTo((xx + 4) * P, (zz - 4) * P); c.lineTo((xx - 4) * P, (zz + 4) * P); c.stroke();
  c.fillStyle = '#E5333D'; c.beginPath(); c.arc(P_.pos.x * P, P_.pos.z * P, 4, 0, 7); c.fill();
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🗺 보물 지도 완성!</div><img src="${cv.toDataURL()}" style="width:min(300px,80vw);border:5px solid #8A5A2B;border-radius:6px"><p style="font:400 18px Jua">🏰 학교(보라) · ⛲ 분수(파랑) · 🔴 지금 지오 · ❌ 보물!</p><div class="nav"><button class="bk g" id="mpOk">찾으러 가기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#mpOk').onclick = () => g.closeModal();
}
function digX() {
  if (Math.hypot(P_.pos.x - X_SPOT[0] - .5, P_.pos.z - X_SPOT[1] - .5) > 3) return say('❌ 표시 가까이 가자!');
  g.openModal(`<div class="h2">❌ 여기를 파 봐요!</div><div id="dxBox"></div>`);
  g.sayBox($('#dxBox'), { en: 'I found the treasure!', ko: '', pron: '', id: 'treasure' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); const M = mg(); M.mapP -= 4; M.bigN = (M.bigN || 0) + 1; drawX(); swing(); sfx('ding');
    const [x, z] = X_SPOT, y = hMagic(x, z) + 1; for (let i = 0; i < 24; i++) puff(new THREE.Vector3(x + .5, y + .5, z + .5), i % 2 ? 'spark' : 'smoke');
    const gifts = [];
    if (M.bigN === 1) { M.dragon = { got: today() }; dragonInit(); gifts.push({ t: '🐉 용의 알!! 학교 옆 🥚 둥지에서 따뜻하게 품어요', img: g.img('dragon_egg') }); }
    g.give('diamond', 3); g.give('emerald', 5); gifts.push({ t: '💎 다이아 ×3', img: g.img('diamond') }, { t: '에메랄드 ×5', img: g.img('emerald') });
    g.save(); paintHot(); hud(); g.wordSay('Wow!');
    setTimeout(() => giftReveal('🏆 큰 보물을 찾았어요!', gifts), 700);
  } });
}
function secretShelf() {
  if (shelfOpen) return say('비밀 계단이 열려 있어요! 아래로 내려가 봐요 🕳');
  g.openModal(`<div class="h2">📚 반짝이는 마법 책장…</div><p style="font:400 18px Jua">주문을 말하면 열릴 것 같아요!</p><div id="ssBox"></div>`);
  g.sayBox($('#ssBox'), { en: 'Open sesame!', ko: '', pron: '', id: 'secret' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); shelfOpen = true; const [x, y, z] = SECRET_SHELF; setTemp(x, y, z, 0); setTemp(x, y, z - 1, 0); setTemp(x, y + 1, z - 1, 0);
    sfx('magic'); for (let i = 0; i < 20; i++) puff(new THREE.Vector3(x + .5, y + .8, z), 'spark'); g.wordSay('Wow!');
    setTimeout(() => dogSay('책장이 열렸어! 🕳 비밀 계단을 따라 내려가 보자!'), 700);
  } });
}
let shelfFx = 0;
function tickTreasure(dt) {
  if ((shelfFx -= dt) <= 0) { shelfFx = .6; if (!shelfOpen && P_.pos.distanceTo(new THREE.Vector3(56.5, BASE + 1, 38)) < 9) puff(new THREE.Vector3(56.5 + (Math.random() - .5) * .8, BASE + 1.2 + Math.random() * .8, 37.6), 'spark'); }
  if (xMark) xMark.rotation.y += dt * .5;
  if (thChest) { const t = performance.now() / 1000; thChest.m.position.y = thChest.y + .08 + Math.sin(t * 2.4) * .08; thChest.m.rotation.y += dt * .6; if (Math.random() < dt * 3.5) puff(thChest.m.position.clone().add(new THREE.Vector3((Math.random() - .5) * .8, .5 + Math.random() * .5, (Math.random() - .5) * .8)), 'spark'); }
}

// ───────── ✨ 마법 마을 ③: 🪄 상점 · 🦄 동물 마당 · 🌟 천문대 · 🧹 빗자루 · 🐉 아기 용 · 🏆 하우스 컵 + 마을 꾸미기 ─────────
const YARD_B = [18, 32, 28, 42], NEST = [66.5, 41.5], OBS = [80, BASE + 15, 38];
function genMagicPlus(hf) {
  const Y = BASE + 1;
  const hut = (x0, z0, wall, roof) => { for (let x = x0; x <= x0 + 4; x++) for (let z = z0; z <= z0 + 4; z++) { const hh = hf(x, z); for (let y = hh + 1; y <= hh + 3; y++) if (x === x0 || x === x0 + 4 || z === z0 || z === z0 + 4) setRaw(x, y, z, (x === x0 + 2 && z === z0 + 4 && y <= hh + 2) ? 0 : wall); setRaw(x, hh + 4, z, roof); } };
  hut(86, 28, B.wool_y, B.wool_b); hut(90, 86, B.wool_g, B.wool_r);
  // 🦄 마법 동물 마당 (북서쪽): 울타리 + 풀밭
  { const [x0, x1, z0, z1] = YARD_B; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const h = hf(x, z); for (let y = h + 1; y < SY; y++) setRaw(x, y, z, 0); if (x === x0 || x === x1 || z === z0 || z === z1) { if (!(z === z1 && x >= 24 && x <= 26)) setRaw(x, h + 1, z, B.fence); } } }
  // 🥚 용의 둥지 (학교 동쪽)
  { const [nx, nz] = NEST, x = Math.floor(nx), z = Math.floor(nz), h = hf(x, z); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) setRaw(x + dx, h + 1, z + dz, B.log); }
}
function magicPlusProt() { return [{ k: 'yard', ko: '동물 마당', b: YARD_B, y: [BASE, BASE + 6] }, { k: 'obs', ko: '하늘섬 천문대', b: [74, 86, 32, 44], y: [BASE + 9, BASE + 17] }, ...villageProt(), { k: 'huts5', ko: '마을 집', b: [86, 90, 28, 32], y: [BASE, BASE + 14] }, { k: 'huts6', ko: '마을 집', b: [90, 94, 86, 90], y: [BASE, BASE + 14] }]; }
// ───────── 🏰 마법 마을 새 단장: 마법 거리 · 성 · 무지개 다리 · 하늘섬 · 버섯 숲 ─────────
const MSHOPS = [
  { k: 'wand', b: [25, 31, 73, 79], door: 's', wall: B.wool_b, roof: B.wool_r, tilt: 1, ko: "🪄 Oliver's Wand Shop" },
  { k: 'candy', b: [31, 36, 86, 91], door: 'n', wall: B.wool, roof: B.wool_r, tilt: -1, ko: '🍭 Candy Shop', who: { robe: 0xFF6FA0, hat: 0xC0306A, name: 'Molly', en: 'Sweet, sweet candy! Coming soon!', voice: 'molly_' } },
  { k: 'owl', b: [39, 45, 79, 85], door: 'n', wall: B.wool_y, roof: B.wool_g, tilt: 1, ko: '🦉 Owl Shop', who: { robe: 0x8A5A2B, hat: 0x4A3018, name: 'Ben', en: 'Hoot hoot! Coming soon!', voice: 'ben_' } },
  { k: 'potion', b: [34, 40, 66, 72], door: 's', wall: B.wool_g, roof: B.wool_b, tilt: -1, ko: '🧪 Potion Shop', who: { robe: 0x2E8A6A, hat: 0x1A4A3A, name: 'Ivy', en: 'Bubble, bubble! Coming soon!', voice: 'ivy_' } }
];
const OLIVER_P = [28.5, 75.2], LAKE = [47, 64, 49, 52], TOWERS = [[50, 35], [62, 35], [50, 47], [62, 47]];
const MUSH = [[13, 30, 5, 3, 'r'], [15, 43, 6, 3, 'b'], [35, 29, 5, 2, 'r'], [24, 23, 7, 3, 'b'], [10, 37, 4, 2, 'y'], [27, 48, 4, 2, 'r']];
const rectD = (x, z, [x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
function hFlatShops(x, z) { return Math.min(...MSHOPS.map(s => rectD(x, z, s.b))); }
function genShop(s) {
  const [x0, x1, z0, z1] = s.b, Y = BASE + 1, dx = Math.round((x0 + x1) / 2), dz = Math.round((z0 + z1) / 2);
  for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) for (let y = Y; y < SY; y++) setRaw(x, y, z, 0);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    setRaw(x, BASE, z, B.wood); const edge = x === x0 || x === x1 || z === z0 || z === z1, corner = (x === x0 || x === x1) && (z === z0 || z === z1);
    if (edge) for (let y = Y; y <= Y + 3; y++) setRaw(x, y, z, corner ? B.log : (y === Y + 1 && (x === dx - 2 || x === dx + 2 || z === dz - 2 || z === dz + 2)) ? B.glass : s.wall);
  }
  const door = s.door === 's' ? [[dx, z1]] : s.door === 'n' ? [[dx, z0]] : s.door === 'e' ? [[x1, dz]] : [[x0, dz]];
  door.forEach(([x, z]) => { setRaw(x, Y, z, 0); setRaw(x, Y + 1, z, 0); });
  // 삐뚤빼뚤 뾰족 지붕
  for (let i = 0; i < 6; i++) { const sh = Math.floor(i / 2) * s.tilt, a = x0 - 1 + i, b = x1 + 1 - i, c = z0 - 1 + i, d = z1 + 1 - i; if (a > b || c > d) { setRaw(dx + sh, Y + 4 + i, dz, s.roof); break; }
    for (let x = a; x <= b; x++) for (let z = c; z <= d; z++) setRaw(x + sh, Y + 4 + i, z, (i === 0 && (x === a || x === b || z === c || z === d)) ? s.wall : s.roof); }
  setRaw(dx + 2 * s.tilt, Y + 10, dz, B.gold);
  setRaw(x0 + 1, Y + 2, z0 + 1, B.lamp); setRaw(x1 - 1, Y + 2, z1 - 1, B.lamp);
  if (s.k === 'wand') for (let x = x0 + 1; x <= x1 - 1; x++) setRaw(x, Y, z0 + 1, B.bookshelf);
  if (s.k === 'potion') { setRaw(x0 + 1, Y, z0 + 1, B.bookshelf); setRaw(x1 - 1, Y, z0 + 1, B.bookshelf); }
}
function genVillage(hf) {
  const Y = BASE + 1;
  MSHOPS.forEach(genShop);
  // 🏰 성 탑 4개 (학교 네 귀퉁이)
  TOWERS.forEach(([cx, cz], ti) => {
    for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) for (let y = Y; y <= Y + 11; y++) setRaw(x, y, z, (y - Y) % 4 === 3 ? B.wool : B.cobble);
    [[cx, cz - 1], [cx, cz + 1], [cx - 1, cz], [cx + 1, cz]].forEach(([x, z]) => { setRaw(x, Y + 6, z, B.glass); setRaw(x, Y + 9, z, B.glass); });
    for (let i = 0; i < 3; i++) for (let x = cx - 2 + i; x <= cx + 2 - i; x++) for (let z = cz - 2 + i; z <= cz + 2 - i; z++) setRaw(x, Y + 12 + i, z, ti % 2 ? B.wool_r : B.wool_b);
    setRaw(cx, Y + 15, cz, B.gold);
  });
  // 🌊 성 앞 호수 + 🌈 무지개 다리
  { const [x0, x1, z0, z1] = LAKE; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (x >= 55 && x <= 57) continue; setRaw(x, BASE, z, B.water); setRaw(x, BASE - 1, z, B.water); for (let y = Y; y < Y + 3; y++) setRaw(x, y, z, 0); }
    for (let z = z0 - 1; z <= z1 + 1; z++) { setRaw(55, BASE, z, B.wool_r); setRaw(56, BASE, z, B.wool_y); setRaw(57, BASE, z, B.wool_b); }
    for (let z = z0; z <= z1; z++) { setRaw(54, Y, z, B.fence); setRaw(58, Y, z, B.fence); } }
  // 🍄 버섯 숲 (동물 마당 둘레)
  MUSH.forEach(([x, z, hgt, r, c]) => { const h = hf(x, z), cap = { r: B.wool_r, b: B.wool_b, y: B.wool_y }[c];
    for (let y = h + 1; y <= h + hgt; y++) setRaw(x, y, z, B.wool);
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { const d = Math.hypot(dx, dz); if (d > r + .4) continue; setRaw(x + dx, h + hgt + 1, z + dz, (dx * 3 + dz * 5) % 4 === 0 && d > .5 ? B.wool : cap); if (d < r - .6) setRaw(x + dx, h + hgt + 2, z + dz, cap); } });
  // 🌟 하늘섬 (천문대)
  { const [ox, oy, oz] = OBS; for (let x = ox - 5; x <= ox + 5; x++) for (let z = oz - 5; z <= oz + 5; z++) { const d = Math.hypot(x - ox, z - oz);
      if (d <= 4.6) setRaw(x, oy - 1, z, B.grass); if (d <= 3.8) setRaw(x, oy - 2, z, B.dirt); if (d <= 2.8) setRaw(x, oy - 3, z, B.stone); if (d <= 1.6) setRaw(x, oy - 4, z, B.stone); if (d < .8) setRaw(x, oy - 5, z, B.diamond);
      if (d > 3.9 && d <= 4.6) setRaw(x, oy, z, B.fence); } }
}
const villageProt = () => [...MSHOPS.map(s => ({ k: 'shop_' + s.k, ko: s.ko.replace(/^\S+ /, ''), b: [s.b[0] - 1, s.b[1] + 1, s.b[2] - 1, s.b[3] + 1], y: [BASE, BASE + 12] })),
  ...TOWERS.map(([x, z], i) => ({ k: 'tower' + i, ko: '성 탑', b: [x - 2, x + 2, z - 2, z + 2], y: [BASE + 1, BASE + 17] })), { k: 'bridge', ko: '무지개 다리', b: [54, 58, 48, 53], y: [BASE, BASE + 1] },
  ...MUSH.map(([x, z, h, r], i) => ({ k: 'mush' + i, ko: '큰 버섯', b: [x - r, x + r, z - r, z + r], y: [BASE + 1, BASE + 14] }))];
// 살아 움직이는 것들: 가게 간판 소품 · 떠 있는 등불 · 무지개 · 빗자루 탄 학생 · 큰 용 · 날아다니는 부엉이 · 반딧불이
let skyFly = [], bigDragon = null, keepers = [];
function villageInit() {
  const Y = BASE + 1, G_ = new THREE.Group(); scene.add(G_); scene.fog.near = 30; scene.fog.far = 112;
  const MB = c => new THREE.MeshBasicMaterial({ color: c });
  MSHOPS.forEach(s => { const [x0, x1, z0, z1] = s.b, cx = (x0 + x1 + 1) / 2, cz = (z0 + z1 + 1) / 2, fz = s.door === 's' ? z1 + 2.4 : z0 - 1.4;
    const l = makeLabel(s.ko); l.position.set(cx, Y + 4.6, fz); l.scale.multiplyScalar(1.3); G_.add(l);
    const prop = new THREE.Group(); prop.position.set(cx + (s.door === 's' ? -2 : 2), Y + 3.4, fz); G_.add(prop);
    if (s.k === 'wand') { const st = box(.18, 2.4, .18, lam(0x5A3A1A)); st.rotation.z = .5; const tp = new THREE.Mesh(new THREE.OctahedronGeometry(.35), MB(0xFFE14D)); tp.position.set(-.6, 1.1, 0); prop.add(st, tp); floaters.push({ o: tp, k: 'spin', y: 1.1, p: 0 }); }
    if (s.k === 'candy') { const st = box(.12, 1.6, .12, lam(0xFFFFFF)); const cd = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .2, 16), MB(0xFF6FA0)); cd.rotation.x = Math.PI / 2; cd.position.y = 1.1; const sw = new THREE.Mesh(new THREE.TorusGeometry(.42, .08, 6, 16), MB(0xFFFFFF)); sw.position.set(0, 1.1, .11); prop.add(st, cd, sw); }
    if (s.k === 'owl') { const o = makeOwl(); o.scale.setScalar(1.8); o.position.y = .2; prop.add(o); prop.userData.wings = o.userData.wings; }
    if (s.k === 'potion') { const bt = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 10), new THREE.MeshBasicMaterial({ color: 0x7CFF6B, transparent: true, opacity: .8 })); bt.position.y = .7; const nk = box(.3, .5, .3, MB(0xBFE6FF)); nk.position.y = 1.45; const ck = box(.32, .2, .32, lam(0x8A5A2B)); ck.position.y = 1.75; prop.add(bt, nk, ck); }
    if (s.who) { const v = makeVillager({ robe: s.who.robe, hat: s.who.hat, ko: '', name: s.who.name }); v.position.set(cx, Y, s.door === 's' ? z0 + 2.5 : z1 - 1.5); v.rotation.y = s.door === 's' ? 0 : Math.PI; G_.add(v); v.traverse(o => { if (o.isMesh) o.userData.keeper = keepers.length; }); keepers.push({ s, v }); }
  });
  // 🏮 마법 거리 위에 떠 있는 등불
  for (let t = .08; t < .92; t += .07) { const x = 20 + 36 * t, z = 92 - 30 * t, sd = Math.round(t * 100 / 7) % 2 ? 1 : -1, lx = x + sd * 1.9 * .64, lz = z + sd * 1.9 * .77;
    const ln = new THREE.Group(), lb = box(.32, .42, .32, MB([0xFFC24D, 0xFF8FD8, 0x9CF0FF][Math.round(t * 100 / 7) % 3])), cap = box(.38, .08, .38, lam(0x5A3A1A)); cap.position.y = .25; ln.add(lb, cap);
    const yy = Y + 3.6 + (Math.round(t * 100) % 3) * .4; ln.position.set(lx, yy, lz); G_.add(ln); floaters.push({ o: ln, k: 'bob', y: yy, p: t * 9 }); }
  // 🌈 다리 위 무지개 아치
  [0xFF5A5A, 0xFFA84D, 0xFFE14D, 0x6CD46A, 0x4DA6FF, 0xA77BFF].forEach((c, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(5.2 - i * .28, .14, 6, 40, Math.PI), MB(c)); r.position.set(56.5, BASE + .9, 50.5); G_.add(r); });
  // 🧹 하늘을 나는 학생들
  [[0xE05A9A, 15, Y + 11, .35], [0x3F6FD8, 19, Y + 13, -.28], [0x3FAF6B, 23, Y + 10, .22]].forEach(([c, r, y, sp], i) => {
    const m = new THREE.Group(), rb = box(.45, .6, .3, lam(c)), hd = box(.36, .36, .36, lam(0xE8B890)), ht = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 8), lam(0x2A1850)), st = box(.06, .06, 1.5, lam(0x8A5A2B)), bb = box(.26, .26, .34, lam(0xE8C35A));
    rb.position.y = .5; hd.position.y = 1.0; ht.position.y = 1.4; st.position.y = .2; bb.position.set(0, .2, -.85); m.add(rb, hd, ht, st, bb); G_.add(m); skyFly.push({ m, k: 'broom', c: [56.5, 46], r, y, a: i * 2, sp }); });
  // 🦉 숲 위를 나는 부엉이
  [[25, 36, 9, Y + 7, .5], [80, 70, 12, Y + 8, -.4]].forEach(([x, z, r, y, sp], i) => { const o = makeOwl(); o.scale.setScalar(.9); G_.add(o); skyFly.push({ m: o, k: 'owl', c: [x, z], r, y, a: i * 3, sp }); });
  // 🐉 성 탑 위의 큰 용
  bigDragon = makeDragon(); bigDragon.scale.setScalar(3.2); bigDragon.position.set(62.5, Y + 16, 47.5); bigDragon.rotation.y = .3; G_.add(bigDragon);
  // ✨ 버섯 숲 반딧불이
  for (let i = 0; i < 26; i++) { const x = 10 + Math.random() * 30, z = 20 + Math.random() * 32, y = hMagic(Math.floor(x), Math.floor(z)) + 1.2 + Math.random() * 2.5; const f = box(.1, .1, .1, MB(0xEFFF7A)); f.position.set(x, y, z); G_.add(f); floaters.push({ o: f, k: 'twinkle', p: i }); }
  const fl = makeLabel('🍄 버섯 숲 · Mushroom Forest'); fl.position.set(25, BASE + 8, 25); G_.add(fl);
}
function tickVillage(dt) {
  const t = performance.now() / 1000;
  skyFly.forEach(f => { f.a += f.sp * dt * (f.k === 'owl' ? 1 : 1); const s = Math.sign(f.sp); f.m.position.set(f.c[0] + Math.cos(f.a) * f.r, f.y + Math.sin(t * 1.5 + f.a) * .6, f.c[1] + Math.sin(f.a) * f.r); f.m.rotation.y = -f.a + (s > 0 ? Math.PI : 0);
    if (f.k === 'owl') f.m.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 10) * .8); });
  if (bigDragon) { bigDragon.userData.wings.forEach(w => w.rotation.z = w.userData.s * (.3 + Math.sin(t * 1.6) * .5)); bigDragon.userData.tail.rotation.y = Math.sin(t * .8) * .5; bigDragon.rotation.y = .3 + Math.sin(t * .3) * .4; if (Math.random() < dt * .7) puff(new THREE.Vector3(bigDragon.position.x + Math.sin(bigDragon.rotation.y) * 2.4, bigDragon.position.y + 2.6, bigDragon.position.z + Math.cos(bigDragon.rotation.y) * 2.4), 'spark'); }
}
function hitKeeper() { if (!keepers.length) return null; const objs = []; keepers.forEach(k => k.v.traverse(o => { if (o.isMesh) objs.push(o); })); const hs = ray.intersectObjects(objs, false); return hs.length ? hs[0].object.userData.keeper : null; }
function keeperTap(i) { if (ghostOn()) return ghostWho(t => say('👻 ' + t)); const { s, v } = keepers[i]; if (v.position.distanceTo(P_.pos) > 7) return say('가게 안으로 들어가자!'); shop3(s.k); }

// ───────── 🍭🦉🧪 마법 거리 가게 3곳 · 🍬 사탕 마법 · 🦉 내 부엉이 ─────────
const CANDY = { lollipop: { en: 'a lollipop', nm: 'lollipop', ko: '막대사탕', like: 'I like lollipops!', fx: '무지개 꼬리가 생겨요 🌈' }, choco: { en: 'some chocolate', nm: 'chocolate', ko: '초콜릿', like: 'I like chocolate!', fx: '기운이 꽉 차요 ⚡' },
  gummy: { en: 'a gummy bear', nm: 'gummy bear', ko: '젤리곰', like: 'I like gummy bears!', fx: '몸이 작아져요 🐻' }, cotton: { en: 'cotton candy', nm: 'cotton candy', ko: '솜사탕', like: 'I like cotton candy!', fx: '깃털처럼 천천히 내려와요 ☁️' } };
const SHOPS3 = {
  candy: { who: 'Molly', v: 'molly_', icon: '🍭', title: "Molly's Candy Shop", hi: 'Welcome to my candy shop!', ok: 'Here you are! Enjoy!',
    items: Object.keys(CANDY).map(k => ({ id: 'candy_' + k, cost: 1, nm: CANDY[k].nm, ko: CANDY[k].ko, say: `Can I have ${CANDY[k].en}, please?`, note: CANDY[k].fx })) },
  owl: { who: 'Ben', v: 'ben_', icon: '🦉', title: "Ben's Owl Shop", hi: 'Welcome to my owl shop!', ok: 'Here you are!',
    items: [{ id: 'owl_treat', cost: 1, nm: 'owl treat', ko: '부엉이 간식', say: 'Can I have an owl treat, please?', note: '내 부엉이에게 줘요 💕' }] },
  potion: { who: 'Ivy', v: 'ivy_', icon: '🧪', title: "Ivy's Potion Shop", hi: 'Welcome to my potion shop!', ok: 'Here you are! Be careful!',
    items: Object.keys(POTIONS).map(k => ({ id: 'potion_' + k, cost: 2, nm: POTIONS[k].en, ko: POTIONS[k].ko, say: `Can I have a ${POTIONS[k].en}, please?`, note: POTIONS[k].fx })) }
};
function shop3(k, sel) {
  const S3 = SHOPS3[k], it = sel != null ? S3.items[sel] : null, sv = t => g.speak(t, false, S3.v);
  if (sel == null) sv(S3.hi);
  const pet = k === 'owl' ? mg().pet : null;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${S3.icon} ${S3.title}</div><p class="note">💎 에메랄드 ${S.inv.emerald || 0} · 물건을 톡 하면 이름을 들려줘요</p>
    ${k === 'owl' ? `<div style="margin:4px 0">${pet ? `<button class="bk" id="s3Pet">🦉 내 부엉이 ${pet.name} ${'💕'.repeat(Math.min(5, pet.h || 0))}</button>` : '<button class="bk y" id="s3Adopt" style="font-size:18px">🦉 부엉이 입양하기 · 💎5</button>'}</div>` : ''}
    <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${S3.items.map((x, i) => `<button class="bk ${sel === i ? 'y' : ''}" data-s3="${i}" style="min-height:76px;min-width:96px;font:400 14px Jua"><img src="${g.img(x.id)}" style="width:34px;image-rendering:pixelated"><br>${x.ko}<br>💎${x.cost} · 🎒${S.inv[x.id] || 0}</button>`).join('')}</div>
    ${it ? `<p style="font:400 18px Jua;margin:6px 0">${it.nm} · ${it.note}</p>` : ''}
    <div class="nav"><button class="bk" id="s3X">◀ 나가기</button>${it ? '<button class="bk g" id="s3Buy">🗣 주세요! ▶</button>' : ''}</div>`);
  document.querySelector('#box [data-c]').onclick = $('#s3X').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-s3]').forEach(b => b.onclick = () => { g.speak(S3.items[+b.dataset.s3].nm); shop3(k, +b.dataset.s3); });
  if ($('#s3Adopt')) $('#s3Adopt').onclick = adoptOwl; if ($('#s3Pet')) $('#s3Pet').onclick = () => petMenu(() => shop3('owl'));
  if (it) $('#s3Buy').onclick = () => {
    g.openModal(`<div class="h2">🗣 ${S3.who}에게</div><img src="${g.img(it.id)}" style="width:60px;image-rendering:pixelated"><div id="s3Box"></div>`);
    g.sayBox($('#s3Box'), { en: it.say, ko: '', pron: '', id: 'shop' }, { free: true, nextLabel: '◀ 이전', skip: () => shop3(k, sel), pass: () => {
      passMis();
      if ((S.inv.emerald || 0) < it.cost) { sv('Oh no! You need more emeralds.'); g.openModal(`<div class="h2">${S3.icon} ${S3.who}</div><div class="en" style="font-size:22px">"Oh no! You need more emeralds."</div><p class="note">💎 ${S.inv.emerald || 0} / ${it.cost} · 보물 상자에서 에메랄드를 찾아요</p><div class="nav"><button class="bk" id="s3B">◀ 이전</button></div>`); return $('#s3B').onclick = () => shop3(k, sel); }
      S.inv.emerald -= it.cost; g.give(it.id, 1); g.save(); paintHot(); hud(); sfx('ding'); sv(S3.ok);
      const use = it.id.startsWith('candy_') ? '🍬 지금 먹기 ▶' : it.id.startsWith('potion_') ? '🧪 지금 마시기 ▶' : mg().pet ? `🦉 ${mg().pet.name}에게 주기 ▶` : '';
      g.openModal(`<div class="h2">🛍 샀어요!</div><img src="${g.img(it.id)}" style="width:64px;image-rendering:pixelated"><p style="font:400 20px Jua">${S3.who}: "${S3.ok}"</p><p class="note">🎒 더보기에서 골라 화면을 톡 하면 써요</p><div class="nav"><button class="bk" id="s3More">◀ 더 사기</button>${use ? `<button class="bk g" id="s3Use">${use}</button>` : ''}</div>`);
      $('#s3More').onclick = () => shop3(k, sel); if ($('#s3Use')) $('#s3Use').onclick = () => useShopItem(it.id);
    } });
  };
}
function useShopItem(id) { if (id.startsWith('candy_')) return eatCandy(id); if (id.startsWith('potion_')) { g.closeModal(); return drinkPotion(id); } if (id === 'owl_treat') return feedPet(); }
// 🍬 사탕 마법 (30초)
let candyFx = { k: null, t: 0 }, trail = [];
const candyOn = k => candyFx.k === k && candyFx.t > 0;
function eatCandy(id) {
  const k = id.slice(6), C = CANDY[k]; if (!C || !(S.inv[id] > 0)) return;
  g.openModal(`<div class="h2">🍬 ${C.ko}</div><img src="${g.img(id)}" style="width:60px;image-rendering:pixelated"><div id="ecBox"></div>`);
  g.sayBox($('#ecBox'), { en: C.like, ko: '', pron: '', id: 'candy' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); S.inv[id]--; g.save(); paintHot(); sfx('pop'); for (let i = 0; i < 12; i++) puff(new THREE.Vector3(P_.pos.x, P_.pos.y + 1, P_.pos.z), 'spark');
    if (k === 'choco') { S.energy = R().energyCap; hud(); return say(`🍫 ${C.fx}`); }
    candyFx = { k, t: 30 }; say(`${C.ko}! ${C.fx} (30초)`);
  } });
}
function tickCandy(dt) {
  if (girl) { const s = candyOn('gummy') ? .55 : SPX.big > 0 ? SPX.bigS : 1; if (Math.abs(girl.scale.x - s) > .01) girl.scale.setScalar(girl.scale.x + (s - girl.scale.x) * Math.min(1, dt * 6)); }
  if (candyOn('lollipop') && (P_.vel.x || P_.vel.z) && Math.random() < dt * 22) { const c = [0xFF5A5A, 0xFFA84D, 0xFFE14D, 0x6CD46A, 0x4DA6FF, 0xA77BFF][Math.floor(performance.now() / 120) % 6]; const m = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, .22), new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.position.set(P_.pos.x, P_.pos.y + .25, P_.pos.z); scene.add(m); trail.push({ m, t: 1.6 }); }
  trail = trail.filter(p => { p.t -= dt; p.m.material.opacity = Math.max(0, p.t / 1.6); p.m.scale.setScalar(.4 + p.t / 1.6 * .6); if (p.t <= 0) { scene.remove(p.m); p.m.geometry.dispose(); return false; } return true; });
  if (candyFx.t > 0) { candyFx.t -= dt; if (candyFx.t <= 0) { candyFx.k = null; say('사탕 마법이 끝났어요 🍬'); } }
}
// 🦉 내 부엉이: 입양 · 어깨에 앉아요 · 간식 · 편지 배달
const OWL_COL = { brown: { c: 0x8A5A2B, l: 0xE8D2A8, ko: '갈색' }, white: { c: 0xF4F4F4, l: 0xDCDCDC, ko: '하얀색' }, gray: { c: 0x8C8C96, l: 0xD8D8E0, ko: '회색' } };
const OWL_NAMES = ['Hoot', 'Coco', 'Snowy'];
let petM = null;
const petCol = () => { const p = mg().pet; return p ? OWL_COL[p.c] : OWL_COL.brown; };
function adoptOwl() {
  const bv = t => g.speak(t, false, 'ben_');
  g.openModal(`<div class="h2">🦉 어떤 부엉이를 데려갈까요?</div><div class="row">${Object.keys(OWL_COL).map(c => `<button class="bk" data-oc="${c}" style="font-size:20px;background:${hex(OWL_COL[c].c)};color:${c === 'white' ? '#111' : '#fff'}">🦉 ${OWL_COL[c].ko}<br><span style="font-size:15px">${c}</span></button>`).join('')}</div><div class="nav"><button class="bk" id="aoB">◀ 이전</button></div>`);
  $('#aoB').onclick = () => shop3('owl');
  document.querySelectorAll('#box [data-oc]').forEach(b => b.onclick = () => {
    const c = b.dataset.oc; g.speak(c);
    g.openModal(`<div class="h2">🦉 ${OWL_COL[c].ko} 부엉이 · 💎5</div><div id="aoBox"></div>`);
    g.sayBox($('#aoBox'), { en: 'I want this owl, please!', ko: '', pron: '', id: 'shop' }, { free: true, nextLabel: '◀ 다시 고르기', skip: adoptOwl, pass: () => {
      if ((S.inv.emerald || 0) < 5) { bv('Oh no! You need more emeralds.'); g.openModal(`<div class="h2">🦉 Ben</div><div class="en" style="font-size:22px">"Oh no! You need more emeralds."</div><p class="note">💎 ${S.inv.emerald || 0} / 5</p><div class="nav"><button class="bk" id="aoB2">◀ 이전</button></div>`); return $('#aoB2').onclick = () => shop3('owl'); }
      bv('Here is your new friend!');
      g.openModal(`<div class="h2">🦉 이름을 지어 줘요</div><div class="row">${OWL_NAMES.map(n => `<button class="bk y" data-on="${n}" style="font-size:20px">${n}</button>`).join('')}</div>`);
      document.querySelectorAll('#box [data-on]').forEach(b2 => b2.onclick = () => { const nm = b2.dataset.on; g.openModal(`<div class="h2">🦉 ${nm}</div><div id="aoBox2"></div>`);
        g.sayBox($('#aoBox2'), { en: `Your name is ${nm}!`, ko: '', pron: '', id: 'pet' }, { free: true, nextLabel: '◀ 다시 고르기', skip: adoptOwl, pass: () => {
          if (mg().pet) return g.closeModal(); S.inv.emerald -= 5; mg().pet = { c, name: nm, h: 0 }; g.save(); hud(); sfx('ding'); passMis(); addHP(2, '부엉이 입양');
          giftReveal(`🦉 ${nm}가 지오 어깨에 앉았어요!`, [{ t: '이제 부엉이 편지는 내 부엉이가 가져와요 💌' }, { t: '🍪 부엉이 간식을 주면 💕가 쌓여요' }]);
        } }); });
    } });
  });
}
function petMenu(back) {
  const p = mg().pet; if (!p) return; const fed = p.fd === today();
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🦉 ${p.name} ${'💕'.repeat(Math.min(10, p.h || 0))}</div><p class="note">${fed ? '오늘 간식 먹었어요! 내일 또 줘요' : `🍪 부엉이 간식 ${S.inv.owl_treat || 0}개`}</p>
    <div class="nav">${back ? '<button class="bk" id="pmB">◀ 이전</button>' : ''}<button class="bk g" id="pmF" ${fed || !(S.inv.owl_treat > 0) ? 'disabled' : ''}>🍪 간식 주기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); if ($('#pmB')) $('#pmB').onclick = back; $('#pmF').onclick = feedPet;
}
function feedPet() {
  const p = mg().pet; if (!p) return say('🦉 부엉이 가게에서 부엉이를 먼저 입양해요!'); if (!(S.inv.owl_treat > 0)) return say('🍪 부엉이 간식이 없어요');
  if (p.fd === today()) { g.closeModal(); if (petM) petM.userData.flap = 1.5; return say(`${p.name}는 배불러요! 내일 또 줘요 💕`); }
  g.openModal(`<div class="h2">🦉 ${p.name}</div><img src="${g.img('owl_treat')}" style="width:56px;image-rendering:pixelated"><div id="fpBox"></div>`);
  g.sayBox($('#fpBox'), { en: `Here you go, ${p.name}!`, ko: '', pron: '', id: 'pet' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); S.inv.owl_treat--; p.fd = today(); p.h = (p.h || 0) + 1; g.save(); paintHot(); passMis(); sfx('ding'); g.speak(p.name); if (petM) { petM.userData.flap = 2; hearts({ b: { pos: P_.pos.clone(), h: 1.6 } }, 6); }
    say(`${p.name} 💕 ${p.h}`);
  } });
}
function tickPet(dt) {
  const p = mg().pet; if (!p || !girl) return;
  if (!petM) { petM = makeOwl(OWL_COL[p.c].c, OWL_COL[p.c].l); petM.scale.setScalar(.42); petM.position.set(.3, 1.28, -.02); girl.add(petM); const l = makeLabel(`🦉 ${p.name}`); l.position.set(0, 1.7, 0); l.scale.multiplyScalar(1.6); petM.add(l); petM.userData.flap = 0; }
  petM.visible = !owlP; const t = performance.now() / 1000, f = petM.userData.flap;
  petM.userData.wings.forEach(w => w.rotation.z = f > 0 ? w.userData.s * Math.sin(t * 16) * .8 : 0); if (f > 0) petM.userData.flap -= dt;
  petM.rotation.y = Math.sin(t * .7) * .5; petM.userData.env.forEach(e => e.visible = false);
}
// ───────── 🗝 반짝이는 보물 상자 (블록 대신 눈에 띄는 모양) ─────────
let CHEST_IMG = null;
function chestImg() {
  if (CHEST_IMG) return CHEST_IMG; const c = document.createElement('canvas'); c.width = 16; c.height = 14; const x = c.getContext('2d'), P = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  P('#7A3E12', 1, 3, 14, 10); P('#B5651D', 2, 4, 12, 8); P('#C9873E', 2, 1, 12, 3); P('#FFD93D', 1, 6, 14, 1); P('#FFD93D', 4, 1, 1, 12); P('#FFD93D', 11, 1, 1, 12); P('#E5333D', 7, 5, 2, 3); P('#fff', 7, 5, 1, 1); P('#FFF6B0', 0, 0, 1, 1); P('#FFF6B0', 15, 2, 1, 1);
  return CHEST_IMG = c.toDataURL();
}
function makeChest() {
  const g_ = new THREE.Group(), wood = lam(0xB5651D), gold = new THREE.MeshBasicMaterial({ color: 0xFFD93D }), add = (m, x, y, z) => { m.position.set(x, y, z); g_.add(m); return m; };
  add(box(.72, .42, .5, wood), 0, .21, 0); add(box(.76, .2, .54, lam(0xC9873E)), 0, .52, 0);
  [-.22, .22].forEach(x => add(box(.07, .64, .56, gold), x, .32, 0)); add(box(.76, .06, .56, gold), 0, .42, 0);
  add(box(.14, .16, .06, gold), 0, .36, .28); add(new THREE.Mesh(new THREE.OctahedronGeometry(.08), new THREE.MeshBasicMaterial({ color: 0xE5333D })), 0, .58, .27);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(.5, 'rgba(255,220,80,.35)'); gr.addColorStop(1, 'rgba(255,220,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); halo.scale.set(2.2, 2.2, 1); halo.position.y = .35; g_.add(halo);
  g_.traverse(o => o.userData.th = 'chest'); return g_;
}
// ───────── 🧙 친구들이 각자 살아 움직여요 ─────────
const ACT = { Max: { k: 'practice', p: [66.5, 59.5], tgt: [70.5, 59.5] }, Ella: { k: 'desk' }, Noah: { k: 'walk', wp: [[16, 25], [34, 25], [37, 40], [33, 51], [17, 51], [13, 40]] }, Lily: { k: 'fly', land: [46.5, 63.5] }, Finn: { k: 'lake', p: [61.5, 54.4] } };
let greetAll = 0, practiceTgt = null, shots = [];
function actInit() {
  const Y = BASE + 1; practiceTgt = new THREE.Group(); const post = box(.12, 1.2, .12, lam(0x5A3A1A)); post.position.y = .6; practiceTgt.add(post);
  [[.5, 0xE5333D], [.36, 0xFFFFFF], [.22, 0xE5333D], [.1, 0xFFE14D]].forEach(([r, c], i) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .06, 18), lam(c)); d.rotation.z = Math.PI / 2; d.position.set(-.04 - i * .012, 1.35, 0); practiceTgt.add(d); });
  practiceTgt.position.set(ACT.Max.tgt[0], Y, ACT.Max.tgt[1]); scene.add(practiceTgt);
  students.forEach(s => { s.act = ACT[s.st.n]; s.wi = 0; s.st2 = { ph: 'fly', t: 25 }; if (s.act.k === 'walk') { const [x, z] = s.act.wp[0]; s.m.position.set(x + .5, hMagic(x, z) + 1, z + .5); }
    if (s.act.k === 'fly') { const bm = new THREE.Group(), st = box(.06, .06, 1.5, lam(0x8A5A2B)), bb = box(.26, .26, .34, lam(0xE8C35A)); st.position.y = .55; bb.position.set(0, .55, -.85); bm.add(st, bb); s.m.add(bm); s.broomM = bm; } });
}
function actTick(s, dt, t, near) {
  const Y = BASE + 1, A = s.act, gy = (x, z) => hMagic(Math.floor(x), Math.floor(z)) + 1, look = () => { s.m.rotation.y = Math.atan2(P_.pos.x - s.m.position.x, P_.pos.z - s.m.position.z); };
  if (A.k === 'desk') { const [x, z] = DESKS[s.idx]; s.m.position.set(x, Y, z); near ? look() : s.m.rotation.y = Math.PI; return; }
  if (A.k === 'practice' || A.k === 'lake') {
    s.m.position.set(A.p[0], gy(A.p[0], A.p[1]), A.p[1]); if (near) return look();
    s.m.rotation.y = A.k === 'practice' ? Math.PI / 2 : Math.PI;
    if ((s.cast2 = (s.cast2 || 2) - dt) <= 0) { s.cast2 = A.k === 'practice' ? 2.6 : 4.5; const w = new THREE.Vector3(); s.m.userData.tip.getWorldPosition(w);
      if (A.k === 'practice') { const b = new THREE.Mesh(new THREE.OctahedronGeometry(.14), new THREE.MeshBasicMaterial({ color: [0xFFE14D, 0x5CE1E6, 0xFF8FD8][Math.floor(t) % 3] })); b.position.copy(w); scene.add(b); shots.push({ m: b, from: w.clone(), to: new THREE.Vector3(A.tgt[0] - .1, Y + 1.35, A.tgt[1]), t: 0 }); }
      else { for (let k = 0; k < 5; k++) puff(w, k % 2 ? 'smoke' : 'spark'); const sp = new THREE.Vector3(A.p[0] + (Math.random() - .5) * 4, BASE + .9, A.p[1] - 2.5 - Math.random() * 1.5); for (let k = 0; k < 6; k++) puff(sp, 'spark'); } }
    return;
  }
  if (A.k === 'walk') {
    if (near) { s.m.rotation.x = 0; return look(); }
    if (s.wait > 0) { s.wait -= dt; s.m.rotation.x = .25; return; } s.m.rotation.x = 0;
    const [tx, tz] = A.wp[s.wi], dx = tx + .5 - s.m.position.x, dz = tz + .5 - s.m.position.z, d = Math.hypot(dx, dz);
    if (d < .3) { s.wi = (s.wi + 1) % A.wp.length; s.wait = 3 + Math.random() * 3; return; }
    const st = Math.min(d, 1.2 * dt); s.m.position.x += dx / d * st; s.m.position.z += dz / d * st; s.m.position.y = gy(s.m.position.x, s.m.position.z) + Math.abs(Math.sin(t * 7 + s.bob)) * .07; s.m.rotation.y = Math.atan2(dx, dz); return;
  }
  if (A.k === 'fly') {
    const F = s.st2; F.t -= dt; if (F.t <= 0) { F.ph = F.ph === 'fly' ? 'rest' : 'fly'; F.t = F.ph === 'fly' ? 28 : 22; for (let k = 0; k < 10; k++) puff(s.m.position.clone().add(new THREE.Vector3(0, 1, 0)), 'spark'); }
    if (F.ph === 'fly') { s.a = (s.a || 0) + dt * .32; const x = 56.5 + Math.cos(s.a) * 13, z = 52 + Math.sin(s.a) * 13; s.m.position.set(x, Y + 5 + Math.sin(t * 1.3) * .8, z); s.m.rotation.y = Math.atan2(-Math.sin(s.a), Math.cos(s.a)) + Math.PI; s.broomM.visible = true; s.broomM.position.set(0, 0, 0); s.broomM.rotation.set(0, 0, 0); if (Math.random() < dt * 8) puff(s.m.position.clone().add(new THREE.Vector3(0, .5, 0)), 'spark'); }
    else { s.m.position.set(A.land[0], gy(A.land[0], A.land[1]), A.land[1]); near ? look() : s.m.rotation.y = 0; s.broomM.position.set(.45, .4, 0); s.broomM.rotation.set(-1.3, 0, 0); }
  }
}
function tickShots(dt) {
  shots = shots.filter(b => { b.t += dt / .55; b.m.position.lerpVectors(b.from, b.to, Math.min(1, b.t)); b.m.position.y += Math.sin(Math.min(1, b.t) * Math.PI) * .6; b.m.rotation.y += dt * 8;
    if (b.t >= 1) { for (let k = 0; k < 8; k++) puff(b.to, 'spark'); sfx('pop'); if (practiceTgt) practiceTgt.userData.wob = .6; scene.remove(b.m); return false; } return true; });
  if (practiceTgt && practiceTgt.userData.wob > 0) { practiceTgt.userData.wob -= dt; practiceTgt.rotation.z = Math.sin(practiceTgt.userData.wob * 30) * .12 * practiceTgt.userData.wob; }
}

// ───── 🏆 하우스 컵 ─────
const HOUSES = { owl: { ko: '🦉 부엉이 하우스', en: 'Owl House', c: '#3F6FD8' }, fox: { ko: '🦊 여우 하우스', en: 'Fox House', c: '#E5733D' } };
const weekKey = () => { const d = new Date(today() + 'T00:00'); const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return mon.toISOString().slice(0, 10); };
function hcup() { const M = mg(); const wk = weekKey(); if (!M.hc || M.hc.wk !== wk) { const prev = M.hc; M.hc = { wk, owl: 0, fox: 0, rd: '', prev: prev && prev.wk ? { owl: prev.owl, fox: prev.fox } : null, shown: 0 }; }
  if (M.hc.rd !== today() && M.house) { M.hc.rd = today(); const rival = M.house === 'owl' ? 'fox' : 'owl'; M.hc[rival] += 4 + Math.floor(Math.random() * 5); } return M.hc; }
function addHP(n, why) { const M = mg(); if (!M.house) return; const H = hcup(); H[M.house] += n; g.save(); g.toast(`${HOUSES[M.house].ko} +${n}점 · ${why}`); drawCup(); }
let cupMesh = null;
function drawCup() {
  if (!cupMesh) return; const H = hcup(), cv = cupMesh.userData.cv, x = cv.getContext('2d');
  x.fillStyle = '#2A1850'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#FFE14D'; x.font = 'bold 22px sans-serif'; x.fillText('🏆 HOUSE CUP', 46, 30);
  const mx = Math.max(10, H.owl, H.fox);
  [['owl', 60], ['fox', 115]].forEach(([k, y]) => { x.fillStyle = HOUSES[k].c; x.fillRect(16, y, 200 * H[k] / mx, 30); x.fillStyle = '#fff'; x.font = 'bold 18px sans-serif'; x.fillText(`${k === 'owl' ? 'OWL' : 'FOX'} ${H[k]}`, 22, y + 22); });
  cupMesh.material.map.needsUpdate = true;
}
function chooseHouse(then) {
  lspeak('Which house do you want to join?');
  g.openModal(`${lunaTop()}<div class="en" style="font-size:24px">"Which house do you want to join?"</div><p class="note">우리 팀을 골라요! 수업·보물·동물 돌보기를 하면 팀 점수가 올라가요</p>
    <div class="row"><button class="bk" data-hs="owl" style="background:#BFD3FF;font-size:20px">🦉 Owl House</button><button class="bk" data-hs="fox" style="background:#FFD2B8;font-size:20px">🦊 Fox House</button></div>`);
  document.querySelectorAll('#box [data-hs]').forEach(b => b.onclick = () => {
    const k = b.dataset.hs; g.openModal(`<div class="h2">${HOUSES[k].ko}</div><div id="hsBox"></div>`);
    g.sayBox($('#hsBox'), { en: `I want to join ${HOUSES[k].en}!`, ko: '', pron: '', id: 'house' }, { free: true, nextLabel: '◀ 다시 고르기', skip: () => chooseHouse(then), pass: () => { mg().house = k; hcup(); g.save(); lspeak('Welcome to your new house!'); giftReveal(`${HOUSES[k].ko}에 들어갔어요!`, [{ t: '활동할 때마다 팀 점수가 쌓여요' }, { t: '일요일이 지나면 우승 팀을 발표해요 🏆' }], then); } });
  });
}
function cupCheck() {   // 새 주가 시작되면 지난주 우승 발표
  const M = mg(); if (!M.house) return; const H = hcup(); if (!H.prev || H.shown) return; H.shown = 1; g.save();
  const win = H.prev.owl >= H.prev.fox ? 'owl' : 'fox', mine = win === M.house;
  if (mine) { g.give('diamond', 2); g.give('emerald', 5); }
  setTimeout(() => { lspeak(mine ? 'Congratulations! Your house won the cup!' : 'Good try! Next week, you can win!'); giftReveal(`🏆 지난주 우승: ${HOUSES[win].ko}`, [{ t: `🦉 ${H.prev.owl}점 · 🦊 ${H.prev.fox}점` }, { t: mine ? '🎉 우리 팀 우승! 다이아 2 + 에메랄드 5' : '이번 주에 다시 도전해요!' }]); }, 1500);
}
// ───── 🪄 올리버 할아버지의 지팡이 가게 ─────
const MSHOP = ['wand', 'cape', 'wizhat'];
let oliverG = null; const ospeak = t => g.speak(t, false, 'oliver_');
function shopOliver(pre) {
  const L = look(), sel = pre || null, k = sel && cKey(sel);
  if (!pre) ospeak("Welcome to my wand shop!");
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🪄 Oliver's Wand Shop</div><p class="note">💎 에메랄드 ${S.inv.emerald || 0} · 마법사 교복을 골라요</p>
    <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;justify-content:center"><div>${mirrorHTML()}</div>
    <div style="flex:1;min-width:240px;text-align:left"><div style="display:flex;gap:6px;flex-wrap:wrap">${MSHOP.map(kk => `<button class="bk ${k === kk ? 'y' : ''}" data-mk="${kk}" style="min-height:60px;font:400 14px Jua">${clothImg(kk + ':' + (k === kk ? cCol(sel) : 'purple'), 34)}<br>${CLOTHES[kk].ko} 💎${CLOTHES[kk].cost}</button>`).join('')}</div>
    ${k ? `<div style="font:400 15px Jua;margin-top:6px">🎨 색깔</div><div style="display:flex;gap:4px;flex-wrap:wrap">${Object.keys(CCOL).map(c => `<button data-mc="${c}" style="width:38px;height:38px;border:${cCol(sel) === c ? '4px solid #111' : '2px solid #555'};background:${hex(CCOL[c])};border-radius:8px;position:relative">${S.closet.includes(k + ':' + c) ? '<span style="position:absolute;right:-4px;top:-8px;font-size:14px">✅</span>' : ''}</button>`).join('')}</div>` : ''}</div></div>
    <div class="nav"><button class="bk" id="osWr">🚪 내 옷 갈아입기</button>${sel && !S.closet.includes(sel) ? '<button class="bk g" id="osBuy">🗣 주세요! ▶</button>' : ''}</div>`);
  mirrorShow(sel ? { wear: wearWith(L.wear, sel), hair: L.hair } : L);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#osWr').onclick = () => wardrobeMenu(() => shopOliver());
  document.querySelectorAll('#box [data-mk]').forEach(b => b.onclick = () => { g.speak(CLOTHES[b.dataset.mk].en); shopOliver(b.dataset.mk + ':' + (k === b.dataset.mk ? cCol(sel) : 'purple')); });
  document.querySelectorAll('#box [data-mc]').forEach(b => b.onclick = () => { g.speak(b.dataset.mc); shopOliver(k + ':' + b.dataset.mc); });
  if ($('#osBuy')) $('#osBuy').onclick = () => {
    const cost = CLOTHES[k].cost; g.openModal(`<div class="h2">🗣 올리버 할아버지에게</div>${clothImg(sel, 64)}<div id="osBox"></div>`);
    g.sayBox($('#osBox'), { en: `Can I have a ${clothEn(sel)}, please?`, ko: '', pron: '', id: 'shop' }, { free: true, nextLabel: '◀ 이전', skip: () => shopOliver(sel), pass: () => {
      passMis();
      if ((S.inv.emerald || 0) < cost) { ospeak('Oh dear! You need more emeralds.'); return g.openModal(`<div class="h2">🪄 Oliver</div><div class="en" style="font-size:22px">"Oh dear! You need more emeralds."</div><p class="note">💎 ${S.inv.emerald || 0} / ${cost}</p><div class="nav"><button class="bk" id="osB2">◀ 이전</button></div>`), $('#osB2').onclick = () => shopOliver(sel); }
      S.inv.emerald -= cost; S.closet.push(sel); g.save(); paintHot(); hud(); sfx('ding'); fenceDirty = true; ospeak('Here you are! It looks magical!');
      g.openModal(`<div class="h2">🛍 샀어요!</div>${clothImg(sel, 80)}<p style="font:400 20px Jua">Oliver: "Here you are! It looks magical!"</p><div class="nav"><button class="bk" id="osMore">◀ 더 보기</button><button class="bk g" id="osWear">👗 지금 입기 ▶</button></div>`);
      $('#osMore').onclick = () => shopOliver(); $('#osWear').onclick = () => wardrobeMenu(() => shopOliver(), sel);
    } });
  };
}
// ───── 🦄 마법 동물 마당 ─────
const YARD_ANI = [{ k: 'unicorn', en: 'unicorn', ko: '유니콘', x: 22.5, z: 32.5 }, { k: 'unicorn', en: 'unicorn', ko: '유니콘', x: 28.5, z: 36.5 }, { k: 'bunny', en: 'bunny', ko: '마법 토끼', x: 25.5, z: 31.5 }, { k: 'bunny', en: 'bunny', ko: '마법 토끼', x: 21.5, z: 38.5 }, { k: 'bunny', en: 'bunny', ko: '마법 토끼', x: 29.5, z: 30.5 }, { k: 'owl', en: 'owl', ko: '부엉이', x: 18.5, z: 28.5 }];
const ANI_FOOD = { unicorn: ['apple', 'carrot'], bunny: ['carrot'], owl: ['cookie', 'bread'] };
let yardA = [];
function makeUnicorn() { const g_ = new THREE.Group(), w = lam(0xF8F4FF), add = (m, x, y, z) => { m.position.set(x, y, z); g_.add(m); return m; };
  add(box(.6, .5, 1.1, w), 0, .9, 0); [[-.2, -.4], [.2, -.4], [-.2, .4], [.2, .4]].forEach(([a, b]) => add(box(.14, .65, .14, w), a, .33, b));
  add(box(.32, .5, .32, w), 0, 1.3, .55); add(box(.32, .3, .5, w), 0, 1.5, .75); const horn = add(new THREE.Mesh(new THREE.ConeGeometry(.07, .4, 6), new THREE.MeshBasicMaterial({ color: 0xFFD94D })), 0, 1.85, .82); horn.rotation.x = .4;
  [0xFF6FA0, 0xFFD93D, 0x5CE1E6, 0xC77DFF].forEach((c, i) => add(box(.08, .14, .16, new THREE.MeshBasicMaterial({ color: c })), 0, 1.65 - i * .12, .5 - i * .1)); add(box(.1, .5, .1, new THREE.MeshBasicMaterial({ color: 0xFF8FD8 })), 0, .9, -.6).rotation.x = .5;
  [-1, 1].forEach(s => add(box(.04, .06, .02, lam(0x222222)), s * .17, 1.55, .9)); return g_; }
function makeBunny() { const g_ = new THREE.Group(), w = lam(0xFFFFFF), add = (m, x, y, z) => { m.position.set(x, y, z); g_.add(m); return m; };
  add(box(.32, .28, .42, w), 0, .16, 0); add(box(.26, .24, .24, w), 0, .36, .2); [-1, 1].forEach(s => { add(box(.07, .3, .05, w), s * .07, .6, .18); add(box(.04, .2, .02, lam(0xFFB6C8)), s * .07, .6, .21); add(box(.04, .04, .02, lam(0x222222)), s * .07, .4, .33); }); add(box(.1, .1, .1, w), 0, .2, -.24); return g_; }
function yardInit() {
  YARD_ANI.forEach((d, i) => { const m = d.k === 'unicorn' ? makeUnicorn() : d.k === 'bunny' ? makeBunny() : makeOwl(); const y = hMagic(Math.floor(d.x), Math.floor(d.z)) + 1;
    m.position.set(d.x, d.k === 'owl' ? y + .55 : y, d.z); if (d.k === 'owl') m.scale.setScalar(.8); scene.add(m); const a = { d, m, i, y, tx: d.x, tz: d.z, t: Math.random() * 3, hop: 0 }; m.traverse(o => { if (o.isMesh) o.userData.yard = i; }); yardA.push(a); });
  const l = makeLabel('🦄 마법 동물 마당 · Magic Animals'); l.position.set(25, BASE + 4, 35); scene.add(l);
}
function tickYard(dt) {
  const t = performance.now() / 1000;
  yardA.forEach(a => { if (a.d.k === 'owl') { if (!ghostOn()) a.m.rotation.y = Math.atan2(P_.pos.x - a.m.position.x, P_.pos.z - a.m.position.z); a.m.userData.wings.forEach(w => w.rotation.z = a.hop > 0 ? w.userData.s * Math.sin(t * 14) * .7 : 0); if (a.hop > 0) a.hop -= dt; return; }
    if ((a.t -= dt) <= 0) { a.t = 2 + Math.random() * 4; a.tx = YARD_B[0] + 1.5 + Math.random() * (YARD_B[1] - YARD_B[0] - 3); a.tz = YARD_B[2] + 1.5 + Math.random() * (YARD_B[3] - YARD_B[2] - 3); }
    const dx = a.tx - a.m.position.x, dz = a.tz - a.m.position.z, d = Math.hypot(dx, dz), sp = a.d.k === 'bunny' ? 1.2 : .7;
    if (d > .2) { a.m.position.x += dx / d * Math.min(d, sp * dt); a.m.position.z += dz / d * Math.min(d, sp * dt); a.m.rotation.y = Math.atan2(dx, dz); }
    a.m.position.y = a.y + (a.d.k === 'bunny' && d > .2 ? Math.abs(Math.sin(t * 9 + a.i)) * .25 : 0) + (a.hop > 0 ? Math.abs(Math.sin(a.hop * 8)) * .5 : 0); if (a.hop > 0) { a.hop -= dt; if (a.d.k === 'unicorn' && Math.random() < .5) puff(new THREE.Vector3(a.m.position.x, a.m.position.y + 1.6, a.m.position.z), 'spark'); } });
}
function hitYard() { const objs = []; yardA.forEach(a => a.m.traverse(o => { if (o.isMesh) objs.push(o); })); const hs = ray.intersectObjects(objs, false); return hs.length ? hs[0].object.userData.yard : null; }
function feedYard(i) {
  const a = yardA[i], d = a.d; if (a.m.position.distanceTo(P_.pos) > 6) return say(`${d.ko}에게 가까이 가자!`);
  const M = mg(); M.fed = M.fed && M.fed.d === today() ? M.fed : { d: today() }; const foods = ANI_FOOD[d.k].filter(f => S.inv[f] > 0);
  if (M.fed[i]) { a.hop = 1.2; sfx('pop'); return say(`${d.ko}가 배불러요! 내일 또 줘요 💕`); }
  if (!foods.length) return say(`${d.ko}는 ${ANI_FOOD[d.k].map(f => g.ITEMS[f]).join('·')}를 좋아해요!`);
  const f = foods[0], fen = { apple: 'an apple', carrot: 'a carrot', cookie: 'a cookie', bread: 'some bread' }[f];
  g.openModal(`<div class="h2">${d.k === 'unicorn' ? '🦄' : d.k === 'bunny' ? '🐰' : '🦉'} ${d.ko} · ${d.en}</div><img src="${g.img(f)}" style="width:56px;image-rendering:pixelated"><div id="fyBox"></div>`);
  g.sayBox($('#fyBox'), { en: `Here is ${fen} for you!`, ko: '', pron: '', id: 'yard' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); S.inv[f]--; M.fed[i] = 1; paintHot(); a.hop = 2; sfx('ding'); g.speak(d.en); hearts({ b: { pos: a.m.position.clone(), h: 1.4 } }, 5); passMis();
    if (Object.keys(M.fed).filter(k => k !== 'd').length === 1) addHP(2, '동물 돌보기'); g.save();
  } });
}
// ───── 🌟 천문대: 별 이어서 별자리 만들기 ─────
const CONST = [{ en: 'a star', ko: '별', pts: [[.5, .05], [.62, .38], [.95, .38], [.68, .6], [.8, .95], [.5, .72], [.2, .95], [.32, .6], [.05, .38], [.38, .38]] }, { en: 'a heart', ko: '하트', pts: [[.5, .3], [.7, .1], [.92, .25], [.85, .55], [.5, .92], [.15, .55], [.08, .25], [.3, .1]] }, { en: 'a house', ko: '집', pts: [[.2, .9], [.2, .45], [.5, .1], [.8, .45], [.8, .9]] }, { en: 'a fish', ko: '물고기', pts: [[.1, .5], [.35, .25], [.7, .3], [.88, .15], [.88, .85], [.7, .7], [.35, .75]] }, { en: 'a moon', ko: '달', pts: [[.6, .05], [.3, .2], [.18, .5], [.3, .8], [.6, .95], [.45, .7], [.4, .5], [.45, .3]] }];
const NUMW10 = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function starGame() {
  const M = mg(), C = CONST[(M.stars = M.stars && M.stars.d === today() ? M.stars : { d: today(), n: 0 }).n % CONST.length]; let next = 0;
  const W = 300, H = 300, draw = () => {
    const cv = $('#stCv'); if (!cv) return; const x = cv.getContext('2d'); x.fillStyle = '#0C0C2A'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect((i * 97) % W, (i * 53) % H, 1.5, 1.5); }
    x.strokeStyle = '#FFE14D'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < next; i++) { const [a, b] = C.pts[i]; i ? x.lineTo(a * W, b * H) : x.moveTo(a * W, b * H); } if (next === C.pts.length) x.closePath(); x.stroke();
    C.pts.forEach(([a, b], i) => { x.fillStyle = i < next ? '#FFE14D' : '#fff'; x.beginPath(); x.arc(a * W, b * H, i === next ? 9 : 6, 0, 7); x.fill(); x.fillStyle = '#FFB'; x.font = 'bold 14px sans-serif'; x.fillText(String(i + 1), a * W + 9, b * H - 6); });
  };
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🌟 별자리 잇기 · Stars</div><p class="note">1번 별부터 차례로 톡! 숫자를 영어로 들려줘요</p><canvas id="stCv" width="${W}" height="${H}" style="border:4px solid #111;border-radius:8px;touch-action:none;max-width:86vw"></canvas><p id="stMsg" style="font:400 20px Jua;min-height:28px"></p>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); draw();
  $('#stCv').onpointerdown = e => {
    const r = e.target.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, [a, b] = C.pts[next] || [];
    if (a == null) return; if (Math.hypot(px - a, py - b) < .08) { g.speak(NUMW10[next]); next++; sfx('pop'); draw(); if (next === C.pts.length) finish(); } else $('#stMsg').textContent = `${next + 1}번 별을 찾아요 ⭐`;
  };
  const finish = () => {
    $('#stMsg').textContent = `✨ ${C.ko}!`; M.stars.n++; g.save();
    setTimeout(() => { g.openModal(`<div class="h2">🌟 별자리 완성!</div><div id="stBox"></div>`); g.sayBox($('#stBox'), { en: `It's ${C.en}!`, ko: '', pron: '', id: 'stars' }, { free: true, nextLabel: '닫기', skip: () => g.closeModal(), pass: () => { g.closeModal(); passMis(); if (M.stars.n === 1) { addHP(2, '별자리'); mgXP(1, '천문대'); } sfx('ding'); } }); }, 900);
  };
}
// ───── 🧹 빗자루 비행 수업 ─────
let broom = null, broomMesh = null;
// 🧹 빗자루: 비행 수업(오늘의 링 · 매일 모양·자리가 바뀌어요) / 혼자 날기(링 없음)
const RING_SHAPES = [{ k: 'circle', ko: '동그라미 ⭕', en: 'circle', seg: 32, rot: 0 }, { k: 'triangle', ko: '세모 🔺', en: 'triangle', seg: 3, rot: Math.PI / 2 }, { k: 'square', ko: '네모 🟦', en: 'square', seg: 4, rot: Math.PI / 4 }, { k: 'diamond', ko: '마름모 🔷', en: 'diamond', seg: 4, rot: 0 }, { k: 'hexagon', ko: '육각형 ⬡', en: 'hexagon', seg: 6, rot: 0 }];
const RING_AREAS = [[56.5, 64, 11], [38, 78, 10], [76, 66, 12], [72, 84, 10], [30, 60, 9]];
function ringDay() {
  const FO = REGION === 'forest', AR = FO ? [[40, 70, 13], [46, 56, 12], [32, 82, 12], [56, 78, 12]] : RING_AREAS;   // 🌲 숲에선 숲 위 코스
  const rnd = mulberry(today().split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, FO ? 91 : 77)), sh = RING_SHAPES[Math.floor(rnd() * RING_SHAPES.length)], [cx, cz, r] = AR[Math.floor(rnd() * AR.length)];
  const a0 = rnd() * Math.PI * 2, dir = rnd() < .5 ? 1 : -1, wav = 1 + Math.floor(rnd() * 3);
  const pts = Array.from({ length: 8 }, (_, i) => { const a = a0 + dir * i / 8 * Math.PI * 2, rr = r * (.75 + rnd() * .5); const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr; return [x, (FO && Math.hypot(x - F_TREE[0], z - F_TREE[1]) < 8) ? BASE + 17 : BASE + (FO ? 10 : 5) + Math.round((Math.sin(i * wav) + 1) * 2.5), z]; });   // 큰 나무 잎 위로
  return { sh, pts, c: [cx, cz] };
}
let ringM = [];
function broomMenu() {
  const D = ringDay(), M = mg(), done = M.broomD === today();
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🧹 빗자루</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="bmLes" style="font-size:20px;min-width:280px">🎓 비행 수업 · 오늘의 링 ${D.sh.ko}${done ? ' ✔' : ''}</button><button class="bk g" id="bmFree" style="font-size:20px;min-width:280px">🧹 혼자 날기</button></div>
    <div class="nav"><button class="bk" id="bmX">◀ 나가기</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#bmX').onclick = () => g.closeModal();
  $('#bmLes').onclick = () => broomStart(false); $('#bmFree').onclick = () => broomStart(true);
}
function broomStart(free, rideDragon) {
  if (broom) return; const M = mg(), guide = !free && !M.broomGuided, D = ringDay();
  g.openModal(`<div class="h2">${free ? '🧹 혼자 날기' : `🎓 비행 수업 · 오늘의 링 ${D.sh.ko}`}</div>${guide ? '<div style="font:400 18px Jua;text-align:left;max-width:380px;margin:0 auto;line-height:1.7">⬆⬇⬅➡ 버튼으로 날아요 (누르면 영어로 말해요)<br>⭕ 반짝이는 링 8개를 모두 통과하면 수업 끝!<br>🛬 <b>Land!</b> 버튼을 누르면 언제든 내려와요</div>' : ''}<div id="brBox"></div>`);
  g.sayBox($('#brBox'), { en: "Let's fly!", ko: '', pron: '', id: 'broom' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); if (guide) { M.broomGuided = 1; g.save(); }
    broom = { t: 0, got: 0, free, dragon: !!(rideDragon && dragonG), ctl: { up: 0, down: 0, left: 0, right: 0 } };
    if (broom.dragon) { g.speak(`Let's fly, ${mg().dragon.name}!`); dragonG.scale.setScalar(2); }
    if (!broomMesh) { broomMesh = new THREE.Group(); const st = box(.08, .08, 1.6, lam(0x8A5A2B)); const br = box(.3, .3, .4, lam(0xE8C35A)); br.position.z = -.9; broomMesh.add(st, br); broomMesh.position.set(0, .55, 0); }
    if (!broom.dragon) girl.add(broomMesh); ringM.forEach(r => scene.remove(r)); ringM = [];
    if (free) { P_.pos.y += 3; }
    else {
      const [x0, y0, z0] = D.pts[0], [x1, , z1] = D.pts[1]; P_.pos.set(x0 - (x1 - x0) * .9, y0 - .6, z0 - (z1 - z0) * .9); yaw = Math.atan2(-(x1 - x0), -(z1 - z0));
      ringM = D.pts.map(([x, y, z], i) => { const nx = D.pts[(i + 1) % 8], r = new THREE.Mesh(new THREE.TorusGeometry(1.4, .13, 6, D.sh.seg), new THREE.MeshBasicMaterial({ color: [0xFFE14D, 0x5CE1E6, 0xFF8FD8][i % 3] })); r.position.set(x, y, z); r.rotation.y = Math.atan2(nx[0] - x, nx[2] - z); r.rotation.z = D.sh.rot; r.userData.ok = 0; scene.add(r); return r; });
      const hb = document.createElement('div'); hb.id = 'brHud'; hb.style.cssText = 'position:fixed;top:96px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(255,248,231,.95);border:3px solid #111;border-radius:10px;padding:4px 14px;font:400 20px Jua'; document.body.appendChild(hb);
    }
    const pad = document.createElement('div'); pad.id = 'brPad'; pad.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:6;display:grid;grid-template-columns:repeat(3,74px);gap:6px';
    [['', ''], ['up', 'Up! ⬆'], ['', ''], ['left', '⬅ Left!'], ['land', 'Land! 🛬'], ['right', 'Right! ➡'], ['', ''], ['down', 'Down! ⬇'], ['', '']].forEach(([k, l]) => { const b = document.createElement('button'); b.className = 'bk'; b.style.cssText = `height:62px;font:400 16px Jua;${k ? '' : 'visibility:hidden'}`; b.textContent = l;
      if (k === 'land') { b.style.background = '#FFE14D'; b.onpointerdown = e => { e.preventDefault(); g.speak('Land!'); broomEnd(); }; }
      else if (k) { b.onpointerdown = e => { e.preventDefault(); broom.ctl[k] = 1; g.speak(k[0].toUpperCase() + k.slice(1) + '!'); }; b.onpointerup = b.onpointerleave = () => { if (broom) broom.ctl[k] = 0; }; } pad.appendChild(b); });
    document.body.appendChild(pad); $('#joy').style.visibility = 'hidden';
  } });
}
function tickBroom(dt) {
  if (!broom) return; const B_ = broom, c = B_.ctl; B_.t += dt;
  yaw += (c.left - c.right) * 1.6 * dt; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), sp = 6.5;
  const ox = P_.pos.x, oz = P_.pos.z; P_.pos.x = Math.max(8, Math.min(SX - 8, P_.pos.x + fx * sp * dt)); P_.pos.z = Math.max(8, Math.min(SZ - 8, P_.pos.z + fz * sp * dt)); P_.pos.y = Math.max(BASE + 2, Math.min(BASE + (REGION === 'forest' ? 18 : 14), P_.pos.y + (c.up - c.down) * 3.5 * dt)); P_.vel.set(0, 0, 0);
  if (REGION === 'forest' && fFlyOK(ox, oz) && !fFlyOK(P_.pos.x, P_.pos.z)) { P_.pos.x = ox; P_.pos.z = oz; if (!B_.wallT || B_.t - B_.wallT > 4) { B_.wallT = B_.t; say('🔒 그쪽은 아직 잠긴 곳이라 못 가요'); } }   // 잠긴 구역 위로는 못 날아요
  girl.rotation.y = Math.atan2(fx, fz); if (Math.random() < dt * 10) puff(new THREE.Vector3(P_.pos.x - fx, P_.pos.y + .5, P_.pos.z - fz), 'spark');
  if (B_.free) return;
  ringM.forEach(r => { r.rotation.x = 0; if (!r.userData.ok && r.position.distanceTo(new THREE.Vector3(P_.pos.x, P_.pos.y + .8, P_.pos.z)) < 1.7) { r.userData.ok = 1; r.material.color.set(0x6CD46A); B_.got++; sfx('ding'); g.speak(B_.got >= 8 ? 'Wow!' : 'Yay!'); } });
  const hb = $('#brHud'); if (hb) hb.textContent = `${ringDay().sh.ko.split(' ')[1]} ${B_.got} / 8`;
  if (B_.got >= 8) broomEnd();
}
function popUp() {   // 블록(나뭇잎 등) 속에 있으면 위로 꺼내요 (나무 꼭대기에 올라서요)
  if (!collides(P_.pos, .28, 1.8)) return false; for (let y = Math.ceil(P_.pos.y); y < SY + 4; y++) { const v = P_.pos.clone(); v.y = y + .01; if (!collides(v, .28, 1.8)) { P_.pos.copy(v); P_.vel.set(0, 0, 0); return true; } } return false;
}
const fFlyOK = (x, z) => (x >= 6 && x <= 77 && z >= 31 && z <= 104) || (fLockOpen('cave') && x >= 4 && x <= 39 && z >= 4 && z <= 31) || (fLockOpen('mush') && x >= 41 && x <= 70 && z >= 4 && z <= 31) || (fLockOpen('valley') && x >= 78 && x <= SX - 2 && z >= 42 && z <= 54) || (fLockOpen('camp') && x >= 72 && x <= 88 && z >= 14 && z <= 36);
function broomEnd() {
  const B_ = broom; if (!B_) return; broom = null; try { popUp(); } catch (e) {} $('#brPad') && $('#brPad').remove(); $('#brHud') && $('#brHud').remove(); $('#joy').style.visibility = ''; girl.remove(broomMesh);
  if (B_.dragon && dragonG) { dragonG.scale.setScalar([.6, .9, 1.3][dragonStage()] || 1.3); dragonB.copy(dragonG.position); g.speak(`Thank you, ${mg().dragon.name}!`); if (REGION === 'forest' && !fS().fly1) { fS().fly1 = today(); g.save(); setTimeout(() => { finnSpeak('Wow, Jio! You can fly a dragon!'); say('🌲 토비: "Wow, Jio! You can fly a dragon!"'); }, 1600); } } ringM.forEach(r => scene.remove(r)); ringM = [];
  if (B_.free) return;
  const M = mg(), dk = B_.dragon ? (REGION === 'forest' ? 'fdr' : 'drRace') : 'broom', first = M[dk + 'D'] !== today(), sec = Math.round(B_.t), all = B_.got >= 8; if (all) M[dk + 'D'] = today(); const bk = dk + 'Best'; M[bk] = all && (!M[bk] || sec < M[bk]) ? sec : M[bk]; g.save();
  if (first && all) { addHP(3, B_.dragon ? '용 링 경주' : '비행 수업'); mgXP(1, B_.dragon ? '용 링 경주' : '비행 수업'); }
  giftReveal(`${B_.dragon ? '🐉' : '🧹'} 링 ${B_.got} / 8`, [{ t: all ? `🌟 모두 통과! ⏱ ${sec}초${M[bk] ? ` · 최고 ${M[bk]}초` : ''}` : '다음에 다시 도전해 봐요!' }, { t: '내일은 링 모양과 자리가 바뀌어요 ✨' }]);
}
// ───── 🐉 아기 용 ─────
let dragonG = null, dragonB = null;
const DRAGON_NAMES = ['Sparky', 'Ruby', 'Puff'];
try { window.ENG.addNames([...OWL_NAMES, ...DRAGON_NAMES]); } catch (e) {}   // 🗣 펫·용 이름은 인식기가 못 적어도 OK
const dragonStage = () => { const D = mg().dragon; if (!D || !D.hatch) return -1; const days = daysSince(D.hatch); return days >= 6 ? 2 : days >= 3 ? 1 : 0; };
function makeDragon() {
  const g_ = new THREE.Group(), body = lam(0x8A5AD8), belly = lam(0xFFD9A0), add = (m, x, y, z) => { m.position.set(x, y, z); g_.add(m); return m; };
  add(box(.5, .45, .8, body), 0, .5, 0); add(box(.3, .3, .05, belly), 0, .45, .41); add(box(.36, .34, .4, body), 0, .85, .45); add(box(.24, .14, .2, body), 0, .8, .7);
  [-1, 1].forEach(s => { add(box(.07, .07, .02, lam(0xFFFFFF)), s * .1, .92, .66); add(box(.04, .04, .02, lam(0x111111)), s * .1, .92, .675); add(new THREE.Mesh(new THREE.ConeGeometry(.05, .18, 5), lam(0xFFE14D)), s * .1, 1.1, .4); });
  const tail = add(box(.16, .14, .6, body), 0, .45, -.65); tail.rotation.x = .3; [[-.15, .4], [.15, .4], [-.15, -.3], [.15, -.3]].forEach(([a, b]) => add(box(.12, .25, .12, body), a, .15, b));
  const wings = [-1, 1].map(s => { const piv = new THREE.Group(); const w = new THREE.Mesh(new THREE.PlaneGeometry(.7, .45), new THREE.MeshLambertMaterial({ color: 0xC9A0FF, side: THREE.DoubleSide })); w.position.x = s * .35; w.rotation.x = -Math.PI / 2; piv.add(w); piv.position.set(s * .22, .7, 0); piv.userData.s = s; g_.add(piv); return piv; });
  g_.userData = { wings, tail }; return g_;
}
function dragonInit() {
  const D = mg().dragon; if (!D) return;
  if (!D.hatch) { if (REGION !== 'magic') return; const egg = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), new THREE.MeshLambertMaterial({ color: 0xA77BFF, emissive: 0x3A1A6A })); egg.scale.y = 1.25; egg.position.set(NEST[0], hMagic(Math.floor(NEST[0]), Math.floor(NEST[1])) + 1.75, NEST[1]); egg.userData.egg = 1; scene.add(egg); dragonG = egg; return; }
  if (!MEADOW && REGION !== 'magic' && REGION !== 'forest') return;   // 🐉 숲에도 같이 와요
  dragonG = makeDragon(); dragonG.scale.setScalar([.6, .9, 1.3][dragonStage()]); scene.add(dragonG); dragonG.traverse(o => { if (o.isMesh) o.userData.dragon = 1; });
  dragonB = new THREE.Vector3(P_.pos.x + 2, P_.pos.y + 1.5, P_.pos.z + 2); const l = makeLabel(`🐉 ${D.name}`); l.position.set(0, 1.6, 0); dragonG.add(l);
}
function tickDragon(dt) {
  if (!dragonG) return; const t = performance.now() / 1000, D = mg().dragon;
  if (!D.hatch) { dragonG.rotation.z = Math.sin(t * 3) * (daysSince(D.got) >= 1 ? .15 : .04); if (daysSince(D.got) >= 1 && Math.random() < dt * 2) puff(dragonG.position, 'spark'); return; }
  if (broom && broom.dragon) { dragonG.position.set(P_.pos.x, P_.pos.y - 1.45, P_.pos.z); dragonG.rotation.y = girl.rotation.y; const tt = performance.now() / 1000; dragonG.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(tt * 7) * .8); return; }
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tgt = ghostOn() ? dragonB.clone().add(new THREE.Vector3(Math.sin(t * .8) * .05, Math.sin(t * 2) * .02, Math.cos(t * .8) * .05)) : new THREE.Vector3(P_.pos.x + fz * 1.8 + fx * .5, P_.pos.y + 1.8 + Math.sin(t * 2) * .25, P_.pos.z - fx * 1.8 + fz * .5);
  if (dragonB.distanceTo(tgt) > 25) dragonB.copy(tgt); dragonB.lerp(tgt, Math.min(1, dt * 2)); dragonG.position.copy(dragonB);
  const v = tgt.clone().sub(dragonB); dragonG.rotation.y = ghostOn() ? dragonG.rotation.y + dt * 1.4 : v.lengthSq() > .02 ? Math.atan2(v.x, v.z) : Math.atan2(P_.pos.x - dragonB.x, P_.pos.z - dragonB.z);
  dragonG.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 9) * .7); dragonG.userData.tail.rotation.y = Math.sin(t * 3) * .4;
  dragonActTick(dt);
}
function hitDragon() { if (!dragonG) return false; const objs = []; dragonG.traverse(o => { if (o.isMesh) objs.push(o); }); return ray.intersectObjects(objs, false).length > 0; }
function eggTap() {
  if (ghostOn()) return ghostWho(t => say('🦉 Luna: ' + t));
  const D = mg().dragon;
  if (daysSince(D.got) < 1 && !g.TEST) { lspeak('Keep it warm! It will hatch tomorrow.'); return g.openModal(`<div class="h2">🥚 용의 알</div><p style="font:400 20px Jua">Luna: "Keep it warm! It will hatch tomorrow."</p><p class="note">알이 따뜻하게 지켜지고 있어요. 내일 다시 와 봐요!</p><div class="nav"><button class="bk g" id="egOk">확인 ▶</button></div>`), $('#egOk').onclick = () => g.closeModal(); }
  g.openModal(`<div class="h2">🥚 알이 흔들려요!</div><p style="font:400 18px Jua">이름을 지어 줘요</p><div class="row">${DRAGON_NAMES.map(n => `<button class="bk y" data-dn="${n}" style="font-size:20px">${n}</button>`).join('')}</div>`);
  document.querySelectorAll('#box [data-dn]').forEach(b => b.onclick = () => {
    const nm = b.dataset.dn; g.openModal(`<div class="h2">🐉 ${nm}</div><div id="egBox"></div>`);
    g.sayBox($('#egBox'), { en: `Your name is ${nm}!`, ko: '', pron: '', id: 'dragon' }, { free: true, nextLabel: '◀ 다시 고르기', skip: eggTap, pass: () => {
      g.closeModal(); D.hatch = today(); D.name = nm; g.save(); const p = dragonG.position.clone(); scene.remove(dragonG); dragonG = null; for (let i = 0; i < 30; i++) puff(p, 'spark'); sfx('ding'); dragonInit(); addHP(3, '용 부화'); dogSay(`아기 용 ${nm}가 태어났어! 🐉 이제 지오를 따라다녀!`);
    } });
  });
}
// 🎓 용 재주: 영어 명령을 3번 성공하면 재주를 배워요 (자랄수록 새 재주)
const TRICKS = [['sit', 'Sit!', '🐾 앉아', 0], ['spin', 'Spin!', '🌀 빙글빙글', 0], ['fly', 'Fly!', '🕊 날아올라', 1], ['roar', 'Roar!', '🦁 으르렁', 1], ['fire', 'Breathe fire!', '🔥 불 뿜기', 2]];
let dragonAct = null;
function trickMenu() {
  const D = mg().dragon, st = dragonStage(); D.tr = D.tr || {}; const used = D.trD === today() ? (D.trN || 0) : 0;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🎓 ${D.name}에게 재주 가르치기</div><p class="note">명령을 3번 성공하면 재주를 배워요 ⭐ · 오늘 연습 ${used}/6</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${TRICKS.map(([k, en, ko, s]) => { const n = D.tr[k] || 0, lock = st < s; return `<button class="bk ${n >= 3 ? 'g' : ''}" data-tk="${k}" ${lock || used >= 6 ? 'disabled' : ''} style="min-width:280px;font-size:19px">${ko} "${en}" ${lock ? `🔒 ${['', '어린 용', '큰 용'][s]}이 되면` : n >= 3 ? '⭐ 배웠어요' : '●'.repeat(n) + '○'.repeat(3 - n)}</button>`; }).join('')}</div>
    <div class="nav"><button class="bk" id="tkX">◀ 이전</button><span></span></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#tkX').onclick = dragonTap;
  document.querySelectorAll('#box [data-tk]').forEach(b => b.onclick = () => { const [k, en] = TRICKS.find(t => t[0] === b.dataset.tk);
    g.openModal(`<div class="h2">🎓 "${en}"</div><div id="tkBox"></div>`);
    g.sayBox($('#tkBox'), { en: `${D.name}, ${en.charAt(0).toLowerCase() + en.slice(1)}`, ko: '', pron: '', id: 'dragon' }, { free: true, nextLabel: '◀ 이전', skip: trickMenu, pass: () => { g.closeModal();
      if (D.trD !== today()) { D.trD = today(); D.trN = 0; } D.trN++; const before = D.tr[k] || 0; D.tr[k] = Math.min(3, before + 1); g.save();
      dragonAct = { k, t: 0 }; if (k === 'roar') sfx('pop');
      setTimeout(() => { if (D.tr[k] >= 3 && before < 3) { mgXP(1, '용 재주'); giftReveal(`⭐ ${D.name}가 재주를 배웠어요!`, [{ t: `"${en}"` }, { t: TRICKS.find(t => t[0] === k)[2] }], () => {}); } else { g.speak(['Good job!', 'Great!', 'Well done!'][D.tr[k] % 3]); say(`🐉 ${D.name}: ${TRICKS.find(t => t[0] === k)[2]}! (${D.tr[k]}/3)`); } }, 1600); } }); });
}
function dragonActTick(dt) {   // 재주 동작 (tickDragon 끝에서 위치·자세를 살짝 바꿔요)
  if (!dragonAct || !dragonG) return; const A_ = dragonAct; A_.t += dt; const k = A_.t / 1.5;
  if (A_.k === 'sit') { dragonG.position.y -= Math.sin(Math.min(1, k) * Math.PI) * .6; dragonG.scale.y = dragonG.scale.x * (1 - Math.sin(Math.min(1, k) * Math.PI) * .25); }
  if (A_.k === 'spin') dragonG.rotation.y += k * Math.PI * 4;
  if (A_.k === 'fly') dragonG.position.y += Math.sin(Math.min(1, k) * Math.PI) * 3;
  if (A_.k === 'roar') { const s = ([.6, .9, 1.3][dragonStage()] || 1) * (1 + Math.sin(k * Math.PI * 6) * .12); dragonG.scale.set(s, s, s); }
  if (A_.k === 'fire' && Math.random() < .6) { const d = new THREE.Vector3(Math.sin(dragonG.rotation.y), 0, Math.cos(dragonG.rotation.y)); for (let i = 1; i <= 3; i++) puff(dragonG.position.clone().add(new THREE.Vector3(0, .8 * dragonG.scale.x, 0)).addScaledVector(d, i * .5 * dragonG.scale.x), 'fire'); }
  if (A_.t >= 1.5) { dragonAct = null; const s0 = [.6, .9, 1.3][dragonStage()] || 1; dragonG.scale.setScalar(s0); }
}
function dragonTap() {
  const D = mg().dragon; if (!D.hatch) return eggTap(); const st = dragonStage();
  const fed = D.fed === today();
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🐉 ${D.name} · ${['아기 용', '어린 용', '큰 용'][st]}</div><p class="note">${st < 2 ? `${st === 0 ? 3 - daysSince(D.hatch) : 6 - daysSince(D.hatch)}일 뒤에 더 자라요` : REGION !== 'magic' && REGION !== 'forest' ? '다 자랐어요! 마법 마을·깊은 숲에서 등에 타고 날 수 있어요' : '다 자랐어요! 등에 타고 날 수 있어요'}</p>
    <div class="row"><button class="bk g" id="drFeed" ${fed ? 'disabled' : ''}>${fed ? '✔ 오늘 밥 줬어요' : '🍎 밥 주기'}</button><button class="bk" id="drPet">💕 쓰다듬기</button>${st === 2 && (REGION === 'magic' || REGION === 'forest') ? '<button class="bk y" id="drFly">🐉 등에 타고 날기</button>' : ''}</div><div class="row"><button class="bk b" id="drTrick">🎓 재주 가르치기</button>${st === 2 && (REGION === 'magic' || REGION === 'forest') ? `<button class="bk y" id="drRace">🏁 용 타고 링 경주${REGION === 'forest' ? ' (숲 위)' : ''}</button>` : ''}</div><div class="nav"><button class="bk" id="drX">닫기</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#drX').onclick = () => g.closeModal();
  $('#drPet').onclick = () => { g.closeModal(); hearts({ b: { pos: dragonG.position.clone(), h: .5 } }, 6); sfx('pop'); g.speak(D.name); };
  if (!fed) $('#drFeed').onclick = () => { const f = ['apple', 'cookie', 'bread', 'cake'].find(k => S.inv[k] > 0); if (!f) return g.toast('🍎 사과·쿠키·빵이 있어야 해요');
    g.openModal(`<div class="h2">🐉 ${D.name}</div><img src="${g.img(f)}" style="width:56px;image-rendering:pixelated"><div id="drBox"></div>`);
    g.sayBox($('#drBox'), { en: `Here you go, ${D.name}!`, ko: '', pron: '', id: 'dragon' }, { free: true, nextLabel: '◀ 이전', skip: dragonTap, pass: () => { g.closeModal(); S.inv[f]--; D.fed = today(); g.save(); paintHot(); passMis(); hearts({ b: { pos: dragonG.position.clone(), h: .5 } }, 6); sfx('ding'); } }); };
  if ($('#drFly')) $('#drFly').onclick = () => { g.closeModal(); broomStart(true, true); };
  if ($('#drRace')) $('#drRace').onclick = () => { g.closeModal(); broomStart(false, true); };
  $('#drTrick').onclick = trickMenu;
}
// ───── 초기화 · 매 프레임 ─────
let mpFlowers = null, shopParts = [];
function magicPlusInit() {
  const Y = BASE + 1;
  // 🌸 꽃밭 (반짝 꽃)
  mpFlowers = new THREE.Group(); scene.add(mpFlowers); const cols = [0xFF6FA0, 0xFFD93D, 0x5CE1E6, 0xC77DFF, 0xFFFFFF]; let n = 0;
  for (let t = 0; t < 900 && n < 70; t++) { const x = 12 + Math.floor(Math.random() * 88), z = 12 + Math.floor(Math.random() * 88), h = hMagic(x, z); if (get(x, h, z) !== B.grass || get(x, h + 1, z)) continue; if (Math.hypot(x - 56, z - 62) < 10) continue;
    const f = new THREE.Group(), st = box(.04, .3, .04, lam(0x4CB84A)), pe = box(.2, .08, .2, new THREE.MeshBasicMaterial({ color: cols[n % 5] })), ce = box(.08, .09, .08, new THREE.MeshBasicMaterial({ color: 0xFFE14D })); st.position.y = .15; pe.position.y = .32; ce.position.y = .33; f.add(st, pe, ce); f.position.set(x + .2 + Math.random() * .6, h + 1, z + .2 + Math.random() * .6); mpFlowers.add(f); n++; }
  // 🪄 올리버 할아버지
  oliverG = makeVillager({ robe: 0x2E4A8A, hat: 0x1A2A55, ko: '🪄 지팡이 가게', name: 'Oliver' }); const beard = box(.3, .3, .08, lam(0xFFFFFF)); beard.position.set(0, 1.25, .22); const cone = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 8), lam(0x1A2A55)); cone.position.y = 2.2; oliverG.add(beard, cone);
  oliverG.position.set(OLIVER_P[0], Y, OLIVER_P[1]); scene.add(oliverG); oliverG.traverse(o => { if (o.isMesh) { o.userData.oliver = 1; shopParts.push(o); } });
  // 🏆 하우스 컵 게시판 (학교 안 동쪽 벽)
  { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; cupMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshBasicMaterial({ map: tx })); cupMesh.userData.cv = cv; cupMesh.position.set(60.9, Y + 2, 42); cupMesh.rotation.y = -Math.PI / 2; cupMesh.userData.cup = 1; scene.add(cupMesh); drawCup(); }
  // 🌟 천문대: 학교 안 마법 발판 → 탑 꼭대기 / 망원경
  const padM = new THREE.Mesh(new THREE.CircleGeometry(.6, 20), new THREE.MeshBasicMaterial({ color: 0x9CF0FF, transparent: true, opacity: .7 })); padM.rotation.x = -Math.PI / 2; padM.position.set(59.5, Y + .03, 44.5); padM.userData.pad = 'up'; scene.add(padM); shopParts.push(padM);
  const padT = padM.clone(); padT.material = padM.material; padT.position.set(OBS[0] - 1 + .5, OBS[1] + .03, OBS[2] + 1.5); padT.userData = { pad: 'down' }; scene.add(padT); shopParts.push(padT);
  const tel = new THREE.Group(), tb = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 1.1, 10), lam(0xC9A227)); tb.rotation.x = -.9; tb.position.y = 1.1; const tl = box(.06, 1, .06, lam(0x5A3A1A)); tl.position.y = .5; tel.add(tb, tl); tel.position.set(OBS[0] + .5, OBS[1], OBS[2] + .5); tel.traverse(o => { if (o.isMesh) { o.userData.tel = 1; shopParts.push(o); } }); scene.add(tel);
  const ol = makeLabel('🌟 천문대 · Observatory'); ol.position.set(OBS[0] + .5, OBS[1] + 2.6, OBS[2] + .5); scene.add(ol);
  const pl = makeLabel('✨ 천문대로 올라가기'); pl.position.set(59.5, Y + 1.4, 44.5); scene.add(pl);
  // 🧹 빗자루 거치대 (분수 서쪽)
  const bst = new THREE.Group(); const p1 = box(.1, 1.3, .1, lam(0x5A3A1A)); p1.position.y = .65; const bm = box(.08, .08, 1.4, lam(0x8A5A2B)); bm.position.set(0, 1.1, 0); bm.rotation.x = .3; const bb = box(.28, .28, .36, lam(0xE8C35A)); bb.position.set(0, .9, -.65); bst.add(p1, bm, bb); bst.position.set(44.5, Y, 62.5); bst.traverse(o => { if (o.isMesh) { o.userData.broom = 1; shopParts.push(o); } }); scene.add(bst);
  const bl = makeLabel('🧹 빗자루 비행 수업'); bl.position.set(44.5, Y + 2.2, 62.5); scene.add(bl);
  const nl = makeLabel('🥚 용의 둥지'); nl.position.set(NEST[0], hMagic(Math.floor(NEST[0]), Math.floor(NEST[1])) + 2.6, NEST[1]); scene.add(nl);
  yardInit(); dragonInit(); cupCheck();
}
function hitMagicPlus() { const hs = ray.intersectObjects(shopParts.concat(cupMesh ? [cupMesh] : []), false); if (!hs.length) return null; const u = hs[0].object.userData; return u.oliver ? 'oliver' : u.pad ? 'pad_' + u.pad : u.tel ? 'tel' : u.broom ? 'broom' : u.cup ? 'cup' : null; }
function magicPlusTap(k) {
  const near = (x, y, z, r) => P_.pos.distanceTo(new THREE.Vector3(x, y, z)) < r;
  if (k === 'oliver' && ghostOn()) return ghostWho(t => say('Oliver: ' + t));
  if (k === 'oliver') return near(OLIVER_P[0], BASE + 1, OLIVER_P[1], 7) ? shopOliver() : say('가게 안으로 들어가자! 🪄');
  if (k === 'pad_up') { if (!near(59.5, BASE + 1, 44.5, 4)) return say('반짝이는 발판에 가까이 가자 ✨'); sfx('magic'); g.wordSay('Wow!'); P_.pos.set(OBS[0] + .5, OBS[1] + .01, OBS[2] + 2); P_.vel.set(0, 0, 0); return; }
  if (k === 'pad_down') { sfx('magic'); P_.pos.set(59.5, BASE + 1.01, 43.5); P_.vel.set(0, 0, 0); return; }
  if (k === 'tel') return near(OBS[0], OBS[1], OBS[2], 5) ? starGame() : say('천문대에 올라가서 망원경을 봐요 🌟');
  if (k === 'broom') return near(44.5, BASE + 1, 62.5, 5) ? broomMenu() : say('빗자루 가까이 가자 🧹');
  if (k === 'cup') { const H = hcup(), M = mg(); return g.openModal(`<div class="h2">🏆 House Cup · 이번 주</div><p style="font:400 22px Jua">🦉 Owl ${H.owl}점 · 🦊 Fox ${H.fox}점</p><p class="note">${M.house ? `지오는 ${HOUSES[M.house].ko}! 물약·보물·동물·별자리·빗자루로 점수를 모아요` : '루나 선생님에게 팀을 골라요'}</p><div class="nav"><button class="bk g" id="cuOk">확인 ▶</button></div>`), $('#cuOk').onclick = () => g.closeModal(); }
}
function tickMagicPlus(dt) { tickYard(dt); tickBroom(dt); tickDragon(dt); }

// ───────── 🛡 마을 기본 건물 지키기 · 🚚 이사/🚧 수리 중 (부모 설정) ─────────
const PROT_M = [
  { k: 'bakery', ko: '벤 아저씨 빵집', b: [47, 58, 8, 18], y: [BASE, BASE + 4], rule: 'goneBakery', gone: '🚚 벤 아저씨 빵집은 이사 갔어요', c: [52.5, 13] },
  { k: 'house', ko: '이웃집', b: [58, 63, 12, 17], y: [BASE + 1, BASE + 4] },
  { k: 'well', ko: '우물', b: [55, 57, 19, 21], y: [BASE, BASE + 1] },
  { k: 'tom', ko: '톰 아저씨네 집', b: [97, 102, 49, 54], y: [BASE + 1, BASE + 4] },
  { k: 'bella', ko: '벨라의 작업장', b: [20, 25, 50, 55], y: [BASE + 1, BASE + 4] },
  { k: 'mart', ko: '지오 마트', b: [58, 67, 21, 29], y: [BASE, BASE + 5], rule: 'goneMart', gone: '🚚 지오 마트는 이사 갔어요', c: [62.5, 25] },
  { k: 'hall', ko: '훈련장', b: [47, 55, 56, 62], y: [BASE + 1, BASE + 5] },
  { k: 'station', ko: '지오역', b: [1, 30, 91, 96], y: [BASE, BASE + 5] },
  { k: 'emma', ko: 'Emma 옷가게', b: [16, 27, 16, 25], y: [BASE, BASE + 5], rule: 'goneEmma', gone: '🚚 Emma 옷가게는 이사 갔어요', c: [21.5, 20.5] },
  { k: 'mia', ko: 'Mia 미용실', b: [28, 38, 16, 25], y: [BASE, BASE + 5], rule: 'goneMia', gone: '🚚 Mia 미용실은 이사 갔어요', c: [33, 20.5] },
  { k: 'playKids', ko: '키즈카페', b: [63, 79, 136, 146], y: [BASE, BASE + 7] },
  { k: 'playLeo', ko: '레오네 집·축구장', b: [58, 82, 148, 167], y: [BASE, BASE + 6] },
  { k: 'playSop', ko: '소피네 집·그림 정원', b: [36, 56, 141, 165], y: [BASE, BASE + 6] },
  { k: 'playground', ko: '놀이터', b: [40, 56, 124, 138], y: [BASE, BASE + 2], rule: 'gonePlay', gone: '🚧 놀이터는 수리 중이에요', c: [48.5, 131] }
];
const PROT_R = { magic: [
  { k: 'school', ko: '마법 학교', b: [50, 62, 35, 47], y: [BASE, BASE + 18] },
  { k: 'fountain', ko: '마법 분수', b: [53, 59, 59, 65], y: [BASE, BASE + 4] },
  { k: 'huts', ko: '마을 집', b: [34, 38, 56, 60], y: [BASE, BASE + 14] }, { k: 'huts2', ko: '마을 집', b: [74, 78, 58, 62], y: [BASE, BASE + 14] },
  { k: 'huts3', ko: '마을 집', b: [38, 42, 74, 78], y: [BASE, BASE + 14] }, { k: 'huts4', ko: '마을 집', b: [70, 74, 74, 78], y: [BASE, BASE + 14] },
  { k: 'chest', ko: '마법 상자', b: [66, 66, 50, 50], y: [BASE + 1, BASE + 1] },
  { k: 'station', ko: '마법역', b: [1, 30, 91, 96], y: [BASE, BASE + 5] }, ...magicPlusProt()],
  forest: [{ k: 'cvhill', ko: '반짝 동굴', b: [7, 27, 6, 20], y: [0, SY] }, { k: 'cvf', ko: '동굴 울타리', b: [2, 39, 25, 25], y: [0, SY] }, { k: 'mf1', ko: '버섯 숲 울타리', b: [40, 40, 0, 28], y: [0, SY] }, { k: 'mf2', ko: '버섯 숲 울타리', b: [71, 71, 0, 31], y: [0, SY] }, { k: 'mf3', ko: '버섯 숲 울타리', b: [40, 49, 29, 29], y: [0, SY] }, { k: 'mf4', ko: '버섯 숲 울타리', b: [63, 71, 29, 29], y: [0, SY] }, ...MUSH_BIG.map(([x, z, t], i) => ({ k: 'mb' + i, ko: '큰 버섯', b: [x - 2, x + 2, z - 2, z + 2], y: [BASE + 1, BASE + t + 4] })), { k: 'vf1', ko: '계곡 울타리', b: [80, SX - 1, 41, 41], y: [0, SY] }, { k: 'vf2', ko: '계곡 울타리', b: [80, SX - 1, 55, 55], y: [0, SY] }, { k: 'vcliff', ko: '폭포 절벽', b: [98, SX - 1, 43, 53], y: [0, SY] }, { k: 'station', ko: '숲속역', b: [1, 30, 91, 96], y: [BASE, BASE + 5] }, { k: 'cabin', ko: "Toby의 오두막", b: [35, 43, 77, 84], y: [BASE + 1, BASE + 6] }, { k: 'bigtree', ko: "Toby의 트리하우스", b: [56, 64, 44, 52], y: [BASE + 1, BASE + 12] }, { k: 'zipA', ko: "Toby의 짚라인", b: [ZIP_ANCHOR[0], ZIP_ANCHOR[0], ZIP_ANCHOR[1], ZIP_ANCHOR[1]], y: [BASE, BASE + 4] }, { k: 'jtree', ko: '지오 나무 줄기', b: [F_JTREE[0], F_JTREE[0] + 1, F_JTREE[1], F_JTREE[1] + 1], y: [BASE + 1, BASE + 11] }, ...F_LOCKS.map(L => ({ k: 'lock_' + L.k, ko: '잠긴 길 울타리', b: [Math.min(...L.cells.map(c => c[0])), Math.max(...L.cells.map(c => c[0])), Math.min(...L.cells.map(c => c[1])), Math.max(...L.cells.map(c => c[1]))], y: [BASE, BASE + 12] }))],
  sea: [{ k: 'station', ko: '섬 기차역', b: [1, 30, 91, 96], y: [BASE, BASE + 5] }, { k: 'pier', ko: '부두', b: [36, 39, 90, 109], y: [BASE - 4, BASE + 2] }, { k: 'ship', ko: '배', b: [41, 49, 100, 107], y: [BASE, BASE + 11] },
    { k: 'shops', ko: '항구 가게', b: [30, 48, 74, 79], y: [BASE, BASE + 8] }, { k: 'lighthouse', ko: '등대', b: [82, 86, 32, 36], y: [BASE, SY - 1] }, { k: 'wreck', ko: '난파선', b: [98, 106, 68, 72], y: [BASE - 6, BASE] }, { k: 'resort', ko: 'Sunny Resort', b: [69, 84, 37, 58], y: [BASE - 2, SY - 1] }, { k: 'rslide', ko: '리조트 워터슬라이드', b: [83, 99, 44, 44], y: [BASE, SY - 1] }] };
const isGone = p => !!(p.rule && R()[p.rule]);
const protList = () => (MEADOW ? PROT_M.filter(p => (!p.k.startsWith('play') || EXT) && (p.k !== 'playKids' || kidsOpen()) && (p.k !== 'playLeo' || leoHere()) && (p.k !== 'playSop' || nbHere('sop'))) : (PROT_R[REGION] || []));
function protAt(x, y, z) { for (const p of protList()) { if (isGone(p)) continue; const [x0, x1, z0, z1] = p.b; if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && y >= p.y[0] && y <= p.y[1]) return p; } return null; }
function clearGone() {   // 이사 간 건물 자리는 빈 풀밭으로 (지오가 쓸 수 있어요)
  protList().filter(isGone).forEach(p => { const [x0, x1, z0, z1] = p.b; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { for (let y = BASE + 1; y < SY; y++) setRaw(x, y, z, 0); setRaw(x, BASE, z, B.grass); } });
}
function goneSigns() { protList().filter(isGone).forEach(p => { if (!p.c) return; const l = makeLabel(p.gone); l.position.set(p.c[0], BASE + 2.6, p.c[1]); scene.add(l); }); }
const goneK = k => { const p = PROT_M.find(q => q.k === k); return !!(p && isGone(p)); };

// ───────── 🎈 놀이 동네: 초원 남쪽으로 넓힌 땅 ─────────
const TOWN = { id: 'town', name: '🎈 놀이 동네', x: 58, z: 131, r: 14 };
function genExt() {
  H_NEW = true; for (let x = 0; x < SX; x++) for (let z = 104; z < SZ; z++) HCACHE[x + z * SX] = -1;
  let s2 = 20261203; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < SX; x++) for (let z = 104; z < SZ; z++) {
    for (let y = 0; y < SY; y++) setRaw(x, y, z, 0);
    const h = height(x, z);
    for (let y = 0; y <= h; y++) setRaw(x, y, z, y === 0 ? B.bedrock : y === h ? B.grass : y > h - 3 ? B.dirt : (r2() < .03 ? [B.copper, B.iron, B.gold, B.diamond, B.emerald][Math.floor(r2() * 5)] : B.stone));
    if (segDist(x, z, TOWN_ROAD) < 1.3 && h === BASE) setRaw(x, h, z, B.dirt);
  }
  for (let z = 100; z < 104; z++) for (let x = 57; x <= 59; x++) { const h = height(x, z); if (get(x, h, z) === B.grass) setRaw(x, h, z, B.dirt); }
  { const Y = BASE + 1, z = 106; for (let y = 0; y < 4; y++) { setRaw(92, Y + y, z, B.log); setRaw(99, Y + y, z, B.log); } for (let x = 92; x <= 99; x++) { setRaw(x, Y + 2, z, B.wood); setRaw(x, Y + 3, z, x % 2 ? B.wool_y : B.wool_b); } setRaw(92, Y + 4, z, B.torch); setRaw(99, Y + 4, z, B.torch); }   // 🏗 지오의 땅 입구 큰 팻말
  let made = 0, tries = 0;
  while (made < 14 && tries++ < 400) { const x = 6 + Math.floor(r2() * (SX - 12)), z = 108 + Math.floor(r2() * (SZ - 114)); if ((x > 32 && x < 84 && z > 112 && z < 150) || (x > 80 && z > 102) || segDist(x, z, TOWN_ROAD) < 5) continue; if (get(x, height(x, z) + 1, z)) continue; tree(x, z); made++; }
  // 광장 + 꽃밭 + 가로등
  for (let x = 55; x <= 61; x++) for (let z = 117; z <= 121; z++) setRaw(x, BASE, z, (x + z) % 2 ? B.cobble : B.stone);
  [[55, 117], [61, 117], [55, 121], [61, 121]].forEach(([x, z]) => { setRaw(x, BASE + 1, z, B.log); setRaw(x, BASE + 2, z, B.torch); });
  genPlayground();
  if (kidsOpen()) genKids();
  nbArrive(); genNB();
}
Object.assign(DLG, {"Hi! I'm Leo. I just moved here. I love soccer!": [["Hi! I'm Leo.", "안녕! 나는 레오야."], ["I just moved here.", "나 막 여기로 이사 왔어."], ["I love soccer!", "나는 축구를 정말 좋아해!"]], "Nice to meet you too! Do you like soccer?": [["Nice to meet you too!", "나도 만나서 반가워!"], ["Do you like", "너 좋아해?"], ["soccer?", "축구"]], "Hi, Jio! What do you want to do?": [["Hi, Jio!", "안녕, 지오!"], ["What", "무엇을"], ["do you want to do?", "하고 싶어?"]], "Hi, Jio! Do you want to play soccer?": [["Hi, Jio!", "안녕, 지오!"], ["Do you want to play", "놀고 싶어?"], ["soccer?", "축구하면서"]], "Hi, Jio! Thanks for inviting me!": [["Hi, Jio!", "안녕, 지오!"], ["Thanks", "고마워"], ["for inviting me!", "나를 초대해 줘서!"]], "Hi, Jio! Let's play!": [["Hi, Jio!", "안녕, 지오!"], ["Let's play!", "같이 놀자!"]], "I have to go home now. See you!": [["I have to go home", "나 집에 가야 해"], ["now.", "이제"], ["See you!", "또 만나!"]], "Yes! Penalty kicks!": [["Yes!", "좋아!"], ["Penalty kicks!", "승부차기!"]], "Okay! Let's go!": [["Okay!", "좋아!"], ["Let's go!", "가자!"]], "Bye, Jio! See you later!": [["Bye, Jio!", "안녕, 지오!"], ["See you later!", "나중에 또 봐!"]], "You win, Jio! Good game!": [["You win, Jio!", "네가 이겼어, 지오!"], ["Good game!", "잘했어, 좋은 경기였어!"]], "I win! Good game, Jio!": [["I win!", "내가 이겼다!"], ["Good game, Jio!", "좋은 경기였어, 지오!"]], "It's a tie! Good game!": [["It's a tie!", "비겼어!"], ["Good game!", "좋은 경기였어!"]], "I'm playing soccer!": [["I'm playing", "나는 놀고 있어"], ["soccer!", "축구하면서"]], "I'm going home now.": [["I'm going home", "나 집에 가고 있어"], ["now.", "이제"]], "Let's play soccer!": [["Let's play", "같이 하자"], ["soccer!", "축구"]], "Here, have an apple!": [["Here,", "자,"], ["have an apple!", "사과 먹어!"]], "Sorry, I have no more apples.": [["Sorry,", "미안해,"], ["I have no more", "나 더 없어"], ["apples.", "사과가"]], "Let's kick the ball!": [["Let's kick", "같이 차자"], ["the ball!", "공을"]], "Good night, Jio!": [["Good night, Jio!", "잘 자, 지오!"]]});   // ⚽ 레오 대화 직독직해
// ───────── 🧭 친구 길찾기: 벽은 돌아가고 · 문은 열고 지나가서 닫고 · 지오 눈앞에서는 순간이동 안 해요 ─────────
const navSolid = id => solid(id) && !DOORS.has(id);
const navStand = (x, y, z) => { const b = get(x, y - 1, z), f = get(x, y, z); return solid(b) && !fenceHi(b) && !DOORS.has(b) && !navSolid(f) && !isWater(f) && !navSolid(get(x, y + 1, z)); };
function navFloorY(x, z, y0) { for (let d = 0; d <= 4; d++) { if (navStand(x, y0 - d, z)) return y0 - d; if (d && navStand(x, y0 + d, z)) return y0 + d; } return null; }
function navPath(sx, sy, sz, tx, tz, max = 4500, noHome = false) {
  const hm = noHome && MEADOW && S.home3d ? S.home3d : null;
  const K = (x, y, z) => (x * 128 + y) * 512 + z, came = new Map(), gS = new Map(), heap = [];
  const h = (x, z) => Math.abs(x - tx) + Math.abs(z - tz);
  const push = n => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && heap[a].f < heap[m].f) m = a; if (b < heap.length && heap[b].f < heap[m].f) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  const k0 = K(sx, sy, sz); gS.set(k0, 0); push({ x: sx, y: sy, z: sz, f: h(sx, sz), k: k0 });
  let best = { k: k0, h: h(sx, sz), x: sx, y: sy, z: sz }, n = 0;
  while (heap.length && n++ < max) {
    const c = pop(), gc = gS.get(c.k);
    const hc = h(c.x, c.z); if (hc < best.h) best = { k: c.k, h: hc, x: c.x, y: c.y, z: c.z };
    if (hc <= 1) { best = { k: c.k, h: hc, x: c.x, y: c.y, z: c.z }; break; }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = c.x + dx, nz = c.z + dz; let ny = null;
      if (navStand(nx, c.y, nz)) ny = c.y;
      else if (navStand(nx, c.y + 1, nz) && !navSolid(get(c.x, c.y + 2, c.z))) ny = c.y + 1;
      else if (!navSolid(get(nx, c.y, nz)) && !navSolid(get(nx, c.y + 1, nz))) { for (let d = 1; d <= 3; d++) if (navStand(nx, c.y - d, nz)) { ny = c.y - d; break; } }
      if (ny === null) continue;
      if (hm && DOORS.has(get(nx, ny, nz)) && Math.hypot(nx - hm[0], nz - hm[2]) < 14) continue;   // 🏠 초대받지 않으면 지오 집 문은 안 지나가요
      const nk = K(nx, ny, nz), ng = gc + 1 + (DOORS.has(get(nx, ny, nz)) ? .6 : 0) + (ny > c.y ? .4 : 0);
      if (gS.has(nk) && gS.get(nk) <= ng) continue;
      gS.set(nk, ng); came.set(nk, c); push({ x: nx, y: ny, z: nz, f: ng + h(nx, nz) * 1.2, k: nk });
    }
  }
  const out = []; let k = best.k, cur = best; while (k !== k0) { out.push({ x: cur.x, y: cur.y, z: cur.z }); const p = came.get(k); if (!p) break; cur = p; k = p.k; }
  out.reverse(); out.done = best.h <= 1; return out;
}
function navHidden(p) {   // 지오 화면에 안 보이는 곳인가요?
  const d = p.distanceTo(P_.pos); if (d > 24) return true;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir); const v = p.clone().sub(camera.position); return v.normalize().dot(dir) < .35;
}
function navDoor(x, y, z, open) { const id = get(x, y, z); if (!(id === B.door || id === B.dooro)) return false; setRaw(x, y, z, open ? B.dooro : B.door); if (DOORS.has(get(x, y + 1, z))) setRaw(x, y + 1, z, open ? B.doorot : B.doort); fenceDirty = true; dirty(x, z); relightAt(x, z); return true; }
const NAV_DOORS = [];   // 친구가 연 문: 지나가면 꼭 닫아요 (친구 상태와 상관없이 매 프레임 확인)
function tickNavDoors(dt) { for (let i = NAV_DOORS.length - 1; i >= 0; i--) { const d = NAV_DOORS[i], p = d.a.b.pos; d.t += dt; const far = !d.a.m.visible || Math.hypot(p.x - d.x - .5, p.z - d.z - .5) > 1.6; if (d.t > .8 && far && Math.hypot(P_.pos.x - d.x - .5, P_.pos.z - d.z - .5) > 1.2) { if (get(d.x, d.y, d.z) === B.dooro) navDoor(d.x, d.y, d.z, false); NAV_DOORS.splice(i, 1); } } }
function navTo(a, tx, tz, sp, dt) {   // 남은 거리를 돌려줘요
  const N = a.nav || (a.nav = { path: null, i: 0, tg: null, re: 0, chk: 0, lp: a.b.pos.clone(), stuck: 0, doors: [] });
  const p = a.b.pos, dT = Math.hypot(tx - p.x, tz - p.z);
  if (dT < .45) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); navLegs(a, false); return dT; }
  N.re -= dt;
  if (!N.path || N.re <= 0 || !N.tg || Math.hypot(N.tg[0] - tx, N.tg[1] - tz) > 2) {
    const sx = Math.floor(p.x), sz = Math.floor(p.z), sy = navFloorY(sx, sz, Math.floor(p.y + .05));
    N.path = sy === null ? [] : navPath(sx, sy, sz, Math.floor(tx), Math.floor(tz), 4500, !a.homeOK); N.i = 0; N.tg = [tx, tz]; N.re = 3;
  }
  let wx = tx, wz = tz, wy = null;
  if (N.path.length) {
    while (N.i < N.path.length && Math.hypot(N.path[N.i].x + .5 - p.x, N.path[N.i].z + .5 - p.z) < .4) N.i++;
    if (N.i < N.path.length) { const w = N.path[N.i]; wx = w.x + .5; wz = w.z + .5; wy = w.y;
      for (const q of [w, N.path[N.i + 1]]) if (q && get(q.x, q.y, q.z) === B.door && navDoor(q.x, q.y, q.z, true)) { NAV_DOORS.push({ a, x: q.x, y: q.y, z: q.z, t: 0 }); sfx('pop'); } }
    else if (!N.path.done) N.re = 0;
  }
  const dx = wx - p.x, dz = wz - p.z, d = Math.hypot(dx, dz);
  if (d > .05) { a.b.vel.x = dx / d * sp; a.b.vel.z = dz / d * sp; a.m.rotation.y = Math.atan2(dx, dz); }
  if (a.b.ground && ((wy !== null && wy > Math.floor(p.y + .05)) || a.b.hitWall)) a.b.vel.y = 7;
  moveBody(a.b, dt); if (p.y < -5 || collides(p, a.b.w, a.b.h)) p.y += 1;
  if ((N.chk += dt) > 1.2) { const mv = p.distanceTo(N.lp); N.chk = 0; N.lp.copy(p);
    if (mv < .3) { N.stuck++; N.re = 0;
      if (N.stuck >= 3 && navHidden(p)) { if (N.path.length) { const w = N.path[Math.min(N.path.length - 1, N.i + 2)]; p.set(w.x + .5, w.y + .01, w.z + .5); } else { const fx = Math.floor(tx), fz = Math.floor(tz), fy = navFloorY(fx, fz, groundY(fx, fz) + 1), v = fy === null ? null : new THREE.Vector3(fx + .5, fy + .01, fz + .5); if (v && navHidden(v)) p.copy(v); } N.stuck = 0; }
      else if (a.b.ground) a.b.vel.y = 7; }
    else N.stuck = 0; }
  a.m.position.copy(p); navLegs(a, true); return dT;
}
function navLegs(a, mv) { const t = performance.now() / 160; (a.m.userData.legs || []).forEach((l, i) => l.rotation.x = mv ? Math.sin(t + i * Math.PI) * .6 : 0); }
function navSpawnNear(r = 20) {   // 지오 화면 밖, 걸어올 수 있는 곳
  for (let k = 0; k < 24; k++) { const ang = Math.random() * Math.PI * 2, x = Math.floor(P_.pos.x + Math.sin(ang) * r), z = Math.floor(P_.pos.z + Math.cos(ang) * r), y = navFloorY(x, z, groundY(x, z) + 1);
    if (y === null) continue; const v = new THREE.Vector3(x + .5, y + .01, z + .5); if (navHidden(v)) return v; }
  return null;
}
// 🏠 지오가 집 안에 있나요? (머리 위에 지붕이 있고 근처에 문이 있으면) → 문 밖에서 똑똑
function jioDoorOut() {
  const px = Math.floor(P_.pos.x), py = Math.floor(P_.pos.y + .05), pz = Math.floor(P_.pos.z);
  let roof = false; for (let y = py + 2; y < py + 8; y++) if (solid(get(px, y, pz))) { roof = true; break; } if (!roof) return null;
  let best = null;
  for (let x = px - 10; x <= px + 10; x++) for (let z = pz - 10; z <= pz + 10; z++) for (let y = py - 1; y <= py + 1; y++) {
    const id = get(x, y, z); if (!(id === B.door || id === B.dooro)) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ox = x + dx, oz = z + dz, sx = x + dx * 3, sz = z + dz * 3; let sky = true; for (let yy = y + 2; yy < y + 9; yy++) if (solid(get(sx, yy, sz))) { sky = false; break; }
      if (!sky || navSolid(get(ox, y, oz))) continue; const d = Math.hypot(x - px, z - pz); if (!best || d < best.d) best = { d, door: [x, y, z], out: [ox + dx * 1 + .5, oz + dz * 1 + .5] }; }
  }
  return best;
}
// ───────── 🏡 이웃 친구들 (레오 ⚽ · 소피 🎨): 자기 집에서 놀고 · 초대받으면 문 앞에서 똑똑 · 바이 하면 문으로 집에 가요 ─────────
const NBF = {
  leo: { id: 'leo', key: 'leo', name: 'Leo', ic: '🧒', ko: '친구 레오', voice: 'leo_', door: [69, 161], out: [69.5, 159.4], inn: [69.5, 163.5], area: [62, 78, 150.5, 158.5], house: [64, 74, 161, 166],
    hobbyKo: '축구', first: "Hi! I'm Leo. I just moved here. I love soccer!", firstR: 'Nice to meet you too! Do you like soccer?', doing: "I'm playing soccer!", play: "Let's play soccer!", play2: "Let's kick the ball!", treat: ['apple', 'Here, have an apple!', 'Sorry, I have no more apples.'] },
  sop: { id: 'sop', key: 'sop', name: 'Sophie', ic: '👩‍🎨', ko: '친구 소피', voice: 'sop_', door: [45, 157], out: [45.5, 155.4], inn: [45.5, 159.5], area: [39, 53, 145.5, 153.5], house: [40, 50, 157, 162],
    hobbyKo: '그림', first: "Hi! I'm Sophie. I just moved here. I love painting!", firstR: 'Nice to meet you too! Do you like painting?', doing: "I'm painting a picture!", play: "Let's paint together!", play2: "Let's draw something fun!", treat: ['melon_juice', 'Here, have some juice!', 'Sorry, I have no more juice.'] },
};
const NB_IDS = ['leo', 'sop'];
const nbS = id => S[NBF[id].key];
const nbHere = id => EXT && (g.TEST || !!(nbS(id) && nbS(id).d));
const leoHere = () => nbHere('leo');
const nbTalk = (id, t) => g.speak(t.replace(/ [^\x00-\x7F]+$/, ''), false, NBF[id].voice);
const leoTalk = t => nbTalk('leo', t);
let leoA = null, leoBall = null, LPK = null, sopA = null, sopCanvas = null;
function nbArrive() {
  if (g.TEST || !EXT) return;
  if (!S.leo && S.kids && S.kids.wel && kidsOpen()) { S.leo = { d: today(), met: 0, h: 0, arrive: 1 }; g.save(); return; }
  if (S.leo && S.leo.d < today() && !S.sop) {   // 🎨 소피는 레오 다음 접속에 바로 · 그 땅에 지오가 지은 블록은 가방으로 돌려줘요
    const V = VS(); Object.keys(V).forEach(k => { const [x, y, z] = k.split(',').map(Number); if (x >= 36 && x <= 56 && z >= 141 && z <= 165 && y >= BASE && y <= BASE + 6) { const n = BN[V[k]]; if (n && g.ITEMS[n]) g.give(n, 1); delete V[k]; } });
    S.sop = { d: today(), met: 0, h: 0, arrive: 1 }; g.save(); }
}
function genNB() {
  const Y = BASE + 1;
  const clear = (x0, x1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { for (let y = Y; y < Y + 12; y++) setRaw(x, y, z, 0); setRaw(x, BASE, z, B.grass); } };
  const house = (F, wall, trim, roof) => { const [x0, x1, z0, z1] = F.house, [dx, dz] = F.door;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { setRaw(x, BASE, z, B.wood); const edge = x === x0 || x === x1 || z === z0 || z === z1;
      if (edge) for (let y = 0; y < 4; y++) { const win = y >= 1 && y <= 2 && ((z === z0 && (x === x0 + 2 || x === x1 - 2)) || ((x === x0 || x === x1) && z === z0 + 2)); setRaw(x, Y + y, z, win ? B.glass : y === 3 ? trim : wall); }
      setRaw(x, Y + 4, z, roof); }
    for (let x = x0 - 1; x <= x1 + 1; x++) { setRaw(x, Y + 4, z0 - 1, roof); setRaw(x, Y + 4, z1 + 1, roof); }
    setRaw(dx, Y, dz, B.door); setRaw(dx, Y + 1, dz, B.doort); setRaw(dx - 1, Y + 2, dz - 1, B.torch); setRaw(dx + 1, Y + 2, dz - 1, B.torch);
    setRaw(x1 - 1, Y, z1 - 1, B.bed); setRaw(x0 + 1, Y, z1 - 1, B.lamp); setRaw(x0 + 1, Y, z0 + 1, B.flowerpot); };
  if (nbHere('leo')) {
    clear(58, 82, 148, 167);
    for (let x = 60; x <= 80; x++) for (let z = 149; z <= 159; z++) { const line = x === 60 || x === 80 || z === 149 || z === 159 || x === 70 || (Math.hypot(x - 70, z - 154) > 2.2 && Math.hypot(x - 70, z - 154) < 3.1); setRaw(x, BASE, z, line ? B.wool : B.grass); }
    [60, 80].forEach(gx => { [152, 156].forEach(z => { setRaw(gx, Y, z, B.wool); setRaw(gx, Y + 1, z, B.wool); }); for (let z = 152; z <= 156; z++) setRaw(gx, Y + 2, z, B.wool); });
    house(NBF.leo, B.wool_b, B.wool, B.wool_r);
  }
  if (nbHere('sop')) {   // 🎨 분홍 집 · 이젤 정원 (놀이터 남쪽)
    clear(36, 56, 141, 165);
    for (let x = 38; x <= 54; x++) for (let z = 144; z <= 154; z++) { const path = x === 45 || x === 46; setRaw(x, BASE, z, path ? B.cobble : B.grass); }
    [[39, 144], [41, 144], [50, 144], [53, 144], [38, 149], [54, 149], [39, 154], [53, 154]].forEach(([x, z]) => setRaw(x, Y, z, B.flowerpot));
    for (let x = 38; x <= 54; x++) { if (x === 45 || x === 46) continue; setRaw(x, Y, 143, B.fence); }
    house(NBF.sop, B.wool_p, B.wool, B.wool_v);
    [[42, 156], [48, 156]].forEach(([x, z]) => setRaw(x, Y, z, B.flowerpot));
  }
}
function makeKid(o) {   // 친구 아이 모양 (머리·옷 색만 달라요)
  const root = new THREE.Group(), skin = lam(o.skin || 0xE9C19A), hair = lam(o.hair), shirt = lam(o.shirt);
  const face = faceTexture(P => { P('#' + (o.skin || 0xE9C19A).toString(16), 0, 0, 16, 16); P(o.hairC, 0, 0, 16, 3); P(o.hairC, 0, 3, 2, o.long ? 13 : 2); P(o.hairC, 14, 3, 2, o.long ? 13 : 2); P('#fff', 3, 7, 3, 3); P('#2B1B10', 4, 8, 2, 2); P('#fff', 10, 7, 3, 3); P('#2B1B10', 10, 8, 2, 2); P('#C0645A', 6, 12, 4, 1); P('#E89A80', 2, 11, 2, 1); P('#E89A80', 12, 11, 2, 1); });
  const head = box(.5, .5, .5, [hair, hair, hair, skin, new THREE.MeshLambertMaterial({ map: face }), hair]); head.position.y = 1.5;
  const body = box(.46, .55, .3, shirt); body.position.y = .98;
  const low = box(o.dress ? .56 : .48, o.dress ? .32 : .22, o.dress ? .38 : .32, lam(o.low)); low.position.y = o.dress ? .58 : .62;
  const al = box(.14, .5, .14, skin); al.geometry.translate(0, -.22, 0); al.position.set(-.31, 1.22, 0); const ar = al.clone(); ar.position.x = .31; root.userData.arm = ar;
  const ll = box(.17, .45, .18, skin); ll.geometry.translate(0, -.2, 0); ll.position.set(-.12, .45, 0); const lr = ll.clone(); lr.position.x = .12; root.userData.legs = [ll, lr];
  const sh = box(.4, .1, .26, lam(o.shoe)); sh.position.y = .05;
  root.add(head, body, low, al, ar, ll, lr, sh);
  if (o.long) { const bk = box(.52, .55, .1, hair); bk.position.set(0, 1.2, -.22); root.add(bk); }
  if (o.beret) { const bt = box(.56, .1, .56, lam(o.beret)); bt.position.set(.04, 1.78, 0); bt.rotation.z = -.15; root.add(bt); }
  if (o.extra) o.extra(root);
  const mark = makeLabel('💬'); mark.position.set(0, 2.75, 0); mark.visible = false; root.add(mark); root.userData.mark = mark;
  const lab = makeLabel(o.label); lab.position.set(0, 2.15, 0); root.add(lab);
  return root;
}
const makeLeo = () => makeKid({ hair: 0x3B2616, hairC: '#3B2616', shirt: 0x2F7BE8, low: 0xFFFFFF, shoe: 0x2FBF4A, label: '친구 레오 Leo', extra: r => { const n = makeLabel('10'); n.position.set(0, 1.0, -.2); n.scale.multiplyScalar(.5); r.add(n); } });
const makeSophie = () => makeKid({ skin: 0xF1CDB0, hair: 0x7A4A22, hairC: '#7A4A22', long: 1, beret: 0xE0457B, shirt: 0xFF9FC8, low: 0xFF9FC8, dress: 1, shoe: 0xFFFFFF, label: '친구 소피 Sophie',
  extra: r => { const pal = box(.3, .04, .22, lam(0xC98A4A)); pal.position.set(-.42, .95, .12); r.add(pal); [0xFF3B30, 0x0A84FF, 0xFFD60A].forEach((c, i) => { const d = box(.06, .03, .06, lam(c)); d.position.set(-.5 + i * .08, .98, .12); r.add(d); }); } });
function nbTruck(x, z) {
  const tr = new THREE.Group(), a = (w, h, d, c, x_, y, z_) => { const b = box(w, h, d, lam(c)); b.position.set(x_, y, z_); tr.add(b); };
  a(3.2, 1.6, 1.8, 0xF2F2F2, 0, 1.3, 0); a(1.2, 1.2, 1.8, 0x2F7BE8, 2.2, 1.1, 0); a(.1, .5, 1.4, 0x9FD8FF, 2.82, 1.35, 0); [[-1, -.95], [1, -.95], [2.2, -.95], [-1, .95], [1, .95], [2.2, .95]].forEach(([x_, z_]) => a(.6, .6, .2, 0x222222, x_, .45, z_));
  const lb = makeLabel('🚚 이사 왔어요!'); lb.position.set(0, 2.7, 0); tr.add(lb); tr.position.set(x, BASE + .55, z); tr.rotation.y = Math.PI / 2; scene.add(tr);
}
function initNB() {
  NB_IDS.forEach(id => {
    const F = NBF[id]; if (!nbHere(id) || F.A) return;
    const m = id === 'leo' ? makeLeo() : makeSophie(); scene.add(m); m.traverse(o => o.userData.vill = id);
    const sx = (F.area[0] + F.area[1]) / 2, sz = (F.area[2] + F.area[3]) / 2;
    F.A = { v: { id, name: F.name, ko: F.ko }, m, b: { pos: new THREE.Vector3(sx, BASE + 1.01, sz), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false }, tgt: null, tt: 0 };
    F.st = { mode: 'home', greetD: '', comeT: 0, folT: 0, knock: 0, kT: 0, bub: null, sayT: 0 };
    villagers.push(F.A);
    const s = nbS(id); if (s && s.d === today()) nbTruck(id === 'leo' ? 61 : 37, id === 'leo' ? 164 : 160);
  });
  leoA = NBF.leo.A || null; sopA = NBF.sop.A || null;
  if (leoA) { leoBall = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), lam(0xFFFFFF)); leoBall.add(new THREE.Mesh(new THREE.SphereGeometry(.225, 6, 4), new THREE.MeshBasicMaterial({ color: 0x222222, wireframe: true }))); leoBall.position.set(70.1, BASE + 1.22, 154.5); scene.add(leoBall); }
  if (sopA) initEasels();
}
function nbWelcome(id, then) {   // 🚚 이사 온 날 · 게임을 열자마자 선물로 (한 번만)
  const F = NBF[id], s = nbS(id); s.arrive = 0; S.guide = id === 'leo' ? { name: '⚽ 레오네 축구장', x: 70, z: 154 } : { name: '🎨 소피네 그림 정원', x: 46, z: 149 }; g.save(); hud();
  dogSay(worldOpen() ? '새 친구가 이사 왔대! 따라와! 멍!' : '새 친구가 이사 왔대! 훈련 끝나면 같이 가 보자! 멍!');
  giftReveal('🚚 새 친구가 이사 왔어요!', [{ t: `${F.name} is your new neighbor!` }, { t: id === 'leo' ? '축구를 좋아하는 친구 레오 Leo 🧒⚽' : '그림을 좋아하는 친구 소피 Sophie 👩‍🎨' }, { t: id === 'leo' ? '키즈카페 옆 축구장 집으로 이사 왔대요' : '놀이터 남쪽 그림 정원 집으로 이사 왔대요' }], then);
}
const nbArriving = () => NB_IDS.find(id => nbS(id) && nbS(id).arrive);
function nbSay(id, t, sec) { t = ghostFix(t, ' 👀'); const F = NBF[id], a = F.A; if (!a) return; if (F.st.bub) a.m.remove(F.st.bub); F.st.bub = makeLabel(t); F.st.bub.position.set(0, 3, 0); a.m.add(F.st.bub); F.st.sayT = sec || 4; }
const leoSay = (t, s) => nbSay('leo', t, s);
const nbBusy = id => id === 'leo' ? !!LPK : !!SPAINT;
function tickNB(a, dt) {
  const id = a.v.id, F = NBF[id], st = F.st, p = a.b.pos, dp = Math.hypot(P_.pos.x - p.x, P_.pos.z - p.z); a.homeOK = st.mode === 'follow' || st.mode === 'going';
  if (st.sayT > 0 && (st.sayT -= dt) <= 0 && st.bub) { a.m.remove(st.bub); st.bub = null; }
  if (nbBusy(id) || coHolds(a)) return;
  const toHome = () => { st.mode = 'going'; };
  if (isNight() && !['going', 'in'].includes(st.mode)) { if (st.mode === 'follow' || st.mode === 'knock' || st.mode === 'coming') { const L = 'I have to go home. Good night, Jio!'; nbSay(id, L + ' 🌙'); nbTalk(id, L); } toHome(); }
  a.m.userData.mark.visible = false;
  if (st.mode === 'in') {   // 🌙 집 안에서 자요 · 아침이면 문으로 나와요
    a.m.visible = false; if (id === 'leo' && leoBall) leoBall.visible = false;
    if (!isNight()) { a.m.visible = true; if (leoBall) leoBall.visible = true; p.set(F.inn[0], BASE + 1.01, F.inn[1]); st.mode = 'home'; a.nav = null; }
    return;
  }
  if (st.mode === 'going') {   // 🚶 문 앞까지 걸어가서 → 밤이면 문 열고 들어가요
    if (dp > 26 && navHidden(p) && Math.hypot(p.x - F.out[0], p.z - F.out[1]) > 20) { p.set(F.out[0], BASE + 1.01, F.out[1]); a.nav = null; }
    if (isNight()) { const ins = Math.hypot(p.x - F.inn[0], p.z - F.inn[1]); if (navTo(a, F.inn[0], F.inn[1], 2.6, dt) < .6 || ins < .8) { if (dp < 14 && st.gn !== today()) { st.gn = today(); } st.mode = 'in'; } }
    else if (navTo(a, F.out[0], F.out[1], 2.8, dt) < .8) { st.mode = 'home'; a.nav = null; }
    nbCarry(id, a); return;
  }
  const dd = g.day(); if (dd.visitPend === id && st.mode === 'home' && !isNight() && !g.paused && worldOpen()) { dd.visitPend = ''; dd.visitGo = (dd.visitGo || 0) + 1; g.save(); nbComeStart(id, 'out'); }
  if (st.mode === 'coming') {
    if (dp > 30) { const v = navSpawnNear(20); if (v) { p.copy(v); a.b.vel.set(0, 0, 0); a.nav = null; } }
    st.comeT += dt; if ((st.dchk -= dt) <= 0) { st.dchk = 1; const d = jioDoorOut(); if (!!d !== !!st.door) a.nav = null; st.door = d; }
    const tx = st.door ? st.door.out[0] : P_.pos.x, tz = st.door ? st.door.out[1] : P_.pos.z;
    if (ghostOn() && !st.door) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.4; navLegs(a, false); return; }   // 👻 지오가 안 보여서 두리번
    const rest = navTo(a, tx, tz, 3.6, dt); nbCarry(id, a);
    if (st.door ? rest < .7 : dp < 3) {
      if (st.door) { st.mode = 'knock'; st.knock = 0; st.kT = 0; dogSay(`누가 왔나 봐! 🚪 ${F.name === 'Leo' ? '레오' : '소피'}다!`); }
      else { st.mode = 'follow'; st.folT = 0; const L = st.vk === 'home' ? 'Hi, Jio! Thanks for inviting me!' : "Hi, Jio! Let's play!"; nbSay(id, L + ' 👋'); nbTalk(id, L); }
    }
    return;
  }
  if (st.mode === 'knock') {   // 🚪 문 밖에서 똑똑 (2번까지) · 지오가 "Come in!" 해야 들어와요
    a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.userData.mark.visible = true;
    if (!g.paused && (st.kT -= dt) <= 0) {
      if (st.knock < 2) { st.knock++; st.kT = st.knock >= 2 ? 12 : 8; const L = 'Knock, knock! Can I come in?'; nbSay(id, L + ' 🚪', 3); nbTalk(id, L); sfx('pop'); }
      else { const L = 'You look busy. See you later!'; nbSay(id, L + ' 👋', 3); nbTalk(id, L); st.door = null; toHome(); }
    }
    return;
  }
  if (st.mode === 'follow') {   // 같이 다니기 (지오 옆 1~2칸) · 4분 지나면 집으로
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tx = P_.pos.x - fz * 1.6 - fx * .8, tz = P_.pos.z + fx * 1.6 - fz * .8;
    if (dp > 26 && !ghostOn() && navHidden(p)) { const v = navSpawnNear(14); if (v) { p.copy(v); a.nav = null; } }
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.4; navLegs(a, false); }   // 👻 두리번두리번
    else if (Math.hypot(tx - p.x, tz - p.z) > 1 && dp > 1.8) navTo(a, tx, tz, Math.min(5.5, 2 + dp * .8), dt);
    else { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); navLegs(a, false); }
    nbCarry(id, a);
    if ((st.folT += dt) > 240) { const L = 'I have to go home now. See you!'; nbSay(id, L + ' 👋'); nbTalk(id, L); toHome(); }
    return;
  }
  // 🏡 집(자기 마당)에서 놀기
  const inA = p.x >= F.area[0] - 1 && p.x <= F.area[1] + 1 && p.z >= F.area[2] - 1 && p.z <= F.area[3] + 1;
  if (!inA) { if (dp > 26 && navHidden(p)) { p.set(F.out[0], BASE + 1.01, F.out[1]); a.nav = null; } navTo(a, (F.area[0] + F.area[1]) / 2, (F.area[2] + F.area[3]) / 2, 2.8, dt); nbCarry(id, a); return; }
  if (dp < 10 && !ghostOn() && st.greetD !== today() && !g.paused) { st.greetD = today(); const L = nbS(id) && nbS(id).met ? `Hi, Jio! ${F.play}` : F.first.split('. ').slice(0, 2).join('. ') + '!'; nbSay(id, L + (id === 'leo' ? ' ⚽' : ' 🎨'), 5); nbTalk(id, L); }
  if (dp < 3.2 && !ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); a.m.userData.mark.visible = true; navLegs(a, false); nbCarry(id, a); return; }
  if (id === 'sop') return sopHobby(a, dt);
  if ((a.tt -= dt) <= 0 || !a.tgt) { a.tt = 2.5 + Math.random() * 3; a.tgt = [F.area[0] + Math.random() * (F.area[1] - F.area[0]), F.area[2] + Math.random() * (F.area[3] - F.area[2])]; }
  navTo(a, a.tgt[0], a.tgt[1], 2.4, dt);
  if (id === 'leo' && leoBall) { const f = performance.now() / 300; leoBall.position.set(p.x + Math.sin(a.m.rotation.y) * .55, p.y + .21 + Math.abs(Math.sin(f)) * .05, p.z + Math.cos(a.m.rotation.y) * .55); leoBall.rotation.x += dt * 6; }
}
function nbCarry(id, a) { if (id === 'leo' && leoBall) { leoBall.visible = a.m.visible; leoBall.position.set(a.b.pos.x + Math.sin(a.m.rotation.y) * .5, a.b.pos.y + .22, a.b.pos.z + Math.cos(a.m.rotation.y) * .5); } }
function nbComeStart(id, vk) { const st = NBF[id].st; st.mode = 'coming'; st.vk = vk || 'out'; st.comeT = 0; st.door = null; st.dchk = 0; NBF[id].A.nav = null; if (!NBF[id].A.m.visible) { NBF[id].A.m.visible = true; NBF[id].A.b.pos.set(NBF[id].out[0], BASE + 1.01, NBF[id].out[1]); } }
const leoComeStart = vk => nbComeStart('leo', vk);
function nbBye(id) { if (GM && GM.f.id === id) gameEnd(true); const L = 'Bye, Jio! See you later!'; nbSay(id, L + ' 👋'); nbTalk(id, L); NBF[id].st.mode = 'going'; NBF[id].A.nav = null; }
function nbKnockAnswer(id) {   // 🚪 똑똑 → 지오가 문을 열고 대답해요
  const F = NBF[id], st = F.st;
  g.openModal(`<div class="h2">🚪 똑똑! ${F.ic} ${F.name}</div>${dlgLine('Knock, knock! Can I come in?')}<div class="row">${dlgBtn()}</div><div id="nkBox"></div>`); dlgBind();
  g.sayBox($('#nkBox'), { en: `Come in, ${F.name}!`, ko: '', pron: '', id: 'invite' }, { free: true, nextLabel: '🙅 Not now', skip: () => { g.closeModal(); const L = 'Okay! See you later, Jio!'; nbSay(id, L + ' 👋'); nbTalk(id, L); st.door = null; st.mode = 'going'; F.A.nav = null; },
    pass: () => { g.closeModal(); if (st.door) { const [x, y, z] = st.door.door; if (get(x, y, z) === B.door) toggleDoor({ x, y, z, id: B.door }); } st.door = null; st.mode = 'follow'; st.folT = 0; F.A.nav = null; const L = 'Thank you! Wow, your house is so cool!'; nbSay(id, L + ' 🏠', 5); nbTalk(id, L); nbXP(id); } });
}
function nbXP(id) { const s = nbS(id); if (!s) return; s.h = Math.min(5, (s.h || 0) + 1); g.save(); }
function talkNB(id, a) {
  const F = NBF[id], st = F.st;
  if (st.mode === 'knock') return nbKnockAnswer(id);
  if (nbBusy(id)) return;
  if (!nbS(id)) S[F.key] = { d: today(), met: 0, h: 0 };
  const s = nbS(id);
  if (!s.met) {   // 첫 만남
    nbTalk(id, F.first);
    g.openModal(`<div class="h2">${F.ic} ${F.name}</div>${dlgLine(F.first)}<div class="row">${dlgBtn()}</div><div id="lvBox"></div>`); dlgBind();
    g.sayBox($('#lvBox'), { en: `Nice to meet you, ${F.name}!`, ko: '', pron: '', id: id }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { s.met = 1; s.h = 1; g.save(); hearts(a, 8); nbTalk(id, F.firstR); setTimeout(() => nbMenu(id, F.firstR), 900); } });
    return;
  }
  const L = 'Hi, Jio! What do you want to do?'; nbTalk(id, L); nbMenu(id, L);
}
const talkLeo = a => talkNB('leo', a);
function nbMenu(id, line) {
  const F = NBF[id], st = F.st, fol = st.mode === 'follow' || st.mode === 'coming', s = nbS(id);
  const playBtn = id === 'leo' ? '⚽ 승부차기 하자!' : '🎨 같이 그림 그리자!';
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${F.ic} ${F.name} ${(id === 'leo' ? '💙' : '💗').repeat(Math.min(5, s.h || 0))}</div>${dlgLine(line)}<div class="row">${dlgBtn()}</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="nmPlay" style="min-width:260px;font-size:22px">${playBtn}</button><button class="bk g" id="nmGames" style="min-width:260px;font-size:20px">🎲 다른 놀이 하자!</button>${fol ? `<button class="bk" id="nmBye" style="min-width:260px">👋 Bye! (${F.name} 집에 가기)</button>` : '<button class="bk" id="nmGo" style="min-width:260px">🚶 같이 다니자!</button>'}</div>
    <div class="nav"><button class="bk" id="nmX">◀ 나중에</button><span></span></div>`);
  dlgBind(); document.querySelector('#box [data-c]').onclick = $('#nmX').onclick = () => g.closeModal();
  $('#nmPlay').onclick = () => { g.openModal(`<div class="h2">${playBtn}</div><div id="nmBox"></div>`); g.sayBox($('#nmBox'), { en: F.play, ko: '', pron: '', id }, { free: true, nextLabel: '◀ 이전', skip: () => nbMenu(id, line), pass: () => { if (id === 'leo') { leoTalk('Yes! Penalty kicks!'); setTimeout(leoPKStart, 700); } else { nbTalk('sop', 'Yay! Come to my easel!'); setTimeout(sopPaintStart, 700); } } }); };
  $('#nmGames').onclick = () => gameMenu(id);
  if ($('#nmBye')) $('#nmBye').onclick = () => { g.closeModal(); nbBye(id); };
  if ($('#nmGo')) $('#nmGo').onclick = () => { g.closeModal(); st.mode = 'follow'; st.folT = 0; F.A.nav = null; nbSay(id, "Okay! Let's go! 🎈"); nbTalk(id, "Okay! Let's go!"); };
}
// 🚪 지오가 친구 집 문을 누르면: 친구가 있으면 똑똑 → "Come in!" · 없거나 밤이면 잠겨 있어요
function friendDoorOf(x, y, z) {
  for (const id of NB_IDS) { const F = NBF[id]; if (F.A && x === F.door[0] && z === F.door[1] && Math.abs(y - (BASE + 1)) <= 1) return id; }
  if (MEADOW && jenA && x === 94 && z === 88 && Math.abs(y - Y0) <= 1) return 'jen';
  return null;
}
function insideHouse(id) { if (id === 'jen') return P_.pos.x > 89 && P_.pos.x < 99 && P_.pos.z > 82 && P_.pos.z < 88; const h = NBF[id].house; return P_.pos.x > h[0] && P_.pos.x < h[1] && P_.pos.z > h[2] && P_.pos.z < h[3]; }
function friendDoorTap(h) {   // true = 여기서 처리했어요
  const id = friendDoorOf(h.x, h.y, h.z); if (!id) return false;
  const bot = (h.id === B.door || h.id === B.dooro) ? h.y : h.y - 1; if (get(h.x, bot, h.z) !== B.door) return false;   // 열린 문은 그냥 닫아요
  if (insideHouse(id)) return false;   // 안에서 나갈 때는 그냥 열어요
  const name = id === 'jen' ? 'Jenny' : NBF[id].name, open = () => toggleDoor({ x: h.x, y: bot, z: h.z, id: B.door });
  const withMe = id === 'jen' ? JF.mode === 'follow' : NBF[id].st.mode === 'follow';
  const fSay = (L, e) => { if (id === 'jen') { jfSay(L + (e || '')); } else { nbSay(id, L + (e || '')); nbTalk(id, L); } };
  if (withMe) { open(); fSay('Come in! This is my house!', ' 🏠'); return true; }
  const away = id === 'jen' ? (isNight() || JF.mode !== 'home' || !jenA.m.visible) : (isNight() || NBF[id].st.mode !== 'home');
  if (away) { dogSay(isNight() ? `${name}는 자고 있나 봐. 밤엔 조용히! 🌙` : '아무도 없나 봐. 문이 잠겼어 🔒'); sfx('pop'); return true; }
  g.openModal(`<div class="h2">🚪 ${name}네 집</div><div id="fdBox"></div>`);
  g.sayBox($('#fdBox'), { en: 'Knock, knock! Can I come in?', ko: '', pron: '', id: 'invite' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { g.closeModal(); sfx('pop');
    setTimeout(() => { open(); fSay(`Sure! Come in, Jio!`, ' 🏠'); if (id === 'jen') { JF.mode = 'follow'; } else { NBF[id].st.mode = 'follow'; NBF[id].st.folT = 0; NBF[id].A.nav = null; } }, 700); } });
  return true;
}
// ⚽ 승부차기: 지오 3번 차고 · 레오 3번 차고 (왼쪽·가운데·오른쪽을 영어로 골라요)
const LSPOT = [75.5, 154.5], LGOAL = 80;
function leoPKStart() { if (GM) gameEnd(true);
  g.closeModal(); if (!leoA) return;
  LPK = { i: 0, jio: 0, leo: 0 }; NBF.leo.st.mode = 'home';
  dogSay('⚽ 승부차기! 지오가 먼저 차! 🐶');
  setTimeout(leoPKTurn, 600);
}
function pkPlace(jioKicks) {   // 차는 사람은 페널티 지점, 막는 사람은 골대 앞
  const Y = BASE + 1.01;
  if (jioKicks) { P_.pos.set(LSPOT[0] - .9, Y, LSPOT[1]); leoA.b.pos.set(LGOAL - .6, Y, 154.5); }
  else { leoA.b.pos.set(LSPOT[0] - .9, Y, LSPOT[1]); P_.pos.set(LGOAL - .6, Y, 154.5); }
  P_.vel.set(0, 0, 0); leoA.b.vel.set(0, 0, 0); leoA.m.position.copy(leoA.b.pos);
  yaw = jioKicks ? -Math.PI / 2 : Math.PI / 2; leoA.m.rotation.y = jioKicks ? -Math.PI / 2 : Math.PI / 2;
  leoBall.position.set(LSPOT[0], BASE + 1.22, LSPOT[1]); leoA.m.visible = true; leoBall.visible = true;
}
function leoPKTurn() {
  if (!LPK) return;
  if (LPK.i >= 6) return leoPKEnd();
  const jioKicks = LPK.i % 2 === 0; pkPlace(jioKicks);
  const opts = [['left', '⬅ Left'], ['middle', '⬆ Middle'], ['right', '➡ Right']];
  g.openModal(`<div class="h2">${jioKicks ? '⚽ 지오가 찰 차례! 어디로 찰까?' : '🧤 레오가 찰 차례! 어디를 막을까?'}</div><p style="font:400 20px Jua">지오 ${LPK.jio} : ${LPK.leo} 레오 · ${Math.floor(LPK.i / 2) + 1}번째</p>
    <div class="row">${opts.map(([k, l]) => `<button class="bk y" data-pk="${k}" style="font-size:24px;min-width:120px">${l}</button>`).join('')}</div>
    <div class="nav"><button class="bk" id="pkQ">◀ 그만하기</button><span></span></div>`);
  leoTalk(jioKicks ? 'Your turn, Jio!' : 'My turn!');
  $('#pkQ').onclick = () => { LPK = null; g.closeModal(); leoSay('Okay! Next time! ⚽'); };
  document.querySelectorAll('#box [data-pk]').forEach(b => b.onclick = () => { const side = b.dataset.pk; g.speak(side[0].toUpperCase() + side.slice(1)); g.closeModal(); pkShoot(jioKicks, side); });
}
function pkShoot(jioKicks, pick) {
  const sides = ['left', 'middle', 'right'], other = sides[Math.floor(Math.random() * 3)];
  // 지오가 차면: 레오가 막을 곳(30%는 지오가 찬 쪽) · 레오가 차면: 레오가 찰 곳 (무작위)
  const keeper = jioKicks ? (Math.random() < .3 ? pick : sides.filter(s => s !== pick)[Math.floor(Math.random() * 2)]) : pick, shot = jioKicks ? pick : other;
  const zOf = s => s === 'left' ? (jioKicks ? 153 : 156) : s === 'right' ? (jioKicks ? 156 : 153) : 154.5;
  const goalX = jioKicks ? LGOAL - .1 : 60.1, kStart = leoBall.position.clone(), saved = keeper === shot;
  const kpr = jioKicks ? leoA : null, kz = zOf(keeper);
  const t0 = performance.now(), dur = 700, endP = new THREE.Vector3(goalX, BASE + 1.6, zOf(shot));
  if (!jioKicks) { leoA.m.userData.arm.rotation.x = -1; }
  sfx('pop');
  const step = () => {
    const f = Math.min(1, (performance.now() - t0) / dur);
    const tx = saved ? (jioKicks ? LGOAL - .6 : 60.6) : goalX;
    leoBall.position.set(kStart.x + (tx - kStart.x) * f, kStart.y + Math.sin(f * Math.PI) * .9 + (endP.y - kStart.y) * f * .4, kStart.z + (endP.z - kStart.z) * f);
    leoBall.rotation.z += .4;
    if (kpr) { kpr.b.pos.z = 154.5 + (kz - 154.5) * Math.min(1, f * 1.6); kpr.m.position.copy(kpr.b.pos); }
    else { P_.pos.z = 154.5 + (kz - 154.5) * Math.min(1, f * 1.6); }
    if (f < 1) return requestAnimationFrame(step);
    leoA.m.userData.arm.rotation.x = 0;
    if (jioKicks) { if (saved) { leoSay('Saved! Ha ha! 🧤'); leoTalk('Saved! Ha ha!'); say('막혔다! 😅'); } else { LPK.jio++; leoSay('Goal! Nice kick! ⚽'); leoTalk('Goal! Nice kick!'); say('골인! 🎉'); sfx('ding'); hearts(leoA, 4); } }
    else { if (saved) { leoSay('Wow! Nice save, Jio! 🧤'); leoTalk('Wow! Nice save, Jio!'); say('막았다! 🧤🎉'); sfx('ding'); } else { LPK.leo++; leoSay('Goal! Yes! ⚽'); leoTalk('Goal! Yes!'); say('앗, 골! 😮'); } }
    LPK.i++;
    setTimeout(() => { if (!LPK) return; const sc = `${NUMW[LPK.jio][0].toUpperCase() + NUMW[LPK.jio].slice(1)} to ${NUMW[LPK.leo]}!`; g.speak(sc); say(`지오 ${LPK.jio} : ${LPK.leo} 레오 · ${sc}`); setTimeout(leoPKTurn, 1600); }, 1500);
  };
  requestAnimationFrame(step);
}
function leoPKEnd() {
  const { jio, leo } = LPK; LPK = null; S.leo.h = Math.min(5, (S.leo.h || 0) + 1); S.leo.pk = (S.leo.pk || 0) + 1; g.save();
  const L = jio > leo ? 'You win, Jio! Good game!' : jio < leo ? 'I win! Good game, Jio!' : "It's a tie! Good game!";
  leoTalk(L); leoSay(L + ' 🤝', 5); hearts(leoA, 8);
  if (jio > leo) { g.give('cookie', 1); paintHot(); }
  giftReveal(jio > leo ? '⚽ 승부차기 승리!' : jio < leo ? '⚽ 승부차기 끝!' : '⚽ 무승부!', [{ t: `지오 ${jio} : ${leo} 레오` }, { t: L }].concat(jio > leo ? [{ t: '쿠키 1개', img: g.img('cookie') }] : []), () => {});
}
Object.assign(DLG, {"Hi! I'm Sophie. I just moved here. I love painting!": [["Hi! I'm Sophie.", "안녕! 나는 소피야."], ["I just moved here.", "나 막 여기로 이사 왔어."], ["I love painting!", "나는 그림 그리기를 정말 좋아해!"]], "Nice to meet you too! Do you like painting?": [["Nice to meet you too!", "나도 만나서 반가워!"], ["Do you like", "너 좋아해?"], ["painting?", "그림 그리기를"]], "Let's paint together!": [["Let's paint", "그림 그리자"], ["together!", "같이"]], "Let's draw something fun!": [["Let's draw", "그리자"], ["something fun!", "재미있는 걸"]], "I'm painting a picture!": [["I'm painting", "나는 그리고 있어"], ["a picture!", "그림을"]], "Here, have some juice!": [["Here,", "자,"], ["have some juice!", "주스 마셔!"]], "Sorry, I have no more juice.": [["Sorry,", "미안해,"], ["I have no more", "나 더 없어"], ["juice.", "주스가"]], "Knock, knock! Can I come in?": [["Knock, knock!", "똑똑!"], ["Can I come in?", "들어가도 돼?"]], "Thank you! Wow, your house is so cool!": [["Thank you!", "고마워!"], ["Wow,", "우와,"], ["your house is so cool!", "너희 집 정말 멋지다!"]], "What a beautiful picture! You are a great artist!": [["What a beautiful picture!", "정말 예쁜 그림이다!"], ["You are", "너는"], ["a great artist!", "멋진 화가야!"]], "Can you paint a red heart?": [["Can you paint", "그려 줄 수 있어?"], ["a red heart?", "빨간 하트를"]], "Can you paint a red star?": [["Can you paint", "그려 줄 수 있어?"], ["a red star?", "빨간 별을"]], "Can you paint a red circle?": [["Can you paint", "그려 줄 수 있어?"], ["a red circle?", "빨간 동그라미를"]], "Can you paint a red square?": [["Can you paint", "그려 줄 수 있어?"], ["a red square?", "빨간 네모를"]], "Can you paint a red triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a red triangle?", "빨간 세모를"]], "Can you paint a blue heart?": [["Can you paint", "그려 줄 수 있어?"], ["a blue heart?", "파란 하트를"]], "Can you paint a blue star?": [["Can you paint", "그려 줄 수 있어?"], ["a blue star?", "파란 별을"]], "Can you paint a blue circle?": [["Can you paint", "그려 줄 수 있어?"], ["a blue circle?", "파란 동그라미를"]], "Can you paint a blue square?": [["Can you paint", "그려 줄 수 있어?"], ["a blue square?", "파란 네모를"]], "Can you paint a blue triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a blue triangle?", "파란 세모를"]], "Can you paint a yellow heart?": [["Can you paint", "그려 줄 수 있어?"], ["a yellow heart?", "노란 하트를"]], "Can you paint a yellow star?": [["Can you paint", "그려 줄 수 있어?"], ["a yellow star?", "노란 별을"]], "Can you paint a yellow circle?": [["Can you paint", "그려 줄 수 있어?"], ["a yellow circle?", "노란 동그라미를"]], "Can you paint a yellow square?": [["Can you paint", "그려 줄 수 있어?"], ["a yellow square?", "노란 네모를"]], "Can you paint a yellow triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a yellow triangle?", "노란 세모를"]], "Can you paint a green heart?": [["Can you paint", "그려 줄 수 있어?"], ["a green heart?", "초록 하트를"]], "Can you paint a green star?": [["Can you paint", "그려 줄 수 있어?"], ["a green star?", "초록 별을"]], "Can you paint a green circle?": [["Can you paint", "그려 줄 수 있어?"], ["a green circle?", "초록 동그라미를"]], "Can you paint a green square?": [["Can you paint", "그려 줄 수 있어?"], ["a green square?", "초록 네모를"]], "Can you paint a green triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a green triangle?", "초록 세모를"]], "Can you paint a pink heart?": [["Can you paint", "그려 줄 수 있어?"], ["a pink heart?", "분홍 하트를"]], "Can you paint a pink star?": [["Can you paint", "그려 줄 수 있어?"], ["a pink star?", "분홍 별을"]], "Can you paint a pink circle?": [["Can you paint", "그려 줄 수 있어?"], ["a pink circle?", "분홍 동그라미를"]], "Can you paint a pink square?": [["Can you paint", "그려 줄 수 있어?"], ["a pink square?", "분홍 네모를"]], "Can you paint a pink triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a pink triangle?", "분홍 세모를"]], "Can you paint a purple heart?": [["Can you paint", "그려 줄 수 있어?"], ["a purple heart?", "보라 하트를"]], "Can you paint a purple star?": [["Can you paint", "그려 줄 수 있어?"], ["a purple star?", "보라 별을"]], "Can you paint a purple circle?": [["Can you paint", "그려 줄 수 있어?"], ["a purple circle?", "보라 동그라미를"]], "Can you paint a purple square?": [["Can you paint", "그려 줄 수 있어?"], ["a purple square?", "보라 네모를"]], "Can you paint a purple triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a purple triangle?", "보라 세모를"]], "Can you paint a orange heart?": [["Can you paint", "그려 줄 수 있어?"], ["a orange heart?", "주황 하트를"]], "Can you paint a orange star?": [["Can you paint", "그려 줄 수 있어?"], ["a orange star?", "주황 별을"]], "Can you paint a orange circle?": [["Can you paint", "그려 줄 수 있어?"], ["a orange circle?", "주황 동그라미를"]], "Can you paint a orange square?": [["Can you paint", "그려 줄 수 있어?"], ["a orange square?", "주황 네모를"]], "Can you paint a orange triangle?": [["Can you paint", "그려 줄 수 있어?"], ["a orange triangle?", "주황 세모를"]]});   // 🎨 소피 대화 직독직해
// ───────── 🎨 소피와 그림 그리기: "Can you paint a red heart?" → 맞는 그림 고르기 → "I painted a red heart." → 이젤에 그려져요 ─────────
const PCOL = { red: ['#E5333D', '빨간'], blue: ['#2F7BE8', '파란'], yellow: ['#FFD21F', '노란'], green: ['#3DBB4A', '초록'], pink: ['#FF7FB8', '분홍'], purple: ['#9B5CE0', '보라'], orange: ['#FF9020', '주황'] };
const PSHP = { heart: '하트', star: '별', circle: '동그라미', square: '네모', triangle: '세모' };
const EASELS = [[42.5, 148.5], [46, 147.5], [49.5, 148.5]];   // 가운데가 지오 이젤
let SPAINT = null, easelTex = null, easelCv = null;
function drawShape(c, col, shp, cx, cy, r) {
  c.fillStyle = PCOL[col][0]; c.strokeStyle = '#222'; c.lineWidth = Math.max(2, r * .08); c.beginPath();
  if (shp === 'circle') c.arc(cx, cy, r, 0, Math.PI * 2);
  else if (shp === 'square') c.rect(cx - r * .85, cy - r * .85, r * 1.7, r * 1.7);
  else if (shp === 'triangle') { c.moveTo(cx, cy - r); c.lineTo(cx + r, cy + r * .8); c.lineTo(cx - r, cy + r * .8); c.closePath(); }
  else if (shp === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); }
  else if (shp === 'heart') { c.moveTo(cx, cy + r * .9); c.bezierCurveTo(cx - r * 1.5, cy - r * .1, cx - r * .6, cy - r * 1.2, cx, cy - r * .4); c.bezierCurveTo(cx + r * .6, cy - r * 1.2, cx + r * 1.5, cy - r * .1, cx, cy + r * .9); }
  c.fill(); c.stroke();
}
function paintCanvas(pic, cv) {   // pic = [[색, 모양], …] 최대 3개
  const c = cv.getContext('2d'); c.fillStyle = '#FFFDF5'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#C98A4A'; c.lineWidth = 8; c.strokeRect(4, 4, cv.width - 8, cv.height - 8);
  const W = cv.width, pos = [[W * .27, W * .32], [W * .73, W * .32], [W * .5, W * .7]];
  (pic || []).forEach(([col, shp], i) => drawShape(c, col, shp, pos[i][0], pos[i][1], W * .17));
}
function initEasels() {
  const mk = (x, z, mine) => { const gq = new THREE.Group(), wd = lam(0x9A6634); [[-.35, 0], [.35, 0]].forEach(([dx]) => { const l = box(.08, 1.9, .08, wd); l.position.set(dx, .95, .1); l.rotation.x = -.12; gq.add(l); }); const bl = box(.08, 1.6, .08, wd); bl.position.set(0, .8, -.25); bl.rotation.x = .35; gq.add(bl);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; paintCanvas(mine ? (S.sop && S.sop.pic) : [['blue', 'circle'], ['yellow', 'star'], ['green', 'triangle']].slice(0, 1 + ((x * 7) | 0) % 3), cv);
    const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; const pnl = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .05), [wd, wd, wd, wd, new THREE.MeshLambertMaterial({ map: tex }), wd]); pnl.position.set(0, 1.35, .16); pnl.rotation.x = -.12; gq.add(pnl);
    gq.position.set(x, BASE + 1, z); gq.rotation.y = Math.PI; scene.add(gq); gq.traverse(o => o.userData.easel = mine ? 'mine' : 'sop'); if (mine) { easelTex = tex; easelCv = cv; const lb = makeLabel('🎨 지오의 이젤'); lb.position.set(0, 2.4, 0); gq.add(lb); } };
  EASELS.forEach(([x, z], i) => mk(x, z, i === 1));
}
function sopHobby(a, dt) {   // 소피 혼자 놀기: 자기 이젤 앞에서 그림 그리다가 · 가끔 꽃 보러 가요
  const t = performance.now() / 1000;
  if ((a.tt -= dt) <= 0 || !a.tgt) { a.tt = 6 + Math.random() * 5; a.tgt = Math.random() < .65 ? [EASELS[0][0], EASELS[0][1] - 1.2, 'paint'] : [39.5 + Math.random() * 13, 145.5 + Math.random() * 7, 'walk']; }
  if (navTo(a, a.tgt[0], a.tgt[1], 2.2, dt) < .5 && a.tgt[2] === 'paint') { a.m.rotation.y = 0; a.m.userData.arm.rotation.x = -1.4 + Math.sin(t * 7) * .35; if (Math.random() < dt * 3) puff(new THREE.Vector3(EASELS[0][0] + (Math.random() - .5) * .6, BASE + 2.3, EASELS[0][1] - .2), 'spark'); }
  else a.m.userData.arm.rotation.x = 0;
}
const sopSay = (t, s) => nbSay('sop', t, s);
const sopTalk = t => nbTalk('sop', t);
function sopPaintStart() { if (GM) gameEnd(true);
  g.closeModal(); if (!sopA) return;
  const cols = Object.keys(PCOL), shps = Object.keys(PSHP), used = new Set(), ask = [];
  const cs = g.shuf(cols.slice()), ss = g.shuf(shps.slice()); for (let i = 0; i < 3; i++) ask.push([cs[i], ss[i]]);
  SPAINT = { i: 0, ask, pic: [] }; NBF.sop.st.mode = 'home';
  const Y = BASE + 1.01; P_.pos.set(EASELS[1][0], Y, EASELS[1][1] - 1.6); P_.vel.set(0, 0, 0); yaw = Math.PI;
  sopA.b.pos.set(EASELS[1][0] + 1.3, Y, EASELS[1][1] - 1.2); sopA.m.position.copy(sopA.b.pos); sopA.m.rotation.y = -.6; sopA.m.visible = true;
  paintCanvas([], easelCv); easelTex.needsUpdate = true;
  setTimeout(sopPaintTurn, 500);
}
function sopPaintTurn() {
  if (!SPAINT) return;
  if (SPAINT.i >= 3) return sopPaintEnd();
  const [col, shp] = SPAINT.ask[SPAINT.i], q = `Can you paint a ${col} ${shp}?`;
  const cols = Object.keys(PCOL), shps = Object.keys(PSHP), opts = [[col, shp]];
  while (opts.length < 3) { const o = Math.random() < .5 ? [cols[Math.floor(Math.random() * cols.length)], shp] : [col, shps[Math.floor(Math.random() * shps.length)]]; if (!opts.some(x => x[0] === o[0] && x[1] === o[1])) opts.push(o); }
  g.shuf(opts);
  sopTalk(q); sopSay(q + ' 🎨', 6);
  const card = (o, k) => { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'); c.fillStyle = '#FFFDF5'; c.fillRect(0, 0, 96, 96); drawShape(c, o[0], o[1], 48, 50, 30); return `<button class="bk" data-pt="${k}" style="padding:4px;min-width:110px"><img src="${cv.toDataURL()}" style="width:90px;height:90px"></button>`; };
  g.openModal(`<div class="h2">🎨 ${SPAINT.i + 1} / 3</div>${dlgLine(q)}<div class="row"><button class="bk" id="ptHear">🔊 다시 듣기</button>${dlgBtn()}</div><p class="note">소피가 말한 그림을 골라요</p><div class="row">${opts.map(card).join('')}</div>
    <div class="nav"><button class="bk" id="ptQ">◀ 그만하기</button><span></span></div>`);
  dlgBind(); $('#ptHear').onclick = () => sopTalk(q);
  $('#ptQ').onclick = () => { SPAINT = null; g.closeModal(); sopSay('Okay! Next time! 🎨'); sopTalk('Okay! Next time!'); };
  document.querySelectorAll('#box [data-pt]').forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.pt];
    if (o[0] !== col || o[1] !== shp) { sopTalk('Hmm, look again!'); b.disabled = true; b.style.opacity = .4; return; }
    const en = `I painted a ${col} ${shp}.`;
    g.openModal(`<div class="h2">🎨 ${SPAINT.i + 1} / 3</div><div id="ptBox"></div>`);
    g.sayBox($('#ptBox'), { en, ko: '', pron: '', id: 'sop' }, { free: true, nextLabel: '◀ 이전', skip: sopPaintTurn, pass: () => { g.closeModal();
      SPAINT.pic.push([col, shp]); paintCanvas(SPAINT.pic, easelCv); easelTex.needsUpdate = true; swingT = .4; sfx('ding');
      for (let k = 0; k < 10; k++) puff(new THREE.Vector3(EASELS[1][0] + (Math.random() - .5) * .8, BASE + 2.3 + Math.random() * .5, EASELS[1][1] - .3), 'spark');
      const R_ = g.shuf(['Wow! Beautiful!', 'Great job, Jio!', 'I love it!'])[0]; sopTalk(R_); sopSay(R_ + ' 💗', 3); hearts(sopA, 4);
      SPAINT.i++; setTimeout(sopPaintTurn, 1800); } });
  });
}
function sopPaintEnd() {
  const pic = SPAINT.pic; SPAINT = null; S.sop.pic = pic; S.sop.paint = (S.sop.paint || 0) + 1; nbXP('sop'); g.give('painting', 1); paintHot(); g.save();
  const L = 'What a beautiful picture! You are a great artist!'; sopTalk(L); sopSay(L + ' 🖼', 6); hearts(sopA, 8);
  giftReveal('🖼 지오의 그림 완성!', [{ t: L }, { t: '그림 액자 1개 — 집에 걸 수 있어요', img: g.img('painting') }, { t: '지오 이젤에 그림이 남아 있어요 🎨' }], () => {});
}
// ───────── 🧸 키즈카페 (놀이 동네 · 축구장 옆) — 제니 마을이 완성된 다음 날 문을 열어요 ─────────
const KC = { x0: 63, x1: 79, z0: 136, z1: 146 }, KDOOR = [70, 72];
const kidsS = () => S.kids || (S.kids = {});
function kidsOpen() { if (!EXT) return false; if (g.TEST) return true; const J = S.jen; return !!(J && J.built >= JVIL && J.doneD && J.doneD < today()); }
function genKids() {
  const Y = BASE + 1, { x0, x1, z0, z1 } = KC, stripe = [B.wool_r, B.wool_y, B.wool_b, B.wool_g, B.wool_y, B.wool_r];
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    for (let y = Y; y <= Y + 7; y++) setRaw(x, y, z, 0);
    const edge = x === x0 || x === x1 || z === z0 || z === z1;
    setRaw(x, BASE, z, edge ? B.cobble : ((x + z) % 2 ? B.wool : B.wool_y));
    if (edge) for (let y = 0; y < 6; y++) { const door = z === z0 && x >= KDOOR[0] && x <= KDOOR[1] && y < 3, win = (y === 2 || y === 3) && ((x === x0 || x === x1) && (z - z0) % 3 === 2 || z === z1 && (x - x0) % 3 === 2 || z === z0 && !door && (x - x0) % 4 === 1); if (!door) setRaw(x, Y + y, z, win ? B.glass : stripe[y]); }
    setRaw(x, Y + 6, z, edge ? B.wool_r : B.wool_y);
  }
  setRaw(68, Y, 137, B.bookshelf); setRaw(69, Y, 137, B.bookshelf);   // 👟 신발장
  for (let x = 74; x <= 76; x++) setRaw(x, Y, 138, B.wood);           // 카운터
  for (let x = 64; x <= 68; x++) for (let z = 141; z <= 145; z++) { const rim = x === 64 || x === 68 || z === 141 || z === 145; if (rim) setRaw(x, Y, z, B.wool_b); else setRaw(x, BASE, z, 0); }   // 볼풀
  [[69, Y, 139], [69, Y + 1, 140], [69, Y + 2, 141]].forEach(([x, y, z]) => setRaw(x, y, z, B.wool_g));   // 정글짐 계단
  for (let x = 70; x <= 72; x++) for (let z = 141; z <= 143; z++) setRaw(x, Y + 2, z, B.wood);         // 정글짐 꼭대기
  [[70, 141], [72, 141], [70, 143], [72, 143]].forEach(([x, z]) => { setRaw(x, Y, z, B.fence); setRaw(x, Y + 1, z, B.fence); });
  S.rot = S.rot || {}; setRaw(77, Y, 140, B.dtable); setRaw(76, Y, 140, B.chair); S.rot[fkey(76, Y, 140)] = 1; setRaw(78, Y, 140, B.chair); S.rot[fkey(78, Y, 140)] = 3;   // 🍪 간식 코너
}
let kidsM = [], kBalls = [], kTrain = null, kRosy = null, kTramp = null, kSnack = null, kFlow = 0, kGame = null, kJumps = 0, kTrainRide = null, kHintT = 5;
const KCOL = { red: 0xE5333D, blue: 0x3F7FE0, yellow: 0xFFD21F, green: 0x4CB84A, pink: 0xFF8FB8, purple: 0x9A5FD8, orange: 0xFF9A2E };
const rspeak = t => g.speak(t, false, 'rosy_');
function kidsInit() {
  const Y = BASE + 1, add = o => { scene.add(o); kidsM.push(o); return o; };
  kRosy = makeVillager({ robe: 0xFF8FB8, hat: 0xFFE14D, ko: '', name: 'Ms. Rosy' }); kRosy.position.set(75.5, Y, 139.3); kRosy.rotation.y = Math.PI; add(kRosy); kRosy.traverse(o => { if (o.isMesh) o.userData.kid = 'rosy'; });
  // 볼풀 공
  for (let i = 0; i < 110; i++) { const ks = Object.keys(KCOL), c = ks[i % ks.length], b = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshLambertMaterial({ color: KCOL[c] })); b.position.set(65 + Math.random() * 3, BASE + .15 + Math.random() * .75, 142 + Math.random() * 3); b.userData = { kid: 'ball', c }; add(b); kBalls.push(b); }
  // 미끄럼틀
  const sl = new THREE.Mesh(new THREE.BoxGeometry(3.6, .12, 1), new THREE.MeshLambertMaterial({ color: 0xFFC21F })); sl.position.set(74.8, Y + 1.5, 142.5); sl.rotation.z = -Math.atan2(2.9, 3.2); add(sl);
  [-1, 1].forEach(s => { const rl = new THREE.Mesh(new THREE.BoxGeometry(3.6, .25, .08), new THREE.MeshLambertMaterial({ color: 0xE5333D })); rl.position.set(74.8, Y + 1.65, 142.5 + s * .5); rl.rotation.z = sl.rotation.z; add(rl); });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ color: 0x3F7FE0, wireframe: true })); net.position.set(71.5, Y + 3.9, 140.98); add(net);
  // 트램펄린
  kTramp = new THREE.Group(); const fr = new THREE.Mesh(new THREE.TorusGeometry(1.3, .12, 6, 24), new THREE.MeshLambertMaterial({ color: 0x3F7FE0 })); fr.rotation.x = Math.PI / 2; const mat = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshLambertMaterial({ color: 0x2A1850 })); mat.rotation.x = -Math.PI / 2; mat.position.y = -.02; kTramp.add(fr, mat); kTramp.position.set(76.8, BASE + 1.18, 144.2); add(kTramp);
  // 미니 기차 (타원 레일)
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 4, 40), new THREE.MeshLambertMaterial({ color: 0x8A5A2B })); rail.rotation.x = Math.PI / 2; rail.scale.set(1.8, 1.05, 1); rail.position.set(66, BASE + 1.04, 138.8); add(rail);
  kTrain = new THREE.Group(); const eng = box(.7, .55, .45, lam(0xE5333D)), chim = box(.14, .3, .14, lam(0x333333)), cart = box(.7, .3, .45, lam(0x3F7FE0)); eng.position.set(.2, .3, 0); chim.position.set(.4, .7, 0); cart.position.set(-.65, .2, 0); kTrain.add(eng, chim, cart); kTrain.position.set(66, BASE + 1, 138.8); kTrain.traverse(o => { if (o.isMesh) o.userData.kid = 'train'; }); add(kTrain); kTrain.userData.a = 0;
  // 간식 메뉴판
  snackCounterInit(add, Y); kSnack = kCoco;
  // 🧸 지붕 위 곰 간판
  const bear = new THREE.Group(), fur = lam(0xB5763A), lt = lam(0xE8C39A), ab = (m, x, y, z) => { m.position.set(x, y, z); bear.add(m); };
  ab(box(1.6, 1.6, 1.2, fur), 0, .8, 0); ab(box(1.2, 1.2, 1.1, fur), 0, 2.1, 0); [-1, 1].forEach(s => { ab(box(.45, .45, .3, fur), s * .55, 2.85, 0); ab(box(.35, .5, .35, fur), s * 1, 1.1, .2); }); ab(box(.5, .35, .2, lt), 0, 1.95, .6); ab(box(.16, .12, .05, lam(0x222222)), 0, 2.05, .71); [-1, 1].forEach(s => ab(box(.13, .13, .05, lam(0x222222)), s * .3, 2.3, .56));
  bear.position.set(71, BASE + 8, 138); add(bear);
  const l = makeLabel('🧸 Kids Café'); l.position.set(71, BASE + 11.6, 138); l.scale.multiplyScalar(1.8); add(l);
  [['👟 Shoes', 68.9, 137.5], ['🎟 Counter', 75.5, 138.5], ['🔴 Ball Pit', 66.5, 143], ['🛝 Jungle Gym', 71.5, 142], ['🤸 Trampoline', 76.8, 144.2], ['🚂 Mini Train', 66, 138.8], ['🍪 Snacks', 77.5, 140.5]].forEach(([t, x, z]) => { const lb = makeLabel(t); lb.position.set(x, BASE + 3.4, z); add(lb); });
}
function hitKids() { if (!kidsM.length) return null; const objs = []; kidsM.forEach(o => o.traverse(c => { if (c.isMesh && c.userData.kid) objs.push(c); })); const hs = ray.intersectObjects(objs, false); return hs.length ? hs[0].object : null; }
const inKids = () => P_.pos.x > KC.x0 + .4 && P_.pos.x < KC.x1 + .6 && P_.pos.z > KC.z0 + .5 && P_.pos.z < KC.z1 + .5 && P_.pos.y < BASE + 7;
function kidsEntry() {   // 👟 신발 벗기 → 🎟 입장권
  kFlow = 1; rspeak('Welcome to the Kids Café! Please take off your shoes!');
  g.openModal(`<div class="h2">🧸 Kids Café</div><p style="font:400 20px Jua">Ms. Rosy: "Welcome to the Kids Café! Please take off your shoes!"</p><div id="kcBox"></div>`);
  const out = () => { g.closeModal(); P_.pos.set(71.5, BASE + 1.01, 134.6); P_.vel.set(0, 0, 0); setTimeout(() => kFlow = 0, 4000); };
  g.sayBox($('#kcBox'), { en: 'Okay!', ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 나중에', skip: out, pass: () => {
    sfx('pop'); g.openModal(`<div class="h2">🎟 카운터</div><p style="font:400 20px Jua">👟 신발장에 신발을 넣었어요!</p><div id="kcBox"></div>`);
    g.sayBox($('#kcBox'), { en: 'Can I have a ticket, please?', ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 나중에', skip: out, pass: () => {
      kidsS().tk = today(); g.save(); passMis(); rspeak('Here is your ticket. Have fun!'); kFlow = 0;
      giftReveal('🎟 오늘의 키즈카페 입장권!', [{ t: 'Ms. Rosy: "Here is your ticket. Have fun!"' }, { t: '볼풀 · 정글짐 · 미끄럼틀 · 트램펄린 · 미니 기차 · 간식 코너' }]);
    } });
  } });
}
function kidsTap(o) {
  const k = o.userData.kid;
  if (ghostOn() && (k === 'rosy' || kidsS().tk !== today())) return ghostWho(t => say('Ms. Rosy: ' + t));
  if (k === 'rosy') { if (kidsS().tk !== today()) return kidsEntry(); rspeak('Have fun!'); return say('Ms. Rosy: "Have fun!" 🧸'); }
  if (kidsS().tk !== today()) return kidsEntry();
  if (k === 'ball') { if (!kGame) return ballGameStart(); return ballPick(o); }
  if (k === 'train') return trainStart();
  if (k === 'snack') return snackMenu();
  if (k === 'table') { const cf = coFriend(14), f = Object.keys(FOOD).find(x => S.inv[x] > 0); if (cf && f) return snackShare(f, cf); return say(cf ? '먹을 간식이 없어요. 간식 카운터에서 사 와요 🍰' : '친구랑 같이 오면 나눠 먹을 수 있어요 🍽'); }
}
function ballGameStart() { kGame = { n: 0, c: g.shuf(Object.keys(KCOL))[0] }; rspeak(`Find a ${kGame.c} ball!`); say(`Ms. Rosy: "Find a ${kGame.c} ball!" 🔴🔵🟡`); }
function ballPick(o) {
  if (o.userData.c !== kGame.c) { rspeak('Try again!'); return say('Ms. Rosy: "Try again!"'); }
  sfx('ding'); g.speak(kGame.c); for (let i = 0; i < 6; i++) puff(o.position.clone().add(new THREE.Vector3(0, .3, 0)), 'spark'); o.position.y = BASE + 1.3; setTimeout(() => o.position.y = BASE + .3 + Math.random() * .5, 900);
  kGame.n++; if (kGame.n >= 3) { kGame = null; rspeak('Yes! Great job!'); const d = g.day(); if (!d.kidsBall) { d.kidsBall = 1; g.give('emerald', 1); paintHot(); } g.save(); return say('Ms. Rosy: "Yes! Great job!" 🎉'); }
  const prev = kGame.c; kGame.c = g.shuf(Object.keys(KCOL).filter(c => c !== prev))[0]; setTimeout(() => { rspeak(`Find a ${kGame.c} ball!`); say(`Ms. Rosy: "Find a ${kGame.c} ball!"`); }, 900);
}
function trainStart() {
  if (ride || kTrainRide) return; rspeak('All aboard!'); say('Ms. Rosy: "All aboard!" 🚂');
  kTrainRide = { t: 0 };
}
// (예전 무료 주문 — 이제 snackMenu를 써요)
function snackOrder() {
  const opts = [['cookie', 'Can I have a cookie, please?', '🍪'], ['milk', 'Can I have some milk, please?', '🥛'], ['melon_juice', 'Can I have some juice, please?', '🧃']];
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🍪 Snack Corner</div><p class="note">먹고 싶은 걸 골라 주문해요</p><div class="row">${opts.map(([k, , ic], i) => `<button class="bk" data-sn="${i}" style="min-height:70px"><img src="${g.img(k)}" style="width:36px;image-rendering:pixelated"><br>${ic}</button>`).join('')}</div><div class="nav"><button class="bk" id="snX">◀ 나가기</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#snX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-sn]').forEach(b => b.onclick = () => { const [k, en] = opts[+b.dataset.sn];
    g.openModal(`<div class="h2">🍪 주문하기</div><img src="${g.img(k)}" style="width:56px;image-rendering:pixelated"><div id="snBox"></div>`);
    g.sayBox($('#snBox'), { en, ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 이전', skip: snackOrder, pass: () => { g.closeModal(); passMis(); rspeak('Here you go! Enjoy!'); S.hunger = Math.min(10, (S.hunger || 0) + (FOOD[k] || 2)); g.save(); hud(); sfx('pop'); say('Ms. Rosy: "Here you go! Enjoy!" 😋'); } });
  });
}
function tickKids(dt) {
  if (!kidsM.length) return; const Y = BASE + 1, t = performance.now() / 1000;
  // 입장: 입장권이 없으면 신발부터
  if (!kFlow && !g.paused && kidsS().tk !== today() && inKids() && P_.pos.z > KC.z0 + 1.2) { P_.pos.z = KC.z0 + 1.1; if (!ghostOn()) kidsEntry(); else if (performance.now() - (window.__kgT || 0) > 6000) { window.__kgT = performance.now(); say('👻 투명할 땐 입장권을 못 받아요'); } }
  // 트램펄린
  const dT = Math.hypot(P_.pos.x - 76.8, P_.pos.z - 144.2);
  if (dT < 1.25 && P_.pos.y < Y + .3 && P_.vel.y <= 0 && kidsS().tk === today()) { P_.vel.y = 12.5; kJumps++; kTramp.scale.y = .5; sfx('pop');
    if (!CO.f) { const cf = coFriend(9); if (cf) { coStart(cf, 'tramp'); coSay("Let's jump together! 🤸", 2); } }
    const tw = CO.f && CO.kind === 'tramp'; if (tw) CO.n = kJumps;
    if (kJumps <= 10) setTimeout(() => tw && CO.f ? CO.f.talk(NUMEN[kJumps - 1]) : g.speak(NUMEN[kJumps - 1]), tw && kJumps === 1 ? 900 : 0); else if (kJumps === 11) { if (tw) coSay('Wow! We jumped ten times! 🎉', 3); else g.speak('Wow!'); } }
  if (dT > 2.5) kJumps = 0; kTramp.scale.y += (1 - kTramp.scale.y) * Math.min(1, dt * 8);
  // 정글짐 꼭대기 → 미끄럼틀
  if (!ride && P_.pos.y > Y + 2.8 && P_.pos.x > 72.9 && P_.pos.x < 74 && P_.pos.z > 141.7 && P_.pos.z < 143.3) {
    g.speak('Wheee!'); const s0 = new THREE.Vector3(73.2, Y + 3, 142.5), s1 = new THREE.Vector3(76.6, Y, 142.5);
    ride = { T: 0, len: 1.3, eq: 'kslide', f: tt => { const k = tt / 1.3; P_.pos.lerpVectors(s0, s1, k * k); girl.rotation.y = Math.PI / 2; } };
    if (!CO.f) { const cf = coFriend(10); if (cf) { coStart(cf, 'trail'); CO.weeAt = .1; CO.wee = 0; } }
  }
  // 미니 기차
  const tr = kTrain.userData; tr.a += dt * (kTrainRide ? 1.3 : .5); const tx = 66 + Math.cos(tr.a) * 1.8, tz = 138.8 + Math.sin(tr.a) * 1.05; kTrain.position.set(tx, BASE + 1.02, tz); kTrain.rotation.y = -tr.a - Math.PI / 2;
  if (kTrainRide) { kTrainRide.t += dt; P_.pos.set(tx, BASE + 1.3, tz); P_.vel.set(0, 0, 0); girl.rotation.y = kTrain.rotation.y; if (kTrainRide.t > 12) { kTrainRide = null; P_.pos.set(66, BASE + 1.05, 140.6); say('🚂 Toot toot! 다시 타고 싶으면 기차를 톡!'); } }
  // 🔴 공 찾기 놀이: 같이 온 친구가 가끔 찾는 색 공을 가리켜 줘요
  if (kGame && (kHintT -= dt) <= 0) { kHintT = 7; const cf = coFriend(9); if (cf) { const b = kBalls.find(o => o.userData.c === kGame.c); if (b) { for (let i = 0; i < 8; i++) puff(b.position.clone().add(new THREE.Vector3(0, .4, 0)), 'spark'); const L = `Look! A ${kGame.c} ball!`; cf.bub(L + ' 👀', 3); cf.talk(L); } } }
  // 볼풀: 들어가면 공이 출렁
  if (P_.pos.x > 64.8 && P_.pos.x < 68.2 && P_.pos.z > 141.8 && P_.pos.z < 145.2) kBalls.forEach(b => { if (b.position.distanceTo(P_.pos) < 1.1 && Math.random() < dt * 6) b.position.y = BASE + .15 + Math.random() * .9; });
}
function kidsWelcome(then) {
  kidsS().wel = 1; g.save();
  dogSay('놀이 동네에 키즈카페가 생겼대! 같이 가 보자! 멍!');
  giftReveal('🧸 놀이 동네에 키즈카페가 문을 열었어요!', [{ t: '볼풀 · 정글짐 미끄럼틀 · 트램펄린 · 미니 기차 · 간식 코너' }, { t: '제니에게 "같이 놀자!" 하고 함께 가 봐요 🎈' }], then);
}
// ───────── 🛤 레일 · ⚡ 가속 레일 · 🛒 광산 수레: 놓으면 저절로 이어지고(곧은길·커브·오르막) · 수레 타고 달려요 ─────────
const isRail = id => id === B.rail || id === B.prail || id === B.wslide;
const RDIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // 0 북(-z) 1 동(+x) 2 남(+z) 3 서(-x)
function railConns(x, y, z) {   // [방향, 이웃 높이차(+1 오르막 · 0 · -1 내리막)] 최대 2개 · 슬라이드는 슬라이드끼리만
  const me = get(x, y, z) === B.wslide, isRail = id => me ? id === B.wslide : (id === B.rail || id === B.prail);
  const out = [];
  for (let d = 0; d < 4 && out.length < 2; d++) { const [dx, dz] = RDIR[d];
    if (isRail(get(x + dx, y + 1, z + dz))) out.push([d, 1]); else if (isRail(get(x + dx, y, z + dz))) out.push([d, 0]); else if (isRail(get(x + dx, y - 1, z + dz))) out.push([d, -1]); }
  return out;
}
function railConnsAll(x, y, z) {   // 달릴 때: 이웃 레일 모두 (두 줄로 나란히 놓아도 곧게 달려요)
  const me = get(x, y, z) === B.wslide, ok = id => me ? id === B.wslide : (id === B.rail || id === B.prail), out = [];
  for (let d = 0; d < 4; d++) { const [dx, dz] = RDIR[d]; if (ok(get(x + dx, y + 1, z + dz))) out.push([d, 1]); else if (ok(get(x + dx, y, z + dz))) out.push([d, 0]); else if (ok(get(x + dx, y - 1, z + dz))) out.push([d, -1]); }
  return out;
}
function railShape(x, y, z) {   // 이어진 방향 두 개 (없으면 곧은길로)
  const c = railConns(x, y, z);
  if (c.length === 2) return c;
  if (c.length === 1) return [c[0], [(c[0][0] + 2) % 4, 0]];
  return rotOf(x, y, z) % 2 ? [[1, 0], [3, 0]] : [[0, 0], [2, 0]];
}
const railEdge = (x, y, z, d, dy) => ({ x: x + .5 + RDIR[d][0] * .5, y: y + (dy > 0 ? 1 : 0), z: z + .5 + RDIR[d][1] * .5 });
const railM = new THREE.MeshLambertMaterial({ color: 0x9A9A9A }), railG = new THREE.MeshLambertMaterial({ color: 0xF2C230 }), railTie = new THREE.MeshLambertMaterial({ color: 0x7A5230 }), railRed = new THREE.MeshBasicMaterial({ color: 0xFF3030 });
function seg(a, b, w, h, m, off) {   // a→b 사이 막대 (기울기 OK)
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz), mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, L), m);
  mesh.position.set((a.x + b.x) / 2 + (off ? off.x : 0), (a.y + b.y) / 2 + .04, (a.z + b.z) / 2 + (off ? off.z : 0)); mesh.lookAt(b.x + (off ? off.x : 0), b.y + .04, b.z + (off ? off.z : 0)); fenceGroup.add(mesh);
}
function drawRail(id, x, y, z) {
  if (id === B.wslide) return drawSlide(x, y, z);
  const [[d1, h1], [d2, h2]] = railShape(x, y, z), e1 = railEdge(x, y, z, d1, h1), e2 = railEdge(x, y, z, d2, h2);
  const cy = (e1.y + e2.y) / 2, c = { x: x + .5, y: cy, z: z + .5 }, rm = id === B.prail ? railG : railM;
  [[e1, d1], [e2, d2]].forEach(([e, d]) => { const px = -RDIR[d][1] * .3, pz = RDIR[d][0] * .3;   // 양쪽 레일 2줄
    seg(c, e, .07, .07, rm, { x: px, z: pz }); seg(c, e, .07, .07, rm, { x: -px, z: -pz });
    const mid = { x: (c.x + e.x) / 2, y: (c.y + e.y) / 2 - .03, z: (c.z + e.z) / 2 }; const t = new THREE.Mesh(new THREE.BoxGeometry(.8, .05, .14), railTie); t.position.set(mid.x, mid.y + .01, mid.z); t.rotation.y = d % 2 ? Math.PI / 2 : 0; fenceGroup.add(t); });
  if (id === B.prail) addBox(.14, .06, .14, x + .5, cy + .07, z + .5, railRed);
}

// 🌊 워터슬라이드: 레일처럼 이어 놓고 · 누르면 튜브 타고 쭉 → 끝에서 풍덩!
const slideM = new THREE.MeshLambertMaterial({ color: 0x3FB8F0 }), slideW = new THREE.MeshLambertMaterial({ color: 0x9FE0FF, transparent: true, opacity: .55 });
function drawSlide(x, y, z) {
  const [[d1, h1], [d2, h2]] = railShape(x, y, z), e1 = railEdge(x, y, z, d1, h1), e2 = railEdge(x, y, z, d2, h2), c = { x: x + .5, y: (e1.y + e2.y) / 2, z: z + .5 };
  [[e1, d1], [e2, d2]].forEach(([e, d]) => { const px = -RDIR[d][1] * .42, pz = RDIR[d][0] * .42; seg(c, e, .86, .06, slideM); seg(c, e, .06, .34, slideM, { x: px, z: pz }); seg(c, e, .06, .34, slideM, { x: -px, z: -pz }); seg(c, e, .7, .02, slideW, { x: 0, z: 0 }); });
}
let SPLASH = 0, FLY = null, SPF = 0;
function slideStart(h) {
  if (CART) return; const sh = railConnsAll(h.x, h.y, h.z).length ? railConnsAll(h.x, h.y, h.z) : railShape(h.x, h.y, h.z);
  let dir = sh[0][0]; const down = sh.find(q => q[1] < 0); if (down) dir = down[0]; else { const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); let best = -9; sh.forEach(([d]) => { const v = RDIR[d][0] * fwd.x + RDIR[d][1] * fwd.z; if (v > best) { best = v; dir = d; } }); }
  const m = new THREE.Mesh(new THREE.TorusGeometry(.32, .14, 8, 16), new THREE.MeshLambertMaterial({ color: 0xFFD21F })); m.rotation.x = Math.PI / 2; const gq = new THREE.Group(); gq.add(m); scene.add(gq);
  CART = { vis: {}, c: { m: gq, x: h.x, y: h.y, z: h.z }, tube: 1, x: h.x, y: h.y, z: h.z, from: (dir + 2) % 4, to: dir, t: .5, v: 5, stopT: 0, cf: null };
  sitting = true; g.speak('Ready? Go!'); say('🛟 튜브 타고 출발!');
}
function tickSplash(dt) {
  tickZip(dt);
  if (SPF > 0) { SPF -= dt; if (inWater()) P_.vel.y = Math.max(P_.vel.y, 2.4); }   // 🛟 풍덩 뒤엔 둥실 떠올라요 (바닥에 가라앉아 갇히지 않게)
  if (FLY) { FLY.t -= dt; FLY.vy -= 22 * dt; const o = P_.pos.clone(); P_.pos.x += FLY.vx * dt; P_.pos.y += FLY.vy * dt; P_.pos.z += FLY.vz * dt; P_.vel.set(0, 0, 0); if (collides(P_.pos, .28, 1.8)) { P_.pos.copy(o); FLY = null; } else if (FLY.t <= 0 || inWater()) FLY = null; } if (SPLASH > 0) { SPLASH -= dt; if (inWater()) { SPLASH = 0; SPF = 4; g.speak('Splash!'); for (let i = 0; i < 16; i++) puff(P_.pos.clone().add(new THREE.Vector3(0, .8, 0)), 'water'); say('💦 풍덩!'); } } }
// 🛒 수레
const carts = [];   // { m, x, y, z }
function cartMesh() { const gq = new THREE.Group(), gr = lam(0x777777), dk = lam(0x444444); const b = box(.9, .1, .9, gr); b.position.y = .2; gq.add(b);
  [[0, .45, .44, .9, .5, .06], [0, .45, -.44, .9, .5, .06], [.44, .45, 0, .06, .5, .9], [-.44, .45, 0, .06, .5, .9]].forEach(([x, y, z, w, h, d]) => { const s = box(w, h, d, gr); s.position.set(x, y, z); gq.add(s); });
  [[-.3, -.46], [.3, -.46], [-.3, .46], [.3, .46]].forEach(([x, z]) => { const w = box(.22, .22, .06, dk); w.position.set(x, .12, z); gq.add(w); }); return gq; }
function cartsInit() { carts.forEach(c => scene.remove(c.m)); carts.length = 0; if (!MEADOW) return; let lost = 0; ((S.carts || [])).forEach(([x, y, z]) => { if (isRail(get(x, y, z))) cartAdd(x, y, z, true); else lost++; }); if (lost) { g.give('minecart', lost); S.carts = carts.map(c_ => [c_.x, c_.y, c_.z]); g.save(); } }   // 레일이 없어진 수레는 가방으로
function cartAdd(x, y, z, quiet) { const m = cartMesh(); m.position.set(x + .5, y + .02, z + .5); m.traverse(o => o.userData.cart = 1); scene.add(m); const c = { m, x, y, z }; carts.push(c); if (!quiet) { S.carts = carts.map(c_ => [c_.x, c_.y, c_.z]); g.save(); } return c; }
function hitCart() { if (!carts.length) return null; const objs = []; carts.forEach(c => c.m.traverse(o => { if (o.isMesh) objs.push(o); })); const hs = ray.intersectObjects(objs, false); if (!hs.length) return null; let o = hs[0].object; while (o.parent && !carts.some(c => c.m === o)) o = o.parent; return carts.find(c => c.m === o) || null; }
let CART = null;   // 타는 중
function cartTap(c) {
  if (CART) return cartOff();
  if (/pick/.test(holding() || '')) { scene.remove(c.m); carts.splice(carts.indexOf(c), 1); g.give('minecart', 1); S.carts = carts.map(c_ => [c_.x, c_.y, c_.z]); g.save(); paintHot(); return say('🛒 수레를 가방에 넣었어요'); }
  const sh = railShape(c.x, c.y, c.z); let dir = sh[0][0];
  const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)); let best = -9; sh.forEach(([d]) => { const v = RDIR[d][0] * fwd.x + RDIR[d][1] * fwd.z; if (v > best) { best = v; dir = d; } });   // 지오가 보는 쪽으로 출발
  const cf = !CO.f && !GM ? coFriend(10) : null; if (cf) { coStart(cf, 'cart'); }
  CART = { c, x: c.x, y: c.y, z: c.z, from: (dir + 2) % 4, to: dir, t: .5, v: 3.5, stopT: 0, cf };
  sitting = true; g.speak('All aboard!'); say('🛒 출발! (점프 버튼을 누르면 내려요)'); setTimeout(() => { if (CART) g.speak('Here we go!'); }, 1100);
  if (cf) setTimeout(() => coSay('Wheee! This is so fun! 🛒', 3), 1800);
}
function cartOff(msg) {
  if (!CART) return; const C = CART; CART = null; sitting = false;
  if (C.tube) { scene.remove(C.c.m); const d = RDIR[C.to]; FLY = { vx: d[0] * Math.max(5, C.v), vy: 5, vz: d[1] * Math.max(5, C.v), t: 1.6 }; SPLASH = 4; g.speak('Wheee!'); return; }   // 🌊 슬라이드 끝: 휙 날아서 풍덩
  C.c.x = C.x; C.c.y = C.y; C.c.z = C.z; C.c.m.position.set(C.x + .5, C.y + .02, C.z + .5); S.carts = carts.map(c_ => [c_.x, c_.y, c_.z]); g.save();
  P_.pos.set(C.x + .5 + RDIR[(C.to + 1) % 4][0] * .9, C.y + .3, C.z + .5 + RDIR[(C.to + 1) % 4][1] * .9); while (collides(P_.pos, .28, 1.8) && P_.pos.y < C.y + 6) P_.pos.y += 1; P_.vel.set(0, 0, 0);
  if (C.cf && CO.kind === 'cart') { coPlace(new THREE.Vector3(C.x + .5 - RDIR[(C.to + 1) % 4][0] * .9, C.y + .3, C.z + .5 - RDIR[(C.to + 1) % 4][1] * .9)); coEnd(); }
  if (msg) { g.speak(msg); say(`🛒 ${msg}`); }
}
function railNext(x, y, z, d, eh) {   // d 방향 다음 칸 레일 (같은 높이 → 한 칸 아래 경사)
  const me = get(x, y, z) === B.wslide, isRail = id => me ? id === B.wslide : (id === B.rail || id === B.prail);
  const nx = x + RDIR[d][0], nz = z + RDIR[d][1];
  if (isRail(get(nx, eh, nz))) return [nx, eh, nz]; if (isRail(get(nx, eh - 1, nz))) return [nx, eh - 1, nz]; return null;
}
function tickCart(dt) {
  if (!CART || g.paused) return; const C = CART;
  if (!isRail(get(C.x, C.y, C.z))) return cartOff('Oops! The rail is gone.');
  const sa = railConnsAll(C.x, C.y, C.z), sh = sa.length ? sa : railShape(C.x, C.y, C.z), hOf = d => { const s = sh.find(q => q[0] === d); return s && s[1] > 0 ? C.y + 1 : C.y; };
  const hf = hOf(C.from), ht = hOf(C.to);
  // 속도: 내리막 빨라지고 · 오르막 느려지고 · ⚡ 가속 레일은 쌩!
  if (ht < hf) C.v += 7 * dt; else if (ht > hf) C.v -= 5 * dt;
  if (C.tube) { if (ht < hf) C.v += 5 * dt; C.v = Math.max(4.5, C.v); }
  if (get(C.x, C.y, C.z) === B.prail) { if (C.v < 8) { if (!C.boost) { C.boost = 1; g.speak('Faster!'); } } C.v = Math.min(11, C.v + 14 * dt); } else C.boost = 0;
  C.v = Math.max(2.2, Math.min(11, C.v - .4 * dt));
  C.t += C.v * dt;
  while (C.t >= 1) {   // 다음 칸으로
    const nxt = railNext(C.x, C.y, C.z, C.to, ht);
    if (!nxt) { C.t = 1; return cartOff(C.tube ? null : "We're here! Let's get off!"); }
    const din = C.to; C.x = nxt[0]; C.y = nxt[1]; C.z = nxt[2]; C.from = (din + 2) % 4; C.t -= 1;
    const opts = railConnsAll(C.x, C.y, C.z).filter(q => q[0] !== C.from), pick = opts.find(q => q[0] === din) || opts.find(q => q[1] < 0) || opts[0]; C.to = pick ? pick[0] : din; C.prv = C.prv || []; if (C.tube && pick && C.prv.length && C.to === (C.prv[C.prv.length - 1] + 2) % 4) { const nx = railNext(C.x, C.y, C.z, C.to, C.y + (pick[1] > 0 ? 1 : 0)), bk = (din + 2) % 4; if (nx && C.vis[(nx[0] + RDIR[bk][0]) + ',' + nx[1] + ',' + (nx[2] + RDIR[bk][1])]) C.to = din; } C.prv = [...C.prv.slice(-1), din];   // 유턴(나란한 옆 줄로 되돌아가기)은 안 해요 · 곧게 → 내리막 → 굽은 길 (되돌아가지 않아요)
    if (C.tube) { const vk = C.x + ',' + C.y + ',' + C.z; C.vis[vk] = (C.vis[vk] || 0) + 1; if (C.vis[vk] >= 3) return cartOff(); }   // 🌀 빙빙 도는 슬라이드는 세 바퀴째에 풍덩
    if (ht < hf && C.v > 7 && Math.random() < .25) g.speak('Wheee!');
    return;
  }
  // 위치: 들어온 쪽 가장자리 → 가운데 → 나가는 쪽 가장자리
  const a = railEdge(C.x, C.y, C.z, C.from, hf > C.y ? 1 : 0), b = railEdge(C.x, C.y, C.z, C.to, ht > C.y ? 1 : 0), cc = { x: C.x + .5, y: (a.y + b.y) / 2, z: C.z + .5 }, t = C.t, u = 1 - t;
  const px = u * u * a.x + 2 * u * t * cc.x + t * t * b.x, py = a.y + (b.y - a.y) * t, pz = u * u * a.z + 2 * u * t * cc.z + t * t * b.z;
  const tx = 2 * u * (cc.x - a.x) + 2 * t * (b.x - cc.x), tz = 2 * u * (cc.z - a.z) + 2 * t * (b.z - cc.z), ang = Math.atan2(tx, tz);
  C.c.m.position.set(px, py + .02, pz); C.c.m.rotation.y = ang;
  P_.pos.set(px, py + .25, pz); P_.vel.set(0, 0, 0); girl.rotation.y = ang;
  if (C.cf && CO.kind === 'cart') coPlace(new THREE.Vector3(px - Math.sin(ang) * .35, py + .25, pz - Math.cos(ang) * .35), ang);
  if (jHeld) { jHeld = false; cartOff(); }
}
// ═════════ 🌊 바다 섬 (Sea Island): 해변 · 항구 마을 · 등대 · 산호초 바닷속 · 리조트 짓는 곳 · 선장 Sam · 섬 친구 Mia ═════════
const SEA = REGION === 'sea';
const seaE = (x, z) => Math.hypot((x - 56) / 44, (z - 54) / 40);
const seaStation = (x, z) => x >= 1 && x <= 34 && z >= 84 && z <= 100;
function hSea(x, z) {   // 땅 높이 (바다는 BASE-1 이하)
  if (seaStation(x, z)) return BASE;
  const e = seaE(x, z); if (e > 1) return -1;
  if (e > .82) return BASE;   // 🏖 모래사장
  let h = BASE + 1 + Math.round(Math.max(0, Math.sin(x / 7) + Math.cos(z / 9)) * .6);
  const dh = Math.hypot(x - 84, z - 34); if (dh < 11) h = Math.max(h, BASE + 1 + Math.round((11 - dh) * .35));   // ⛰ 등대 언덕
  return Math.min(SY - 8, h);
}
const SEA_LH = [84, 34];   // 등대
const SEA_REEF = (x, z) => x >= 96 && z >= 36 && z <= 84;
function genSea() {
  vox.fill(0);
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
    const h = hSea(x, z);
    setRaw(x, 0, z, B.bedrock);
    if (h < 0) { const fl = SEA_REEF(x, z) ? BASE - 6 : BASE - 3 - (seaE(x, z) > 1.15 ? 2 : 0); for (let y = 1; y < fl; y++) setRaw(x, y, z, B.stone); setRaw(x, fl, z, B.sand); for (let y = fl + 1; y <= BASE; y++) setRaw(x, y, z, B.water); continue; }
    const beach = !seaStation(x, z) && seaE(x, z) > .82;
    for (let y = 1; y <= h; y++) setRaw(x, y, z, y === h ? (beach ? B.sand : B.grass) : y > h - 3 ? (beach ? B.sand : B.dirt) : B.stone);
  }
  // 🪸 산호초 (동쪽 바닷속)
  for (let i = 0; i < 90; i++) { const x = 96 + Math.floor(rnd() * 15), z = 36 + Math.floor(rnd() * 48); if (hSea(x, z) >= 0) continue; const c = [B.wool_p, B.wool_r, B.wool_y, B.wool_o, B.wool_v, B.wool_c][i % 6], n = 1 + Math.floor(rnd() * 3); for (let y = BASE - 5; y < BASE - 5 + n; y++) setRaw(x, y, z, c); }
  // ⚓ 부두 (남쪽으로 쭉)
  for (let z = 90; z <= 109; z++) for (let x = 36; x <= 39; x++) { if (hSea(x, z) < 0 || z > 92) setRaw(x, BASE + 1, z, B.wood); if ((x === 36 || x === 39) && z % 4 === 0) { for (let y = BASE - 3; y <= BASE; y++) if (hSea(x, z) < 0) setRaw(x, y, z, B.log); setRaw(x, BASE + 2, z, B.fence); } }
  // ⛵ 배 (부두 옆에 정박)
  for (let x = 41; x <= 49; x++) for (let z = 100; z <= 107; z++) { const edge = x === 41 || x === 49 || z === 100 || z === 107, nose = x === 49 && (z === 100 || z === 107); if (nose) continue; setRaw(x, BASE, z, B.wood); if (edge) { setRaw(x, BASE + 1, z, B.wool_r); setRaw(x, BASE + 2, z, B.wood); } else setRaw(x, BASE + 1, z, B.wood); }
  for (let y = BASE + 2; y <= BASE + 9; y++) setRaw(45, y, 103, B.log);
  for (let y = BASE + 4; y <= BASE + 8; y++) for (let z = 101; z <= 106; z++) if (z !== 103 && Math.abs(z - 103.5) < 3.2 - (y - BASE - 4) * .3) setRaw(45, y, z, B.wool);
  setRaw(45, BASE + 10, 103, B.wool_r);
  // 🏪 항구 마을: 🐟 선장 Sam의 생선 가게 · 🍦 Lulu의 아이스크림 가게
  const shop = (x0, z0, wall, roof) => { for (let x = x0; x <= x0 + 6; x++) for (let z = z0; z <= z0 + 5; z++) { const hh = hSea(x, z); for (let y = hh + 1; y <= hh + 4; y++) setRaw(x, y, z, 0); setRaw(x, hh, z, B.wood);
    if (x === x0 || x === x0 + 6 || z === z0) for (let y = hh + 1; y <= hh + 3; y++) setRaw(x, y, z, y === hh + 2 && (x === x0 + 2 || x === x0 + 4) && z === z0 ? B.glass : wall);
    setRaw(x, hh + 4, z, roof); } for (let x = x0 + 1; x <= x0 + 5; x += 2) setRaw(x, hSea(x, z0 + 5) + 1, z0 + 5, B.fence); };
  shop(30, 74, B.wool_c, B.wool_b); shop(42, 74, B.wool_p, B.wool_y);
  // 🗼 등대 (언덕 위 · 안에 사다리 · 꼭대기에 등불)
  { const [lx, lz] = SEA_LH, hb = hSea(lx, lz), top = Math.min(hb + 10, SY - 7);
    for (let y = hb + 1; y <= top; y++) for (let x = lx - 1; x <= lx + 1; x++) for (let z = lz - 1; z <= lz + 1; z++) { if (x === lx && z === lz) { setRaw(x, y, z, B.ladder); continue; } setRaw(x, y, z, ((y - hb) >> 1) % 2 ? B.wool_r : B.wool); }
    setRaw(lx, hb + 1, lz + 1, B.door); setRaw(lx, hb + 2, lz + 1, B.doort);
    for (let x = lx - 2; x <= lx + 2; x++) for (let z = lz - 2; z <= lz + 2; z++) setRaw(x, top + 1, z, B.wood);
    setRaw(lx, top + 1, lz, B.ladder);
    // 꼭대기 전망대: 사다리로 올라와 한 바퀴 돌며 바다를 볼 수 있어요 (등불은 지붕 밑에)
    for (let x = lx - 2; x <= lx + 2; x++) for (let z = lz - 2; z <= lz + 2; z++) { const ex = Math.abs(x - lx) === 2, ez = Math.abs(z - lz) === 2; if (ex && ez) { setRaw(x, top + 2, z, B.log); setRaw(x, top + 3, z, B.log); setRaw(x, top + 4, z, B.log); } else if (ex || ez) setRaw(x, top + 2, z, B.fence); setRaw(x, top + 5, z, (ex || ez) ? B.wool_r : B.wool); }
    setRaw(lx, top + 4, lz, B.lamp); SEA_LH[2] = top + 4; }
  // 🌴 야자수
  [[22, 60], [30, 40], [44, 24], [64, 20], [78, 60], [90, 70], [70, 86], [52, 90], [26, 74], [60, 46], [40, 54], [86, 48], [50, 70], [74, 72]].forEach(([x, z]) => { const hh = hSea(x, z); if (hh < 0) return; for (let y = hh + 1; y <= hh + 5; y++) setRaw(x + (y - hh > 3 ? 1 : 0), y, z, B.log); const tx = x + 1, ty = hh + 6; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([a, b]) => setRaw(tx + a, ty - (Math.abs(a) + Math.abs(b) > 1 ? 1 : 0), z + b, B.leaves)); });
  // 🏝 리조트 짓는 곳 (동쪽 해변) 표지 말뚝
  [[86, 50], [86, 66], [95, 50], [95, 66]].forEach(([x, z]) => { const hh = hSea(x, z); if (hh >= 0) { setRaw(x, hh + 1, z, B.fence); setRaw(x, hh + 2, z, B.torch); } });
  genResort(); genWreck();
  genStation(x_ => BASE);
  const VSr = VS(); Object.entries(VSr).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); setRaw(x, y, z, v); });
}
// 🏨 견본 리조트 Sunny Resort (리조트 짓는 곳 옆): 로비 체크인 · 주스 바 · 2층 객실 · 옥상 워터슬라이드 → 바다 풍덩 · 수영장
const RS = { x0: 70, x1: 82, z0: 38, z1: 48, F: BASE + 1, F2: BASE + 6, R: BASE + 10 };
function genResort() {
  const { x0, x1, z0, z1, F, F2, R } = RS;
  for (let x = x0 - 1; x <= x1 + 2; x++) for (let z = z0 - 1; z <= 58; z++) { for (let y = 1; y < F; y++) setRaw(x, y, z, B.stone); setRaw(x, F, z, z > z1 ? B.sand : B.wood); for (let y = F + 1; y < SY; y++) setRaw(x, y, z, 0); }
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const edge = x === x0 || x === x1 || z === z0 || z === z1;
    for (let y = F + 1; y < R; y++) { if (y === F2) { setRaw(x, y, z, B.wood); continue; } if (edge) setRaw(x, y, z, (y - F) % 5 === 2 || (y - F) % 5 === 3 ? ((x + z) % 3 === 0 ? B.glass : B.wool) : B.wool_c); }
    setRaw(x, R, z, B.wood);
  }
  for (let y = F + 1; y <= R; y++) setRaw(71, y, 39, B.ladder);   // 🪜 1층 → 2층 → 옥상
  setRaw(76, F + 1, z1, B.door); setRaw(76, F + 2, z1, B.doort); setRaw(75, F + 3, z1 + 1, B.torch); setRaw(77, F + 3, z1 + 1, B.torch);
  [74, 75, 77, 78].forEach(x => setRaw(x, F + 1, 42, B.dtable));   // 체크인 데스크
  setRaw(80, F + 1, 45, B.dtable); setRaw(81, F + 1, 45, B.dtable); setRaw(80, F + 1, 46, B.chair); setRaw(81, F + 1, 46, B.chair);   // 주스 바
  setRaw(73, F + 1, 46, B.plant); setRaw(79, F + 1, 39, B.plant); setRaw(76, F + 1, 45, B.rug);
  for (let z = z0 + 1; z < z1; z++) for (let y = F2 + 1; y < R; y++) if (z > 41) setRaw(76, y, z, B.wool);   // 2층 객실 칸막이
  [[73, 46, 72, 44], [79, 46, 80, 44]].forEach(([bx, bz, lx, lz]) => { setRaw(bx, F2 + 1, bz, B.bed); setRaw(lx, F2 + 1, lz, B.lamp); setRaw(bx, F2 + 1, bz - 3, B.rug); });
  setRaw(74, F2 + 1, 46, B.toybox); setRaw(80, F2 + 1, 41, B.tv);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((x === x0 || x === x1 || z === z0 || z === z1) && !(x === x1 && z === 44)) setRaw(x, R + 1, z, B.fence);   // 옥상 난간
  [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2]].forEach(([x, z]) => setRaw(x, R + 1, z, B.parasol));
  // 🌊 옥상 → 바다 워터슬라이드
  setRaw(x1 + 1, R, 44, B.wood);
  let y = R + 1; for (let x = x1 + 1; x <= 99; x++) { const gt = Math.max(hSea(x, 44), BASE); y = Math.max(x === x1 + 1 ? R + 1 : y - 1, gt + 1); setRaw(x, y, 44, B.wslide); if (x % 2 === 0) for (let yy = gt + 1; yy < y; yy++) setRaw(x, yy, 44, B.fence); }
  // 🏊 수영장 · 선베드 · 파라솔
  for (let x = x0; x <= x1; x++) for (let z = 50; z <= 55; z++) { const rim = x === x0 || x === x1 || z === 50 || z === 55; if (rim) setRaw(x, F, z, B.cobble); else { setRaw(x, F, z, B.water); setRaw(x, F - 1, z, B.water); setRaw(x, F - 2, z, B.sand); } }
  for (let x = x0; x <= x1; x += 3) { setRaw(x, F + 1, 57, B.sunbed); setRaw(x + 1, F + 1, 57, B.parasol); }
}
const sunnySpeak = t => g.speak(t, false, 'sunny_');
let seaSunny = null;
function resortInit() {
  seaSunny = makeVillager({ robe: 0xFF9F43, hat: 0xFFD21F, ko: '🏨', name: 'Ms. Sunny' }); seaSunny.position.set(76.5, RS.F + 1, 40.5); scene.add(seaSunny); seaSunny.traverse(o => { if (o.isMesh) o.userData.sea = 'sunny'; });
  [['🏨 Sunny Resort', 76.5, RS.R + 3.5, 43.5], ['🛎 Check-in', 76.5, RS.F + 3.2, 42.5], ['🧃 Juice Bar', 80.5, RS.F + 3, 45.5], ['🛏 Room 101', 73.5, RS.F2 + 3, 45.5], ['🛏 Room 102', 79.5, RS.F2 + 3, 45.5], ['🌊 Water Slide', RS.x1 + 1.5, RS.R + 3, 44.5], ['🏊 Pool', 76.5, RS.F + 2.5, 52.5]].forEach(([t, x, y, z]) => { const l = makeLabel(t); l.position.set(x, y, z); scene.add(l); });
}
function sunnyTalk() {
  const S_ = seaS(), done = S_.ck === today();
  const L = done ? 'Welcome back, Jio! Enjoy your stay!' : 'Welcome to Sunny Resort! Do you have a reservation?'; sunnySpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🏨 Ms. Sunny</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${done ? '' : '<button class="bk y" id="suCk" style="min-width:260px">🔑 체크인 하기</button>'}<button class="bk" id="suJuice" style="min-width:260px">🧃 주스 바</button><button class="bk" id="suTour" style="min-width:260px">🗺 리조트 구경 안내</button></div>
    <div class="nav"><button class="bk" id="suX">◀ 나중에</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = $('#suX').onclick = () => g.closeModal();
  $('#suJuice').onclick = () => snackMenu(false, SEA_MENU);
  $('#suTour').onclick = () => { const T = 'Your room is upstairs. The pool is outside. The water slide is on the roof!'; sunnySpeak(T); say('🛏 객실은 2층(사다리) · 🏊 수영장은 밖 · 🌊 워터슬라이드는 옥상!'); };
  if ($('#suCk')) $('#suCk').onclick = () => { g.openModal(`<div class="h2">🔑 체크인</div><div id="ckBox"></div>`);
    g.sayBox($('#ckBox'), { en: 'Yes, I do. My name is Jio.', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 이전', skip: sunnyTalk, pass: () => { S_.ck = today(); g.save(); const K = 'Here is your room key. Room one-oh-one! Enjoy your stay!'; sunnySpeak(K);
      g.openModal(`<div class="h2">🏨 Ms. Sunny</div>${dlgLine(K)}<div class="row">${dlgBtn()}</div><p style="font:400 20px Jua">🔑 101호 열쇠를 받았어요! 2층으로 올라가 봐요</p><div class="nav"><span></span><button class="bk g" id="ckOk">좋아! ▶</button></div>`); dlgBind();
      $('#ckOk').onclick = () => { g.closeModal(); S.guide = { name: '🛏 Room 101', x: 73, z: 45 }; hud(); resortQuestStart(); }; } }); };
}
// 📋 나만의 리조트 짓기 (리조트 짓는 곳): 🏠 건물 · 🛏 객실 · 🏊 수영장 · 🌊 워터슬라이드 · ⛱ 파라솔
const RQ = [['b', '🏠', '건물', 'Wow, a big building!'], ['room', '🛏', '객실', 'Wow, a cozy room!'], ['pool', '🏊', '수영장', 'Wow, a swimming pool!'], ['slide', '🌊', '워터슬라이드', 'Wow, a water slide!'], ['para', '⛱', '파라솔', 'Wow, a beach umbrella!']];
const RQ_BOX = [83, 99, 46, 70];
function resortQuestStart() {
  const S_ = seaS(); if (S_.rq) return; S_.rq = {}; g.save();
  setTimeout(() => { const L = "Let's build our own resort!"; miaSpeak(L);
    g.openModal(`<div class="h2">🌺 Mia</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><p style="font:400 19px Jua">🏝 리조트 짓는 곳(동쪽 해변)에 지오의 리조트를 지어 봐요!</p><p style="font:400 22px Jua">${RQ.map(r => `${r[1]} ${r[2]}`).join(' · ')}</p><p class="note">순서는 마음대로! 하나 완성할 때마다 미아가 와서 봐요</p><div class="nav"><span></span><button class="bk g" id="rqOk">좋아! ▶</button></div>`); dlgBind();
    $('#rqOk').onclick = () => { g.closeModal(); S.guide = { name: '🏝 리조트 짓는 곳', x: 90, z: 58 }; hud(); }; }, 2500);
}
function resortQuestScan() {
  const S_ = seaS(); if (!S_.rq || S_.rq.all || ghostOn()) return;
  const [ax0, ax1, az0, az1] = RQ_BOX, V = VS(); let solidN = 0, water = 0, slide = 0, bed = 0, para = 0;
  Object.entries(V).forEach(([k, v]) => { const [x, , z] = k.split(',').map(Number); if (x < ax0 || x > ax1 || z < az0 || z > az1) return; if (v === B.water) water++; else if (v === B.wslide) slide++; else if (v === B.bed || v === B.bunkbed) bed++; else if (v === B.parasol || v === B.sunbed) para++; else if (solid(v)) solidN++; });
  const have = { b: solidN >= 30, room: bed >= 1, pool: water >= 4, slide: slide >= 3, para: para >= 1 };
  let nw = null; RQ.forEach(r => { if (have[r[0]] && !S_.rq[r[0]]) { S_.rq[r[0]] = 1; nw = r; } });
  if (!nw) return;
  g.give('emerald', 1); paintHot(); miaSpeak(nw[3]); say(`🌺 Mia: "${nw[3]}" ${nw[1]} ${nw[2]} 완성! 💎+1`); hud();
  if (RQ.every(r => S_.rq[r[0]])) { S_.rq.all = 1; setTimeout(() => { const L = 'Your resort is amazing! You are a great builder!'; miaSpeak(L); giftReveal('🏝 지오 리조트 완성!', [{ t: L }, { t: '에메랄드 5', img: g.img('emerald') }, { t: '곧 친구들이 손님으로 놀러 올 거예요 🚢' }], () => {}); g.give('emerald', 5); paintHot(); }, 2500); }
  g.save();
}
const rqLine = () => { const S_ = seaS(); return S_.rq && !S_.rq.all ? ` · 🏝 내 리조트 ${RQ.map(r => (S_.rq[r[0]] ? '✅' : r[1])).join('')}` : ''; };
// ═════════ 🌊 바다 섬 2차: 🏴‍☠️ 난파선 보물찾기 · 🐢 바다거북 알 지키기 → 거북 타기 · 🚢 친구들이 지오 리조트에 손님으로 ═════════
const WRECK = [102, 70];   // 산호초 바닷속 난파선
const TH_CLUES = [   // 쪽지 병 위치 · 영어 단서
  { x: 85, z: 38, en: 'Go to the lighthouse. Look next to the door!' },
  { x: 23, z: 61, en: 'Find the palm tree on the west side of the island!' },
  { x: 60, z: 93, en: 'Look near Mia on the south beach!' },
  { x: WRECK[0], z: WRECK[1], en: 'The treasure is in the old ship under the sea!' }];
function genWreck() {   // 바닷속 옛 배 (부서진 선체 · 돛대 · 보물상자)
  const [wx, wz] = WRECK, fl = BASE - 6;
  for (let x = wx - 4; x <= wx + 4; x++) for (let z = wz - 2; z <= wz + 2; z++) { const edge = Math.abs(z - wz) === 2 || Math.abs(x - wx) === 4; setRaw(x, fl + 1, z, B.wood); if (edge && (x + z) % 3) setRaw(x, fl + 2, z, B.log); }
  for (let y = fl + 2; y <= fl + 4; y++) setRaw(wx - 1, y, wz, B.log); setRaw(wx - 1, fl + 5, wz + 1, B.log);
  setRaw(wx + 1, fl + 2, wz, B.chest);
}
let thBottle = null, egNest = null, egBabies = [], turtleBig = null, TRIDE = null, seaGuests = [];
function seaTwoInit() {
  thRefresh(); nestInit(); guestsInit();
  if (S.sea && S.sea.egg && S.sea.egg.h) turtleInit();
}
// 🏴‍☠️ 보물찾기
function thRefresh() {
  if (thBottle) { scene.remove(thBottle); thBottle = null; }
  const st = seaS().th || 0; if (st < 1 || st > 3) return;
  const c = TH_CLUES[st - 1], y = Math.max(hSea(c.x, c.z), BASE) + 1.3;
  thBottle = spriteOf(g.img('glass'), .5); thBottle.position.set(c.x + .5, y, c.z + .5); thBottle.userData.sea = 'bottle'; scene.add(thBottle);
}
function thStart() {
  const S_ = seaS(); if (S_.th >= 4) { samSpeak('Great job, treasure hunter!'); return say('🏴‍☠️ 보물은 벌써 찾았어요! 멋진 보물 사냥꾼!'); }
  if (!S_.th) { S_.th = 1; g.save(); thRefresh(); }
  const T = S_.th <= 1 ? "Here is my old treasure map. Follow the clues! The first clue is a bottle by the lighthouse." : 'Keep going! Find the next bottle!'; samSpeak(T);
  g.openModal(`<div class="h2">🗺 보물 지도</div>${dlgLine(T)}<div class="row">${dlgBtn()}</div><p style="font:400 19px Jua">🍾 쪽지 병을 찾아 누르면 다음 단서가 나와요 (지금: ${S_.th}번째 단서)</p><div class="nav"><span></span><button class="bk g" id="thOk">찾으러 가자! ▶</button></div>`); dlgBind();
  $('#thOk').onclick = () => { g.closeModal(); const c = TH_CLUES[S_.th - 1]; S.guide = { name: '🍾 보물 단서', x: c.x, z: c.z }; hud(); };
}
function thBottleTap() {
  const S_ = seaS(), st = S_.th, next = TH_CLUES[st];
  sfx('ding'); const L = next.en; g.speak(L);
  g.openModal(`<div class="h2">🍾 쪽지 ${st} / 3</div>${dlgLine(L)}<div class="row"><button class="bk" id="thH">🔊 다시 듣기</button>${dlgBtn()}</div><div class="nav"><span></span><button class="bk g" id="thN">좋아! ▶</button></div>`); dlgBind();
  $('#thH').onclick = () => g.speak(L);
  $('#thN').onclick = () => { g.closeModal(); S_.th = st + 1; g.save(); thRefresh(); S.guide = { name: st === 3 ? '🏴‍☠️ 바닷속 난파선' : '🍾 보물 단서', x: next.x, z: next.z }; hud(); if (st === 3) dogSay('바닷속이야! 동쪽 산호초로 잠수해 보자 🫧'); };
}
function thChestTap() {
  const S_ = seaS(); if ((S_.th || 0) < 4) return say('🔒 오래된 보물상자… 선장님의 보물 지도가 있어야 열 수 있대요');
  if (S_.th >= 5) return say('텅 빈 보물상자예요. 보물은 지오가 가져갔어요! 🏴‍☠️');
  g.openModal(`<div class="h2">🏴‍☠️ 보물상자!</div><div id="tcBox"></div>`);
  g.sayBox($('#tcBox'), { en: 'I found the treasure!', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 닫기', skip: () => g.closeModal(), pass: () => { S_.th = 5; S.guide = null; g.give('gold', 5); g.give('diamond', 3); g.give('emerald', 10); g.save(); paintHot(); hud(); sfx('ding');
    for (let i = 0; i < 20; i++) puff(new THREE.Vector3(WRECK[0] + 1.5, BASE - 3, WRECK[1] + .5), 'spark');
    giftReveal('🏴‍☠️ 보물을 찾았어요!', [{ t: 'I found the treasure!' }, { t: '금 5 · 다이아몬드 3', img: g.img('diamond') }, { t: '에메랄드 10', img: g.img('emerald') }], () => samSpeak('Great job, treasure hunter!')); } });
}
// 🐢 바다거북 알: 3일 동안 따뜻하게 지켜 주면 → 아기 거북이 바다로 → 다음 날 큰 거북 Tutu를 탈 수 있어요
const EGGNEST = [66, 95];
function nestInit() {
  const S_ = seaS(); if (!S_.mia) return; const E_ = S_.egg = S_.egg || { n: 0, d: '' };
  if (E_.h) return;
  if (E_.n >= 3) { setTimeout(hatch, 1500); return; }
  const gq = new THREE.Group(); const mound = box(1.2, .25, 1.2, lam(0xF2D9A0)); mound.position.y = .12; gq.add(mound);
  for (let i = 0; i < 5; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), lam(0xFFFBEA)); e.position.set(Math.cos(i * 1.3) * .3, .3, Math.sin(i * 1.3) * .3); gq.add(e); }
  const l = makeLabel(`🥚 거북 알 ${E_.n}/3`); l.position.y = 1.4; gq.add(l); gq.userData.lab = l;
  gq.position.set(EGGNEST[0] + .5, BASE + 1, EGGNEST[1] + .5); gq.traverse(o => o.userData.sea = 'nest'); scene.add(gq); egNest = gq;
}
function nestTap() {
  const S_ = seaS(), E_ = S_.egg;
  if (E_.d === today()) return say(`🥚 오늘은 벌써 지켜 줬어요. 내일 또 와요! (${E_.n}/3)`);
  g.openModal(`<div class="h2">🐢 바다거북 알</div>${dlgLine('Look! Sea turtle eggs! Let\'s keep them warm.')}<div class="row">${dlgBtn()}</div><p class="note">모래를 살살 덮어 주고 말해 줘요</p><div id="ngBox"></div>`); dlgBind(); miaSpeak("Look! Sea turtle eggs! Let's keep them warm.");
  g.sayBox($('#ngBox'), { en: 'Sleep well, little turtles!', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { g.closeModal(); E_.n++; E_.d = today(); g.save(); for (let i = 0; i < 8; i++) puff(new THREE.Vector3(EGGNEST[0] + .5, BASE + 1.4, EGGNEST[1] + .5), 'smoke');
    if (egNest) { egNest.remove(egNest.userData.lab); const l = makeLabel(`🥚 거북 알 ${E_.n}/3`); l.position.y = 1.4; egNest.add(l); egNest.userData.lab = l; }
    if (E_.n >= 3) setTimeout(hatch, 1200); else say(`🥚 따뜻하게 덮어 줬어요! (${E_.n}/3) 내일 또 와요`); } });
}
function hatch() {   // 🐣 아기 거북들이 바다로!
  const E_ = seaS().egg; E_.h = today(); g.save(); if (egNest) { scene.remove(egNest); egNest = null; }
  g.speak('Look! The baby turtles are hatching!'); dogSay('우와! 아기 거북이야! 🐢🐢🐢');
  for (let i = 0; i < 5; i++) { const m = new THREE.Group(), sh = box(.28, .12, .32, lam(0x3F7A4A)), hd = box(.1, .08, .1, lam(0x6AAA6A)); sh.position.y = .08; hd.position.set(0, .08, .2); m.add(sh, hd); m.position.set(EGGNEST[0] + .5 + (i - 2) * .3, BASE + 1, EGGNEST[1] + .5); scene.add(m); egBabies.push({ m, t: 0, sp: .8 + i * .1 }); }
  setTimeout(() => { g.speak('Go, go, little turtles!'); giftReveal('🐣 아기 거북이 태어났어요!', [{ t: 'Go, go, little turtles!' }, { t: '아기 거북들이 바다로 갔어요' }, { t: '내일 큰 거북이 고맙다고 찾아올지도… 🐢' }], () => {}); }, 3500);
}
function turtleInit() {
  const E_ = seaS().egg; if (!E_ || !E_.h || E_.h === today()) return;
  const m = new THREE.Group(), sh = box(1.6, .5, 1.9, lam(0x5A7A3A)), bel = box(1.4, .2, 1.7, lam(0xC9B26A)), hd = box(.45, .35, .5, lam(0x7AAA6A)); sh.position.y = .45; bel.position.y = .15; hd.position.set(0, .35, 1.15); m.add(sh, bel, hd);
  [[-.8, .6], [.8, .6], [-.7, -.7], [.7, -.7]].forEach(([x, z]) => { const f = box(.5, .1, .3, lam(0x7AAA6A)); f.position.set(x, .2, z); m.add(f); });
  const l = makeLabel('🐢 Tutu'); l.position.y = 1.6; m.add(l);
  m.position.set(66.5, BASE + .5, 96.5); m.traverse(o => o.userData.sea = 'turtle'); scene.add(m); turtleBig = m;
  if (!E_.met) { E_.met = 1; g.save(); setTimeout(() => dogSay('저기 봐! 큰 바다거북이 찾아왔어! 🐢 아기 거북들의 엄마인가 봐'), 2500); }
}
function turtleTap() {
  if (TRIDE) return;
  g.openModal(`<div class="h2">🐢 Tutu</div><div id="ttBox"></div>`);
  g.sayBox($('#ttBox'), { en: 'Can I ride on your back?', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { g.closeModal(); g.speak('Thank you for saving my babies! Hold on tight!');
    TRIDE = { t: 0, len: 32, cx: 82, cz: 100 }; sitting = true; say('🐢 출발! (점프나 조이스틱으로 내려요)'); } });
}
function tickTurtle(dt) {
  if (egBabies.length) egBabies.forEach(b => { b.t += dt; b.m.position.z += dt * b.sp; b.m.rotation.y = Math.sin(b.t * 6) * .2; if (b.m.position.z > 104) { scene.remove(b.m); b.dead = 1; } }); egBabies = egBabies.filter(b => !b.dead);
  if (!turtleBig) return;
  if (!TRIDE) { turtleBig.position.y = BASE + .5 + Math.sin(performance.now() / 700) * .08; return; }
  const R_ = TRIDE; R_.t += dt; const k = R_.t / R_.len, a = k * Math.PI * 2, r = 16;   // 섬 남쪽 바다를 한 바퀴
  const x = 66.5 + Math.sin(a) * r, z = 96.5 + (1 - Math.cos(a)) * 3.5 - 0;
  turtleBig.position.set(x, BASE + .5 + Math.sin(R_.t * 3) * .1, z); turtleBig.rotation.y = Math.atan2(Math.cos(a) * r, Math.sin(a) * 3.5) ;
  P_.pos.set(x, turtleBig.position.y + .75, z); P_.vel.set(0, 0, 0); girl.rotation.y = turtleBig.rotation.y;
  if (Math.random() < dt * 3) puff(new THREE.Vector3(x, BASE + .9, z), 'water');
  if (!R_.w && R_.t > 6) { R_.w = 1; g.speak('Wheee! This is so fun!'); }
  if (R_.t >= R_.len || jHeld || !sitting) { TRIDE = null; sitting = false; turtleBig.position.set(66.5, BASE + .5, 96.5); P_.pos.set(66.5, BASE + 1.1, 92.4); g.speak('Thank you, Tutu!'); say('🐢 Thank you, Tutu! 또 태워 줘!'); }
}
// 🚢 친구들이 손님으로: 지오 리조트가 완성되면 다음에 섬에 올 때 제니·레오·소피가 놀러 와 있어요
function guestsInit() {
  const S_ = seaS(); if (!S_.rq || !S_.rq.all) return;
  const L = [['jen', () => { const m = makeJenny(), l = makeLabel('친구 제니 Jenny'); l.position.set(0, 2.15, 0); m.add(l); return m; }, 'Jenny', S.jen && S.jen.met], ['leo', () => makeLeo(), 'Leo', S.leo && S.leo.met], ['sop', () => makeSophie(), 'Sophie', S.sop && S.sop.met]];
  L.forEach(([id, mk, name, ok], i) => { if (!ok) return; const m = mk(); const p = new THREE.Vector3(88.5 + i * 2.5, BASE + 1.01, 60.5 + (i % 2) * 2); m.position.copy(p); m.traverse(o => o.userData.sea = 'guest:' + id); scene.add(m);
    seaGuests.push({ id, name, m, a: { m, b: { pos: p.clone(), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false } }, tt: 1 + i, tgt: null }); });
  if (seaGuests.length && !S_.gArr) { S_.gArr = today(); g.save(); setTimeout(() => giftReveal('🚢 손님이 왔어요!', [{ t: 'Your friends came to your resort!' }, { t: seaGuests.map(q => q.name).join(' · ') + '가(이) 배 타고 지오 리조트에 놀러 왔어요' }], () => {}), 2500); }
}
const GUEST_L = ['Wow! Your resort is so cool, Jio!', 'Can I go on the water slide?', 'I love the swimming pool!', 'Thank you for having us!', 'This is the best vacation ever!'];
function guestTap(id) { const q = seaGuests.find(q => q.id === id); if (!q) return; const L = GUEST_L[Math.floor(Math.random() * GUEST_L.length)]; g.speak(L, false, id === 'jen' ? 'jen_' : id + '_'); const lb = makeLabel(L + ' 🏝'); lb.position.set(0, 3, 0); q.m.add(lb); setTimeout(() => q.m.remove(lb), 3500); hearts(q.a, 5); }
function tickGuests(dt) {
  seaGuests.forEach(q => { const a = q.a; if ((q.tt -= dt) <= 0 || !q.tgt) { q.tt = 3 + Math.random() * 4; for (let t = 0; t < 8; t++) { const x = Math.floor(RQ_BOX[0] + 2 + Math.random() * (RQ_BOX[1] - RQ_BOX[0] - 4)), z = Math.floor(RQ_BOX[2] + 2 + Math.random() * (RQ_BOX[3] - RQ_BOX[2] - 4)), y = navFloorY(x, z, BASE + 1); if (y !== null && !isWater(get(x, y - 1, z))) { q.tgt = [x + .5, z + .5]; break; } } if (!q.tgt) q.tgt = [q.a.b.pos.x, q.a.b.pos.z]; }
    navTo(a, q.tgt[0], q.tgt[1], 2, dt); });
}
// ── 섬 사람들 ──
const samSpeak = t => g.speak(t, false, 'sam_'), miaSpeak = t => g.speak(t, false, 'mia_');
let seaSam = null, seaMia = null, seaCoco = null, seaFish = [], seaCrabs = [], seaShells = [], seaBob = null;
const seaS = () => S.sea || (S.sea = { met: 0, mia: 0, rod: 0, fish: 0, shD: '', sh: [] });
const SHELL_SPOTS = [];
function seaInit() {
  seaSam = makeVillager({ robe: 0x2A4A8A, hat: 0xFFFFFF, ko: '⚓ 선장', name: 'Captain Sam' }); seaSam.position.set(37.5, BASE + 2, 92.5); seaSam.rotation.y = Math.PI; scene.add(seaSam); seaSam.traverse(o => { if (o.isMesh) o.userData.sea = 'sam'; });
  const beard = box(.4, .2, .06, lam(0xF2F2F2)); beard.position.set(0, 1.38, .26); seaSam.add(beard);
  seaMia = makeKid({ skin: 0xC98A5A, hair: 0x1E1410, hairC: '#1E1410', long: 1, shirt: 0xFFD21F, low: 0x3FD0C8, dress: 1, shoe: 0xFF8FC0, label: '섬 친구 미아 Mia' }); seaMia.position.set(58.5, BASE + 1, 91.5); scene.add(seaMia); seaMia.traverse(o => { if (o.isMesh) o.userData.sea = 'mia'; });
  seaCoco = makeVillager({ robe: 0xFFFFFF, hat: 0xFF8FB8, ko: '🍦', name: 'Ms. Lulu' }); seaCoco.position.set(45.5, hSea(45, 78) + 1, 77.5); scene.add(seaCoco); seaCoco.traverse(o => { if (o.isMesh) o.userData.sea = 'coco'; });
  [['🐟 Fish Market', 33.5, 80], ['🍦 Ice Cream', 45.5, 80], ['⚓ Harbor', 37.5, 96], ['🗼 Lighthouse', SEA_LH[0] + .5, 30], ['🏝 Resort Site · 리조트 짓는 곳', 90.5, 58], ['🪸 Coral Reef', 104, 60]].forEach(([t, x, z]) => { const l = makeLabel(t); l.position.set(x, (hSea(Math.floor(x), Math.floor(z)) || BASE) + 4.5, z + .5); scene.add(l); });
  // 🐠 산호초 물고기들
  const FISH = [['clownfish', 0xFF8A1F, .35], ['blue tang', 0x2F7BE8, .35], ['jellyfish', 0xF0B8FF, .4], ['octopus', 0xE5533D, .5], ['sea turtle', 0x3FA36A, .8], ['seahorse', 0xFFD21F, .3]];
  for (let i = 0; i < 18; i++) { const [n, c, sz] = FISH[i % FISH.length], m = new THREE.Group(), b_ = box(sz, sz * .6, sz * .3, lam(c)); m.add(b_); const tail = box(sz * .3, sz * .5, sz * .1, lam(c)); tail.position.x = -sz * .6; m.add(tail); if (n === 'sea turtle') { const sh = box(sz * .9, sz * .3, sz * .8, lam(0x6A4A2A)); sh.position.y = sz * .25; m.add(sh); }
    m.userData.fish = n; m.traverse(o => o.userData.fish = n); scene.add(m); seaFish.push({ m, n, cx: 100 + (i * 7) % 10, cz: 40 + (i * 13) % 42, r: 2 + (i % 4), sp: .3 + (i % 3) * .15, a: i, y: BASE - 3.5 + (i % 3) }); }
  // 🦀 게
  for (let i = 0; i < 4; i++) { const m = new THREE.Group(), c = lam(0xE5333D); const bd = box(.4, .18, .3, c); bd.position.y = .1; m.add(bd); [-.25, .25].forEach(x => { const cl = box(.12, .1, .12, c); cl.position.set(x, .15, .2); m.add(cl); }); m.traverse(o => o.userData.crab = 1); scene.add(m); seaCrabs.push({ m, x: [24, 60, 82, 48][i] + .5, z: [86, 94, 78, 20][i] + .5, t: Math.random() * 6 }); }
  // 🐚 조개껍데기 (하루마다 새로)
  const S_ = seaS(); if (S_.shD !== today()) { S_.shD = today(); S_.sh = []; }
  for (let x = 2; x < SX - 2; x += 3) for (let z = 2; z < SZ - 2; z += 3) { const e = seaE(x, z); if (e > .86 && e < .97 && !seaStation(x, z) && ((x * 7 + z * 3) % 5 === 0)) SHELL_SPOTS.push([x, z]); }
  SHELL_SPOTS.slice(0, 24).forEach(([x, z], i) => { if (S_.sh.includes(i)) return; const s_ = spriteOf(g.img('shell'), .42); s_.position.set(x + .5, BASE + 1.2, z + .5); s_.userData.shell = i; scene.add(s_); seaShells.push(s_); });
  resortInit(); seaTwoInit();
  if (!S_.met) setTimeout(() => dogSay('바다 냄새다! 부두에 있는 선장님께 인사하러 가자 ⚓'), 2500);
}
function hitSea() {
  const objs = []; if (thBottle) objs.push(thBottle); [seaSam, seaMia, seaCoco, seaSunny, egNest, turtleBig, SV.a && SV.a.m, ...SV.grp.map(m => m.a.m), ...seaGuests.map(q => q.m)].forEach(m => m && m.traverse(o => { if (o.isMesh) objs.push(o); })); seaFish.forEach(f => f.m.traverse(o => { if (o.isMesh) objs.push(o); })); seaCrabs.forEach(c => c.m.traverse(o => { if (o.isMesh) objs.push(o); })); seaShells.forEach(s_ => objs.push(s_));
  const hs = ray.intersectObjects(objs, false); if (!hs.length) return null; const o = hs[0].object;
  if (hs[0].distance > 9) { if (!o.userData.sea || hs[0].distance > 24) return null; pickWater = pickPlace = false; const b = pick(); return b && b.t < hs[0].distance ? null : 'far'; }   // 멀리 있는 사람을 누르면 가까이 오라고 알려줘요
  return o.userData.sea ? o.userData.sea : o.userData.fish ? 'fish:' + o.userData.fish : o.userData.crab ? 'crab' : o.userData.shell != null ? 'shell:' + o.userData.shell : null;
}
// ⛵ 친구가 배 타고 섬에 놀러 와요 (하루 한 명, 돌아가며) · 부두에 내려서 지오에게 걸어와 먼저 인사해요
const SV_INFO = { jen: { name: 'Jenny', pre: 'jen_', mk: () => { const m = makeJenny(), l = makeLabel('친구 제니 Jenny'); l.position.set(0, 2.15, 0); m.add(l); return m; } }, leo: { name: 'Leo', pre: 'leo_', mk: () => makeLeo() }, sop: { name: 'Sophie', pre: 'sop_', mk: () => makeSophie() } };
const SV_DOCK = [37.5, 108.5], SV_BOAT = [33.6, 108.5];
const SV = { a: null, id: '', boat: null, mode: '', T: 0, bub: null, sayT: 0, wait: 45, did: {} };
Object.assign(DLG, {
  'Hi, Jio! I came by boat! Can I play on your island?': [['Hi, Jio!', '안녕, 지오!'], ['I came', '나 왔어'], ['by boat!', '배 타고!'], ['Can I play', '놀아도 돼?'], ['on your island?', '네 섬에서?']],
  'What do you want to do?': [['What', '뭐'], ['do you want to do?', '하고 싶어?']],
  "Wow! Thank you, Jio! It's so yummy!": [['Wow!', '와!'], ['Thank you, Jio!', '고마워, 지오!'], ["It's so yummy!", '정말 맛있어!']],
  'Wow! Your resort is so cool!': [['Wow!', '와!'], ['Your resort', '네 리조트'], ['is so cool!', '정말 멋지다!']],
  'So cute! Hi, Tutu!': [['So cute!', '너무 귀여워!'], ['Hi, Tutu!', '안녕, 투투!']],
  'Bye, Jio! See you!': [['Bye, Jio!', '안녕, 지오!'], ['See you!', '또 만나!']] });
const svSpeak = t => SV.id && g.speak(t, false, SV_INFO[SV.id].pre);
function svSay(t, sec) { t = ghostFix(t, ' 👀'); if (!SV.a) return; if (SV.bub) SV.a.m.remove(SV.bub); SV.bub = makeLabel(t); SV.bub.position.set(0, 3, 0); SV.a.m.add(SV.bub); SV.sayT = sec || 4; }
function svWho() {   // 오늘 올 친구: 이사 온 친구들 중 날마다 돌아가며
  const G_ = seaGuests.map(q => q.id), L = ['jen', ...['leo', 'sop'].filter(id => g.TEST || (nbS(id) && nbS(id).d))].filter(id => !G_.includes(id)), n = Math.floor(Date.parse(today() + 'T00:00') / 864e5);
  return L.length ? L[n % L.length] : '';
}
function svBoatMesh() {
  const b = new THREE.Group(), a = (w, h, d, c, x, y, z) => { const m = box(w, h, d, lam(c)); m.position.set(x, y, z); b.add(m); };
  a(1.6, .5, 3.2, 0xC98A4A, 0, .25, 0); a(1.2, .12, 2.8, 0xFFF3E0, 0, .52, 0); a(.08, 2.4, .08, 0x8A5A2B, 0, 1.7, .2);
  const sail = box(.05, 1.6, 1.3, new THREE.MeshLambertMaterial({ color: 0xFFFFFF })); sail.position.set(.06, 1.9, -.45); b.add(sail);
  const fl = box(.04, .25, .4, new THREE.MeshBasicMaterial({ color: 0xFF4D6D })); fl.position.set(0, 3, .4); b.add(fl);
  b.position.set(SV_BOAT[0] - 24, BASE - .35, SV_BOAT[1] + 6); scene.add(b); return b;
}
// 👫 주말엔 친구들이 다 같이 와요 (이사 온 친구가 2명 이상일 때) · 리조트에 묵는 친구는 그 자리에서 합류 · 그날은 숲엔 아무도 안 와요
const SV_KO = { jen: '제니', leo: '레오', sop: '소피' };
const svAvail = () => ['jen', ...['leo', 'sop'].filter(id => g.TEST || (nbS(id) && nbS(id).d))];
const svGroupDay = () => { const w = new Date(today() + 'T12:00').getDay(); return (w === 0 || w === 6) && svAvail().length >= 2; };
SV.grp = [];   // 함께 온 친구들 (대표 SV.a 말고) { id, a, bub, sayT, q(리조트 손님이면) }
Object.assign(DLG, {
  'Hi, Jio! We came by boat! Can we play on your island?': [['Hi, Jio!', '안녕, 지오!'], ['We came', '우리 왔어'], ['by boat!', '배 타고!'], ['Can we play', '우리 놀아도 돼?'], ['on your island?', '네 섬에서?']],
  'Got it!': [['Got it!', '잡았다!']], 'Jio, catch!': [['Jio,', '지오,'], ['catch!', '받아!']], 'That was fun!': [['That was', '그거'], ['fun!', '재밌었어!']], 'Yummy!': [['Yummy!', '맛있다!']] });
function grpSay(m, t, sec) { if (!SV.grp.includes(m)) return; t = ghostFix(t, ' 👀'); if (m.bub) m.a.m.remove(m.bub); m.bub = makeLabel(t); m.bub.position.set(0, 3, 0); m.a.m.add(m.bub); m.sayT = sec || 3.5; }
const grpSpeak = (m, t) => SV.grp.includes(m) && g.speak(t, false, SV_INFO[m.id].pre);
function svMkActor(id, pos) { const m = SV_INFO[id].mk(); scene.add(m); m.traverse(o => o.userData.sea = 'sv'); const a = { v: { id: 'sv', name: SV_INFO[id].name }, m, b: { pos: pos.clone(), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false }, tgt: null, tt: 0, homeOK: true }; m.position.copy(a.b.pos); return a; }
function svArrive() {
  if (SV.a || REGION !== 'sea') return; const S_ = seaS(), grp = svGroupDay(), G_ = seaGuests.map(q => q.id);
  const boatIds = grp ? svAvail().filter(id => !G_.includes(id)) : [svWho()];
  const gIn = grp ? seaGuests.filter(q => svAvail().includes(q.id)) : [];
  if ((!boatIds.length || !boatIds[0]) && gIn.length < 2) { S_.vis = { d: today(), id: '' }; g.save(); return; }
  const lead = boatIds[0] || gIn[0].id; S_.vis = { d: today(), id: lead, grp: grp ? svAvail() : null }; g.save();
  SV.id = lead; SV.boatIds = boatIds; SV.grp = []; SV.leadQ = null; SV.T = 0; SV.did = {}; SV.ballOn = 0;
  if (boatIds.length && boatIds[0]) { SV.boat = svBoatMesh(); SV.mode = 'boat'; }
  else {   // 모두 리조트 손님이면 배 없이 리조트에서 바로 와요
    const q = gIn[0]; seaGuests.splice(seaGuests.indexOf(q), 1); q.m.traverse(o => o.userData.sea = 'sv'); SV.leadQ = q;
    SV.a = Object.assign(q.a, { v: { id: 'sv', name: q.name }, tgt: null, tt: 0, homeOK: true, nav: null }); SV.mode = 'coming';
  }
  if (grp) { seaGuests.slice().forEach(q => { if (!svAvail().includes(q.id)) return; seaGuests.splice(seaGuests.indexOf(q), 1); q.m.traverse(o => o.userData.sea = 'sv'); SV.grp.push({ id: q.id, a: Object.assign(q.a, { v: { id: 'sv', name: q.name }, tgt: null, tt: 0, homeOK: true, nav: null }), q, bub: null, sayT: 0 }); }); }
  const names = svAvail().filter(id => grp || id === SV.id).map(id => SV_KO[id]);
  dogSay(grp ? `⛵ 큰 배가 와! ${names.join('·')}가 다 같이 놀러 왔나 봐! 부두로 가 보자!` : `⛵ 배가 와! ${SV_KO[SV.id]}가 놀러 왔나 봐! 부두로 가 보자!`); sfx('pop');
}
function svLeave(line) {
  if (!SV.a || SV.mode === 'going') return; SV.mode = 'going'; SV.a.nav = null; SV.grp.forEach(m => m.a.nav = null);
  if (line) { svSay(line + ' 👋'); svSpeak(line); SV.grp.forEach((m, i) => setTimeout(() => grpSay(m, 'Bye, Jio! 👋', 3), 700 + i * 500)); }
}
function svBackGuest(q) { if (!q) return; q.m.traverse(o => o.userData.sea = 'guest:' + q.id); delete q.a.homeOK; delete q.a.v; q.a.nav = null; q.tgt = null; if (!seaGuests.includes(q)) seaGuests.push(q); }
function svGone() { if (SV.a) { const i = villagers.indexOf(SV.a); if (i >= 0) villagers.splice(i, 1); if (SV.bub) SV.a.m.remove(SV.bub); if (SV.leadQ) svBackGuest(SV.leadQ); else scene.remove(SV.a.m); } SV.a = null; SV.leadQ = null; SV.mode = 'sail'; SV.T = 0; SV.ballOn = 0;
  SV.grp.forEach(m => { if (m.bub) m.a.m.remove(m.bub); if (m.q) svBackGuest(m.q); else scene.remove(m.a.m); }); SV.grp = []; }   // 리조트 손님은 리조트로 돌아가요
const svBusy = () => !!(SCG || MIA_G || TRIDE || seaBob || g.paused || document.querySelector('#modal.on'));   // 다른 놀이 중엔 기다려요
function tickSeaVisit(dt) {
  const S_ = seaS();
  if (!SV.mode) {   // 오늘 아직이면: 섬에 온 지 45초 뒤 (낮 · 다른 창 없을 때)
    if ((S_.vis && S_.vis.d === today()) || isNight() || !(S_.mia || S_.met) || svBusy()) return;
    if (!svWho() && !svGroupDay()) { S_.vis = { d: today(), id: '' }; return; }
    if ((SV.wait -= dt) <= 0) svArrive(); return;
  }
  if (SV.mode === 'boat') {   // ⛵ 바다에서 부두로
    SV.T += dt; const k = Math.min(1, SV.T / 7), e = 1 - Math.pow(1 - k, 2); SV.boat.position.set(SV_BOAT[0] - 24 * (1 - e), BASE - .35 + Math.sin(SV.T * 2) * .08, SV_BOAT[1] + 6 * (1 - e));
    if (k >= 1) {
      const m = SV_INFO[SV.id].mk(); scene.add(m); m.traverse(o => o.userData.sea = 'sv');
      const y = groundY(Math.floor(SV_DOCK[0]), Math.floor(SV_DOCK[1])) + .01;
      SV.a = { v: { id: 'sv', name: SV_INFO[SV.id].name }, m, b: { pos: new THREE.Vector3(SV_DOCK[0], y, SV_DOCK[1]), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false }, tgt: null, tt: 0, homeOK: true };
      m.position.copy(SV.a.b.pos); SV.mode = 'coming'; SV.T = 0; svSay('👋', 3);
      (SV.boatIds || []).slice(1).forEach((id, i) => { const a2 = svMkActor(id, new THREE.Vector3(SV_DOCK[0] + (i ? -1 : 1) * .9, y, SV_DOCK[1] + .6)); SV.grp.push({ id, a: a2, q: null, bub: null, sayT: 0 }); grpSay(SV.grp[SV.grp.length - 1], '👋', 3); });
    }
    return;
  }
  if (SV.mode === 'sail') {   // ⛵ 친구를 태우고 떠나요
    SV.T += dt; const k = Math.min(1, SV.T / 7); if (SV.boat) SV.boat.position.set(SV_BOAT[0] - 24 * k * k, BASE - .35, SV_BOAT[1] + 6 * k * k);
    if (k >= 1) { if (SV.boat) scene.remove(SV.boat); SV.boat = null; SV.mode = 'done'; } return;
  }
  if (SV.mode === 'done' || !SV.a) return;
  const a = SV.a, p = a.b.pos, dp = Math.hypot(P_.pos.x - p.x, P_.pos.z - p.z);
  if (SV.sayT > 0 && (SV.sayT -= dt) <= 0 && SV.bub) { a.m.remove(SV.bub); SV.bub = null; }
  if (SV.boat) SV.boat.position.y = BASE - .35 + Math.sin(performance.now() / 500) * .08;
  const walk = (tx, tz, sp) => { const r = navTo(a, tx, tz, sp, dt); a.m.position.copy(p); return r; };
  SV.grp.forEach((m, i) => {   // 👫 함께 온 친구들: 지오 둘레 자리로 따라와요
    const ma = m.a, mp = ma.b.pos; if (m.sayT > 0 && (m.sayT -= dt) <= 0 && m.bub) { ma.m.remove(m.bub); m.bub = null; }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), off = [[-1.6, -.8], [0, -2.2], [-1.6, -2.2]][i % 3], tx = SV.mode === 'going' ? SV_DOCK[0] + (i ? -1 : 1) : P_.pos.x - fz * off[0] - fx * (-off[1]), tz = SV.mode === 'going' ? SV_DOCK[1] : P_.pos.z + fx * off[0] - fz * (-off[1]);
    if (ghostOn() && SV.mode !== 'going') { ma.b.vel.x = ma.b.vel.z = 0; moveBody(ma.b, dt); ma.m.position.copy(mp); ma.m.rotation.y += dt * 1.4; return; }
    if (Math.hypot(P_.pos.x - mp.x, P_.pos.z - mp.z) > 28 && navHidden(mp) && SV.mode !== 'going') { const v = navSpawnNear(12); if (v) { mp.copy(v); ma.nav = null; } }
    if (Math.hypot(tx - mp.x, tz - mp.z) > 1.2 && (SV.mode === 'going' || !inWater())) { navTo(ma, tx, tz, 3.6, dt); ma.m.position.copy(mp); }
    else { ma.b.vel.x = ma.b.vel.z = 0; moveBody(ma.b, dt); ma.m.position.copy(mp); if (SV.mode !== 'going') ma.m.rotation.y = Math.atan2(P_.pos.x - mp.x, P_.pos.z - mp.z); }
  });
  if (SV.mode === 'coming') {   // 지오에게 걸어와서 → 먼저 인사
    SV.T += dt; if (SV.T > 50 && dp > 20 && navHidden(p)) { const v = navSpawnNear(12); if (v) { p.copy(v); a.nav = null; } }
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y += dt * 1.5; }
    else if (walk(P_.pos.x, P_.pos.z, 3.4) < 2.6 || dp < 2.6) { a.b.vel.set(0, 0, 0); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z);
      if (isNight()) return svLeave('I have to go home now. Bye, Jio!');
      if (!svBusy() && !ghostOn()) { SV.mode = 'follow'; SV.T = 0; svGreet(); } }
    return;
  }
  if (SV.mode === 'follow') {   // 같이 다녀요 · 8분 뒤나 밤이면 집으로
    if (!svBusy()) { SV.T += dt; if (isNight() || SV.T > 480) return svLeave('I have to go home now. Bye, Jio!'); }
    if (dp > 28 && !ghostOn() && navHidden(p)) { const v = navSpawnNear(12); if (v) { p.copy(v); a.nav = null; } }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tx = P_.pos.x - fz * 1.6 - fx * .8, tz = P_.pos.z + fx * 1.6 - fz * .8;
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.4; }
    else if (Math.hypot(tx - p.x, tz - p.z) > 1.2 && !inWater()) walk(tx, tz, 3.6); else { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); }
    if (SPF > 3.8 && !SV.spl && dp < 30 && !ghostOn()) { SV.spl = 1; setTimeout(() => { SV.spl = 0; }, 8000); const L = 'Wow! That was a big splash!'; svSay(L + ' 🌊', 3); svSpeak(L); }
    return;
  }
  if (SV.mode === 'going') {   // 부두로 걸어가 배에 타요 (같이 온 친구들도 부두에 오면)
    const atDock = (dp > 24 && navHidden(p)) || walk(SV_DOCK[0], SV_DOCK[1], 3.4) < .9, allIn = SV.grp.every(m => m.q || Math.hypot(m.a.b.pos.x - SV_DOCK[0], m.a.b.pos.z - SV_DOCK[1]) < 2.5 || navHidden(m.a.b.pos)); if (atDock && (allIn || (SV.goT = (SV.goT || 0) + dt) > 20)) { SV.goT = 0; svGone(); }
  }
}
function svGreet() {
  const L = SV.grp.length ? 'Hi, Jio! We came by boat! Can we play on your island?' : 'Hi, Jio! I came by boat! Can I play on your island?', nm = [SV.id, ...SV.grp.map(m => m.id)].map(id => SV_INFO[id].name).join(' · '); svSay(L + ' ⛵'); svSpeak(L);
  g.openModal(`<div class="h2">⛵ ${nm}</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="svBox"></div>`); dlgBind();
  g.sayBox($('#svBox'), { en: 'Sure! Welcome to my island!', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { g.closeModal(); if (!SV.a) return; hearts(SV.a, 4); SV.grp.forEach(m => hearts(m.a, 3)); say(SV.grp.length ? '⛵ 친구들이랑 다 같이 섬에서 놀아요! (아무 친구나 누르면 놀이를 골라요)' : `⛵ ${nm}랑 섬에서 같이 놀아요! (친구를 누르면 할 것을 골라요)`); } });
}
function svTalk() {
  if (!SV.a) return g.closeModal(); const nm = [SV.id, ...SV.grp.map(m => m.id)].map(id => SV_INFO[id].name).join(' · '), S_ = seaS(), L = 'What do you want to do?', GN = SV.grp.length + 1;
  if (SV.mode === 'coming') { SV.mode = 'follow'; SV.T = 0; return svGreet(); }
  if (SV.mode !== 'follow') return g.closeModal();
  svSpeak(L); const it = [...(GN > 1 ? [['ball', '🏐 비치볼 패스 (다 같이)', !SV.did.ball && !SV.ballOn]] : []), ['ice', GN > 1 ? `🍦 아이스크림 파티 (💎${GN})` : '🍦 아이스크림 사 주기 (💎1)', !SV.did.ice], ['resort', '🏨 리조트 구경시켜 주기', S_.rq && S_.rq.all && !SV.did.resort], ['tutu', '🐢 투투 보여 주기', !!turtleBig && !SV.did.tutu], ['bye', '👋 잘 가! 인사하기', 1]].filter(q => q[2]);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">⛵ ${nm}</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div style="display:flex;flex-direction:column;gap:8px;align-items:center">${it.map(([k, t]) => `<button class="bk y" data-sv="${k}" style="min-width:280px">${t}</button>`).join('')}</div><div class="nav"><button class="bk" id="svX">◀ 이전</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#svX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-sv]').forEach(b => b.onclick = () => svDo(b.dataset.sv));
}
function svBall(round) {   // 🏐 비치볼 패스: 지오가 "Leo, catch!" → 친구가 "Got it!" → 친구 "Jio, catch!" → 다시 지오 · 3번
  const mem = [{ id: SV.id, a: SV.a, lead: 1 }, ...SV.grp], pick = mem[(round + Math.floor(Math.random() * mem.length)) % mem.length], nm2 = SV_INFO[pick.id].name;
  const ball = () => { const s_ = spriteOf(g.img('snowball'), .4); s_.material.color.set(0xFF6B6B); const A = P_.pos.clone().add(new THREE.Vector3(0, 1.6, 0)), Bp = pick.a.b.pos.clone().add(new THREE.Vector3(0, 1.6, 0)); scene.add(s_); let t = 0; const st = () => { t += .03; s_.position.lerpVectors(A, Bp, Math.min(1, t)); s_.position.y += Math.sin(Math.min(1, t) * Math.PI) * 1.5; if (t < 1) requestAnimationFrame(st); else scene.remove(s_); }; st(); };
  g.openModal(`<div class="h2">🏐 비치볼 패스 (${round + 1}/3)</div><p class="note">공을 받을 친구 이름을 불러요!</p><div id="svBox"></div>`);
  g.sayBox($('#svBox'), { en: `${nm2}, catch!`, ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 그만하기', skip: () => { SV.ballOn = 0; svTalk(); }, pass: () => {
    g.closeModal(); ball(); const live = () => SV.a && SV.mode === 'follow' && SV.ballOn; const say_ = (m, t) => m.lead ? (svSay(t, 3), svSpeak(t)) : (grpSay(m, t, 3), grpSpeak(m, t));
    setTimeout(() => live() && say_(pick, 'Got it!'), 900);
    setTimeout(() => live() && say_(pick, 'Jio, catch!'), 2400);
    setTimeout(() => { if (!live()) { SV.ballOn = 0; return; } if (round < 2) svBall(round + 1); else { SV.did.ball = 1; SV.ballOn = 0; const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); mem.forEach((m, i) => setTimeout(() => { say_(m, 'That was fun!'); hearts(m.a, 2); }, i * 600)); say('🏐 신나는 비치볼 패스 끝!'); } }, 4200);
  } });
}
function svDo(k) {
  const nm = [SV.id, ...SV.grp.map(m => m.id)].map(id => SV_INFO[id].name).join(' · '), GN = SV.grp.length + 1;
  if (k === 'ball') { if (SV.ballOn) return g.closeModal(); SV.ballOn = 1; return svBall(0); }
  const R = { ice: [GN > 1 ? 'Ice cream for everyone!' : 'This ice cream is for you!', "Wow! Thank you, Jio! It's so yummy!"], resort: ['Welcome to my resort!', 'Wow! Your resort is so cool!'], tutu: ['This is my turtle, Tutu!', 'So cute! Hi, Tutu!'], bye: ['Bye! Come again!', 'Bye, Jio! See you!'] }[k];
  if (k === 'ice' && (S.inv.emerald || 0) < GN) { g.closeModal(); return say(`💎 에메랄드가 ${GN}개 있어야 해요`); }
  g.openModal(`<div class="h2">⛵ ${nm}</div><div id="svBox"></div>`);
  g.sayBox($('#svBox'), { en: R[0], ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 이전', skip: svTalk, pass: () => {
    if (!SV.a || SV.mode !== 'follow') return g.closeModal();
    if (k === 'ice') { S.inv.emerald -= GN; g.save(); paintHot(); hud(); [SV.a, ...SV.grp.map(m => m.a)].forEach(a_ => { const s_ = spriteOf(g.img('icecream'), .45); s_.position.set(0, 1.25, .35); a_.m.add(s_); setTimeout(() => a_.m.remove(s_), 6000); }); }
    if (k === 'bye') { g.closeModal(); svLeave(R[1]); return; }
    SV.did[k] = 1; svSay(R[1], 4); svSpeak(R[1]); hearts(SV.a, 3); SV.grp.forEach((m, i) => setTimeout(() => { const t2 = k === 'ice' ? 'Yummy!' : R[1]; grpSay(m, t2, 3); grpSpeak(m, t2); hearts(m.a, 2); }, 2600 + i * 2200));
    g.openModal(`<div class="h2">⛵ ${nm}</div>${dlgLine(R[1])}<div class="row">${dlgBtn()}</div><div class="nav"><button class="bk" id="svB">◀ 이전</button><button class="bk g" id="svN">다음 ▶</button></div>`); dlgBind();
    $('#svB').onclick = svTalk; $('#svN').onclick = () => g.closeModal();
  } });
}
function seaTap(k) {
  if (k === 'far') return say('조금 더 가까이 가자!');
  if (ghostOn() && ['sv', 'sam', 'mia', 'coco', 'sunny', 'nest', 'turtle'].includes(k)) return ghostWho(t => say(t), k === 'sv' ? (SV_INFO[SV.id] || {}).pre : k === 'nest' ? 'mia_' : k === 'turtle' ? '' : k + '_');
  if (ghostOn() && k.startsWith('guest:')) { const gid = k.slice(6); return ghostWho(t => say(t), gid === 'jen' ? 'jen_' : gid + '_'); }
  if (k === 'sv') return svTalk();
  if (k === 'sam') return samTalk();
  if (k === 'mia') return miaTalk();
  if (k === 'sunny') return sunnyTalk();
  if (k === 'bottle') return thBottleTap();
  if (k === 'nest') return nestTap();
  if (k === 'turtle') return turtleTap();
  if (k.startsWith('guest:')) return guestTap(k.slice(6));
  if (k === 'coco') { g.speak('Welcome to my ice cream shop!', false, 'coco_'); return snackMenu(false, SEA_MENU); }
  if (k === 'crab') { g.speak('Look, a crab!'); seaCrabs.forEach(c => { if (c.m.position.distanceTo(P_.pos) < 6) c.run = 1.2; }); return say('🦀 게가 옆으로 후다닥!'); }
  if (k.startsWith('fish:')) { const n = k.slice(5), en = `It's ${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}!`; g.speak(en); const d = g.day(); d.seaSaw = d.seaSaw || []; if (!d.seaSaw.includes(n)) { d.seaSaw.push(n); g.save(); } return say(`🐠 ${en} (오늘 본 바다 친구 ${d.seaSaw.length}/6)`); }
  if (k.startsWith('shell:')) { const i = +k.slice(6), s_ = seaShells.find(o => o.userData.shell === i); if (s_) { scene.remove(s_); seaShells.splice(seaShells.indexOf(s_), 1); } seaS().sh.push(i); g.give('shell', 1); g.save(); paintHot(); g.speak('I found a shell!'); if (MIA_G) MIA_G.n++; return say(`🐚 조개껍데기를 주웠어요! (${S.inv.shell || 0}개)`); }
}
const SEA_MENU = [['icecream', 'ice cream', 1, 'an ice cream'], ['melon_juice', 'juice', 1, 'some juice'], ['cupcake', 'cupcake', 1, 'a cupcake']];
function samTalk() {
  const S_ = seaS();
  if (!S_.met) {
    const L = "Ahoy, Jio! Welcome to Sea Island! I'm Captain Sam."; samSpeak(L);
    g.openModal(`<div class="h2">⚓ Captain Sam</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="smBox"></div>`); dlgBind();
    return g.sayBox($('#smBox'), { en: 'Nice to meet you, Captain Sam!', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { S_.met = 1; S_.rod = 1; g.give('rod', 1); g.save(); paintHot(); const L2 = "Here is a fishing rod for you. Let's go fishing!"; samSpeak(L2);
      g.openModal(`<div class="h2">⚓ Captain Sam</div>${dlgLine(L2)}<div class="row">${dlgBtn()}</div><p style="font:400 20px Jua">🎣 낚싯대를 받았어요! 낚싯대를 들고 물을 누르면 낚시해요</p><div class="nav"><span></span><button class="bk g" id="smOk">좋아! ▶</button></div>`); dlgBind(); $('#smOk').onclick = () => g.closeModal(); } });
  }
  const L = 'Ahoy, Jio! What can I do for you?'; samSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">⚓ Captain Sam</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="smSell" style="min-width:260px">🐟 물고기 팔기 (🐟2 → 💎1)</button><button class="bk" id="smTip" style="min-width:260px">🎣 낚시 잘하는 법</button>${S.inv.rod > 0 ? '' : '<button class="bk" id="smRod" style="min-width:260px">🎣 낚싯대 다시 받기</button>'}<button class="bk" id="smMap" style="min-width:260px">🏴‍☠️ 보물 이야기</button></div>
    <div class="nav"><button class="bk" id="smX">◀ 나중에</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = $('#smX').onclick = () => g.closeModal();
  $('#smTip').onclick = () => { const T = 'Stand on the dock. Throw your line into the water. When the float goes down, pull!'; samSpeak(T); say('🎣 부두에서 낚싯대를 들고 물을 눌러요. 찌가 쑥 내려가면 Pull!'); };
  $('#smMap').onclick = () => { g.closeModal(); thStart(); };
  if ($('#smRod')) $('#smRod').onclick = () => { g.give('rod', 1); paintHot(); samSpeak('Here you go! Be careful!'); g.closeModal(); };
  $('#smSell').onclick = () => { const f = S.inv.fish || 0; if (f < 2) { samSpeak('You need two fish. Go fishing!'); return say('🐟 물고기가 2마리 있어야 해요'); }
    g.openModal(`<div class="h2">🐟 물고기 팔기</div><div id="sfBox"></div>`); g.sayBox($('#sfBox'), { en: 'Can you buy my fish, please?', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 이전', skip: samTalk, pass: () => { S.inv.fish -= 2; g.give('emerald', 1); g.save(); paintHot(); hud(); sfx('ding'); samSpeak('Thank you, Jio! Here is one emerald.'); g.closeModal(); say('💎 에메랄드 1개를 받았어요!'); } }); };
}
// 🎣 낚시: 낚싯대를 들고 물을 누르면 찌가 떠요 → 쑥 들어가면 Pull!
const CATCH = [['fish', 'I caught a fish!', 5], ['fish', 'I caught a big fish!', 3], ['fish', 'I caught a clownfish!', 1], ['shell', 'I caught a shell!', 1], [null, 'I caught an old boot!', 1]];
function fishCast(h) {
  if (seaBob) return; const p = new THREE.Vector3(h.x + .5, BASE + 1.02, h.z + .5);
  if (p.distanceTo(P_.pos) > 7) return say('🎣 물에 더 가까이 가요');
  const m = new THREE.Group(), r_ = box(.18, .12, .18, lam(0xFF3030)), w_ = box(.18, .08, .18, lam(0xFFFFFF)); r_.position.y = .08; m.add(r_, w_); m.position.copy(p); scene.add(m);
  seaBob = { m, t: 0, bite: 2 + Math.random() * 4, p }; swing(); g.speak('Throw!'); say('🎣 찌가 둥둥… 기다려요');
}
function tickFishing(dt) {
  if (!seaBob) return; const B_ = seaBob; B_.t += dt;
  if (B_.p.distanceTo(P_.pos) > 9 || holding() !== 'rod') { scene.remove(B_.m); seaBob = null; return; }
  if (B_.t < B_.bite) { B_.m.position.y = B_.p.y + Math.sin(B_.t * 3) * .04; return; }
  if (!B_.on && (g.paused || document.querySelector('#modal.on'))) { B_.bite = B_.t + 1; return; }
  if (!B_.on) { B_.on = 1; sfx('pop'); g.speak('Pull!'); puff(B_.p.clone(), 'water');
    g.openModal(`<div class="h2">🎣 찌가 쑥!</div><div class="row"><button class="bk y" id="fpPull" style="font-size:30px;min-width:220px">💪 Pull!</button></div>`);
    $('#fpPull').onclick = () => { const late = B_.t - B_.bite > 2.2; scene.remove(B_.m); seaBob = null; if (late) { g.closeModal(); g.speak('Oh no! It got away!'); return say('앗, 놓쳤다! 다시 해 봐요 🎣'); } fishCatch(); }; }
  B_.m.position.y = B_.p.y - .15 + Math.sin(B_.t * 14) * .05;
  if (B_.t - B_.bite > 4) { scene.remove(B_.m); seaBob = null; g.closeModal(); say('물고기가 도망갔어요… 다시 해 봐요 🎣'); }
}
function fishCatch() {
  const tot = CATCH.reduce((a, c) => a + c[2], 0); let r = Math.random() * tot, c = CATCH[0]; for (const q of CATCH) { if ((r -= q[2]) <= 0) { c = q; break; } }
  g.openModal(`<div class="h2">🎣 ${c[0] ? '잡았다!' : '어라?'}</div>${c[0] ? `<img src="${g.img(c[0])}" style="width:64px;image-rendering:pixelated">` : '<div style="font-size:54px">🥾</div>'}<div id="fcBox"></div>`);
  g.sayBox($('#fcBox'), { en: c[1], ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 닫기', skip: () => g.closeModal(), pass: () => { g.closeModal(); if (c[0]) { g.give(c[0], 1); seaS().fish++; g.save(); paintHot(); sfx('ding'); say(`🎣 ${g.ITEMS[c[0]]}! (가방에 넣었어요)`); } else say('🥾 낡은 장화… 하하! 다시 던져 봐요'); } });
}
// 🧒 Mia: 섬 친구 · 조개 줍기 놀이
let MIA_G = null;
// 🏰 미아 모래성 대회: 지오 자리(SC_J)에 3분 동안 쌓기 · 미아는 옆자리(SC_M)에 점점 쌓아요 · 높이·크기·장식 셋을 비교해요
const SC_J = [60, 64, 87, 91], SC_M = [66, 70, 87, 91], SC_T = 180;
const SC_LV = [{ b: 14, h: 3, d: 1 }, { b: 22, h: 4, d: 2 }, { b: 30, h: 5, d: 3 }, { b: 40, h: 6, d: 4 }];
Object.assign(DLG, {
  "Let's have a sandcastle contest! Build a big castle in your spot!": [["Let's have", '하자'], ['a sandcastle contest!', '모래성 대회를!'], ['Build a big castle', '큰 성을 지어'], ['in your spot!', '네 자리에!']],
  'Your castle is taller than mine!': [['Your castle', '네 성이'], ['is taller', '더 높아'], ['than mine!', '내 것보다!']], 'My castle is taller!': [['My castle', '내 성이'], ['is taller!', '더 높아!']],
  'Your castle is bigger than mine!': [['Your castle', '네 성이'], ['is bigger', '더 커'], ['than mine!', '내 것보다!']], 'My castle is bigger!': [['My castle', '내 성이'], ['is bigger!', '더 커!']],
  'Your castle is prettier than mine!': [['Your castle', '네 성이'], ['is prettier', '더 예뻐'], ['than mine!', '내 것보다!']], 'My castle is prettier!': [['My castle', '내 성이'], ['is prettier!', '더 예뻐!']],
  'They are the same!': [['They are', '둘이'], ['the same!', '똑같아!']] });
let SCG = null, scDeco = null, scMia = null;
const scS = () => seaS().sc || (seaS().sc = { w: 0, d: '' });
function scMiaPlan(L) {   // 미아의 성: 가운데 기둥 → 바닥 → 2층 → 모서리 탑 순서로 L.b 개
  const cx = SC_M[0] + 2, cz = SC_M[2] + 2, P = [], has = new Set(), add = (x, y, z) => { const k = x + ',' + y + ',' + z; if (!has.has(k) && P.length < L.b) { has.add(k); P.push([x, y, z]); } };
  for (let y = 1; y <= L.h; y++) add(cx, y, cz);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) add(cx + dx, 1, cz + dz);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) add(cx + dx, 2, cz + dz);
  for (let y = 1; y < L.h; y++) [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => add(cx + a, y, cz + b));
  for (let a = -2; a <= 2; a++) [[a, -2], [a, 2], [-2, a], [2, a]].forEach(([x, z]) => add(cx + x, 1, cz + z));
  P.sort((p, q) => p[1] - q[1]); return P;
}
function scMarkers() {   // 두 자리의 모서리 깃대 + 이름표
  if (scDeco) return; scDeco = new THREE.Group(); scene.add(scDeco);
  [[SC_J, 0xFF8FC0, '🏰 Jio'], [SC_M, 0xFFD21F, '🏰 Mia']].forEach(([R, col, nm]) => {
    [[R[0] - .5, R[2] - .5], [R[1] + .5, R[2] - .5], [R[0] - .5, R[3] + .5], [R[1] + .5, R[3] + .5]].forEach(([x, z]) => { const p = box(.08, 1.2, .08, lam(0x8A5A2B)); const gy = groundY(Math.floor(x + .5), Math.floor(z + .5)); p.position.set(x, gy + .6, z); const f = box(.35, .22, .03, new THREE.MeshBasicMaterial({ color: col })); f.position.set(x + .2, gy + 1.05, z); scDeco.add(p, f); });
    const lb = makeLabel(nm); lb.position.set((R[0] + R[1]) / 2 + .5, BASE + 2.6, R[2] - .6); scDeco.add(lb); });
}
function scJio() {   // 지오 자리 블록 세기
  let n = 0, h = 0, d = 0;
  for (let x = SC_J[0]; x <= SC_J[1]; x++) for (let z = SC_J[2]; z <= SC_J[3]; z++) for (let y = BASE + 1; y <= BASE + 20 && y < SY; y++) { const v = get(x, y, z); if (!v || isWater(v)) continue; n++; h = Math.max(h, y - BASE); if (v !== B.sand) d++; }
  return { n, h, d };
}
function scClear() {   // 새 대회: 지오 자리의 블록은 가방으로 돌려줘요
  for (let x = SC_J[0]; x <= SC_J[1]; x++) for (let z = SC_J[2]; z <= SC_J[3]; z++) for (let y = BASE + 1; y <= BASE + 20 && y < SY; y++) { const v = get(x, y, z); if (!v || isWater(v)) continue;
    if (v === B.chest) { const key = x + ',' + y + ',' + z, bx = (S.chests || {})[key]; if (bx) { Object.entries(bx).forEach(([k, n]) => g.give(k, n)); delete S.chests[key]; } }
    if (FURNID.has(v)) { const k = fkey(x, y, z); if (S.tfood && S.tfood[k]) { g.give(S.tfood[k]); delete S.tfood[k]; } ['rot', 'flower', 'paint', 'lampOff', 'rugc', 'fcol', 'tvOn', 'curtOpen', 'stoveOn'].forEach(m => { if (S[m]) delete S[m][k]; }); }
    const top = v === B.doort || v === B.doorot, nm = top ? '' : DOORS.has(v) ? 'door' : (v === B.gate || v === B.gateo) ? 'gate' : (v === B.grass || v === B.farmland) ? 'dirt' : BN[v]; if (nm && g.ITEMS[nm]) g.give(nm, 1);
    if (MODELED.has(v)) fenceDirty = true; setRaw(x, y, z, B.air); VS()[x + ',' + y + ',' + z] = 0; dirty(x, z); relightAt(x, z); }
  g.save();
}
function scMiaMesh(L, k) {   // 미아 성을 k개까지 보여줘요
  if (scMia) { scene.remove(scMia); scMia.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } scMia = new THREE.Group(); scene.add(scMia);
  const P = scMiaPlan(L), mat = lam(0xE8D08A), top = P.reduce((a, p) => Math.max(a, p[1]), 0);
  P.slice(0, k).forEach(([x, y, z]) => { const c = box(1, 1, 1, mat); c.position.set(x + .5, BASE + y + .5, z + .5); scMia.add(c); });
  if (k >= P.length) { const cx = SC_M[0] + 2.5, cz = SC_M[2] + 2.5, pole = box(.06, 1, .06, lam(0x8A5A2B)); pole.position.set(cx, BASE + top + 1.5, cz); const fl = box(.5, .3, .04, new THREE.MeshBasicMaterial({ color: 0xFF4D6D })); fl.position.set(cx + .28, BASE + top + 1.8, cz); scMia.add(pole, fl);
    for (let i = 1; i < L.d; i++) { const sh = box(.3, .15, .3, new THREE.MeshBasicMaterial({ color: [0xFFB3C7, 0xFFFFFF, 0xFFD9A0][i % 3] })); sh.position.set(SC_M[0] + .5 + i, BASE + 1.08, SC_M[3] + 1.3); scMia.add(sh); } }
}
function scStart() {
  const L0 = "Let's have a sandcastle contest! Build a big castle in your spot!"; miaSpeak(L0); scMarkers();
  g.openModal(`<div class="h2">🏰 모래성 대회</div>${dlgLine(L0)}<div class="row">${dlgBtn()}</div><p class="note">⏱ 3분 · 분홍 깃발 안 "Jio" 자리에 쌓아요<br>📏 높이 · 🧱 블록 수 · 🌸 장식(모래 말고 다른 블록) 셋을 겨뤄요<br>지난번에 쌓은 블록은 가방으로 돌아가요</p><div id="scBox"></div>`); dlgBind();
  g.sayBox($('#scBox'), { en: "Okay! Let's build!", ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 이전', skip: miaTalk, pass: () => {
    g.closeModal(); scClear(); const S_ = scS(), L = SC_LV[Math.min(SC_LV.length - 1, S_.w)];
    if (S_.sandD !== today() && (S.inv.sand || 0) < 40) { g.give('sand', 40 - (S.inv.sand || 0)); S_.sandD = today(); } g.save(); selectItem('sand', true);
    SCG = { t: SC_T, L, k: 0, P: scMiaPlan(L) }; scMiaMesh(L, 0); P_.pos.set(SC_J[0] + 2.5, groundY(SC_J[0] + 2, SC_J[2] - 2) + .01, SC_J[2] - 1.5); yaw = Math.PI; miaSpeak('Ready, go!');
    const hb = document.createElement('div'); hb.id = 'scHud'; hb.style.cssText = 'position:fixed;top:150px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(255,248,231,.95);border:3px solid #111;border-radius:10px;padding:4px 12px;font:400 19px Jua;display:flex;gap:10px;align-items:center';
    hb.innerHTML = '<span id="scT"></span><button class="bk g" id="scDone" style="font-size:17px;padding:2px 10px">🏁 다 지었어!</button>'; document.body.appendChild(hb);
    $('#scDone').onclick = () => { g.speak("I'm done!"); scEnd(); };
    say('🏰 가방의 모래로 분홍 깃발 안에 성을 쌓아요! 유리·양털·횃불로 꾸미면 장식 점수!');
  } });
}
function tickSandcastle(dt) {
  if (!scDeco && seaS().mia) scMarkers();
  if (!SCG || g.paused || document.querySelector('#modal.on')) return; SCG.t -= dt; const want = Math.min(SCG.P.length, Math.floor((1 - SCG.t / SC_T) * SCG.P.length * 1.15));
  if (want > SCG.k) { SCG.k = want; scMiaMesh(SCG.L, want); }
  const j = scJio(), el = $('#scT'); if (el) el.textContent = `⏱ ${Math.max(0, Math.ceil(SCG.t))}초 · 📏${j.h} 🧱${j.n} 🌸${j.d}`;
  if (SCG.t <= 0) scEnd();
}
function scEnd() {
  if (!SCG) return; const L = SCG.L; SCG = null; $('#scHud') && $('#scHud').remove(); scMiaMesh(L, 999);
  const j = scJio(), cats = [['📏 높이', j.h, L.h, 'taller'], ['🧱 크기', j.n, L.b, 'bigger'], ['🌸 장식', j.d, L.d, 'prettier']];
  const res = cats.map(([ko, a, b, w]) => ({ ko, a, b, w, line: a > b ? `Your castle is ${w} than mine!` : a < b ? `My castle is ${w}!` : 'They are the same!' }));
  const win = res.filter(r => r.a > r.b).length, lose = res.filter(r => r.a < r.b).length, S_ = scS();
  let i = 0; const step = () => {
    if (i >= res.length) return scResult(win, lose);
    const r = res[i]; miaSpeak(r.line);
    g.openModal(`<div class="h2">🏰 심사 ${i + 1} / 3 · ${r.ko}</div><div style="font:400 24px Jua;margin:6px 0">🧒 Jio ${r.a} ${r.a > r.b ? '🏆' : ''} · ${r.b} ${r.b > r.a ? '🏆' : ''} 🌺 Mia</div>${dlgLine(r.line)}<div class="row">${dlgBtn()}</div>
      <div class="nav"><button class="bk" id="scP" ${i ? '' : 'disabled'}>◀ 이전</button><button class="bk g" id="scN">다음 ▶</button></div>`); dlgBind();
    $('#scP').onclick = () => { i--; step(); }; $('#scN').onclick = () => { i++; step(); };
  }; step();
}
function scResult(win, lose) {
  const S_ = scS(), won = win > lose, me = won ? 'I won! Thank you, Mia!' : win === lose ? "It's a tie! Good game, Mia!" : 'Good game, Mia! Next time I will win!';
  const ml = won ? 'Wow, you are a great builder!' : win === lose ? 'We are both great builders!' : 'Great try, Jio! Let\'s play again tomorrow!';
  g.openModal(`<div class="h2">🏰 ${won ? '지오 승리! 🏆' : win === lose ? '비겼어요! 🤝' : '미아 승리!'} (${win} : ${lose})</div><div id="scR"></div>`);
  g.sayBox($('#scR'), { en: me, ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 심사 다시 보기', skip: () => { SCG = null; scEndReplay(); }, pass: () => {
    g.closeModal(); miaSpeak(ml); const first = S_.d !== today();
    if (won && first) { S_.w = Math.min(SC_LV.length, S_.w + 1); g.give('emerald', 2); g.give('shell', 1); paintHot(); giftReveal('🏆 모래성 대회 우승!', [{ t: '💎 에메랄드 2개 · 🐚 조개 1개' }, { t: S_.w < SC_LV.length ? '다음엔 미아가 더 큰 성을 지어요!' : '미아의 성이 가장 커졌어요!' }]); }
    else say(won ? '🏆 이겼어요! (보상은 하루 한 번)' : '🏰 내일 다시 겨뤄 봐요!');
    if (won && first) S_.d = today(); g.save(); hearts({ b: { pos: seaMia.position.clone(), h: .9 } }, 4);
  } });
}
function scEndReplay() { const L = SC_LV[Math.min(SC_LV.length - 1, scS().w)]; SCG = { t: 0, L, k: 0, P: scMiaPlan(L) }; scEnd(); }
function miaTalk() {
  const S_ = seaS();
  if (!S_.mia) { const L = "Hi! I'm Mia. I live on this island. Do you want to play?"; miaSpeak(L);
    g.openModal(`<div class="h2">🌺 Mia</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div><div id="miBox"></div>`); dlgBind();
    return g.sayBox($('#miBox'), { en: 'Nice to meet you, Mia!', ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { S_.mia = 1; g.save(); miaSpeak("Yay! Let's find shells on the beach!"); g.closeModal(); setTimeout(miaTalk, 1800); } }); }
  const L = 'Hi, Jio! What do you want to do?'; miaSpeak(L);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🌺 Mia</div>${dlgLine(L)}<div class="row">${dlgBtn()}</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><button class="bk y" id="miShell" style="min-width:260px">🐚 조개 줍기 시합</button><button class="bk y" id="miCastle" style="min-width:260px">🏰 모래성 대회${scS().d === today() ? ' ✔' : ''}</button><button class="bk" id="miSea" style="min-width:260px">🐠 바다 친구 이야기</button></div>
    <div class="nav"><button class="bk" id="miX">◀ 나중에</button><span></span></div>`); dlgBind();
  document.querySelector('#box [data-c]').onclick = $('#miX').onclick = () => g.closeModal();
  $('#miCastle').onclick = () => { if (SCG) return g.toast('🏰 대회 중이에요!'); scStart(); };
  $('#miSea').onclick = () => { const T = 'Look under the water! There are clownfish, octopus and sea turtles!'; miaSpeak(T); say('🐠 동쪽 산호초 바닷속에 물고기들이 살아요! 물에 들어가서 눌러 봐요'); };
  $('#miShell').onclick = () => { g.openModal(`<div class="h2">🐚 조개 줍기</div><div id="msBox"></div>`); g.sayBox($('#msBox'), { en: "Let's find shells!", ko: '', pron: '', id: 'sea' }, { free: true, nextLabel: '◀ 이전', skip: miaTalk, pass: () => { g.closeModal();
    MIA_G = { t: 60, n: 0 }; miaSpeak('Ready, go! You have one minute!'); say('🐚 1분 동안 해변의 조개를 주워요!'); seaShells.forEach(s_ => s_.scale.setScalar(.6)); } }); };
}
function tickSea(dt) {
  const T = performance.now() / 1000;
  seaFish.forEach(f => { f.a += dt * f.sp; f.m.position.set(f.cx + Math.cos(f.a) * f.r, f.y + Math.sin(T + f.a) * .2, f.cz + Math.sin(f.a) * f.r); f.m.rotation.y = -f.a + (f.n === 'jellyfish' ? 0 : Math.PI / 2 * 0); });
  seaCrabs.forEach(c => { c.t += dt * (c.run ? 4 : 1); if (c.run && (c.run -= dt) <= 0) c.run = 0; c.m.position.set(c.x + Math.sin(c.t * .7) * 2, BASE + 1, c.z); });
  if (seaMia && !ghostOn()) seaMia.rotation.y = Math.atan2(P_.pos.x - seaMia.position.x, P_.pos.z - seaMia.position.z);
  if (seaSam && !ghostOn()) seaSam.rotation.y = Math.atan2(P_.pos.x - seaSam.position.x, P_.pos.z - seaSam.position.z);
  if (seaShells.length && Math.random() < dt * 2) { const s_ = seaShells[Math.floor(Math.random() * seaShells.length)]; if (s_.position.distanceTo(P_.pos) < 16) puff(s_.position.clone(), 'spark'); }
  if (MIA_G) { MIA_G.t -= dt; if (MIA_G.t <= 0) { const n = MIA_G.n; MIA_G = null; seaShells.forEach(s_ => s_.scale.setScalar(.42 / .6 * .6)); const L = n >= 5 ? `Wow! You found ${NUMEN[Math.min(9, n - 1)] || n} shells! You win!` : n > 0 ? `You found ${NUMEN[n - 1]} ${n === 1 ? 'shell' : 'shells'}! Good job!` : "Oh, no shells? Let's try again!"; miaSpeak(L); say(`🐚 ${n}개 주웠어요!`); if (n >= 5 && !g.day().miaWin) { g.day().miaWin = 1; g.give('emerald', 1); paintHot(); } g.save(); } }
  try { tickSandcastle(dt); } catch (e) { SCG = null; console.warn(e); }
  tickFishing(dt);
  if ((seaScanT -= dt) <= 0) { seaScanT = 3; resortQuestScan(); }
  try { tickSeaVisit(dt); } catch (e) { console.warn(e); try { svGone(); } catch (e2) {} SV.mode = 'done'; }
  tickTurtle(dt); tickGuests(dt); if (thBottle && Math.random() < dt * 3) puff(thBottle.position.clone(), 'spark');
}
let seaScanT = 3;
// ───────── 🍰 키즈카페 간식 카운터: 진열장 · 그림 메뉴판 · 💎로 사기 · 값 묻기 · 친구랑 나눠 먹기 ─────────
const SNACKS = [['cookie', 'cookie', 1, 'some cookies'], ['cupcake', 'cupcake', 1, 'a cupcake'], ['donut', 'donut', 1, 'a donut'], ['icecream', 'ice cream', 1, 'an ice cream'], ['pizza', 'pizza', 2, 'a pizza'], ['melon_juice', 'juice', 1, 'some juice'], ['milk', 'milk', 1, 'some milk']];
const cocoSpeak = t => g.speak(t, false, 'coco_');
const emWord = n => n === 1 ? 'one emerald' : 'two emeralds';
let kCoco = null;
function snackCounterInit(add, Y) {
  // 진열장 (유리 안에 간식이 보여요)
  const cnt = new THREE.Group(), wd = lam(0xC98A4A), gl = new THREE.MeshLambertMaterial({ color: 0xCFEFFF, transparent: true, opacity: .35 });
  const base = box(.8, .9, 2.4, wd); base.position.set(0, .45, 0); const top = box(.84, .06, 2.44, lam(0xFFF3E0)); top.position.set(0, .93, 0);
  const glass = box(.7, .45, 2.3, gl); glass.position.set(0, 1.2, 0); cnt.add(base, top, glass);
  SNACKS.slice(0, 5).forEach(([k], i) => { const s_ = spriteOf(g.img(k), .32); s_.position.set(0, 1.12, -.9 + i * .45); cnt.add(s_); });
  cnt.position.set(77.95, Y, 140.3); cnt.traverse(o => { if (o.isMesh || o.isSprite) o.userData.kid = 'snack'; }); add(cnt);
  // 그림 메뉴판 (벽)
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const c = cv.getContext('2d');
  c.fillStyle = '#FFF8E7'; c.fillRect(0, 0, 256, 320); c.strokeStyle = '#C98A4A'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 310);
  c.fillStyle = '#E0457B'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('MENU', 128, 42);
  const EM = { cookie: '🍪', cupcake: '🧁', donut: '🍩', icecream: '🍦', pizza: '🍕', melon_juice: '🧃', milk: '🥛' };
  SNACKS.forEach(([k, en, p], i) => { const y = 82 + i * 36; c.textAlign = 'left'; c.font = '26px sans-serif'; c.fillText(EM[k], 18, y); c.fillStyle = '#333'; c.font = 'bold 22px sans-serif'; c.fillText(en, 58, y - 2); c.textAlign = 'right'; c.fillStyle = '#1E9A5A'; c.fillText(`💎${p}`, 240, y - 2); c.fillStyle = '#E0457B'; });
  const tex = new THREE.CanvasTexture(cv); const brd = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.56), new THREE.MeshBasicMaterial({ map: tex })); brd.position.set(78.96, Y + 2.15, 140.3); brd.rotation.y = -Math.PI / 2; brd.userData.kid = 'snack'; add(brd);
  // 직원 Ms. Penny
  kCoco = makeVillager({ robe: 0xFFFFFF, hat: 0xFF8FB8, ko: '', name: 'Ms. Penny' }); kCoco.position.set(78.62, Y, 141.2); kCoco.rotation.y = -Math.PI / 2; add(kCoco); kCoco.traverse(o => { if (o.isMesh) o.userData.kid = 'snack'; });
  // 🍽 간식 테이블 (친구랑 마주 앉아요)
  const tb = new THREE.Group(), tt = box(1.1, .08, .8, lam(0xFFFFFF)), leg = box(.12, .7, .12, lam(0xFF8FB8)); tt.position.y = .74; leg.position.y = .35; tb.add(tt, leg);
  [-.85, .85].forEach(dx => { const st = box(.42, .45, .42, lam(dx < 0 ? 0x4FA3F7 : 0xFFD21F)); st.position.set(dx, .22, 0); tb.add(st); });
  tb.position.set(70.6, Y, 145.1); tb.traverse(o => { if (o.isMesh) o.userData.kid = 'table'; }); add(tb);
  const lb = makeLabel('🍽 Snack Table'); lb.position.set(70.6, Y + 1.7, 145.1); add(lb);
}
function snackMenu(ask, list) {
  const L_ = list || (SEA ? SEA_MENU : SNACKS);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">${SEA ? (protAt(Math.floor(P_.pos.x), BASE + 2, Math.floor(P_.pos.z)) || {}).k === 'resort' ? '🧃 Juice Bar' : "🍦 Ice Cream Shop" : "🍰 Snack Counter"} · 💎 ${S.inv.emerald || 0}</div><p class="note">${ask ? '❓ 값이 궁금한 간식을 골라요' : '먹고 싶은 간식을 골라 영어로 주문해요'}</p>
    <div class="row" style="flex-wrap:wrap">${L_.map(([k, en, p], i) => `<button class="bk" data-sn="${i}" style="min-height:96px;min-width:96px"><img src="${g.img(k)}" style="width:40px;image-rendering:pixelated"><br><b style="font-family:'Gowun Dodum'">${en}</b><br>💎${p}</button>`).join('')}</div>
    <div class="nav"><button class="bk" id="snX">◀ 나중에</button><button class="bk ${ask ? 'y' : ''}" id="snAsk">${ask ? '🛒 주문하기로' : '❓ 값 물어보기'}</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#snX').onclick = () => g.closeModal(); $('#snAsk').onclick = () => snackMenu(!ask, list);
  document.querySelectorAll('#box [data-sn]').forEach(b => b.onclick = () => ask ? snackAsk(L_[+b.dataset.sn]) : snackOrder2(L_[+b.dataset.sn]));
}
function snackAsk([k, en, p]) {
  const q = `How much is the ${en}?`, a = `It's ${emWord(p)}.`;
  g.openModal(`<div class="h2">❓ 값 물어보기</div><img src="${g.img(k)}" style="width:56px;image-rendering:pixelated"><div id="snBox"></div>`);
  g.sayBox($('#snBox'), { en: q, ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 메뉴', skip: () => snackMenu(true), pass: () => { cocoSpeak(a);
    g.openModal(`<div class="h2">👩‍🍳 ${REGION === 'sea' ? 'Ms. Lulu' : 'Ms. Penny'}</div>${dlgLine(a)}<div class="row">${dlgBtn()}</div><div class="nav"><button class="bk" id="saB">◀ 다른 것 묻기</button><button class="bk g" id="saO">🛒 이거 주문하기 ▶</button></div>`); dlgBind();
    $('#saB').onclick = () => snackMenu(true); $('#saO').onclick = () => snackOrder2([k, en, p]); } });
}
function snackOrder2([k, en, p, x]) {
  const ord = `Can I have ${x}, please?`, rep_ = `Sure! That's ${emWord(p)}.`;
  g.openModal(`<div class="h2">🛒 주문하기</div><img src="${g.img(k)}" style="width:56px;image-rendering:pixelated"> <span style="font:400 20px Jua">💎 ${p}</span><div id="snBox"></div>`);
  g.sayBox($('#snBox'), { en: ord, ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 메뉴', skip: () => snackMenu(), pass: () => { const dd = g.day(); dd.wMis = (dd.wMis || 0) + 1; checkBonus(); cocoSpeak(rep_);
    const have = S.inv.emerald || 0;
    g.openModal(`<div class="h2">👩‍🍳 ${REGION === 'sea' ? 'Ms. Lulu' : 'Ms. Penny'}</div>${dlgLine(rep_)}<div class="row">${dlgBtn()}</div><p style="font:400 20px Jua">내 💎 ${have}</p><div class="nav"><button class="bk" id="spB">◀ 메뉴</button><button class="bk g" id="spPay" ${have < p ? 'disabled' : ''}>💎 ${p} 내기 ▶</button></div>`); dlgBind();
    $('#spB').onclick = () => snackMenu();
    if (have < p) { setTimeout(() => cocoSpeak('Oops! You need more emeralds.'), 1600); return; }
    $('#spPay').onclick = () => { S.inv.emerald -= p; g.give(k, 1); g.save(); paintHot(); hud(); sfx('ding'); cocoSpeak('Here you go! Enjoy!');
      const s_ = spriteOf(g.img(k), .5), cc_ = kCoco || seaCoco, f0 = new THREE.Vector3(cc_.position.x, cc_.position.y + 1.3, cc_.position.z); s_.position.copy(f0); flyers.push({ s: s_, a: f0, b: new THREE.Vector3(P_.pos.x, P_.pos.y + 1.1, P_.pos.z), t: 0, dur: .7 });
      snackAfter(k, en); };
  } });
}
function snackAfter(k, en) {
  const cf = coFriend(14);
  g.openModal(`<div class="h2">👩‍🍳 "Here you go! Enjoy!"</div><img src="${g.img(k)}" style="width:64px;image-rendering:pixelated"><p class="note">${g.ITEMS[k]}을(를) 샀어요! 어떻게 할까?</p>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${cf ? `<button class="bk y" id="saShare" style="min-width:260px">🍽 ${cf.id === 'jen' ? 'Jenny' : NBF[cf.id].name}랑 테이블에서 나눠 먹기</button>` : ''}<button class="bk g" id="saEat" style="min-width:260px">😋 지금 먹기</button><button class="bk" id="saBag" style="min-width:260px">🎒 가방에 넣기</button></div>`);
  $('#saBag').onclick = () => { g.closeModal(); say(`🎒 ${g.ITEMS[k]}을(를) 가방에 넣었어요`); };
  $('#saEat').onclick = () => { g.closeModal(); eat(k); };
  if ($('#saShare')) $('#saShare').onclick = () => snackShare(k, cf);
}
function snackShare(k, cf) {   // "Do you want some?" → "Yes, please! Thank you!" → 마주 앉아 냠냠
  g.openModal(`<div class="h2">🍽 나눠 먹기</div><div id="shBox"></div>`);
  g.sayBox($('#shBox'), { en: 'Do you want some?', ko: '', pron: '', id: 'kids' }, { free: true, nextLabel: '◀ 이전', skip: () => g.closeModal(), pass: () => {
    g.closeModal(); const Y = BASE + 1;
    coStart(cf, 'eat'); CO.T = 0;
    P_.pos.set(70.6 - .85, Y + .35, 145.1); P_.vel.set(0, 0, 0); sitting = true; girl.rotation.y = Math.PI / 2;
    coPlace(new THREE.Vector3(70.6 + .85, Y + .35, 145.1), -Math.PI / 2);
    const L = 'Yes, please! Thank you!'; cf.bub(L + ' 😋', 3); cf.talk(L);
    const fs = spriteOf(g.img(k), .45); fs.position.set(70.6, Y + .95, 145.1); scene.add(fs);
    if (S.inv[k] > 0) { S.inv[k]--; S.hunger = Math.min(10, S.hunger + (FOOD[k] || 2)); g.save(); paintHot(); hud(); }
    let n = 0; const iv = setInterval(() => { eatFxAt(new THREE.Vector3(70.6, Y + 1.1, 145.1)); if (++n >= 4) { clearInterval(iv); scene.remove(fs); hearts(cf.a, 8); const L2 = g.shuf(['Yummy! Thank you, Jio!', 'This is so good!', 'Thanks for sharing!'])[0]; cf.bub(L2 + ' 💛', 3); cf.talk(L2); if (cf.id === 'jen') jenXP('gift'); else nbXP(cf.id); setTimeout(() => coEnd(), 2500); } }, 900);
  } });
}
// ───────── 🤝 같이 놀기: 따라다니는 친구가 놀이기구를 진짜 같이 타요 (트램펄린 · 미끄럼틀 · 그네 · 시소 · 정글짐) ─────────
function coFriend(r = 10) {
  if (ghostOn()) return null;
  if (MEADOW && jenA && jenA.m.visible && JF.mode === 'follow' && jenA.b.pos.distanceTo(P_.pos) < r) return { a: jenA, id: 'jen', talk: t => jspeak(t), bub: (t, s) => { jenBubble(t); jenSayT = s || 3; } };
  for (const id of NB_IDS) { const F = NBF[id]; if (F.A && F.A.m.visible && F.st.mode === 'follow' && F.A.b.pos.distanceTo(P_.pos) < r) return { a: F.A, id, talk: t => nbTalk(id, t), bub: (t, s) => nbSay(id, t, s) }; }
  return null;
}
const CO = { f: null, kind: '', trail: [], T: 0, n: 0 };
const coHolds = a => !!(CO.f && CO.f.a === a);
const coSay = (t, s) => { if (!CO.f) return; CO.f.bub(t, s); CO.f.talk(t.replace(/ [^\x00-\x7F]+$/, '')); };
function coStart(f, kind) { CO.f = f; CO.kind = kind; CO.trail = []; CO.T = 0; CO.n = 0; f.a.b.vel.set(0, 0, 0); f.a.nav = null; }
function coEnd(line) { if (!CO.f) return; const a = CO.f.a; if (line) coSay(line, 3); a.b.vel.set(0, 0, 0); a.nav = null; a.m.rotation.x = 0; CO.f = null; CO.kind = ''; CO.trail = []; }
function coPlace(p, ry) { const a = CO.f.a; a.b.pos.copy(p); a.b.vel.set(0, 0, 0); a.m.position.copy(p); if (ry != null) a.m.rotation.y = ry; }
const NUMEN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function tickCoPlay(dt) {
  if (!CO.f) return;
  const a = CO.f.a;
  if (!a.m.visible) return coEnd();
  if (CO.kind === 'tramp') {   // 🤸 트램펄린: 지오 맞은편에서 같이 뛰어요
    const Y = BASE + 1, cx = 76.8, cz = 144.2, dx = P_.pos.x - cx, dz = P_.pos.z - cz, d = Math.hypot(dx, dz) || 1;
    coPlace(new THREE.Vector3(cx - dx / d * .7, Y + Math.max(0, P_.pos.y - Y) + .01, cz - dz / d * .7), Math.atan2(dx, dz));
    a.m.userData.arm.rotation.x = P_.pos.y > Y + .6 ? -2.6 : 0;
    if (Math.hypot(P_.pos.x - cx, P_.pos.z - cz) > 2.5) { a.m.userData.arm.rotation.x = 0; coEnd(CO.n >= 3 ? 'That was so much fun! 🤸' : null); }
    return;
  }
  if (CO.kind === 'trail') {   // 🛝 미끄럼틀·정글짐: 지오가 간 길을 0.8초 뒤에 똑같이 따라와요
    CO.T += dt; const tt = CO.T - .8, tr = CO.trail;
    if (!tr.length || tt < 0) return;
    let i = 0; while (i < tr.length - 1 && tr[i + 1].T < tt) i++;
    const s = tr[i]; coPlace(new THREE.Vector3(s.p.x, s.p.y, s.p.z + .5), s.ry);
    if (!CO.wee && tt > (CO.weeAt || .9)) { CO.wee = 1; coSay('Wheee! 🎉', 2); }
    if (!ride && tt > tr[tr.length - 1].T) { a.b.pos.x += 1; a.m.position.copy(a.b.pos); coEnd(g.shuf(['Again! Again!', "Let's do it again!", 'That was fun!'])[0]); }
    return;
  }
  if (CO.kind === 'game' && !GM) return coEnd();
  // 'ride' (그네·시소): startRide 안에서 직접 움직여요
}
function coRecord() { if (CO.f && CO.kind === 'trail' && ride) CO.trail.push({ T: CO.T, p: P_.pos.clone(), ry: girl.rotation.y }); }
// ───────── 🎲 친구와 놀이: 🏃 술래잡기 · 🙈 지오가 숨기 · 🚦 무궁화꽃 · 🙋 Simon says · ⚽ 패스 · ⚽ 1:1 축구 ─────────
function friendObj(id) {
  if (id === 'jen') return jenA ? { a: jenA, id, name: 'Jenny', talk: t => jspeak(t), bub: (t, s) => { jenBubble(t); jenSayT = s || 3; } } : null;
  const F = NBF[id]; return F && F.A ? { a: F.A, id, name: F.name, talk: t => nbTalk(id, t), bub: (t, s) => nbSay(id, t, s) } : null;
}
const GAMES = {
  tag: { ic: '🏃', ko: '술래잡기', en: "Let's play tag!", r: "Okay! I'm it! Run!" },
  hide: { ic: '🙈', ko: '숨바꼭질 (지오가 숨기)', en: "Let's play hide-and-seek!", r: "Okay! I'll count to ten. Go hide!" },
  rlgl: { ic: '🚦', ko: '무궁화꽃이 피었습니다', en: "Let's play red light, green light!", r: "Okay! Come to me! Don't move on red light!" },
  simon: { ic: '🙋', ko: 'Simon says', en: "Let's play Simon says!", r: 'Okay! Listen carefully!' },
  pass: { ic: '⚽', ko: '패스 주고받기', en: "Let's pass the ball!", r: 'Okay! Pass it to me!', only: 'leo' },
  match: { ic: '🥅', ko: '1:1 축구', en: "Let's play a soccer game!", r: 'Okay! First to three goals wins!', only: 'leo' },
};
let GM = null;
function gameMenu(id) {
  const f = friendObj(id); if (!f) return;
  if (isNight()) return g.toast('밤엔 놀이하기 어두워요 🌙');
  const last = ((id === 'jen' ? jen() : nbS(id)) || {}).lastG;
  const ks = Object.keys(GAMES).filter(k => !GAMES[k].only || GAMES[k].only === id);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🎲 ${f.name}와(과) 뭐 하고 놀까?</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${ks.map(k => `<button class="bk ${k === last ? 'y' : ''}" data-gm="${k}" style="min-width:280px;font-size:20px">${GAMES[k].ic} ${GAMES[k].ko}${k === last ? ' ⭐ 지난번 놀이' : ''}</button>`).join('')}</div>
    <div class="nav"><button class="bk" id="gmX">◀ 이전</button><span></span></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#gmX').onclick = () => id === 'jen' ? jenMenu(jenA) : nbMenu(id, 'Hi, Jio! What do you want to do?');
  document.querySelectorAll('#box [data-gm]').forEach(b => b.onclick = () => {
    const k = b.dataset.gm, G = GAMES[k];
    g.openModal(`<div class="h2">${G.ic} ${G.ko}</div><div id="gmBox"></div>`);
    g.sayBox($('#gmBox'), { en: G.en, ko: '', pron: '', id: 'game' }, { free: true, nextLabel: '◀ 이전', skip: () => gameMenu(id), pass: () => {
      g.closeModal(); const st = id === 'jen' ? jen() : nbS(id); if (st) { st.lastG = k; g.save(); }
      f.talk(G.r); f.bub(G.r + ' ' + G.ic, 4); setTimeout(() => gameStart(k, f), 1200);
    } });
  });
}
function gameStart(k, f) {
  if (f.id === 'jen') JF.mode = 'follow'; else { NBF[f.id].st.mode = 'follow'; NBF[f.id].st.folT = 0; }
  if (GM) gameEnd(true);
  coStart(f, 'game'); GM = { k, f, t: 0, n: 0, j: 0 };
  if (k === 'tag') { GM.it = 'f'; GM.cool = 2; dogSay('도망가! 친구가 술래야! 🏃'); }
  if (k === 'hide') { GM.ph = 'count'; GM.c = 0; GM.ct = 0; GM.spot = f.a.b.pos.clone(); dogSay('친구가 10까지 세는 동안 숨어! 🙈'); }
  if (k === 'rlgl') { const d = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); GM.home = P_.pos.clone(); const tp = P_.pos.clone().addScaledVector(d, -12); const fy = navFloorY(Math.floor(tp.x), Math.floor(tp.z), Math.floor(P_.pos.y)); if (fy !== null) tp.y = fy + .01; else tp.copy(P_.pos).add(new THREE.Vector3(0, 0, -6)); GM.goal = tp; GM.ph = 'walk'; GM.light = 'green'; GM.lt = 3; dogSay('친구에게 가까이 가면 이겨! 빨간불엔 멈춰! 🚦'); }
  if (k === 'simon') { GM.round = 0; GM.score = 0; setTimeout(simonRound, 600); }
  if (k === 'pass') { GM.passes = 0; setTimeout(passRound, 400); }
  if (k === 'match') matchStart();
}
function gameEnd(quiet, line) {
  if (!GM) return; const f = GM.f;
  if (GM.k === 'match' && leoBall) { GM.mball = null; }
  f.a.m.scale.set(1, 1, 1); f.a.m.userData.arm.rotation.x = 0;
  GM = null; coEnd(quiet ? null : line || 'That was fun! Let\'s play again! 🎈');
  if (f.id === 'jen') { JF.mode = 'follow'; } else { NBF[f.id].st.mode = 'follow'; NBF[f.id].st.folT = 0; }
}
function gWin(line, gem) { const d = g.day(); if (gem && !d['gw_' + GM.k]) { d['gw_' + GM.k] = 1; g.give('emerald', 1); paintHot(); } hearts(GM.f.a, 8); sfx('ding'); gameEnd(false, line); }
function tickGame(dt) {
  if (!GM) return; const f = GM.f, a = f.a, p = a.b.pos, dp = Math.hypot(P_.pos.x - p.x, P_.pos.z - p.z); GM.t += dt;
  if (isNight() || !a.m.visible || dp > 45) return gameEnd(false, 'I have to go home now. Bye!');
  if (GM.k === 'tag') {   // 🏃 술래잡기: 술래가 터치하면 술래가 바뀌어요 (4번 바뀌면 끝)
    GM.cool -= dt;
    if (GM.it === 'f') { if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); a.m.rotation.y += dt * 1.4; } else navTo(a, P_.pos.x, P_.pos.z, 3.6, dt); if (GM.cool <= 0 && dp < 1.2 && !ghostOn()) { GM.n++; GM.it = 'j'; GM.cool = 2.5; f.bub("Tag! You're it! 👉", 2); f.talk("Tag! You're it!"); dogSay('이제 지오가 술래! 잡으러 가! 🏃'); } }
    else { const dx = p.x - P_.pos.x, dz = p.z - P_.pos.z, d = Math.hypot(dx, dz) || 1; if (GM.cool > 1.5) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(p); } else navTo(a, p.x + dx / d * 4, p.z + dz / d * 4, 3.3, dt);
      if (GM.cool <= 0 && dp < 1.3) { GM.n++; GM.it = 'f'; GM.cool = 2.5; f.bub('Oh no! You got me! 😆', 2); f.talk('Oh no! You got me!'); } }
    if (GM.n >= 4 || GM.t > 120) return gWin('Phew! I\'m tired! Good game! 🏃', true);
    return;
  }
  if (GM.k === 'hide') {   // 🙈 지오가 숨고 친구가 찾아요
    if (GM.ph === 'count') { a.b.vel.set(0, 0, 0); moveBody(a.b, dt); a.m.position.copy(p); a.m.userData.arm.rotation.x = -2.6;
      if ((GM.ct -= dt) <= 0) { GM.ct = 1; GM.c++; if (GM.c <= 10) { f.talk(NUMEN[GM.c - 1]); f.bub(`${GM.c}… 🙈`, 1); } else { GM.ph = 'seek'; GM.st = 0; GM.wp = null; a.m.userData.arm.rotation.x = 0; f.talk('Ready or not, here I come!'); f.bub('Ready or not, here I come! 👀', 3); } }
      return; }
    GM.st += dt; const r = Math.max(2, 14 - GM.st * .3);
    if (!GM.wp || Math.hypot(GM.wp[0] - p.x, GM.wp[1] - p.z) < 1 || (GM.wt = (GM.wt || 0) - dt) <= 0) { GM.wt = 6; const ang = Math.random() * 6.28, rr = ghostOn() ? 14 : r; GM.wp = GM.st > 40 && !ghostOn() ? [P_.pos.x, P_.pos.z] : [P_.pos.x + Math.sin(ang) * rr, P_.pos.z + Math.cos(ang) * rr]; if (Math.random() < .4) { const L = g.shuf(['Where are you?', 'Are you here?', 'Hmm…'])[0]; f.bub(L + ' 🔍', 2); if (L !== 'Hmm…') f.talk(L); } }
    navTo(a, GM.wp[0], GM.wp[1], 2.6, dt);
    if (ghostOn() && dp < 6 && !GM.gsay) { GM.gsay = 1; f.bub("Where are you? I can't see you! 🤔", 3); f.talk("Where are you? I can't see you!"); }
    if (dp < 2.6 && !ghostOn()) { f.bub('Found you! 😆', 3); f.talk('Found you!'); hearts(a, 6); gameEnd(true); setTimeout(() => { const ff = friendObj(f.id); if (ff) { ff.bub("Let's play again! 🎈", 3); ff.talk("Let's play again!"); } }, 2000); return; }
    if (GM.st > 75) { f.talk('I give up! Where are you?'); f.bub('I give up! Where are you? 🤷', 4); gWin('You are so good at hiding! 🙈', true); }
    return;
  }
  if (GM.k === 'rlgl') {   // 🚦 무궁화꽃: 초록불엔 걷고 빨간불엔 멈춰요 · 친구에게 닿으면 지오 승
    const gx = GM.goal; if (Math.hypot(p.x - gx.x, p.z - gx.z) > .8 && GM.ph === 'walk') { if (GM.t > 8) { p.copy(gx); a.m.position.copy(p); } else { navTo(a, gx.x, gx.z, 3.5, dt); return; } }
    if (GM.ph === 'walk') { GM.ph = 'play'; f.talk('Green light!'); f.bub('🟢 Green light!', 2); a.m.rotation.y = Math.atan2(gx.x - P_.pos.x, gx.z - P_.pos.z); }
    a.b.vel.set(0, 0, 0); moveBody(a.b, dt); a.m.position.copy(p);
    const face = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z);
    a.m.rotation.y = GM.light === 'red' ? face : face + Math.PI;
    GM.lt -= dt;
    if (GM.lt <= 0) { GM.light = GM.light === 'green' ? 'red' : 'green'; GM.lt = GM.light === 'green' ? 2 + Math.random() * 2.5 : 2.2; GM.grace = .6; const L = GM.light === 'green' ? 'Green light!' : 'Red light!'; f.talk(L); f.bub((GM.light === 'green' ? '🟢 ' : '🔴 ') + L, 2); }
    if (GM.light === 'red' && (GM.grace -= dt) <= 0 && Math.hypot(P_.vel.x, P_.vel.z) > .3 && !ghostOn()) { f.talk('I saw you move! Go back!'); f.bub('I saw you move! Go back! 👀', 3); P_.pos.copy(GM.home); P_.vel.set(0, 0, 0); GM.light = 'green'; GM.lt = 2.5; }
    if (dp < 1.6) return gWin('You got me! You win! 🎉', true);
    if (GM.t > 150) gameEnd(false);
    return;
  }
  if (GM.k === 'match') return matchTick(dt);
  if (GM.k === 'simon' || GM.k === 'pass') { const own = document.querySelector('#box #smQ, #box #psBox'); GM.lost = own ? 0 : (GM.lost || 0) + dt; if (GM.lost > 10) return gameEnd(false); }
  a.b.vel.set(0, 0, 0); moveBody(a.b, dt); a.m.position.copy(p); if (!ghostOn()) a.m.rotation.y = Math.atan2(P_.pos.x - p.x, P_.pos.z - p.z); else a.m.rotation.y += dt * 1.4;
}
// 🙋 Simon says: "Simon says ~!"일 때만 따라 해요
const SIMON = [['jump', '🦘 Jump', 'Jump!'], ['clap', '👏 Clap', 'Clap your hands!'], ['up', '🙌 Hands up', 'Hands up!'], ['spin', '🔄 Turn around', 'Turn around!'], ['sit', '🧎 Sit down', 'Sit down!']];
function simonRound() {
  if (!GM || GM.k !== 'simon') return; const f = GM.f;
  if (GM.round >= 6) { const L = GM.score >= 5 ? 'Wow! You are a Simon says champion!' : 'Good job! Let\'s play again!'; f.talk(L); g.closeModal(); return GM.score >= 5 ? gWin(L + ' 🏆', true) : gameEnd(false, L + ' 🙋'); }
  const c = SIMON[Math.floor(Math.random() * SIMON.length)], simon = Math.random() < .65, line = simon ? `Simon says ${c[2].charAt(0).toLowerCase() + c[2].slice(1)}` : c[2];
  GM.round++; f.talk(line); f.bub(line + ' 🙋', 4);
  g.openModal(`<div class="h2">🙋 Simon says ${GM.round} / 6 · ⭐ ${GM.score}</div>${dlgLine(line)}<div class="row"><button class="bk" id="smH">🔊 다시 듣기</button></div><p class="note">"Simon says"가 있으면 따라 하고, 없으면 가만히!</p>
    <div class="row" style="flex-wrap:wrap">${SIMON.map(s => `<button class="bk" data-sm="${s[0]}" style="font-size:18px">${s[1]}</button>`).join('')}<button class="bk y" data-sm="none" style="font-size:18px">🧍 가만히</button></div>
    <div class="nav"><button class="bk" id="smQ">◀ 그만하기</button><span></span></div>`);
  $('#smH').onclick = () => f.talk(line); $('#smQ').onclick = () => { g.closeModal(); gameEnd(false); };
  document.querySelectorAll('#box [data-sm]').forEach(b => b.onclick = () => {
    if (!GM) return g.closeModal(); const pick = b.dataset.sm, ok = simon ? pick === c[0] : pick === 'none'; g.closeModal();
    if (pick === 'jump' && P_.ground) P_.vel.y = 8.6; if (pick === 'spin') { let k = 0; const iv = setInterval(() => { girl.rotation.y += .5; if (++k > 12) clearInterval(iv); }, 40); } if (pick === 'up' || pick === 'clap') swingT = .5;
    if (ok) { GM.score++; sfx('ding'); const L = g.shuf(['Good job!', 'Yes! Great!', 'You got it!'])[0]; f.talk(L); f.bub(L + ' ⭐', 2); }
    else { const L = simon ? 'Oops! Simon said it!' : "Oops! I didn't say Simon says!"; f.talk(L); f.bub(L + ' 😆', 3); }
    setTimeout(simonRound, 2600);
  });
}
// ⚽ 패스 주고받기: 지오 "Here you go!" → 레오 "Nice pass!" → 레오가 다시 패스 → 5번
function passRound() {
  if (!GM || GM.k !== 'pass' || !leoA) return; const f = GM.f;
  if (GM.passes >= 5) { g.closeModal(); return gWin('Five passes! We are a great team! ⚽', true); }
  const fromP = P_.pos.clone(), toP = leoA.b.pos.clone();
  g.openModal(`<div class="h2">⚽ 패스 ${GM.passes + 1} / 5</div>${dlgLine('Pass the ball to me!')}<div id="psBox"></div>`); f.talk('Pass the ball to me!');
  g.sayBox($('#psBox'), { en: 'Here you go!', ko: '', pron: '', id: 'leo' }, { free: true, nextLabel: '◀ 그만하기', skip: () => { g.closeModal(); gameEnd(false); }, pass: () => {
    g.closeModal(); sfx('pop'); kickBall(fromP, toP, () => { if (!GM) return; GM.passes++; const L = 'Nice pass! ' + ['One pass!', 'Two passes!', 'Three passes!', 'Four passes!', 'Five passes!'][GM.passes - 1]; f.talk(L); f.bub(L + ' ⚽', 2);
      setTimeout(() => kickBall(leoA.b.pos.clone(), P_.pos.clone(), () => setTimeout(passRound, 500)), 1600); });
  } });
}
function kickBall(a0, b0, done) { if (!leoBall) return done(); const t0 = performance.now(), dur = 800; leoBall.visible = true;
  const st = () => { const k = Math.min(1, (performance.now() - t0) / dur); leoBall.position.set(a0.x + (b0.x - a0.x) * k, a0.y + .22 + Math.sin(k * Math.PI) * .5, a0.z + (b0.z - a0.z) * k); leoBall.rotation.x += .3; if (k < 1) requestAnimationFrame(st); else done(); }; st(); }
// 🥅 1:1 축구: 축구장에서 공을 몰고 골대에 넣어요 (지오 → 동쪽 골대 · 레오 → 서쪽 골대) · 3골 먼저
function matchStart() {
  const Y = BASE + 1.01; P_.pos.set(66, Y, 154.5); yaw = -Math.PI / 2; leoA.b.pos.set(74, Y, 154.5); leoA.m.position.copy(leoA.b.pos);
  GM.ball = { p: new THREE.Vector3(70, BASE + 1.22, 154.5), v: new THREE.Vector3() }; GM.jio = 0; GM.leo = 0; GM.kick = 0; GM.ko = 1.5;
  leoBall.visible = true; dogSay('공을 몰고 동쪽 골대(오른쪽)에 넣어! 레오는 반대쪽! ⚽'); GM.f.talk("Kick off!"); GM.f.bub('Kick off! ⚽', 2);
}
function matchTick(dt) {
  if (GM.over) { leoA.b.vel.set(0, 0, 0); moveBody(leoA.b, dt); leoA.m.position.copy(leoA.b.pos); return; }
  const a = leoA, B_ = GM.ball, Y = BASE + 1.22; GM.ko -= dt;
  // 지오가 공에 닿으면 차요 (걷는 방향으로)
  const jd = Math.hypot(P_.pos.x - B_.p.x, P_.pos.z - B_.p.z), mv = Math.hypot(P_.vel.x, P_.vel.z);
  if (jd < .75 && GM.ko <= 0) { const dx = B_.p.x - P_.pos.x, dz = B_.p.z - P_.pos.z, d = Math.hypot(dx, dz) || 1; B_.v.set(dx / d * (4 + mv * 1.1), 0, dz / d * (4 + mv * 1.1)); sfx('pop'); }
  // 레오: 공 뒤로 돌아가서 서쪽 골대 쪽으로 차요 (지오보다 조금 느려요)
  const tgx = B_.p.x + .6, tgz = B_.p.z + (154.5 - B_.p.z) * -.15; navTo(a, tgx, tgz, 3.4, dt);
  const ld = Math.hypot(a.b.pos.x - B_.p.x, a.b.pos.z - B_.p.z); if (ld < .8 && GM.ko <= 0 && (GM.kick -= dt) <= 0) { GM.kick = .8; const dz = 154.5 + (Math.random() - .5) * 3 - B_.p.z; B_.v.set(-6, 0, dz * 1.2); sfx('pop'); }
  // 공 굴러가기 · 경기장 벽에 튕겨요
  B_.p.addScaledVector(B_.v, dt); B_.v.multiplyScalar(Math.pow(.35, dt)); B_.p.y = Y;
  if (B_.p.z < 149.6) { B_.p.z = 149.6; B_.v.z *= -.7; } if (B_.p.z > 159.4) { B_.p.z = 159.4; B_.v.z *= -.7; }
  const inGoal = B_.p.z > 152 && B_.p.z < 157;
  if (B_.p.x > 80.2 && inGoal) return matchGoal('jio'); if (B_.p.x < 60.8 && inGoal) return matchGoal('leo');
  if (B_.p.x > 80.2) { B_.p.x = 80.2; B_.v.x *= -.7; } if (B_.p.x < 60.8) { B_.p.x = 60.8; B_.v.x *= -.7; }
  leoBall.position.copy(B_.p); leoBall.rotation.x += B_.v.length() * dt * 3;
  if (GM.t > 240) { const L = GM.jio > GM.leo ? 'Time is up! You win!' : GM.jio < GM.leo ? 'Time is up! I win!' : "Time is up! It's a tie!"; GM.f.talk(L); gameEnd(false, L + ' ⚽'); }
}
function matchGoal(who) {
  GM[who]++; sfx('ding'); const nw = n => NUMW[n] || String(n), sc = `${nw(GM.jio)[0].toUpperCase() + nw(GM.jio).slice(1)} to ${nw(GM.leo)}!`;
  const L = who === 'jio' ? 'Goal! Nice shot, Jio!' : 'Goal! Yes!'; GM.f.talk(L); GM.f.bub(L + ' ⚽', 2); say(`⚽ 지오 ${GM.jio} : ${GM.leo} 레오`); setTimeout(() => g.speak(sc), 1600);
  if (GM.jio >= 3 || GM.leo >= 3) { const win = GM.jio >= 3; GM.over = 1; GM.ball.v.set(0, 0, 0); setTimeout(() => { if (!GM) return; if (win) gWin('You win! Good game, Jio! 🏆', true); else gameEnd(false, 'I win! Good game, Jio! 🤝'); }, 2600); GM.ko = 99; return; }
  GM.ball.p.set(70, BASE + 1.22, 154.5); GM.ball.v.set(0, 0, 0); GM.ko = 2; P_.pos.set(66, BASE + 1.01, 154.5); leoA.b.pos.set(74, BASE + 1.01, 154.5); leoA.nav = null;
}
// ───────── 🛝 놀이터 (초원 집터 동남쪽) ─────────
const PG = { id: 'playground', name: '🛝 놀이터', x: 48, z: 131, r: 9 };
const POFF = new THREE.Vector3(-27, 0, 59);   // 놀이기구는 예전 설계 좌표 + 이만큼 (🎈 놀이 동네 안)
const PG_EQ = {
  slide: { ko: '미끄럼틀', en: "Let's go down the slide!", snow: "Let's go sledding!", wee: 'Wheee!' },
  swing: { ko: '그네', en: 'Push me, please!', wee: 'Higher, higher!' },
  seesaw: { ko: '시소', en: 'Up and down!', wee: 'Up and down!' },
  gym: { ko: '정글짐', en: 'I can climb!', wee: 'I did it!' },
  sand: { ko: '모래놀이', en: "Let's make a sandcastle!", wee: 'Ta-da!' }
};
function genPlayground() {   // 놀이 동네 땅 위에 (genExt가 이미 평평하게 골라 둔 곳)
  for (let x = 47; x <= 53; x++) for (let z = 133; z <= 137; z++) setRaw(x, BASE, z, B.sand);   // 모래놀이터
  for (let x = 40; x <= 56; x++) for (let z = 124; z <= 138; z++) { const edge = x === 40 || x === 56 || z === 124 || z === 138, gap = (x >= 46 && x <= 48) || (z >= 129 && z <= 131); if (edge && !gap) setRaw(x, BASE + 1, z, B.leaves); }
}
const pgParts = [];
let pgSlide = null, pgSwing = [], pgSaw = null, pgGym = null, castleG = null, puddles = [];
function initPlayground() {
  const Y = BASE + 1, G_ = new THREE.Group(); G_.position.copy(POFF); scene.add(G_);
  const M = c => lam(c), add = (m, x, y, z, eq) => { m.position.set(x, y, z); G_.add(m); if (eq) { m.userData.pg = eq; pgParts.push(m); } return m; };
  // 🛝 미끄럼틀: 사다리(서쪽) → 발판 → 미끄럼(동쪽으로)
  pgSlide = { top: new THREE.Vector3(70.5, Y + 2.15, 68).add(POFF), low: new THREE.Vector3(74.4, Y + .25, 68).add(POFF), lad: new THREE.Vector3(69.2, Y, 68).add(POFF) };
  [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]].forEach(([a, b]) => add(box(.12, 2, .12, M(0x3F8FE0)), 70.5 + a, Y + 1, 68 + b, 'slide'));
  add(box(1.3, .14, 1.3, M(0xFFD93D)), 70.5, Y + 2, 68, 'slide');
  [-.45, .45].forEach(b => add(box(.08, 2.2, .08, M(0xE5333D)), 69.8, Y + 1.1, 68 + b, 'slide')); for (let i = 1; i < 5; i++) add(box(.08, .06, .9, M(0xE5333D)), 69.8, Y + i * .44, 68, 'slide');
  const ramp = add(box(3.6, .1, 1.0, M(0xE5333D)), 72.6, Y + 1.1, 68, 'slide'); ramp.rotation.z = -Math.atan2(1.85, 3.3); [-.5, .5].forEach(b => { const r = add(box(3.6, .25, .06, M(0xFF8FB8)), 72.6, Y + 1.22, 68 + b, 'slide'); r.rotation.z = ramp.rotation.z; });
  // 🎠 그네 두 개
  [74.5, 78.5].forEach(x => [-1, 1].forEach(s => { const p = add(box(.12, 2.8, .12, M(0x8A5A2B)), x, Y + 1.4, 66.6 + s * .2, 'swing'); p.rotation.x = s * .18; }));
  add(box(4.2, .14, .14, M(0x8A5A2B)), 76.5, Y + 2.75, 66.6, 'swing');
  [75.6, 77.4].forEach((x, i) => { const piv = new THREE.Group(); piv.position.set(x, Y + 2.7, 66.6); [-.28, .28].forEach(dx => { const r = box(.03, 2.1, .03, M(0x555555)); r.position.set(dx, -1.05, 0); piv.add(r); }); const seat = box(.7, .08, .36, M(i ? 0x4CB84A : 0xFF8FB8)); seat.position.y = -2.1; piv.add(seat); piv.traverse(o => { if (o.isMesh) { o.userData.pg = 'swing'; pgParts.push(o); } }); G_.add(piv); pgSwing.push(piv); });
  // ⚖️ 시소
  add(box(.4, .5, .4, M(0x8A5A2B)), 80.5, Y + .25, 69.5, 'seesaw');
  pgSaw = new THREE.Group(); pgSaw.position.set(80.5, Y + .55, 69.5); const plank = box(4, .12, .4, M(0xF0A030)); pgSaw.add(plank); [-1.8, 1.8].forEach(x => { const hd = box(.08, .3, .5, M(0xE5333D)); hd.position.set(x, .2, 0); pgSaw.add(hd); }); pgSaw.traverse(o => { if (o.isMesh) { o.userData.pg = 'seesaw'; pgParts.push(o); } }); G_.add(pgSaw);
  // 🧗 정글짐 (2×2×2)
  const gc = [0xE5333D, 0xFFD93D, 0x3F8FE0, 0x4CB84A]; let ci = 0;
  for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { add(box(.08, 2.2, .08, M(gc[ci++ % 4])), 69.5 + i, Y + 1.1, 74.5 + j, 'gym'); }
  for (let h = 1; h <= 2; h++) for (let i = 0; i <= 2; i++) { add(box(2.08, .07, .07, M(gc[(h + i) % 4])), 70.5, Y + h * 1.05, 74.5 + i, 'gym'); add(box(.07, .07, 2.08, M(gc[(h + i + 1) % 4])), 69.5 + i, Y + h * 1.05, 75.5, 'gym'); }
  pgGym = new THREE.Vector3(70.5, Y + 2.15, 75.5).add(POFF);
  // 🏖 모래놀이 (모래성은 남아요)
  const sandHit = add(box(7, .1, 5, new THREE.MeshBasicMaterial({ visible: false })), 77.5, Y + .05, 76.5, 'sand');
  castleG = new THREE.Group(); G_.add(castleG); drawCastles();
  // 🌧 물웅덩이 (비 오는 날)
  [[72.5, 71.5], [79.5, 73], [75.5, 70.2]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CircleGeometry(.7, 14), new THREE.MeshBasicMaterial({ color: 0x6FA8DC, transparent: true, opacity: .75 })); p.rotation.x = -Math.PI / 2; p.position.set(x, Y + .03, z); p.userData.pg = 'puddle'; G_.add(p); pgParts.push(p); puddles.push(p); });
  const lab = makeLabel('🛝 놀이터 · Playground'); lab.position.set(48.5, Y + 4.2, 131); scene.add(lab);
  const tl = makeLabel('🎈 놀이 동네 · Play Town'); tl.position.set(58.5, Y + 4.5, 119); scene.add(tl);
  const rl = makeLabel('⬇ 🎈 놀이 동네 · Play Town'); rl.position.set(58.5, height(58, 103) + 2.6, 103.5); scene.add(rl);
  const jl = makeLabel("🏗 지오의 땅 · Jio's Land (마음껏 지어요!)"); jl.position.set(96, Y + 5.6, 106.5); jl.scale.multiplyScalar(1.6); scene.add(jl);
  if (kidsOpen()) kidsInit(); else { const cl = makeLabel('🧸 키즈카페 · Coming soon!'); cl.position.set(71, Y + 3, 141); scene.add(cl); }
}
function drawCastles() {
  while (castleG.children.length) castleG.remove(castleG.children[0]);
  const sm = lam(0xE8C878), dm = lam(0xC9A85A), Y = BASE + 1;
  (S.castles || []).forEach(([x, z], i) => { const c = new THREE.Group(); const b = box(.6, .35, .6, sm); b.position.y = .17; c.add(b); [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]].forEach(([a, d]) => { const t = box(.16, .3, .16, dm); t.position.set(a, .45, d); c.add(t); }); const tw = box(.26, .34, .26, sm); tw.position.y = .52; c.add(tw); const fl = box(.02, .22, .02, lam(0x555555)); fl.position.y = .8; c.add(fl); const fg = box(.14, .08, .02, lam([0xE5333D, 0x3F8FE0, 0xFFD93D][i % 3])); fg.position.set(.07, .86, 0); c.add(fg); c.position.set(x, Y, z); castleG.add(c); });
}
function hitPG() { if (!pgParts.length) return null; const hs = ray.intersectObjects(pgParts, false); if (!hs.length) return null; const bh = pick(); if (bh && bh.t < hs[0].distance - .3) return null; return hs[0].object.userData.pg; }
// 놀이 (탈 동안은 지오를 자동으로 움직여요)
let ride = null;
const pgDay = () => { S.pg = S.pg || { d: '', done: {}, st: 0 }; if (S.pg.d !== today()) { S.pg.d = today(); S.pg.done = {}; S.pg.stamped = 0; } return S.pg; };
const phaseNowPG = () => { const t = env().t; return isNight() ? 'night' : t < .42 ? 'am' : 'play'; };
function pgTap(eq) {
  if (ride) return;
  if (eq === 'puddle') { if (env().w !== 'rain') return; if (Math.hypot(P_.pos.x - PG.x, P_.pos.z - PG.z) > 12) return say('놀이터로 가까이 가자!'); return splash(); }
  if (Math.hypot(P_.pos.x - PG.x, P_.pos.z - PG.z) > 13) return say('놀이터로 가까이 가자! 🛝');
  if (isNight()) return say('밤이에요. 놀이터는 내일 또 와요 🌙');
  const E_ = PG_EQ[eq], line = eq === 'slide' && env().snow > .3 ? E_.snow : E_.en, d = pgDay();
  const go = () => { g.closeModal(); startRide(eq); };
  if (d.done[eq]) { g.speak(E_.wee); return startRide(eq); }
  g.openModal(`<div class="h2">🛝 ${E_.ko}</div><div id="pgBox"></div>`);
  g.sayBox($('#pgBox'), { en: line, ko: '', pron: '', id: 'pg' }, { free: true, nextLabel: '◀ 나중에', skip: () => g.closeModal(), pass: () => { const dd = g.day(); dd.wMis = (dd.wMis || 0) + 1; checkBonus(); d.done[eq] = 1; dinc('pg'); g.save(); hud(); go(); } });
}
function splash() { sfx('pop'); g.wordSay('Splash!'); P_.vel.y = 5; for (let i = 0; i < 12; i++) { const p = new THREE.Vector3(P_.pos.x + (Math.random() - .5), P_.pos.y + .1, P_.pos.z + (Math.random() - .5)); puff(p, 'smoke'); } }
function startRide(eq) {
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), cf = CO.f ? null : coFriend(14), friend = !!cf && (eq === 'swing' || eq === 'seesaw');
  if (cf) { coStart(cf, friend ? 'ride' : 'trail'); CO.wee = 0; CO.weeAt = eq === 'slide' ? 1.6 : 2.2; }
  const fa = cf && cf.a;
  let T = 0, len = 0, f;
  if (eq === 'slide') { const s = pgSlide, sled = env().snow > .3; let sm = null; if (sled) { sm = box(.7, .1, .45, lam(0xE5333D)); scene.add(sm); }
    len = 3.4; f = t => { if (t < 1) { P_.pos.copy(s.lad).add(V(0, ease(t) * 2.15, 0)); yaw = -Math.PI / 2; } else if (t < 1.4) P_.pos.copy(s.top).add(V(-.6 + (t - 1) * 1.5, 0, 0)); else if (t < 2.6) { const k = (t - 1.4) / 1.2; P_.pos.lerpVectors(s.top, s.low, k); if (Math.random() < .3) puff(P_.pos, sled ? 'smoke' : 'spark'); } else P_.pos.copy(s.low).add(V((t - 2.6) * 1.2, -.24, 0));
      if (sm) { sm.position.copy(P_.pos); sm.position.y += .05; sm.rotation.z = t > 1.4 && t < 2.6 ? -Math.atan2(1.85, 3.3) : 0; }
      if (t > 1.6 && t < 3.3) { const k = Math.max(0, Math.min(1, (t - 2.0) / 1.2)); D_.pos.lerpVectors(s.top, s.low, k); D_.vel.set(0, 0, 0); } };
    setTimeout(() => g.speak(sled ? 'Wheee!' : PG_EQ.slide.wee), 1500); ride = { f, len, end: () => { if (sm) scene.remove(sm); } }; }
  if (eq === 'swing') { const piv = pgSwing[0]; len = 6; const pw = piv.getWorldPosition(new THREE.Vector3());
    f = t => { const a = Math.sin(t * 2.6) * Math.min(.7, .2 + t * .15) * (t > 5 ? (6 - t) : 1); piv.rotation.x = a; const p = V(0, -2.05, 0).applyAxisAngle(V(1, 0, 0), a).add(pw); P_.pos.set(p.x, p.y - .55, p.z); yaw = Math.PI; girl.rotation.y = 0; if (friend) { const piv2 = pgSwing[1], pw2 = piv2.getWorldPosition(new THREE.Vector3()), a2 = Math.sin(t * 2.6 + .9) * Math.min(.7, .2 + t * .15) * (t > 5 ? (6 - t) : 1); piv2.rotation.x = a2; const p2 = V(0, -2.05, 0).applyAxisAngle(V(1, 0, 0), a2).add(pw2); fa.b.pos.set(p2.x, p2.y - .55, p2.z); fa.b.vel.set(0, 0, 0); fa.m.position.copy(fa.b.pos); fa.m.rotation.y = 0; } else { D_.pos.set(pw.x + .2, BASE + 1.01, pw.z - 1.3); D_.vel.set(0, 0, 0); } };
    if (friend) { setTimeout(() => coSay('Higher! Higher! 🎈', 3), 900); setTimeout(() => coSay('Wheee!', 2), 3800); }
    setTimeout(() => g.speak(PG_EQ.swing.wee), 2600); ride = { f, len, end: () => { piv.rotation.x = 0; pgSwing[1].rotation.x = 0; if (CO.kind === 'ride') coEnd('That was fun! 🎈'); } }; }
  if (eq === 'seesaw') { len = 6; f = t => { const a = Math.sin(t * 2.4) * .28 * (t > 5 ? 6 - t : 1); pgSaw.rotation.z = a; pgSaw.updateMatrixWorld(); const L_ = pgSaw.localToWorld(V(-1.75, .15, 0)), R_ = pgSaw.localToWorld(V(1.75, .15, 0));
      P_.pos.set(L_.x, L_.y - .05, L_.z); yaw = -Math.PI / 2; girl.rotation.y = Math.PI / 2;
      if (friend) { fa.b.pos.set(R_.x, R_.y - .05, R_.z); fa.b.vel.set(0, 0, 0); fa.m.position.copy(fa.b.pos); fa.m.rotation.y = -Math.PI / 2; const up = Math.sin(t * 2.4) > 0; if (up !== CO.up && t > .5) { CO.up = up; coSay(up ? 'Down! ⬇' : 'Up! ⬆', 1); } } else { D_.pos.set(R_.x, R_.y, R_.z); D_.vel.set(0, 0, 0); } };
    setTimeout(() => g.speak(PG_EQ.seesaw.wee), 1200); ride = { f, len, end: () => { pgSaw.rotation.z = 0; if (CO.kind === 'ride') coEnd('Yay! Again? 🎈'); } }; }
  if (eq === 'gym') { len = 3.6; const st = V(68.9, BASE + 1, 75.5).add(POFF); f = t => { if (t < 1.6) { const k = ease(t / 1.6); P_.pos.set(st.x + k * 1.6, st.y + k * 2.15, st.z); } else if (t < 3) { P_.pos.copy(pgGym); if (t > 2 && t < 2.1) for (let i = 0; i < 10; i++) puff(V(pgGym.x, pgGym.y + 1.6, pgGym.z), 'spark'); } else { const k = (t - 3) / .6; P_.pos.set(pgGym.x + 1.4 * k, pgGym.y - 2.15 * k * k, pgGym.z); } };
    setTimeout(() => g.speak(PG_EQ.gym.wee), 2000); ride = { f, len }; }
  if (eq === 'sand') { len = 2.2; const spot = V(Math.min(79.6 + POFF.x, Math.max(74.4 + POFF.x, P_.pos.x)), BASE + 1, Math.min(77.6 + POFF.z, Math.max(74.4 + POFF.z, P_.pos.z))); f = t => { if (Math.random() < .25) puff(V(spot.x, spot.y + .2, spot.z), 'smoke'); };
    ride = { f, len, end: () => { const C = S.castles = S.castles || []; const cx = Math.floor(spot.x) + .5 - POFF.x, cz = Math.floor(spot.z) + .5 - POFF.z; if (!C.some(([a, b]) => Math.hypot(a - cx, b - cz) < .9)) { C.push([cx, cz]); if (C.length > 6) C.shift(); } g.save(); drawCastles(); g.speak(PG_EQ.sand.wee); for (let i = 0; i < 10; i++) puff(V(cx + POFF.x, BASE + 2, cz + POFF.z), 'spark'); } }; }
  ride.T = 0; ride.eq = eq;
}
function tickRide(dt) {
  if (!ride) return; ride.T += dt; P_.vel.set(0, 0, 0); ride.f(Math.min(ride.T, ride.len)); coRecord(); if (ride.eq === 'slide' || ride.eq === 'gym') girl.rotation.y = Math.PI / 2;
  if (ride.T >= ride.len) { const r = ride; ride = null; if (r.end) r.end(); P_.pos.y += .02; pgStamp(); }
}
function pgStamp() {
  const d = pgDay(); if (d.stamped || Object.keys(PG_EQ).some(k => !d.done[k])) return;
  d.stamped = 1; S.pg.st = (S.pg.st || 0) + 1; const full = S.pg.st >= 7; if (full) { S.pg.st = 0; g.give('emerald', 5); g.give('diamond', 2); } g.save(); paintHot(); sfx('ding');
  const n = full ? 7 : S.pg.st;
  g.openModal(`<div class="h2">🎫 놀이터 도장!</div><p style="font:400 18px Jua">오늘 놀이기구 5가지를 다 탔어요!</p>
    <div style="display:flex;gap:6px;justify-content:center;margin:8px 0">${Array.from({ length: 7 }, (_, i) => `<div style="width:42px;height:42px;border:3px solid #111;border-radius:50%;background:${i < n ? '#FFE14D' : '#fff'};font-size:24px;line-height:38px">${i < n ? '🛝' : ''}</div>`).join('')}</div>
    ${full ? '<p style="font:400 20px Jua;color:#E0A800">🎁 도장 7개 완성! 에메랄드 5 + 다이아 2</p>' : `<p class="note">도장 7개를 모으면 선물이 있어요 (${n}/7)</p>`}
    <div class="nav"><button class="bk g" id="psOk">좋아요 ▶</button></div>`);
  $('#psOk').onclick = () => g.closeModal();
}
function tickPlayground(dt) {
  if (!MEADOW || !EXT) return; tickRide(dt); tickKids(dt); tickCoPlay(dt);
  const rain = env().w === 'rain'; puddles.forEach(p => p.visible = rain);
}

// ───────── 👗 지오 꾸미기: 옷 · 머리 · 거울 ─────────
const CCOL = { red: 0xE5333D, pink: 0xFF8FB8, yellow: 0xFFD93D, green: 0x4CB84A, blue: 0x3F8FE0, purple: 0xB06BD8, white: 0xF4F1EA, black: 0x2B2B2B };
const CCOL_KO = { red: '빨강', pink: '분홍', yellow: '노랑', green: '초록', blue: '파랑', purple: '보라', white: '하양', black: '검정' };
const CLOTHES = {
  tshirt: { slot: 'top', en: 'T-shirt', ko: '티셔츠', cost: 2 }, hoodie: { slot: 'top', en: 'hoodie', ko: '후드티', cost: 2 }, sweater: { slot: 'top', en: 'sweater', ko: '스웨터', cost: 2 },
  skirt: { slot: 'bottom', en: 'skirt', ko: '치마', cost: 2 }, pants: { slot: 'bottom', en: 'pants', ko: '바지', cost: 2, pl: 1 }, shorts: { slot: 'bottom', en: 'shorts', ko: '반바지', cost: 2, pl: 1 },
  dress: { slot: 'dress', en: 'dress', ko: '원피스', cost: 3 },
  cap: { slot: 'hat', en: 'cap', ko: '야구모자', cost: 2 }, beret: { slot: 'hat', en: 'beret', ko: '베레모', cost: 2 }, sunhat: { slot: 'hat', en: 'sun hat', ko: '밀짚모자', cost: 2 },
  wizhat: { slot: 'hat', en: 'wizard hat', ko: '꼬깔모자', cost: 3 },
  wand: { slot: 'wand', en: 'wand', ko: '마법 지팡이', cost: 3 }, cape: { slot: 'cape', en: 'cape', ko: '망토', cost: 3 },
  glasses: { slot: 'glasses', en: 'glasses', ko: '안경', cost: 2, pl: 1 }, scarf: { slot: 'scarf', en: 'scarf', ko: '목도리', cost: 2 }, backpack: { slot: 'bag', en: 'backpack', ko: '가방', cost: 2 }
};
const HAIRS = { long: { en: 'long hair', ko: '긴 머리' }, short: { en: 'short hair', ko: '단발' }, ponytail: { en: 'a ponytail', ko: '포니테일' }, pigtails: { en: 'pigtails', ko: '양갈래' }, bun: { en: 'a bun', ko: '똥머리' }, braids: { en: 'braids', ko: '땋은 머리' } };
const HCOL = { brown: 0x5A3420, black: 0x1E1A18, blonde: 0xE8C35A, red: 0xB8452A, pink: 0xFF8FB8, purple: 0x9A5BD0, blue: 0x4F86E0, mint: 0x5FD3B0 };
const HCOL_KO = { brown: '갈색', black: '검정', blonde: '금발', red: '빨강', pink: '분홍', purple: '보라', blue: '파랑', mint: '민트' };
const cKey = id => id.split(':')[0], cCol = id => id.split(':')[1];
const clothEn = id => `${cCol(id)} ${CLOTHES[cKey(id)].en}`, clothKo = id => `${CCOL_KO[cCol(id)]} ${CLOTHES[cKey(id)].ko}`;
const aCloth = id => (CLOTHES[cKey(id)].pl ? '' : 'a ') + clothEn(id);
const hex = c => '#' + c.toString(16).padStart(6, '0');
const dark = c => new THREE.Color(c).multiplyScalar(.72).getHex();
function look() {
  if (!S.closet) S.closet = ['dress:purple', 'tshirt:white', 'skirt:purple'];
  if (!S.wear) S.wear = { dress: 'dress:purple' };
  if (!S.hair) S.hair = { s: 'long', c: 'brown' };
  return { wear: S.wear, hair: S.hair };
}
function wearWith(wear, id) {   // 옷 한 벌을 입힌 새 차림 (원피스 ↔ 위·아래는 함께 못 입어요)
  const w = Object.assign({}, wear), sl = CLOTHES[cKey(id)].slot, owned = S.closet || [];
  if (w[sl] === id && sl !== 'dress' && sl !== 'top' && sl !== 'bottom') { delete w[sl]; return w; }   // 모자·안경·목도리·가방은 한 번 더 누르면 벗기
  w[sl] = id;
  if (sl === 'dress') { delete w.top; delete w.bottom; }
  if (sl === 'top' || sl === 'bottom') { delete w.dress; if (!w.top) w.top = owned.find(x => cKey(x) === 'tshirt') || 'tshirt:white'; if (!w.bottom) w.bottom = owned.find(x => CLOTHES[cKey(x)].slot === 'bottom') || 'skirt:purple'; }
  return w;
}
// 지오(또는 가게 언니들) 모습을 차림대로 만들어요. root 안의 lookG만 바꿔서 위치·우비·들고 있는 물건은 그대로
function dressGirl(root, L) {
  if (root.userData.lookG) root.remove(root.userData.lookG);
  const G_ = new THREE.Group(), W = L.wear || {}, H = L.hair || { s: 'long', c: 'brown' }, add = (...m) => G_.add(...m);
  const hc = HCOL[H.c] != null ? HCOL[H.c] : HCOL.brown, hs = hex(hc), skinC = L.skin || 0xF6D2B0;
  const skin = lam(skinC), hair = lam(hc), shoe = lam(L.shoe || 0xE5533D), pinkT = lam(0xFF6FA0);
  const face = faceTexture(P => { P(hex(skinC), 0, 0, 16, 16); P(hs, 0, 0, 16, 4); if (H.s !== 'bun') P(hs, 0, 4, 3, 3); P('#2B1D14', 3, 7, 3, 3); P('#2B1D14', 10, 7, 3, 3); P('#fff', 3, 7, 1, 1); P('#fff', 10, 7, 1, 1); P('#FF9AA8', 2, 11, 2, 1); P('#FF9AA8', 12, 11, 2, 1); P('#D9606E', 6, 12, 4, 1); });
  const head = box(.5, .5, .5, [skin, skin, hair, skin, new THREE.MeshLambertMaterial({ map: face }), hair]); head.position.y = 1.45; add(head);
  const hb = (w, h, d, x, y, z, m = hair, rx = 0) => { const b = box(w, h, d, m); b.position.set(x, y, z); b.rotation.x = rx; add(b); return b; };
  if (H.s === 'long') hb(.54, .75, .2, 0, 1.35, -.2);
  if (H.s === 'short') { hb(.54, .4, .2, 0, 1.5, -.2); [-1, 1].forEach(sd => hb(.04, .34, .36, sd * .27, 1.47, -.04)); }
  if (H.s === 'ponytail') { hb(.54, .32, .14, 0, 1.55, -.21); hb(.16, .52, .16, 0, 1.4, -.38, hair, .35); hb(.18, .07, .18, 0, 1.64, -.32, pinkT); }
  if (H.s === 'pigtails') { hb(.54, .32, .14, 0, 1.55, -.21); [-1, 1].forEach(sd => { hb(.15, .46, .15, sd * .34, 1.32, -.08); hb(.17, .06, .17, sd * .34, 1.56, -.08, pinkT); }); }
  if (H.s === 'bun') { hb(.54, .36, .14, 0, 1.53, -.21); hb(.26, .22, .26, 0, 1.79, -.12); }
  if (H.s === 'braids') { hb(.54, .36, .14, 0, 1.53, -.21); [-1, 1].forEach(sd => { hb(.11, .62, .11, sd * .2, 1.2, .18); hb(.13, .06, .13, sd * .2, .88, .18, pinkT); }); }
  if (!W.hat && H.s !== 'ponytail' && H.s !== 'pigtails' && H.s !== 'braids') hb(.22, .14, .1, .18, 1.72, -.1, pinkT);   // 리본
  // 옷
  const top = W.dress || W.top || 'tshirt:white', topK = cKey(top), topC = CCOL[cCol(top)];
  const bot = W.dress ? null : (W.bottom || 'skirt:purple'), botK = bot && cKey(bot), botC = bot && CCOL[cCol(bot)];
  const tm = lam(topC);
  hb(.46, .45, .3, 0, 1.0, 0, tm);
  if (topK === 'hoodie') { hb(.42, .16, .14, 0, 1.2, -.2, lam(dark(topC))); hb(.28, .1, .02, 0, .88, .155, lam(dark(topC))); [-1, 1].forEach(sd => hb(.02, .16, .02, sd * .07, 1.08, .155, lam(0xFFFFFF))); }
  if (topK === 'sweater') { const st = lam(topC === CCOL.white ? 0xE5333D : 0xFFFFFF); hb(.465, .05, .305, 0, 1.06, 0, st); hb(.465, .05, .305, 0, .92, 0, st); hb(.3, .05, .31, 0, 1.21, 0, lam(dark(topC))); }
  if (topK === 'tshirt') hb(.16, .04, .305, 0, 1.21, 0, lam(dark(topC)));
  if (topK === 'dress') { hb(.3, .05, .305, 0, 1.21, 0, lam(0xFFFFFF)); hb(.58, .34, .42, 0, .66, 0, tm); hb(.585, .04, .425, 0, .52, 0, lam(0xFFFFFF)); }
  if (botK === 'skirt') hb(.58, .3, .4, 0, .68, 0, lam(botC));
  if (botK === 'pants' || botK === 'shorts') hb(.46, .2, .3, 0, .7, 0, lam(botC));
  const shortSleeve = topK === 'tshirt' || topK === 'dress';
  const mkArm = x => { const a = box(.14, .45, .14, tm); a.geometry.translate(0, -.18, 0); a.position.set(x, 1.18, 0); if (shortSleeve) { const lw = box(.145, .24, .145, skin); lw.position.y = -.3; a.add(lw); } else { const hd = box(.13, .07, .13, skin); hd.position.y = -.44; a.add(hd); } add(a); return a; };
  const armL = mkArm(-.32), armR = mkArm(.32);
  const legL = new THREE.Group(), legR = new THREE.Group();
  [legL, legR].forEach((Lg, i) => {
    const l = box(.16, .45, .16, botK === 'pants' ? lam(botC) : skin); l.position.y = -.22; const s = box(.2, .1, .24, shoe); s.position.set(0, -.47, .03); Lg.add(l, s);
    if (botK === 'shorts') { const sh = box(.17, .2, .17, lam(botC)); sh.position.y = -.08; Lg.add(sh); }
    Lg.position.set(i ? .12 : -.12, .52, 0); add(Lg);
  });
  // 모자 · 안경 · 목도리 · 가방
  if (W.hat) { const k = cKey(W.hat), c = CCOL[cCol(W.hat)];
    if (k === 'cap') { hb(.54, .16, .54, 0, 1.76, 0, lam(c)); hb(.48, .04, .28, 0, 1.7, .36, lam(dark(c))); }
    if (k === 'beret') { const b = hb(.6, .1, .58, 0, 1.73, -.02, lam(c)); b.rotation.z = .12; hb(.06, .07, .06, .02, 1.81, -.02, lam(dark(c))); }
    if (k === 'wizhat') { const cone = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 8), lam(c)); cone.position.y = 2.02; G_.add(cone); hb(.84, .05, .84, 0, 1.71, 0, lam(c)); hb(.1, .1, .03, 0, 1.92, .2, new THREE.MeshBasicMaterial({ color: 0xFFE14D })); }
    if (k === 'sunhat') { const sw = lam(0xE8C870); hb(.92, .04, .92, 0, 1.71, 0, sw); hb(.52, .18, .52, 0, 1.8, 0, sw); hb(.53, .06, .53, 0, 1.74, 0, lam(c)); } }
  if (W.glasses) { const fm = lam(CCOL[cCol(W.glasses)]), ln = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: .3 });
    [-1, 1].forEach(sd => { hb(.17, .13, .02, sd * .125, 1.45, .255, fm); hb(.12, .08, .01, sd * .125, 1.45, .268, ln); }); hb(.08, .03, .02, 0, 1.47, .255, fm); }
  if (W.scarf) { const c = CCOL[cCol(W.scarf)]; hb(.5, .1, .34, 0, 1.21, 0, lam(c)); hb(.1, .26, .05, .12, 1.06, .17, lam(c)); hb(.1, .04, .051, .12, .97, .17, lam(dark(c))); }
  if (W.cape) { const c = CCOL[cCol(W.cape)]; const cp = hb(.52, .86, .04, 0, .92, -.18, lam(c)); cp.rotation.x = -.08; hb(.5, .08, .34, 0, 1.22, 0, lam(dark(c))); }
  if (W.bag) { const c = CCOL[cCol(W.bag)]; hb(.38, .42, .16, 0, 1.0, -.24, lam(c)); hb(.26, .14, .02, 0, .88, -.325, lam(dark(c))); [-1, 1].forEach(sd => hb(.05, .4, .02, sd * .14, 1.0, .155, lam(dark(c)))); }
  if (W.wand) { const c = CCOL[cCol(W.wand)], st = box(.04, .04, .46, lam(0x5A3A1A)); st.position.set(0, -.42, .2); st.rotation.x = .4; const tp = box(.09, .09, .09, new THREE.MeshBasicMaterial({ color: c })); tp.position.set(0, -.34, .42); armR.add(st, tp); }
  root.add(G_); Object.assign(root.userData, { armL, armR, legL, legR, head, lookG: G_ });
  if (root === girl && heldMesh) armR.add(heldMesh);
  return root;
}
function redressGeo() { dressGirl(girl, look()); }
// 🪞 거울: 작은 3D 미리보기 (모달 안의 <canvas id="mirror">)
let mirR = null, mirS = null, mirCam = null, mirM = null, mirLook = null;
const mirrorHTML = (big) => `<canvas id="mirror" width="240" height="300" style="width:${big ? 200 : 150}px;height:${big ? 250 : 188}px;border:5px solid #C9A227;border-radius:100px 100px 14px 14px;background:linear-gradient(#F4ECFF,#DCEBFF);display:block;margin:0 auto"></canvas>`;
function mirrorShow(L) {
  mirLook = L; const cv = $('#mirror'); if (!cv) return;
  try {
    if (!mirR) {
      mirR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); mirR.setSize(240, 300); mirR.setClearColor(0x000000, 0); mirR.outputColorSpace = THREE.SRGBColorSpace;
      mirS = new THREE.Scene(); mirS.add(new THREE.AmbientLight(0xffffff, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(1, 2, 3); mirS.add(dl);
      mirCam = new THREE.PerspectiveCamera(30, 240 / 300, .1, 20); mirCam.position.set(0, 1.12, 4.1); mirCam.lookAt(0, .98, 0);
      mirM = new THREE.Group(); mirS.add(mirM);
    }
    dressGirl(mirM, L);
    if (cv.dataset.loop) return; cv.dataset.loop = '1';
    const t0 = performance.now(), ctx = cv.getContext('2d');
    const loop = () => { if (!cv.isConnected) return; mirM.rotation.y = Math.sin((performance.now() - t0) / 900) * .55; mirR.render(mirS, mirCam); ctx.clearRect(0, 0, 240, 300); ctx.drawImage(mirR.domElement, 0, 0); requestAnimationFrame(loop); };
    loop();
  } catch (e) { console.warn('mirror', e); }
}
// 옷 그림 (16×16 픽셀)
const clothIconC = {};
function clothIcon(id) {
  if (clothIconC[id]) return clothIconC[id];
  const k = cKey(id), c = hex(CCOL[cCol(id)]), d = hex(dark(CCOL[cCol(id)])), cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d');
  const P = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, O = '#2B2118';
  if (k === 'tshirt' || k === 'hoodie' || k === 'sweater') {
    P(O, 3, 2, 10, 13); P(O, 0, 3, 4, k === 'tshirt' ? 5 : 10); P(O, 12, 3, 4, k === 'tshirt' ? 5 : 10);
    P(c, 4, 3, 8, 11); P(c, 1, 4, 3, k === 'tshirt' ? 3 : 8); P(c, 12, 4, 3, k === 'tshirt' ? 3 : 8); P(d, 6, 3, 4, 1);
    if (k === 'hoodie') { P(d, 5, 2, 6, 2); P(d, 5, 10, 6, 2); P('#fff', 7, 4, 1, 3); P('#fff', 9, 4, 1, 3); }
    if (k === 'sweater') { P(c === '#f4f1ea' ? '#E5333D' : '#fff', 4, 7, 8, 1); P(c === '#f4f1ea' ? '#E5333D' : '#fff', 4, 10, 8, 1); }
  }
  if (k === 'dress') { P(O, 4, 1, 8, 7); P(O, 2, 7, 12, 9); P(c, 5, 2, 6, 6); P(c, 3, 8, 10, 7); P('#fff', 6, 2, 4, 1); P('#fff', 3, 14, 10, 1); }
  if (k === 'skirt') { P(O, 4, 3, 8, 3); P(O, 2, 5, 12, 9); P(c, 5, 4, 6, 2); P(c, 3, 6, 10, 7); P(d, 5, 4, 6, 1); }
  if (k === 'pants' || k === 'shorts') { const h = k === 'pants' ? 13 : 7; P(O, 3, 1, 10, 3); P(O, 3, 3, 4, h); P(O, 9, 3, 4, h); P(c, 4, 2, 8, 2); P(c, 4, 3, 2, h - 1); P(c, 10, 3, 2, h - 1); P(d, 4, 2, 8, 1); }
  if (k === 'cap') { P(O, 3, 5, 10, 6); P(O, 8, 10, 8, 3); P(c, 4, 6, 8, 4); P(d, 9, 10, 6, 2); P(d, 7, 5, 2, 1); }
  if (k === 'wizhat') { P(O, 6, 0, 4, 2); P(O, 4, 2, 8, 9); P(O, 1, 11, 14, 3); P(c, 7, 1, 2, 2); P(c, 5, 3, 6, 8); P(c, 2, 12, 12, 1); P('#FFE14D', 7, 6, 2, 2); }
  if (k === 'wand') { for (let i = 0; i < 11; i++) P('#5A3A1A', 3 + i, 13 - i, 2, 2); P(c, 11, 1, 4, 4); P('#fff', 12, 2, 1, 1); }
  if (k === 'cape') { P(O, 3, 1, 10, 14); P(c, 4, 2, 8, 12); P(d, 4, 2, 8, 2); P('#FFE14D', 7, 3, 2, 2); }
  if (k === 'beret') { P(O, 1, 7, 14, 5); P(c, 2, 8, 12, 3); P(d, 7, 5, 2, 2); }
  if (k === 'sunhat') { P(O, 0, 9, 16, 3); P(O, 4, 4, 8, 6); P('#E8C870', 1, 10, 14, 1); P('#E8C870', 5, 5, 6, 4); P(c, 5, 8, 6, 1); }
  if (k === 'glasses') { P(c, 1, 6, 6, 5); P(c, 9, 6, 6, 5); P('#CFEFFF', 2, 7, 4, 3); P('#CFEFFF', 10, 7, 4, 3); P(c, 7, 7, 2, 1); }
  if (k === 'scarf') { P(O, 1, 4, 14, 5); P(O, 9, 8, 4, 7); P(c, 2, 5, 12, 3); P(c, 10, 8, 2, 6); P(d, 10, 13, 2, 1); }
  if (k === 'backpack') { P(O, 3, 2, 10, 13); P(c, 4, 3, 8, 11); P(d, 5, 9, 6, 4); P(d, 6, 1, 4, 2); }
  return clothIconC[id] = cv.toDataURL();
}
const clothImg = (id, sz = 44) => `<img src="${clothIcon(id)}" style="width:${sz}px;height:${sz}px;image-rendering:pixelated">`;
const passMis = () => { const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); hud(); };
const espeak = t => g.speak(t, false, 'emma_'), mspeak2 = t => g.speak(t, false, 'mia_');
function talkStep(who, line, say_, en, then, back) {   // 언니가 말하고 → 지오가 영어로 대답
  (who === 'Emma' ? espeak : mspeak2)(line);
  g.openModal(`<div class="h2">${who === 'Emma' ? '👗' : '💇'} ${who}</div>${say_ || ''}<p style="font:400 20px Jua">${who}: "${g.esc(line)}"</p><div id="tsBox"></div>`);
  if (window.__mirLook) mirrorShow(window.__mirLook);
  g.sayBox($('#tsBox'), { en, ko: '', pron: '', id: 'fashion' }, { free: true, nextLabel: '◀ 이전', skip: back, pass: () => { passMis(); then(); } });
}
// 👗 Emma's Closet
let pickC = null;
function shopEmma(pre) {
  const L = look(); if (pre) pickC = pre; espeak("Welcome to Emma's Closet!");
  const sel = pickC, k = sel && cKey(sel), prev = sel ? { wear: wearWith(L.wear, sel), hair: L.hair } : L;
  const groups = [['👚 윗옷', ['tshirt', 'hoodie', 'sweater']], ['👖 아래옷', ['skirt', 'pants', 'shorts']], ['👗 원피스', ['dress']], ['🎩 모자', ['cap', 'beret', 'sunhat']], ['✨ 소품', ['glasses', 'scarf', 'backpack']]];
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">👗 Emma's Closet</div><p class="note">💎 에메랄드 ${S.inv.emerald || 0} · 마음에 드는 옷을 고르고 색을 골라요</p>
    <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;justify-content:center">
      <div>${mirrorHTML()}<p style="font:400 16px Jua;margin:4px 0">${sel ? `${clothImg(sel, 28)} ${g.esc(clothEn(sel))}` : '🪞 지금 내 모습'}</p></div>
      <div style="flex:1;min-width:250px;text-align:left">${groups.map(([t, ks]) => `<div style="font:400 15px Jua;margin-top:4px">${t}</div><div style="display:flex;gap:4px;flex-wrap:wrap">${ks.map(kk => `<button class="bk ${k === kk ? 'y' : ''}" data-ck="${kk}" style="min-height:54px;padding:2px 6px;font:400 13px Jua">${clothImg(kk + ':' + (k === kk ? cCol(sel) : 'pink'), 30)}<br>${CLOTHES[kk].ko}</button>`).join('')}</div>`).join('')}
      ${k ? `<div style="font:400 15px Jua;margin-top:6px">🎨 색깔 · ${CLOTHES[k].ko} 💎${CLOTHES[k].cost}</div><div style="display:flex;gap:4px;flex-wrap:wrap">${Object.keys(CCOL).map(c => `<button data-cc="${c}" title="${c}" style="width:38px;height:38px;border:${cCol(sel) === c ? '4px solid #111' : '2px solid #555'};background:${hex(CCOL[c])};border-radius:8px;position:relative">${S.closet.includes(k + ':' + c) ? '<span style="position:absolute;right:-4px;top:-8px;font-size:14px">✅</span>' : ''}</button>`).join('')}</div>` : ''}</div></div>
    <div class="nav"><button class="bk" id="fsMine">🚪 내 옷 갈아입기</button>${sel ? (S.closet.includes(sel) ? '<button class="bk g" id="fsWear">✅ 있는 옷 · 입기 ▶</button>' : '<button class="bk g" id="fsTry">🗣 입어 볼래요 ▶</button>') : ''}</div>`);
  mirrorShow(prev);
  document.querySelector('#box [data-c]').onclick = () => { pickC = null; g.closeModal(); };
  document.querySelectorAll('#box [data-ck]').forEach(b => b.onclick = () => { const kk = b.dataset.ck; pickC = kk + ':' + (k === kk ? cCol(sel) : 'pink'); g.speak(CLOTHES[kk].en); shopEmma(); });
  document.querySelectorAll('#box [data-cc]').forEach(b => b.onclick = () => { pickC = k + ':' + b.dataset.cc; g.speak(b.dataset.cc); shopEmma(); });
  $('#fsMine').onclick = () => wardrobeMenu(() => shopEmma());
  if ($('#fsWear')) $('#fsWear').onclick = () => wardrobeMenu(() => shopEmma(), sel);
  if ($('#fsTry')) $('#fsTry').onclick = () => tryOn(sel);
}
function tryOn(id) {
  const L = look(), prev = { wear: wearWith(L.wear, id), hair: L.hair }, cost = CLOTHES[cKey(id)].cost; window.__mirLook = null;
  g.openModal(`<div class="h2">🗣 Emma에게 말해요</div>${clothImg(id, 64)}<div id="toBox"></div>`);
  g.sayBox($('#toBox'), { en: `Can I try on the ${clothEn(id)}?`, ko: '', pron: '', id: 'fashion' }, { free: true, nextLabel: '◀ 다른 옷', skip: () => shopEmma(), pass: () => {
    passMis(); window.__mirLook = prev; sfx('pop');
    talkStep('Emma', 'It looks great on you!', mirrorHTML(true), 'How much is it?', () => {
      window.__mirLook = prev;
      talkStep('Emma', `It's ${NUMW[cost]} emeralds.`, mirrorHTML(true), "I'll take it!", () => buyCloth(id), () => shopEmma());
    }, () => shopEmma());
  } });
}
function buyCloth(id) {
  window.__mirLook = null; const cost = CLOTHES[cKey(id)].cost;
  if ((S.inv.emerald || 0) < cost) { espeak('Oh no! You need more emeralds.'); return g.openModal(`<div class="h2">👗 Emma</div><div class="en" style="font-size:24px">"Oh no! You need more emeralds."</div><p class="note">💎 ${S.inv.emerald || 0} / ${cost} · 마을 사람 부탁을 들어주면 에메랄드를 받아요</p><div class="nav"><button class="bk" id="byBack">◀ 이전</button></div>`), $('#byBack').onclick = () => shopEmma(); }
  S.inv.emerald -= cost; S.closet.push(id); const first = !S.gotWardrobe; if (first) { S.gotWardrobe = 1; g.give('wardrobe', 1); } did('buy'); g.save(); paintHot(); hud(); sfx('ding'); fenceDirty = true;
  const line = first ? 'Thank you! Here is a wardrobe for your clothes!' : 'Thank you! Enjoy your new clothes!'; espeak(line);
  g.openModal(`<div class="h2">🛍 샀어요!</div>${clothImg(id, 80)}<p style="font:400 22px Jua">${g.esc(clothKo(id))} → 🚪 옷장에 걸었어요</p><p style="font:400 18px Jua">Emma: "${g.esc(line)}"</p>
    ${first ? `<p style="font:400 18px Jua;color:#8A4A10">🎁 옷장을 선물 받았어요! 🎒 가방에서 꺼내 집에 놓아요</p>` : ''}
    <div class="nav"><button class="bk" id="byMore">◀ 더 둘러보기</button><button class="bk g" id="byWear">👗 지금 입기 ▶</button></div>`);
  $('#byMore').onclick = () => shopEmma(); $('#byWear').onclick = () => wardrobeMenu(() => shopEmma(), id);
}
// 🚪 옷장: 산 옷이 걸려 있어요. 골라 입고 영어로 말하기
function wardrobeMenu(back, pre) {
  const L = look(); let W = Object.assign({}, L.wear), last = null;
  if (pre) { W = wearWith(W, pre); last = pre; }
  const paint = () => {
    const items = S.closet.slice().sort((a, b) => Object.keys(CLOTHES).indexOf(cKey(a)) - Object.keys(CLOTHES).indexOf(cKey(b)));
    const on = id => Object.values(W).includes(id);
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🚪 지오의 옷장</div>
      <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;justify-content:center"><div>${mirrorHTML()}</div>
      <div style="flex:1;min-width:240px"><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;background:#8A6234;border:4px solid #4A2F14;padding:8px 6px;border-top:8px solid #4A2F14">${items.map(id => `<button data-wi="${id}" style="width:62px;min-height:66px;border:${on(id) ? '4px solid #FFE14D' : '2px solid #4A2F14'};background:${on(id) ? '#FFF8E0' : '#F4E6CC'};border-radius:6px;font:400 11px Jua;padding:2px">${clothImg(id, 36)}<br>${g.esc(clothKo(id))}</button>`).join('')}</div>
      <p class="note">옷을 눌러 골라요. 모자·안경·목도리·가방은 한 번 더 누르면 벗어요</p></div></div>
      <div class="nav">${back ? '<button class="bk" id="wdBack">◀ 이전</button>' : ''}<button class="bk g" id="wdOk">✨ 이렇게 입을래요 ▶</button></div>`);
    mirrorShow({ wear: W, hair: L.hair });
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); if ($('#wdBack')) $('#wdBack').onclick = back;
    document.querySelectorAll('#box [data-wi]').forEach(b => b.onclick = () => { const id = b.dataset.wi; W = wearWith(W, id); last = Object.values(W).includes(id) ? id : last; g.speak(clothEn(id)); paint(); });
    $('#wdOk').onclick = () => {
      if (JSON.stringify(W) === JSON.stringify(L.wear) || !last) { g.closeModal(); return; }
      g.openModal(`<div class="h2">🪞 거울 앞에서 말해요</div>${mirrorHTML(true)}<div id="wdBox"></div>`); mirrorShow({ wear: W, hair: L.hair });
      g.sayBox($('#wdBox'), { en: `I'm wearing ${aCloth(last)}.`, ko: '', pron: '', id: 'fashion' }, { free: true, nextLabel: '◀ 다시 고르기', skip: paint, pass: () => {
        passMis(); S.wear = W; dinc('wear'); g.save(); redressGeo(); g.closeModal(); sfx('ding');
        for (let i = 0; i < 14; i++) puff(new THREE.Vector3(P_.pos.x + (Math.random() - .5), P_.pos.y + .3 + Math.random() * 1.5, P_.pos.z + (Math.random() - .5)), 'spark');
        setTimeout(() => { dspeak('You look great!'); dogSay('You look great! 예뻐! 💕'); }, 500);
      } });
    };
  };
  paint();
}
// 💇 Mia's Salon: 머리 모양 · 색 (하루 첫 번째는 무료, 그다음은 💎2)
function salonMenu() {
  const L = look(), free = g.day().salon !== 1; let s = L.hair.s, c = L.hair.c; mspeak2("Welcome to Mia's Salon!");
  const paint = () => {
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">💇 Mia's Salon</div><p class="note">${free ? '🎁 오늘 첫 머리는 무료!' : `💎 2 (에메랄드 ${S.inv.emerald || 0})`}</p>
      <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;justify-content:center"><div>${mirrorHTML()}</div>
      <div style="flex:1;min-width:240px;text-align:left"><div style="font:400 15px Jua">✂ 머리 모양</div><div style="display:flex;gap:4px;flex-wrap:wrap">${Object.keys(HAIRS).map(k => `<button class="bk ${s === k ? 'y' : ''}" data-hs="${k}" style="min-height:40px;padding:2px 8px;font:400 15px Jua">${HAIRS[k].ko}</button>`).join('')}</div>
      <div style="font:400 15px Jua;margin-top:6px">🎨 머리 색</div><div style="display:flex;gap:4px;flex-wrap:wrap">${Object.keys(HCOL).map(k => `<button data-hc="${k}" title="${k}" style="width:40px;height:40px;border:${c === k ? '4px solid #111' : '2px solid #555'};background:${hex(HCOL[k])};border-radius:20px"></button>`).join('')}</div></div></div>
      <div class="nav"><button class="bk g" id="slGo">🗣 이렇게 해 주세요 ▶</button></div>`);
    mirrorShow({ wear: L.wear, hair: { s, c } });
    document.querySelector('#box [data-c]').onclick = () => g.closeModal();
    document.querySelectorAll('#box [data-hs]').forEach(b => b.onclick = () => { s = b.dataset.hs; g.speak(HAIRS[s].en.replace(/^a /, '')); paint(); });
    document.querySelectorAll('#box [data-hc]').forEach(b => b.onclick = () => { c = b.dataset.hc; g.speak(c); paint(); });
    $('#slGo').onclick = () => {
      if (s === L.hair.s && c === L.hair.c) return g.toast('머리 모양이나 색을 골라 봐요 ✂');
      if (!free && (S.inv.emerald || 0) < 2) { mspeak2('Oh no! You need two emeralds.'); return g.toast('💎 에메랄드 2개가 필요해요'); }
      const nh = { s, c }, steps = [];
      if (s !== L.hair.s) steps.push({ en: `I want ${HAIRS[s].en}, please.`, mia: 'Sure! Have a seat.' });
      if (c !== L.hair.c) steps.push({ en: `Can you make it ${c}?`, mia: 'Of course!' });
      let i = 0; window.__mirLook = null;
      const next = () => {
        if (i >= steps.length) return finish();
        const st = steps[i];
        g.openModal(`<div class="h2">🗣 Mia에게 말해요</div><div id="slBox"></div>`);
        g.sayBox($('#slBox'), { en: st.en, ko: '', pron: '', id: 'fashion' }, { free: true, nextLabel: '◀ 이전', skip: paint, pass: () => { passMis(); mspeak2(st.mia); i++; g.toast(`Mia: "${st.mia}" ✂`); setTimeout(next, 900); } });
      };
      const finish = () => {
        sfx('pop'); setTimeout(() => sfx('pop'), 250); setTimeout(() => sfx('ding'), 600);
        const done_ = () => {
          S.hair = nh; dinc('hair'); g.save(); redressGeo(); hud(); mspeak2('Ta-da! You look beautiful!');
          g.openModal(`<div class="h2">✨ Ta-da!</div>${mirrorHTML(true)}<p style="font:400 20px Jua">Mia: "Ta-da! You look beautiful!"</p><p>${HAIRS[s].ko} · ${HCOL_KO[c]}</p><div class="nav"><button class="bk g" id="slOk">고마워요! ▶</button></div>`);
          mirrorShow(look()); $('#slOk').onclick = () => { g.closeModal(); setTimeout(() => { dspeak('You look great!'); dogSay('You look great! 💕'); }, 300); };
          for (let k = 0; k < 16; k++) puff(new THREE.Vector3(P_.pos.x + (Math.random() - .5), P_.pos.y + 1.2 + Math.random() * .8, P_.pos.z + (Math.random() - .5)), 'spark');
        };
        if (free) { g.day().salon = 1; g.save(); return done_(); }
        talkStep('Mia', "That's two emeralds.", '', 'Here you are!', () => { S.inv.emerald -= 2; paintHot(); done_(); }, () => g.closeModal());
      };
      next();
    };
  };
  paint();
}
// 🛍 패션 거리 (초원 북서쪽): 땅을 그 자리에서만 평평하게 고르고 가게 두 채
const FASHION = { id: 'fashion', name: '🛍 패션 거리', x: 27, z: 29, r: 11 };
const FROT = {};   // 가게 의자 방향
function genFashion() {
  const Y = BASE + 1, seg = [37, 33, 46, 46];
  for (let x = 4; x <= 52; x++) for (let z = 4; z <= 52; z++) {
    const ox = Math.max(15 - x, x - 39, 0), oz = Math.max(15 - z, z - 37, 0), d = Math.hypot(ox, oz), dp = segDist(x, z, seg);
    const w = Math.min(Math.max(0, Math.min(1, d / 6)), Math.max(0, Math.min(1, (dp - 1.5) / 4))); if (w >= 1) continue;
    const h = height(x, z), t = Math.round(BASE + (h - BASE) * w);
    for (let y = t + 1; y < SY; y++) if (get(x, y, z)) setRaw(x, y, z, 0);
    if (t < h) setRaw(x, t, z, B.grass);
    HCACHE[x + z * SX] = t;
    if (dp < 1.3 && t === BASE) setRaw(x, t, z, B.dirt);
  }
  for (let x = 4; x <= 52; x++) for (let z = 4; z <= 52; z++) for (let y = BASE + 1; y < SY; y++) if (get(x, y, z) === B.leaves) { let ok = false; for (let dx = -2; dx <= 2 && !ok; dx++) for (let dz = -2; dz <= 2 && !ok; dz++) for (let dy = -3; dy <= 0 && !ok; dy++) if (get(x + dx, y + dy, z + dz) === B.log) ok = true; if (!ok) setRaw(x, y, z, 0); }   // 잘린 나무의 떠 있는 잎 치우기
  // 광장
  for (let x = 16; x <= 38; x++) for (let z = 26; z <= 36; z++) setRaw(x, BASE, z, (x + z) % 2 ? B.cobble : B.stone);
  for (let x = 21; x <= 33; x++) for (let z = 29; z <= 33; z++) if ((x === 21 || x === 33 || z === 29 || z === 33)) setRaw(x, Y, z, B.leaves);
  for (let x = 22; x <= 32; x++) for (let z = 30; z <= 32; z++) setRaw(x, BASE, z, B.grass);
  [[17, 27], [37, 27], [17, 36], [37, 36]].forEach(([x, z]) => { setRaw(x, Y, z, B.log); setRaw(x, Y + 1, z, B.log); setRaw(x, Y + 2, z, B.torch); });
  const shop = (x0, x1, wall, roofA, door) => {
    for (let x = x0; x <= x1; x++) for (let z = 17; z <= 24; z++) {
      setRaw(x, BASE, z, B.wood); const edge = x === x0 || x === x1 || z === 17 || z === 24;
      for (let y = Y; y <= Y + 3; y++) setRaw(x, y, z, edge ? (y === Y + 3 ? roofA : wall) : 0);
    }
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = 16; z <= 25; z++) setRaw(x, Y + 4, z, (x - x0) % 2 ? roofA : B.wool);
    door.forEach(x => { setRaw(x, Y, 24, 0); setRaw(x, Y + 1, 24, 0); });
  };
  // 👗 Emma's Closet (x17~26)
  shop(17, 26, B.wool, B.wool_r, [21, 22]);
  [18, 19, 25].forEach(x => setRaw(x, Y + 1, 24, B.glass)); setRaw(26, Y, 20, B.glass); setRaw(26, Y + 1, 20, B.glass); setRaw(26, Y, 21, B.glass); setRaw(26, Y + 1, 21, B.glass);
  for (let x = 18; x <= 25; x++) setRaw(x, Y + 2, 18, B.log);   // 옷걸이 봉
  setRaw(18, Y + 2, 23, B.lamp); setRaw(25, Y + 2, 23, B.lamp);
  // 💇 Mia's Salon (x29~37)
  shop(29, 37, B.wool_b, B.wool_b, [33]);
  [30, 31, 35, 36].forEach(x => setRaw(x, Y + 1, 24, B.glass)); [31, 35].forEach(x => { setRaw(x, Y + 1, 17, B.glass); setRaw(x, Y + 2, 17, B.glass); });
  [31, 35].forEach(x => { setRaw(x, Y, 18, B.chair); FROT[fkey(x, Y, 18)] = 2; });
  setRaw(30, Y + 2, 22, B.lamp); setRaw(36, Y + 2, 22, B.lamp);
  for (let y = Y; y <= Y + 2; y++) setRaw(28, y, 25, [B.wool_r, B.wool, B.wool_b][y - Y]);   // 미용실 기둥
}
const fashionHit = []; let emmaG = null, miaG = null;
function initFashion() {
  const Y = BASE + 1;
  const npc = (L, name, ko, x, z, ry) => { const m = new THREE.Group(); dressGirl(m, L); m.position.set(x, Y, z); m.rotation.y = ry; scene.add(m); const lab = makeLabel(`${ko} ${name}`); lab.position.set(x, Y + 2.35, z); scene.add(lab); m.traverse(o => { if (o.isMesh) { o.userData.fs = name; fashionHit.push(o); } }); return m; };
  if (!goneK('emma')) emmaG = npc({ wear: { dress: 'dress:pink', glasses: 'glasses:black' }, hair: { s: 'bun', c: 'blonde' }, skin: 0xF1C7A0, shoe: 0x2B2B2B }, 'Emma', '👗 옷가게', 23.5, 21.5, 0);
  if (!goneK('mia')) miaG = npc({ wear: { top: 'sweater:purple', bottom: 'pants:black', scarf: 'scarf:yellow' }, hair: { s: 'ponytail', c: 'pink' }, skin: 0xE8B890, shoe: 0xFFFFFF }, 'Mia', '💇 미용사', 33.5, 20.5, 0);
  // 옷걸이에 걸린 옷 (누르면 그 옷을 골라요)
  if (!goneK('emma')) ['tshirt:red', 'hoodie:blue', 'sweater:yellow', 'dress:pink', 'skirt:purple', 'pants:blue', 'cap:green', 'backpack:red'].forEach((id, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), new THREE.MeshBasicMaterial({ map: texOf(clothIcon(id)), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    m.position.set(18.5 + i, Y + 1.45, 18.75); m.userData.fs = 'cloth:' + id; scene.add(m); fashionHit.push(m);
  });
  [...(goneK('emma') ? [] : [["👗 Emma's Closet", 21.5, Y + 6, 20.5]]), ...(goneK('mia') ? [] : [["💇 Mia's Salon", 33, Y + 6, 20.5]]), ['🛍 패션 거리 · Fashion Street', 27.5, Y + 3.2, 31.5]].forEach(([t, x, y, z]) => { const l = makeLabel(t); l.position.set(x, y, z); scene.add(l); });
  { const dx = FASHION.x - CX, dz = FASHION.z - CZ, d = Math.hypot(dx, dz), px = CX + dx / d * 16, pz = CZ + dz / d * 16; const lab = makeLabel(`➡ ${FASHION.name}`); lab.position.set(px + .5, height(Math.round(px), Math.round(pz)) + 2.4, pz + .5); scene.add(lab); }
}
function hitFashion() { if (!fashionHit.length) return null; const hs = ray.intersectObjects(fashionHit, false); if (!hs.length) return null; const bh = pick(); if (bh && bh.t < hs[0].distance - .3) return null; return hs[0].object.userData.fs; }
function fashionTap(f) {
  if (ghostOn() && (f === 'Mia' || f === 'Emma')) return ghostWho(t => say(f + ': ' + t));
  const inEmma = P_.pos.x > 16 && P_.pos.x < 27.5 && P_.pos.z > 16 && P_.pos.z < 27, inMia = P_.pos.x > 28 && P_.pos.x < 38.5 && P_.pos.z > 16 && P_.pos.z < 27;
  if (f === 'Mia') return inMia ? salonMenu() : say('미용실 안으로 들어가자! 💇');
  if (!inEmma) return say('옷가게 안으로 들어가자! 👗');
  if (f.startsWith('cloth:')) return shopEmma(f.slice(6));
  shopEmma();
}

// ───────── 🧪 부모 체험판 도구 ─────────
function testBanner() {
  if (!g.TEST || $('#testBan')) return;
  const b = document.createElement('div'); b.id = 'testBan'; b.textContent = '🧪 부모 체험판 · 지오 기록과 따로 저장돼요';
  b.style.cssText = 'position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:6;background:#3A8FD8;color:#fff;border:3px solid #111;padding:2px 12px;font:400 15px Jua,sans-serif;pointer-events:none;opacity:.9';
  document.body.appendChild(b);
}
function testPanel() {
  const J = jen(), row = (t, btns) => `<div style="margin:8px 0"><b>${t}</b><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${btns}</div></div>`, bt = (id, l, c = '') => `<button class="bk ${c}" data-t="${id}" style="min-height:40px;font-size:16px;padding:4px 10px">${l}</button>`;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🧪 체험판 도구</div>
    <p class="note">재료·에메랄드는 없어도 있는 것처럼(99개) 진행돼요. 도구는 다이아, 시간 제한·체크인·훈련장 없음.</p>
    <div style="text-align:left;max-height:58vh;overflow:auto">
    ${row('🌙 시간', bt('t_dawn', '🌅 아침') + bt('t_day', '🌤 낮') + bt('t_dusk', '🌇 노을') + bt('t_night', '🌙 밤'))}
    ${row('🌦 날씨', bt('w_sunny', '☀️ 맑음') + bt('w_cloudy', '☁️ 흐림') + bt('w_rain', '🌧 비') + bt('w_snow', '❄️ 눈') + bt('w_rainbow', '🌈 무지개') + bt('w_pile', '❄️ 눈 쌓기'))}
    ${row('🌻 해바라기 마을 · 제니', bt('j_go', '🗺 마을로 가기', 'g') + bt('j_next', '🔨 다음 단계 짓기') + bt('j_all', '🏡 마을 완성') + bt('j_heart', '💛 하트 +1') + bt('j_talk', '🗣 오늘 대화 다시') + `<span class="note">💛 ${J ? jHearts() : 0}/5 · 단계 ${J ? J.built : 0}/${JSTAGE.length}</span>`)}
    ${row('🐷 보너스 · 🍀 행운', bt('b_rev', '🎉 보너스 타임 화면') + bt('b_clover', '🍀 황금 클로버 나타나기') + bt('b_surprise', '🎉 깜짝 보너스 게임 화면') + bt('e_test', '📝 영어 테스트 해 보기') + bt('e_reset', '📝 테스트 처음부터'))}
    ${row('🛍 패션 거리 · 🎈 놀이 동네', bt('f_go', '👗 패션 거리로 가기', 'g') + (EXT ? bt('p_go', '🛝 놀이터로 가기', 'g') : ''))}
    ${row('🌍 지역 · 🔮 마법', bt('r_magic', '✨ 마법 마을로 바로 가기') + bt('r_home', '🌾 초원으로 바로 가기') + bt('r_lv', '🔮 마법 레벨 +1') + bt('r_spells', '📖 주문 모두 배우기') + bt('r_mana', '🔮 마나 채우기') + bt('r_bt', '🐞 마법 곤충 +5') + bt('r_cat', '🐛 애벌레 +1') + bt('r_day', '🫙 병 하루 지나기') + bt('r_pot', '🧪 물약 수업 다시') + bt('r_owl', '🦉 편지 다시 받기') + bt('r_th', '🗝 보물찾기 다시') + bt('r_egg', '🥚 용의 알 받기') + bt('r_drg', '🐉 용 +3일 자라기') + bt('r_map', '🗺 지도 조각 +4'))}
    ${row('💡 도움말', bt('h_reset', '💡 팁 처음부터 다시 보기'))}
    ${row('✨ 룽지의 마법', bt('m_learn', S.rungjiMagic ? '✔ 룽지가 마법을 배웠어요 (끄기)' : '✨ 룽지 마법 배우기 (미리 보기)') + bt('m_now', '💬 지금 룽지가 말 걸기'))}
    ${row('🗂 체험판', bt('x_reset', '🔄 체험판 처음부터', 'r') + bt('x_exit', '↩ 지오 화면으로'))}
    </div><div class="nav"><button class="bk g" id="tsOk">닫기 ▶</button></div>`);
  const close = () => g.closeModal(); document.querySelector('#box [data-c]').onclick = close; $('#tsOk').onclick = close;
  const A = {
    t_dawn: () => window.__w.setEnv(.03), t_day: () => window.__w.setEnv(.3), t_dusk: () => window.__w.setEnv(.73), t_night: () => window.__w.setEnv(.88),
    w_sunny: () => { env().rainbow = 0; window.__w.setEnv(env().t, 'sunny'); }, w_cloudy: () => window.__w.setEnv(env().t, 'cloudy'), w_rain: () => window.__w.setEnv(env().t, 'rain'), w_snow: () => window.__w.setEnv(env().t, 'snow'), w_pile: () => { env().snow = .85; window.__w.setEnv(env().t, 'snow'); }, w_rainbow: () => { env().rainbow = 1; window.__w.setEnv(.1, 'sunny'); },
    p_go: () => { if (!EXT) return; P_.pos.set(48.5, BASE + 1.01, 130.5); D_.pos.set(49.5, BASE + 1.01, 131.5); yaw = 0; },
    f_go: () => { P_.pos.set(27.5, BASE + 1.01, 27.5); D_.pos.set(28.5, BASE + 1.01, 28.5); yaw = 0; },
    j_go: () => { jenUnlock(); P_.pos.set(JC.x + .5, groundY(JC.x, JC.z + 5) + .01, JC.z + 5.5); D_.pos.set(JC.x + 1.5, P_.pos.y, JC.z + 5.5); yaw = 0; },
    j_next: () => { jenUnlock(); jenQuota().n = 0; jenCatchUp(); g.toast('제니가 오늘 2부분을 더 지어요. 마을에 가면 눈앞에서 지어요'); },
    j_all: () => { jenUnlock(); jenBuildAll(); },
    j_heart: () => { jenUnlock(); const nx = HEARTS[jHearts()]; if (nx != null) jen().xp = nx; jen().met = 1; g.save(); jenLabels(); g.toast(`💛 하트 ${jHearts()}개 · 제니를 누르면 이벤트가 나와요`); },
    j_talk: () => { jenUnlock(); jen().talk = ''; jen().gift = ''; jen().help = ''; g.save(); },
    b_rev: () => { const d = g.day(); d.wMis = Math.max(d.wMis || 0, 10); g.save(); setTimeout(bonusReveal, 50); return true; },
    b_clover: () => { g.day().luckPend = 5; luckAge = 181; luckArm = false; },
    e_test: () => { setTimeout(() => g.etest.run(() => { hud(); }), 50); return true; }, e_reset: () => { delete g.day().etest; g.save(); g.toast('테스트를 처음부터 볼 수 있어요'); },
    b_surprise: () => { setTimeout(() => { g.openModal(`<div class="h2" style="font-size:32px">🎉 깜짝 보너스 게임!</div><div style="font:400 60px Jua">🍀</div><p style="font:400 22px Jua">오늘 정말 잘해서 행운이 찾아왔어요!<br><b style="color:#E0A800;font-size:34px">+5분</b></p><p class="note">(체험판 미리 보기: 지오 게임이 끝난 뒤 리모컨으로 행운을 보내면 이 화면이 떠요)</p><div class="nav"><button class="bk g" id="lkGo">▶ 더 놀기!</button></div>`); $('#lkGo').onclick = () => g.closeModal(); }, 50); return true; },
    m_learn: () => { S.rungjiMagic = S.rungjiMagic ? 0 : 1; g.save(); g.toast(S.rungjiMagic ? '✨ 이제 룽지를 안 누르면 마법 공간이 생겨요' : '마법 배우기 전 상태 (가로막기)'); },
    m_now: () => { const d = g.day(); d.life = {}; lifeMoment('eat'); },
    r_magic: () => { travel('magic'); return true; }, r_home: () => { travel('meadow'); return true; }, r_lv: () => { const nx = MG_LV[mgLevel()]; if (nx != null) mgXP(nx - mg().xp, '체험판'); }, r_spells: () => { SPELLS.forEach(s_ => mg().sp[s_.id] = 1); g.save(); }, r_mana: () => { mg().mana = manaMax(); g.save(); }, r_bt: () => { mg().bt = (mg().bt || 0) + 5; g.save(); }, r_cat: () => { g.give('caterpillar', 1); if (!S.gotJar) { S.gotJar = 1; g.give('bugjar', 1); } g.save(); }, r_egg: () => { mg().dragon = { got: g.addDays(today(), -1) }; g.save(); return true; }, r_drg: () => { const D = mg().dragon; if (D && D.hatch) { D.hatch = g.addDays(D.hatch, -3); g.save(); return true; } }, r_th: () => { delete mg().th; g.save(); placeThChest(); }, r_map: () => { mg().mapP = (mg().mapP || 0) + 4; g.save(); drawX(); }, r_pot: () => { delete mg().pot; g.save(); }, r_owl: () => { S.letters = (S.letters || []).filter(l => l.d !== today()); owlWait = 1; g.save(); }, r_day: () => { Object.values(S.jars || {}).forEach(j => j.d = g.addDays ? g.addDays(j.d, -1) : j.d); g.save(); fenceDirty = true; },
    h_reset: () => { S.tipN = {}; S.did = {}; g.save(); g.toast('💡 팁을 처음부터 다시 보여줘요'); },
    x_reset: () => { if (!confirm('체험판만 처음부터 다시 할까요? (지오 기록은 그대로예요)')) return true; g.resetAllTest(); location.reload(); return true; },
    x_exit: () => { location.href = location.pathname; return true; }
  };
  document.querySelectorAll('#box [data-t]').forEach(b => b.onclick = () => { const keep = A[b.dataset.t](); hud(); if (!keep) close(); });
}

// ───────── 💡 도움말 말풍선 ─────────
// 상황에 맞는 팁이 위쪽 카드로 떠요. 해내면 ✅ 하고 다시 안 나와요. 같은 팁은 최대 3번. 부모설정에서 끌 수 있어요.
const did = k => { S.did = S.did || {}; if (!S.did[k]) { S.did[k] = 1; g.save(); } };
const D_ID = k => !!(S.did && S.did[k]);
const nearP = (x, z, r) => Math.hypot(P_.pos.x - x, P_.pos.z - z) < r;
function scanNear(r, test) { const px = Math.floor(P_.pos.x), py = Math.floor(P_.pos.y), pz = Math.floor(P_.pos.z); for (let x = px - r; x <= px + r; x++) for (let z = pz - r; z <= pz + r; z++) for (let y = py - 2; y <= py + 3; y++) if (test(get(x, y, z), x, y, z)) return true; return false; }
const anyMine = () => S.ani3d.some(d => d.mine);
function nearAnimal(r, f) { return animals.find(a => Math.hypot(a.b.pos.x - P_.pos.x, a.b.pos.z - P_.pos.z) < r && (!f || f(a))); }
const TIPS = [
  { id: 'lure', m: '동물은 좋아하는 먹이를 들고 가까이 가면 졸졸 따라와요 (소·양 = 밀, 돼지 = 당근·감자, 닭 = 씨앗)', t: () => { const a = nearAnimal(7, a => !a.d.mine), k = a ? a.d.k : 'cow'; const fs = KIND[k].food.map(f => g.ITEMS[f]).join('·'); return `${g.josa(KIND[k].ko, '은', '는')} ${g.josa(fs, '을', '를')} 좋아해! 아래 줄에서 골라 들고 가까이 가면 졸졸 따라와`; }, when: () => !!nearAnimal(7, a => !a.d.mine), done: () => D_ID('lure') || anyMine() },
  { id: 'pen', t: '따라오는 동물을 울타리로 빙 둘러 가두고 울타리 문을 달아 줘. 그러면 지오 동물이 돼! 🏡', when: () => animals.some(a => a.follow && !a.d.mine), done: () => anyMine() },
  { id: 'baby', t: '지오 동물 두 마리에게 먹이를 주면 아기가 태어나요 💕', when: () => animals.filter(a => a.d.mine && a.b.pos.distanceTo(P_.pos) < 9).length >= 2, done: () => D_ID('baby') },
  { id: 'log', t: '🌳 나무를 꾹 누르면 영어 미션! 통과하면 통나무를 얻어요', when: () => scanNear(4, id => id === B.log), done: () => D_ID('log') || (cnt().mine.log > 0) },
  { id: 'craft', t: '🔨 제작대를 누르면 곡괭이·울타리·가구를 만들 수 있어요', when: () => nearP(CX + 5.5, CZ - 3.5, 4), done: () => D_ID('craft') || S.tools.pick > 0 },
  { id: 'pick', t: '⛏ 제작대에서 나무 곡괭이를 만들면 돌도 캘 수 있어요', when: () => !S.tools.pick && (S.inv.wood || 0) >= 3, done: () => S.tools.pick > 0 },
  { id: 'cook', t: '🔥 화로나 냄비를 눌러 요리해요. 재료를 섞으면 새 요리를 발견해요!', when: () => nearP(CX + 3.5, CZ - 3.5, 4) || nearP(CX + 1.5, CZ - 3.5, 4), done: () => D_ID('cook') || Object.keys(S.book || {}).length > 0 },
  { id: 'plant', t: '🌱 아래 줄에서 씨앗을 고르고 갈색 밭을 눌러 심어요. 물 옆이면 2배 빨리 자라요', when: () => scanNear(4, id => id === B.farmland), done: () => D_ID('plant') || Object.keys(S.crops3d || {}).length > 0 },
  { id: 'harvest', t: '다 자란 작물을 톡 눌러서 수확해요 🥕', when: () => Object.keys(S.crops3d || {}).some(k => { const [x, , z] = k.split(',').map(Number); return cropStage(k) >= 3 && nearP(x + .5, z + .5, 6); }), done: () => D_ID('harvest') || Object.keys(cnt().harv).length > 0 },
  { id: 'flow', t: '💧 물 옆 땅을 꾹 눌러 파면 물이 흘러 들어가요. 밭까지 물길을 만들어 봐!', when: () => scanNear(3, id => id === B.water), done: () => D_ID('flow') },
  { id: 'help', t: '마을 사람을 톡 누르면 부탁을 들어줄 수 있어요. 에메랄드 💎를 받아요!', when: () => villagers.some(a => a.v.id !== 'jenny' && a.b.pos.distanceTo(P_.pos) < 6), done: () => cnt().help > 0 },
  { id: 'buy', t: '🍞 계산대 위 빵을 톡 누르고 영어로 주문해 봐요!', when: () => nearP(53, 14, 7) && (S.inv.emerald || 0) >= 1, done: () => D_ID('buy') },
  { id: 'cave', t: '⛰ 동굴 안은 어두워요. 횃불을 세우면서 들어가요 🔥', when: () => CAVE.entrance && nearP(CAVE.entrance[0] + .5, CAVE.entrance[2] + .5, 6), done: () => D_ID('torch') },
  { id: 'sleep', t: '🌙 밤이에요! 침대를 누르면 "Good night!" 하고 아침이 돼요. 침대는 제작대에서 만들어요', when: () => isNight(), done: () => D_ID('sleep') },
  { id: 'fly', t: '🕊 점프 버튼을 빠르게 두 번 누르면 하늘을 날 수 있어요!', when: () => R().flyOn && (g.day().play || 0) > 150 && P_.ground && !inWater(), done: () => !!S.seen.fly },
  { id: 'raincoat', t: '🧥 비가 와요! 제작대에서 노란 양털 3개로 우비를 만들 수 있어요. 룽지 우비도 있어요', when: () => env().w === 'rain', done: () => S.inv.raincoat > 0 },
  { id: 'snowball', t: '❄️ 오른쪽 아래 ❄️ 버튼: 톡 = 눈 뭉치기 · 두 번 톡 = 던지기 · 꾹 = 눈사람! 들고 친구를 누르면 눈싸움, 가까운 땅에 3개면 눈사람', when: () => snowOn(), done: () => D_ID('snowball') },
  { id: 'snowman', t: '⛄ 눈사람에 당근을 들고 누르면 코, 나뭇가지(제작대)를 들고 누르면 팔이 생겨요', when: () => smL().some(s_ => !(s_.nose && s_.arms) && nearP(s_.x + .5, s_.z + .5, 7)), done: () => D_ID('snowman') },
  { id: 'shear', t: '✂ 제작대에서 철 2개로 가위를 만들어 양털을 깎아 봐요! 털은 3분 뒤 다시 자라요', when: () => !!nearAnimal(6, a => a.d.k === 'sheep'), done: () => D_ID('shear') },
  { id: 'mart', t: '🛒 지오 마트! 계산대의 Amy를 누르면 룽지가 영어로 장보기 목록을 말해요. 잘 듣고 선반에서 찾아요', when: () => nearP(62.5, 25, 8), done: () => D_ID('mart') },
  { id: 'dogcmd', t: '🐶 룽지를 누르고 "🗣 영어로 명령하기"를 골라 봐요! Sit! Jump! 하면 룽지가 그대로 해요', when: () => (g.day().play || 0) > 240 && !lifeCur, done: () => D_ID('dogcmd') },
  { id: 'station', t: '🚂 기차를 톡 누르면 세계 지도를 볼 수 있어요! 곧 새 지역으로 떠나요', when: () => nearP(20, 93, 9), done: () => D_ID('station') },
  { id: 'bp', t: '📐 설계도 버튼으로 집을 지어 봐요! 반투명 모양대로 블록을 쌓으면 돼요', when: () => (S.inv.wood || 0) + (S.inv.cobble || 0) + (S.inv.dirt || 0) >= 30 && !S.bp, done: () => D_ID('bp') || !!S.bp }
];
let tipCur = null, tipT = 0, tipCool = 8, tipAway = 0, tipShown = 0;
function tipEl() { let el = $('#tip'); if (!el) { el = document.createElement('div'); el.id = 'tip'; el.style.cssText = 'position:fixed;left:50%;top:150px;transform:translateX(-50%);z-index:6;max-width:min(560px,80vw);background:#FFF8E0;border:4px solid #111;box-shadow:4px 4px 0 rgba(0,0,0,.35);padding:8px 40px 8px 12px;font:400 19px Jua,sans-serif;line-height:1.35;display:none;pointer-events:none'; document.body.appendChild(el); } return el; }
function showTip(tp) {
  tipCur = tp; tipAway = 0; tipShown = 0; S.tipN = S.tipN || {}; S.tipN[tp.id] = (S.tipN[tp.id] || 0) + 1; g.save();
  const el = tipEl(); el.innerHTML = `🐶 <b>${g.esc(S.dogName)}의 팁</b> · ${g.esc(typeof tp.t === 'function' ? tp.t() : tp.t)}<button id="tipX" style="pointer-events:auto;position:absolute;right:4px;top:4px;width:30px;height:30px;border:3px solid #111;background:#fff;font:400 16px Jua">✕</button>`;
  el.style.background = '#FFF8E0'; el.style.display = ''; $('#tipX').onclick = () => hideTip();
}
function hideTip(good) {
  const el = tipEl(); if (!tipCur) return; tipCur = null; tipCool = 15;
  if (good) { el.innerHTML = '✅ <b>잘했어!</b> 하나 배웠어요 🎉'; el.style.background = '#D8F5C8'; sfx('ding'); setTimeout(() => { if (!tipCur) el.style.display = 'none'; }, 1800); } else el.style.display = 'none';
}
function tickTips(dt) {
  if (!MEADOW) return;
  if ((tipT -= dt) > 0) return; tipT = 1;
  if (!R().tipsOn || !worldOpen() || lifeCur || magic) { if (tipCur) hideTip(); tipCool = Math.max(tipCool, 10); return; }
  if (tipCur) { if (tipCur.done()) return hideTip(true); if ((tipShown += 1) >= Math.max(2, R().tipSec || 8)) return hideTip(); if (!tipCur.when()) { if ((tipAway += 1) > 12) hideTip(); } else tipAway = 0; return; }
  if (g.paused || (tipCool -= 1) > 0) return;
  const tp = TIPS.find(t => !t.done() && ((S.tipN || {})[t.id] || 0) < 3 && t.when()); if (tp) showTip(tp);
}
function tipsMenu() {
  const n = TIPS.filter(t => t.done()).length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">💡 지오가 할 수 있는 것 (${n}/${TIPS.length} ✅)</div>
    <div style="text-align:left;max-height:56vh;overflow:auto">${TIPS.map(t => `<p style="margin:6px 0;font-size:17px">${t.done() ? '✅' : '⬜'} ${g.esc(t.m || t.t)}</p>`).join('')}</div>
    <div class="nav"><button class="bk g" id="tOk">확인 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#tOk').onclick = () => g.closeModal();
}
// ───────── 🔔 영어 골든벨: 엄마가 리모컨으로 몰래 보내면 황금 종이 내려와요 · 5문제 · 문제마다 하트 3개 ─────────
// 맞히면 1분 · 5문제 다 맞히면 +5분 · 하트를 한 번도 안 잃고 다 맞히면 퍼펙트 +10분 (모두 🐷 저금통으로)
const GB_LIFE = [
  { ko: '친구와 헤어질 때 하는 인사는?', en: ['See you later!', 'See you tomorrow!', 'Bye! See you!', 'Goodbye!'] },
  { ko: '"오늘 날씨 어때?"를 영어로!', en: ["How's the weather today?"] },
  { ko: '아침에 만나면 하는 인사는?', en: ['Good morning!'] },
  { ko: '잠자기 전에 하는 인사는?', en: ['Good night!'] },
  { ko: '"배고파."를 영어로!', en: ["I'm hungry."] },
  { ko: '"정말 맛있어!"를 영어로!', en: ["It's delicious!"] },
  { ko: '"배불러."를 영어로!', en: ["I'm full."] },
  { ko: '"잘 시간이야."를 영어로!', en: ["It's time for bed."] },
  { ko: '친구에게 "같이 놀자!"는?', en: ["Let's play!"] },
  { ko: '친구에게 "뭐 하고 있어?"는?', en: ['What are you doing?'] },
  { ko: '"심심해."를 영어로!', en: ["I'm bored."] },
  { ko: '"내가 만들었어!"를 영어로!', en: ['I made it!'] },
  { ko: '"오늘 기분 어때?"를 영어로!', en: ['How are you today?', 'How are you?'] },
  { ko: '고마울 때 하는 말은?', en: ['Thank you!', 'Thank you so much!'] },
  { ko: '"오늘은 맑아."를 영어로!', en: ["It's sunny."] },
  { ko: '"눈이 와."를 영어로!', en: ["It's snowing."] }
];
function gbTypes() { const v = String(R().gbT || '').split(',').filter(k => ['life', 'spell', 'tense'].includes(k)); return v.length ? v : ['life', 'spell', 'tense']; }
function gbPool() {   // 지오가 배운 것에서만
  const ty = gbTypes(), out = [];
  if (ty.includes('life')) GB_LIFE.forEach(q => out.push({ k: 'life', tag: '🗣 생활영어', ko: q.ko, en: q.en }));
  if (ty.includes('spell')) { const M = mg(); SPELLS.filter(s_ => M.sp[s_.id]).forEach(s_ => out.push({ k: 'spell', tag: '✨ 마법 주문', ko: `${s_.ic} "${s_.ko}" 주문은?`, en: [s_.en] })); }
  if (ty.includes('tense')) { const vs = E.verbsOpen(S); for (let i = 0; i < 6 && vs.length; i++) { const v = vs[Math.floor(Math.random() * vs.length)], t = 1 + Math.floor(Math.random() * 17); try { const x = E.byId(`${v.base}|a|s|${t}`); if (x && x.ko && x.en) out.push({ k: 'tense', tag: `🚂 시제 · ${g.TENSES17[t - 1]}`, ko: `"${x.ko}"를 영어로!`, en: [x.en] }); } catch (e) {} } }
  return out;
}
function gbPick() {   // 5문제: 종류를 골고루 섞어서
  const pool = g.shuf(gbPool()), by = {}; pool.forEach(q => (by[q.k] = by[q.k] || []).push(q));
  const ks = g.shuf(Object.keys(by)), qs = []; let i = 0;
  while (qs.length < 5 && ks.some(k => by[k].length)) { const k = ks[i++ % ks.length]; if (by[k].length) qs.push(by[k].shift()); }
  return qs;
}
let gbIdle = 0, gbRun = false, GBR = null;   // GBR: 진행 중인 한 판 (다른 창이 끼어들어도 이어서 해요)
function tickGB(dt) {
  const d = g.day(); let b = $('#gbBtn');
  if (!b) { b = document.createElement('button'); b.id = 'gbBtn'; b.className = 'bk y'; b.style.cssText = 'position:fixed;right:12px;top:150px;z-index:5;font:400 26px Jua;min-height:56px;display:none'; b.textContent = '🔔'; b.onclick = () => GBR ? gbStart(GBR.afterEnd) : gbArrive(); document.body.appendChild(b); }
  b.style.display = (d.gbPend > 0 || GBR) && d.gbLater && worldOpen() && !g.paused && !gbRun ? '' : 'none';
  if (gbRun && !g.paused) gbRun = false;   // 다른 창(부엉이 편지 등)이 덮어서 닫혔으면 → 잠시 뒤 이어서
  if ((!(d.gbPend > 0) && !GBR) || gbRun || d.gbLater) { gbIdle = 0; return; }
  if (!worldOpen() || g.paused || ride || broom || g.audioBusy()) { gbIdle = 0; return; }
  if ((gbIdle += dt) > 3) { gbIdle = 0; if (GBR) gbStart(GBR.afterEnd); else gbArrive(); }
}
function gbArrive(afterEnd) {   // 하늘에서 황금 종이 딩동댕~
  gbRun = true; sfx('ding'); setTimeout(() => sfx('ding'), 300); setTimeout(() => sfx('magic'), 650);
  for (let i = 0; i < 3; i++) setTimeout(() => hearts({ b: { pos: P_.pos, h: 1.8 } }, 5), i * 200);
  g.openModal(`<div style="font:400 64px Jua;animation:gbDrop .9s ease-out">🔔</div><style>@keyframes gbDrop{0%{transform:translateY(-160px) rotate(-30deg)}60%{transform:translateY(10px) rotate(20deg)}80%{transform:rotate(-12deg)}100%{transform:none}}</style>
    <div class="h2" style="font-size:32px">딩동댕~ 영어 골든벨 도전!</div>
    <p style="font:400 20px Jua">5문제 · 문제마다 ❤️ 3개<br>맞히면 1분씩, 다 맞히면 보너스까지!</p>
    <div class="nav">${afterEnd ? '<span></span>' : '<button class="bk" id="gbL">◀ 조금 이따가</button>'}<button class="bk g" id="gbGo" style="font-size:24px">도전! ▶</button></div>`);
  dogSay('우와! 골든벨이 울렸어! 🔔🐶');
  if ($('#gbL')) $('#gbL').onclick = () => { const d = g.day(); d.gbLater = 1; g.save(); gbRun = false; g.closeModal(); if (afterEnd) gateCheck(); else dogSay('준비되면 오른쪽 위 🔔을 눌러!'); };
  $('#gbGo').onclick = () => gbStart(afterEnd);
}
function gbStart(afterEnd) {
  const d = g.day(); if (!GBR && !(d.gbPend > 0)) return;
  if (!GBR) { const q0 = gbPick(); if (!q0.length) { d.gbPend--; g.save(); gbRun = false; return g.closeModal(); } GBR = { qs: q0, st: q0.map(() => ({ h: 3, ok: false, done: false })), i: 0, afterEnd: !!afterEnd }; }
  gbRun = true; d.gbLater = 0; g.save(); afterEnd = GBR.afterEnd;
  const R0 = GBR, qs = R0.qs, st = R0.st;
  let i = R0.i;
  const hearts3 = n => `<span style="font-size:26px;letter-spacing:2px">${'❤️'.repeat(n)}${'🤍'.repeat(3 - n)}</span>`;
  const top = () => `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><span style="font:400 18px Jua">🔔 문제 ${i + 1} / ${qs.length}</span>${hearts3(st[i].h)}</div>
    <div><span style="display:inline-block;background:#FFE7A8;border:2px solid #111;border-radius:8px;padding:1px 10px;font:400 15px Jua">${qs[i].tag}</span></div>`;
  const ask = (msg) => {
    const q = qs[i], s = st[i], miss = 3 - s.h;
    const w = q.en[0].replace(/[.!?]/g, '').split(' ');
    const hint = miss === 1 ? `<p class="note" style="margin:2px">힌트: 첫 단어</p><div style="font:700 26px 'Gowun Dodum'">${g.esc(w[0])} ${w.slice(1).map(x => '_'.repeat(Math.min(5, x.length))).join(' ')}</div>`
      : miss === 2 ? `<p class="note" style="margin:2px">힌트: 잘 듣고 따라 해 봐!</p><div style="font:700 26px 'Gowun Dodum'">${g.esc(q.en[0])}</div>` : '';
    g.openModal(`${top()}<p style="font:400 26px Jua;margin:12px 0 4px">${g.esc(q.ko)}</p><p class="note" style="margin:0 0 8px">영어로 말해 봐!</p>${msg ? `<p style="font:400 20px Jua;color:#E5533D;margin:4px">${msg}</p>` : ''}${hint}
      <div class="row"><button class="bk r mic" id="gbMic" style="font-size:22px">🎤 ${miss ? '다시 ' : ''}말하기</button>${miss === 2 ? '<button class="bk" id="gbHear">🔊 듣기</button>' : ''}</div><div class="res" id="gbRes"></div>
      <div class="nav"><button class="bk" id="gbPrev">◀ 이전</button><button class="bk" id="gbSkip">건너뛰기 ▶</button></div>`);
    if (miss === 2) { g.speak(q.en[0]); $('#gbHear').onclick = () => g.speak(q.en[0]); }
    $('#gbPrev').onclick = () => { if (i > 0) review(i - 1, () => ask()); };
    $('#gbSkip').onclick = () => { s.h = 0; s.done = true; reveal(false); };
    $('#gbMic').onclick = async () => {
      const m = $('#gbMic'); if (m.classList.contains('on')) return; m.classList.add('on'); m.textContent = '🎤 듣는 중…';
      const r = await g.listen(q.en[0]); if (!$('#gbMic')) return; m.classList.remove('on');
      if (r.err === 'not-allowed' || r.err === 'service-not-allowed') { $('#gbRes').textContent = '마이크 허용이 필요해요'; m.textContent = '🎤 말하기'; return; }
      if (!r.heard) { $('#gbRes').textContent = '잘 안 들렸어요. 조금 더 크게!'; m.textContent = '🎤 말하기'; return; }
      const best = Math.max(r.best || 0, ...q.en.map(a => E.score(r.heard, a)));
      if (best * 100 >= S.pass) { s.ok = true; s.done = true; return reveal(true); }
      s.h--; sfx('pop');
      if (s.h <= 0) { s.done = true; return reveal(false); }
      ask(s.h === 2 ? '아깝다! 다시 해 봐 💪' : '한 번 더! 잘 듣고 따라 해 봐');
    };
  };
  const reveal = ok => {   // 정답: 영어만 · 뜻은 🔍 직독직해로
    const q = qs[i], d = g.day();
    if (ok) { d.gbGot = (d.gbGot || 0) + 1; g.save(); sfx('ding'); hearts({ b: { pos: P_.pos, h: 1.8 } }, 6); }
    g.openModal(`${top()}<p style="font:400 24px Jua;margin:10px 0 2px;color:${ok ? '#2E8B2E' : '#555'}">${ok ? '⭕ 정답! +1분' : '정답은 이거야!'}</p>${dlgLine(q.en[0], 30)}
      <div class="row"><button class="bk" id="gbH2">🔊 다시 듣기</button>${dlgBtn()}</div>
      <div class="nav"><button class="bk" id="gbP2">◀ 이전</button><button class="bk g" id="gbN">${i + 1 < qs.length ? '다음 문제 ▶' : '결과 보기 ▶'}</button></div>`);
    g.speak(q.en[0]); dlgBind(); $('#gbH2').onclick = () => g.speak(q.en[0]);
    $('#gbP2').onclick = () => { if (i > 0) review(i - 1, () => reveal(ok)); };
    $('#gbN').onclick = () => { i++; R0.i = i; if (i < qs.length) ask(); else result(); };
  };
  const review = (k, back) => {   // ◀ 이전: 지난 문제 다시 보기 (점수는 그대로)
    const q = qs[k], s = st[k];
    g.openModal(`<div style="display:flex;justify-content:space-between"><span style="font:400 18px Jua">🔔 문제 ${k + 1} / ${qs.length} 다시 보기</span><span style="font:400 18px Jua">${s.ok ? '⭕' : '❌'}</span></div><p style="font:400 22px Jua;margin:8px 0">${g.esc(q.ko)}</p>${dlgLine(q.en[0], 28)}
      <div class="row"><button class="bk" id="rvH">🔊 듣기</button>${dlgBtn()}</div><div class="nav"><button class="bk" id="rvP">◀ 이전</button><button class="bk g" id="rvB">돌아가기 ▶</button></div>`);
    dlgBind(); $('#rvH').onclick = () => g.speak(q.en[0]); $('#rvP').onclick = () => k > 0 ? review(k - 1, back) : 0; $('#rvB').onclick = back;
  };
  const result = () => {
    const d = g.day(), n = st.filter(s => s.ok).length, all = n === qs.length && qs.length >= 5, perfect = all && st.every(s => s.h === 3), bonus = perfect ? 10 : all ? 5 : 0;
    if (!R0.fin) { R0.fin = 1; d.gbGot = (d.gbGot || 0) + bonus; d.gbPend = Math.max(0, (d.gbPend || 0) - 1); d.gbRes = (d.gbRes || []).concat([{ n, of: qs.length, perfect, min: n + bonus }]); dinc('gbell'); g.save(); }
    const tot = n + bonus;
    g.openModal(`<div style="font:400 60px Jua">🔔</div><div class="h2" style="font-size:30px">${perfect ? '퍼펙트 골든벨! 한 번에 다 맞혔어요!' : all ? '골든벨을 울렸어요!' : n ? `${n}문제 맞혔어요! 잘했어!` : '다음엔 꼭 맞혀 보자!'}</div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0"><div style="border:3px solid #111;border-radius:10px;padding:6px 14px;background:#FFF8E7"><div class="note">맞힌 문제</div><b style="font:400 24px Jua">${n} / ${qs.length} · +${n}분</b></div>
      ${bonus ? `<div style="border:3px solid #111;border-radius:10px;padding:6px 14px;background:#FFE14D"><div class="note">${perfect ? '퍼펙트 보너스' : '다 맞힌 보너스'}</div><b style="font:400 24px Jua">+${bonus}분</b></div>` : ''}</div>
      ${tot ? `<p style="font:400 22px Jua">총 ${tot}분이 🐷 저금통에 쏙!</p>` : ''}
      <div class="nav"><button class="bk" id="gbRv">◀ 문제 다시 보기</button><button class="bk g" id="gbOk" style="font-size:22px">좋아! ▶</button></div>`);
    if (tot) { sfx('ding'); setTimeout(() => sfx('magic'), 300); for (let k = 0; k < 4; k++) setTimeout(() => hearts({ b: { pos: P_.pos, h: 1.8 } }, 6), k * 180); g.wordSay(perfect ? 'Perfect!' : 'Great job!'); }
    $('#gbRv').onclick = () => review(qs.length - 1, result);
    $('#gbOk').onclick = () => { gbRun = false; GBR = null; g.closeModal(); const dd = g.day();
      if (afterEnd && tot && !dd.forceEnd) { dd.bonusOpen = true; dd.ended = false; locked = false; grace = 0; g.save(); gateCheck(); hud(); dogSay('골든벨로 번 시간이야! 더 놀자 🔔🐶'); }
      else if (afterEnd) gateCheck();
      else { hud(); if (tot) jarFx(tot); }
    };
  };
  if (R0.fin) result(); else if (i < qs.length && st[i].done) reveal(st[i].ok); else ask();
}
// ───────── 🐷 보너스 저금통 · 🍀 행운 보너스 ─────────
// 영어 미션 보너스는 저금통에 모였다가 기본 시간이 끝나면 '보너스 타임'으로 한꺼번에 열려요.
function jarFx(add) {
  const d = g.day(), el = $('#bonusFx');
  el.innerHTML = d.bonusOpen ? `⭐ +${add}분 더!<small>보너스 타임이 늘었어요</small>` : `🐷 +${add}분 저금!<small>영어로 번 시간 · 끝날 때 한꺼번에 받아요</small>`;
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); sfx('ding');
  const c = $('#cJar'); if (c) { c.style.transform = 'scale(1.35)'; setTimeout(() => c.style.transform = '', 350); }
}
function bonusReveal() {
  const d = g.day(), m = g.bonusMin(), l = d.luckGot || 0, gb = d.gbGot || 0, tot = m + l + gb;
  g.openModal(`<div class="h2" style="font-size:34px">🎉 보너스 타임!</div>
    <p style="font:400 20px Jua">오늘 🐷 저금통에 모은 시간</p>
    <div id="bvN" style="font:400 64px Jua;color:#E0A800;text-shadow:3px 3px 0 #111">+0분</div>
    <p style="font-size:18px">${m ? `🗣 영어 미션 +${m}분` : ''}${m && l ? ' · ' : ''}${l ? `🍀 행운 +${l}분` : ''}${(m || l) && gb ? ' · ' : ''}${gb ? `🔔 골든벨 +${gb}분` : ''}</p>
    <div class="nav"><button class="bk g" id="bvGo" style="font-size:24px">▶ 보너스 게임 시작!</button></div>`);
  let k = 0; const iv = setInterval(() => { k++; const v = Math.min(tot, k); const e = $('#bvN'); if (e) e.textContent = `+${v}분`; sfx('pop'); if (v >= tot) { clearInterval(iv); sfx('ding'); } }, Math.max(60, 900 / Math.max(1, tot)));
  $('#bvGo').onclick = () => { clearInterval(iv); g.closeModal(); dogSay('보너스 타임이다! 신난다 🐶✨'); for (let i = 0; i < 3; i++) setTimeout(() => hearts({ b: { pos: P_.pos, h: 1.8 } }, 5), i * 200); hud(); };
  dogSay('와! 저금통이 열렸어! 🐷'); g.wordSay('Yay!');
}
let luckArm = false, luckAge = 0, clover = null;
const luckTry = () => { if (g.day().luckPend > 0) luckArm = true; };   // 잘한 순간: 미션 통과·수확·부탁·광석
function cloverTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,120,.9)'); gr.addColorStop(1, 'rgba(255,240,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); x.fillStyle = '#F2C21B'; x.strokeStyle = '#8A6A00'; x.lineWidth = 2; [[24, 22], [40, 22], [24, 38], [40, 38]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); x.stroke(); }); x.fillStyle = '#8A6A00'; x.fillRect(31, 40, 3, 16); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function giveLuck(from) {
  const d = g.day(), n = d.luckPend || 0; if (!n) return; d.luckGot = (d.luckGot || 0) + n; d.luckPend = 0; luckArm = false; luckAge = 0; g.save();
  const s_ = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloverTex(), depthTest: false })); s_.scale.set(.9, .9, 1); s_.renderOrder = 11; const a = (from || new THREE.Vector3(P_.pos.x, P_.pos.y + 1.2, P_.pos.z)).clone(); s_.position.copy(a); scene.add(s_);
  flyers.push({ s: s_, a, b: new THREE.Vector3(P_.pos.x, P_.pos.y + 3.2, P_.pos.z), t: 0, dur: 1.1 });
  const el = $('#bonusFx'); el.innerHTML = `🍀 행운 보너스! +${n}분<small>${d.bonusOpen ? '오늘 정말 잘해서 더 놀 수 있어요!' : '오늘 정말 잘하고 있어요! 🐷 저금통에 쏙'}</small>`; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  sfx('ding'); setTimeout(() => sfx('ding'), 250); for (let i = 0; i < 4; i++) setTimeout(() => hearts({ b: { pos: P_.pos, h: 1.8 } }, 5), i * 180);
  dogSay('우와! 황금 클로버다! 행운이야 🍀'); g.wordSay('Wow!'); hud();
}
function tickLuck(dt) {
  const d = g.day();
  if (clover) { clover.rotation.y += dt * 2; clover.position.y = clover.userData.y + Math.sin(performance.now() / 300) * .15; if (Math.random() < dt * 3) hearts({ b: { pos: clover.position, h: 0 } }, 1); if (clover.position.distanceTo(new THREE.Vector3(P_.pos.x, P_.pos.y + .6, P_.pos.z)) < 1.4) { const p = clover.position.clone(); scene.remove(clover); clover = null; giveLuck(p); } }
  if (!(d.luckPend > 0) || !worldOpen()) return;
  if (luckArm && !g.paused) { if (clover) { scene.remove(clover); clover = null; } return giveLuck(); }
  if (g.paused) return;
  luckAge += dt;
  if (luckAge > 180 && !clover) {   // 3분 안에 잘한 순간이 없으면: 지오 근처에 반짝이는 황금 클로버
    const fx = Math.sin(yaw), fz = Math.cos(yaw); let x = Math.floor(P_.pos.x - fx * 2.5), z = Math.floor(P_.pos.z - fz * 2.5); if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) { x = Math.floor(P_.pos.x); z = Math.floor(P_.pos.z); }
    const y = groundY(x, z);
    clover = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloverTex() })); clover.scale.set(1.1, 1.1, 1); clover.position.set(x + .5, y + .7, z + .5); clover.userData.y = y + .7; scene.add(clover);
    dogSay('어? 저기 뭔가 반짝반짝해! ✨'); sfx('ding');
  }
}

// ───────── 💧 물: 흐르기 · 헤엄 · 숨 ─────────
/* 🧽 스펀지: 누른 곳 둘레 3칸(위아래 포함)의 물을 한 번에 빨아들여요 · 스펀지는 가방에 그대로 */
function spongeSoak(h) {
  const cx = h.x + (isWater(h.id) ? 0 : h.n[0]), cy = h.y + (isWater(h.id) ? 0 : h.n[1]), cz = h.z + (isWater(h.id) ? 0 : h.n[2]); let n = 0;
  for (let dy = 3; dy >= -3; dy--) for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
    const x = cx + dx, y = cy + dy, z = cz + dz; if (y < 1 || y >= SY || x < 0 || z < 0 || x >= SX || z >= SZ) continue;
    const id = get(x, y, z), k_ = x + ',' + y + ',' + z;
    if ((id === B.wflow || (id === B.water && VS()[k_] === B.water)) && !protAt(x, y, z) && !jenOwn(x, y, z)) { setRaw(x, y, z, 0); VS()[x + ',' + y + ',' + z] = 0; dirty(x, z); n++; }
  }
  if (!n) return say('🧽 넘친 물이 없어요. 지오가 부은 물이나 흘러온 물을 눌러요!');
  flowAt(cx, cy, cz); g.save();
  say(`🧽 쏙! 물 ${n}칸을 빨아들였어요`); g.wordSay('sponge');
}
// 물 옆을 파면 물이 흘러 들어가요: 아래로는 계속, 옆으로는 4칸까지. 흘러온 물(wflow)도 양동이로 떠요 · 🧽 스펀지는 둘레 물을 한 번에.
const SRC = 5;
const inWater = () => isWater(get(Math.floor(P_.pos.x), Math.floor(P_.pos.y + .5), Math.floor(P_.pos.z)));
const headWet = () => isWater(get(Math.floor(P_.pos.x), Math.floor(P_.pos.y + 1.5), Math.floor(P_.pos.z)));
function groundY(x, z) { for (let y = SY - 1; y >= 0; y--) if (solid(get(x, y, z))) return y + 1; return BASE + 1; }
function wset(x, y, z, v) { setRaw(x, y, z, v); VS()[x + ',' + y + ',' + z] = v; dirty(x, z); }
let flowPend = [], flowQ = null, flowT = 0;
function flowAt(x, y, z) { if (!flowPend.some(p => Math.abs(p[0] - x) < 6 && Math.abs(p[2] - z) < 6)) flowPend.push([x, y, z]); }
function recomputeFlow(cx, cz) {
  const R = 20, x0 = Math.max(0, cx - R), x1 = Math.min(SX - 1, cx + R), z0 = Math.max(0, cz - R), z1 = Math.min(SZ - 1, cz + R);
  const K = (x, y, z) => x + ',' + y + ',' + z, old = new Set(), lv = new Map(), dep = new Map(), q = [];
  const crop = (x, y, z) => S.crops3d && S.crops3d[K(x, y, z)];
  const free = (x, y, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && y >= 0 && y < SY && (get(x, y, z) === 0 || get(x, y, z) === B.wflow) && !crop(x, y, z);
  for (let y = 0; y < SY; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const id = get(x, y, z); if (id === B.wflow) old.add(K(x, y, z)); else if (id === B.water && !(REGION === 'forest' && x === 98 && y > BASE)) q.push([x, y, z, SRC, 0]); }
  for (let h = 0; h < q.length; h++) {
    const [x, y, z, L, d] = q[h];
    if (free(x, y - 1, z)) { const k = K(x, y - 1, z); if ((lv.get(k) || 0) < SRC) { lv.set(k, SRC); dep.set(k, d + 1); q.push([x, y - 1, z, SRC, d + 1]); } continue; }   // 아래가 비면 떨어져요
    if (L <= 1) continue;
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + a, nz = z + c; if (!free(nx, y, nz)) continue;
      const k = K(nx, y, nz); if ((lv.get(k) || 0) >= L - 1) continue; lv.set(k, L - 1); dep.set(k, d + 1); q.push([nx, y, nz, L - 1, d + 1]);
    }
  }
  let ch = false;
  old.forEach(k => { if (!lv.has(k)) { const [x, y, z] = k.split(',').map(Number); wset(x, y, z, 0); ch = true; } });   // 물길이 막히면 마르기
  const add = [...lv.keys()].filter(k => !old.has(k)).map(k => { const [x, y, z] = k.split(',').map(Number); return [x, y, z, dep.get(k)]; }).sort((a, b) => a[3] - b[3]);
  if (add.length) { flowQ = { cells: add, d: add[0][3] }; flowT = 0; did('flow'); }
  if (ch) g.save();
}
function tickFlow(dt) {
  if (flowPend.length) { const p = flowPend.splice(0); p.forEach(([x, , z]) => recomputeFlow(x, z)); }
  if (!flowQ || (flowT -= dt) > 0) return; flowT = .14;   // 물이 한 칸씩 흘러가는 모습
  let placed = false;
  while (flowQ.cells.length && flowQ.cells[0][3] <= flowQ.d) { const [x, y, z] = flowQ.cells.shift(); if (get(x, y, z) === 0 && !animalIn(x, y, z)) { wset(x, y, z, B.wflow); placed = true; } }
  flowQ.d++; if (placed && Math.random() < .5) sfx('pop');
  if (!flowQ.cells.length) { flowQ = null; g.save(); }
}
// 🫧 숨: 머리까지 잠기면 15초. 다 떨어지면 룽지가 물가로 끌어내요 (다치지 않아요)
let uw = null;
function tickBreath(dt) {
  if (!uw) { uw = document.createElement('div'); uw.style.cssText = 'position:fixed;inset:0;background:rgba(30,90,190,.32);pointer-events:none;z-index:2;display:none'; document.body.appendChild(uw); }
  uw.style.display = isWater(get(Math.floor(camera.position.x), Math.floor(camera.position.y), Math.floor(camera.position.z))) ? '' : 'none';
  if (headWet() && !flying && !g.paused) { air -= dt / 1.5; if (air <= 0) rescueWater(); }
  else air = Math.min(10, air + dt * 4);
  const n = Math.ceil(air); if (n !== airShow) { airShow = n; const el = $('#air'); el.style.display = n < 10 ? '' : 'none'; el.textContent = '🫧'.repeat(Math.max(0, n)) + '◦'.repeat(10 - Math.max(0, n)); }
  if (air < 4 && !uw.warned) { uw.warned = 1; say('숨이 차요! 점프 버튼으로 올라가요 🫧'); } if (air >= 10) uw.warned = 0;
}
function rescueWater() {
  const px = Math.floor(P_.pos.x), pz = Math.floor(P_.pos.z);
  for (let r = 1; r <= 16; r++) for (let dx = -r; dx <= r; dx++) for (const dz of [-r, r].concat(Math.abs(dx) === r ? Array.from({ length: 2 * r - 1 }, (_, i) => i - r + 1) : [])) {
    const x = px + dx, z = pz + dz; if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue;
    for (let y = SY - 3; y > 0; y--) { const id = get(x, y, z); if (!id) continue; if (solid(id) && !get(x, y + 1, z) && !get(x, y + 2, z)) { P_.pos.set(x + .5, y + 1.01, z + .5); P_.vel.set(0, 0, 0); D_.pos.set(x + 1, y + 1.5, z + .5); air = 10; dogSay('멍! 물 밖으로 끌어냈어 🐶💦 숨이 떨어지기 전에 올라와요!'); sfx('pop'); return; } break; }
  }
  air = 10;
}

// ───────── 🌙 낮과 밤 · 🌦 날씨 ─────────
// 게임 안의 하루 = 10분 (낮 7분 → 노을 1분 → 밤 2분). 아침마다 날씨가 새로 정해져요. 밤은 은은하게, 몬스터 없음.
const CYCLE = 600;
const U = { uDay: { value: 1 }, uSnow: { value: 0 } };
function dayShader(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uDay = U.uDay; sh.uniforms.uSnow = U.uSnow;
    sh.fragmentShader = 'uniform float uDay;\nuniform float uSnow;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      '#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n float lit = max(vColor.r * uDay, vColor.g);\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.96, .98, 1.), uSnow * vColor.b) * lit;\n#endif');
  };
}
const WX = { sunny: { ko: '맑음', ic: '☀️', en: "It's sunny.", r: "Yes! It's a beautiful day!", dim: 1, sky: 0x87CEEB }, cloudy: { ko: '흐림', ic: '☁️', en: "It's cloudy.", r: "Yes, it's a little gray today.", dim: .82, sky: 0xA9B8C4 }, rain: { ko: '비', ic: '🌧', en: "It's raining.", r: "Yes! Let's stay dry!", dim: .68, sky: 0x7F8C99 }, snow: { ko: '눈', ic: '❄️', en: "It's snowing.", r: "Yes! I love snow!", dim: .85, sky: 0xC2CCD6 } };
const baseEnv = () => S.env || (S.env = { t: .06, w: 'sunny', snow: 0, rainbow: 0 });
// ❄️ 겨울왕국 전용 날씨: 시간(낮밤)만 같이 흐르고, 날씨·쌓인 눈은 따로 (저장 안 함 · 다른 지역에 옮지 않아요)
let winE = null;
const winterEnv = () => winE || (winE = { w: rollWeather(), rainbow: 0, get t() { return baseEnv().t; }, set t(v) { baseEnv().t = v; }, get snow() { return .85; }, set snow(v) {} });
const env = () => REGION === 'snow' ? winterEnv() : baseEnv();
function rollWeather() {
  if (REGION === 'snow') { const r = Math.random(); return r < .45 ? 'sunny' : r < .65 ? 'cloudy' : 'snow'; }   // 겨울왕국엔 비가 안 와요
  const m = new Date().getMonth() + 1, winter = m === 12 || m <= 2, summer = m >= 6 && m <= 8;
  const P = winter ? [['sunny', .35], ['cloudy', .2], ['snow', .35], ['rain', .1]] : summer ? [['sunny', .45], ['cloudy', .15], ['rain', .4]] : [['sunny', .5], ['cloudy', .25], ['rain', .25]];
  let r = Math.random(); for (const [w, p] of P) { if ((r -= p) < 0) return w; } return 'sunny';
}
function newMorning() {
  const E_ = env(), was = E_.w; E_.w = rollWeather(); E_.rainbow = was === 'rain' && E_.w === 'sunny' ? 1 : 0; g.save(); hud();
}
// 하늘 밝기: 해 뜸(0~.05) → 낮 → 노을(.70~.80) → 밤(.80~1)
const NIGHT = .38;
function daylight(t) { if (t < .05) return NIGHT + (1 - NIGHT) * t / .05; if (t < .70) return 1; if (t < .80) return 1 - (1 - NIGHT) * (t - .70) / .10; return NIGHT; }
const isNight = () => env().t >= .80 || env().t < .02;
const phaseOf = t => t < .05 ? 'dawn' : t < .70 ? 'day' : t < .80 ? 'dusk' : 'night';
const envChip = () => { const E_ = env(), w = WX[E_.w]; return `${isNight() ? '🌙 밤' : phaseOf(E_.t) === 'dusk' ? '🌇 노을' : '🌤 낮'} · ${w.ic} ${w.ko}${E_.rainbow && E_.t < .35 && !isNight() ? ' 🌈' : ''}`; };
let stars, sunS, moonS, clouds = [], rainL, snowP, rainbow, flies, owl, owlT = 20, lastPhase = null;
const hemiL = [];
function discTex(col, glow) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, col); gr.addColorStop(glow, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function initEnv() {
  scene.traverse(o => { if (o.isHemisphereLight) hemiL.push(o); });
  const sp = (n, f) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) f(a, i * 3); return a; };
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp(500, (a, i) => { const u = Math.random() * 6.283, v = Math.acos(Math.random() * .95); a[i] = Math.sin(v) * Math.cos(u) * 150; a[i + 1] = Math.cos(v) * 150; a[i + 2] = Math.sin(v) * Math.sin(u) * 150; }), 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
  sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex('#FFF3A0', .55), fog: false, depthWrite: false })); sunS.scale.set(18, 18, 1); scene.add(sunS);
  moonS = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex('#F4F6FF', .5), fog: false, depthWrite: false })); moonS.scale.set(11, 11, 1); scene.add(moonS);
  const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false, depthWrite: false });
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(8 + Math.random() * 10, 1.2, 5 + Math.random() * 7), cm); c.position.set(Math.random() * 160 - 24, 34 + Math.random() * 4, Math.random() * 160 - 24); scene.add(c); clouds.push(c); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(700 * 6), 3));
  rainL = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xA8C8E8, transparent: true, opacity: .55 })); rainL.frustumCulled = false; rainL.userData.d = Array.from({ length: 700 }, () => [Math.random() * 36 - 18, Math.random() * 20, Math.random() * 36 - 18]); scene.add(rainL);
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(new Float32Array(600 * 3), 3));
  snowP = new THREE.Points(ng, new THREE.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .95 })); snowP.frustumCulled = false; snowP.userData.d = Array.from({ length: 600 }, () => [Math.random() * 36 - 18, Math.random() * 18, Math.random() * 36 - 18, Math.random() * 6]); scene.add(snowP);
  rainbow = new THREE.Group(); [0xE5333D, 0xFF8A1F, 0xFFE14D, 0x4FC04A, 0x3A8FD8, 0x7A4FC8].forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(46 - i * 1.3, .65, 4, 64, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .5, fog: false, depthWrite: false })); rainbow.add(t); });
  rainbow.position.set(CX, BASE - 6, CZ - 70); scene.add(rainbow);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
  flies = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xE6FF7A, size: .14, transparent: true, opacity: 0, depthWrite: false })); flies.frustumCulled = false; flies.userData.d = Array.from({ length: 40 }, () => [Math.random() * 20 - 10, .6 + Math.random() * 2.4, Math.random() * 20 - 10, Math.random() * 6]); scene.add(flies);
  // 🦉 부엉이: 집터 옆 나무 꼭대기
  owl = new THREE.Group(); { const br = lam(0x7A5230), lt = lam(0xD9B98A), ey = lam(0xFFD21F), bk = lam(0x111111); const bd = box(.42, .5, .36, br), fc = box(.34, .26, .02, lt); fc.position.set(0, .1, .19); const e1 = box(.1, .1, .02, ey), e2 = e1.clone(); e1.position.set(-.08, .13, .2); e2.position.set(.08, .13, .2); const p1 = box(.05, .05, .02, bk), p2 = p1.clone(); p1.position.set(-.08, .13, .215); p2.position.set(.08, .13, .215); const ea = box(.08, .12, .08, br), eb = ea.clone(); ea.position.set(-.15, .3, 0); eb.position.set(.15, .3, 0); owl.add(bd, fc, e1, e2, p1, p2, ea, eb); }
  owl.visible = false; scene.add(owl);
  lastPhase = null; tickEnv(0);
}
function owlSpot() { for (let y = SY - 1; y > BASE; y--) { const id = get(50, y, 50); if (id === B.leaves) return y + 1; if (id && id !== B.leaves) return null; } return null; }
function precip(m, dt, fall, sway) {
  const pos = m.geometry.attributes.position.array, D = m.userData.d, px = P_.pos.x, py = P_.pos.y, pz = P_.pos.z, line = m.isLineSegments;
  D.forEach((d, i) => {
    d[1] -= fall * dt; if (d[1] < -4) { d[1] = 14 + Math.random() * 4; d[0] = Math.random() * 36 - 18; d[2] = Math.random() * 36 - 18; }
    const sx = sway ? Math.sin(performance.now() / 900 + d[3]) * .6 : 0;
    if (line) { const o = i * 6; pos[o] = px + d[0]; pos[o + 1] = py + d[1]; pos[o + 2] = pz + d[2]; pos[o + 3] = px + d[0] + .05; pos[o + 4] = py + d[1] - .7; pos[o + 5] = pz + d[2]; }
    else { const o = i * 3; pos[o] = px + d[0] + sx; pos[o + 1] = py + d[1]; pos[o + 2] = pz + d[2]; }
  });
  m.geometry.attributes.position.needsUpdate = true;
}
const lerpC = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, u)));
function tickEnv(dt) {
  if (!stars) return;
  const E_ = env();
  if (worldOpen() && !g.paused) { E_.t += dt / CYCLE; if (E_.t >= 1) { E_.t -= 1; newMorning(); } }
  const t = E_.t, w = WX[E_.w] || WX.sunny, dl = daylight(t), day = dl * (isNight() ? 1 : w.dim);
  const ph = phaseOf(t); if (ph !== lastPhase) { if (lastPhase) { g.save(); hud(); if (ph === 'night') { dogSay('밤이 됐어! 🌙 횃불이 반짝반짝'); setTimeout(() => lifeMoment('bed'), 4000); } if (ph === 'dawn') { say('☀️ Good morning!'); lifeMoment('morning'); } } lastPhase = ph; }
  U.uDay.value = Math.pow(day, 2.2); if (lightT > 0) { lightT -= dt; U.uDay.value = Math.max(U.uDay.value, .5); } if (holding() === 'lantern' && isNight()) U.uDay.value = Math.max(U.uDay.value, .42); if (REGION === 'forest' && cvIn()) U.uDay.value = holding() === 'lantern' ? .5 : .07;   // 💎 동굴 안은 깜깜 · 랜턴을 들면 환해요   // 🏮 랜턴을 들면 밤에 환해요   // 화면 색 보정(sRGB) 때문에 눈에 보이는 밝기에 맞춰요
  E_.snow = Math.max(0, Math.min(.85, E_.snow + (E_.w === 'snow' ? 1 : -1) * dt / 45)); U.uSnow.value = E_.snow;
  if (!locked) {
    const nightU = t >= .80 ? 1 : t >= .70 ? (t - .70) / .10 : t < .05 ? 1 - t / .05 : 0, duskU = t >= .66 && t < .80 ? 1 - Math.abs(t - .74) / .07 : 0;
    const col = lerpC(lerpC(REGION === 'magic' && E_.w === 'sunny' ? 0xC9B6F2 : w.sky, 0xF0915A, duskU * .8), REGION === 'magic' ? 0x2A1850 : 0x0E1630, nightU * .92);
    scene.background.copy(col); scene.fog.color.copy(col);
    stars.material.opacity = nightU * (E_.w === 'sunny' ? 1 : .35);
  }
  hemiL.forEach(h => h.intensity = .25 + .65 * day); if (sun) sun.intensity = .1 + .7 * day;
  const cp = camera.position; stars.position.copy(cp);
  const sa = Math.min(1, t / .78) * Math.PI, ma = t >= .78 ? (t - .78) / .22 * Math.PI : t < .02 ? Math.PI * (1 + t / .02) : -1;
  sunS.visible = t < .79 && E_.w !== 'rain'; sunS.position.set(cp.x + Math.cos(sa) * 120, cp.y + Math.sin(sa) * 90, cp.z - 40);
  moonS.visible = ma >= 0 && ma <= Math.PI; moonS.position.set(cp.x + Math.cos(ma) * 120, cp.y + Math.sin(Math.max(0, ma)) * 90, cp.z - 40);
  const cc = E_.w === 'rain' ? .55 : E_.w === 'cloudy' || E_.w === 'snow' ? .78 : 1;
  clouds.forEach(c => { c.position.x += dt * .8; if (c.position.x > 140) c.position.x = -30; c.material.color.setScalar(cc * Math.max(.25, day)); c.material.opacity = E_.w === 'sunny' ? .7 : .92; });
  const covered = skyAt(Math.floor(P_.pos.x), Math.floor(P_.pos.y + 1.8), Math.floor(P_.pos.z)) < 15;
  rainL.visible = E_.w === 'rain' && !covered; if (rainL.visible) precip(rainL, dt, 18, false);
  snowP.visible = E_.w === 'snow' && !covered; if (snowP.visible) precip(snowP, dt, 2.2, true);
  rainbow.visible = !!E_.rainbow && t < .35 && E_.w === 'sunny';
  if (rainbow.visible) rainbow.position.set(cp.x, cp.y - 30, cp.z - 75);
  const fOn = (isNight() || lightT > 0) && E_.w !== 'rain' && E_.w !== 'snow' && !covered; flies.visible = fOn;
  if (fOn) { const pos = flies.geometry.attributes.position.array, now = performance.now() / 1000; flies.userData.d.forEach((d, i) => { pos[i * 3] = P_.pos.x + d[0] + Math.sin(now * .7 + d[3]) * 1.2; pos[i * 3 + 1] = height(Math.floor(P_.pos.x + d[0]), Math.floor(P_.pos.z + d[2])) + d[1] + Math.sin(now * 1.3 + d[3]) * .3; pos[i * 3 + 2] = P_.pos.z + d[2] + Math.cos(now * .6 + d[3]) * 1.2; }); flies.geometry.attributes.position.needsUpdate = true; flies.material.opacity = .55 + .45 * Math.sin(now * 3); }
  const oy = isNight() ? owlSpot() : null; owl.visible = oy != null;
  if (owl.visible) { owl.position.set(50.5, oy + .25, 50.5); if (!ghostOn()) owl.rotation.y = Math.atan2(P_.pos.x - 50.5, P_.pos.z - 50.5); if ((owlT -= dt) <= 0) { owlT = 20 + Math.random() * 15; if (Math.hypot(P_.pos.x - 50.5, P_.pos.z - 50.5) < 30) sfx('owl'); } }
}
// 🛏 밤에 침대: "Good night!" 말하고 자면 아침
function sleepNight(h) {
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🌙 잘 시간이에요</div><div id="slBox"></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  g.sayBox($('#slBox'), { en: 'Good night!', ko: '', pron: '', id: 'sleep' }, {
    free: true, nextLabel: '안 잘래요', skip: () => g.closeModal(),
    pass: () => {
      const d = g.day(); d.wMis = (d.wMis || 0) + 1; did('sleep'); g.save(); checkBonus(); g.closeModal();
      const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#0A0F24;opacity:0;transition:opacity 1s;z-index:50;display:flex;align-items:center;justify-content:center;font:400 40px Jua;color:#fff'; f.textContent = '💤 Zzz…'; document.body.appendChild(f);
      requestAnimationFrame(() => f.style.opacity = '1');
      setTimeout(() => { env().t = .055; newMorning(); lastPhase = 'dawn'; f.style.opacity = '0'; g.speak('Good morning!'); say('☀️ Good morning!'); g.toast(`아침이 됐어요! 오늘 날씨: ${WX[env().w].ic} ${WX[env().w].ko}`); setTimeout(() => f.remove(), 1100); }, 1700);
    }
  });
}

// ───────── 🌻 해바라기 마을 · 친구 제니 ─────────
// 열림: 마을 사람 부탁 sunHelp번 또는 게임한 날 sunDays일이 지나면. 지오가 노는 날마다 제니가 한 단계씩 마을을 지어요.
const JC = { x: 92, z: 92 }, Y0 = BASE + 1;
const jspeak = t => g.speak(t, false, 'jen_');
const JV = { id: 'jenny', name: 'Jenny', ko: '친구 제니', voice: 'jen_', x: 92.5, z: 94.5, box: [87.5, 99.5, 92.5, 95.3] };
const OLD_JSTAGE = [
  { en: '', spot: [92.5, 94.5], cells: () => { const c = []; for (let z = 86; z <= 89; z++) { c.push([84, Y0, z, B.wool_y], [88, Y0, z, B.wool_y], [85, Y0 + 1, z, B.wool], [87, Y0 + 1, z, B.wool], [86, Y0 + 2, z, B.wool_y]); } return c; }, sun: [[95, 96], [96, 96], [97, 96], [98, 96], [99, 96], [100, 96], [95, 98], [96, 98], [97, 98], [98, 98], [99, 98], [100, 98]] },
  { en: "I'm building a house today!", spot: [96.5, 91], cells: () => { const c = []; for (let y = 0; y < 3; y++) for (let x = 94; x <= 98; x++) for (let z = 84; z <= 88; z++) { if (!(x === 94 || x === 98 || z === 84 || z === 88)) continue; if (x === 96 && z === 88 && y < 2) continue; c.push([x, Y0 + y, z, (y === 1 && (((x === 94 || x === 98) && z === 86) || (z === 84 && x === 96))) ? B.glass : B.wood]); } c.push([96, Y0, 88, 'door']); for (let x = 93; x <= 99; x++) for (let z = 83; z <= 89; z++) c.push([x, Y0 + 3, z, B.brick]); c.push([95, Y0, 85, B.rug], [97, Y0, 85, B.flowerpot]); return c; } },
  { en: "I'm making a pen for my sheep.", spot: [89.5, 97.5], cells: () => { const c = []; for (let x = 82; x <= 87; x++) for (let z = 95; z <= 99; z++) if (x === 82 || x === 87 || z === 95 || z === 99) c.push([x, Y0, z, x === 87 && z === 97 ? B.gate : B.fence]); return c; }, ani: [['sheep', 83.2, 86.8, 96.2, 98.8], ['sheep', 83.2, 86.8, 96.2, 98.8]] },
  { en: "I'm planting flowers today!", spot: [96.5, 91.5], cells: () => [[94, Y0, 89, B.flowerpot], [95, Y0, 89, B.flowerpot], [97, Y0, 89, B.flowerpot], [98, Y0, 89, B.flowerpot]], sun: [[95, 97], [96, 97], [97, 97], [98, 97], [99, 97], [100, 97], [95, 99], [96, 99], [97, 99], [98, 99], [99, 99], [100, 99], [83, 91], [85, 91], [87, 91]] },
  { en: "I'm building a well.", spot: [93.8, 93.8], cells: () => { const c = []; for (let x = 89; x <= 91; x++) for (let z = 89; z <= 91; z++) c.push([x, Y0, z, x === 90 && z === 90 ? B.water : B.cobble]); [[89, 89], [91, 89], [89, 91], [91, 91]].forEach(([x, z]) => c.push([x, Y0 + 1, z, B.fence], [x, Y0 + 2, z, B.fence])); for (let x = 89; x <= 91; x++) for (let z = 89; z <= 91; z++) c.push([x, Y0 + 3, z, B.wood]); return c; } },
  { en: "I'm making a home for my chickens.", spot: [100.5, 93.5], cells: () => { const c = []; for (let x = 99; x <= 102; x++) for (let z = 88; z <= 91; z++) if (x === 99 || x === 102 || z === 88 || z === 91) c.push([x, Y0, z, x === 100 && z === 91 ? B.gate : B.fence]); return c; }, ani: [['chicken', 100.2, 101.8, 89.2, 90.8], ['chicken', 100.2, 101.8, 89.2, 90.8], ['chicken', 100.2, 101.8, 89.2, 90.8]] },
  { en: "I'm putting up some lamps.", spot: [92.5, 88.2], cells: () => { const c = []; [[88, 93], [93, 90], [88, 84], [94, 94]].forEach(([x, z]) => c.push([x, Y0, z, B.fence], [x, Y0 + 1, z, B.fence], [x, Y0 + 2, z, B.torch])); return c; } },
  { en: "Let's have a picnic!", spot: [90.5, 94.2], cells: () => { S.rot = S.rot || {}; S.rot[fkey(89, Y0, 96)] = 1; S.rot[fkey(91, Y0, 96)] = 3; return [[90, Y0, 96, B.dtable], [89, Y0, 96, B.chair], [91, Y0, 96, B.chair]]; } },
  { en: "I'm building a big gate for our village!", spot: [84.5, 84.5], cells: () => { const xs = [80, 81, 82, 83, 84], top = Math.max(...xs.map(x => height(x, 82))) + 3, c = []; [80, 84].forEach(x => { for (let y = height(x, 82) + 1; y < top; y++) c.push([x, y, 82, B.wool_y]); }); xs.forEach(x => c.push([x, top, 82, x === 82 ? B.wool_r : B.wool_y])); return c; } }
];
// 🌻 제니 마을 (새 배치): 텐트 → 집(1층·2층) → 우물 → 테라스 → 차양·줄조명 → 꽃밭 → 양 우리 → 닭장 → 가로등 꽃길 → 큰 대문
// 지오가 놀러 오면 하루 2부분씩 눈앞에서 지어요
const TENT = () => { const c = []; for (let z = 84; z <= 87; z++) c.push([83, Y0, z, B.wool_y], [87, Y0, z, B.wool_y], [84, Y0 + 1, z, B.wool], [86, Y0 + 1, z, B.wool], [85, Y0 + 2, z, B.wool_y]); return c; };
const SUN_FIELD = (() => { const s = []; for (let x = 101; x <= 103; x++) for (let z = 82; z <= 95; z++) s.push([x, z]); for (let x = 80; x <= 81; x++) for (let z = 89; z <= 93; z++) s.push([x, z]); for (let x = 89; x <= 97; x++) for (let z = 102; z <= 103; z++) s.push([x, z]); return s; })();
const hY = (x, z) => height(x, z) + 1;
const JSTAGE = [
  { en: "I love sunflowers! I'm going to build my house here!", spot: [89.5, 86.5], cells: TENT },
  { en: "I'm building my house today!", spot: [94.5, 90.5], cells: () => { const c = [];
      for (let y = 0; y < 4; y++) for (let x = 89; x <= 99; x++) for (let z = 82; z <= 88; z++) { if (!(x === 89 || x === 99 || z === 82 || z === 88)) continue; if (x === 94 && z === 88 && y < 2) continue;
        const corner = (x === 89 || x === 99) && (z === 82 || z === 88), win = (y === 1 || y === 2) && ((z === 88 && [90, 91, 97, 98].includes(x)) || (z === 82 && [92, 96].includes(x)) || ((x === 89 || x === 99) && z === 85));
        c.push([x, Y0 + y, z, corner ? B.log : win ? B.glass : B.wood]); }
      c.push([94, Y0, 88, 'door']); return c; },
    floor: () => { const f = []; for (let x = 90; x <= 98; x++) for (let z = 83; z <= 87; z++) f.push([x, BASE, z, B.wood]); return f; } },
  { en: "My house is finished! I don't need my tent anymore!", spot: [92.5, 90.5], rm: TENT, bench: 1, cells: () => { const c = [];
      for (let x = 89; x <= 99; x++) for (let z = 82; z <= 88; z++) c.push([x, Y0 + 4, z, B.wood]);
      for (let x = 89; x <= 99; x++) for (let z = 82; z <= 88; z++) if (x === 89 || x === 99 || z === 82 || z === 88) c.push([x, Y0 + 5, z, B.fence]);
      for (let y = 5; y <= 7; y++) for (let x = 90; x <= 98; x++) for (let z = 83; z <= 87; z++) { if (!(x === 90 || x === 98 || z === 83 || z === 87)) continue; const win = y === 6 && ((z === 87 && [92, 96].includes(x)) || (z === 83 && x === 94) || ((x === 90 || x === 98) && z === 85)); c.push([x, Y0 + y, z, win ? B.glass : B.wool]); }
      for (let i = 0; i < 4; i++) for (let x = 89; x <= 99; x++) for (let z = 82 + i; z <= 88 - i; z++) if (i === 3 || z === 82 + i || z === 88 - i) c.push([x, Y0 + 8 + i, z, B.wool_r]);
      for (let y = 8; y <= 11; y++) c.push([97, Y0 + y, 83, B.brick]);
      S.rot = S.rot || {}; [84, 85, 86].forEach(x => { S.rot[fkey(x, Y0, 85)] = 0; c.push([x, Y0, 85, B.chair]); }); c.push([83, Y0, 85, B.flowerpot], [87, Y0, 85, B.flowerpot]); return c; } },
  { en: "I'm building a well.", spot: [86.5, 93.5], cells: () => { const c = []; for (let x = 83; x <= 85; x++) for (let z = 90; z <= 92; z++) c.push([x, Y0, z, x === 84 && z === 91 ? B.water : B.cobble]);
      [[83, 90], [85, 90], [83, 92], [85, 92]].forEach(([x, z]) => c.push([x, Y0 + 1, z, B.fence], [x, Y0 + 2, z, B.fence])); for (let x = 83; x <= 85; x++) for (let z = 90; z <= 92; z++) c.push([x, Y0 + 3, z, B.wool_r]); return c; } },
  { en: "I'm making a terrace!", spot: [94.5, 93.6], cells: () => { const c = []; S.rot = S.rot || {};
      [90, 92, 96, 98].forEach(x => { S.rot[fkey(x, Y0, 90)] = 0; S.rot[fkey(x, Y0, 92)] = 2; c.push([x, Y0, 91, B.dtable], [x, Y0, 90, B.chair], [x, Y0, 92, B.chair]); }); c.push([89, Y0, 89, B.flowerpot], [99, Y0, 89, B.flowerpot]); return c; },
    floor: () => { const f = []; for (let x = 89; x <= 99; x++) for (let z = 89; z <= 92; z++) f.push([x, BASE, z, B.wood]); return f; } },
  { en: "I'm putting up lights!", spot: [94.5, 94.2], awning: 1, cells: () => { const c = []; [89, 99].forEach(x => { for (let y = 0; y < 3; y++) c.push([x, Y0 + y, 93, B.fence]); }); return c; } },
  { en: "I'm planting flowers today!", spot: [97.5, 94.3], bed: 1, cells: () => { const c = []; for (let x = 95; x <= 100; x++) for (let z = 95; z <= 98; z++) if ((x === 95 || x === 100 || z === 95 || z === 98) && !((x === 95 || x === 100) && (z === 95 || z === 98))) c.push([x, Y0, z, B.flowerpot]); return c; },
    floor: () => { const f = []; for (let x = 96; x <= 99; x++) for (let z = 96; z <= 97; z++) f.push([x, BASE, z, B.farmland]); return f; } },
  { en: "I'm making a pen for my sheep.", spot: [89.7, 98.5], cells: () => { const c = []; for (let x = 82; x <= 88; x++) for (let z = 96; z <= 101; z++) if (x === 82 || x === 88 || z === 96 || z === 101) c.push([x, hY(x, z), z, x === 88 && z === 98 ? B.gate : B.fence]); return c; }, ani: [['sheep', 83.3, 87.7, 97.3, 100.7], ['sheep', 83.3, 87.7, 97.3, 100.7], ['sheep', 83.3, 87.7, 97.3, 100.7]] },
  { en: "I'm making a home for my chickens.", spot: [96.6, 98.5], cells: () => { const c = []; for (let x = 98; x <= 102; x++) for (let z = 96; z <= 100; z++) if (x === 98 || x === 102 || z === 96 || z === 100) c.push([x, hY(x, z), z, x === 98 && z === 98 ? B.gate : B.fence]); c.push([101, hY(101, 99), 99, B.wool_y]); return c; }, ani: [['chicken', 98.8, 100.6, 96.8, 99.2], ['chicken', 98.8, 100.6, 96.8, 99.2], ['chicken', 98.8, 100.6, 96.8, 99.2]] },
  { en: "I'm putting up some lamps.", spot: [88.5, 90.5], cells: () => { const c = []; [[88, 84], [87, 92], [100, 94], [92, 100]].forEach(([x, z]) => c.push([x, Y0, z, B.fence], [x, Y0 + 1, z, B.fence], [x, Y0 + 2, z, B.torch])); return c; },
    floor: () => { const f = [], add = (x, z) => f.push([x, BASE, z, B.sand]); for (let i = 0; i <= 5; i++) { add(82 + i, 83 + i); add(83 + i, 83 + i); } for (let z = 89; z <= 94; z++) add(88, z); for (let x = 89; x <= 94; x++) add(x, 94); return f; } },
  { en: "I'm building a big gate for our village!", spot: [84.5, 84.5], cells: () => { const xs = [80, 81, 82, 83, 84], top = Math.max(...xs.map(x => height(x, 82))) + 3, c = []; [80, 84].forEach(x => { for (let y = height(x, 82) + 1; y < top; y++) c.push([x, y, 82, B.wool_y]); }); xs.forEach(x => c.push([x, top, 82, x === 82 ? B.wool_r : B.wool_y])); return c; } }
  ,
  // ───── 🏠 제니 집 안 (마을이 다 된 뒤 · 지오가 오면 천천히) ─────
  { en: "I'm putting a ladder in my house.", stand: [92.5, 0, 85.6], rm: () => [[91, Y0 + 4, 84, B.wood]], cells: () => { S.rot = S.rot || {}; const c = []; for (let y = 0; y <= 4; y++) { S.rot[fkey(91, Y0 + y, 84)] = 0; c.push([91, Y0 + y, 84, B.ladder]); } return c; } },
  { en: "I'm fixing my roof.", stand: [94.5, 5, 85.5], cells: () => { const c = []; [90, 98].forEach(x => [[8, [83, 84, 85, 86, 87]], [9, [84, 85, 86]], [10, [85]]].forEach(([dy, zs]) => zs.forEach(z => c.push([x, Y0 + dy, z, dy === 9 && z === 85 ? B.glass : B.wool])))); return c; } },
  { en: "I'm making a fireplace.", stand: [96.5, 0, 85.5], smoke: 1, cells: () => [[97, Y0, 83, B.torch], [97, Y0 + 1, 83, B.brick], [97, Y0 + 2, 83, B.brick], [97, Y0 + 3, 83, B.brick]] },
  { en: "I'm setting up my kitchen.", stand: [92.5, 0, 85.6], cells: () => { S.rot = S.rot || {}; S.rot[fkey(98, Y0, 83)] = 0; return [[90, Y0, 83, B.furnace], [92, Y0, 83, B.table], [98, Y0, 83, B.chest]]; } },
  { en: "I'm putting a table and chairs here.", stand: [94.5, 0, 86.6], cells: () => { S.rot = S.rot || {}; S.rot[fkey(93, Y0, 85)] = 1; S.rot[fkey(95, Y0, 85)] = 3; return [[94, Y0, 85, B.dtable], [93, Y0, 85, B.chair], [95, Y0, 85, B.chair]]; } },
  { en: "I'm decorating my living room.", stand: [95.5, 0, 86.6], cells: () => { S.rot = S.rot || {}; [[93, 83, 0], [94, 83, 0], [96, 83, 0], [96, 85, 2]].forEach(([x, z, r]) => S.rot[fkey(x, Y0, z)] = r);
      return [[93, Y0, 83, B.painting], [94, Y0, 83, B.clock], [96, Y0, 83, B.bookshelf], [97, Y0, 84, B.rug], [97, Y0, 85, B.rug], [96, Y0, 85, B.chair], [90, Y0, 87, B.flowerpot], [91, Y0, 87, B.flowerpot], [97, Y0, 87, B.flowerpot], [98, Y0, 87, B.flowerpot]]; } },
  { en: "I'm decorating my bedroom.", stand: [95.5, 5, 85.5], cells: () => { const y = Y0 + 5; S.rot = S.rot || {}; [[94, 84, 0], [92, 86, 2], [93, 86, 2]].forEach(([x, z, r]) => S.rot[fkey(x, y, z)] = r);
      return [[96, y, 84, B.bed], [97, y, 84, B.lamp], [94, y, 84, B.painting], [94, y, 85, B.rug], [92, y, 86, B.wardrobe], [93, y, 86, B.bookshelf], [97, y, 86, B.flowerpot]]; } }
];
const JVIL = 11;   // 마을(바깥)은 11단계 · 그 뒤는 집 안 꾸미기 (키즈카페 등은 마을 완성 기준)
const JDONE = 'Our village is finished! Thank you, Jio!', JHOUSE = 'My house is ready! Come in, Jio!';
const HEARTS = [0, 3, 7, 12, 18];
const jen = () => S.jen;
const jHearts = () => HEARTS.filter(t => (jen().xp || 0) >= t).length;
const jPlayDays = () => S.pdays || 0;
const jReady = () => g.TEST || cnt().help >= R().sunHelp || jPlayDays() > R().sunDays;
let jenSmoke = null, jenLights = null, jenSpeed = 1, jenA = null, jenLab = null, jenHeartLab = null, sunLab = null, jenBuild = null, jenT = 0, jenSayT = 0, jenBub = null, jenStuck = 0, jenOwnSet = new Set(), jenNear = false;
const sunDecor = [], jenAni = [];
function cellsOf(st) { const out = []; st.cells().forEach(q => { if (q[3] === 'door') { out.push([q[0], q[1], q[2], B.door], [q[0], q[1] + 1, q[2], B.doort]); } else out.push(q); }); return out.filter((q, k, a) => a.findIndex(o => o[0] === q[0] && o[1] === q[1] && o[2] === q[2]) === k).sort((a, b) => a[1] - b[1]); }
function stageCells(i) { const st = JSTAGE[i]; return [...(st.rm ? st.rm().map(([x, y, z, id]) => [x, y, z, 0, id]) : []), ...(st.floor ? st.floor().map(q => [...q, 'floor']) : []), ...cellsOf(st)]; }
const jenRemoved = () => { const r = new Set(); for (let i = 0; i < Math.min(jen().built, JSTAGE.length); i++) if (JSTAGE[i].rm) JSTAGE[i].rm().forEach(([x, y, z]) => r.add(x + ',' + y + ',' + z)); return r; };
const jenOwn = (x, y, z) => jenOwnSet.has(x + ',' + y + ',' + z);
function placeJ(q) {
  const [x, y, z, id, how] = q, k = x + ',' + y + ',' + z;
  if (id === 0) { if (get(x, y, z) !== how) return false; setBlock(x, y, z, B.air); jenOwnSet.delete(k); return true; }   // 텐트 걷기
  if (how === 'floor') { const was = get(x, y, z); if (was !== B.grass && was !== B.dirt) return false; setBlock(x, y, z, id); jenOwnSet.add(k); return true; }
  if (get(x, y, z)) return false;
  setBlock(x, y, z, id); jenOwnSet.add(k); return true;
}
function sunflower(x, z) {
  const h = height(x, z); if (get(x, h + 1, z)) return;
  const gp = new THREE.Group(), st = box(.08, .95, .08, lam(0x3F8A2A)); st.position.y = .48;
  const lf = box(.3, .05, .12, lam(0x4FA03A)); lf.position.set(.1, .4, 0);
  const hd = box(.5, .5, .08, lam(0xFFD21F)); hd.position.y = 1.05; const ct = box(.24, .24, .1, lam(0x6A4518)); ct.position.set(0, 1.05, .02);
  gp.add(st, lf, hd, ct); gp.position.set(x + .5, h + 1, z + .5); gp.rotation.y = (Math.random() - .5) * .8; scene.add(gp); sunDecor.push(gp);
}
function jenDecor() {
  jenSmoke = null; sunDecor.forEach(m => scene.remove(m)); sunDecor.length = 0; jenAni.forEach(a => scene.remove(a.m)); jenAni.length = 0;
  const n = jen().built;
  SUN_FIELD.forEach(([x, z]) => sunflower(x, z));   // 🌻 제니가 반한 해바라기 밭 (처음부터 있어요)
  for (let i = 0; i < Math.min(n, JSTAGE.length); i++) {
    if (JSTAGE[i].bench) {   // 🌻 해바라기 벤치 등받이
      const gp = new THREE.Group(), y0 = Y0 + .95; const pet = new THREE.MeshLambertMaterial({ color: 0xFFD21F }), ctr = lam(0x6A4518);
      for (let a = 0; a < 8; a++) { const p = box(.32, .32, .06, pet); const th = a / 8 * Math.PI * 2; p.position.set(Math.cos(th) * .42, Math.sin(th) * .42, 0); gp.add(p); }
      const c_ = box(.48, .48, .08, ctr); gp.add(c_); gp.position.set(85.5, y0 + .55, 85.08); scene.add(gp); sunDecor.push(gp);
      const l = makeLabel('🌻 Sunflower Bench'); l.position.set(85.5, Y0 + 2.6, 85.5); scene.add(l); sunDecor.push(l);
    }
    if (JSTAGE[i].awning) {   // ☀️ 줄무늬 차양 + 💡 줄조명
      const aw = new THREE.Group(); for (let x = 89; x <= 99; x++) { const b_ = box(1, .1, 3.1, lam(x % 2 ? 0xE5333D : 0xFFFFFF)); b_.position.set(x + .5, Y0 + 3.15, 90.45); b_.rotation.x = .16; aw.add(b_); }
      const bulbs = [], line = (ax, ay, az, bx, by, bz, n) => { for (let k = 0; k <= n; k++) { const t = k / n, sag = Math.sin(t * Math.PI) * .35; const bl = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), new THREE.MeshBasicMaterial({ color: [0xFFE680, 0xFFC24D, 0xFFF3B0][k % 3] })); bl.position.set(ax + (bx - ax) * t, ay + (by - ay) * t - sag, az + (bz - az) * t); aw.add(bl); bulbs.push(bl); } };
      line(89.5, Y0 + 2.9, 93.5, 99.5, Y0 + 2.9, 93.5, 14); line(89.5, Y0 + 2.9, 93.5, 99.5, Y0 + 2.75, 92, 14); line(99.5, Y0 + 2.9, 93.5, 89.5, Y0 + 2.75, 92, 14);
      aw.userData.bulbs = bulbs; scene.add(aw); sunDecor.push(aw); jenLights = aw;
      const l = makeLabel("☀️ Jenny's Terrace"); l.position.set(94.5, Y0 + 4.2, 93.4); l.scale.multiplyScalar(1.3); scene.add(l); sunDecor.push(l);
    }
    if (JSTAGE[i].bed) [[96, 96], [97, 96], [98, 96], [99, 96], [96, 97], [97, 97], [98, 97], [99, 97]].forEach(([x, z], k) => { const f = new THREE.Group(), st_ = box(.05, .35, .05, lam(0x3F8A2A)), hd = box(.26, .14, .26, new THREE.MeshBasicMaterial({ color: k % 3 ? 0xFF8FB8 : 0xFFFFFF })); st_.position.y = .17; hd.position.y = .38; f.add(st_, hd); f.position.set(x + .5, Y0, z + .5); scene.add(f); sunDecor.push(f); });
    if (JSTAGE[i].smoke) {   // 🔥 벽난로 → 굴뚝 연기 몽글몽글
      const gp = new THREE.Group(), sm = new THREE.MeshLambertMaterial({ color: 0xE8E8E8, transparent: true, opacity: .75 }); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.45, .45, .45), sm.clone()); c.userData.ph = k / 5; gp.add(c); }
      gp.position.set(97.5, Y0 + 12, 83.5); scene.add(gp); sunDecor.push(gp); jenSmoke = gp;
    }
    (JSTAGE[i].ani || []).forEach(([k, x0, x1, z0, z1]) => { const m = animalModel(k); m.position.set(x0 + Math.random() * (x1 - x0), Y0, z0 + Math.random() * (z1 - z0)); scene.add(m); jenAni.push({ m, x0, x1, z0, z1, t: 0, tx: null, tz: null }); });
  }
  if (jen().homeSun) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, x = Math.round(CX + Math.cos(a) * 9), z = Math.round(CZ + 2 + Math.sin(a) * 9); if (pathDist(x, z) > 1.6) sunflower(x, z); }
}
function makeJenny() {
  const root = new THREE.Group(), skin = lam(0xF6D2B0), hair = lam(0xC07A2A), dress = lam(0xFFD21F);
  const face = faceTexture(P => { P('#F6D2B0', 0, 0, 16, 16); P('#C07A2A', 0, 0, 16, 4); P('#fff', 3, 7, 3, 3); P('#3A7AC0', 4, 8, 2, 2); P('#fff', 10, 7, 3, 3); P('#3A7AC0', 10, 8, 2, 2); P('#FF9AB0', 2, 11, 2, 1); P('#FF9AB0', 12, 11, 2, 1); P('#C0504A', 6, 12, 4, 1); P('#C0504A', 7, 13, 2, 1); });
  const head = box(.5, .5, .5, [hair, hair, hair, skin, new THREE.MeshLambertMaterial({ map: face }), hair]); head.position.y = 1.5;
  const pl = box(.16, .4, .16, hair); pl.position.set(-.33, 1.38, -.05); const pr = pl.clone(); pr.position.x = .33;
  const bow = box(.22, .1, .1, lam(0xFF6FA0)); bow.position.set(0, 1.8, -.1);
  const body = box(.46, .55, .3, dress); body.position.y = .98; const skirt = box(.6, .32, .42, dress); skirt.position.y = .6;
  const al = box(.14, .5, .14, skin); al.geometry.translate(0, -.22, 0); al.position.set(-.31, 1.22, 0); const ar = al.clone(); ar.position.x = .31; root.userData.arm = ar;
  const legs = box(.36, .44, .2, skin); legs.position.y = .22; const shoes = box(.4, .1, .26, lam(0xE5533D)); shoes.position.y = .05;
  root.add(head, pl, pr, bow, body, skirt, al, ar, legs, shoes);
  const mark = makeLabel('💬'); mark.position.set(0, 2.75, 0); mark.visible = false; root.add(mark); root.userData.mark = mark;
  return root;
}
function jenLabels() {
  if (jenLab) jenA.m.remove(jenLab); if (jenHeartLab) jenA.m.remove(jenHeartLab);
  jenLab = makeLabel('친구 제니 Jenny'); jenLab.position.set(0, 2.15, 0); jenA.m.add(jenLab);
  const h = jHearts(); jenHeartLab = makeLabel('💛'.repeat(h) + '🤍'.repeat(5 - h)); jenHeartLab.position.set(0, 2.5, 0); jenHeartLab.scale.multiplyScalar(.8); jenA.m.add(jenHeartLab);
}
function spawnJenny() {
  if (jenA) return;
  const m = makeJenny(); scene.add(m); m.traverse(o => o.userData.vill = 'jenny');
  jenA = { v: JV, m, b: { pos: new THREE.Vector3(JV.x, Y0 + .01, JV.z), vel: new THREE.Vector3(), w: .28, h: 1.8, ground: false }, tgt: null, tt: 0 };
  villagers.push(jenA); jenLabels();
}
function sunLabel() { if (sunLab) scene.remove(sunLab); sunLab = makeLabel(jen() ? '🌻 해바라기 마을' : '🌻 해바라기 마을 🔒'); sunLab.position.set(JC.x + .5, BASE + 7, JC.z + .5); scene.add(sunLab); }
function initJenny() {
  if (jen()) {
    if ((jen().v || 0) < 3) jenMigrate();
    const rmv = jenRemoved();
    for (let i = 0; i < Math.min(jen().built, JSTAGE.length); i++) stageCells(i).forEach(q => { const k = q[0] + ',' + q[1] + ',' + q[2]; if (q[3] && !(JSTAGE[i].cells === TENT && rmv.has(k))) jenOwnSet.add(k); });
    // 🩹 제니가 지은 블록이 사라졌으면 다시 채워요 (빈 자리만 · 걷은 텐트는 빼고)
    { let fix = 0; for (let i = 0; i < Math.min(jen().built, JSTAGE.length); i++) stageCells(i).forEach(q => { const k = q[0] + ',' + q[1] + ',' + q[2]; if (!q[3] || q[4] === 'floor' || rmv.has(k) && JSTAGE[i].cells === TENT) return; if (!get(q[0], q[1], q[2])) { setRaw(q[0], q[1], q[2], q[3]); VS()[k] = q[3]; relightAt(q[0], q[2]); dirty(q[0], q[2]); fix++; } }); if (fix) g.save(); }
    spawnJenny(); jenCatchUp(); jenDecor(); fenceDirty = true;   // 제니 침대(노란 이불) 다시 그리기
  }
  sunLabel();
}
function jenMigrate() {   // 예전 제니 마을(완성본)을 치우고 텐트부터 다시 시작해요 (제니가 놓은 블록만)
  const V = VS(), cellsO = st => { const out = []; st.cells().forEach(q => { if (q[3] === 'door') out.push([q[0], q[1], q[2], B.door], [q[0], q[1] + 1, q[2], B.doort]); else out.push(q); }); return out; };
  OLD_JSTAGE.forEach(st => cellsO(st).forEach(([x, y, z, id]) => { const k = x + ',' + y + ',' + z, v = V[k]; if (v === id || (id === B.gate && v === B.gateo) || (id === B.door && v === B.dooro) || (id === B.doort && v === B.doorot)) { delete V[k]; setRaw(x, y, z, 0); relightAt(x, z); dirty(x, z); } }));
  Object.assign(jen(), { v: 3, built: 0, prog: 0, said: -1, fullMsg: 0, dq: null }); g.save();
}
const JEN_PER_DAY = 2;
function jenQuota() { const d = jen().dq && jen().dq.d === today() ? jen().dq : (jen().dq = { d: today(), n: 0 }); return d; }
function jenDays() {}
function jenCatchUp() { jenBuild = jen().built < JSTAGE.length && jenQuota().n < JEN_PER_DAY ? stageCells(jen().built) : null; }
g.jenTest = check => check ? !!jen() : jenUnlock();
function jenBuildAll() {   // 체험판: 마을 전체를 한 번에
  for (let i = jen().built; i < JSTAGE.length; i++) stageCells(i).forEach(placeJ);
  Object.assign(jen(), { built: JSTAGE.length, prog: 0 }); jenBuild = null; g.save(); jenDecor();
}
function jenWelcome(then) {   // 새 친구가 이사 왔어요 (한 번만)
  if (jen().wel2) { then && then(); return; } jen().fullMsg = 1; jen().wel2 = 1;
  S.guide = { name: '🌻 해바라기 마을', x: JC.x, z: JC.z + 3 }; g.save(); hud();
  dogSay(worldOpen() ? '누가 해바라기 마을로 이사 왔대! 따라와! 멍!' : '누가 해바라기 마을로 이사 왔대! 훈련 끝나면 같이 놀러 가자! 멍!');
  giftReveal('🌻 해바라기 마을에 새 친구가 이사 왔어요!', [{ t: '새 친구 제니 Jenny 👧 해바라기를 정말 좋아해요' }, { t: '해바라기 밭에 집을 짓기 시작한대요 🔨' }], then);
}
function jenUnlock() {
  if (jen()) return;
  S.jen = { v: 3, open: today(), last: today(), pd: 1, built: 0, prog: 0, xp: 0, met: 0, lv: 1, talk: '', gift: '', help: '', ti: 0 };
  g.save(); spawnJenny(); jenCatchUp(); jenDecor(); sunLabel();
}
function jenWorld(dt) {
  if (!MEADOW) return;
  if (!worldOpen()) return;
  const t = today(); if (S.pdLast !== t) { S.pdLast = t; S.pdays = (S.pdays || 0) + 1; g.save(); }
  if (!jen()) { if (jReady()) jenUnlock(); return; }
  if (!jen().wel2) { if (!g.paused && !document.querySelector('#box #gok')) jenWelcome(); return; }   // 🌻 새 친구 이사 소식이 오늘 첫 번째
  if (!jenBuild && jen().built < JSTAGE.length && jenQuota().n < JEN_PER_DAY) jenCatchUp();
  if (jenSmoke) { const tt = performance.now() / 1000; jenSmoke.children.forEach(c => { const f = (tt * .25 + c.userData.ph) % 1; c.position.set(Math.sin(f * 6 + c.userData.ph * 9) * .3, f * 3.2, Math.cos(f * 5) * .2); c.scale.setScalar(.6 + f * 1.4); c.material.opacity = .8 * (1 - f); }); }
  if (jenLights) { const on = isNight() || env().t > .68; jenLights.userData.bulbs.forEach(b => b.visible = true); jenLights.userData.bulbs.forEach((b, k) => b.material.color.setHex(on ? [0xFFE680, 0xFFC24D, 0xFFF3B0][k % 3] : 0x9A9078)); }
  for (const a of jenAni) {   // 제니네 동물: 우리 안에서 어슬렁
    a.t -= dt; if (a.t <= 0) { a.t = 2 + Math.random() * 4; a.tx = a.x0 + Math.random() * (a.x1 - a.x0); a.tz = a.z0 + Math.random() * (a.z1 - a.z0); }
    const dx = a.tx - a.m.position.x, dz = a.tz - a.m.position.z, d = Math.hypot(dx, dz);
    if (d > .1) { a.m.position.x += dx / d * Math.min(d, .5 * dt); a.m.position.z += dz / d * Math.min(d, .5 * dt); a.m.rotation.y = Math.atan2(dx, dz); }
  }
  if (jenA && !jenNear && jenA.b.pos.distanceTo(P_.pos) < 10) { jenNear = true; if (!jen().met) dogSay('저기 새 친구가 있어! 톡 눌러 봐 👧'); }
}
function jenBubble(text) { text = ghostFix(text, ' 👀'); if (jenBub) jenA.m.remove(jenBub); jenBub = makeLabel(text); jenBub.position.set(0, 2.95, 0); jenA.m.add(jenBub); jenSayT = 4.5; }
const JLINE = [{"tell": "I love sunflowers! I'm setting up my tent here.", "half": "I have set up half of my tent!", "done": "I set up my tent!", "next": "Next, I'm going to build the walls.", "tmr": "Tomorrow, I'm going to build the walls. See you tomorrow!"}, {"tell": "Look! I'm building the walls.", "half": "I have built half of the walls!", "done": "I built the walls!", "next": "Next, I'm going to build the roof.", "tmr": "Tomorrow, I'm going to build the roof. See you tomorrow!"}, {"tell": "Look! I'm building the roof.", "half": "I have built half of the roof!", "done": "I built the roof!", "next": "Next, I'm going to build a well.", "tmr": "Tomorrow, I'm going to build a well. See you tomorrow!"}, {"tell": "Look! I'm building a well.", "half": "I have built half of the well!", "done": "I built the well!", "next": "Next, I'm going to build a terrace.", "tmr": "Tomorrow, I'm going to build a terrace. See you tomorrow!"}, {"tell": "Look! I'm building a terrace.", "half": "I have built half of the terrace!", "done": "I built the terrace!", "next": "Next, I'm going to put up the lights.", "tmr": "Tomorrow, I'm going to put up the lights. See you tomorrow!"}, {"tell": "Look! I'm putting up the lights.", "half": "I have put up half of the lights!", "done": "I put up the lights!", "next": "Next, I'm going to plant flowers.", "tmr": "Tomorrow, I'm going to plant flowers. See you tomorrow!"}, {"tell": "Look! I'm planting flowers.", "half": "I have planted half of the flowers!", "done": "I planted the flowers!", "next": "Next, I'm going to build a sheep pen.", "tmr": "Tomorrow, I'm going to build a sheep pen. See you tomorrow!"}, {"tell": "Look! I'm building a sheep pen.", "half": "I have built half of the sheep pen!", "done": "I built the sheep pen!", "next": "Next, I'm going to build a chicken coop.", "tmr": "Tomorrow, I'm going to build a chicken coop. See you tomorrow!"}, {"tell": "Look! I'm building a chicken coop.", "half": "I have built half of the chicken coop!", "done": "I built the chicken coop!", "next": "Next, I'm going to put up the lamps.", "tmr": "Tomorrow, I'm going to put up the lamps. See you tomorrow!"}, {"tell": "Look! I'm putting up the lamps.", "half": "I have put up half of the lamps!", "done": "I put up the lamps!", "next": "Next, I'm going to build a big gate.", "tmr": "Tomorrow, I'm going to build a big gate. See you tomorrow!"}, {"tell": "Look! I'm building a big gate.", "half": "I have built half of the big gate!", "done": "I built the big gate!", "next": "Next, I'm going to put a ladder in my house.", "tmr": "Tomorrow, I'm going to put a ladder in my house. See you tomorrow!"}, {"tell": "Look! I'm putting a ladder in my house.", "half": "I have put up half of the ladder!", "done": "I put a ladder in my house! Now I can go upstairs!", "next": "Next, I'm going to fix my roof.", "tmr": "Tomorrow, I'm going to fix my roof. See you tomorrow!"}, {"tell": "Oh no, my roof has holes! I'm fixing my roof.", "half": "I have fixed half of my roof!", "done": "I fixed my roof!", "next": "Next, I'm going to make a fireplace.", "tmr": "Tomorrow, I'm going to make a fireplace. See you tomorrow!"}, {"tell": "Look! I'm making a fireplace.", "half": "I have made half of the fireplace!", "done": "I made a fireplace! It's so warm!", "next": "Next, I'm going to set up my kitchen.", "tmr": "Tomorrow, I'm going to set up my kitchen. See you tomorrow!"}, {"tell": "Look! I'm setting up my kitchen.", "half": "I have set up half of my kitchen!", "done": "I set up my kitchen!", "next": "Next, I'm going to put a table and chairs here.", "tmr": "Tomorrow, I'm going to put a table and chairs here. See you tomorrow!"}, {"tell": "Look! I'm putting a table and chairs here.", "half": "I have put half of them here!", "done": "This chair is for you, Jio!", "next": "Next, I'm going to decorate my living room.", "tmr": "Tomorrow, I'm going to decorate my living room. See you tomorrow!"}, {"tell": "Look! I'm decorating my living room.", "half": "I have decorated half of my living room!", "done": "I decorated my living room!", "next": "Next, I'm going to decorate my bedroom.", "tmr": "Tomorrow, I'm going to decorate my bedroom. See you tomorrow!"}, {"tell": "Look! I'm decorating my bedroom.", "half": "I have decorated half of my bedroom!", "done": "I decorated my bedroom! My bed is yellow like a sunflower!", "next": "", "tmr": ""}];
const JB = { phase: 'work', t: 0, greeted: false, away: 99, seen: '', hit: 0 };
function needsPlace(q) { const [x, y, z, id, how] = q, cur = get(x, y, z); if (id === 0) return cur === how; if (how === 'floor') return cur === B.grass || cur === B.dirt; return !cur; }
function tickJenny(a, dt) {
  const dp = Math.hypot(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
  if (jenSayT > 0 && (jenSayT -= dt) <= 0 && jenBub) { a.m.remove(jenBub); jenBub = null; }
  const arm = a.m.userData.arm; arm.rotation.x *= .85;
  if (isNight() && JF.mode !== 'hide') {   // 🌙 밤: 진짜로 집(아직 없으면 텐트)에 들어가요
    if (JF.mode === 'follow' || JF.mode === 'visit' || JF.mode === 'snow' || JF.mode === 'coming') { if (JF.mode === 'snow') jfSnowEnd(true); JF.mode = 'home', JF.goHome = 1; }
    const sp = jen().built >= 2 ? [94.5, 89.6] : [85.5, 88.6], dx = sp[0] - a.b.pos.x, dz = sp[1] - a.b.pos.z, d = Math.hypot(dx, dz);
    if (a.m.visible) {
      if (d > 26 && dp > 20) a.b.pos.set(sp[0], Y0 + .01, sp[1]);
      if (d > .6) { a.b.vel.x = dx / d * 2.2; a.b.vel.z = dz / d * 2.2; a.m.rotation.y = Math.atan2(dx, dz); moveBody(a.b, dt); a.m.position.copy(a.b.pos); jenStuck += dt; if (jenStuck > 6) { a.b.pos.set(sp[0], Y0 + .01, sp[1]); jenStuck = 0; } }
      else { jenStuck = 0; a.b.vel.set(0, 0, 0); a.m.rotation.y = Math.PI; a.m.position.copy(a.b.pos); if (!JB.sleepAt) { JB.sleepAt = performance.now(); if (dp < 14 && !ghostOn()) { jenBubble('Good night! 🌙'); jspeak('Good night!'); } } else if (performance.now() - JB.sleepAt > 1500) a.m.visible = false; }
    }
    return;
  }
  if (!a.m.visible) { a.m.visible = true; JB.sleepAt = 0; const sp = jen().built >= 2 ? [94.5, 89.6] : [85.5, 88.6]; a.b.pos.set(sp[0], Y0 + .01, sp[1]); if (dp < 20 && !ghostOn()) jenBubble('Good morning! ☀️'); }
  if (tickJenFriend(a, dt)) return;
  if (tickTour(a, dt, dp)) return;
  // 👋 지오가 오면(날아와도) 먼저 반갑게 인사 → 지금 하는 일을 말하고(현재진행) → 한 칸씩 천천히 지어요
  if (dp < 18) JB.away = 0; else JB.away += dt;
  if (JB.away > 45) JB.greeted = false;
  if (jenBuild && !g.paused && dp < 18 && !JB.greeted && !ghostOn()) {
    JB.greeted = true; JB.phase = 'greet'; JB.t = 0; const t_ = JB.seen === today() ? "Oh, Jio! You're back! Welcome!" : "Oh, hi Jio! I'm so happy to see you!"; JB.seen = today(); jspeak(t_); jenBubble(t_); arm.rotation.x = -2.6;
  }
  if (jenBuild && ghostOn() && (JB.phase === 'greet' || JB.phase === 'tell')) { JB.phase = 'work'; JB.t = 0; JB.greeted = false; }
  if (jenBuild && JB.phase === 'greet') {
    JB.t += dt; const dx = P_.pos.x - a.b.pos.x, dz = P_.pos.z - a.b.pos.z, d = Math.hypot(dx, dz); a.m.rotation.y = Math.atan2(dx, dz);
    if (d > 3 && JB.t < 4) { a.b.vel.x = dx / d * 2.6; a.b.vel.z = dz / d * 2.6; } else { a.b.vel.x = a.b.vel.z = 0; if (JB.t % 1 < .5) arm.rotation.x = -2.6; }
    if (JB.t > 3.5 && !g.audioBusy()) { JB.phase = 'tell'; const L = JLINE[jen().built]; jspeak(L.tell); jenBubble(L.tell); JB.t = 0; }
  } else if (jenBuild && JB.phase === 'tell') {
    JB.t += dt; a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    if (JB.t > 2.5 && !g.audioBusy()) { JB.phase = 'work'; JB.t = 0; if (jen().said !== jen().built) { jen().said = jen().built; g.save(); setTimeout(() => lifeMoment('jenBuild'), 2500); } }
  } else if (jenBuild && JB.phase === 'tellNext') { JB.t += dt; a.b.vel.x = a.b.vel.z = 0; if (JB.t > 5 && !g.audioBusy()) { JB.phase = 'work'; JB.t = 0; }
  } else if (jenBuild && JB.phase === 'work' && dp < 30 && !g.paused) {   // 🔨 한 칸씩: 그 자리로 걸어가서 망치질 두 번 → 톡
    let q; while ((q = jenBuild[jen().prog]) && !needsPlace(q)) jen().prog++;
    if (q) {
      const [x, y, z] = q, cx = x + .5, cz = z + .5; let ox = a.b.pos.x - cx, oz = a.b.pos.z - cz, od = Math.hypot(ox, oz) || 1; ox /= od; oz /= od;
      const stand = JSTAGE[jen().built].stand, tx = stand ? stand[0] : cx + ox * 1.4, tz = stand ? stand[2] : cz + oz * 1.4, dx = tx - a.b.pos.x, dz = tz - a.b.pos.z, d = Math.hypot(dx, dz);
      const upst = stand && stand[1] > 0 && a.b.pos.y < Y0 + 4;   // 🪜 2층 일은 사다리로 올라가요 (모습은 순간이동)
      if (upst) { a.b.pos.set(tx, Y0 + stand[1] + .01, tz); a.b.vel.set(0, 0, 0); }
      else if (d > .45 && JB.t === 0) { a.b.vel.x = dx / d * 1.7; a.b.vel.z = dz / d * 1.7; a.m.rotation.y = Math.atan2(dx, dz); jenStuck += dt; if (jenStuck > (stand ? 2.5 : 4)) { if (stand) a.b.pos.set(tx, Y0 + stand[1] + .01, tz); else a.b.pos.set(tx, Math.max(height(Math.floor(tx), Math.floor(tz)) + 1.01, Math.min(y + .01, Y0 + 5)), tz); jenStuck = 0; } }
      else {
        a.b.vel.x = a.b.vel.z = 0; jenStuck = 0; a.m.rotation.y = Math.atan2(cx - a.b.pos.x, cz - a.b.pos.z); JB.t += dt;
        const iv = Math.max(.8, Math.min(2.6, 130 / jenBuild.length)) / jenSpeed;
        arm.rotation.x = -1.2 - Math.abs(Math.sin(JB.t / iv * Math.PI * 2)) * 1.1; if (Math.floor(JB.t / iv * 2) !== JB.hit) { JB.hit = Math.floor(JB.t / iv * 2); if (dp < 20) sfx('tap'); }
        const pb = (b, w, h) => x + 1 > b.x - w && x < b.x + w && z + 1 > b.z - w && z < b.z + w && y + 1 > b.y && y < b.y + h;
        if (JB.t >= iv && !pb(P_.pos, P_.w, P_.h) && !pb(a.b.pos, a.b.w, a.b.h)) {
          JB.t = 0; jen().prog++; if (placeJ(q)) { burst({ x, y, z }, q[3]); sfx('pop'); }
          const half = Math.floor(jenBuild.length / 2); if (jen().prog === half && jenBuild.length > 12 && dp < 20) { const t_ = JLINE[jen().built].half; jspeak(t_); jenBubble(t_); }
          g.save();
        } else if (JB.t >= iv) JB.t = iv * .7;   // 누가 그 자리에 서 있으면 잠깐 기다려요
      }
    } else {
      const L = JLINE[jen().built]; jen().built++; jen().prog = 0; jenBuild = null; jenQuota().n++; g.save(); jenDecor(); hearts(a, 6); JB.phase = 'work'; JB.t = 0;
      if (jen().built === JVIL && !jen().doneD) { jen().doneD = today(); g.save(); setTimeout(() => { jspeak(JDONE); jenBubble(JDONE); }, 300); }
      else if (jen().built >= JSTAGE.length) { jen().houseD = today(); g.save(); jspeak(L.done); jenBubble(L.done); setTimeout(() => { jspeak(JHOUSE); jenBubble(JHOUSE); dogSay('제니 집이 다 꾸며졌대! 들어가 보자! 🏠🐶'); }, 2600); }
      if (jen().built === JVIL + 1 && !S.seen.ladderTip) { S.seen.ladderTip = 1; g.save(); setTimeout(() => dogSay('지오도 제작대에서 나뭇가지 4개로 사다리를 만들 수 있어! 🪜🐶'), 6000); }
      if (jen().built === JVIL) { jenQuota().n = JEN_PER_DAY; g.save(); }   // 마을 완성한 날은 축하만
      if (jen().built < JSTAGE.length && jen().built !== JVIL) { const nx = jenQuota().n >= JEN_PER_DAY ? L.tmr : L.next; jspeak(L.done); jenBubble(L.done); setTimeout(() => { jspeak(nx); jenBubble(nx); }, 2300); if (jenQuota().n < JEN_PER_DAY) { jenCatchUp(); JB.phase = 'tellNext'; JB.t = 0; } }
    }
  } else if ((dp < 3.5 && !ghostOn()) || g.paused) { a.b.vel.x = a.b.vel.z = 0; if (dp < 3.5 && !ghostOn()) a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z); }
  else {
    a.tt -= dt; if (a.tt <= 0) { a.tt = 3 + Math.random() * 4; const bx = JV.box; a.tgt = Math.random() < .4 ? null : [bx[0] + Math.random() * (bx[1] - bx[0]), bx[2] + Math.random() * (bx[3] - bx[2])]; }
    if (a.tgt) { const dx = a.tgt[0] - a.b.pos.x, dz = a.tgt[1] - a.b.pos.z, d = Math.hypot(dx, dz); if (d > .3) { a.b.vel.x = dx / d * .9; a.b.vel.z = dz / d * .9; a.m.rotation.y = Math.atan2(dx, dz); } else { a.b.vel.x = a.b.vel.z = 0; a.tgt = null; } } else a.b.vel.x = a.b.vel.z = 0;
  }
  moveBody(a.b, dt); if (a.b.hitWall) { a.tgt = null; a.tt = 0; }
  if (a.b.pos.y < -5) a.b.pos.set(JV.x, Y0 + .01, JV.z); else if (collides(a.b.pos, a.b.w, a.b.h)) { let k = 0; while (collides(a.b.pos, a.b.w, a.b.h) && k++ < 8) a.b.pos.y += 1; if (k >= 8) a.b.pos.set(JV.x, Y0 + .01, JV.z); }
  a.m.position.copy(a.b.pos);
  a.m.userData.mark.visible = jen().talk !== today();
}
// ───────── 🏠 제니네 집들이: 집 안을 다 꾸미면 지오를 불러 한 곳씩 보여줘요 (한 번) ─────────
const JTOUR = [[96.5, 0, 85.6, "This is my fireplace. It's so warm!"], [91.6, 0, 85.6, 'This is my kitchen.'], [95.5, 0, 86.4, 'This chair is for you, Jio!'], [92.6, 0, 85.6, "Let's climb the ladder! My bedroom is upstairs."], [95.5, 5, 85.6, 'This is my bedroom. My bed is yellow like a sunflower!']];
const inJHouse = p => p.x >= 90 && p.x < 99 && p.z >= 83 && p.z < 88 && p.y >= Y0 - .5 && p.y < Y0 + 8;
function tickTour(a, dt, dp) {
  const J = jen(); if (!J || J.built < JSTAGE.length || J.tour || jenBuild || isNight() || JF.mode !== 'home' || g.paused) return false;
  const T = JB.tour || (JB.tour = { st: -1, t: 0, called: 0 });
  if (T.st < 0) {   // 문 앞에서 기다리며 불러요
    if (dp > 16) return false;
    if ((!T.called || T.t > 25) && !ghostOn()) { T.called = 1; T.t = 0; jspeak(JHOUSE); jenBubble(JHOUSE); a.m.userData.arm.rotation.x = -2.6; }
    T.t += dt; const dx = 94.5 - a.b.pos.x, dz = 89.6 - a.b.pos.z, d = Math.hypot(dx, dz);
    if (d > .4) { a.b.vel.x = dx / d * 2; a.b.vel.z = dz / d * 2; a.m.rotation.y = Math.atan2(dx, dz); } else { a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z); }
    moveBody(a.b, dt); if (collides(a.b.pos, a.b.w, a.b.h)) a.b.pos.set(94.5, Y0 + .01, 89.6); a.m.position.copy(a.b.pos);
    if (inJHouse(P_.pos) && !ghostOn()) { T.st = 0; T.t = 99; jspeak('Welcome to my house, Jio!'); jenBubble('Welcome to my house, Jio! 🏠'); }
    return true;
  }
  if (ghostOn()) { ghostSpin(a, dt); return true; }
  const sp = JTOUR[T.st]; T.t += dt;
  if (sp) {
    const ty = Y0 + sp[1] + .01, dx = sp[0] - a.b.pos.x, dz = sp[2] - a.b.pos.z, d = Math.hypot(dx, dz);
    if (sp[1] > 0 && a.b.pos.y < Y0 + 4) { if (P_.pos.y > Y0 + 4 || T.t > 30) a.b.pos.set(sp[0], ty, sp[2]); }   // 지오가 2층에 오면 같이 올라가요
    else if (d > .4) { a.b.vel.x = dx / d * 1.8; a.b.vel.z = dz / d * 1.8; a.m.rotation.y = Math.atan2(dx, dz); moveBody(a.b, dt); if ((T.stuck = (T.stuck || 0) + dt) > 3) { a.b.pos.set(sp[0], ty, sp[2]); T.stuck = 0; } }
    else { a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z); if (!T.said) { T.said = 1; T.t = 0; jspeak(sp[3]); jenBubble(sp[3]); } }
    a.m.position.copy(a.b.pos);
    const wait = sp[1] > 0 ? 6 : T.st === 3 ? 8 : 5;
    if (T.said && T.t > wait && !g.audioBusy() && (T.st !== 3 || P_.pos.y > Y0 + 4 || T.t > 30)) { T.st++; T.said = 0; T.t = 0; }
    return true;
  }
  J.tour = today(); jenXP('talk'); g.give('cookie', 1); paintHot(); hearts(a, 10); g.save();
  const bye = 'Thank you for coming, Jio! Here, have a cookie!'; jspeak(bye); jenBubble(bye);
  setTimeout(() => giftReveal("🏠 제니네 집들이!", [{ t: '제니가 예쁘게 꾸민 집을 구경했어요' }, { t: '쿠키 1개', img: g.img('cookie') }], () => {}), 2500);
  JB.tour = null; return false;
}
// ───────── 📮 친구 초대: 지오 집 근처에서 초대 목록 → 이름 → 영어로 초대 → 친구가 걸어와서 똑똑 ─────────
const FRIENDS = [{ id: 'jen', name: 'Jenny', ic: '👧', ok: () => !!(jen() && jen().met && jenA) }, { id: 'leo', name: 'Leo', ic: '🧒', ok: () => !!(S.leo && S.leo.met && leoA) }, { id: 'sop', name: 'Sophie', ic: '👩‍🎨', ok: () => !!(S.sop && S.sop.met && sopA) }];
function tickInvite() {
  let b = $('#invBtn'); if (!b) { b = document.createElement('button'); b.id = 'invBtn'; b.className = 'bk'; b.style.cssText = 'position:fixed;right:12px;top:214px;z-index:5;font:400 18px Jua;min-height:52px;display:none'; b.textContent = '📮 친구 초대'; b.onclick = inviteOpen; document.body.appendChild(b); }
  const near = MEADOW && S.home3d && Math.hypot(P_.pos.x - S.home3d[0], P_.pos.z - S.home3d[2]) < 12;
  b.style.display = near && worldOpen() && !g.paused && FRIENDS.some(f => f.ok()) ? '' : 'none';
}
function inviteOpen() {
  const fs = FRIENDS.filter(f => f.ok());
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📮 누구를 초대할까?</div>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${fs.map(f => `<button class="bk y" data-fr="${f.id}" style="font:400 24px Jua;min-width:150px">${f.ic} ${f.name}</button>`).join('')}</div>
    <p class="note">이사 온 친구가 늘어나면 여기에 이름이 생겨요</p><div class="nav"><button class="bk" id="ivX">◀ 나중에</button><span></span></div>`);
  document.querySelector('#box [data-c]').onclick = $('#ivX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-fr]').forEach(b => b.onclick = () => inviteSay(b.dataset.fr));
}
function inviteSay(id) {
  const f = FRIENDS.find(x => x.id === id), line = `${f.name}, can you come to my house?`;
  g.openModal(`<div class="h2">📮 ${f.ic} ${f.name} 초대하기</div><div id="ivBox"></div>`);
  g.sayBox($('#ivBox'), { en: line, ko: '', pron: '', id: 'invite' }, { free: true, nextLabel: '◀ 이전', skip: inviteOpen, pass: () => {
    let r, go = false;
    const nb = NBF[id], busy = nb ? ['follow', 'coming', 'knock'].includes(nb.st.mode) || nbBusy(id) : ['follow', 'visit', 'snow', 'coming'].includes(JF.mode);
    if (isNight()) r = "It's late. Let's play tomorrow!";
    else if (busy) r = "I'm already here, Jio!";
    else { r = "Sure! I'm coming!"; go = true; }
    nb ? nbTalk(id, r) : jspeak(r); g.openModal(`<div class="h2">${f.ic} ${f.name}</div>${dlgLine(r)}<div class="row">${dlgBtn()}</div><div class="nav"><span></span><button class="bk g" id="ivOk">좋아! ▶</button></div>`);
    dlgBind(); $('#ivOk').onclick = () => { g.closeModal(); if (go) { if (nb) { nbComeStart(id, 'home'); dogSay(`${id === 'leo' ? '레오' : '소피'}가 오고 있어! 🐶`); } else { jfComeStart('home'); dogSay('제니가 오고 있어! 🐶'); } } };
  } });
}
// ───────── ❓ 지오가 먼저 말 걸기: 친구 가까이 가면 ❓ 단추 → 짧은 말 고르기 → 소리 내어 말하기 → 친구가 상황에 맞게 대답 ─────────
const ASK = [{ en: 'What are you doing?', ic: '🙋' }, { en: "Let's play!", ic: '🎈' }, { en: "I'm hungry.", ic: '🍞' }, { en: "I'm bored.", ic: '😴' }, { en: 'Bye! See you!', ic: '👋' }];
const STU_DO = { Max: "I'm practicing magic!", Ella: "I'm reading in class.", Noah: "I'm looking for bugs!", Lily: "I'm flying on my broom!", Finn: "I'm casting a spell!" };
let askWho = null;
function askTarget() { if (ghostOn()) return null;
  if (g.paused || !worldOpen()) return null;
  if (MEADOW && jenA && jen() && jenA.m.visible && JF.mode !== 'hide' && jenA.b.pos.distanceTo(P_.pos) < 4.5) return { k: 'jen', name: 'Jenny' };
  if (MEADOW) for (const id of NB_IDS) { const F = NBF[id]; if (F.A && F.A.m.visible && nbS(id) && nbS(id).met && !nbBusy(id) && F.st.mode !== 'knock' && F.A.b.pos.distanceTo(P_.pos) < 4.5) return { k: id, name: F.name }; }
  if (!MEADOW && REGION === 'magic' && typeof students !== 'undefined') { const s = students.find(s => s.m.visible && s.m.position.distanceTo(P_.pos) < 4.5 && !(s.act && s.act.k === 'fly' && s.st2.ph === 'fly' && phaseNow() !== 'night')); if (s) return { k: 'stu', s, name: s.st.n }; }
  return null;
}
function tickAsk() {
  let b = $('#askBtn'); if (!b) { b = document.createElement('button'); b.id = 'askBtn'; b.className = 'bk y'; b.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:5;font:400 20px Jua;min-height:52px;display:none'; b.onclick = () => askOpen(); document.body.appendChild(b); }
  askWho = askTarget(); b.style.display = askWho ? '' : 'none'; if (askWho) b.textContent = `❓ ${askWho.name}에게 말 걸기`;
}
function askOpen() {
  const w = askWho; if (!w) return;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">❓ ${w.name}에게 뭐라고 할까?</div>
    <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${ASK.map((a, i) => `<button class="bk" data-ak="${i}" style="min-width:280px;font:700 22px 'Gowun Dodum'">${a.ic} ${g.esc(a.en)}</button>`).join('')}</div>
    <div class="nav"><button class="bk" id="akX">◀ 나중에</button></div>`);
  document.querySelector('#box [data-c]').onclick = $('#akX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-ak]').forEach(b => b.onclick = () => { const a = ASK[+b.dataset.ak]; g.speak(a.en);
    g.openModal(`<div class="h2">🗣 ${w.name}에게</div><div id="akBox"></div>`);
    g.sayBox($('#akBox'), { en: a.en, ko: '', pron: '', id: 'ask' }, { free: true, nextLabel: '◀ 다시 고르기', skip: askOpen, pass: () => { passMis(); askReply(w, +b.dataset.ak); } });
  });
}
function askReply(w, i) {
  const d = g.day(); d.ask = d.ask || {}; let line, act = null;
  if (w.k === 'jen') {
    const night = isNight();
    if (i === 0) line = night ? "I'm going to bed now." : JF.mode === 'snow' ? "I'm having a snowball fight with you!" : JF.mode === 'follow' ? "I'm playing with you!" : JF.mode === 'visit' ? "I'm visiting your house!" : jenBuild ? JLINE[jen().built].tell.replace(/^I love sunflowers! /, '') : JF.act === 'butterfly' ? "I'm chasing a butterfly!" : JF.act === 'dog' ? "I'm playing with Rungji!" : (JF.act = 'water', JF.actP = 0, JF.actT = 6, "I'm watering my flowers.");
    if (i === 1) { if (night) line = "It's late. Let's play tomorrow!"; else if (snowOn()) { line = "Let's have a snowball fight!"; act = jfSnowStart; } else { line = 'Okay! What do you want to play?'; act = () => jenMenu(jenA); } }
    if (i === 2) { if (!d.ask.jcookie) { d.ask.jcookie = 1; g.give('cookie', 1); paintHot(); line = 'Here, have a cookie!'; } else line = 'Sorry, I have no more cookies.'; }
    if (i === 3) { if (night) line = "Me too, but it's bedtime!"; else { line = "Let's play hide-and-seek!"; act = () => jfHideStart(); } }
    if (i === 4) { line = 'Bye, Jio! See you later!'; if (JF.mode === 'follow' || JF.mode === 'visit' || JF.mode === 'snow' || JF.mode === 'coming') { if (JF.mode === 'snow') jfSnowEnd(true); JF.mode = 'home', JF.goHome = 1; } }
    jspeak(line);
  } else if (NBF[w.k]) {
    const night = isNight(), F = NBF[w.k], go = w.k === 'leo' ? leoPKStart : sopPaintStart, tr = F.treat;
    if (i === 0) line = night ? "I'm going home now." : F.st.mode === 'follow' ? "I'm playing with you!" : F.doing;
    if (i === 1) { if (night) line = "It's late. Let's play tomorrow!"; else { line = F.play; act = go; } }
    if (i === 2) { if (!d.ask['t_' + w.k]) { d.ask['t_' + w.k] = 1; g.give(tr[0], 1); paintHot(); line = tr[1]; } else line = tr[2]; }
    if (i === 3) { if (night) line = "Me too, but it's bedtime!"; else { line = F.play2; act = go; } }
    if (i === 4) { line = 'Bye, Jio! See you later!'; if (['follow', 'coming', 'knock'].includes(F.st.mode)) { F.st.mode = 'going'; F.A.nav = null; } }
    nbTalk(w.k, line);
  } else {
    const s = w.s;
    const ph = phaseNow();
    if (i === 0) line = ph === 'night' ? "I'm going to bed now." : ph === 'class' && s.st.n !== 'Ella' ? "I'm going to class." : STU_DO[s.st.n] || "I'm practicing magic!";
    if (i === 1) { if (ph === 'night') line = "It's late. Let's play tomorrow!"; else { line = "Sure! Let's fly together!"; act = () => broomMenu(); } }
    if (i === 2) { if (!d.ask['c_' + s.st.n]) { d.ask['c_' + s.st.n] = 1; g.give('candy_lollipop', 1); paintHot(); line = 'Here, have a lollipop!'; } else line = 'Sorry, I have no more candy.'; }
    if (i === 3) { if (ph === 'night') line = "Me too, but it's bedtime!"; else { line = "Let's fly on our brooms!"; act = () => broomMenu(); } }
    if (i === 4) line = 'See you, Jio!';
    spk(s, line); if (i === 1 && act) { s.wave = 2.2; for (let k = 0; k < 8; k++) puff(s.m.position.clone().add(new THREE.Vector3(0, 1.6, 0)), 'spark'); }
  }
  g.save();
  g.openModal(`<div class="h2">${w.k === 'jen' ? '👧' : NBF[w.k] ? NBF[w.k].ic : '🧙'} ${w.name}</div>${dlgLine(line)}<div class="row"><button class="bk" id="akHear">🔊 다시 듣기</button>${dlgBtn()}</div><div class="nav"><button class="bk" id="akBack">◀ 다른 말 하기</button><button class="bk g" id="akOk">${act ? '좋아! ▶' : '닫기'}</button></div>`);
  $('#akHear').onclick = () => w.k === 'jen' ? jspeak(line) : NBF[w.k] ? nbTalk(w.k, line) : spk(w.s, line); dlgBind(); $('#akBack').onclick = askOpen; $('#akOk').onclick = () => { g.closeModal(); if (act) act(); };
}
// ───────── 👧 제니 = 진짜 친구: 혼자 놀기 · 반응 · 초대하면 따라오기 · 🙈 숨바꼭질 · 🚪 놀러 오기 ─────────
const JF = { mode: 'home', act: null, actT: 4, greetD: '', hide: null, hideT: 0, giggleT: 0, reactT: 0, visitD: '' };
const jfNear = (r = 12) => jenA && jenA.b.pos.distanceTo(P_.pos) < r;
const jfSay = (en, sec) => { if (!jenA) return; jenBubble(en); jspeak(en.replace(/ [^\x00-\x7F]+$/, '')); if (sec) jenSayT = sec; };
const HIDE_SPOTS = [[52, 6], [69, 25], [65, 15], [104, 52], [18, 53], [96, 99], [84, 100], [101, 90], [20, 99], [52, 64], [40, 40], [74, 46], [30, 70], [70, 74], [44, 84]];
function jfInvite() {
  g.openModal(`<div class="h2">🎈 제니와 같이 놀기</div><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: "Let's play together!", ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 이전', skip: () => jenMenu(jenA), pass: () => {
    g.closeModal(); JF.mode = 'follow'; jfSay("Yay! Let's go! 🎈"); jenXP('play'); hud();
  } });
}
function jfSnowInvite() {
  g.openModal(`<div class="h2">❄️ 제니와 눈싸움</div><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: "Let's have a snowball fight!", ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 이전', skip: () => jenMenu(jenA), pass: () => { g.closeModal(); jfSnowStart(); } });
}
function jfSnowStart(byHit) {
  if (isNight()) return;
  JF.mode = 'snow'; JF.snowT = 2.5; JF.hits = 0; JF.got = 0; jenXP('play'); hud();
  if ((S.inv.snowball || 0) < 5) { g.give('snowball', 5 - (S.inv.snowball || 0)); paintHot(); snowBtn(); }
  jfSay(byHit ? 'Hey! Snowball fight! ❄️' : 'Snowball fight! Get ready! ❄️', 3);
  dogSay('❄️ 눈싸움 시작! 제니 쪽을 보고 ❄️ 버튼 톡톡 = 던지기! 제니를 5번 맞히면 끝나요');
}
function jfSnowHit() {
  JF.hits = (JF.hits || 0) + 1;
  if (JF.hits >= 5) return jfSnowEnd();
  jfSay(g.shuf(['Oh no! ❄️', 'Hey! Ha ha!', "You're good!"])[0], 1.5);
  if ((S.inv.snowball || 0) < 2) { g.give('snowball', 3); paintHot(); snowBtn(); }
}
function jfSnowEnd(quiet) {
  if (JF.mode !== 'snow') return; JF.mode = 'follow';
  if (quiet) return; did('throw'); hearts(jenA, 8); jfSay('You win! That was so much fun! ❄️', 4); g.give('cookie', 1); paintHot(); g.save();
  giftReveal('❄️ 눈싸움 승리!', [{ t: `제니를 ${JF.hits}번 맞혔어요! (지오는 ${JF.got || 0}번 맞았어요)` }, { t: '쿠키 1개', img: g.img('cookie') }], () => {});
}
function jfBye() { if (GM) gameEnd(true);
  g.openModal(`<div class="h2">👋 제니 집에 보내기</div><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: 'Bye, Jenny!', ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 이전', skip: () => jenMenu(jenA), pass: () => { g.closeModal(); JF.mode = 'home', JF.goHome = 1; jfSay('Bye, Jio! See you later! 👋'); hud(); } });
}
// 🙈 진짜 숨는 자리: 지오 눈에서 안 보이는(나무·집·벽 뒤) 곳만 골라요
function hideSees(ax, ay, az, bx, by, bz) {   // a→b 사이에 가리는 블록이 없으면 true (보임)
  const d = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(d / .25);
  for (let i = 2; i < n - 1; i++) { const t = i / n, id = get(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), Math.floor(az + (bz - az) * t)); if (id && id !== B.glass && !isWater(id) && id !== B.torch) return false; }
  return true;
}
function findHideSpot() {
  const ex = P_.pos.x, ey = P_.pos.y + 1.5, ez = P_.pos.z, cands = [];
  for (let k = 0; k < 260; k++) {
    const a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 20, x = Math.floor(ex + Math.cos(a) * r), z = Math.floor(ez + Math.sin(a) * r);
    if (x < 4 || z < 4 || x > SX - 5 || z > SZ - 5) continue;
    let y = SY - 2; while (y > 0 && !get(x, y, z)) y--; const top = get(x, y, z);
    if (!top || isWater(top) || top === B.leaves || !solid(top)) continue; if (get(x, y + 1, z) || get(x, y + 2, z)) continue; if (y + 1 > ey + 4) continue;   // 지붕 위·물 위는 안 돼요
    const px = x + .5, pz = z + .5, py = y + 1;
    const seeHead = hideSees(ex, ey, ez, px, py + 1.2, pz), seeBody = hideSees(ex, ey, ez, px, py + .5, pz);
    if (seeHead || seeBody) continue;
    cands.push({ x: px, y: py, z: pz, r });
    if (cands.length >= 6) break;
  }
  if (cands.length) return cands[Math.floor(Math.random() * cands.length)];
  const sp = HIDE_SPOTS.map(([x, z]) => ({ x: x + .5, z: z + .5, d: Math.hypot(x - ex, z - ez) })).filter(q => q.d > 12 && q.d < 40).sort((a, b) => a.d - b.d)[0] || { x: JV.x, z: JV.z };
  return { x: sp.x, y: height(Math.floor(sp.x), Math.floor(sp.z)) + 1, z: sp.z };
}
function jfHideStart() { if (GM) gameEnd(true);
  const turns = [{ j: "Okay! Close your eyes and count to ten!", cards: [{ en: "Let's play hide-and-seek!" }] }];
  jspeak("Okay! Close your eyes and count to ten!");
  g.openModal(`<div class="h2">🙈 숨바꼭질 · Hide-and-Seek</div><p style="font:400 20px Jua">Jenny: "Okay! Close your eyes and count to ten!"</p><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: "Let's play hide-and-seek!", ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 이전', skip: () => jenMenu(jenA), pass: () => count(1) });
  const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const count = n => {
    if (n === 1) { const sp = findHideSpot(); JF.hide = [sp.x, sp.y + .01, sp.z]; }
    if (n > 10) {
      JF.mode = 'hide'; JF.hideT = 0; jenA.b.pos.set(...JF.hide); jenA.b.vel.set(0, 0, 0); jenA.m.scale.set(1, .72, 1);
      g.openModal(`<div class="h2">🙈 찾으러 가요!</div><div id="jfBox"></div>`);
      return g.sayBox($('#jfBox'), { en: 'Ready or not, here I come!', ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '바로 찾기 ▶', skip: () => g.closeModal(), pass: () => { g.closeModal(); dogSay('제니가 어디 숨었을까? 킁킁… 🐶'); } });
    }
    g.openModal(`<div style="font:400 90px Jua;color:#7A4FC8">${n}</div><div style="font:700 34px 'Gowun Dodum'">${NUMS[n - 1]}</div><p class="note">🙈 눈 감고 세는 중…</p>`);
    g.speak(NUMS[n - 1]); setTimeout(() => count(n + 1), 900);
  };
}
function jfFound() {
  JF.mode = 'follow'; jenA.m.scale.set(1, 1, 1); jenA.m.children.forEach(c => { if (c.isSprite) c.visible = true; }); if (jenA.m.userData.mark) jenA.m.userData.mark.visible = false; for (let i = 0; i < 14; i++) puff(new THREE.Vector3(jenA.b.pos.x, jenA.b.pos.y + 1.2, jenA.b.pos.z), 'spark');
  g.openModal(`<div class="h2">🎉 찾았다!</div><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: 'I found you!', ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '닫기', skip: () => g.closeModal(), pass: () => { g.closeModal(); jfSay('You found me! Ha ha! 😆', 4); jenXP('hide'); const d = g.day(); d.wMis = (d.wMis || 0) + 1; checkBonus(); g.save(); } });
}
function jfComeStart(vk) { JF.mode = 'coming'; JF.vk = vk || 'out'; JF.comeT = 0; JF.goHome = 0; JF.dchk = 0; JF.door = null; if (jenA) jenA.nav = null; if (JB.phase !== 'work') JB.phase = 'work'; }
function jfVisitTap() {
  const home = JF.vk === 'home';
  g.openModal(`<div class="h2">${home ? '🚪 똑똑! 제니가 놀러 왔어요' : '👋 제니가 놀러 왔어요'}</div><p style="font:400 20px Jua">Jenny: "${home ? 'Knock, knock! Can I come in?' : 'Hi, Jio! Can I play with you?'}"</p><div id="jfBox"></div>`);
  g.sayBox($('#jfBox'), { en: home ? 'Come in, Jenny!' : "Sure! Let's play!", ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 나중에', skip: () => { g.closeModal(); JF.mode = 'home', JF.goHome = 1; jfSay('Okay! See you later, Jio! 👋', 3); }, pass: () => { g.closeModal(); if (JF.door) { const [x, y, z] = JF.door.door; if (get(x, y, z) === B.door) toggleDoor({ x, y, z, id: B.door }); } JF.door = null; JF.mode = 'follow'; if (jenA) jenA.nav = null; jfSay(home ? 'Wow! Your house is so cool! 🏠' : 'Yay! 🎈', 5); jenXP('visit'); } });
}
// tickJenny 맨 앞에서 불러요. true를 돌려주면 원래 움직임(집 짓기·어슬렁)은 건너뛰어요
function tickJenFriend(a, dt) {
  if (coHolds(a)) { if (jenSayT > 0 && (jenSayT -= dt) <= 0 && jenBub) { a.m.remove(jenBub); jenBub = null; } return true; }   // 🤝 같이 노는 중
  a.homeOK = JF.mode === 'follow' || !!JF.goHome;
  const dp = Math.hypot(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z), t = performance.now() / 1000;
  if (isNight() && (JF.mode === 'follow' || JF.mode === 'visit')) { JF.mode = 'home', JF.goHome = 1; jfSay('I have to go home. Good night, Jio! 🌙', 4); }
  if (JF.mode === 'home' && JF.goHome) {   // 🏠 같이 놀다가 헤어지면: 걸어서 집으로: 걸어서 돌아가요 (멀리서 안 보이면 바로 도착)
    const dx = JV.x - a.b.pos.x, dz = JV.z - a.b.pos.z, d = Math.hypot(dx, dz);
    if (d > 8) {
      if (dp > 22 && navHidden(a.b.pos)) { a.b.pos.set(JV.x, Y0 + .01, JV.z); a.b.vel.set(0, 0, 0); a.m.position.copy(a.b.pos); a.nav = null; return true; }
      navTo(a, JV.x, JV.z, 3, dt);   // 🧭 벽은 돌아서 · 문으로 나가요
      if (jenSayT > 0 && (jenSayT -= dt) <= 0 && jenBub) { a.m.remove(jenBub); jenBub = null; }
      a.m.userData.mark.visible = false; return true;
    }
    JF.goHome = 0;
  }
  if (JF.mode === 'hide') {
    a.b.vel.set(0, 0, 0); a.b.pos.set(...JF.hide); a.m.position.copy(a.b.pos); a.m.children.forEach(c => { if (c.isSprite && c !== jenBub) c.visible = false; });   // 이름표도 숨겨요 a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    JF.hideT += dt; if ((JF.giggleT -= dt) <= 0 && dp < 9) { JF.giggleT = 4; jenBubble('Hee hee! 🤭'); jenSayT = 1.5; }
    if (JF.hideT > 60 && (JF.hideT % 20) < dt) dogSay(`킁킁… 제니는 ${dirKo(a.b.pos)} 쪽에 있는 것 같아! 🐶`);
    return true;
  }
  if (JF.mode === 'coming' && ghostOn() && !JF.door) { a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y += dt * 1.5; return true; }
  if (JF.mode === 'coming') {   // 🧭 걸어서 지오에게 (멀면 지오 화면 밖에서 나타나 걸어와요) · 지오가 집 안이면 문 밖에서 똑똑
    if (dp > 30) { const v = navSpawnNear(20); if (v) { a.b.pos.copy(v); a.b.vel.set(0, 0, 0); a.nav = null; } }
    if ((JF.dchk = (JF.dchk || 0) - dt) <= 0) { JF.dchk = 1; const d = jioDoorOut(); if (!!d !== !!JF.door) a.nav = null; JF.door = d; }
    const tx = JF.door ? JF.door.out[0] : P_.pos.x, tz = JF.door ? JF.door.out[1] : P_.pos.z, rest = navTo(a, tx, tz, 3.4, dt);
    if (JF.door ? rest > .7 : dp > 3.2) return true;
    JF.vk = JF.door ? 'home' : 'out';
    JF.mode = 'visit'; JF.knock = 0; JF.giggleT = 0; JF.waitT = 0; dogSay(JF.vk === 'home' ? '누가 왔나 봐! 🚪 제니다!' : '제니가 놀러 왔어! 🐶');
  }
  if ((JF.mode === 'visit' || JF.mode === 'snow') && ghostOn()) { ghostSpin(a, dt); return true; }
  if (JF.mode === 'visit') {   // 똑똑은 2번까지 · 그래도 대답이 없으면 혼자 집으로
    a.b.vel.set(0, 0, 0); moveBody(a.b, dt); a.m.position.copy(a.b.pos); a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    if (!g.paused && (JF.giggleT -= dt) <= 0 && dp < 14) {
      if ((JF.knock || 0) < 2) { JF.knock = (JF.knock || 0) + 1; JF.giggleT = JF.knock >= 2 ? 10 : 7; const L = JF.vk === 'home' ? 'Knock, knock! Can I come in?' : 'Hi, Jio! Can I play with you?'; jfSay(L + (JF.vk === 'home' ? ' 🚪' : ' 👋'), 3); jspeak(L); }
      else { JF.mode = 'home', JF.goHome = 1; jfSay('You look busy. See you later! 👋', 3); jspeak('You look busy. See you later!'); }
    }
    return true;
  }
  if (JF.mode === 'snow') {   // ❄️ 눈싸움: 6칸 떨어져서 옆으로 왔다 갔다, 가끔 지오에게 던져요
    const ang = Math.atan2(a.b.pos.x - P_.pos.x, a.b.pos.z - P_.pos.z) + Math.sin(t * .7) * dt * .9, R = 6, tx = P_.pos.x + Math.sin(ang) * R, tz = P_.pos.z + Math.cos(ang) * R, dx = tx - a.b.pos.x, dz = tz - a.b.pos.z, d = Math.hypot(dx, dz);
    if (dp > 26) { a.b.pos.set(tx, P_.pos.y + .3, tz); a.b.vel.set(0, 0, 0); }
    else if (d > .5) { const sp = Math.min(4.5, 1 + d * 1.2); a.b.vel.x = dx / d * sp; a.b.vel.z = dz / d * sp; if (a.b.ground && a.b.hitWall) a.b.vel.y = 7; } else a.b.vel.x = a.b.vel.z = 0;
    a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z);
    moveBody(a.b, dt); if (a.b.pos.y < -5 || collides(a.b.pos, a.b.w, a.b.h)) a.b.pos.set(tx, P_.pos.y + .5, tz); a.m.position.copy(a.b.pos);
    if (!g.paused && (JF.snowT -= dt) <= 0) { JF.snowT = 3.5 + Math.random() * 2.5; a.m.userData.arm.rotation.x = -2.6; setTimeout(() => jenA && (jenA.m.userData.arm.rotation.x = 0), 350);
      const from = new THREE.Vector3(a.b.pos.x, a.b.pos.y + 1.4, a.b.pos.z), miss = Math.random() < .35, to = new THREE.Vector3(P_.pos.x + (miss ? (Math.random() - .5) * 3 : 0), P_.pos.y + 1.1, P_.pos.z + (miss ? (Math.random() - .5) * 3 : 0)), dd = to.clone().sub(from), dist = dd.length();
      dd.normalize(); dd.y += dist * .018; throwSnow(from, dd.normalize(), 'jenny'); if (Math.random() < .4) jfSay(g.shuf(['Catch this! ❄️', 'Here it comes!', 'Hee hee! ❄️'])[0], 1.5); }
    if (jenSayT > 0 && (jenSayT -= dt) <= 0 && jenBub) { a.m.remove(jenBub); jenBub = null; }
    a.m.userData.mark.visible = false; return true;
  }
  if (JF.mode === 'follow') {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), tx = P_.pos.x - fz * 1.6 - fx * .8, tz = P_.pos.z + fx * 1.6 - fz * .8, dx = tx - a.b.pos.x, dz = tz - a.b.pos.z, d = Math.hypot(dx, dz);
    if (dp > 26 && !ghostOn() && navHidden(a.b.pos)) { const v = navSpawnNear(14); if (v) { a.b.pos.copy(v); a.b.vel.set(0, 0, 0); a.nav = null; } }
    if (ghostOn()) { a.b.vel.x = a.b.vel.z = 0; moveBody(a.b, dt); a.m.position.copy(a.b.pos); a.m.rotation.y += dt * 1.4; }   // 👻 두리번두리번
    else if (d > .9 && dp > 1.8) navTo(a, tx, tz, Math.min(5.5, 2 + dp * .8), dt);   // 🧭 벽은 돌아서 따라와요
    else { a.b.vel.x = a.b.vel.z = 0; a.m.rotation.y = Math.atan2(P_.pos.x - a.b.pos.x, P_.pos.z - a.b.pos.z); moveBody(a.b, dt); a.m.position.copy(a.b.pos); }
    if (jenSayT > 0 && (jenSayT -= dt) <= 0 && jenBub) { a.m.remove(jenBub); jenBub = null; }
    a.m.userData.mark.visible = false; return true;
  }
  // 🏠 집에 있을 때: 지오가 오면 손 흔들며 달려오고, 혼자서도 놀아요
  if (dp < 13 && !ghostOn() && JF.greetD !== today() && !jenBuild && !g.paused) { JF.greetD = today(); jfSay('Jio! Over here! 👋', 3); a.m.userData.arm.rotation.x = -2.6; }
  if (!jenBuild && dp > 3.5 && dp < 30 && !g.paused) {
    if ((JF.actT -= dt) <= 0) { JF.actT = 7 + Math.random() * 6; JF.act = g.shuf(['water', 'butterfly', 'dog', 'water', 'butterfly'])[0]; JF.actP = 0; }
    if (JF.act === 'water' && (JF.actP += dt) < 3) { a.b.vel.x = a.b.vel.z = 0; a.m.userData.arm.rotation.x = -1.2 + Math.sin(t * 6) * .2; if (Math.random() < dt * 8) puff(new THREE.Vector3(a.b.pos.x + Math.sin(a.m.rotation.y) * .8, a.b.pos.y + .6, a.b.pos.z + Math.cos(a.m.rotation.y) * .8), 'smoke'); }
    if (JF.act === 'dog' && D_.pos.distanceTo(a.b.pos) < 8 && (JF.actP += dt) < 3) { const dx = D_.pos.x - a.b.pos.x, dz = D_.pos.z - a.b.pos.z, d = Math.hypot(dx, dz); if (d > 1) { a.b.vel.x = dx / d * 1.8; a.b.vel.z = dz / d * 1.8; a.m.rotation.y = Math.atan2(dx, dz); } else { a.b.vel.x = a.b.vel.z = 0; a.m.userData.arm.rotation.x = -1 + Math.sin(t * 8) * .3; if (JF.actP > 1 && JF.actP < 1 + dt) { hearts({ b: { pos: D_.pos.clone(), h: .8 } }, 3); jenBubble('Good boy! 💕'); jenSayT = 2; } } moveBody(a.b, dt); a.m.position.copy(a.b.pos); return true; }
    if (JF.act === 'butterfly') { if (!JF.bf) { JF.bf = makeBug('butterfly'); scene.add(JF.bf); JF.bfA = 0; } JF.bfA += dt; JF.bf.position.set(a.b.pos.x + Math.cos(JF.bfA * 1.3) * 1.6, a.b.pos.y + 1.5 + Math.sin(JF.bfA * 3) * .3, a.b.pos.z + Math.sin(JF.bfA * 1.3) * 1.6); JF.bf.userData.wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * 12) * .9);
      if ((JF.actP += dt) < 5) { const dx = JF.bf.position.x - a.b.pos.x, dz = JF.bf.position.z - a.b.pos.z, d = Math.hypot(dx, dz); a.b.vel.x = dx / d * 1.4; a.b.vel.z = dz / d * 1.4; a.m.rotation.y = Math.atan2(dx, dz); a.m.userData.arm.rotation.x = -2.2; moveBody(a.b, dt); a.m.position.copy(a.b.pos); return true; } }
    else if (JF.bf) { scene.remove(JF.bf); JF.bf = null; }
  }
  // 🚪 오후에 하루 한 번: 지오가 집(침대) 근처에 있으면 놀러 와요
  // 📮 엄마 리모컨으로 보낸 친구: 지오가 있는 곳으로 찾아가요 (엄마 이야기는 없어요)
  const dd = g.day(); if (dd.visitPend === 'jen' && JF.mode === 'home' && !JB.tour && !isNight() && !g.paused && worldOpen()) { dd.visitPend = ''; dd.visitGo = (dd.visitGo || 0) + 1; g.save(); jfComeStart(); }
  return false;
}
function dirKo(p) { const dx = p.x - P_.pos.x, dz = p.z - P_.pos.z; return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? '동쪽(→)' : '서쪽(←)') : (dz > 0 ? '남쪽(↓)' : '북쪽(↑)'); }
function jenReact(kind) {   // 지오가 뭔가 하면 반응해요 (40초에 한 번)
  if (ghostOn() || !jenA || !jfNear(12) || JF.mode === 'hide' || performance.now() - JF.reactT < 40000) return;
  JF.reactT = performance.now();
  const L = { build: ['Wow, nice building!', 'Cool! Can I help?', "You're so good at building!"], eat: ['Yummy!', 'Is it good?'] }[kind];
  if (L) jfSay(g.shuf(L)[0] + ' ✨', 3);
}

// 🗣 대화: 제니가 말하면 → 대답 카드 고르기 → 소리 내어 말하기 → 제니가 대답
const J_GREET = ['Hi Jio! How are you doing?', 'Good to see you, Jio! How are you today?', "Hey Jio! How's it going?"];
const C_GREET = [{ en: "I'm good, thanks!", r: "That's great!" }, { en: "I'm great! How about you?", r: "I'm great too, thanks for asking!" }, { en: "I'm a little tired.", r: "Oh no! Let's take it easy today." }];
const J_TOPIC = [
  { lv: 1, j: "What's your favorite food?", c: ['I like bread.', 'I like apples.', 'I like cake.'], r: 'Yum! I like that too!' },
  { lv: 1, j: "What's your favorite color?", c: ['I like pink.', 'I like blue.', 'I like purple.'], r: 'My favorite color is yellow, like sunflowers!' },
  { lv: 1, j: 'Do you like animals?', c: ['Yes, I love dogs!', 'Yes, I like cats.', 'I like pigs.'], r: 'Me too! I have two sheep.' },
  { lv: 2, j: 'What did you do today?', c: ['I went to school.', 'I studied English.', 'I played with my dog.'], r: 'Sounds fun!' },
  { lv: 2, j: 'What are you building these days?', c: ["I'm building a house.", "I'm building a fence.", "I'm making a farm."], r: "Wow, that's so cool!" },
  { lv: 3, j: 'What do you want to do tomorrow?', c: ['I want to plant flowers.', 'I want to build a house.', 'I want to play with you.'], r: "Let's do it together!" },
  { lv: 3, j: 'Do you like winter?', c: ['Yes, I love snow!', "No, it's too cold.", 'I like summer more.'], r: 'I like spring. Flowers bloom in spring!' },
  { lv: 4, j: 'Can you help me with my garden?', c: ['Sure, I can help!', 'Of course!'], r: "Thank you! You're so kind." }
];
const J_BYE = { j: 'See you tomorrow, Jio!', cards: [{ en: 'See you tomorrow!' }, { en: 'Bye, Jenny!' }] };
const jPlayTurn = () => snowOn()
  ? { j: 'Do you want to have a snowball fight?', cards: [{ en: "Yes! Let's play!", r: 'Yay! Get ready!', go: 'snow' }, { en: 'Maybe later.', r: 'Okay! See you later, Jio!' }] }
  : { j: 'Do you want to play with me?', cards: [{ en: "Yes! Let's play!", r: "Yay! Let's go!", go: 'play' }, { en: 'Maybe later.', r: 'Okay! See you later, Jio!' }] };
function jenGo(go) { if (go === 'snow') return jfSnowStart(); if (go === 'play') { JF.mode = 'follow'; jfSay("Yay! Let's go! 🎈"); jenXP('play'); hud(); } }
const J_BYE_N = { j: 'Good night, Jio! Sweet dreams!', cards: [{ en: 'Good night, Jenny!' }, { en: 'Good night!' }] };
function weatherTurn() {   // 하늘과 맞는 카드만 통과
  const w = env().w, others = g.shuf(Object.keys(WX).filter(k => k !== w)).slice(0, 2);
  return { j: "How's the weather today?", cards: g.shuf([w].concat(others)).map(k => ({ en: WX[k].en, r: WX[k].r, bad: k !== w })) };
}
const J_INTRO = [
  { j: "Hi! I'm Jenny. I just moved here. What's your name?", cards: [{ en: "I'm Jio. Nice to meet you!", r: 'Nice to meet you too, Jio!' }, { en: 'Hi Jenny! My name is Jio.', r: 'Nice to meet you too, Jio!' }] },
  { j: 'I love flowers and animals. Do you want to be friends?', cards: [{ en: 'Yes! Let\'s be friends!', r: 'Yay! We are friends now!' }, { en: 'Sure! I love animals too.', r: 'Yay! We are friends now!' }] }
];
const J_EVENT = {
  2: { j: "I'm so happy we're friends!", cards: [{ en: 'Me too!' }], gift: () => { g.give('cookie', 4); return [{ t: '쿠키 4', img: g.img('cookie') }]; } },
  3: { j: "This is for you. It's my favorite flowerpot!", cards: [{ en: 'Thank you so much!' }], gift: () => { g.give('flowerpot', 2); return [{ t: '화분 2', img: g.img('flowerpot') }]; } },
  4: { j: "Let's plant flowers together!", cards: [{ en: "Okay, let's go!" }, { en: 'Sounds great!' }], gift: () => { jen().homeSun = 1; jenDecor(); return [{ t: '🌻 지오 집터에 해바라기가 피었어요!' }]; } },
  5: { j: "You're my best friend, Jio!", cards: [{ en: "You're my best friend too!" }], gift: () => { g.give('diamond', 3); g.give('emerald', 5); const w = g.giveWear && g.giveWear(); return [{ t: '💛 단짝 친구 배지!' }, { t: '다이아 3', img: g.img('diamond') }, { t: '에메랄드 5', img: g.img('emerald') }].concat(w ? [{ t: `${S.dogName} 옷: ${w}` }] : []); } }
};
const jTop = () => `<div class="h2">👧 Jenny <span style="font-size:18px">${'💛'.repeat(jHearts())}${'🤍'.repeat(5 - jHearts())}</span></div>`;
function jenConvo(turns, done) {
  let i = 0, passes = 0, go = null;
  const choose = () => {
    const t = turns[i]; if (!t) return done(passes, go);
    jspeak(t.j); jenBubble(t.j);
    g.openModal(`<button class="bk close" data-c="1">✕</button>${jTop()}
      ${dlgLine(t.j)}
      <div class="row"><button class="bk" id="jHear">🔊 다시 듣기</button>${dlgBtn()}</div>
      <p class="note">🗣 대답을 하나 골라서 소리 내어 말해요</p>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">${t.cards.map((c, k) => `<button class="bk" data-jc="${k}" style="font:700 22px 'Gowun Dodum',sans-serif;min-width:260px">${dlgCard(c.en)}</button>`).join('')}</div>`);
    document.querySelector('#box [data-c]').onclick = () => { g.closeModal(); done(passes); };
    $('#jHear').onclick = () => jspeak(t.j); dlgBind();
    document.querySelectorAll('#box [data-jc]').forEach(b => b.onclick = () => { const c = t.cards[+b.dataset.jc]; if (c.bad) { jspeak('Hmm, look at the sky!'); jenBubble('Hmm, look at the sky! ☁'); b.style.background = '#F7B0A8'; b.disabled = true; return g.toast('하늘을 보고 다시 골라요 👀'); } speakCard(c); });
  };
  const speakCard = c => {
    g.openModal(`${jTop()}<div id="jcBox"></div>`);
    g.sayBox($('#jcBox'), { en: c.en, ko: '', pron: '', id: 'jenny' }, {
      free: true, nextLabel: '◀ 다른 대답', skip: choose,
      pass: () => {
        passes++; if (c.go) go = c.go; const d = g.day(); d.wMis = (d.wMis || 0) + 1; g.save(); checkBonus(); hud();
        if (!c.r) { i++; return choose(); }
        jspeak(c.r); jenBubble(c.r); hearts(jenA, 3);
        g.openModal(`${jTop()}${dlgLine(c.r)}
          <div class="row"><button class="bk" id="jHear">🔊 다시 듣기</button>${dlgBtn()}</div>
          <div class="nav"><button class="bk" id="jPrev">◀ 이전</button><button class="bk g" id="jNext">다음 ▶</button></div>`);
        $('#jHear').onclick = () => jspeak(c.r); dlgBind(); $('#jPrev').onclick = choose; $('#jNext').onclick = () => { i++; choose(); };
      }
    });
  };
  choose();
}
function jenXP(kind) {
  const t = today(), J = jen(); if (J[kind] === t) return; J[kind] = t;
  const h0 = jHearts(); J.xp = (J.xp || 0) + 1; g.save(); jenLabels(); hearts(jenA, 6);
  if (jHearts() > h0) g.toast(`💛 제니와 더 친해졌어요! 하트 ${jHearts()}개`);
}
function talkJenny(a) {
  if (JF.mode === 'hide') return jfFound();
  if (JF.mode === 'visit') return jfVisitTap();
  const J = jen(), t = today();
  if (!J.met) return jenConvo(J_INTRO, p => { if (p) { J.met = 1; J.lv = 1; jenXP('talk'); g.toast('👧 제니와 친구가 됐어요! 💛'); } jenMenu(a); });
  if ((J.lv || 1) < jHearts()) { const lv = (J.lv || 1) + 1, ev = J_EVENT[lv]; return jenConvo([ev], p => { if (!p) return; J.lv = lv; g.save(); jenLabels(); giftReveal(`💛 제니 하트 ${lv}개!`, ev.gift(), () => jenMenu(a)); paintHot(); }); }
  if (J.talk !== t) {
    const tops = J_TOPIC.filter(q => q.lv <= jHearts()), tp = tops[(J.ti || 0) % tops.length];
    const gj = isNight() ? 'Good evening, Jio! How are you doing?' : env().t < .2 ? 'Good morning, Jio! How are you today?' : J_GREET[Math.floor(Math.random() * J_GREET.length)];
    const mid = env().w !== 'sunny' || (J.ti || 0) % 2 === 0 ? weatherTurn() : { j: tp.j, cards: tp.c.map(en => ({ en, r: tp.r })) };
    const turns = [{ j: gj, cards: C_GREET }, mid, isNight() ? J_BYE_N : jPlayTurn()];
    return jenConvo(turns, (p, go) => { if (p) { J.ti = (J.ti || 0) + 1; jenXP('talk'); } if (go) { g.closeModal(); return jenGo(go); } jenMenu(a); });
  }
  jenMenu(a);
}
// 💡 제니의 꾸미기 아이디어: "How can I decorate my house?" → 제니가 가구 하나를 추천 → 지오가 놓으면 칭찬 선물
const JTIP = { sofa: 'Put a sofa in your living room!', tv: 'Put a TV in your living room!', plant: 'Put a big plant next to the window!', curtain: 'Hang some curtains on the window!', fridge: 'Put a fridge in your kitchen!', stove: 'Put a stove in your kitchen!', sink: 'Put a sink in your kitchen!', bathtub: 'Make a bathroom with a bathtub!', basin: 'Put a washbasin in your bathroom!', mirror: 'Put a mirror in your bathroom!', bunkbed: 'Put a bunk bed in your bedroom!', toybox: 'Put a toy box in your bedroom!', chandelier: 'Hang a chandelier on the ceiling!', lights: 'Hang some string lights on the ceiling!', fountain: 'Put a fountain in your yard!', swing: 'Put a swing in your yard!', mailbox: 'Put a mailbox next to your door!', flowerbox: 'Put a flower box under the window!', cushion: 'Put some cushions on the floor!', rug: 'Put a rug in your living room!', lamp: 'Put a lamp next to your bed!' };
function jenDecoTip() {
  g.openModal(`<div class="h2">🏠 꾸미기 아이디어</div><div id="jtBox"></div>`);
  g.sayBox($('#jtBox'), { en: 'How can I decorate my house?', ko: '', pron: '', id: 'jen' }, { free: true, nextLabel: '◀ 이전', skip: () => jenMenu(jenA), pass: () => {
    const placed = new Set(Object.values(S.vox3d || {})), pool = Object.keys(JTIP).filter(k => !placed.has(B[k])), k = (pool.length ? g.shuf(pool) : g.shuf(Object.keys(JTIP)))[0];
    S.jtip = { k, d: today() }; g.save();
    jenConvo([{ j: JTIP[k], cards: [{ en: 'Good idea! Thank you!', r: "I can't wait to see it!" }, { en: "Okay! I'll try!", r: "I can't wait to see it!" }] }], () => { g.closeModal(); say(`💡 제니 아이디어: ${g.ITEMS[k]} — 제작대나 가구 가게(Bella)에서 구할 수 있어요`); });
  } });
}
function jtipCheck(k) {
  if (!S.jtip || S.jtip.k !== k) return; S.jtip = null; g.give('emerald', 3); g.save(); paintHot();
  if (jenA && jenA.m.visible && jenA.b.pos.distanceTo(P_.pos) < 14) jfSay('Wow, so pretty! 💛', 4); else setTimeout(() => dogSay('제니가 보면 정말 좋아하겠다! 🐶'), 600);
  setTimeout(() => giftReveal('💛 제니 아이디어 완성!', [{ t: `${enOf(k)} — 정말 멋져요!` }, { t: '에메랄드 3', img: g.img('emerald') }]), 900);
}
function jenMenu(a) {
  const nx = HEARTS[jHearts()], foods = Object.keys(FOOD).filter(k => S.inv[k] > 0);
  g.openModal(`<button class="bk close" data-c="1">✕</button>${jTop()}
    <p class="note">${nx != null ? `다음 하트까지 💛 ${nx - (jen().xp || 0)} · 하루에 대화·부탁·선물 한 번씩 하트가 차요` : '제니와 단짝 친구예요! 💛'}</p>
    <div class="row"><button class="bk g" id="jTalk">🗣 이야기하기</button><button class="bk y" id="jHelp">🤝 제니 부탁</button><button class="bk" id="jGift">🎁 선물하기</button></div>
    <div class="row">${JF.mode === 'follow' ? '<button class="bk" id="jfBye">👋 Bye, Jenny! (집에 보내기)</button>' : '<button class="bk g" id="jfGo">🎈 같이 놀자!</button>'}<button class="bk b" id="jfHide">🙈 숨바꼭질</button></div><div class="row"><button class="bk g" id="jGames">🎲 다른 놀이 하자!</button><button class="bk y" id="jDeco">🏠 꾸미기 아이디어</button></div>
    <div id="jGifts"></div><div class="row"><button class="bk" id="jBye">닫기</button></div>`);
  if ($('#jfGo')) $('#jfGo').onclick = () => snowOn() && !isNight() ? jfSnowInvite() : jfInvite(); if ($('#jfBye')) $('#jfBye').onclick = jfBye; $('#jfHide').onclick = () => isNight() ? g.toast('밤엔 숨바꼭질하기 어두워요 🌙') : jfHideStart();
  const close = () => g.closeModal();
  document.querySelector('#box [data-c]').onclick = close; $('#jBye').onclick = close;
  $('#jTalk').onclick = () => { if (jen().talk === today()) { const tops = J_TOPIC.filter(q => q.lv <= jHearts()), tp = g.shuf(tops)[0]; jenConvo([{ j: tp.j, cards: tp.c.map(en => ({ en, r: tp.r })) }], () => jenMenu(a)); } else talkJenny(a); };
  $('#jHelp').onclick = () => talkVillager(a); $('#jDeco').onclick = jenDecoTip; $('#jGames').onclick = () => gameMenu('jen');
  $('#jGift').onclick = () => {
    $('#jGifts').innerHTML = foods.length ? `<p class="note">제니에게 줄 음식을 골라요</p><div class="row">${foods.map(k => `<button class="bk" data-jg="${k}" style="min-height:56px"><img src="${g.img(k)}" style="width:36px;height:36px;image-rendering:pixelated;vertical-align:middle"> ${S.inv[k]}</button>`).join('')}</div>` : '<p class="note">가방에 음식이 없어요 🍎</p>';
    document.querySelectorAll('#box [data-jg]').forEach(b => b.onclick = () => { const k = b.dataset.jg; S.inv[k]--; g.save(); paintHot(); close(); jspeak('Wow, thank you so much!'); jenBubble('Wow, thank you so much! 💕'); jenXP('gift'); });
  };
}

// ───────── 🛋 가구 모델 · 톡 하면 ─────────
const jarGlassM = new THREE.MeshLambertMaterial({ color: 0xBFE6FF, transparent: true, opacity: .25, depthWrite: false }), jarEdgeM = new THREE.MeshLambertMaterial({ color: 0xE8F6FF });
const clothMatC = {}; const clothMat = c => clothMatC[c] || (clothMatC[c] = new THREE.MeshLambertMaterial({ color: c }));
const furnM = { rope: new THREE.MeshLambertMaterial({ color: 0xC9A26B }), glow: new THREE.MeshBasicMaterial({ color: 0xFFD27A }), wood: new THREE.MeshLambertMaterial({ color: 0xA9793F }), dark: new THREE.MeshLambertMaterial({ color: 0x6A4518 }), brick: new THREE.MeshLambertMaterial({ color: 0xB0503A }), green: new THREE.MeshLambertMaterial({ color: 0x3F9A3A }), white: new THREE.MeshLambertMaterial({ color: 0xFFF8E7 }), blue: new THREE.MeshLambertMaterial({ color: 0x2E7BB0 }), pink: new THREE.MeshLambertMaterial({ color: 0xFF9AC0 }), gold: new THREE.MeshLambertMaterial({ color: 0xF2C230 }) };
const FCOL = [0xFF8FC0, 0x4FA3F7, 0xFFD21F, 0x3FB84A, 0x9B5CE0, 0xE5533D, 0x7FCBF2], TVC = [0x7FD0FF, 0xFFB3D9, 0xB8F28A, 0xFFE080], fountains = [];
const FLOWERC = [0xFF6FA0, 0xE5333D, 0xFFE14D, 0x9A3FB0, 0x3F8FD0], RUGC = [0xE5533D, 0x2E7BB0, 0x3F9A3A, 0xF2C230, 0x9A3FB0];
const PAINTS = ['flower', 'apple', 'heart', 'cake', 'pumpkin', 'diamond'];
const paintTex = {}; function paintOf(k) { if (paintTex[k]) return paintTex[k]; const t = new THREE.CanvasTexture(g.canvas16(k)); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return paintTex[k] = new THREE.MeshBasicMaterial({ map: t }); }
const fkey = (x, y, z) => x + ',' + y + ',' + z;
const rotOf = (x, y, z) => { const k = fkey(x, y, z), r = (S.rot || {})[k]; return r != null ? r : (MEADOW && FROT[k]) || 0; };
function addR(w, h, d, lx, ly, lz, m, x, y, z, r) {   // r: 0 앞=+z · 1 앞=+x · 2 앞=-z · 3 앞=-x
  const th = r * Math.PI / 2, c = Math.round(Math.cos(th)), s = Math.round(Math.sin(th));
  const wx = lx * c + lz * s, wz = -lx * s + lz * c, sw = r % 2 ? d : w, sd = r % 2 ? w : d;
  addBox(sw, h, sd, x + .5 + wx, y + ly, z + .5 + wz, m);
}
function drawFurn(id, x, y, z) {
  if (id === B.rail || id === B.prail || id === B.wslide) return drawRail(id, x, y, z);
  const r = rotOf(x, y, z), k = fkey(x, y, z), A = (w, h, d, lx, ly, lz, m) => addR(w, h, d, lx, ly, lz, m, x, y, z, r);
  if (id === B.ladder) { A(.08, 1, .08, -.34, .5, -.42, furnM.wood); A(.08, 1, .08, .34, .5, -.42, furnM.wood); [.15, .4, .65, .9].forEach(h => A(.62, .07, .07, 0, h, -.42, furnM.dark)); return; }   // 🪜 뒤쪽 벽에 붙어요
  if (id === B.chair) { A(.6, .1, .6, 0, .45, 0, furnM.wood); [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]].forEach(([a, b]) => A(.08, .42, .08, a, .21, b, furnM.dark)); A(.6, .6, .08, 0, .78, -.26, furnM.wood); }
  if (id === B.dtable) { A(.96, .1, .96, 0, .82, 0, furnM.wood); [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].forEach(([a, b]) => A(.1, .78, .1, a, .39, b, furnM.dark)); const fd = (S.tfood || {})[k]; if (fd) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ map: texOf(g.img(fd)), transparent: true, alphaTest: .3, side: THREE.DoubleSide })); m.position.set(x + .5, y + 1.15, z + .5); fenceGroup.add(m); spinners.push(m); } }
  if (id === B.bookshelf) { A(.98, .98, .45, 0, .5, -.25, furnM.dark); [.3, .72].forEach(h => [-.34, -.17, 0, .17, .34].forEach((a, i) => A(.13, .28, .3, a, h, -.06, [furnM.brick, furnM.blue, furnM.gold, furnM.green, furnM.pink][(i + (h > .5 ? 2 : 0)) % 5]))); }
  if (id === B.flowerpot) { A(.42, .36, .42, 0, .18, 0, furnM.brick); A(.06, .36, .06, 0, .52, 0, furnM.green); const fc = FLOWERC[((S.flower || {})[k] || 0) % FLOWERC.length]; A(.28, .2, .28, 0, .78, 0, new THREE.MeshLambertMaterial({ color: fc })); A(.1, .1, .3, 0, .86, 0, furnM.gold); }
  if (id === B.painting) { A(.06, .9, .06, -.3, .45, -.05, furnM.dark); A(.06, .9, .06, .3, .45, -.05, furnM.dark); A(.84, .64, .06, 0, .72, .02, furnM.dark); A(.72, .52, .02, 0, .72, .06, paintOf(PAINTS[((S.paint || {})[k] || 0) % PAINTS.length])); }
  if (id === B.lamp) { const on = !(S.lampOff || {})[k]; A(.34, .08, .34, 0, .04, 0, furnM.dark); A(.08, .62, .08, 0, .38, 0, furnM.dark); A(.44, .32, .44, 0, .82, 0, on ? flameM : furnM.white); }
  if (id === B.rug) { A(.98, .04, .98, 0, .02, 0, new THREE.MeshLambertMaterial({ color: RUGC[((S.rugc || {})[k] || 0) % RUGC.length] })); A(.8, .05, .8, 0, .025, 0, new THREE.MeshLambertMaterial({ color: 0xFFF8E7, transparent: true, opacity: .35 })); }
  if (id === B.dogbed) { A(.86, .16, .86, 0, .08, 0, furnM.blue); A(.86, .14, .1, 0, .2, -.38, furnM.blue); A(.64, .08, .62, 0, .18, .04, furnM.pink); }
  if (id === B.bugjar) {   // 🫙 곤충 병: 하루하루 자라는 모습이 보여요
    A(.62, .74, .62, 0, .39, 0, jarGlassM); A(.66, .08, .66, 0, .78, 0, furnM.wood); A(.66, .05, .66, 0, .025, 0, furnM.dark);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => A(.03, .72, .03, a * .3, .39, b * .3, jarEdgeM));
    A(.5, .04, .4, 0, .08, 0, furnM.green);
    const st = jarStage(jarOf(k)), GM = c => clothMat(c);
    if (st === 0) [[-.12, -.06], [.04, .08], [.13, -.1]].forEach(([a, b]) => A(.08, .09, .08, a, .15, b, GM(0xFFF8DC)));
    if (st === 1) { for (let i = 0; i < 4; i++) A(.1, .1, .1, -.2 + i * .11, .15, 0, GM(i % 2 ? 0x8CE06A : 0x7CD65A)); A(.12, .12, .12, .25, .17, 0, GM(0x4C9A2A)); }
    if (st === 2) { A(.03, .14, .03, 0, .67, 0, furnM.dark); A(.15, .32, .15, 0, .45, 0, GM(0x8CC56A)); A(.1, .08, .16, 0, .3, 0, GM(0x6FA24E)); }
    if (st === 3) { A(.05, .05, .26, 0, .4, 0, furnM.dark); A(.24, .02, .22, -.14, .42, .03, GM(0xFF8FD8)); A(.24, .02, .22, .14, .42, .03, GM(0xFFB347)); A(.18, .02, .16, -.12, .41, -.13, GM(0xC77DFF)); A(.18, .02, .16, .12, .41, -.13, GM(0x5CE1E6)); }
  }
  if (id === B.wardrobe) {   // 🚪 옷장: 산 옷이 옷걸이에 걸려 보여요
    A(.96, 1.86, .06, 0, .93, -.45, furnM.dark); [-.46, .46].forEach(a => A(.06, 1.86, .5, a, .93, -.2, furnM.wood)); A(.98, .08, .52, 0, 1.86, -.2, furnM.wood); A(.98, .1, .52, 0, .05, -.2, furnM.wood); A(.86, .03, .03, 0, 1.62, -.2, furnM.gold);
    (S.closet || []).filter(id_ => !['hat', 'glasses'].includes(CLOTHES[cKey(id_)].slot)).slice(-6).forEach((id_, i) => { const k_ = cKey(id_), ln = k_ === 'dress' ? .95 : k_ === 'pants' ? .85 : k_ === 'scarf' ? .7 : .55; A(.1, ln, .34, -.33 + i * .13, 1.58 - ln / 2, -.2, clothMat(CCOL[cCol(id_)])); });
  }
  if (id === B.clock) { A(.5, .98, .36, 0, .49, -.05, furnM.wood); A(.36, .32, .02, 0, .74, .14, furnM.white); A(.03, .12, .02, 0, .78, .155, furnM.dark); A(.1, .03, .02, .04, .74, .155, furnM.dark); A(.08, .22, .02, 0, .3, .14, furnM.gold); }
  // 🏠 집 꾸미기 가구 (방마다)
  const FC = () => clothMat(FCOL[((S.fcol || {})[k] || 0) % FCOL.length]), on = !(S.lampOff || {})[k], WM = clothMat(0xF4F4F4), GR = clothMat(0xA8A8A8), WT = clothMat(0x7FD0FF);
  if (id === B.ropeladder) { A(.05, 1, .05, -.3, .5, -.42, furnM.rope); A(.05, 1, .05, .3, .5, -.42, furnM.rope); [.12, .37, .62, .87].forEach(h => A(.62, .06, .1, 0, h, -.42, furnM.wood)); return; }   // 🪜 밧줄 사다리
  if (id === B.bridge) { [-.36, -.12, .12, .36].forEach(a => A(.2, .08, .96, a, .92, 0, furnM.wood)); A(.03, .03, 1, -.47, 1.35, 0, furnM.rope); A(.03, .03, 1, .47, 1.35, 0, furnM.rope); [-.47, .47].forEach(a => [-.45, .45].forEach(b => A(.04, .45, .04, a, 1.12, b, furnM.rope))); return; }   // 🌉 흔들 다리 (위에 걸어요)
  if (id === B.zipline) { A(.18, 2.7, .18, 0, 1.35, 0, furnM.dark); A(.5, .08, .08, 0, 2.6, 0, furnM.dark); A(.12, .12, .12, 0, 2.6, 0, furnM.gold); ZIPS.push([x, y, z]); return; }   // 🛝 짚라인 기둥
  if (id === B.firepole) { A(.08, 1, .08, 0, .5, 0, furnM.gold); return; }   // 🚒 미끄럼 봉
  if (id === B.hammock) { A(.06, .9, .06, -.45, .45, 0, furnM.dark); A(.06, .9, .06, .45, .45, 0, furnM.dark); A(.84, .06, .5, 0, .42, 0, clothMat(0x4FA3F7)); A(.84, .04, .06, 0, .46, .24, furnM.rope); A(.84, .04, .06, 0, .46, -.24, furnM.rope); return; }
  if (id === B.pulley) { A(.04, 1, .04, 0, .5, 0, furnM.rope); A(.2, .2, .06, 0, .9, 0, furnM.dark); A(.4, .28, .4, 0, .2, 0, furnM.wood); A(.36, .05, .36, 0, .35, 0, furnM.dark); return; }   // 🧺 도르래 바구니
  if (id === B.scope) { A(.06, .7, .06, 0, .35, 0, furnM.dark); [[-.12, -.12], [.12, -.12], [0, .14]].forEach(([a, b]) => A(.04, .5, .04, a, .25, b, furnM.dark)); A(.12, .12, .6, 0, .8, .05, furnM.gold); A(.16, .16, .06, 0, .8, .36, furnM.dark); return; }   // 🔭 망원경
  if (id === B.birdhouse) { A(.08, .5, .08, 0, .25, 0, furnM.dark); A(.4, .36, .4, 0, .68, 0, furnM.wood); A(.48, .08, .48, 0, .9, 0, furnM.brick); A(.12, .12, .02, 0, .7, .21, furnM.black || furnM.dark); return; }
  if (id === B.lantern) { const on = lampOn(idx(x, y, z)); A(.3, .06, .3, 0, .05, 0, furnM.dark); A(.24, .3, .24, 0, .24, 0, on ? furnM.glow || flameM : furnM.white); A(.32, .06, .32, 0, .42, 0, furnM.dark); A(.04, .12, .04, 0, .52, 0, furnM.dark); return; }   // 🏮 랜턴 (눌러서 켜고 끄기)
  if (id === B.flag) { A(.05, 1, .05, -.2, .5, 0, furnM.dark); A(.42, .28, .03, .02, .84, 0, clothMat(0xE5333D)); A(.08, .08, .04, .02, .84, .02, furnM.gold); return; }
  if (id === B.parasol) { A(.08, 1.9, .08, 0, .95, 0, furnM.white); [[0xE5333D, 0], [0xFFFFFF, 1], [0xE5333D, 2], [0xFFFFFF, 3]].forEach(([c, i]) => { const m = clothMat(c); A(i % 2 ? .5 : 1.4, .08, i % 2 ? 1.4 : .5, 0, 1.9 - i * .001, 0, m); }); A(1.0, .06, 1.0, 0, 1.86, 0, clothMat(0xFFD21F)); A(.5, .04, .5, 0, .02, 0, furnM.white); }
  if (id === B.sunbed) { const c = FC(); A(.6, .08, .96, 0, .3, .02, c); A(.6, .08, .4, 0, .5, -.36, c); [[-.26, -.4], [.26, -.4], [-.26, .42], [.26, .42]].forEach(([a, b]) => A(.06, .28, .06, a, .14, b, furnM.white)); }
  if (id === B.sofa) { const c = FC(); A(.96, .28, .72, 0, .24, .06, c); A(.96, .5, .2, 0, .56, -.36, c); [-.42, .42].forEach(a => A(.14, .42, .72, a, .4, .06, c)); A(.34, .1, .5, -.18, .42, .08, furnM.white); A(.34, .1, .5, .18, .42, .08, furnM.white); [[-.4, .35], [.4, .35], [-.4, -.35], [.4, -.35]].forEach(([a, b]) => A(.08, .1, .08, a, .05, b, furnM.dark)); }
  if (id === B.tv) { const tv = (S.tvOn || {})[k]; A(.9, .3, .42, 0, .15, -.2, furnM.wood); A(.92, .58, .08, 0, .62, -.3, furnM.dark); A(.8, .48, .02, 0, .62, -.255, tv ? clothMat(TVC[Math.floor(performance.now() / 1500) % TVC.length]) : clothMat(0x1A1A1A)); }
  if (id === B.cushion) { const c = FC(); A(.62, .16, .62, 0, .08, 0, c); A(.2, .04, .2, 0, .17, 0, furnM.white); }
  if (id === B.plant) { A(.42, .36, .42, 0, .18, 0, furnM.brick); A(.08, .4, .08, 0, .55, 0, furnM.dark); A(.56, .4, .56, 0, .85, 0, furnM.green); A(.34, .3, .34, .08, 1.15, .05, clothMat(0x52B848)); }
  if (id === B.curtain) { const c = FC(), op = (S.curtOpen || {})[k]; A(.98, .05, .05, 0, .96, -.44, furnM.gold); if (op) { A(.16, .88, .05, -.4, .5, -.42, c); A(.16, .88, .05, .4, .5, -.42, c); } else { A(.48, .88, .04, -.24, .5, -.42, c); A(.48, .88, .04, .24, .5, -.42, c); } }
  if (id === B.fridge) { A(.9, 1.84, .72, 0, .92, -.1, WM); A(.92, .03, .74, 0, 1.24, -.1, GR); A(.05, .36, .05, .34, 1.5, .28, GR); A(.05, .5, .05, .34, .8, .28, GR); }
  if (id === B.stove) { const fire = (S.stoveOn || {})[k]; A(.94, .88, .8, 0, .44, -.08, WM); A(.62, .32, .02, 0, .4, .33, clothMat(0x333333)); [[-.22, -.2], [.22, -.2], [-.22, .1], [.22, .1]].forEach(([a, b]) => A(.24, .04, .24, a, .9, b, fire ? flameM : furnM.dark)); [-.3, -.1, .1, .3].forEach(a => A(.06, .06, .04, a, .78, .33, furnM.dark)); }
  if (id === B.sink) { A(.94, .84, .8, 0, .42, -.08, furnM.wood); A(.96, .06, .82, 0, .87, -.08, GR); A(.56, .04, .44, 0, .9, -.05, WT); A(.06, .3, .06, 0, 1.04, -.38, GR); A(.06, .06, .2, 0, 1.18, -.3, GR); }
  if (id === B.bathtub) { A(.96, .5, .9, 0, .25, 0, WM); A(.82, .04, .76, 0, .47, 0, WT); [[-.4, -.38], [.4, -.38], [-.4, .38], [.4, .38]].forEach(([a, b]) => A(.1, .08, .1, a, .02, b, furnM.gold)); A(.06, .3, .06, -.38, .65, -.38, GR); }
  if (id === B.basin) { A(.2, .72, .2, 0, .36, -.22, WM); A(.64, .16, .46, 0, .78, -.16, WM); A(.44, .03, .3, 0, .86, -.14, WT); A(.05, .16, .05, 0, .95, -.36, GR); }
  if (id === B.mirror) { A(.64, .96, .05, 0, .62, -.45, furnM.gold); A(.54, .84, .02, 0, .62, -.42, clothMat(0xCFEFFF)); A(.1, .5, .01, -.12, .7, -.41, furnM.white); }
  if (id === B.bunkbed) { const c = FC(); [[-.44, -.44], [.44, -.44], [-.44, .44], [.44, .44]].forEach(([a, b]) => A(.08, 1.9, .08, a, .95, b, furnM.wood)); A(.9, .14, .9, 0, .25, 0, c); A(.9, .14, .9, 0, 1.25, 0, clothMat(FCOL[(((S.fcol || {})[k] || 0) + 2) % FCOL.length])); A(.4, .1, .24, 0, .36, -.3, furnM.white); A(.4, .1, .24, 0, 1.36, -.3, furnM.white); A(.9, .05, .05, 0, 1.55, .44, furnM.wood); [.5, .8, 1.1].forEach(h => A(.05, .05, .3, .44, h, .2, furnM.wood)); }
  if (id === B.toybox) { const c = FC(); A(.86, .5, .6, 0, .25, 0, c); A(.9, .06, .64, 0, .53, 0, furnM.wood); A(.18, .22, .18, .2, .65, .05, clothMat(0xC9873E)); A(.12, .12, .12, -.18, .62, 0, clothMat(0xE5333D)); }
  if (id === B.chandelier) { A(.04, .3, .04, 0, .85, 0, furnM.gold); A(.7, .05, .7, 0, .68, 0, furnM.gold); [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3], [0, 0]].forEach(([a, b]) => { A(.06, .1, .06, a, .74, b, furnM.white); A(.08, .1, .08, a, .84, b, on ? flameM : furnM.white); }); }
  if (id === B.lights) { A(.98, .02, .02, 0, .93, 0, furnM.dark); [0xFF4D6D, 0xFFD21F, 0x3FD06A, 0x4FA3F7, 0xC77DFF].forEach((c, i) => A(.1, .14, .1, -.4 + i * .2, .85 - (i % 2) * .05, 0, on ? new THREE.MeshBasicMaterial({ color: c }) : clothMat(0x666666))); }
  if (id === B.fountain) { A(.96, .3, .96, 0, .15, 0, GR); A(.8, .04, .8, 0, .29, 0, WT); A(.16, .6, .16, 0, .5, 0, GR); A(.42, .08, .42, 0, .82, 0, GR); A(.3, .03, .3, 0, .87, 0, WT); fountains.push([x + .5, y + .9, z + .5]); }
  if (id === B.swing) { [-.44, .44].forEach(a => A(.08, 1.7, .08, a, .85, 0, furnM.wood)); A(.98, .08, .08, 0, 1.7, 0, furnM.wood); [-.24, .24].forEach(a => A(.03, 1.1, .03, a, 1.1, 0, furnM.dark)); A(.6, .06, .3, 0, .55, 0, FC()); }
  if (id === B.mailbox) { A(.1, .9, .1, 0, .45, 0, furnM.wood); A(.42, .32, .6, 0, 1.0, 0, clothMat(0xE5333D)); A(.04, .22, .04, .23, 1.1, .12, furnM.gold); A(.3, .2, .02, 0, 1, .31, furnM.dark); }
  if (id === B.stairs) { A(.98, .5, .98, 0, .25, 0, furnM.wood); A(.98, .5, .49, 0, .75, -.245, furnM.wood); }
  if (id === B.slab) { A(.98, .5, .98, 0, .25, 0, furnM.wood); }
  if (id === B.flowerbox) { A(.94, .3, .4, 0, .15, -.26, furnM.wood); const fc = FLOWERC[((S.flower || {})[k] || 0) % FLOWERC.length]; [-.3, 0, .3].forEach(a => { A(.05, .2, .05, a, .4, -.26, furnM.green); A(.16, .14, .16, a, .55, -.26, new THREE.MeshLambertMaterial({ color: fc })); }); }
}
const spinners = [];
let sitting = false;
function furnTap(h) {
  if (broom) return;   // 🐉 나는 중엔 앉지 않아요
  const k = fkey(h.x, h.y, h.z);
  if (h.id === B.ladder) return say('🪜 사다리 앞에서 앞으로 가면 올라가요! ⬇ 버튼은 내려가기');
  if (h.id === B.chair) { P_.pos.set(h.x + .5, h.y + .35, h.z + .5); P_.vel.set(0, 0, 0); sitting = true; girl.rotation.y = rotOf(h.x, h.y, h.z) * Math.PI / 2; say('의자에 앉았어 🪑 (조이스틱을 밀면 일어나요)'); return; }
  if (h.id === B.dtable) {
    const fd = (S.tfood || {})[k], held = holding();
    if (fd) { g.give(fd); delete S.tfood[k]; fenceDirty = true; g.save(); paintHot(); return say(`${enOf(fd)}을 다시 가방에 넣었어`); }
    if (held && FOOD[held]) { S.inv[held]--; (S.tfood = S.tfood || {})[k] = held; fenceDirty = true; g.save(); paintHot(); g.speak(enOf(held)); return say(`식탁에 ${enOf(held)}을 올렸어! 🍽`); }
    return say('음식을 들고 식탁을 누르면 올려놓을 수 있어요');
  }
  if (h.id === B.bookshelf && REGION === 'magic' && h.x === SECRET_SHELF[0] && h.y === SECRET_SHELF[1] && h.z === SECRET_SHELF[2]) return secretShelf();
  if (h.id === B.bookshelf) return MEADOW ? storyBook() : say('📚 마법 책이 가득 꽂혀 있어요');
  if (h.id === B.flowerpot) { (S.flower = S.flower || {})[k] = ((S.flower[k] || 0) + 1) % FLOWERC.length; fenceDirty = true; g.save(); return say('꽃 색이 바뀌었어! 🌸'); }
  if (h.id === B.painting) { (S.paint = S.paint || {})[k] = ((S.paint[k] || 0) + 1) % PAINTS.length; fenceDirty = true; g.save(); const p = PAINTS[S.paint[k]]; g.speak(enOf(p)); return say(`새 그림: ${enOf(p)} 🖼`); }
  if (h.id === B.lamp) { const L = S.lampOff = S.lampOff || {}; if (L[k]) delete L[k]; else L[k] = 1; fenceDirty = true; g.save(); relightAt(h.x, h.z); return say(L[k] ? '램프를 껐어' : '램프를 켰어 💡'); }
  if (h.id === B.rug) { (S.rugc = S.rugc || {})[k] = ((S.rugc[k] || 0) + 1) % RUGC.length; fenceDirty = true; g.save(); return say('카펫 색이 바뀌었어!'); }
  if (h.id === B.dogbed) { dogNap = { x: h.x + .5, y: h.y + .2, z: h.z + .5, t: 60 }; g.speak('Good dog! Take a nap.'); return dogSay('방석이다! 한숨 잘게… Zzz 💤'); }
  if (h.id === B.wardrobe) return wardrobeMenu();
  if (h.id === B.bugjar) return jarMenu(fkey(h.x, h.y, h.z));
  if (h.id === B.wslide) return slideStart(h);
  if (h.id === B.ropeladder) return say('🪜 밧줄 사다리 앞에서 앞으로 가면 올라가요! ⬇ 버튼은 내려가기');
  if (h.id === B.zipline) return zipStart(h);
  if (h.id === B.firepole) { g.speak('Slide down!'); return say('🚒 봉으로 걸어 들어가면 쭉 미끄러져 내려와요!'); }
  if (h.id === B.hammock) { P_.pos.set(h.x + .5, h.y + .5, h.z + .5); P_.vel.set(0, 0, 0); sitting = true; g.speak('So relaxing!'); return say('🌿 해먹에서 흔들흔들~ (조이스틱을 밀면 내려요)'); }
  if (h.id === B.pulley) { g.speak('Pull!'); sfx('pop'); const b = box(.4, .28, .4, lam(0xA9793F)); b.position.set(h.x + .5, h.y + .2, h.z + .5); scene.add(b); let t = 0; const up = () => { t += .05; b.position.y = h.y + .2 + t * 3; if (t < 1) requestAnimationFrame(up); else setTimeout(() => scene.remove(b), 600); }; up(); return say('🧺 영차! 바구니가 올라가요'); }
  if (h.id === B.scope) { if (camera.userData.zoom) return; camera.userData.zoom = 1; const f0 = camera.fov; camera.fov = 24; camera.updateProjectionMatrix(); g.speak('I can see far away!'); say('🔭 멀리까지 보여요! (6초)'); setTimeout(() => { camera.fov = f0; camera.updateProjectionMatrix(); camera.userData.zoom = 0; }, 6000); return; }
  if (h.id === B.birdhouse) { g.speak('Tweet tweet!'); const bd = box(.16, .12, .22, lam(0x4FA3F7)); bd.position.set(h.x + .5, h.y + 1.2, h.z + .5); scene.add(bd); let t = 0; const fly = () => { t += .03; bd.position.set(h.x + .5 + Math.sin(t * 4) * 1.5, h.y + 1.2 + t * 2, h.z + .5 + Math.cos(t * 4) * 1.5); if (t < 1.5) requestAnimationFrame(fly); else scene.remove(bd); }; fly(); return say('🐦 작은 새가 놀러 왔어요!'); }
  if (h.id === B.lantern) { const L = S.lampOff = S.lampOff || {}; if (L[k]) delete L[k]; else L[k] = 1; fenceDirty = true; g.save(); relightAt(h.x, h.z); return say(L[k] ? '🏮 랜턴을 껐어' : '🏮 랜턴을 켰어'); }
  if (h.id === B.flag) { g.speak('Hooray!'); return say('🚩 깃발이 펄럭펄럭!'); }
  if (h.id === B.bridge) return say('🌉 흔들 다리 위로 걸어가요!');
  if (h.id === B.parasol) { g.speak('It is nice and cool here!'); return say('⛱ 그늘이 시원해요!'); }
  if (h.id === B.sunbed) { P_.pos.set(h.x + .5, h.y + .4, h.z + .5); P_.vel.set(0, 0, 0); sitting = true; g.speak('I love the beach!'); return say('🏖 선베드에 누웠어요! (조이스틱을 밀면 일어나요)'); }
  const fx = (kind, n = 8, dy = 1) => { for (let i = 0; i < n; i++) puff(new THREE.Vector3(h.x + .5, h.y + dy, h.z + .5), kind); };
  const tg = (m) => { const M = S[m] = S[m] || {}; if (M[k]) delete M[k]; else M[k] = 1; fenceDirty = true; g.save(); return !!M[k]; };
  if (h.id === B.cushion) { dogNap = { x: h.x + .5, y: h.y + .12, z: h.z + .5, t: 60 }; g.speak('Good dog! Take a nap.'); return dogSay('푹신한 방석이다! 여기서 잘게… Zzz 💤'); }
  if (h.id === B.sofa) { P_.pos.set(h.x + .5, h.y + (h.id === B.sofa ? .35 : .1), h.z + .5); P_.vel.set(0, 0, 0); sitting = true; girl.rotation.y = rotOf(h.x, h.y, h.z) * Math.PI / 2; g.speak("It's so comfy!"); return say('푹신해! 🛋 (조이스틱을 밀면 일어나요)'); }
  if (h.id === B.tv) { const o = tg('tvOn'); g.speak(o ? "Let's watch TV!" : 'Turn off the TV.'); return say(o ? '📺 만화가 나와요!' : 'TV를 껐어요'); }
  if (h.id === B.curtain) { const o = tg('curtOpen'); g.speak(o ? 'Open the curtains.' : 'Close the curtains.'); return say(o ? '커튼을 열었어요' : '커튼을 쳤어요'); }
  if (h.id === B.fridge) { fx('smoke', 6, 1); g.speak('The fridge is cold!'); return say('🧊 냉장고 안이 시원해요!'); }
  if (h.id === B.stove) { const o = tg('stoveOn'); if (o) fx('fire', 6, 1); g.speak(o ? 'The stove is hot!' : 'Turn off the stove.'); return say(o ? '🔥 불이 켜졌어요. 뜨거워요!' : '불을 껐어요'); }
  if (h.id === B.sink) { fx('water', 10, 1.1); g.speak('Wash the dishes!'); return say('🚰 물이 나와요!'); }
  if (h.id === B.basin) { fx('water', 10, 1); g.speak('Wash your hands!'); return say('🧼 손을 씻어요!'); }
  if (h.id === B.bathtub) { P_.pos.set(h.x + .5, h.y + .2, h.z + .5); P_.vel.set(0, 0, 0); sitting = true; for (let i = 0; i < 14; i++) setTimeout(() => puff(new THREE.Vector3(h.x + .5, h.y + .6, h.z + .5), 'smoke'), i * 120); g.speak('Bath time!'); return say('🛁 보글보글 목욕 시간! (조이스틱을 밀면 나와요)'); }
  if (h.id === B.mirror) { hearts({ b: { pos: P_.pos.clone(), h: 1.2 }, m: girl }, 6); g.speak('You look great, Jio!'); return say('🪞 거울 속 지오, 멋져요!'); }
  if (h.id === B.bunkbed) {   // 🛏 2층 침대: 진짜 침대처럼 잘 수 있어요 (위층 머리 위가 비어 있으면 위층, 아니면 아래층)
    const top = !solid(get(h.x, h.y + 2, h.z)); P_.pos.set(h.x + .5, h.y + (top ? 1.12 : .3), h.z + .5); P_.vel.set(0, 0, 0); sitting = true;
    if (jenOwn(h.x, h.y, h.z)) return say('제니 침대야!');
    if (MEADOW) S.home3d = [h.x, h.y, h.z]; g.save(); g.speak(top ? 'I sleep on the top bunk!' : 'I sleep on the bottom bunk!');
    if (isNight()) return sleepNight(h);
    return say(top ? '🛏 2층 침대 위층에 누웠어요! 이제 🏠 버튼을 누르면 여기로 와요' : '🛏 2층 침대 아래층에 누웠어요! 이제 🏠 버튼을 누르면 여기로 와요'); }
  if (h.id === B.toybox) { const T = [['A teddy bear!', '🧸 곰 인형'], ['A ball!', '⚽ 공'], ['A robot!', '🤖 로봇'], ['A toy car!', '🚗 장난감 자동차'], ['A doll!', '🪆 인형']], t = T[Math.floor(Math.random() * T.length)]; fx('spark', 10, .8); g.speak(t[0]); return say(`${t[1]}이 나왔어요!`); }
  if (h.id === B.chandelier || h.id === B.lights) { const L = S.lampOff = S.lampOff || {}; if (L[k]) delete L[k]; else L[k] = 1; fenceDirty = true; g.save(); relightAt(h.x, h.z); g.speak(L[k] ? 'Turn off the lights.' : 'Turn on the lights.'); return say(L[k] ? '불을 껐어요' : '반짝반짝 불을 켰어요 ✨'); }
  if (h.id === B.fountain) { fx('water', 16, 1); g.speak('Splash!'); return say('⛲ 물이 퐁퐁!'); }
  if (h.id === B.swing) { P_.pos.set(h.x + .5, h.y + .6, h.z + .5); P_.vel.set(0, 0, 0); sitting = true; g.speak('Wheee!'); return say('그네에 앉았어요! (조이스틱을 밀면 내려요)'); }
  if (h.id === B.mailbox) { g.speak("You've got mail!"); return letterBox(); }
  if (h.id === B.flowerbox) { (S.flower = S.flower || {})[k] = ((S.flower[k] || 0) + 1) % FLOWERC.length; fenceDirty = true; g.save(); return say('꽃 색이 바뀌었어! 🌸'); }
  if (h.id === B.plant) { fx('spark', 6, 1.2); g.speak('The plant is growing!'); return say('🪴 쑥쑥 자라는 화분!'); }
  if (h.id === B.stairs || h.id === B.slab) return say(h.id === B.stairs ? '계단이에요. 점프하면 올라가요!' : '반 블록이에요!');
  if (h.id === B.clock) { const d = new Date(); return say(`⏰ 지금은 ${d.getHours() < 12 ? '오전' : '오후'} ${((d.getHours() + 11) % 12) + 1}시 ${d.getMinutes()}분`); }
}
let dogNap = null;
// 📖 책장: 지금 배우는 강의의 원서 문장을 그림책처럼 넘겨 읽어요
function storyBook() {
  const L = window.LESSONS || {}, nx = g.checkin ? g.checkin.nextLesson() : null, u = nx && L[nx.u] ? nx.u : Object.keys(L)[0];
  const ls = L[u] || [], pages = [].concat(...ls.map(l => (l.story && l.story.length ? l.story : l.sents || []).slice(0, 6))).slice(0, 20);
  if (!pages.length) return say('아직 책이 비어 있어요');
  let i = 0;
  const show = () => {
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📖 ${g.esc(g.checkin ? g.checkin.label(u) : u)} 그림책</div>
      <div style="background:#FFF4D0;border:4px solid #8A6234;padding:22px 14px;min-height:140px;display:flex;align-items:center;justify-content:center"><div class="en" style="font-size:28px">${g.esc(pages[i])}</div></div>
      <p class="note">${i + 1} / ${pages.length} 쪽</p>
      <div class="row"><button class="bk" id="sbP" ${i ? '' : 'disabled style="opacity:.4"'}>◀ 이전</button><button class="bk y" id="sbS">🔊 읽어 주기</button><button class="bk" id="sbN" ${i < pages.length - 1 ? '' : 'disabled style="opacity:.4"'}>다음 ▶</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal();
    $('#sbS').onclick = () => g.speak(pages[i]); g.speak(pages[i]);
    $('#sbP').onclick = () => { if (i > 0) { i--; show(); } };
    $('#sbN').onclick = () => { if (i < pages.length - 1) { i++; show(); } };
  };
  show();
}
// 🔤 처음 놓는 가구는 영어 단어 고르기 (3번 맞히면 ⭐ 익힌 단어)
const PLURALW = new Set(['curtains', 'stairs', 'string lights']);
function wordQuiz(k, done) {
  const W = S.words || (S.words = {}); if ((W[k] || 0) >= 3) return done();
  const pool = FURN.filter(f => f !== k), opts = g.shuf([k, ...g.shuf(pool).slice(0, 2)]);
  const wq = PLURALW.has(enOf(k)) ? `Which ones are ${enOf(k)}?` : `Which one is ${/^[aeiou]/.test(enOf(k)) ? 'an' : 'a'} ${enOf(k)}?`;
  g.openModal(`<div class="h2">🐶 ${g.esc(S.dogName)}: "${g.esc(wq)}"</div>
    <img src="${g.img(k)}" style="width:96px;height:96px;image-rendering:pixelated;border:3px solid #111;background:#fff">
    <p class="note">그림에 맞는 영어 단어를 골라요 · ⭐ ${W[k] || 0}/3</p>
    <div class="row">${opts.map(o => `<button class="bk" data-w="${o}" style="font:700 24px 'Gowun Dodum',sans-serif;min-width:120px">${g.esc(enOf(o))}</button>`).join('')}</div>
    <div class="row"><button class="bk" id="wqS">🔊 문제 듣기</button><button class="bk" id="wqX">◀ 그만</button></div>`);
  const q = wq; g.speak(q);
  $('#wqS').onclick = () => g.speak(q); $('#wqX').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-w]').forEach(b => b.onclick = () => {
    if (b.dataset.w === k) { W[k] = (W[k] || 0) + 1; g.save(); sfx('ding'); g.speak(enOf(k)); b.style.background = '#6CC04A'; setTimeout(() => { g.closeModal(); if (W[k] === 3) g.toast(`⭐ 익힌 단어: ${enOf(k)}! 이제 퀴즈 없이 놓을 수 있어요`); done(); }, 700); }
    else { b.style.background = '#E5533D'; b.disabled = true; g.speak(enOf(b.dataset.w)); }
  });
}
function cozyCheck() {
  const kinds = new Set(Object.entries(S.vox3d || {}).filter(([, v]) => FURNID.has(v)).map(([, v]) => v));
  if (kinds.size >= 6 && !S.cozy) { S.cozy = 1; g.give('emerald', 5); g.save(); setTimeout(() => giftReveal('🏠 아늑한 집 배지!', [{ t: `가구 ${kinds.size}종류로 꾸몄어요!` }, { t: '에메랄드 5', img: g.img('emerald') }]), 800); dogSay('우리 집 너무 아늑해! 💕'); }
}

// ───────── 🛒 영어로 주문하는 가게 ─────────
const VSHOP = {
  ben: [{ k: 'bread', n: 1, cost: 1, x: 'some bread' }, { k: 'cookie', n: 4, cost: 1, x: 'some cookies' }, { k: 'cake', n: 1, cost: 2, x: 'a cake' }, { k: 'pumpkin_pie', n: 1, cost: 2, x: 'a pumpkin pie' }, { k: 'apple_pie', n: 1, cost: 2, x: 'an apple pie' }, { k: 'milk', n: 2, cost: 1, x: 'some milk' }],
  tom: [{ k: 'seeds', n: 6, cost: 1, x: 'some wheat seeds' }, { k: 'beet_seeds', n: 4, cost: 1, x: 'some beetroot seeds' }, { k: 'pumpkin_seeds', n: 3, cost: 1, x: 'some pumpkin seeds' }, { k: 'melon_seeds', n: 3, cost: 1, x: 'some melon seeds' }, { k: 'egg', n: 3, cost: 1, x: 'some eggs' }, { k: 'bucket', n: 1, cost: 2, x: 'a bucket' }],
  bella: [{ k: 'chair', n: 1, cost: 2, x: 'a chair' }, { k: 'dtable', n: 1, cost: 2, x: 'a table' }, { k: 'bookshelf', n: 1, cost: 3, x: 'a bookshelf' }, { k: 'flowerpot', n: 1, cost: 1, x: 'a flowerpot' }, { k: 'painting', n: 1, cost: 2, x: 'a painting' }, { k: 'lamp', n: 1, cost: 2, x: 'a lamp' }, { k: 'rug', n: 1, cost: 1, x: 'a rug' }, { k: 'dogbed', n: 1, cost: 2, x: 'a dog bed' }, { k: 'clock', n: 1, cost: 3, x: 'a clock' }, { k: 'wardrobe', n: 1, cost: 3, x: 'a wardrobe' }, { k: 'bed', n: 1, cost: 3, x: 'a bed' }, { k: 'torch', n: 4, cost: 1, x: 'some torches' }, { k: 'door', n: 1, cost: 1, x: 'a door' }, { k: 'rail', n: 8, cost: 1, x: 'some rails' }, { k: 'prail', n: 4, cost: 2, x: 'some powered rails' }, { k: 'minecart', n: 1, cost: 3, x: 'a minecart' }, { k: 'wslide', n: 8, cost: 2, x: 'some water slides' }, { k: 'parasol', n: 1, cost: 2, x: 'a beach umbrella' }, { k: 'sunbed', n: 1, cost: 2, x: 'a sunbed' }, { k: 'sofa', n: 1, cost: 3, x: 'a sofa' }, { k: 'tv', n: 1, cost: 3, x: 'a TV' }, { k: 'cushion', n: 1, cost: 1, x: 'a cushion' }, { k: 'plant', n: 1, cost: 2, x: 'a plant' }, { k: 'curtain', n: 1, cost: 2, x: 'some curtains' }, { k: 'fridge', n: 1, cost: 3, x: 'a fridge' }, { k: 'stove', n: 1, cost: 3, x: 'a stove' }, { k: 'sink', n: 1, cost: 2, x: 'a sink' }, { k: 'bathtub', n: 1, cost: 3, x: 'a bathtub' }, { k: 'basin', n: 1, cost: 2, x: 'a washbasin' }, { k: 'mirror', n: 1, cost: 2, x: 'a mirror' }, { k: 'bunkbed', n: 1, cost: 4, x: 'a bunk bed' }, { k: 'toybox', n: 1, cost: 2, x: 'a toy box' }, { k: 'chandelier', n: 1, cost: 4, x: 'a chandelier' }, { k: 'lights', n: 1, cost: 2, x: 'some string lights' }, { k: 'fountain', n: 1, cost: 4, x: 'a fountain' }, { k: 'swing', n: 1, cost: 3, x: 'a swing' }, { k: 'mailbox', n: 1, cost: 1, x: 'a mailbox' }, { k: 'stairs', n: 4, cost: 1, x: 'some stairs' }, { k: 'slab', n: 4, cost: 1, x: 'some half blocks' }, { k: 'flowerbox', n: 1, cost: 1, x: 'a flower box' }]
};
function shopMenu(a) {
  const list = VSHOP[a.v.id];
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🛒 ${g.esc(a.v.name)}'s Shop</div><p>💎 ${S.inv.emerald || 0}</p>
    <div class="inv">${list.map((s_, i) => `<div><img src="${g.img(s_.k)}"><b style="font-family:'Gowun Dodum';font-size:16px">${g.esc(enOf(s_.k))}</b>${s_.n > 1 ? ` ×${s_.n}` : ''}<br>💎 ${s_.cost}<br><button class="bk ${(S.inv.emerald || 0) >= s_.cost ? 'g' : ''}" data-b="${i}" style="min-height:34px;padding:3px 8px;font-size:15px">🗣 주문</button></div>`).join('')}</div>
    <p class="note">주문할 때는 영어로 말해요! 💎 에메랄드는 마을 사람 부탁을 들어주면 받아요</p>
    <div class="row"><button class="bk" id="sBack">◀ 이전</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#sBack').onclick = () => talkVillager(a);
  document.querySelectorAll('#box [data-b]').forEach(b => b.onclick = () => orderItem(a, list[+b.dataset.b]));
}
function orderItem(a, it) {
  const en = `Can I have ${it.x}, please?`;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🗣 ${g.esc(a.v.name)}에게 주문하기</div>
    <img src="${g.img(it.k)}" style="width:72px;height:72px;image-rendering:pixelated;border:3px solid #111;background:#fff"> <span style="font:400 20px Jua">💎 ${it.cost}</span>
    <div id="ordBox"></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  g.sayBox($('#ordBox'), { en, ko: '', pron: '', id: 'shop' }, {
    free: true, nextLabel: '◀ 다른 것 고르기',
    skip: () => shopMenu(a),
    pass: () => {
      if ((S.inv.emerald || 0) < it.cost) { g.speak('You need more emeralds.'); g.openModal(`<div class="h2">${g.esc(a.v.name)}</div><div class="en" style="font-size:26px">"You need more emeralds."</div><p class="note">💎 ${S.inv.emerald || 0} / ${it.cost}</p><div class="row"><button class="bk" id="oBack">◀ 이전</button></div>`); $('#oBack').onclick = () => shopMenu(a); return; }
      did('buy'); const before = S.inv.emerald; S.inv.emerald -= it.cost; g.give(it.k, it.n); sel = it.k; g.save(); paintHot(); hud();   // 바로 가방에 쏙
      g.speak('Here you are!'); say(`${a.v.name}: Here you are! 😊`); hearts({ b: { pos: a.b.pos, h: 2 } }, 4); sfx('ding');
      { const s_ = spriteOf(g.img(it.k), .5), f0 = new THREE.Vector3(a.b.pos.x, a.b.pos.y + 1.3, a.b.pos.z); s_.position.copy(f0); flyers.push({ s: s_, a: f0, b: new THREE.Vector3(P_.pos.x, P_.pos.y + 1.1, P_.pos.z), t: 0, dur: .7 }); }
      g.openModal(`<div class="h2">🛍 샀어요!</div><div class="en" style="font-size:26px">"Here you are!"</div>
        <img src="${g.img(it.k)}" style="width:88px;height:88px;image-rendering:pixelated;border:3px solid #111;background:#fff">
        <p style="font:400 22px Jua">${g.esc(g.ITEMS[it.k])} ${it.n > 1 ? '×' + it.n + ' ' : ''}→ 🎒 가방에 들어갔어요</p>
        <p class="note">💎 에메랄드 ${before} → ${S.inv.emerald}</p>
        <div class="nav"><button class="bk" id="oMore">◀ 더 사기</button><button class="bk g" id="oOk">확인 ▶</button></div>`);
      $('#oMore').onclick = () => shopMenu(a); $('#oOk').onclick = () => g.closeModal();
    }
  });
}
// 🍞 빵집 진열대: 진열된 빵을 톡 하면 바로 주문
const displays = [];
function initBakery() {
  [['bread', 50.5], ['cookie', 51.5], ['cake', 52.5], ['pumpkin_pie', 53.5], ['apple_pie', 54.5], ['bread', 55.5]].forEach(([k, x]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ map: texOf(g.img(k)), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    m.position.set(x, BASE + 2.35, 13.5); m.userData.disp = k; scene.add(m); displays.push(m); spinners.push(m);
  });
  const lab = makeLabel("🍞 Ben's Bakery"); lab.position.set(53, BASE + 5.6, 17.5); scene.add(lab);
}
function hitDisplay() { const hs = ray.intersectObjects(displays, false); if (!hs.length) return null; return hs[0].object.userData.disp; }

// ───────── 🏠 상자 · 침대 ─────────
function chestMenu(h) {
  if (REGION === 'magic' && h.x === MAGIC_CHEST[0] && h.y === MAGIC_CHEST[1] && h.z === MAGIC_CHEST[2]) return say('🔒 잠긴 마법 상자예요. 주문 "Open sesame!"으로만 열려요 🗝');
  const key = h.x + ',' + h.y + ',' + h.z;
  if (CAVE.ends.concat(FIELD_CHESTS).some(p => p.join(',') === key) && !(S.caveOpened || (S.caveOpened = {}))[key]) {   // 동굴 보물상자를 처음 열었을 때
    S.caveOpened[key] = 1; g.save(); sfx('ding'); for (let i = 0; i < 24; i++) setTimeout(() => puff(new THREE.Vector3(h.x + .5, h.y + 1, h.z + .5), 'spark'), i * 40);
    dogSay('보물이다!! 💎'); setTimeout(() => g.speak('You found a treasure!'), 300);
  } if (!S.chests) S.chests = {}; const box_ = S.chests[key] || (S.chests[key] = {});
  const cell = (k, n, side) => `<div><img src="${g.img(k)}">${g.ITEMS[k]}<br><b>${n}</b><br><button class="bk" data-mv="${side}:${k}:1" style="min-height:32px;padding:2px 6px;font-size:14px">1개</button><button class="bk y" data-mv="${side}:${k}:all" style="min-height:32px;padding:2px 6px;font-size:14px">모두</button></div>`;
  const bagKs = Object.keys(g.ITEMS).filter(k => S.inv[k] > 0), boxKs = Object.keys(box_).filter(k => box_[k] > 0);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📦 상자</div>
    <div class="h2" style="font-size:18px;text-align:left">📦 상자 안 (눌러서 가방으로)</div>${boxKs.length ? `<div class="inv">${boxKs.map(k => cell(k, box_[k], 'out')).join('')}</div>` : '<p class="note">비어 있어요</p>'}
    <div class="h2" style="font-size:18px;text-align:left;margin-top:10px">🎒 가방 (눌러서 상자로)</div>${bagKs.length ? `<div class="inv">${bagKs.map(k => cell(k, S.inv[k], 'in')).join('')}</div>` : '<p class="note">가방이 비었어요</p>'}`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-mv]').forEach(b => b.onclick = () => {
    const [side, k, amt] = b.dataset.mv.split(':'), from = side === 'in' ? S.inv : box_, to = side === 'in' ? box_ : S.inv, n = amt === 'all' ? from[k] : 1;
    if (!(from[k] > 0)) return; from[k] -= n; to[k] = (to[k] || 0) + n; if (!box_[k]) delete box_[k]; g.save(); paintHot(); sfx('pop'); chestMenu(h);
  });
}
function useBed(h) {
  if (!MEADOW) { if (isNight()) return sleepNight(h); return say('🛏 여기서 쉴 수 있어요! (집 위치는 초원 침대예요)'); }
  if (jenOwn(h.x, h.y, h.z)) return say('제니 침대야!');
  S.home3d = [h.x, h.y, h.z]; g.save(); hearts({ b: { pos: new THREE.Vector3(h.x + .5, h.y, h.z + .5), h: .6 } }, 5);
  if (isNight()) return sleepNight(h);
  say('여기가 내 침대! 🛏 이제 🏠 버튼을 누르면 여기로 와요');
}

// ───────── 📐 설계도 건축: 반투명 설계도를 펼치고 블록으로 채우면 완성! ─────────
// 칸 종류: w 벽(아무 건축 블록) · g 유리 · d 문 · f 울타리 · u 울타리 문 · r 지붕(아무 건축 블록) · t 횃불 · b 침대
const BUILD_OK = new Set([B.wood, B.cobble, B.brick, B.stone, B.dirt, B.log, B.sand, B.wool, B.wool_r, B.wool_o, B.wool_y, B.wool_g, B.wool_b, B.wool_p, B.wool_v, B.wool_c, B.wool_l, B.wool_n, B.wool_e, B.glass, B.copper, B.iron, B.gold, B.diamond, B.emerald]);
function houseDesign() {   // 5×5 작은 집: 벽 3칸 + 지붕, 앞에 문, 양옆에 창문, 안에 침대·횃불
  const c = [];
  for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) {
    const wall = x === 0 || x === 4 || z === 0 || z === 4;
    for (let y = 0; y < 3; y++) if (wall) {
      let t = 'w';
      if (z === 4 && x === 2 && y < 2) t = 'd';
      else if (y === 1 && ((x === 0 || x === 4) && z === 2)) t = 'g';
      else if (y === 1 && z === 0 && x === 2) t = 'g';
      c.push([x, y, z, t]);
    }
    c.push([x, 3, z, 'r']);
  }
  c.push([1, 0, 1, 'b'], [3, 0, 1, 't']);
  return c;
}
function house2Design() {   // 방 2개 집 (9×5): 가운데 벽에 문 구멍
  const c = [];
  for (let x = 0; x < 9; x++) for (let z = 0; z < 5; z++) {
    const wall = x === 0 || x === 8 || z === 0 || z === 4 || x === 4;
    for (let y = 0; y < 3; y++) if (wall) {
      if (x === 4 && z === 2 && y < 2) continue;   // 방 사이 통로
      let t = 'w';
      if (z === 4 && x === 2 && y < 2) t = 'd';
      else if (y === 1 && ((z === 0 && (x === 2 || x === 6)) || (z === 4 && x === 6) || ((x === 0 || x === 8) && z === 2))) t = 'g';
      c.push([x, y, z, t]);
    }
    c.push([x, 3, z, 'r']);
  }
  c.push([1, 0, 1, 'b'], [3, 0, 3, 't'], [7, 0, 3, 't']);
  return c;
}
function towerDesign() { const c = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (x !== 1 || z !== 1) c.push([x, y, z, (y === 2 || y === 4) && x === 1 ? 'g' : 'w']); c.push([1, 6, 1, 't']); return c.filter(q => !(q[0] === 1 && q[2] === 2 && q[1] < 2)).concat([[1, 0, 2, 'd'], [1, 1, 2, 'd']]); }
function penDesign() { const c = []; for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) if (x === 0 || x === 4 || z === 0 || z === 4) c.push([x, 0, z, x === 2 && z === 4 ? 'u' : 'f']); return c; }
const DESIGNS = [
  { id: 'pen', name: '동물 우리', en: 'animal pen', icon: '🐮', cells: penDesign, reward: 3, note: '울타리 15 + 울타리 문 1' },
  { id: 'house', name: '작은 집', en: 'little house', icon: '🏠', cells: houseDesign, reward: 6, note: '건축 블록 약 60 + 유리 3 + 문 + 침대 + 횃불' },
  { id: 'house2', name: '방 2개 집', en: 'big house', icon: '🏡', cells: house2Design, reward: 10, note: '건축 블록 약 110 + 유리 6 + 문 + 침대 + 횃불 2' },
  { id: 'tower', name: '전망 탑', en: 'tower', icon: '🗼', cells: towerDesign, reward: 6, note: '건축 블록 약 40 + 유리 4 + 문 + 횃불' }
];
const ghostGroup = new THREE.Group(); let ghosts = [];
const GCOL = { w: 0x8FD3FF, r: 0xFFB04A, g: 0x9FFFFF, d: 0xFFE14D, f: 0xC9873E, u: 0xFFE14D, t: 0xFF7A1A, b: 0xFF6FA0 };
const fits = (t, id) => t === 'w' || t === 'r' ? BUILD_OK.has(id) : t === 'g' ? id === B.glass : t === 'd' ? DOORS.has(id) : t === 'f' ? id === B.fence : t === 'u' ? (id === B.gate || id === B.gateo) : t === 't' ? id === B.torch : t === 'b' ? id === B.bed : false;
function bpCells() { const bp = S.bp; if (!bp) return []; const d = DESIGNS.find(x => x.id === bp.id); return d.cells().map(([x, y, z, t]) => ({ x: bp.ox + x, y: bp.oy + y, z: bp.oz + z, t })); }
function drawGhosts() {
  if (!MEADOW) return;
  ghosts.forEach(m => { ghostGroup.remove(m); m.geometry.dispose(); m.material.dispose(); }); ghosts = [];
  if (!S.bp) return;
  for (const c of bpCells()) {
    if (fits(c.t, get(c.x, c.y, c.z))) continue;
    const sc = c.t === 'f' || c.t === 'u' ? [.5, .95, .5] : c.t === 't' ? [.2, .6, .2] : c.t === 'b' ? [.9, .45, .9] : [.96, .96, .96];
    const m = new THREE.Mesh(new THREE.BoxGeometry(...sc), new THREE.MeshBasicMaterial({ color: GCOL[c.t], transparent: true, opacity: .45, depthWrite: false }));
    m.position.set(c.x + .5, c.y + (c.t === 'b' ? .25 : c.t === 't' ? .3 : .5), c.z + .5); ghostGroup.add(m); ghosts.push(m);
  }
}
function bpProgress() { const cs = bpCells(); return [cs.filter(c => fits(c.t, get(c.x, c.y, c.z))).length, cs.length]; }
function bpCheck() {
  if (!MEADOW) return;
  if (!S.bp || S.bp.done) return; drawGhosts();
  const [a, b] = bpProgress(); const e = document.getElementById('qBp'); if (e) e.textContent = bpText();
  if (a >= b) {
    const d = DESIGNS.find(x => x.id === S.bp.id); S.bp.done = true; g.save();
    for (let i = 0; i < 30; i++) setTimeout(() => puff(new THREE.Vector3(S.bp.ox + 2.5, S.bp.oy + 3, S.bp.oz + 2.5), 'spark'), i * 40);
    sfx('ding'); dogSay(`우와! ${d.name} 완성이야! 🎉`); setTimeout(() => g.speak(`The ${d.en} is built.`), 500);
    setTimeout(bpClaim, 1600);
    hud();
  }
}
function bpClaim() {
  if (!S.bp || !S.bp.done) return; const d = DESIGNS.find(x => x.id === S.bp.id);
  missionThen(`🎉 ${d.name} 완성!`, () => {
      const lab = makeLabel(`${d.icon} 지오의 ${d.name}`); lab.position.set(S.bp.ox + (d.id === 'house2' ? 4.5 : 2.5), S.bp.oy + (d.id === 'tower' ? 8 : d.id === 'pen' ? 2 : 5.2), S.bp.oz + 2.5); scene.add(lab);
      (S.built = S.built || []).push({ id: d.id, x: S.bp.ox, y: S.bp.oy, z: S.bp.oz }); S.bp = null; g.save(); hud();
      craftFx({ x: Math.floor(P_.pos.x), y: Math.floor(P_.pos.y) - 1, z: Math.floor(P_.pos.z) }, 'table', {}, [['emerald', d.reward]], null, null);
    }, () => { g.toast('미션을 통과하면 완성 보상을 받아요! 📐 버튼에서 다시 받을 수 있어요'); });
}
function bpText() { if (!S.bp) return ''; const d = DESIGNS.find(x => x.id === S.bp.id), [a, b] = bpProgress(); return S.bp.done ? `📐 ${d.name} 완성! 보상을 받아요` : `📐 ${d.name} 짓는 중: ${a}/${b} 칸`; }
function bpMenu() {
  if (S.bp && S.bp.done) { bpClaim(); return; }
  if (S.bp) {
    const d = DESIGNS.find(x => x.id === S.bp.id), [a, b] = bpProgress();
    g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📐 ${d.icon} ${d.name}</div><p style="font:400 22px Jua">${a} / ${b} 칸 완성</p>
      <p class="note">반투명한 칸에 블록을 채워요.<br>🟦 벽·🟧 지붕: 아무 건축 블록 · 🩵 유리 · 🟨 문 · 🟫 울타리 · 🔶 횃불 · 🩷 침대</p>
      <div class="row"><button class="bk g" id="bpOk">계속 짓기 ▶</button><button class="bk r" id="bpX">설계도 치우기</button></div>`);
    document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#bpOk').onclick = () => g.closeModal();
    $('#bpX').onclick = () => { S.bp = null; g.save(); drawGhosts(); g.closeModal(); hud(); say('설계도를 치웠어. 지은 블록은 그대로야!'); };
    return;
  }
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">📐 설계도 고르기</div><p class="note">지오 앞의 평평한 빈 땅에 반투명 설계도가 펼쳐져요. 블록으로 채우면 완성!</p>
    <div class="inv">${DESIGNS.map((d, i) => `<div><div style="font-size:40px">${d.icon}</div>${d.name}<br><span style="font-size:12px">${d.note}</span><br><span style="font-size:13px">완성 보상 💎 ${d.reward}</span><br><button class="bk g" data-d="${i}" style="min-height:36px;padding:3px 10px;font-size:15px">펼치기</button></div>`).join('')}</div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-d]').forEach(b => b.onclick = () => placeBlueprint(DESIGNS[+b.dataset.d]));
}
function placeBlueprint(d) {
  const cells = d.cells(), w = Math.max(...cells.map(c => c[0])) + 1, dd = Math.max(...cells.map(c => c[2])) + 1, hh = Math.max(...cells.map(c => c[1])) + 1;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), oy = Math.floor(P_.pos.y + .05);
  const bx = Math.floor(P_.pos.x + fx * (3 + w / 2)) - Math.floor(w / 2), bz = Math.floor(P_.pos.z + fz * (3 + dd / 2)) - Math.floor(dd / 2);
  const ok = (ox, oz) => {
    if (P_.pos.x > ox - .5 && P_.pos.x < ox + w + .5 && P_.pos.z > oz - .5 && P_.pos.z < oz + dd + .5) return false;
    for (let x = ox; x < ox + w; x++) for (let z = oz; z < oz + dd; z++) {
      if (!solid(get(x, oy - 1, z)) || get(x, oy - 1, z) === B.water) return false;
      for (let y = oy; y < oy + hh + 1; y++) if (get(x, y, z)) return false;
    }
    return true;
  };
  // 바로 앞이 막혀 있으면 가까운 평평한 빈 땅을 찾아요
  const offs = []; for (let r = 0; r <= 5; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.max(Math.abs(dx), Math.abs(dz)) === r) offs.push([dx, dz]);
  const o = offs.find(([dx, dz]) => ok(bx + dx, bz + dz));
  if (!o) return g.toast('근처에 평평한 빈 땅이 없어요. 넓은 풀밭에서 펼쳐요!');
  const ox = bx + o[0], oz = bz + o[1];
  S.bp = { id: d.id, ox, oy, oz, done: false }; did('bp'); g.save(); drawGhosts(); g.closeModal(); hud();
  say(`${d.name} 설계도를 펼쳤어! 반투명한 칸을 채워 봐 📐`); dogSay(d.id === 'pen' ? '갈색 칸엔 울타리, 노란 칸엔 울타리 문이야!' : '파란 칸엔 아무 블록이나, 노란 칸엔 문이야!');
}
function initBuild() { scene.add(ghostGroup); drawGhosts(); (S.built || []).forEach(b => { const d = DESIGNS.find(x => x.id === b.id); if (!d) return; const lab = makeLabel(`${d.icon} 지오의 ${d.name}`); lab.position.set(b.x + 2.5, b.y + (d.id === 'tower' ? 8 : d.id === 'pen' ? 2 : 5.2), b.z + 2.5); scene.add(lab); }); }

// ───────── 🗺 지도 + 🐶 룽지 길 안내 ─────────
const TOPC = { [B.grass]: '#6CB04A', [B.dirt]: '#A07A4A', [B.water]: '#3F7FE0', [B.sand]: '#E8D8A0', [B.stone]: '#9A9A9A', [B.cobble]: '#8A8A8A', [B.wood]: '#B08048', [B.log]: '#7A5230', [B.leaves]: '#3F8A2A', [B.brick]: '#B0503A', [B.farmland]: '#7A5230', [B.glass]: '#BFE6FF' };
function mapMenu() {
  if (!MEADOW) return worldMap();
  const P = 3, cv = document.createElement('canvas'); cv.width = SX * P; cv.height = SZ * P; const x2 = cv.getContext('2d');
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { let y = SY - 1; while (y > 0 && !get(x, y, z)) y--; const id = get(x, y, z); x2.fillStyle = TOPC[id] || '#C9A15E'; x2.fillRect(x * P, z * P, P, P); }
  x2.font = 'bold 15px Jua, sans-serif'; x2.textAlign = 'center'; x2.lineWidth = 4; x2.strokeStyle = '#fff';
  const txt = (t, x, z) => { x2.strokeText(t, x * P, z * P); x2.fillStyle = '#2B2118'; x2.fillText(t, x * P, z * P); };
  ZONES.concat(EXT ? [FASHION, TOWN] : [FASHION]).forEach(zn => txt(zn.name, zn.x, zn.z - 2));
  if (CAVE.entrance) txt('⛏ 동굴', CAVE.entrance[0], CAVE.entrance[2] - 2);
  villagers.forEach(a => { if (a.v.id === 'jenny' && JF.mode === 'hide') return; txt(a.v.id === 'jenny' ? '👧' : '🧑', a.b.pos.x, a.b.pos.z + 1); });
  x2.fillStyle = '#E5533D'; x2.beginPath(); x2.arc(P_.pos.x * P, P_.pos.z * P, 7, 0, 7); x2.fill(); x2.strokeStyle = '#111'; x2.lineWidth = 2; x2.stroke();
  x2.beginPath(); x2.moveTo(P_.pos.x * P, P_.pos.z * P); x2.lineTo((P_.pos.x - Math.sin(yaw) * 5) * P, (P_.pos.z - Math.cos(yaw) * 5) * P); x2.strokeStyle = '#E5533D'; x2.lineWidth = 3; x2.stroke();
  x2.font = 'bold 13px Jua, sans-serif'; x2.lineWidth = 4; x2.strokeStyle = '#fff'; x2.strokeText('📍 지오', P_.pos.x * P, P_.pos.z * P - 11); x2.fillStyle = '#E5533D'; x2.fillText('📍 지오', P_.pos.x * P, P_.pos.z * P - 11);
  const dests = ZONES.concat(EXT ? [FASHION, TOWN, { id: 'land', name: "🏗 지오의 땅", x: 96, z: 111 }].concat(kidsOpen() ? [{ id: 'kids', name: '🧸 키즈카페', x: 71, z: 133 }] : []) : [FASHION]).map(zn => ({ name: zn.name + (zn.id === 'sun' && !jen() ? ' 🔒' : ''), x: zn.x, z: zn.z + (zn.id === 'sun' ? 3 : 0), lock: zn.id === 'sun' && !jen() })).concat(CAVE.entrance ? [{ name: '⛏ 동굴 입구', x: CAVE.entrance[0] - 3, z: CAVE.entrance[2] + 3 }] : []);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🗺 지오월드 지도</div><div class="row"><button class="bk b" id="wmGo">🌍 세계 지도 보기</button></div>
    <img src="${cv.toDataURL()}" style="width:100%;max-width:420px;border:4px solid #111;image-rendering:pixelated;display:block;margin:0 auto">
    <p class="note">빨간 점이 지오예요. 가고 싶은 곳을 누르면 ${g.esc(S.dogName)}가 앞장서서 길을 안내해요 🐶</p>
    <div class="row">${dests.map((d, i) => `<button class="bk ${S.guide && S.guide.name === d.name ? 'y' : ''}" data-gd="${i}" style="font-size:16px;min-height:44px;padding:4px 10px">${d.name}</button>`).join('')}</div>
    ${S.guide ? '<div class="row"><button class="bk r" id="gdX">길 안내 그만</button></div>' : ''}`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-gd]').forEach(b => b.onclick = () => { const d = dests[+b.dataset.gd]; if (d.lock) { const n = Math.max(0, R().sunHelp - cnt().help); return g.toast(`🔒 마을 사람 부탁을 ${n}번 더 들어주면 열려요!`); } S.guide = d; g.save(); g.closeModal(); hud(); dogSay(`${d.name}? 따라와! 멍!`); });
  if ($('#gdX')) $('#gdX').onclick = () => { S.guide = null; g.save(); g.closeModal(); hud(); };
  if ($('#wmGo')) $('#wmGo').onclick = () => worldMap();
}
function guideText() { if (!S.guide) return ''; const d = Math.round(Math.hypot(S.guide.x - P_.pos.x, S.guide.z - P_.pos.z)); return `🐶 ${S.dogName}를 따라가요 → ${S.guide.name} (${d}걸음)`; }
function tickGuide() {
  if (!MEADOW) return null;
  if (!S.guide) return null;
  const dx = S.guide.x - P_.pos.x, dz = S.guide.z - P_.pos.z, d = Math.hypot(dx, dz);
  if (d < 7) { const n = S.guide.name; S.guide = null; g.save(); dogSay(`도착! ${n}이야! 🎉`); hud(); return null; }
  const e = document.getElementById('qGuide'); if (e) e.textContent = guideText();
  return [P_.pos.x + dx / d * 3.2, P_.pos.z + dz / d * 3.2];   // 룽지는 지오보다 3걸음 앞에서 기다려요
}

// ───────── 선물 상자 ─────────
const WEAR = { ribbon: '핑크 리본', scarf: '빨간 목도리', crown: '황금 왕관', glasses: '멋쟁이 선글라스', cape: '파란 망토', bandana: '초록 반다나' };
const WEARC = { ribbon: 0xFF6FA0, scarf: 0xE5333D, crown: 0xF2C230, glasses: 0x111111, cape: 0x2E7BB0, bandana: 0x3F9A3A };
const BIG = { 'B-1': '🐴 말 타기', 'B-2': '✨ 마법 마을', 'B-3': '🛤 광산 수레 레일', 'B-4': '🌊 바다 섬 (배 · 낚시)', 'B-5': '🎣 낚싯대 업그레이드 · 수족관', 'B-6': '🌲 깊은 숲', 'B-7': '🐝 꿀벌 농장', 'B-8': '❄️ 겨울왕국', 'B-9': '🎆 불꽃놀이', 'B-10': '✨ 새로운 모험', 'B-11': '🎡 놀이공원', 'B-12': '🏠 룽지 집 업그레이드', 'B-13': '🕳 비밀 동굴', 'B-14': '👑 지오의 성' };
const giftQ = [];
function giftReveal(title, lines, then, waited = 0) {   // 말이 끝난 뒤에 열고, 선물이 겹치면 차례로 보여줘요
  if (document.querySelector('#box #gbx, #box #gok')) return giftQ.push([title, lines, then]);
  if (g.audioBusy() && waited < 6000) return setTimeout(() => giftReveal(title, lines, then, waited + 200), 200);
  const then0 = then; then = () => { then0 && then0(); const nx = giftQ.shift(); if (nx) setTimeout(() => giftReveal(...nx), 400); };
  g.openModal(`<div class="h2">${title}</div><div id="gbx" style="margin:10px auto;width:120px;height:120px;background:url(${g.img('gift')}) center/contain no-repeat;image-rendering:pixelated;animation:pulse 1s infinite"></div><div class="row"><button class="bk g" id="gop" style="font-size:22px">🎁 열기!</button></div>`);
  $('#gop').onclick = () => {
    g.openModal(`<div class="h2">${title}</div>${lines.map(l => `<div style="display:flex;align-items:center;gap:10px;justify-content:center;font:400 22px Jua;margin:8px 0">${l.img ? `<img src="${l.img}" style="width:44px;height:44px;image-rendering:pixelated">` : ''}${g.esc(l.t)}</div>`).join('')}<div class="row"><button class="bk g" id="gok">좋아! ▶</button></div>`);
    $('#gok').onclick = () => { g.closeModal(); hud(); paintHot(); then && then(); };
  };
}
function smallGift(v, then) {
  const owned = S.dogWear || (S.dogWear = []), free = Object.keys(WEAR).filter(w => !owned.includes(w));
  let line;
  if (free.length && Math.random() < .4) { const w = g.shuf(free)[0]; owned.push(w); line = { t: `${S.dogName} 옷: ${WEAR[w]}! (${S.dogName}를 눌러 입혀요)` }; }
  else {
    const pool = [['apple', 5], ['carrot', 4, 'potato', 4], ['seeds', 8, 'wheat', 6], ['beet_seeds', 4, 'pumpkin_seeds', 3], ['melon_seeds', 4, 'bucket', 1], ['egg', 3, 'milk', 2], ['diamond', 2], ['emerald', 3], ['fence', 12], ['cookie', 6], ['cake', 1]];
    const p = g.shuf(pool)[0], parts = [];
    for (let i = 0; i < p.length; i += 2) { g.give(p[i], p[i + 1]); parts.push(`${g.ITEMS[p[i]]} ${p[i + 1]}개`); }
    line = { t: parts.join(' + '), img: g.img(p[0]) };
  }
  S.gifts[v.base] = 1; g.save();
  giftReveal(`🎁 ${v.base} 스테이지 선물!`, [line], then);
}
function bigGiftCheck(v) {
  const unit = v.book; if (S.big[unit]) return;
  const all = E.VERBS.filter(w => w.book === unit); if (!all.every(w => S.stg[w.base] && S.stg[w.base].done)) return;
  S.big[unit] = 1; g.give('diamond', 5); g.give('emerald', 5); g.give('cake', 2);
  const owned = S.dogWear, free = Object.keys(WEAR).filter(w => !owned.includes(w)); let wear = null; if (free.length) { wear = free[0]; owned.push(wear); }
  g.save();
  giftReveal(`🎉 ${unit} 완료! 큰 선물!`, [{ t: `${BIG[unit] || '새로운 모험'} — 곧 지오월드에 나타나요!` }, { t: '다이아 5 + 에메랄드 5 + 케이크 2', img: g.img('diamond') }].concat(wear ? [{ t: `${S.dogName} 옷: ${WEAR[wear]}` }] : []));
}

// ───────── 룽지 (말풍선 · 옷 · 이름) ─────────
let dogLabel = null, dogBubble = null, dogBubbleT = 0, wearG = null;
function dogSay(text, o) { if (lifeCur && !(o && o.life)) return; if (dogBubble) dog.remove(dogBubble); dogBubble = makeLabel(`🐶 ${text}`); dogBubble.position.set(0, 1.6, 0); dog.add(dogBubble); dogBubbleT = o && o.stay ? 1e9 : Math.min(7, Math.max(4, String(text).length * .14)); }
function applyWear() {
  if (wearG) dog.remove(wearG); wearG = new THREE.Group(); dog.add(wearG);
  const w = S.dogOn; if (!w) return; const m = lam(WEARC[w]);
  const add = (bw, bh, bd, x, y, z, rx) => { const b = box(bw, bh, bd, m); b.position.set(x, y, z); if (rx) b.rotation.x = rx; wearG.add(b); };
  if (w === 'ribbon') { add(.2, .12, .08, .1, .87, .36); add(.06, .06, .1, .1, .87, .36); }
  if (w === 'scarf') { add(.4, .12, .4, 0, .5, .3); add(.1, .22, .06, .12, .4, .5); }
  if (w === 'crown') { add(.3, .1, .3, 0, .88, .36); [-.1, 0, .1].forEach(x => add(.06, .1, .06, x, .97, .36)); }
  if (w === 'glasses') { add(.32, .07, .04, 0, .7, .53); }
  if (w === 'cape') { add(.38, .04, .52, 0, .6, -.06, .1); }
  if (w === 'bandana') { add(.38, .1, .36, 0, .52, .32); add(.14, .14, .06, 0, .44, .5); }
}
g.giveWear = () => { const owned = S.dogWear || (S.dogWear = []), free = Object.keys(WEAR).filter(w => !owned.includes(w)); if (!free.length) return null; owned.push(free[0]); g.save(); return WEAR[free[0]]; };
function dogMenu() {
  const owned = S.dogWear || [];
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🐶 ${g.esc(S.dogName)}</div>
    ${worldOpen() ? `<p style="font:400 18px Jua">${g.esc(reqText())}</p><p class="note">${todayReq().r.t === 'feed' ? `${g.ITEMS[todayReq().r.k]}을 손에 들고 ${g.esc(S.dogName)}를 톡 누르면 줄 수 있어요` : ''}</p>` : ''}
    <div class="row"><button class="bk g" id="dCmd" style="font-size:20px">🗣 영어로 명령하기</button><button class="bk" id="dRen">✏ 이름 바꾸기</button></div>
    <div class="h2" style="font-size:19px;margin-top:10px">👗 옷 입히기</div>
    ${owned.length ? `<div class="row">${owned.map(w => `<button class="bk ${S.dogOn === w ? 'y' : ''}" data-w="${w}">${WEAR[w]}</button>`).join('')}<button class="bk" data-w="">벗기</button></div>` : '<p class="note">스테이지를 끝내면 선물 상자에서 옷이 나와요!</p>'}`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  $('#dRen').onclick = () => { g.renameDog(); waitName(); };
  $('#dCmd').onclick = () => cmdMenu();
  document.querySelectorAll('#box [data-w]').forEach(b => b.onclick = () => { S.dogOn = b.dataset.w; g.save(); applyWear(); g.closeModal(); dogSay(S.dogOn ? `${WEAR[S.dogOn]} 고마워! 멍!` : '시원하다!'); });
}
function waitName() { const t = setInterval(() => { if (!document.getElementById('modal').classList.contains('on')) { clearInterval(t); nameTag(); } }, 400); }
// 🏷 룽지 목걸이 이름표: 빨간 목걸이 + 금빛 메달에 이름 (머리 위 이름표 대신, 말풍선과 안 겹치게)
function nameTag() {
  if (dogLabel) dog.remove(dogLabel); dogLabel = new THREE.Group();
  const collar = box(.38, .07, .2, lam(0xE5333D)); collar.position.set(0, .55, .27);
  const ring = box(.05, .05, .02, lam(0xC9A227)); ring.position.set(0, .5, .38);
  const c = document.createElement('canvas'); c.width = 160; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = '#F2C21B'; x.beginPath(); x.roundRect ? x.roundRect(4, 4, 152, 72, 26) : x.rect(4, 4, 152, 72); x.fill(); x.lineWidth = 6; x.strokeStyle = '#8A6A00'; x.stroke();
  x.fillStyle = '#2B2118'; x.textAlign = 'center'; x.textBaseline = 'middle'; const nm = S.dogName || '룽지'; x.font = `bold ${nm.length > 3 ? 30 : 40}px Jua, sans-serif`; x.fillText(nm, 80, 42);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.3, .15), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide })); tag.position.set(0, .42, .395);
  dogLabel.add(collar, ring, tag); dog.add(dogLabel);
}

// ── 가방 ──
function bag3d() {
  const ks = Object.keys(g.ITEMS).filter(k => S.inv[k] > 0), foods = ks.filter(k => FOOD[k]), rest = ks.filter(k => !FOOD[k]);
  const mine = S.ani3d.filter(d => d.mine), cnt = k => mine.filter(d => d.k === k).length;
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🎒 가방</div>
    <p style="margin:0 0 8px">🍗 배고픔 <b>${Math.ceil(S.hunger)}/10</b> · 내 동물: ${Object.keys(KIND).map(k => `${KIND[k].ko} ${cnt(k)}`).join(' · ')}</p>
    ${foods.length ? `<div class="h2" style="font-size:18px">🍽 음식 (눌러서 먹기)</div><div class="inv">${foods.map(k => `<div><img src="${g.img(k)}">${g.ITEMS[k]} ${S.inv[k]}<br><span style="font-size:12px">🍗+${FOOD[k]}</span><br><button class="bk g" data-eat="${k}" style="min-height:34px;padding:3px 8px;font-size:15px">먹기</button></div>`).join('')}</div>` : ''}
    <div class="h2" style="font-size:18px;margin-top:8px">🛠 도구</div><div class="inv">${Object.keys(g.TOOLS).map(t => `<div><img src="${S.tools[t] ? g.toolImg(t, S.tools[t]) : ''}" style="${S.tools[t] ? '' : 'opacity:.2'}">${g.TOOLS[t]}<br>${S.tools[t] ? g.TIERN[S.tools[t]] : '없음'}</div>`).join('')}</div>
    <div class="h2" style="font-size:18px;margin-top:8px">📦 재료</div>${rest.length ? `<div class="inv">${rest.map(k => `<div><img src="${g.img(k)}">${g.ITEMS[k]}<br>${S.inv[k]}</div>`).join('')}</div>` : '<p>아직 없어요</p>'}`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal();
  document.querySelectorAll('#box [data-eat]').forEach(b => b.onclick = () => { const k = b.dataset.eat; g.closeModal(); eat(k); });
}

// ── 효과 ──
let swingT = 0; const swing = () => { swingT = .3; };
const parts = [];
function burst(h, id) {
  const t = FACES[id] ? faceTex(id, 'side') : TX.dirt;
  for (let i = 0; i < 10; i++) {
    const geo = new THREE.BoxGeometry(.12, .12, .12), uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (t + uv.getX(k) * .25 + .3) / NT);
    const m = new THREE.Mesh(geo, matO); m.position.set(h.x + .5, h.y + .5, h.z + .5); m.userData.v = new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 5, (Math.random() - .5) * 4); m.userData.life = .8; scene.add(m); parts.push(m);
  }
}
let bubble = null, bubbleT = 0;
function say(text) { window.__lastSay = text; if (magic && !/펑/.test(text)) return; if (bubble) girl.remove(bubble); bubble = makeLabel(text); bubble.position.set(0, 2.3, 0); girl.add(bubble); bubbleT = Math.min(6, Math.max(2.5, String(text).length * .13)); }

// ── 손에 든 물건 ──
let heldMesh = null, heldKey = null;
function updateHeld() {
  const k = mode === 'mine' ? (S.tools.pick ? 'tool:pick' : null) : holding();
  if (k === heldKey) return; heldKey = k;
  if (heldMesh) { heldMesh.parent && heldMesh.parent.remove(heldMesh); heldMesh = null; }
  if (!k) return;
  const cv = k === 'tool:pick' ? g.toolCanvas('pick', S.tools.pick) : k === 'hoe' ? g.toolCanvas('hoe', S.tools.hoe) : g.canvas16(k);
  const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  heldMesh = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
  heldMesh.position.set(0, -.48, .14); heldMesh.rotation.y = Math.PI / 2;
  girl.userData.armR.add(heldMesh);
}

function goHome() { if (!MEADOW) { say('🏠 초원 집으로 가려면 🚂 기차를 타요!'); return worldMap(); } if (S.home3d && get(S.home3d[0], S.home3d[1], S.home3d[2]) === B.bed) { P_.pos.set(S.home3d[0] + .5, S.home3d[1] + 1.01, S.home3d[2] + 1.5); if (collides(P_.pos, P_.w, P_.h)) P_.pos.set(S.home3d[0] + .5, S.home3d[1] + 1.01, S.home3d[2] + .5); P_.vel.set(0, 0, 0); D_.pos.copy(P_.pos); return say('내 침대로 돌아왔어! 🛏'); }
  P_.pos.set(CX + .5, BASE + 1.01, CZ + 6.5); P_.vel.set(0, 0, 0); D_.pos.set(CX - .5, BASE + 1.01, CZ + 7); yaw = 0; say('집으로 돌아왔어! 🏠'); }
// ── HUD ──
function etChip() { if (!g.etest) return ''; const n = g.etest.daysTo(); if (n < 0 || n > 3) return ''; if (n === 0 && g.day().etest && g.day().etest.fin) return ''; return `<span class="chip" style="background:#FFE7A8">📝 ${n ? `테스트 D-${n}` : '테스트 D-day'}</span>`; }
function hud() {
  const v = g.train.curVerb(), tr = g.train.state(), nSteps = g.train.steps().length;
  $('#hud').innerHTML = `<div id="quest">${worldOpen() && REGION === 'sea' ? `<div style="font-size:14px;color:#1E6FA0">🌊 바다 섬 · 선장님과 낚시 · 미아와 조개 줍기 · 🏨 Sunny Resort${rqLine()}</div>` : ''}${worldOpen() && REGION === 'forest' ? `<div style="font-size:14px;color:#2F6E22">🌲 깊은 숲 · ${fS().met ? `🔍 오늘 찾은 동물 ${fDay().got.filter(k => FA_DAY.includes(k)).length}/5 · 📗 도감 ${Object.keys(fDex()).length}/6 · 🏅 배지 ${Object.keys(fS().bd).length}/7${fS().ranger ? ' · 🎖 Junior Ranger' : ''}${thLine()}` : '🏡 오두막 앞의 숲지기 토비를 만나 봐요'}</div>` : ''}${worldOpen() && REGION === 'magic' ? `<div style="font-size:14px;color:#6A3FB0">${S.rungjiMagic ? '🔮 루나에게 주문을 배우고 마법 연습을 해요' : `🎓 루나에게 가서 ${g.esc(S.dogName)}의 결계 마법 시험을 봐요`}</div>` : ''}${worldOpen() && MEADOW ? `<div id="qReq" style="font-size:14px;color:#8A4A10">${g.esc(reqText())}</div>${S.bp ? `<div id="qBp" style="font-size:14px;color:#2468A0">${g.esc(bpText())}</div>` : ''}${martList() ? `<div style="font-size:14px;color:#B0302A">${g.esc(martText())}</div>` : ''}${S.guide ? `<div id="qGuide" style="font-size:14px;color:#3F8A2A">${g.esc(guideText())}</div>` : ''}` : ''}<b>${locked ? '🌅 오늘 모험 끝' : worldOpen() ? `${MEADOW ? '🌍 지오월드' : regionOf(REGION).icon + ' ' + regionOf(REGION).ko} · ${envChip()}` : g.checkin.need() ? '📚 수업 체크인부터!' : g.etest && g.etest.isToday() ? '📝 오늘은 영어 테스트날!' : '🏋 오늘의 훈련부터!'}</b> · ${locked ? '훈련장은 계속 열려 있어요' : worldOpen() && !MEADOW ? `오늘의 동사 <b>${g.esc(v.base)}</b> · ${REGION === 'sea' ? '🎣 부두에서 낚시 · 🐚 해변 조개' : REGION === 'forest' ? '🗺 토비에게 숲 안내 듣기' : '🔒 마법 상자는 주문으로 열려요'} · 🚂 기차역에서 초원으로 돌아가요` : worldOpen() ? `오늘의 동사 <b>${g.esc(v.base)}</b> · 나무·화로·광석·제작대를 눌러 영어 미션! 동물에게 먹이도 줘 봐요` : g.checkin.need() ? '수업 듣고 한 줄 적기 → 훈련장 → 월드' : g.etest && g.etest.isToday() ? '훈련장 대신 테스트 · 테스트를 마치면 월드가 열려요' : `훈련 ${Math.min(tr.step, nSteps)}/${nSteps}단계 · 훈련을 끝내면 월드가 열려요`}</div>
    <span class="chip" id="cSay"></span><span class="chip" id="cPick"></span><span class="chip" id="cFood"></span><span class="chip" id="cTime" style="display:none"></span><span class="chip" id="cJar" style="display:none;transition:transform .2s"></span>
    ${etChip()}<span class="chip">🔥 ${S.streak}</span><span class="chip">✏ ${S.wStreak || 0}</span>
    <div class="menu"><button class="bk g" data-m="home">🏠</button><button class="bk" data-m="train">🏋</button><button class="bk" data-m="bag">🎒</button><button class="bk y" data-m="book">📖</button><button class="bk" data-m="bp">📐</button><button class="bk g" data-m="map">🗺</button><button class="bk b" data-m="radio">📻</button>${(S.letters || []).length ? `<button class="bk" data-m="mail">📬${letterToday() && !letterToday().done ? '<b style="color:#E5333D">•</b>' : ''}</button>` : ''}${Object.keys((S.bugs || {}).seen || {}).length ? '<button class="bk" data-m="bugs">🐞</button>' : ''}${Object.keys((S.mg || {}).sp || {}).length ? '<button class="bk y" data-m="spell">🪄</button>' : ''}${g.TEST ? '<button class="bk b" data-m="test">🧪</button>' : ''}<button class="bk" data-m="parent">👪</button><a class="bk" href="../world/" style="text-decoration:none;display:inline-flex;align-items:center">2D</a></div>`;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => ({ home: goHome, train: openTraining, bag: bag3d, book: recipeBook, bp: bpMenu, map: mapMenu, radio: g.radioMenu, tips: tipsMenu, test: testPanel, spell: spellBook, bugs: () => bugBook(), mail: () => letterToday() ? letterOpen(letterToday()) : letterBox(), parent: () => { g.parentGate(); waitClose(); } })[b.dataset.m]());
  chips();
}
function chips() {
  const d = g.day(), cap = R().energyCap, e = id => document.getElementById(id); if (!e('cSay')) return;
  e('cSay').innerHTML = `🗣 <span class="pickbar"><i style="width:${Math.min(100, d.said / S.goal * 100)}%"></i></span>${d.said}/${S.goal}`;
  e('cPick').innerHTML = `⛏ <span class="bar2"><i style="width:${Math.min(100, S.energy / cap * 100)}%"></i></span>${S.energy}`;
  e('cFood').innerHTML = `🍗 <span class="bar2"><i style="width:${S.hunger * 10}%;background:${S.hunger <= 3 ? '#E5533D' : '#E0A060'}"></i></span>${Math.ceil(S.hunger)}`;
  const r = remainSec(), t = e('cTime');
  if (r === Infinity || !g.train.isDone()) t.style.display = 'none';
  else { t.style.display = ''; const s = Math.max(0, Math.ceil(r)); const bo = g.day().bonusOpen; t.textContent = `${bo ? '⭐' : '⏰'} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; t.style.background = bo ? 'rgba(224,168,0,.95)' : s <= 300 ? 'rgba(229,83,61,.9)' : ''; }
  { const j = e('cJar'), jm = g.jarMin(), bo = g.day().bonusOpen; if (j) { j.style.display = r === Infinity || !g.train.isDone() || bo ? 'none' : ''; j.textContent = `🐷 +${jm}분`; } }
}
function invKeys() {
  const blocks = Object.keys(B).filter(k => !['air', 'bedrock', 'train', 'furnace', 'table', 'ore', 'gateo', 'doort', 'dooro', 'doorot'].includes(k) && S.inv[k] > 0);
  const others = ['wheat', 'seeds', 'carrot', 'potato', 'beet_seeds', 'pumpkin_seeds', 'melon_seeds', 'shears', 'bucket', 'water_bucket', 'snowball', 'stick', 'potion_jump', 'potion_speed', 'potion_glow', 'potion_grow', 'candy_lollipop', 'candy_choco', 'candy_gummy', 'candy_cotton', 'owl_treat', ...Object.keys(FOOD), ...Object.keys(S.inv).filter(k => g.ITEMS[k] && !['emerald', 'raincoat', 'dogcoat'].includes(k))].filter((k, i, a) => a.indexOf(k) === i && !B[k] && S.inv[k] > 0);   // 🛒 수레·🎣 낚싯대·밧줄처럼 새로 생긴 물건도 다 보여요
  return (S.tools.hoe ? ['hoe'] : []).concat(others, blocks);
}
const HOTN = 4;   // 아래 칸: ⛏ + 최근에 쓴 4칸 + 🎒 더보기
function hotKeys(ks) {
  const rec = (S.recent || []).filter(k => ks.includes(k));
  if (mode === 'place' && sel && ks.includes(sel) && !rec.includes(sel)) rec.unshift(sel);
  for (const k of ks) { if (rec.length >= HOTN) break; if (!rec.includes(k)) rec.push(k); }
  return rec.slice(0, HOTN);
}
function useRecent(k) { S.recent = [k].concat((S.recent || []).filter(x => x !== k)).slice(0, 12); }
function selectItem(k, force) {
  if (k === 'tool:pick') { mode = 'mine'; paintHot(); return say(S.tools.pick ? '⛏ 곡괭이! 블록을 꾹 눌러 캐요' : '⛏ 맨손: 흙·나무는 캘 수 있어요. 돌은 곡괭이를 만들어요'); }
  if (!force && mode === 'place' && sel === k) { mode = 'mine'; } else { sel = k; mode = 'place'; useRecent(k); }
  paintHot(); k = sel; if (mode === 'place' && k === 'fence' && !S.seen.fenceTip) { S.seen.fenceTip = 1; dogSay('울타리로 빙 둘러 막고, 울타리 문을 하나 달아 줘!'); }
    if (mode === 'place' && k === 'hoe') say('괭이: 잔디나 흙을 눌러 밭을 갈아요'); else if (mode === 'place' && SEED2CROP[k] && !FOOD[k]) say(`${g.ITEMS[k]}: 밭을 눌러서 심어요`); else if (mode === 'place' && (k === 'bucket' || k === 'water_bucket')) say(k === 'bucket' ? '양동이: 연못 물을 눌러 떠요' : '물 양동이: 붓고 싶은 곳을 눌러요'); else if (mode === 'place' && k && !B[k]) say(FOOD[k] && !Object.values(KIND).some(s => s.food.includes(k)) ? `${g.ITEMS[k]}: 화면을 톡 하면 먹어요` : `${g.josa(g.ITEMS[k], '을', '를')} 들었어요! ${k === 'shears' ? '양을 눌러 털을 깎아요 ✂' : k === 'minecart' ? '레일을 눌러 수레를 놓아요 🛤' : k === 'rod' ? '바다 섬에서 물을 눌러 낚시해요 🎣' : k === 'sponge' ? '넘친 물을 누르면 둘레 물을 쏙 빨아들여요 🧽' : k === 'bfbox' ? '🌲 깊은 숲 🌸 꽃 언덕의 꽃 아치에서 날려 보내요 🦋' : k === 'bugnet' ? '깊은 숲 곤충을 누르면 잡아요 🥅' : ['carrot','wheat','seeds','apple','bone','egg'].includes(k) ? '동물에게 가 봐요' : '필요한 곳에 써 봐요'}`); }
function paintHot() {
  const ks = invKeys();
  if (!ks.includes(sel)) sel = ks[0] || null;
  $('#kM').textContent = mode === 'mine' ? '⛏' : '✋'; { const hb = holding(), pl = hb && B[hb] && !MODELED.has(B[hb]); $('#kJ').textContent = pl ? '⬆🧱' : '⤒'; $('#kJ').style.fontSize = pl ? '22px' : ''; } $('#kM').classList.toggle('on', mode === 'place');
  const pickB = `<button class="${mode === 'mine' ? 'sel' : ''}" data-k="tool:pick" style="background-image:url(${g.toolImg('pick', Math.max(1, S.tools.pick || 0))});${S.tools.pick ? '' : 'opacity:.55'}"><b>⛏</b></button>`;
  const hk = hotKeys(ks), more = ks.length - hk.length;
  $('#hot').innerHTML = pickB + hk.map(k => `<button class="${mode === 'place' && k === sel ? 'sel' : ''}" data-k="${k}" style="background-image:url(${k === 'hoe' ? g.toolImg('hoe', S.tools.hoe) : g.img(k)})"><b>${k === 'hoe' ? '' : S.inv[k]}</b></button>`).join('')
    + `<button data-k="more" style="background:#FFE9A8;font-size:26px;line-height:1">🎒${more > 0 ? `<b>+${more}</b>` : ''}</button>`;
  $('#hot').querySelectorAll('button').forEach(b => b.onclick = () => b.dataset.k === 'more' ? itemPicker() : selectItem(b.dataset.k));
}
// 🎒 더보기: 종류별로 골라서 손에 들기
const PICK_TABS = [
  ['🧱 블록', k => B[k] != null && !FURN.includes(k) && !['bed', 'chest', 'door', 'torch'].includes(k)],
  ['🛋 가구·집', k => FURN.includes(k) || ['bed', 'chest', 'door', 'torch'].includes(k)],
  ['🌱 농사', k => k === 'hoe' || ['wheat', 'bucket', 'water_bucket', 'sponge', 'shears'].includes(k) || (SEED2CROP[k] && !FOOD[k])],
  ['🍎 음식', k => !!FOOD[k] && B[k] == null],
  ['🧰 기타', k => true]
];
let pickTab = 0;
function itemPicker() {
  const ks = invKeys(), tabOf = k => PICK_TABS.findIndex(([, f]) => f(k)), cnt = PICK_TABS.map((_, i) => ks.filter(k => tabOf(k) === i).length);
  if (!cnt[pickTab]) pickTab = Math.max(0, cnt.findIndex(n => n > 0));
  const list = ks.filter(k => tabOf(k) === pickTab);
  g.openModal(`<button class="bk close" data-c="1">✕</button><div class="h2">🎒 무엇을 들까요?</div>
    <div class="row" style="gap:4px">${PICK_TABS.map(([t], i) => `<button class="bk ${i === pickTab ? 'y' : ''}" data-tb="${i}" style="min-height:40px;padding:2px 10px;font-size:16px" ${cnt[i] ? '' : 'disabled'}>${t} ${cnt[i]}</button>`).join('')}</div>
    <div class="inv">${list.map(k => `<div data-pk="${k}" style="cursor:pointer;${mode === 'place' && sel === k ? 'outline:4px solid #FFE14D;' : ''}"><img src="${k === 'hoe' ? g.toolImg('hoe', S.tools.hoe) : g.img(k)}">${g.esc(g.ITEMS[k] || NAMEKO[k] || k)}<br><b>${k === 'hoe' ? '' : S.inv[k]}</b></div>`).join('') || '<p class="note">비어 있어요</p>'}</div>
    <p class="note">누르면 손에 들어요. 고른 건 아래 칸에 들어가요</p>
    <div class="nav"><button class="bk" id="ipPick">⛏ 곡괭이 들기</button><button class="bk g" id="ipOk">닫기 ▶</button></div>`);
  document.querySelector('#box [data-c]').onclick = () => g.closeModal(); $('#ipOk').onclick = () => g.closeModal();
  $('#ipPick').onclick = () => { g.closeModal(); selectItem('tool:pick'); };
  document.querySelectorAll('#box [data-tb]').forEach(b => b.onclick = () => { pickTab = +b.dataset.tb; itemPicker(); });
  document.querySelectorAll('#box [data-pk]').forEach(b => b.onclick = () => { g.closeModal(); selectItem(b.dataset.pk, true); });
}

// ── 매 프레임 ──
let camDist = 5, stuckChk = 0, walkT = 0, nearT = 0, stuckT = 0, stuckOn = null, autoJ = 1;
let halted = false, ladWas = false;
function onLadder() { const x = Math.floor(P_.pos.x), z = Math.floor(P_.pos.z); for (const dy of [.1, 1, 1.6]) if (isLad(get(x, Math.floor(P_.pos.y + dy), z))) return true; return false; }
// 🪜 오를 때 사다리 한가운데로 붙어서 머리가 바닥 구멍 옆에 안 걸리게 · 꼭대기에선 옆의 발 디딜 바닥으로 내려서요
let ladOut = null, ladWait = false, edgeT = -9999;
function ladHole() { const x = Math.floor(P_.pos.x), y = Math.floor(P_.pos.y + .05) - 1, z = Math.floor(P_.pos.z); for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) if (isLad(get(x + a, y, z + c)) && isLad(get(x + a, y - 1, z + c)) && !solid(get(x + a, y + 1, z + c)) && !solid(get(x + a, y + 2, z + c))) return [x + a, z + c]; return null; }
// 층 바닥 높이에서 벽이 아닌 트인 쪽으로 밀면 오르지 않고 걸어 나가요
function ladWalk(vx, vz) { if (!vx && !vz) return false; const x = Math.floor(P_.pos.x), y = Math.floor(P_.pos.y + .1), z = Math.floor(P_.pos.z); if (P_.pos.y - y > .35) return false; const ax = Math.abs(vx) > Math.abs(vz), a = ax ? Math.sign(vx) : 0, c = ax ? 0 : Math.sign(vz); return get(x + a, y, z + c) === B.dooro; }
function ladCenter(vx, vz) {
  const x = Math.floor(P_.pos.x), z = Math.floor(P_.pos.z), pull = d => Math.max(-3, Math.min(3, d * 10));
  let t = Math.floor(P_.pos.y + .1); if (!isLad(get(x, t, z))) t = isLad(get(x, t + 1, z)) ? t + 1 : t; if (!isLad(get(x, t, z))) return;
  while (isLad(get(x, t + 1, z))) t++;
  let best = null; if (vx != null) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const f = get(x + a, t, z + c); if (!solid(f) || fenceHi(f) || solid(get(x + a, t + 1, z + c)) || solid(get(x + a, t + 2, z + c))) continue;
    const sc = a * vx + c * vz; if (!best || sc > best.sc) best = { x: x + a + .5, z: z + c + .5, y: t + 1, sc, t: 1.2 }; }
  if (vx != null && !best && !isLad(get(x, Math.floor(P_.pos.y + .1) + 1, z))) return;   // 내려설 바닥이 없는 사다리는 예전처럼 앞으로
  P_.vel.x = pull(x + .5 - P_.pos.x); P_.vel.z = pull(z + .5 - P_.pos.z); ladOut = best;
}
function ladStep(dt, onLad, push) {
  const o = ladOut; if (!push || flying || (o.t -= onLad ? 0 : dt) <= 0) { ladOut = null; return; }
  if (onLad && P_.pos.y < o.y - .12) return;
  const dx = o.x - P_.pos.x, dz = o.z - P_.pos.z, d = Math.hypot(dx, dz); if (d < .25 || P_.pos.y < o.y - 1) { ladOut = null; ladWait = d < .25; if (ladWait) P_.vel.x = P_.vel.z = 0; return; }
  if (P_.pos.y < o.y + .05) { P_.vel.y = 3.4; if (!onLad) P_.vel.x = P_.vel.z = 0; } else { P_.vel.x = dx / d * 3; P_.vel.z = dz / d * 3; if (!P_.ground) P_.vel.y = Math.max(P_.vel.y, -1); }
}
function loop() {
  if (halted) return;
  const dt = Math.min(.05, clock.getDelta());
  dirtySet.forEach(k => { const [a, b] = k.split(',').map(Number); buildChunk(a, b); }); dirtySet.clear();
  if (g.TEST) { S.energy = R().energyCap; S.hunger = 10; }
  tickTime(dt); tickHunger(dt);
  let mx = move.x, mz = move.z;
  if (keys.KeyW || keys.ArrowUp) mz = -1; if (keys.KeyS || keys.ArrowDown) mz = 1; if (keys.KeyA || keys.ArrowLeft) mx = -1; if (keys.KeyD || keys.ArrowRight) mx = 1;
  if (g.paused || locked) mx = mz = 0;
  if (CART) { if (mx || mz) cartOff(); mx = mz = 0; }
  if (ZIP) mx = mz = 0;
  if (sitting) { if (mx || mz) { sitting = false; P_.pos.y += .7; } else { P_.vel.set(0, 0, 0); } }
  const wet = inWater();
  const sp = 4.3 * (potionOn('speed') ? 1.7 : 1) * (S.hunger <= 0 ? .55 : 1) * (flying ? 1.6 : wet ? .55 : 1), fx = Math.sin(yaw), fz = Math.cos(yaw);
  const vx = (mz * fx + mx * fz) * sp, vz = (mz * fz - mx * fx) * sp;
  P_.vel.x = vx; P_.vel.z = vz;
  if (flying) { if (!R().flyOn || !worldOpen()) setFly(false); P_.vel.y = (jHeld ? 6 : 0) - (dHeld ? 6 : 0); if (P_.pos.y > SY + 8 && P_.vel.y > 0) P_.vel.y = 0; }
  else if (wet) { if (jHeld || (P_.hitWall && (vx || vz))) P_.vel.y = (P_.hitWall && (vx || vz) && !isWater(get(Math.floor(P_.pos.x), Math.floor(P_.pos.y + 1.1), Math.floor(P_.pos.z)))) ? 8.6 : 3.4; P_.vel.y = Math.max(P_.vel.y, -1.8); }   // 물가 벽에 닿으면 폴짝 올라와요   // 🏊 헤엄: 점프 = 위로, 가만히 = 천천히 가라앉기
  if (candyOn('cotton') && !flying && !wet && P_.vel.y < -1.6) P_.vel.y = -1.6;
  const holeL = !flying && !onLadder() && P_.ground ? ladHole() : null;   // 🪜 옆에 내려가는 사다리 구멍이 있으면 ⬇ 로 들어가요
  if (holeL && dHeld) { P_.pos.x = holeL[0] + .5; P_.pos.z = holeL[1] + .5; P_.pos.y -= .15; P_.vel.set(0, 0, 0); ladOut = null; }
  const onLad = !flying && onLadder();   // 🪜 사다리: 앞으로/점프 = 올라가기 · ⬇ 버튼 = 내려가기 · 가만히 = 매달리기
  if (onLad && !jHeld && mz < 0 && ladWalk(vx, vz)) P_.vel.y = 0;
  else if (onLad) { if (jHeld || mz < 0) { P_.vel.y = 3.4; ladCenter(vx, vz); } else if (dHeld) { P_.vel.y = -3.4; ladCenter(); } else P_.vel.y = (vx || vz) && P_.hitWall ? 2.6 : 0; }
  if (ladOut && !(onLad && !jHeld && ladWalk(vx, vz))) ladStep(dt, onLad, jHeld || mz < 0);   // 사다리가 위로 이어지면 제자리에서 오르고, 꼭대기면 앞으로 내려서요
  if (ladWait) {   // 막 올라섰을 때 앞을 계속 밀고 있어도 구멍으로 다시 빠지지 않게 (손을 떼면 풀려요)
    const sp_ = Math.hypot(P_.vel.x, P_.vel.z); if (!mx && !mz && !jHeld) ladWait = false;
    else if (sp_ > .1 && !onLad) { const px = Math.floor(P_.pos.x + P_.vel.x / sp_ * .45), pz = Math.floor(P_.pos.z + P_.vel.z / sp_ * .45); if (isLad(get(px, Math.floor(P_.pos.y + .05) - 1, pz))) P_.vel.x = P_.vel.z = 0; } }
  if ((onLad || !!holeL) !== ladWas) { ladWas = onLad || !!holeL; $('#kD').style.display = ladWas || flying ? '' : 'none'; if (onLad && !S.seen.ladder) { S.seen.ladder = 1; g.save(); dogSay('사다리다! 앞으로 가면 올라가고, ⬇ 버튼을 누르면 내려가! 🪜'); } }
  if (!flying && !onLad && !P_.ground && onPole() && !jHeld) { P_.vel.y = -7; P_.vel.x *= .2; P_.vel.z *= .2; }   // 🚒 미끄럼 봉: 쭉 내려와요
  if (SPX.float > 0 && !flying && !wet && !onLad) P_.vel.y = jHeld ? 3 : dHeld ? -3 : P_.pos.y < SPX.floatY ? 2.2 : Math.sin(performance.now() / 400) * .3;
  else if (SPX.fall > 0 && !flying && !wet && P_.vel.y < -1.6) P_.vel.y = -1.6;
  if (SPX.frog > 0 && P_.ground && !flying && !wet && (vx || vz)) P_.vel.y = 7;
  if (!sitting) moveBody(P_, dt, flying || onLad ? 0 : SPX.float > 0 && !wet ? 0 : wet ? 7 : 25);
  if (flying && P_.ground && !jHeld) { setFly(false); }
  if (P_.pos.x < .5 || P_.pos.x > SX - .5 || P_.pos.z < .5 || P_.pos.z > SZ - .5) { P_.pos.x = Math.max(.5, Math.min(SX - .5, P_.pos.x)); P_.pos.z = Math.max(.5, Math.min(SZ - .5, P_.pos.z)); if (performance.now() - edgeT > 6000) { edgeT = performance.now(); say(REGION === 'sea' ? '🌊 파도가 너무 세요! 여기서 돌아가자' : '여기가 세상의 끝이에요! 돌아가자'); } }   // 🌊 세상 끝에서 밖으로 떨어지지 않게
  magicClamp(P_);
  tickBreath(dt);
  if ((stuckChk -= dt) <= 0) { stuckChk = .5; if (!CART && !FLY && !ZIP && !broom && unstickBody(P_)) say('끼어 있어서 빼 줬어!');   // 🛟 수레·슬라이드 타는 중엔 레일을 따라가니 꺼내지 않아요
  unstickBody(D_); }
  if ((vx || vz) && P_.hitWall && P_.ground && autoJ && !flying) P_.vel.y = 8.6;
  if (P_.pos.y < -5) P_.pos.set(CX + .5, BASE + 3, CZ + 6.5);
  const moving = Math.hypot(vx, vz) > .2;
  girl.position.copy(P_.pos); if (moving) girl.rotation.y = Math.atan2(vx, vz);
  walkT += moving ? dt * 10 : 0; const ud = girl.userData, sw = moving ? Math.sin(walkT) * .7 : 0;
  ud.legL.rotation.x = sw; ud.legR.rotation.x = -sw; ud.armL.rotation.x = -sw; ud.armR.rotation.x = swingT > 0 ? -2.2 + swingT * 4 : (heldKey && heldKey !== 'tool:pick' ? -.6 : sw); swingT = Math.max(0, swingT - dt);
  girl.visible = !firstPerson;
  updateHeld();
  // 룽지
  if (dogNap && ((dogNap.t -= dt) <= 0 || Math.hypot(P_.pos.x - dogNap.x, P_.pos.z - dogNap.z) > 14)) dogNap = null;
  const dogLost = ghostOn() && !lifeCur && !dAct && !dogNap, gt = dogLost ? [D_.pos.x + Math.sin(performance.now() / 770) * 1.2, D_.pos.z + Math.cos(performance.now() / 900) * 1.2] : dogNap ? [dogNap.x, dogNap.z] : worldOpen() ? tickGuide() : null, ry = girl.rotation.y + 2.4, tx = gt ? gt[0] : P_.pos.x + Math.sin(ry) * 1.3, tz = gt ? gt[1] : P_.pos.z + Math.cos(ry) * 1.3, dx = tx - D_.pos.x, dz = tz - D_.pos.z, dd = Math.hypot(dx, dz);
  if (dd > .5) { D_.vel.x = dx / dd * Math.min(6, dd * 3); D_.vel.z = dz / dd * Math.min(6, dd * 3); } else { D_.vel.x = D_.vel.z = 0; }
  tickDogAct(dt); moveBody(D_, dt); if (D_.hitWall && D_.ground) D_.vel.y = 8; if (P_.pos.y - D_.pos.y > 1.2 && D_.ground && dd < 3) D_.vel.y = 9;
  if (!dogLost && ((dd > 12 && !(dAct && dAct.k === 'stay')) || (!flying && D_.pos.y < P_.pos.y - 4 && !(dAct && dAct.k === 'stay')))) { const fx_ = Math.floor(P_.pos.x - 1), fz_ = Math.floor(P_.pos.z - 1); D_.pos.set(P_.pos.x - 1, flying ? groundY(fx_, fz_) + .1 : P_.pos.y + .5, P_.pos.z - 1); D_.vel.set(0, 0, 0); }
  magicClamp(D_); dog.position.copy(D_.pos); if (dd > .5) dog.rotation.y = Math.atan2(dx, dz);
  const napping = dogNap && dd < .6; if (napping) { D_.pos.set(dogNap.x, dogNap.y + .01, dogNap.z); D_.vel.set(0, 0, 0); dog.position.copy(D_.pos); dog.scale.y = .72; if ((dogNap.zt = (dogNap.zt || 0) - dt) <= 0) { dogNap.zt = 2.2; const z_ = makeLabel('💤'); z_.position.set(dog.position.x, dog.position.y + 1, dog.position.z); scene.add(z_); setTimeout(() => scene.remove(z_), 1500); } } else if (dog.scale.y !== 1 && !dogNap) dog.scale.y = 1;
  const dsw = dd > .5 && !dAct && !napping ? Math.sin(walkT * 1.4 + 1) * .6 : 0; dog.userData.legs.forEach((l, i) => l.rotation.x = i % 2 ? dsw : -dsw); dog.userData.tail.rotation.y = Math.sin(performance.now() / 120) * .5; postDogAct(); try { tickPup(dt); } catch (e) { console.warn(e); }
  if (!(SPX.freeze > 0)) tickAnimals(dt); tickCrops(dt); if (!(SPX.freeze > 0)) tickVillagers(dt); jenWorld(dt); tickEnv(dt); tickFlow(dt); tickTips(dt); tickLuck(dt); tickGB(dt); tickStation(dt); tickRegion(dt); tickLife(dt); tickRainSnow(dt); tickRegrow(dt); tickReq(dt); tickFx(dt); tickSpellFx(dt); tickNavDoors(dt); tickCart(dt); tickSplash(dt); if (MEADOW) { try { tickGame(dt); } catch (e) { console.error(e); try { gameEnd(true); } catch (e2) { GM = null; CO.f = null; CO.kind = ''; } } } if (fountains.length && Math.random() < dt * 6) fountains.forEach(f => { if (Math.hypot(f[0] - P_.pos.x, f[2] - P_.pos.z) < 24) puff(new THREE.Vector3(f[0], f[1], f[2]), 'water'); }); if (fenceDirty) rebuildFences();
  if ((stuckT -= dt) <= 0) { stuckT = .3; autoJ = R().autoJump; const hb = holding(), on = (hb && B[hb] && !MODELED.has(B[hb])) || (P_.ground && stuck()); if (on !== stuckOn) { stuckOn = on; $('#kJ').textContent = on ? '⬆🧱' : '⤒'; $('#kJ').style.fontSize = on ? '22px' : ''; $('#kJ').classList.toggle('on', !!(on && !(hb && B[hb] && !MODELED.has(B[hb])))); } }
  // 처음 다가가면 룽지가 알려줘요
  if ((nearT -= dt) <= 0 && worldOpen() && MEADOW) {
    nearT = .7; const near = (x, z) => Math.hypot(P_.pos.x - x, P_.pos.z - z) < 4;
    if (CAVE.entrance && !S.seen.cave && near(CAVE.entrance[0] + .5, CAVE.entrance[2] + .5)) { S.seen.cave = 1; dogSay('동굴이야! 안은 어두우니까 횃불을 세우면서 가자 🔥'); }
    else if (!S.seen.furnace && near(CX + 3.5, CZ - 3.5)) { S.seen.furnace = 1; dogSay('화로에서 감자랑 달걀을 구울 수 있어!'); }
    else if (!S.seen.farm && near(39.5 + OX, 30.5 + OZ)) { S.seen.farm = 1; dogSay('밭이다! 씨앗을 들고 밭을 눌러 심어 봐. 연못 옆이라 2배 빨리 자라!'); }
    else if (!S.seen.pot && near(CX + 1.5, CZ - 3.5)) { S.seen.pot = 1; dogSay('요리 냄비야! 재료를 섞으면 새 요리를 발견해!'); }
    else if (!S.seen.table && near(CX + 5.5, CZ - 3.5)) { S.seen.table = 1; dogSay('제작대에서 울타리랑 빵, 케이크를 만들 수 있어!'); }
  }
  // 카메라
  const head = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.55, P_.pos.z);
  if (firstPerson) { camera.position.copy(head); camera.lookAt(head.x - Math.sin(yaw) * Math.cos(pitch), head.y + Math.sin(pitch), head.z - Math.cos(yaw) * Math.cos(pitch)); }
  else {
    // 카메라 뒤에 벽이 있으면 지오 쪽으로 당겨요 (동굴·집 안에서 벽 밖으로 나가지 않게)
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch) + .1, Math.cos(yaw) * Math.cos(pitch)).normalize();
    let dist = 5; for (let t = .3; t <= 5; t += .15) { const px = head.x + dir.x * t, py = head.y + dir.y * t, pz = head.z + dir.z * t; const id = get(Math.floor(px), Math.floor(py), Math.floor(pz)); if (solid(id) && !FENCEY.has(id) && id !== B.leaves) { dist = Math.max(.35, t - .35); break; } }
    const cp = new THREE.Vector3(head.x + dir.x * dist, head.y + dir.y * dist, head.z + dir.z * dist);
    if (dist < 1.3) {   // 너무 좁은 곳에서는 잠깐 1인칭으로 (지오 눈으로 봐요)
      camera.position.copy(head); camera.lookAt(head.x - Math.sin(yaw) * Math.cos(pitch), head.y + Math.sin(pitch), head.z - Math.cos(yaw) * Math.cos(pitch)); girl.visible = false;
    } else {
      if (cp.distanceTo(camera.position) > 1.5 || dist < camDist) camera.position.copy(cp); else camera.position.lerp(cp, .25);
      girl.visible = true; camera.lookAt(head);
    }
    camDist = dist;
  }
  { dog.visible = dog.position.distanceTo(camera.position) > 1.3;   // 카메라 바로 앞의 룽지는 잠깐 숨겨요
  }
  // 파편 · 하트 · 말풍선
  for (let i = parts.length - 1; i >= 0; i--) { const m = parts[i]; m.userData.v.y -= 15 * dt; m.position.addScaledVector(m.userData.v, dt); m.userData.life -= dt; if (m.userData.life <= 0) { scene.remove(m); m.geometry.dispose(); parts.splice(i, 1); } }
  spinners.forEach(m => { m.rotation.y += dt * 1.5; });
  for (let i = hearts_.length - 1; i >= 0; i--) { const s = hearts_[i]; s.position.y += dt * .8; s.userData.life -= dt; s.material.opacity = Math.min(1, s.userData.life); if (s.userData.life <= 0) { scene.remove(s); s.material.dispose(); hearts_.splice(i, 1); } }
  if (bubble && (bubbleT -= dt) <= 0) { girl.remove(bubble); bubble = null; }
  if (dogBubble && (dogBubbleT -= dt) <= 0) { dog.remove(dogBubble); dogBubble = null; }
  for (let i = LABELS.length - 1; i >= 0; i--) { const l = LABELS[i]; if (!l.parent) { LABELS.splice(i, 1); continue; } l.getWorldPosition(_lp); l.visible = _lp.distanceTo(camera.position) > 2.2; }   // 카메라 바로 앞 이름표는 숨겨요
  renderer.render(scene, camera);
}

window.__w = { setPitch: v => { pitch = v; }, smL, smDrawn: () => smG ? smG.children.length : -1, cvTap, cvS, cvMenu, CVM: () => cvM, cvIn, muMenu, muTap, muS, muCook, MUM: () => muM, valMenu, valFish, valSkip, valS, broomStart, broomEnd, BRg: () => broom, dragonTap, SVg: () => SV, svTalk, svDo, FVg: () => FV, fvTalk, fvDo, pupTap, pupS, PUPB: () => PUP_B, pupG: () => pupG, pupCare, campMenu, finnTalk, starShow, roastMm, spongeSoak, fCatch, gardenView, BUGSL: () => bugs, gardenAdd, ghostFix, invKeys, gameStart, friendObj, GMnow: () => GM, NBFx: () => NBF, zipStart, ZIPS: () => ZIPS, zipNow: () => ZIP, thScan, treeStart, thView, pkM: () => pkM, pkTap, faPlace, faM: () => faM, faTap, fDexView, faSpots: () => faSpots, finnTalk, fBook, fTour, trainRide, travel, svArrive, SV, svTalk, cartNow: () => CART, flyNow: () => FLY, spf: () => SPF, scStart, scEnd, scJio, SCG: () => SCG, getV: (x, y, z) => get(x, y, z), thStart, thBottleTap, thChestTap, nestTap, turtleTap, guestTap, sunnyTalk, resortQuestScan, slideStart, seaTap, samTalk, miaTalk, fishCast, seaS, cartTap, carts, CARTs: () => CART, cartAdd, snackMenu, snackShare, snackOrder2, SNACKS, gameStart, friendObj, GM: () => GM, CO, startRide, coFriend, dbgPut: (k, x, y, z, r) => { if (!g.TEST) return; (S.rot = S.rot || {})[fkey(x, y, z)] = r || 0; (S.fcol = S.fcol || {})[fkey(x, y, z)] = Math.floor(Math.random() * FCOL.length); setBlock(x, y, z, B[k]); }, dbgTap: (x, y, z) => g.TEST && furnTap({ x, y, z, id: get(x, y, z) }), JF, jenAct: () => jenA, SPX, SPX_FN, castSpell, learnMenu, SPELLS, NBF, nbComeStart, talkNB, sopPaintStart, navPath, jioDoorOut, friendDoorTap, leo: () => ({ leoA, LF: NBF.leo.st, LPK }), leoPKStart, talkLeo, leoComeStart, vacStart, vacPlanAsk, vacEnMatch, roundEnd, inviteSay, inviteOpen, jfComeStart, newLetter, letterOpen, gbStart, gbArrive, gbPick, jfVisitTap, tapAnimal, animals: () => animals, jfSnowStart, snowAim, throwSnow, jPlayTurn, askOpen, askReply, askTarget, tapSnowman, JB, kidsTap, kidsEntry, kidsS, kidsOpen, trainStart, findHideSpot, jenConvo, J_INTRO, talkStudent, testPanel, groundY, height, broomMenu, ringDay, giftReveal, shop3, eatCandy, placeThChest, thDay, students: () => students, shopOliver, feedYard, starGame, broomStart, broomEnd, broom: () => broom, trickMenu, dragonG: () => dragonG, dragonTap, eggTap, chooseHouse, hcup, addHP, magicPlusTap, yardA: () => yardA, JF, jfInvite, jfHideStart, jfFound, jenA: () => jenA, thDay, boardTap, openThChest, digX, secretShelf, thChest: () => thChest, TH_POS, mapModal, protAt, pgTap, startRide, ride: () => ride, pgDay, hitPG, EXT, SZ, tickFriends, stuData, placeFriend, phaseNow, potionClass, potionRecipe, drinkPotion, potFx: () => potFx, owlArrive, letterOpen, letterBox, letterToday, newLetter, OWL_MS, dc, owlP: () => owlP, cauldron: () => cauldron, students: () => students, bugs: () => bugs, catchBug, bugBook, jarMenu, jarStage, talkStudent, hitStudent, hitBug, pickItem: k => selectItem(k, true), itemPicker, snowScoop, snowThrow, snowMan, look, shopEmma, tryOn, wardrobeMenu, salonMenu, redressGeo, girl: () => girl, REGION, travel, trainRide, lunaMenu, learnMenu, rungjiTest, spellBook, castSpell, SPELLS, mg, mgLevel, hitLuna, lunaG: () => lunaG, genRegion, cmdMenu, dogDo, dAct: () => dAct, magic: () => magic, startMagic, lifeT: () => lifeT, pasForm, pickTense, martTap, martClerkTalk, martList, martDisp, MART_LISTS, shearSheep, sheepLook, snowAction, throwSnow, balls: () => balls, drawSnowmen, coatVis: () => [coatG.visible, dogCoatG.visible], hitSnowman, LIFE, lifeMoment, lifeConvo, lifeCur: () => lifeCur, lifeLv, worldMap, trainParts, initStation, TIPS, tipCur: () => tipCur, tickTips, tipsMenu, giveLuck, clover: () => clover, setLuckAge: v => { luckAge = v; }, bonusReveal, setAirLow: () => { air = .3; }, flying: () => flying, setFly, jump, air: () => air, inWater, recomputeFlow, flowQ: () => flowQ, tickFlow, setJHeld: v => { jHeld = v; }, skyAt, blkAt, chunksOf: () => chunks, env, setEnv: (t, w) => { env().t = t; if (w) env().w = w; lastPhase = null; hud(); }, isNight, sleepNight, useBed, newMorning, U, owlVis: () => owl.visible, action, aimAt: (x, y) => aim(x, y), jenFast: v => { jenSpeed = v; }, jenWorld, jen: () => S.jen, jenUnlock, talkJenny, jenMenu, jenA: () => jenA, JSTAGE, stageCells, jenOwn, jHearts, jenXP, sunDecor: () => sunDecor, jenAni: () => jenAni, jenBuildQ: () => jenBuild, paintHot, debugHits: (x, y) => { aim(x, y); return JSON.stringify({ dog: ray.intersectObject(dog, true).length, disp: hitDisplay(), drop: !!hitDrop(), vill: (hitVillager() || {}).v && hitVillager().v.id }); }, orderItem, shopMenu, furnTap, wordQuiz, displays: () => displays, isSitting: () => sitting, VSHOP, vreqOf: vreq, reqSentence, mapMenu, ZONES, tickGuide, height, FIELD_CHESTS, CAVE, lightAt, relight, bpCheck, bpMenu, placeBlueprint, DESIGNS, bpProgress, bpCells, chestMenu, useBed, toggleDoor, setYaw: v => { yaw = v; }, cam: () => camera, dogPos: () => D_.pos, villagers: () => villagers, talkVillager, todayReq, reqProgress, feedDog, cnt, tableMenu, furnaceMenu, drops: () => drops, rebuildFences, toggleGate, animalIn, tapCrop, plant, crops: () => crops, potMenu, recipeBook, RECIPES, cookDone, S, animals: () => animals, P_, KIND, penOf, tapAnimal, setBlock, B, get, eat, birth, smallGift, bigGiftCheck, tickTime, missionThen, holding, setSel: (k, m) => { sel = k; mode = m || 'place'; paintHot(); }, gateCheck, isLocked: () => locked };
document.fonts.load('28px Jua').catch(() => {}).finally(init);
