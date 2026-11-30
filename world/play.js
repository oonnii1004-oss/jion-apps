// 지오월드 게임 화면 (Phaser) — 지오와 룽지가 마을을 돌아다니며 건물을 지어요
(() => {
const g = window.G, E = g.E;
const TS = 32, W = 320, H = 20, GY = 14;           // 타일 크기, 월드 크기, 땅 높이
const TKEYS = ['grass', 'dirt', 'stone', 'bedrock', 'wood', 'brick', 'glass', 'door', 'cobble', 'log', 'leaves', 'sand', 'copper', 'iron', 'gold', 'diamond', 'emerald', 'torch', 'bed', 'fence', 'flower', 'sail'];
const TI = Object.fromEntries(TKEYS.map((k, i) => [k, i]));
const PASS = new Set([TI.door, TI.torch, TI.bed, TI.flower, TI.fence]);
const PLOT0 = 30, GAPX = 22;                        // 스테이지 k 건물 자리: PLOT0 + k*GAPX
const plotX = k => PLOT0 + k * GAPX;
const OBJ = { tree: { name: '🌳 나무 베기', give: 'wood' }, rock: { name: '🪨 바위 깨기', give: 'cobble' }, furnace: { name: '🔥 화로 굽기', give: 'brick' }, table: { name: '🛠 제작대', give: 'door' }, ore: { name: '💎 광석 캐기', give: 'gem' } };

// ── 그림 만들기 ──
function scaled(src, sx = 2) { const c = document.createElement('canvas'); c.width = src.width * sx; c.height = src.height * sx; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); return c; }
function draw(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x); return c; }
const P = (x, col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
function sheet(frames, fw, fh) { const c = draw(fw * frames.length, fh, x => frames.forEach((f, i) => { x.save(); x.translate(i * fw, 0); f(x); x.restore(); })); return scaled(c); }
function jioFrame(pose) {
  return x => {
    const skin = '#F2C9A0', hair = '#2B1D14', shirt = '#2E9E5B', shirt2 = '#24804A', pants = '#2F3E73', shoe = '#5E3B1A';
    P(x, hair, 4, 0, 8, 3); P(x, hair, 3, 1, 1, 4); P(x, hair, 12, 1, 1, 3);
    P(x, skin, 4, 3, 8, 6); P(x, '#111', 6, 5, 1, 2); P(x, '#111', 10, 5, 1, 2); P(x, '#E58A7A', 7, 7, 3, 1);
    P(x, shirt, 3, 9, 10, 7); P(x, shirt2, 3, 15, 10, 1); P(x, '#FFE14D', 7, 11, 2, 2);
    const arm = pose === 'swing' ? [[13, 6, 2, 5], [1, 10, 2, 5]] : pose === 'jump' ? [[13, 7, 2, 5], [1, 7, 2, 5]] : [[13, 10, 2, 5], [1, 10, 2, 5]];
    arm.forEach(a => P(x, shirt, ...a)); P(x, skin, arm[0][0], arm[0][1] + arm[0][3], 2, 1); P(x, skin, arm[1][0], arm[1][1] + arm[1][3], 2, 1);
    if (pose === 'swing') { P(x, '#6E4420', 14, 2, 1, 6); P(x, '#9A9A9A', 12, 1, 5, 2); }
    const legs = pose === 'walk1' ? [[4, 16, 3, 6], [9, 16, 3, 5]] : pose === 'walk2' ? [[4, 16, 3, 5], [9, 16, 3, 6]] : pose === 'jump' ? [[4, 16, 3, 4], [9, 16, 3, 4]] : [[4, 16, 3, 6], [9, 16, 3, 6]];
    legs.forEach(l => { P(x, pants, ...l); P(x, shoe, l[0], l[1] + l[3], 3, 2); });
  };
}
function dogFrame(k) {
  return x => {
    const fur = '#E0A85A', dark = '#B97A33', light = '#F6DDB0';
    P(x, fur, 4, 5, 11, 5); P(x, light, 5, 8, 9, 2);                       // 몸
    P(x, fur, 13, 2, 6, 5); P(x, light, 16, 5, 3, 2); P(x, '#111', 18, 4, 1, 1); P(x, '#111', 15, 3, 1, 1); // 머리
    P(x, dark, 13, 1, 2, 3); P(x, dark, 17, 1, 2, 2);                       // 귀
    P(x, fur, 1, 3, 3, 2); P(x, fur, 0, 2, 2, 2);                           // 꼬리
    const L = k === 1 ? [[5, 10, 2, 3], [12, 10, 2, 2]] : k === 2 ? [[5, 10, 2, 2], [12, 10, 2, 3]] : [[5, 10, 2, 3], [12, 10, 2, 3]];
    L.forEach(l => P(x, dark, ...l)); P(x, dark, 8, 10, 2, 3);
  };
}
function npcFrame(k) {
  return x => {
    P(x, '#7A4E25', 3, 0, 10, 3); P(x, '#5E3B1A', 2, 2, 12, 1);             // 모자
    P(x, '#F2C9A0', 4, 3, 8, 6); P(x, '#111', 6, 5, 1, 1); P(x, '#111', 10, 5, 1, 1); P(x, '#8B5A2B', 5, 8, 6, 1);
    P(x, '#E07B2E', 3, 9, 10, 7); P(x, '#3E5FA8', 5, 11, 6, 5);             // 주황 셔츠, 멜빵
    P(x, '#E07B2E', 1, 10 + k, 2, 5); P(x, '#E07B2E', 13, 10, 2, 5);
    P(x, '#3E5FA8', 4, 16, 3, 6); P(x, '#3E5FA8', 9, 16, 3, 6); P(x, '#5E3B1A', 4, 22, 3, 2); P(x, '#5E3B1A', 9, 22, 3, 2);
  };
}
function golemCanvas() {
  const st = g.canvas16('stone'), ir = g.canvas16('iron');
  return scaled(draw(24, 32, x => {
    const blk = (c, a, b, w, h) => { for (let yy = 0; yy < h; yy += 8) for (let xx = 0; xx < w; xx += 8) x.drawImage(c, 0, 0, 16, 16, a + xx, b + yy, Math.min(8, w - xx), Math.min(8, h - yy)); };
    blk(st, 6, 0, 12, 10); blk(ir, 2, 10, 20, 12); blk(st, 0, 12, 4, 10); blk(st, 20, 12, 4, 10); blk(st, 4, 22, 6, 10); blk(st, 14, 22, 6, 10);
    P(x, '#FFD84A', 8, 4, 3, 2); P(x, '#FFD84A', 13, 4, 3, 2); P(x, '#3a3a3a', 9, 8, 6, 1);
  }));
}
function treeCanvas() { const lv = g.canvas16('leaves'), lg = g.canvas16('log'); return draw(96, 128, x => { for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 3; xx++) x.drawImage(lv, xx * 32, yy * 32, 32, 32); x.drawImage(lv, 32, -16, 32, 32); x.drawImage(lg, 32, 64, 32, 32); x.drawImage(lg, 32, 96, 32, 32); }); }
function rockCanvas(kind) { const c = g.canvas16(kind); return draw(64, 48, x => { x.beginPath(); x.moveTo(6, 48); x.lineTo(0, 26); x.lineTo(12, 6); x.lineTo(34, 0); x.lineTo(56, 10); x.lineTo(64, 34); x.lineTo(60, 48); x.closePath(); x.save(); x.clip(); for (let yy = 0; yy < 48; yy += 32) for (let xx = 0; xx < 64; xx += 32) x.drawImage(c, xx, yy, 32, 32); x.restore(); x.lineWidth = 3; x.strokeStyle = '#2a2a2a'; x.stroke(); }); }
function furnaceCanvas() { const c = g.canvas16('cobble'); return draw(48, 48, x => { for (let yy = 0; yy < 48; yy += 24) for (let xx = 0; xx < 48; xx += 24) x.drawImage(c, xx, yy, 24, 24); P(x, '#222', 12, 22, 24, 16); P(x, '#FF8A00', 14, 28, 20, 10); P(x, '#FFE14D', 18, 32, 12, 6); x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 45, 45); }); }
function tableCanvas() { const w = g.canvas16('wood'); return draw(48, 40, x => { x.drawImage(w, 0, 0, 48, 12); P(x, '#6E4420', 4, 12, 6, 28); P(x, '#6E4420', 38, 12, 6, 28); P(x, '#9A9A9A', 8, 2, 10, 3); P(x, '#6E4420', 14, 5, 2, 6); P(x, '#E5533D', 28, 3, 8, 6); x.strokeStyle = '#111'; x.lineWidth = 2; x.strokeRect(1, 1, 46, 11); }); }
function slimeCanvas() { return scaled(draw(14, 11, x => { P(x, '#111', 1, 1, 12, 10); P(x, '#C07A3A', 2, 2, 10, 8); P(x, '#E0A060', 3, 3, 3, 2); P(x, '#111', 4, 5, 2, 2); P(x, '#111', 9, 5, 2, 2); })); }
function cloudCanvas() { return draw(128, 40, x => { x.fillStyle = 'rgba(255,255,255,.95)'; [[10, 16, 40, 16], [30, 6, 50, 24], [66, 12, 48, 20], [20, 22, 90, 14]].forEach(r => x.fillRect(...r)); }); }
function hillsCanvas() { return draw(512, 160, x => { x.fillStyle = '#86C96A'; for (let i = 0; i < 512; i += 4) { const h = 70 + Math.sin(i / 60) * 35 + Math.sin(i / 23) * 10; x.fillRect(i, 160 - h, 4, h); } x.fillStyle = '#6DB357'; for (let i = 0; i < 512; i += 4) { const h = 40 + Math.sin(i / 37 + 2) * 20; x.fillRect(i, 160 - h, 4, h); } }); }

// ── 월드 ──
function genWorld() {
  const t = new Array(W * H).fill(-1);
  for (let x = 0; x < W; x++) for (let y = GY; y < H; y++) t[y * W + x] = y === GY ? TI.grass : y === H - 1 ? TI.bedrock : y < GY + 3 ? TI.dirt : TI.stone;
  [3, 9, 15, 27].forEach(x => { t[(GY - 1) * W + x] = TI.flower; });
  return t;
}
const ROOF = ['brick', 'wood', 'cobble', 'brick', 'leaves'], WALL = ['wood', 'cobble', 'wood', 'brick', 'cobble'];
function blueprint(k) {
  const wall = WALL[k % 5], roof = ROOF[k % 5] === wall ? 'brick' : ROOF[k % 5];
  const pat = ['..RRR..', '.RRRRR.', 'WGWWWGW', 'WWWDWWW', 'WWWDWWW'];
  const cells = [];
  pat.forEach((row, dy) => [...row].forEach((c, dx) => { const m = { R: roof, W: wall, G: 'glass', D: 'door' }[c]; if (m) cells.push({ x: plotX(k) + dx, y: GY - pat.length + dy, m }); }));
  return cells;
}

class Village extends Phaser.Scene {
  constructor() { super('v'); }
  create() {
    const S = g.S;
    // 텍스처 등록
    const tsCan = draw(TS * TKEYS.length, TS, x => TKEYS.forEach((k, i) => x.drawImage(g.canvas16(k), i * TS, 0, TS, TS)));
    this.textures.addCanvas('tiles', tsCan);
    TKEYS.concat(['ore_gold', 'ore_diamond', 'ore_emerald', 'bone']).forEach(k => this.textures.addCanvas('i_' + k, scaled(g.canvas16(k))));
    this.textures.addSpriteSheet('jio', sheet(['idle', 'walk1', 'walk2', 'jump', 'swing'].map(jioFrame), 16, 24), { frameWidth: 32, frameHeight: 48 });
    this.textures.addSpriteSheet('dog', sheet([0, 1, 2].map(dogFrame), 20, 14), { frameWidth: 40, frameHeight: 28 });
    this.textures.addSpriteSheet('npc', sheet([0, 1].map(npcFrame), 16, 24), { frameWidth: 32, frameHeight: 48 });
    this.textures.addCanvas('golem', golemCanvas()); this.textures.addCanvas('tree', treeCanvas()); this.textures.addCanvas('rock', rockCanvas('cobble')); this.textures.addCanvas('ore', rockCanvas('ore_diamond'));
    this.textures.addCanvas('furnace', furnaceCanvas()); this.textures.addCanvas('table', tableCanvas()); this.textures.addCanvas('slime', slimeCanvas()); this.textures.addCanvas('cloud', cloudCanvas()); this.textures.addCanvas('hills', hillsCanvas());
    this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('jio', { frames: [1, 0, 2, 0] }), frameRate: 9, repeat: -1 });
    this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('dog', { frames: [1, 2] }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'npc', frames: this.anims.generateFrameNumbers('npc', { frames: [0, 1] }), frameRate: 2, repeat: -1 });

    // 하늘 · 언덕 · 구름
    this.sky = this.add.graphics().setScrollFactor(0).setDepth(-10);
    this.hills = this.add.tileSprite(0, GY * TS + 8, W * TS, 160, 'hills').setOrigin(0, 1).setScrollFactor(.4, 1).setDepth(-9);
    this.clouds = [0, 1, 2, 3, 4].map(i => this.add.image(i * 400, 60 + (i % 3) * 40, 'cloud').setScrollFactor(.15).setDepth(-8).setAlpha(.9));

    // 땅
    if (!S.world || S.world.length !== W * H) { S.world = genWorld(); g.save(); }
    this.map = this.make.tilemap({ width: W, height: H, tileWidth: TS, tileHeight: TS });
    const ts = this.map.addTilesetImage('tiles', 'tiles', TS, TS, 0, 0);
    this.layer = this.map.createBlankLayer('main', ts);
    this.layer.putTilesAt(Array.from({ length: H }, (_, y) => S.world.slice(y * W, y * W + W)), 0, 0);
    this.layer.setCollisionByExclusion([-1, ...PASS]);

    // 캐릭터
    const sx = (S.px && S.px.x) || 6 * TS;
    this.player = this.physics.add.sprite(sx, (GY - 2) * TS, 'jio', 0).setDepth(5);
    this.player.body.setSize(18, 44).setOffset(7, 4); this.player.setCollideWorldBounds(true);
    this.dog = this.physics.add.sprite(sx - 50, (GY - 1) * TS, 'dog', 0).setDepth(4).setInteractive({ useHandCursor: true });
    this.dog.body.setSize(30, 24).setOffset(5, 4);
    this.physics.add.collider(this.player, this.layer); this.physics.add.collider(this.dog, this.layer);
    this.dog.on('pointerdown', () => { if (!g.paused) g.renameDog(); });
    this.dogName = this.add.text(0, 0, '', { fontFamily: 'Jua', fontSize: '11px', color: '#fff', stroke: '#000', strokeThickness: 3 }).setOrigin(.5, 1).setDepth(6);

    this.physics.world.setBounds(0, 0, W * TS, H * TS);
    this.cameras.main.startFollow(this.player, true, .12, .12);
    this.parts = this.add.particles(0, 0, 'i_cobble', { speed: { min: 80, max: 220 }, angle: { min: 200, max: 340 }, gravityY: 600, lifespan: 900, scale: { start: .35, end: .1 }, emitting: false }).setDepth(8);

    this.objs = []; this.ghosts = []; this.signs = [];
    this.buildStage();
    this.restoreSigns();
    this.layout();
    this.scale.on('resize', () => this.layout());

    // 입력
    this.keys = this.input.keyboard.createCursorKeys();
    this.input.on('pointerdown', (p, over) => { if (g.paused || over.length) return; this.tapWorld(p); });
    this.ctl = { L: false, R: false };
    const hold = (id, k) => { const b = document.getElementById(id); const on = e => { e.preventDefault(); this.ctl[k] = true; this.target = null; }; const off = () => { this.ctl[k] = false; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); };
    hold('kL', 'L'); hold('kR', 'R');
    document.getElementById('kJ').onpointerdown = e => { e.preventDefault(); this.jump(); };
    this.mode = 'mine';
    document.getElementById('kM').onclick = () => { this.mode = this.mode === 'mine' ? 'place' : 'mine'; this.paintHot(); };
    g.onChange = () => { this.hud(); this.paintHot(); };
    g.reload = () => this.scene.restart();
    this.hud(); this.paintHot();
    this.time.addEvent({ delay: 9000, loop: true, callback: () => this.dogTalk() });
    this.time.addEvent({ delay: 2000, loop: true, callback: () => { g.S.px = { x: this.player.x }; g.save(); } });
    document.getElementById('loading').style.display = 'none';
    window.__v = this;
    this.say(this.npc, this.questLine(), 5000);
  }

  // ── 스테이지 ──
  stageInfo() {
    const S = g.S, vs = E.VERBS;
    const k = vs.findIndex(v => !(S.stg[v.base] && S.stg[v.base].done));
    if (k < 0) return { k: vs.length, done: true };
    const v = vs[k], st = S.stg[v.base] || null;
    let lock = null;
    if (v.bi > S.cur) lock = `책에서 ${v.book}을 배우면 ${v.bld}을 지을 수 있어!`;
    else if (!st || !st.started) {
      if (new Date().getDay() === 0) lock = '일요일은 쉬는 날! 내 땅에서 자유롭게 놀아도 돼.';
      else if (g.day().newStages.length >= S.newPerDay) lock = `오늘은 여기까지! 새 건물은 내일 또 지을 수 있어.`;
    }
    return { k, v, st, lock };
  }
  ensureStage(info) {
    const S = g.S; let st = S.stg[info.v.base];
    if (!st || !st.started) { st = S.stg[info.v.base] = { started: true, i: 0, seq: g.stageSeq(info.v), boss: false, stars: 0 }; g.day().newStages.push(info.v.base); g.save(); }
    return st;
  }
  buildStage() {
    this.objs.forEach(o => o.destroy()); this.objs = [];
    this.ghosts.forEach(o => o.destroy()); this.ghosts = [];
    if (this.npc) this.npc.destroy(); if (this.golem) { this.golem.destroy(); this.golem = null; }
    (this.slimes || []).forEach(s => s.destroy()); this.slimes = [];
    const info = this.info = this.stageInfo();
    const k = Math.min(info.k, E.VERBS.length - 1), px = plotX(k) * TS;
    // 이전 건물들 사이 나무 장식
    (this.decor || []).forEach(o => o.destroy());
    this.decor = Array.from({ length: k }, (_, j) => this.add.image((plotX(j) - 6) * TS, GY * TS, 'tree').setOrigin(.5, 1).setDepth(1));
    if (info.done) return;
    // 재료 오브젝트 (현재 스테이지 건물 자리 왼쪽)
    const put = (kind, tx, key, oy = 0) => { const o = this.add.image(tx * TS, GY * TS + oy, key).setOrigin(.5, 1).setDepth(2).setInteractive({ useHandCursor: true }); o.kind = kind; o.on('pointerdown', () => this.walkTo(o.x, () => this.interact(o))); this.objs.push(o); return o; };
    put('tree', plotX(k) - 13, 'tree'); put('rock', plotX(k) - 9.5, 'rock'); put('furnace', plotX(k) - 6.5, 'furnace'); put('table', plotX(k) - 4, 'table'); put('ore', plotX(k) - 1.6, 'ore');
    // 목수 주민
    this.npc = this.add.sprite(px + 8.5 * TS, GY * TS, 'npc').setOrigin(.5, 1).setDepth(3).play('npc').setInteractive({ useHandCursor: true });
    this.npc.on('pointerdown', () => this.walkTo(this.npc.x - 40, () => this.say(this.npc, this.questLine(), 4500)));
    // 설계도
    this.bp = blueprint(k);
    this.bp.forEach(c => { if (this.layer.getTileAt(c.x, c.y, true).index !== TI[c.m]) { const gh = this.add.image(c.x * TS + 16, c.y * TS + 16, 'i_' + c.m).setAlpha(.33).setDepth(1).setInteractive({ useHandCursor: true }); gh.cell = c; gh.on('pointerdown', () => this.placeGhost(gh)); this.ghosts.push(gh); } });
    // 골렘 (보스 차례)
    if (info.st && info.st.started && !info.st.boss && info.st.seq[info.st.i] && info.st.seq[info.st.i].k === 'boss') this.spawnGolem();
    // 녹슨 슬라임 (복습)
    g.rustIds().slice(0, 3).forEach((id, n) => { const s = this.physics.add.sprite((plotX(k) - 16 - n * 2) * TS, (GY - 2) * TS, 'slime').setDepth(4).setInteractive({ useHandCursor: true }); s.rid = id; this.physics.add.collider(s, this.layer); s.on('pointerdown', () => this.walkTo(s.x, () => this.fightSlime(s))); this.slimes.push(s); });
    this.cameras.main.setBounds(0, -200, (plotX(k) + 14) * TS, H * TS + 200);
    this.physics.world.setBounds(0, 0, (plotX(k) + 14) * TS, H * TS);
  }
  restoreSigns() { this.signs.forEach(s => s.destroy()); this.signs = (g.S.signs || []).map(s => this.add.text(s.x * TS, (GY - 6.3) * TS, s.name, { fontFamily: 'Jua', fontSize: '13px', color: '#2B2118', backgroundColor: '#FFF8E7', padding: { x: 5, y: 2 } }).setOrigin(.5, 1).setDepth(3)); }
  questLine() {
    const i = this.info;
    if (i.done) return '모든 건물을 다 지었어! 대단해!';
    if (i.lock) return i.lock;
    const st = i.st;
    if (!st || !st.started) return `안녕 지오! ${g.josa(i.v.bld, '을', '를')} 지어 줄래? 나무, 바위, 화로를 눌러서 재료를 모아 줘!`;
    if (st.seq[st.i] && st.seq[st.i].k === 'boss') return '앗! 돌 골렘이 나타났어! 골렘을 눌러서 물리쳐 줘!';
    if (st.boss) return this.need().every(n => n.have >= n.need) ? '재료 충분해! 반투명 설계도 칸을 눌러서 지어 줘!' : '재료가 조금 모자라! 나무·바위·화로를 더 눌러 줘!';
    return `${i.v.bld} 재료를 모으는 중! (미션 ${st.i}/${st.seq.length - 1})`;
  }
  need() {
    if (!this.bp) return [];
    const req = {}; this.bp.forEach(c => { if (this.layer.getTileAt(c.x, c.y, true).index !== TI[c.m]) req[c.m] = (req[c.m] || 0) + 1; });
    return Object.entries(req).map(([m, n]) => ({ m, need: n, have: g.S.inv[m] || 0 }));
  }

  // ── 상호작용: 무엇을 누르든 미션은 정해진 순서대로 ──
  interact(o) {
    if (g.paused) return;
    const info = this.info = this.stageInfo();
    if (info.done) return this.say(this.player, '다 지었어!');
    if (info.lock) return this.say(this.npc, info.lock, 4000);
    const st = this.ensureStage(info); this.info.st = st;
    const m = st.seq[st.i];
    if (m && m.k === 'boss') { this.spawnGolem(); return this.say(this.npc, '골렘부터 물리쳐야 해! 골렘을 눌러!', 3000); }
    const mm = m || { k: 'review', id: g.shuf(Array.from({ length: 17 }, (_, t) => `${info.v.base}|a|s|${t + 1}`))[0] };
    this.player.setFrame(4);
    g.openMission(mm, OBJ[o.kind].name, (ok, pct) => {
      this.player.setFrame(0);
      if (ok) { if (m) st.i++; g.save(); this.reward(o, pct); if (st.seq[st.i] && st.seq[st.i].k === 'boss') this.time.delayedCall(1400, () => { this.spawnGolem(); this.say(this.npc, '앗! 돌 골렘이 나타났어! 골렘을 눌러!', 4000); }); }
      else if (m && m.k !== 'boss') { st.seq.splice(st.i, 1); st.seq.splice(st.seq.length - 1, 0, m); g.save(); this.say(this.player, '이건 나중에 다시 할게!', 1800); }
      this.hud();
    });
  }
  reward(o, pct) {
    let item = OBJ[o.kind].give, n = 2;
    const need = Object.fromEntries(this.need().map(x => [x.m, x.need - x.have]));
    if (o.kind === 'furnace') item = (need.glass || 0) > (need.brick || 0) ? 'glass' : 'brick';
    if (o.kind === 'table') { item = (need.door || 0) > 0 ? 'door' : 'torch'; n = 1; }
    if (o.kind === 'rock' && (need.cobble || 0) <= 0 && (need.leaves || 0) > 0) item = 'leaves';
    if (o.kind === 'tree' && (need.wood || 0) <= 0 && (need.leaves || 0) > 0) item = 'leaves';
    if (o.kind === 'ore') item = g.shuf(['gold', 'diamond', 'emerald', 'copper', 'iron'])[0];
    if (pct >= 98) n++;
    g.give(item, n); g.save();
    // 연출: 흔들림 · 파편 · 아이템 날아오기
    this.tweens.add({ targets: o, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) });
    this.parts.setTexture('i_' + item); this.parts.explode(14, o.x, o.y - o.displayHeight / 2);
    for (let j = 0; j < n; j++) { const s = this.add.image(o.x, o.y - o.displayHeight / 2, 'i_' + item).setScale(.7).setDepth(9); this.tweens.add({ targets: s, x: this.player.x, y: this.player.y - 30, delay: j * 120, duration: 500, ease: 'Quad.easeIn', onComplete: () => s.destroy() }); }
    this.time.delayedCall(600, () => { this.say(this.player, `${g.ITEMS[item]} +${n}!`, 1500); this.paintHot(); this.hud(); });
  }
  spawnGolem() {
    if (this.golem) return;
    const k = this.info.k; this.golem = this.add.image((plotX(k) + 3.5) * TS, GY * TS, 'golem').setOrigin(.5, 1).setDepth(6).setInteractive({ useHandCursor: true });
    this.golem.setScale(.2); this.tweens.add({ targets: this.golem, scale: 1, duration: 600, ease: 'Back.easeOut' });
    this.cameras.main.shake(300, .006);
    this.golem.on('pointerdown', () => this.walkTo(this.golem.x - 80, () => this.fightGolem()));
  }
  fightGolem() {
    const info = this.info, st = info.st || g.S.stg[info.v.base];
    g.openBoss(info.v, () => { if (!this.golem) return; this.golem.setTint(0xff8888); this.time.delayedCall(150, () => this.golem && this.golem.clearTint()); this.tweens.add({ targets: this.golem, x: this.golem.x + 6, duration: 50, yoyo: true, repeat: 2 }); },
      (stars, sec) => {
        st.boss = true; st.stars = Math.max(st.stars || 0, stars); st.i = st.seq.length; g.give('emerald', stars); g.save();
        this.parts.setTexture('i_cobble'); this.parts.explode(40, this.golem.x, this.golem.y - 60); this.golem.destroy(); this.golem = null;
        this.cameras.main.flash(300, 255, 255, 200);
        g.toast(`👑 골렘 격파! ${'⭐'.repeat(stars)} (${Math.round(sec)}초)`);
        this.say(this.npc, '고마워! 이제 반투명 설계도 칸을 눌러서 지어 줘!', 5000); this.hud(); this.checkDone();
      });
  }
  fightSlime(s) {
    g.openMission({ k: 'rust', id: s.rid }, '녹슨 문장 복습', ok => { if (!ok || !s.active) return; this.parts.setTexture('i_emerald'); this.parts.explode(16, s.x, s.y); g.give('iron'); g.save(); s.destroy(); this.paintHot(); });
  }
  placeGhost(gh) {
    if (g.paused) return;
    const c = gh.cell;
    if (!(g.S.inv[c.m] > 0)) return this.say(this.player, `${g.ITEMS[c.m]}이 부족해! ${c.m === 'glass' || c.m === 'brick' ? '화로' : c.m === 'door' ? '제작대' : c.m === 'wood' ? '나무' : '바위'}를 눌러 봐`, 2200);
    g.S.inv[c.m]--; this.setTile(c.x, c.y, TI[c.m]); gh.destroy(); this.ghosts = this.ghosts.filter(x => x !== gh);
    this.parts.setTexture('i_' + c.m); this.parts.explode(6, c.x * TS + 16, c.y * TS + 16);
    this.paintHot(); this.hud(); this.checkDone();
  }
  checkDone() {
    const info = this.info; if (!info.v) return;
    const st = g.S.stg[info.v.base]; if (!st || !st.boss || st.done) return;
    if (this.bp.some(c => this.layer.getTileAt(c.x, c.y, true).index !== TI[c.m])) return;
    st.done = true; g.S.signs.push({ x: plotX(info.k) + 3.5, name: info.v.bld }); g.save();
    this.restoreSigns();
    for (let j = 0; j < 5; j++) this.time.delayedCall(j * 250, () => { this.parts.setTexture('i_' + g.shuf(['gold', 'diamond', 'emerald', 'brick'])[0]); this.parts.explode(20, (plotX(info.k) + 3.5) * TS + (Math.random() - .5) * 200, (GY - 7) * TS); });
    this.say(this.npc, `와! ${info.v.bld} 완성! 고마워 지오!`, 4000);
    g.toast(`🏠 ${info.v.bld} 완성! ${'⭐'.repeat(st.stars || 1)}`);
    this.time.delayedCall(3500, () => { this.buildStage(); this.hud(); this.say(this.npc, this.questLine(), 5000); });
  }

  // ── 땅 블록 캐기 / 놓기 ──
  setTile(x, y, idx) { if (idx < 0) this.layer.removeTileAt(x, y); else this.layer.putTileAt(idx, x, y); g.S.world[y * W + x] = idx; g.save(); }
  tapWorld(p) {
    const wp = this.cameras.main.getWorldPoint(p.x, p.y), tx = Math.floor(wp.x / TS), ty = Math.floor(wp.y / TS);
    if (tx < 0 || ty < 0 || tx >= W || ty >= H) return;
    const t = this.layer.getTileAt(tx, ty), d = Phaser.Math.Distance.Between(this.player.x, this.player.y - 24, tx * TS + 16, ty * TS + 16);
    if (d > TS * 5) return this.walkTo(tx * TS + 16);
    if (this.mode === 'mine') {
      if (!t || t.index === TI.bedrock) return;
      const k = TKEYS[t.index], item = k === 'grass' ? 'dirt' : k === 'stone' ? 'cobble' : k;
      this.player.setFrame(4); this.time.delayedCall(200, () => this.player.setFrame(0));
      this.setTile(tx, ty, -1); g.give(item); g.save(); this.parts.setTexture('i_' + k); this.parts.explode(8, tx * TS + 16, ty * TS + 16);
      const gh = this.bp && this.bp.find(c => c.x === tx && c.y === ty); if (gh) this.buildStage();
      this.paintHot(); this.hud();
    } else {
      if (t || !this.sel || !(g.S.inv[this.sel] > 0)) return;
      const pb = this.player.getBounds(); if (Phaser.Geom.Intersects.RectangleToRectangle(pb, new Phaser.Geom.Rectangle(tx * TS, ty * TS, TS, TS))) return;
      const idx = TI[this.sel]; if (idx === undefined) return;
      g.S.inv[this.sel]--; this.setTile(tx, ty, idx);
      const gh = this.ghosts.find(o => o.cell.x === tx && o.cell.y === ty); if (gh) { if (gh.cell.m === this.sel) { gh.destroy(); this.ghosts = this.ghosts.filter(x => x !== gh); this.checkDone(); } }
      this.paintHot(); this.hud();
    }
  }
  paintHot() {
    const hot = document.getElementById('hot'), S = g.S;
    const ks = Object.keys(g.ITEMS).filter(k => k !== 'bone' && TI[k] !== undefined && S.inv[k] > 0);
    if (!ks.includes(this.sel)) this.sel = ks[0];
    document.getElementById('kM').textContent = this.mode === 'mine' ? '⛏' : '🧱';
    document.getElementById('kM').classList.toggle('on', this.mode === 'place');
    hot.innerHTML = ks.length ? ks.map(k => `<button class="${this.mode === 'place' && k === this.sel ? 'sel' : ''}" data-k="${k}" style="background-image:url(${g.img(k)})" aria-label="${g.ITEMS[k]}"><b>${S.inv[k]}</b></button>`).join('') : '<span style="color:#fff;font:400 14px Jua;padding:6px">가방이 비었어요</span>';
    hot.querySelectorAll('button').forEach(b => b.onclick = () => { this.sel = b.dataset.k; this.mode = 'place'; this.paintHot(); });
  }
  hud() {
    const S = g.S, d = g.day(), info = this.info || {};
    const needs = this.need();
    document.getElementById('hud').innerHTML = `
      <div id="quest"><b>${info.v ? `🏗 ${info.k + 1}. ${g.esc(info.v.bld)}` : '🏝 지오 마을'}</b> · ${g.esc(this.questLine())}
        ${needs.length && !info.lock ? `<div class="need">${needs.map(n => `<span class="${n.have >= n.need ? 'ok' : ''}"><img src="${g.img(n.m)}">${g.ITEMS[n.m]} ${Math.min(n.have, n.need)}/${n.need}</span>`).join('')}</div>` : ''}</div>
      <span class="chip">⛏ <span class="pickbar"><i style="width:${Math.min(100, d.said / S.goal * 100)}%"></i></span>${d.said}/${S.goal}</span>
      <span class="chip">🔥 ${S.streak}</span>
      <div class="menu"><button class="bk" data-m="bag">🎒</button><button class="bk b" data-m="radio">📻</button><button class="bk" data-m="parent">👪</button></div>`;
    document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => ({ bag: g.bag, radio: g.radioMenu, parent: g.parentGate })[b.dataset.m]());
  }

  // ── 움직임 ──
  walkTo(x, cb) { if (g.paused) return; this.target = { x, cb }; }
  jump() { if (g.paused) return; if (this.player.body.blocked.down) { this.player.setVelocityY(-560); } }
  say(who, text, ms = 2500) {
    if (!who) return;
    if (who.bubble) who.bubble.destroy();
    const b = this.add.text(who.x, who.y - who.displayHeight - 8, text, { fontFamily: 'Jua', fontSize: '12px', color: '#2B2118', backgroundColor: '#FFFFFF', padding: { x: 6, y: 4 }, wordWrap: { width: 190 }, align: 'center' }).setOrigin(.5, 1).setDepth(20);
    b.who = who; who.bubble = b;
    this.time.delayedCall(ms, () => { if (who.bubble === b) { b.destroy(); who.bubble = null; } });
  }
  dogTalk() { if (g.paused || Math.random() < .4) return; const S = g.S, r = g.rustIds().length; this.say(this.dog, r ? `멍! 녹슨 슬라임이 ${Math.min(r, 3)}마리 있어!` : g.shuf(['멍멍! 같이 가자!', `${S.dogName}는 지오가 최고야!`, '킁킁, 영어 냄새!', '멍! 블록 더 캐자!'])[0], 2200); }
  layout() {
    const w = this.scale.width, h = this.scale.height, cam = this.cameras.main;
    cam.setZoom(Phaser.Math.Clamp(h / (11 * TS), .7, 2));
    this.sky.clear(); this.sky.fillGradientStyle(0x6EC1F2, 0x6EC1F2, 0xC9EBFB, 0xC9EBFB, 1); this.sky.fillRect(0, 0, w / cam.zoom + 400, h / cam.zoom + 400);
  }
  update(t, dt) {
    const p = this.player, S = g.S; if (!p) return;
    const speed = 190; let vx = 0;
    if (!g.paused) {
      if (this.ctl.L || this.keys.left.isDown) vx = -speed;
      else if (this.ctl.R || this.keys.right.isDown) vx = speed;
      else if (this.target) {
        const dx = this.target.x - p.x;
        if (Math.abs(dx) < 30) { const cb = this.target.cb; this.target = null; cb && cb(); }
        else { vx = Math.sign(dx) * speed; if ((p.body.blocked.left || p.body.blocked.right) && p.body.blocked.down) p.setVelocityY(-560); }
      }
      if ((this.keys.up.isDown || this.keys.space.isDown) && p.body.blocked.down) p.setVelocityY(-560);
    }
    p.setVelocityX(vx);
    if (vx) p.setFlipX(vx < 0);
    if (!p.body.blocked.down) { p.anims.stop(); if (p.frame.name !== 4) p.setFrame(3); }
    else if (vx) p.anims.play('walk', true);
    else if (p.anims.isPlaying) { p.anims.stop(); p.setFrame(0); }
    // 룽지 따라오기
    const d = this.dog, side = p.flipX ? 1 : -1, tx = p.x + side * 52, ddx = tx - d.x, ddy = p.y - d.y;
    if (Math.abs(ddx) > 12) {
      d.setVelocityX(Phaser.Math.Clamp(ddx * 4, -260, 260)); d.setFlipX(ddx < 0); d.anims.play('run', true);
      if ((d.body.blocked.left || d.body.blocked.right) && d.body.blocked.down) d.setVelocityY(-560);
    } else { d.setVelocityX(0); d.anims.stop(); d.setFrame(0); }
    // 지오가 위에 있으면 룽지도 점프
    if (ddy < -40 && d.body.blocked.down && Math.abs(d.x - p.x) < 140) d.setVelocityY(-600);
    // 구덩이에 빠지거나 멀리 떨어지면 1.5초 뒤 지오 옆으로 순간이동
    const far = Math.abs(d.x - p.x) > 300 || ddy < -40 || ddy > TS * 3;
    this.dogStuck = far ? (this.dogStuck || 0) + dt : 0;
    if (this.dogStuck > 1500 && p.body.blocked.down) {
      this.dogStuck = 0; this.parts.setTexture('i_flower'); this.parts.explode(10, d.x, d.y);
      d.setPosition(p.x + side * 40, p.y - 10); d.setVelocity(0, 0); this.parts.explode(10, d.x, d.y);
      this.say(this.dog, '멍! 나 여기 있어!', 1500);
    }
    this.dogName.setText(S.dogName).setPosition(d.x, d.y - 14);
    const vw = this.cameras.main.worldView; [this.dog, this.player, this.npc].forEach(o => { if (o && o.bubble) { const b = o.bubble, hw = b.width / 2 + 4; b.setPosition(Phaser.Math.Clamp(o.x, vw.x + hw, vw.right - hw), Math.max(vw.y + b.height + 70, o.y - o.displayHeight - 8 - (o === this.dog ? 10 : 0))); } });
    (this.slimes || []).forEach((s, n) => { if (s.active && s.body.blocked.down && Math.random() < .01) s.setVelocity((Math.random() - .5) * 160, -300); });
    this.clouds.forEach(c => { c.x += dt * .006; if (c.x - this.cameras.main.scrollX * .15 > this.scale.width / this.cameras.main.zoom + 200) c.x -= 2200; });
  }
}

document.fonts.load('20px Jua').catch(() => {}).finally(() => {
  new Phaser.Game({ type: Phaser.AUTO, parent: 'game', backgroundColor: '#7EC8F2', pixelArt: true, scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight }, physics: { default: 'arcade', arcade: { gravity: { y: 1400 } } }, scene: Village, input: { activePointers: 3 } });
});
})();
