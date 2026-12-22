// 앨범 표지: 기기에 저장해 두고 보여 준다
import { get } from './store.js';
import { DOG } from './theme.js';
import { h, on } from './util.js';
const urls = new Map();
export async function coverBlob(s) { if (!s || !s.cover) return null; const c = await get('covers', s.id); return c ? new Blob([c.data], { type: 'image/jpeg' }) : null; }
async function url(s) {
  const k = s.id + ':' + s.cover; if (urls.has(k)) return urls.get(k);
  const b = await coverBlob(s); if (!b) return null; const u = URL.createObjectURL(b); urls.set(k, u); return u;
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } }), { rootMargin: '300px' }) : null;
async function fill(el) { const u = await url(el._song); if (u && el._song) { el.replaceChildren(h('img', { src: u, alt: '', draggable: 'false' })); el.classList.remove('dog'); } }
export function coverEl(s, cls = '') {
  const el = h('div', { class: 'cover dog ' + cls, html: DOG }); el._song = s;
  if (s && s.cover) { el.dataset.sid = s.id; if (io && cls.includes('thumb')) io.observe(el); else fill(el); } return el;
}
on('cover', id => { for (const k of [...urls.keys()]) if (k.startsWith(id + ':')) urls.delete(k); document.querySelectorAll(`.cover[data-sid="${id}"]`).forEach(fill); });
