// 지오월드 3D — 블록 마을에서 지오와 룽지가 걷고, 캐고, 쌓고, 영어로 모험해요
import * as THREE from './three.module.min.js';
const g = window.G, E = g.E, $ = s => document.querySelector(s);

// ───────── 블록 ─────────
const SX = 56, SZ = 56, SY = 26, CH = 14;
const B = { air: 0, grass: 1, dirt: 2, stone: 3, bedrock: 4, log: 5, leaves: 6, wood: 7, cobble: 8, brick: 9, glass: 10, furnace: 11, table: 12, ore: 13, sand: 14, copper: 15, iron: 16, gold: 17, diamond: 18, emerald: 19, train: 20, wool: 21 };
const BN = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
const NAMEKO = { grass: '잔디', dirt: '흙', stone: '돌', log: '통나무', leaves: '나뭇잎', wood: '나무', cobble: '조약돌', brick: '벽돌', glass: '유리', sand: '모래', copper: '구리', iron: '철', gold: '금', diamond: '다이아', emerald: '에메랄드', wool: '양털', furnace: '화로', table: '제작대' };
const TRANS = new Set([B.glass, B.leaves]);
// 아틀라스: 텍스처 목록
const TEXK = ['grasstop', 'grass', 'dirt', 'stone', 'bedrock', 'log', 'logtop', 'leaves', 'wood', 'cobble', 'brick', 'glass', 'furnace', 'tabletop', 'ore_diamond', 'sand', 'copper', 'iron', 'gold', 'diamond', 'emerald', 'train', 'wool'];
const TX = Object.fromEntries(TEXK.map((k, i) => [k, i]));
// 블록별 [위, 옆, 아래]
const FACES = {
  [B.grass]: ['grasstop', 'grass', 'dirt'], [B.dirt]: ['dirt'], [B.stone]: ['stone'], [B.bedrock]: ['bedrock'], [B.log]: ['logtop', 'log', 'logtop'], [B.leaves]: ['leaves'],
  [B.wood]: ['wood'], [B.cobble]: ['cobble'], [B.brick]: ['brick'], [B.glass]: ['glass'], [B.furnace]: ['cobble', 'furnace', 'cobble'], [B.table]: ['tabletop', 'wood', 'wood'],
  [B.ore]: ['ore_diamond'], [B.sand]: ['sand'], [B.copper]: ['copper'], [B.iron]: ['iron'], [B.gold]: ['gold'], [B.diamond]: ['diamond'], [B.emerald]: ['emerald'], [B.train]: ['train', 'brick', 'brick'], [B.wool]: ['wool']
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
  if (k === 'train') { P('#F2C230', 0, 0, 16, 16); P('#B88A10', 0, 0, 16, 1); P('#B88A10', 0, 15, 16, 1); P('#fff', 7, 2, 2, 12); P('#fff', 2, 7, 12, 2); P('#E5533D', 6, 6, 4, 4); }
  return c;
}
function makeAtlas() {
  const c = document.createElement('canvas'); c.width = 16 * TEXK.length; c.height = 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  TEXK.forEach((k, i) => x.drawImage(['grasstop', 'logtop', 'furnace', 'tabletop', 'train'].includes(k) ? extraCanvas(k) : g.canvas16(k), i * 16, 0));
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ───────── 월드 생성 (같은 씨앗으로 항상 같은 마을 + 바뀐 블록만 저장) ─────────
const vox = new Uint8Array(SX * SY * SZ);
const idx = (x, y, z) => x + SX * (z + SZ * y);
const get = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? (y < 0 ? B.bedrock : B.air) : vox[idx(x, y, z)];
const setRaw = (x, y, z, v) => { if (x >= 0 && y >= 0 && z >= 0 && x < SX && y < SY && z < SZ) vox[idx(x, y, z)] = v; };
const CX = 28, CZ = 30, BASE = 8;
const height = (x, z) => { const d = Math.hypot(x - CX, z - CZ); if (d < 15) return BASE; const k = Math.min(1, (d - 15) / 8); return BASE + Math.round(k * (2.2 * Math.sin(x / 7) + 1.8 * Math.cos(z / 6) + 1.5)); };
function tree(x, z) { const h = height(x, z); for (let y = 1; y <= 4; y++) setRaw(x, h + y, z, B.log); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 3; dy <= 4; dy++) if (Math.abs(dx) + Math.abs(dz) < 4 && get(x + dx, h + dy, z + dz) === B.air) setRaw(x + dx, h + dy, z + dz, B.leaves); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) setRaw(x + dx, h + 5, z + dz, B.leaves); }
function generate() {
  vox.fill(0); let s = 20261201; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
    const h = height(x, z);
    for (let y = 0; y <= h; y++) setRaw(x, y, z, y === 0 ? B.bedrock : y === h ? B.grass : y > h - 3 ? B.dirt : (r() < .03 ? [B.copper, B.iron, B.gold, B.diamond, B.emerald][Math.floor(r() * 5)] : B.stone));
  }
  [[22, 24], [35, 22], [20, 37], [37, 38], [8, 10], [47, 12], [10, 46], [46, 47], [14, 28], [44, 30]].forEach(([x, z]) => tree(x, z));
  // 훈련장 (돌·벽돌 건물 + 노란 훈련 블록)
  const hx = 20, hz = 31;
  for (let x = hx; x < hx + 6; x++) for (let z = hz; z < hz + 5; z++) for (let y = BASE + 1; y <= BASE + 4; y++) { const wall = x === hx || x === hx + 5 || z === hz || z === hz + 4; if (wall) setRaw(x, y, z, y === BASE + 4 ? B.brick : B.cobble); }
  for (let x = hx - 1; x < hx + 7; x++) for (let z = hz - 1; z < hz + 6; z++) setRaw(x, BASE + 5, z, B.brick);
  setRaw(hx + 5, BASE + 1, hz + 2, B.air); setRaw(hx + 5, BASE + 2, hz + 2, B.air);   // 문
  setRaw(hx + 2, BASE + 2, hz, B.glass); setRaw(hx + 3, BASE + 2, hz + 4, B.glass);
  setRaw(hx + 7, BASE + 1, hz + 2, B.train);
  // 화로 · 제작대 · 광석 바위
  setRaw(CX + 3, BASE + 1, CZ - 4, B.furnace); setRaw(CX + 5, BASE + 1, CZ - 4, B.table);
  for (const [dx, dy, dz] of [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1], [0, 2, 0], [1, 2, 1], [0, 2, 1]]) setRaw(CX + 8 + dx, BASE + dy, CZ + 3 + dz, dy === 2 && dx === 0 && dz === 1 ? B.ore : B.cobble);
  setRaw(CX + 9, BASE + 2, CZ + 3, B.ore);
  // 저장된 변경 적용
  Object.entries(g.S.vox3d || {}).forEach(([k, v]) => { const [x, y, z] = k.split(',').map(Number); setRaw(x, y, z, v); });
}
function setBlock(x, y, z, v) { setRaw(x, y, z, v); if (!g.S.vox3d) g.S.vox3d = {}; g.S.vox3d[x + ',' + y + ',' + z] = v; g.save(); dirty(x, z); }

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
    const id = get(x, y, z); if (!id) continue;
    const tr = id === B.glass ? 1 : 0, G_ = geo[tr];
    for (const d of DIRS) {
      const nb = get(x + d.n[0], y + d.n[1], z + d.n[2]);
      if (nb && !(TRANS.has(nb) && nb !== id)) continue;
      const t = faceTex(id, d.f), u0 = t / NT, u1 = (t + 1) / NT, base = G_.p.length / 3;
      d.c.forEach(([a, b, cc]) => G_.p.push(x + a, y + b, z + cc));
      const uv = d.f === 'side' ? [[u0, 0], [u0, 1], [u1, 1], [u1, 0]] : [[u0, 0], [u1, 0], [u1, 1], [u0, 1]];
      uv.forEach(q => G_.u.push(...q)); for (let k = 0; k < 4; k++) G_.c.push(d.l, d.l, d.l);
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
function dirty(x, z) { const a = Math.floor(x / CH), b = Math.floor(z / CH); dirtySet.add(a + ',' + b); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { const c = Math.floor((x + dx) / CH), d = Math.floor((z + dz) / CH); if (c >= 0 && d >= 0) dirtySet.add(c + ',' + d); }); }

// ───────── 캐릭터 (지오 · 룽지 · 코치) ─────────
function faceTexture(draw) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); draw((col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; }
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(mat) ? mat : mat);
const lam = col => new THREE.MeshLambertMaterial({ color: col });
function makeGirl() {
  const root = new THREE.Group(), skin = lam(0xF6D2B0), hair = lam(0x5A3420), dress = lam(0xB06BD8), leg = lam(0xF6D2B0), shoe = lam(0xE5533D);
  const face = faceTexture(P => { P('#F6D2B0', 0, 0, 16, 16); P('#5A3420', 0, 0, 16, 4); P('#5A3420', 0, 4, 3, 3); P('#2B1D14', 3, 7, 3, 3); P('#2B1D14', 10, 7, 3, 3); P('#fff', 3, 7, 1, 1); P('#fff', 10, 7, 1, 1); P('#FF9AA8', 2, 11, 2, 1); P('#FF9AA8', 12, 11, 2, 1); P('#D9606E', 6, 12, 4, 1); });
  const head = box(.5, .5, .5, [skin, skin, hair, skin, new THREE.MeshLambertMaterial({ map: face }), hair]); head.position.y = 1.45;
  const hairBack = box(.54, .75, .2, hair); hairBack.position.set(0, 1.35, -.2);
  const bow = box(.22, .14, .1, lam(0xFF6FA0)); bow.position.set(.18, 1.72, -.1);
  const body = box(.46, .45, .3, dress); body.position.y = 1.0;
  const skirt = box(.58, .3, .4, dress); skirt.position.y = .68;
  const armL = box(.14, .45, .14, dress), armR = armL.clone(); armL.position.set(-.32, 1.0, 0); armR.position.set(.32, 1.0, 0);
  [armL, armR].forEach(a => { a.geometry = a.geometry.clone(); a.geometry.translate(0, -.18, 0); a.position.y += .18; });
  const legL = new THREE.Group(), legR = new THREE.Group();
  [legL, legR].forEach((L, i) => { const l = box(.16, .45, .16, leg); l.position.y = -.22; const s = box(.2, .1, .24, shoe); s.position.set(0, -.47, .03); L.add(l, s); L.position.set(i ? .12 : -.12, .52, 0); });
  root.add(head, hairBack, bow, body, skirt, armL, armR, legL, legR);
  root.userData = { armL, armR, legL, legR, head };
  return root;
}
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
  root.userData = { legs, tail }; return root;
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
function makeLabel(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '28px Jua'; const w = Math.ceil(x.measureText(text).width) + 20; c.width = w; c.height = 40;
  x.font = '28px Jua'; x.fillStyle = 'rgba(255,248,231,.95)'; x.fillRect(0, 0, w, 40); x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, 37); x.fillStyle = '#2B2118'; x.textBaseline = 'middle'; x.fillText(text, 10, 21);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(w / 130, .31, 1); s.renderOrder = 10; return s;
}

// ───────── 물리 ─────────
const solid = id => id && id !== B.leaves ? true : id === B.leaves;
function collides(p, w, h) { const x0 = Math.floor(p.x - w), x1 = Math.floor(p.x + w), y0 = Math.floor(p.y), y1 = Math.floor(p.y + h), z0 = Math.floor(p.z - w), z1 = Math.floor(p.z + w); for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (solid(get(x, y, z))) return true; return false; }
function moveBody(b, dt) {
  b.vel.y -= 25 * dt; if (b.vel.y < -30) b.vel.y = -30;
  b.ground = false; b.hitWall = false;
  for (const ax of ['x', 'z', 'y']) {
    const old = b.pos[ax]; b.pos[ax] += b.vel[ax] * dt;
    if (collides(b.pos, b.w, b.h)) { b.pos[ax] = old; if (ax === 'y') { if (b.vel.y < 0) b.ground = true; } else b.hitWall = true; b.vel[ax] = 0; }
  }
}

// ───────── 게임 ─────────
const S = g.S;
if (!S.energy && S.energy !== 0) S.energy = 60;
const ECAP = 300;
let renderer, camera, girl, dog, coach, sun, clock = new THREE.Clock();
const P_ = { pos: new THREE.Vector3(CX + .5, BASE + 1.01, CZ + 6.5), vel: new THREE.Vector3(), w: .28, h: 1.7, ground: false };
const D_ = { pos: new THREE.Vector3(CX - 1, BASE + 1.01, CZ + 7), vel: new THREE.Vector3(), w: .25, h: .8, ground: false };
let yaw = 0, pitch = -.35, firstPerson = false, mode = 'mine', sel = null;
const move = { x: 0, z: 0 }, keys = {};

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: false }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  $('#game').appendChild(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x87CEEB); scene.fog = new THREE.Fog(0x87CEEB, 30, 70);
  camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, .05, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, .9)); sun = new THREE.DirectionalLight(0xffffff, .8); sun.position.set(20, 40, 10); scene.add(sun);
  const atlas = makeAtlas();
  matO = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: .5 });
  matT = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, transparent: true, opacity: .9, depthWrite: false });
  generate();
  for (let cx = 0; cx < Math.ceil(SX / CH); cx++) for (let cz = 0; cz < Math.ceil(SZ / CH); cz++) buildChunk(cx, cz);
  girl = makeGirl(); dog = makeDog(); coach = makeCoach(); scene.add(girl, dog, coach);
  coach.position.set(26.6, BASE + 1, 31.6); coach.rotation.y = Math.PI / 2;
  const cl = makeLabel('🏋 훈련장 코치'); cl.position.set(26.6, BASE + 3.2, 31.6); scene.add(cl);
  const hl = makeLabel('훈련장'); hl.position.set(23, BASE + 6.8, 33.5); scene.add(hl);
  dog.add(Object.assign(makeLabel(S.dogName || '룽지'), {}));
  dog.children[dog.children.length - 1].position.set(0, 1.15, 0);
  if (S.px3d) P_.pos.set(S.px3d[0], S.px3d[1], S.px3d[2]);
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  controls(); hud(); paintHot();
  g.onEarn = () => { S.energy = Math.min(ECAP, (S.energy || 0) + 3); hud(); };
  g.onChange = () => { hud(); paintHot(); };
  g.reload = () => location.reload();
  setInterval(() => { S.px3d = [P_.pos.x, P_.pos.y, P_.pos.z]; g.save(); }, 2000);
  $('#loading').style.display = 'none';
  gateCheck();
  renderer.setAnimationLoop(loop);
}

// ── 오늘의 훈련 먼저 ──
function gateCheck() {
  const on = !g.train.isDone();
  $('#gate').classList.toggle('on', on);
  $('#gStart').onclick = () => { $('#gate').classList.remove('on'); g.train.run(() => { gateCheck(); hud(); say('월드가 열렸어! 나무를 눌러 영어 미션을 해 봐!'); }); };
  $('#gParent').onclick = () => { $('#gate').classList.remove('on'); g.parentGate(); const t = setInterval(() => { if (!document.getElementById('modal').classList.contains('on')) { clearInterval(t); gateCheck(); } }, 500); };
}
const worldOpen = () => g.train.isDone();

// ── 조작: 왼쪽 조이스틱 · 오른쪽 드래그 시점 · 짧게 톡 = 캐기/놓기 ──
function controls() {
  const joy = $('#joy'), look = $('#look'), stick = $('#stick'), knob = stick.querySelector('i');
  let jid = null, jx = 0, jy = 0;
  joy.addEventListener('pointerdown', e => { if (g.paused) return; jid = e.pointerId; jx = e.clientX; jy = e.clientY; stick.style.display = 'block'; stick.style.left = (jx - 60) + 'px'; stick.style.top = (jy - 60) + 'px'; joy.setPointerCapture(e.pointerId); });
  joy.addEventListener('pointermove', e => { if (e.pointerId !== jid) return; let dx = e.clientX - jx, dy = e.clientY - jy; const L = Math.hypot(dx, dy), M = 50; if (L > M) { dx *= M / L; dy *= M / L; } knob.style.left = (35 + dx) + 'px'; knob.style.top = (35 + dy) + 'px'; move.x = dx / M; move.z = dy / M; });
  const jend = e => { if (e.pointerId !== jid) return; jid = null; move.x = move.z = 0; stick.style.display = 'none'; knob.style.left = knob.style.top = '35px'; };
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
  // 왼쪽에서도 짧게 톡 하면 캐기/놓기
  let tap = null;
  const tapStart = e => { tap = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; };
  const tapEnd = e => { if (tap && tap.id === e.pointerId && performance.now() - tap.t < 260 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) action(e.clientX, e.clientY); tap = null; };
  joy.addEventListener('pointerdown', tapStart); joy.addEventListener('pointerup', tapEnd);
  let lid = null, lx = 0, ly = 0;
  look.addEventListener('pointerdown', e => { if (g.paused) return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; look.setPointerCapture(e.pointerId); tapStart(e); });
  look.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; yaw -= (e.clientX - lx) * .006; pitch = Math.max(-1.3, Math.min(1.2, pitch - (e.clientY - ly) * .005)); lx = e.clientX; ly = e.clientY; });
  const lend = e => { if (e.pointerId !== lid) return; lid = null; tapEnd(e); };
  look.addEventListener('pointerup', lend); look.addEventListener('pointercancel', lend);
  $('#kJ').onpointerdown = e => { e.preventDefault(); jump(); };
  $('#kM').onclick = () => { mode = mode === 'mine' ? 'place' : 'mine'; paintHot(); };
  $('#kV').onclick = () => { firstPerson = !firstPerson; $('#cross').style.display = firstPerson ? 'block' : 'none'; say(firstPerson ? '1인칭 시점!' : '3인칭 시점!'); };
  addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') jump(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
}
function jump() { if (!g.paused && P_.ground) P_.vel.y = 8.6; }

// ── 블록 고르기 (화면 위치 → 블록) ──
const ray = new THREE.Raycaster();
function pick(sx, sy) {
  const nd = new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1);
  ray.setFromCamera(firstPerson ? new THREE.Vector2(0, 0) : nd, camera);
  const o = ray.ray.origin.clone(), d = ray.ray.direction.clone();
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
  const st = [Math.sign(d.x), Math.sign(d.y), Math.sign(d.z)], tD = [Math.abs(1 / d.x), Math.abs(1 / d.y), Math.abs(1 / d.z)];
  const tM = [(st[0] > 0 ? x + 1 - o.x : o.x - x) * tD[0], (st[1] > 0 ? y + 1 - o.y : o.y - y) * tD[1], (st[2] > 0 ? z + 1 - o.z : o.z - z) * tD[2]];
  let n = [0, 0, 0];
  for (let i = 0; i < 120; i++) {
    const id = get(x, y, z);
    if (id && id !== B.air) { const dist = Math.hypot(x + .5 - P_.pos.x, y + .5 - (P_.pos.y + 1), z + .5 - P_.pos.z); return { x, y, z, id, n, dist }; }
    if (tM[0] < tM[1] && tM[0] < tM[2]) { x += st[0]; tM[0] += tD[0]; n = [-st[0], 0, 0]; } else if (tM[1] < tM[2]) { y += st[1]; tM[1] += tD[1]; n = [0, -st[1], 0]; } else { z += st[2]; tM[2] += tD[2]; n = [0, 0, -st[2]]; }
    if (y < 0 || y >= SY + 5) break;
  }
  return null;
}
function action(sx, sy) {
  if (g.paused) return;
  // 코치 / 룽지 누르기
  const nd = new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1); ray.setFromCamera(firstPerson ? new THREE.Vector2() : nd, camera);
  if (ray.intersectObject(coach, true).length) return openTraining();
  if (ray.intersectObject(dog, true).length) return g.renameDog();
  const h = pick(sx, sy); if (!h) return;
  if (h.id === B.train) return openTraining();
  if (h.dist > 6.5) return say('조금 더 가까이 가자!');
  if (!worldOpen()) { $('#gate').classList.add('on'); return; }
  if (h.id === B.furnace) return missionThen('🔥 화로 굽기', pct => reward(h, (S.inv.brick || 0) <= (S.inv.glass || 0) ? 'brick' : 'glass', pct));
  if (h.id === B.ore) return missionThen('💎 광석 캐기', pct => reward(h, g.shuf(['gold', 'diamond', 'emerald', 'iron', 'copper'])[0], pct));
  if (h.id === B.log && mode === 'mine') return missionThen('🌳 나무 베기', pct => chopTree(h, pct));
  if (h.id === B.table) return g.toast('제작대는 다음 업데이트에서 3D로 열려요!');
  if (mode === 'mine') {
    if (h.id === B.bedrock) return;
    if (S.energy <= 0) return say('곡괭이가 지쳤어! 영어 미션으로 충전해요 (문장 1개 = 블록 3개)');
    const hard = [B.stone, B.cobble, B.brick, B.copper, B.iron, B.gold, B.diamond, B.emerald].includes(h.id);
    if (hard && !(S.tools && S.tools.pick)) return say('돌은 곡괭이가 있어야 캘 수 있어! (2D 제작대에서 만든 도구도 그대로 써요)');
    setBlock(h.x, h.y, h.z, B.air); S.energy--; const item = h.id === B.grass ? 'dirt' : h.id === B.stone ? 'cobble' : BN[h.id]; g.give(item); g.save(); swing(); burst(h, h.id); hud(); paintHot();
  } else {
    if (!sel || !(S.inv[sel] > 0)) return say('아래에서 놓을 블록을 골라요');
    if (S.energy <= 0) return say('곡괭이가 지쳤어! 영어 미션으로 충전해요');
    const x = h.x + h.n[0], y = h.y + h.n[1], z = h.z + h.n[2];
    if (get(x, y, z)) return;
    const pb = { x0: P_.pos.x - P_.w, x1: P_.pos.x + P_.w, y0: P_.pos.y, y1: P_.pos.y + P_.h, z0: P_.pos.z - P_.w, z1: P_.pos.z + P_.w };
    if (x + 1 > pb.x0 && x < pb.x1 && z + 1 > pb.z0 && z < pb.z1 && y + 1 > pb.y0 && y < pb.y1) { if (y + 1 <= P_.pos.y + .6 && !get(Math.floor(P_.pos.x), y + 3, Math.floor(P_.pos.z))) { P_.pos.y = y + 1.01; P_.vel.y = 0; } else return; }
    S.inv[sel]--; S.energy--; setBlock(x, y, z, B[sel]); swing(); hud(); paintHot();
  }
}
// 영어 미션: 스테이지 순서대로 (2D와 같은 진행), 다 했으면 복습
function missionThen(label, onPass) {
  const vs = E.verbsOpen(S), v = vs.find(w => !(S.stg[w.base] && S.stg[w.base].done));
  let m = null, st = null;
  if (v) { st = S.stg[v.base]; if (!st || !st.started) { st = S.stg[v.base] = { started: true, i: 0, seq: g.stageSeq(v), boss: false, stars: 0 }; g.day().newStages.push(v.base); g.save(); } m = st.seq[st.i]; if (!m || m.k === 'boss') { m = null; st = null; } }
  if (!m) { const w = g.shuf(vs)[0]; m = { k: 'review', id: `${w.base}|a|s|${1 + Math.floor(Math.random() * 17)}` }; }
  g.openMission(m, label, (ok, pct) => { if (ok) { if (st) { st.i++; g.save(); } onPass(pct || 90); } hud(); });
}
function reward(h, item, pct) { const n = 2 + (pct >= 98 ? 1 : 0); g.give(item, n); g.save(); swing(); burst(h, B[item] || h.id); say(`${NAMEKO[item] || g.ITEMS[item]} +${n}!`); hud(); paintHot(); }
function chopTree(h, pct) {
  let n = 0; const seen = new Set(), q = [[h.x, h.y, h.z]];
  while (q.length && n < 40) { const [x, y, z] = q.pop(), k = x + ',' + y + ',' + z; if (seen.has(k)) continue; seen.add(k); const id = get(x, y, z); if (id !== B.log && id !== B.leaves) continue; if (id === B.log) n++; setRaw(x, y, z, B.air); if (!S.vox3d) S.vox3d = {}; S.vox3d[k] = 0; dirty(x, z); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => q.push([x + a, y + b, z + c])); }
  const wood = n * 2 + (pct >= 98 ? 2 : 0); g.give('wood', wood); if (Math.random() < .6) g.give('seeds', 1 + Math.floor(Math.random() * 2)); g.save(); swing(); burst(h, B.log); say(`나무 +${wood}!`); hud(); paintHot();
}
function openTraining() { if (g.train.isDone()) { g.toast('오늘 훈련은 끝났어요! 한 번 더 하면 곡괭이가 충전돼요'); } g.day().train = Object.assign(g.train.state(), g.train.isDone() ? { step: 0, done: true } : {}); g.train.run(() => { hud(); }); }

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
function say(text) { if (bubble) girl.remove(bubble); bubble = makeLabel(text); bubble.position.set(0, 2.3, 0); girl.add(bubble); bubbleT = 2.5; }

// ── HUD ──
function hud() {
  const d = g.day(), v = g.train.curVerb(), tr = g.train.state();
  $('#hud').innerHTML = `<div id="quest"><b>${worldOpen() ? '🌍 지오월드' : '🏋 오늘의 훈련부터!'}</b> · ${worldOpen() ? `오늘의 동사 <b>${g.esc(v.base)}</b> · 나무·화로·광석을 눌러 영어 미션!` : `훈련 ${Math.min(tr.step, 5)}/5단계 · 훈련을 끝내면 월드가 열려요`}</div>
    <span class="chip">🗣 <span class="pickbar"><i style="width:${Math.min(100, d.said / S.goal * 100)}%"></i></span>${d.said}/${S.goal}</span>
    <span class="chip">⛏ <span class="bar2"><i style="width:${Math.min(100, S.energy / ECAP * 100)}%"></i></span>${S.energy}</span>
    <span class="chip">🔥 ${S.streak}</span>
    <div class="menu"><button class="bk" data-m="train">🏋</button><button class="bk" data-m="bag">🎒</button><button class="bk b" data-m="radio">📻</button><button class="bk" data-m="parent">👪</button><a class="bk" href="../world/" style="text-decoration:none;display:inline-flex;align-items:center">2D</a></div>`;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => ({ train: openTraining, bag: g.bag, radio: g.radioMenu, parent: g.parentGate })[b.dataset.m]());
}
function paintHot() {
  const ks = Object.keys(B).filter(k => !['air', 'bedrock', 'train', 'furnace', 'table', 'ore'].includes(k) && S.inv[k] > 0);
  if (!ks.includes(sel)) sel = ks[0] || null;
  $('#kM').textContent = mode === 'mine' ? '⛏' : '🧱'; $('#kM').classList.toggle('on', mode === 'place');
  $('#hot').innerHTML = ks.length ? ks.map(k => `<button class="${mode === 'place' && k === sel ? 'sel' : ''}" data-k="${k}" style="background-image:url(${g.img(k === 'log' ? 'log' : k)})"><b>${S.inv[k]}</b></button>`).join('') : '<span style="color:#fff;font:400 14px Jua;padding:6px">가방이 비었어요</span>';
  $('#hot').querySelectorAll('button').forEach(b => b.onclick = () => { sel = b.dataset.k; mode = 'place'; paintHot(); });
}

// ── 매 프레임 ──
let walkT = 0;
function loop() {
  const dt = Math.min(.05, clock.getDelta());
  dirtySet.forEach(k => { const [a, b] = k.split(',').map(Number); buildChunk(a, b); }); dirtySet.clear();
  // 이동
  let mx = move.x, mz = move.z;
  if (keys.KeyW || keys.ArrowUp) mz = -1; if (keys.KeyS || keys.ArrowDown) mz = 1; if (keys.KeyA || keys.ArrowLeft) mx = -1; if (keys.KeyD || keys.ArrowRight) mx = 1;
  if (g.paused) mx = mz = 0;
  const sp = 4.3, fx = Math.sin(yaw), fz = Math.cos(yaw);
  // 카메라 앞 방향 기준 이동 (위로 밀면 앞으로)
  const vx = (mz * fx + mx * fz) * sp, vz = (mz * fz - mx * fx) * sp;
  P_.vel.x = vx; P_.vel.z = vz;
  moveBody(P_, dt);
  if ((vx || vz) && P_.hitWall && P_.ground) P_.vel.y = 8.6;          // 한 칸 턱은 자동 점프
  if (P_.pos.y < -5) P_.pos.set(CX + .5, BASE + 3, CZ + 6.5);
  const moving = Math.hypot(vx, vz) > .2;
  girl.position.copy(P_.pos); if (moving) girl.rotation.y = Math.atan2(vx, vz);
  walkT += moving ? dt * 10 : 0; const ud = girl.userData, sw = moving ? Math.sin(walkT) * .7 : 0;
  ud.legL.rotation.x = sw; ud.legR.rotation.x = -sw; ud.armL.rotation.x = -sw; ud.armR.rotation.x = swingT > 0 ? -2.2 + swingT * 4 : sw; swingT = Math.max(0, swingT - dt);
  girl.visible = !firstPerson;
  // 룽지
  const ry = girl.rotation.y + 2.4, tx = P_.pos.x + Math.sin(ry) * 1.3, tz = P_.pos.z + Math.cos(ry) * 1.3, dx = tx - D_.pos.x, dz = tz - D_.pos.z, dd = Math.hypot(dx, dz);
  if (dd > .5) { D_.vel.x = dx / dd * Math.min(6, dd * 3); D_.vel.z = dz / dd * Math.min(6, dd * 3); } else { D_.vel.x = D_.vel.z = 0; }
  moveBody(D_, dt); if (D_.hitWall && D_.ground) D_.vel.y = 8; if (P_.pos.y - D_.pos.y > 1.2 && D_.ground && dd < 3) D_.vel.y = 9;
  if (dd > 12 || D_.pos.y < P_.pos.y - 4) { D_.pos.set(P_.pos.x - 1, P_.pos.y + .5, P_.pos.z - 1); D_.vel.set(0, 0, 0); }
  dog.position.copy(D_.pos); if (dd > .5) dog.rotation.y = Math.atan2(dx, dz);
  const dsw = dd > .5 ? Math.sin(walkT * 1.4 + 1) * .6 : 0; dog.userData.legs.forEach((l, i) => l.rotation.x = i % 2 ? dsw : -dsw); dog.userData.tail.rotation.y = Math.sin(performance.now() / 120) * .5;
  // 카메라
  const head = new THREE.Vector3(P_.pos.x, P_.pos.y + 1.55, P_.pos.z);
  if (firstPerson) { camera.position.copy(head); camera.lookAt(head.x - Math.sin(yaw) * Math.cos(pitch), head.y + Math.sin(pitch), head.z - Math.cos(yaw) * Math.cos(pitch)); }
  else { const dist = 5; const cp = new THREE.Vector3(head.x + Math.sin(yaw) * Math.cos(pitch) * dist, head.y - Math.sin(pitch) * dist + .5, head.z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.position.lerp(cp, .25); camera.lookAt(head); }
  // 파편 · 말풍선
  for (let i = parts.length - 1; i >= 0; i--) { const m = parts[i]; m.userData.v.y -= 15 * dt; m.position.addScaledVector(m.userData.v, dt); m.userData.life -= dt; if (m.userData.life <= 0) { scene.remove(m); m.geometry.dispose(); parts.splice(i, 1); } }
  if (bubble && (bubbleT -= dt) <= 0) { girl.remove(bubble); bubble = null; }
  renderer.render(scene, camera);
}

document.fonts.load('28px Jua').catch(() => {}).finally(init);
