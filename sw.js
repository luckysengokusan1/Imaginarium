// para que la página abra sin internet con lo último que cargó. Con internet, siempre manda lo de la red
const K = 'buscador-2', RAIZ = new URL('./', self.location).href, LET = /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== K) await caches.delete(k); await self.clients.claim() })()));
const clave = u => { const x = new URL(u); x.search = ''; x.hash = ''; return x.href.endsWith('/index.html') ? x.href.slice(0, -10) : x.href };
const mete = async (c, k, r, v) => { if (!r.ok) return r; const h = new Headers(r.headers); h.set('x-v', v || ''); h.delete('content-encoding'); h.delete('content-length'); const b = await r.clone().arrayBuffer(); await c.put(k, new Response(b, { status: 200, headers: h })).catch(() => {}); return r };
const plazo = (p, ms) => new Promise((si, no) => { const t = setTimeout(() => no(Error('tarda')), ms); p.then(x => { clearTimeout(t); si(x) }, e => { clearTimeout(t); no(e) }) });
async function da(req) {
  const c = await caches.open(K);
  if (LET.test(req.url)) { const y = await c.match(req.url); if (y) return y; const r = await fetch(req); if (r.ok) await c.put(req.url, r.clone()).catch(() => {}); return r }
  const k = clave(req.url), v = new URL(req.url).searchParams.get('v'), ya = await c.match(k);
  if (v && ya && ya.headers.get('x-v') === v) return ya;   // los datos llevan su versión: si es la misma, no hace falta bajarlos
  const red = fetch(req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache' }) : req).then(r => mete(c, k, r, v));
  if (!ya) return red;
  red.catch(() => {}); try { const r = await plazo(red, 4000); return r.ok || r.status < 500 ? r : ya } catch { return ya } }
self.addEventListener('fetch', e => { const u = e.request.url; if (e.request.method !== 'GET' || !(u.startsWith(RAIZ) || LET.test(u)) || /admin-llave/.test(u) || e.request.headers.has('range')) return; e.respondWith(da(e.request)) });
// con la app instalada se guarda también lo de todos los héroes, para verlos sin internet
self.addEventListener('message', e => { if (!e.data || !Array.isArray(e.data.guarda)) return; e.waitUntil((async () => { const c = await caches.open(K); let n = 0; for (const u of e.data.guarda) { const x = new URL(u, RAIZ), k = clave(x.href), v = x.searchParams.get('v'), ya = await c.match(k); if (!x.href.startsWith(RAIZ)) continue; if (!(ya && ya.headers.get('x-v') === (v || ''))) try { await mete(c, k, await fetch(x.href), v) } catch { break } n++ } if (e.source) e.source.postMessage({ guardado: n, de: e.data.guarda.length }) })()) });
