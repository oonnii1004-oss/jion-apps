"""지오월드 회귀 테스트 (진짜 지오 기록·리모컨 서버와는 연결하지 않아요)
실행: python3 world3d/tests/regress.py [사진 폴더]
 - 지역마다 '지오 화면'과 '체험판'을 열어 오류 없이 켜지는지 확인
 - checks_*: 단계마다 새로 만든 기능 확인을 추가
"""
import sys, os, json, threading, functools, http.server, datetime
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
PORT = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{PORT}/world3d/'
fails, n = [], 0
def ok(name, cond, info=''):
    global n; n += 1
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'  → {info}'), flush=True)
    if not cond: fails.append(name)
def unit_index(u):
    return PAGE_CI[u]
PAGE_CI = {}
def state(cur='B-1', region=None, **kw):
    """훈련·체크인을 끝낸 지오 상태"""
    k = datetime.date.today().isoformat()
    s = {'cur': PAGE_CI.get(cur, 0), 'rules': {'checkinOn': 0, 'gameWk': 0, 'gameWe': 0, 'gameVac': 0, 'gameVacWe': 0, 'testOn': 0},
         'passMig': 1, 'mig1': 1, 'mig2': 1, 'region': region, 'ani3d': [], 'days': {k: {'said': 0, 'heard': 0, 'done': False, 'newStages': [], 'train': {'done': True}, 'ck': {'done': True}}}}
    r = kw.pop('rules', {}); s['rules'].update(r); s.update(kw); return s
class Game:
    def __init__(self, br, test=False, st=None):
        self.ctx = br.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True)
        self.errs = []; self.missing = []
        self.ctx.route('**/*', lambda r: r.continue_() if f'127.0.0.1:{PORT}' in r.request.url else r.abort())
        self.p = self.ctx.new_page(); self.test = test
        self.p.on('pageerror', lambda e: self.errs.append(str(e)))
        self.p.on('console', lambda m: self.errs.append(m.text) if m.type in ('error', 'warning') and not any(w in m.text for w in ('ERR_FAILED', 'WebGL', 'GL Driver', 'GPU stall', 'AudioContext', '404')) else None)
        self.p.on('response', lambda r: self.missing.append(r.url) if r.status == 404 else None)
        self.p.on('dialog', lambda d: d.accept())
        if st is not None:
            self.p.goto(URL + 'plans/winter.md'); self.set(st)
        self.open()
    def set(self, st): self.p.evaluate('([k,s])=>localStorage.setItem(k,JSON.stringify(s))', ['geoworld_test' if self.test else 'geoworld_v3', st])
    def open(self):
        self.p.goto(URL + ('?test=1' if self.test else '')); self.ready()
    def ready(self):
        self.p.wait_for_function("window.__w && document.getElementById('loading').style.display==='none'", timeout=90000); self.p.wait_for_timeout(2500)
    def js(self, code, arg=None): return self.p.evaluate(code, arg)
    def reload(self): self.p.reload(); self.ready()
    def shot(self, name):
        if SHOT: os.makedirs(SHOT, exist_ok=True); self.p.screenshot(path=f'{SHOT}/{name}.png')
    def close(self): self.ctx.close()

def checks_load(br):
    print('■ 모든 지역 켜 보기')
    for test in (False, True):
        for reg in (None, 'magic', 'sea', 'forest'):
            g = Game(br, test, state('B-14', reg, rules={'playTown': 1})); nm = f"{'체험판' if test else '지오 화면'} · {reg or 'meadow'}"
            ok(nm + ' 지역 맞음', g.js('__w.REGION') == (reg or 'meadow'), g.js('__w.REGION'))
            ok(nm + ' 오류 없음', not g.errs, g.errs[:3]); g.shot(f"{'t' if test else 'j'}_{reg or 'meadow'}"); g.close()

def checks_gift(br):
    print('■ 큰 선물 안내 = 실제로 열리는 지역')
    want = {'B-2': '마법 마을', 'B-4': '바다 섬', 'B-6': '깊은 숲', 'B-8': '겨울왕국', 'B-10': '새로운 모험'}
    for u, w in want.items():
        g = Game(br, False, state(u))
        g.js("u=>{const S=__w.S,E=G.E;E.VERBS.filter(v=>v.book===u).forEach(v=>S.stg[v.base]={done:1});__w.bigGiftCheck(E.VERBS.find(v=>v.book===u))}", u)
        g.p.wait_for_selector('#gop', timeout=15000); g.p.click('#gop'); t = g.p.inner_text('#box')
        ok(f'{u} → {w}', w in t, t[:80]); g.shot('gift_' + u)
        if u in ('B-2', 'B-4', 'B-6', 'B-8'):   # 다음 단계로 넘어가면 정말 그 지역이 열리는지
            g.js("u=>{__w.S.cur=G.E.CI[u]+1}", u); g.js('()=>{G.closeModal();__w.worldMap()}'); m = g.p.inner_text('#box')
            ok(f'{u} 지나면 지도에 {w}', w in m, m[:200])
        ok(f'{u} 오류 없음', not g.errs, g.errs[:3]); g.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        c = br.new_context(); p = c.new_page(); p.route('**/*', lambda r: r.continue_() if f'127.0.0.1:{PORT}' in r.request.url else r.abort())
        p.goto(URL + '?test=1', wait_until='domcontentloaded'); PAGE_CI.update(p.evaluate('ENG.CI')); c.close()
        only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
        for k, f in list(globals().items()):
            if k.startswith('checks_') and (not only or k[7:] in only): f(br)
        br.close()
    print(f'\n{n - len(fails)}/{n} 통과' + (f' · 실패: {fails}' if fails else ' 🎉')); sys.exit(1 if fails else 0)
