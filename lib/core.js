// Shared backend for بابا عبده: storage, auth, catalog validation, order pricing.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import DEFAULT_CATALOG from './default-catalog.js';

/* ================= storage =================
   Two backends with one interface:
   - Vercel Blob (private store) in production
   - local files when LOCAL_STORE_DIR is set (development/tests)
   Documents are JSON with an etag for optimistic concurrency. */

export class Conflict extends Error { constructor() { super('conflict'); this.status = 409; } }

const LOCAL = process.env.LOCAL_STORE_DIR;
let blobMod = null;
async function blob() { if (!blobMod) blobMod = await import('@vercel/blob'); return blobMod; }

async function localPath(p) { const f = path.join(LOCAL, p); await fs.mkdir(path.dirname(f), { recursive: true }); return f; }

export async function getDoc(key) {
  if (LOCAL) {
    try {
      const f = await localPath(key + '.json');
      const raw = await fs.readFile(f, 'utf8');
      const st = await fs.stat(f);
      return { data: JSON.parse(raw), etag: String(st.mtimeMs) };
    } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }
  const { get } = await blob();
  const r = await get(key + '.json', { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  const text = await new Response(r.stream).text();
  return { data: JSON.parse(text), etag: r.blob.etag };
}

// etag === null means "create only"; returns the new etag
export async function putDoc(key, data, etag) {
  const body = JSON.stringify(data);
  if (LOCAL) {
    const f = await localPath(key + '.json');
    let cur = null;
    try { cur = String((await fs.stat(f)).mtimeMs); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if ((etag === null && cur !== null) || (etag !== null && cur !== etag)) throw new Conflict();
    await fs.writeFile(f, body);
    await new Promise(r => setTimeout(r, 2));
    return String((await fs.stat(f)).mtimeMs);
  }
  const { put } = await blob();
  try {
    const opts = { access: 'private', addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 };
    if (etag) opts.ifMatch = etag; else opts.allowOverwrite = false;
    const r = await put(key + '.json', body, opts);
    return r.etag || null;
  } catch (e) {
    const msg = String(e && (e.name + ' ' + e.message));
    if (/Precondition|already exists|412|409/i.test(msg)) throw new Conflict();
    throw e;
  }
}

// read-modify-write with retries on concurrent writes
export async function mutateDoc(key, fn, fallback) {
  for (let i = 0; i < 5; i++) {
    const cur = await getDoc(key);
    const data = cur ? cur.data : structuredClone(fallback);
    const out = await fn(data);
    try { await putDoc(key, data, cur ? cur.etag : null); return out; }
    catch (e) { if (!(e instanceof Conflict)) throw e; await new Promise(r => setTimeout(r, 60 + Math.random() * 140)); }
  }
  throw Object.assign(new Error('busy'), { status: 503 });
}

/* ---- Postgres (Neon) for catalog + orders when DATABASE_URL is set ---- */
const PGURL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
export const usingPg = () => !!PGURL;
let pool = null, ready = null;
async function pg() {
  if (!pool) {
    const { default: pgmod } = await import('pg');
    pool = new pgmod.Pool({ connectionString: PGURL, max: Number(process.env.PG_POOL_MAX) || 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000 });
    pool.on('error', e => console.error('pg pool', e.message));
  }
  if (!ready) {
    ready = pool.query(`
      create table if not exists pa_kv (key text primary key, data jsonb not null, ver integer not null default 1, updated_at timestamptz not null default now());
      create table if not exists pa_orders (id text primary key, created_at timestamptz not null default now(), status text not null, phone text not null, data jsonb not null, updated_at timestamptz not null default now());
      create index if not exists pa_orders_created on pa_orders (created_at desc);
      create index if not exists pa_orders_phone on pa_orders (phone);`).catch(e => { ready = null; throw e; });
  }
  await ready;
  return pool;
}
async function pgGetCatalog() {
  const r = await (await pg()).query(`select data, ver from pa_kv where key = 'catalog'`);
  return r.rows[0] ? { data: r.rows[0].data, etag: String(r.rows[0].ver) } : null;
}
async function pgPutCatalog(data, base) {
  const db = await pg();
  const r = base === null
    ? await db.query(`insert into pa_kv (key, data) values ('catalog', $1) on conflict (key) do nothing returning ver`, [JSON.stringify(data)])
    : await db.query(`update pa_kv set data = $1, ver = ver + 1, updated_at = now() where key = 'catalog' and ver = $2 returning ver`, [JSON.stringify(data), Number(base) || -1]);
  if (!r.rows[0]) throw new Conflict();
  return String(r.rows[0].ver);
}

export async function putMedia(name, buf, contentType) {
  if (LOCAL) { await fs.writeFile(await localPath(name), buf); return; }
  const { put } = await blob();
  await put(name, buf, { access: 'private', addRandomSuffix: false, contentType, cacheControlMaxAge: 31536000 });
}
export async function getMedia(name) {
  if (LOCAL) { try { return { buf: await fs.readFile(await localPath(name)), type: 'image/webp' }; } catch { return null; } }
  const { get } = await blob();
  const r = await get(name, { access: 'private' });
  if (!r || r.statusCode !== 200) return null;
  return { buf: Buffer.from(await new Response(r.stream).arrayBuffer()), type: r.blob.contentType || 'image/webp' };
}

/* ================= http helpers ================= */
export function send(res, status, obj, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  if (!headers['Cache-Control']) res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
export function body(req) {
  const b = req.body;
  if (!b) return {};
  if (typeof b === 'string') { try { return JSON.parse(b); } catch { return {}; } }
  return b;
}
export function fail(res, e) {
  const status = e && e.status ? e.status : 500;
  if (status >= 500) console.error(e);
  send(res, status, { error: e && e.code ? e.code : (status >= 500 ? 'server' : String(e.message || 'bad')), msg: e && e.userMsg });
}
const bad = (code, userMsg, status = 400) => Object.assign(new Error(code), { status, code, userMsg });

/* ================= auth ================= */
const PASS = () => process.env.ADMIN_PASSWORD || '';
export const authConfigured = () => PASS().length >= 6;
const sign = s => crypto.createHmac('sha256', 'papa-abdo:' + PASS()).update(s).digest('base64url');
export function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 864e5 })).toString('base64url');
  return payload + '.' + sign(payload);
}
export function isAdmin(req) {
  if (!authConfigured()) return false;
  const h = req.headers['authorization'] || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [p, s] = t.split('.');
  if (!p || !s) return false;
  const good = sign(p);
  if (s.length !== good.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good))) return false;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}
export function checkPassword(pw) {
  const a = crypto.createHash('sha256').update(String(pw || '')).digest();
  const b = crypto.createHash('sha256').update(PASS()).digest();
  return authConfigured() && crypto.timingSafeEqual(a, b);
}
export function requireAdmin(req) { if (!isAdmin(req)) throw bad('unauthorized', 'سجّل دخول تاني', 401); }

/* ================= catalog ================= */
const ICONS = ['steak', 'liver', 'sausage', 'chicken', 'samosa', 'grid', 'box', 'tag', 'flame', 'pot', 'store', 'sparkle'];
const T_KEYS = ['grill', 'cook', 'fast', 'oven'];
const Z_KEYS = ['raw', 'fry', 'dough'];
const S = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const ML = (v, max = 800) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);
const N = (v, min = 0, max = 1e6) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : min; };
const ID = v => { const s = S(v, 40).toLowerCase(); return /^[a-z0-9_-]{1,40}$/.test(s) ? s : null; };
const IMG = v => { const s = S(v, 120); return /^[a-z0-9_]{1,40}$/.test(s) || /^media\/[a-z0-9]{10,40}\.(webp|jpg|png)$/.test(s) ? s : null; };
const COLOR = v => { const s = S(v, 40); return /^rgba?\([\d.,\s]+\)$|^#[0-9a-f]{3,8}$/i.test(s) ? s : 'rgba(224,40,31,.8)'; };
const DATE = v => { const s = S(v, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
const PHONE = v => S(v, 20).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
const arr = (v, max) => Array.isArray(v) ? v.slice(0, max) : [];

export function sanitizeCatalog(c) {
  if (!c || typeof c !== 'object') throw bad('invalid', 'البيانات مش سليمة');
  const s = c.settings || {};
  const boxes = arr(s.boxes, 3).map((b, i) => ({ id: ['s', 'm', 'l'][i], n: S(b.n, 40) || 'بوكس', cap: Math.round(N(b.cap, 2, 12)), off: N(b.off, 0, 0.5) }));
  const settings = {
    name: S(s.name, 40) || 'بابا عبده', tagline: S(s.tagline, 60), bio: S(s.bio, 120),
    wa: PHONE(s.wa).slice(0, 15) || '201008572062',
    phones: arr(s.phones, 4).map(PHONE).filter(p => p.length >= 8),
    b2bPhone: PHONE(s.b2bPhone), city: S(s.city, 40), address: S(s.address, 200),
    fee: N(s.fee, 0, 1000), freeOver: N(s.freeOver, 0, 100000),
    pay: arr(s.pay, 6).map(x => S(x, 40)).filter(Boolean),
    ann: arr(s.ann, 6).map(x => S(x, 120)).filter(Boolean),
    open: s.open !== false, closedMsg: S(s.closedMsg, 160),
    fb: /^https:\/\//.test(S(s.fb, 300)) ? S(s.fb, 300) : '',
    boxes: boxes.length === 3 ? boxes : DEFAULT_CATALOG.settings.boxes,
  };
  if (!settings.pay.length) settings.pay = ['كاش عند الاستلام'];
  const seen = new Set();
  const cats = arr(c.cats, 20).map((x, i) => ({ id: ID(x.id), n: S(x.n, 40), ic: ICONS.includes(x.ic) ? x.ic : 'grid', img: IMG(x.img) || '', ord: N(x.ord, 0, 999) || i + 1 }))
    .filter(x => x.id && x.n && !seen.has(x.id) && seen.add(x.id));
  if (!cats.length) throw bad('no_cats', 'لازم يبقى فيه قسم واحد على الأقل');
  const catIds = new Set(cats.map(x => x.id));
  const pseen = new Set();
  const products = arr(c.products, 300).map((p, i) => {
    const price = N(p.p, 0, 100000);
    let sale = p.sale === null || p.sale === '' || p.sale === undefined ? null : N(p.sale, 0, 100000);
    if (sale !== null && (sale <= 0 || sale >= price)) sale = null;
    return {
      id: ID(p.id), n: S(p.n, 60), c: catIds.has(p.c) ? p.c : cats[0].id, p: price, sale, saleEnd: sale ? DATE(p.saleEnd) : null,
      u: p.u === 'pk' ? 'pk' : 'kg', ul: p.u === 'pk' ? (S(p.ul, 16) || 'باكو') : '', st: pStep(p), us: S(p.us, 40),
      t: T_KEYS.includes(p.t) ? p.t : 'cook', z: Z_KEYS.includes(p.z) ? p.z : 'raw',
      im: arr(p.im, 8).map(IMG).filter(Boolean), d: S(p.d, 600),
      uses: arr(p.uses, 8).map(x => S(x, 30)).filter(Boolean), cuts: arr(p.cuts, 8).map(x => S(x, 30)).filter(Boolean),
      flag: S(p.flag, 24), stock: ['in', 'low', 'out'].includes(p.stock) ? p.stock : 'in',
      hidden: !!p.hidden, featured: !!p.featured, ord: N(p.ord, 0, 9999) || i + 1,
    };
  }).filter(p => p.id && p.n && p.p > 0 && !pseen.has(p.id) && pseen.add(p.id));
  const pids = new Set(products.map(p => p.id));
  const bseen = new Set();
  const bundles = arr(c.bundles, 20).map(b => ({
    id: ID(b.id), n: S(b.n, 50), d: S(b.d, 160), a: COLOR(b.a), on: b.on !== false,
    items: arr(b.items, 8).map(it => [ID(it && it[0]), N(it && it[1], 0.25, 50)]).filter(it => it[0] && pids.has(it[0])),
  })).filter(b => b.id && b.n && b.items.length && !bseen.has(b.id) && bseen.add(b.id));
  return { settings, cats, products, bundles };
}

let catCache = null; // per-instance cache
export async function loadCatalog({ fresh = false } = {}) {
  if (!fresh && catCache && Date.now() - catCache.at < 8000) return catCache.v;
  const d = usingPg() ? await pgGetCatalog() : await getDoc('db/catalog');
  const v = d ? { catalog: d.data, ver: d.etag, seeded: false } : { catalog: DEFAULT_CATALOG, ver: 'default', seeded: true };
  catCache = { at: Date.now(), v };
  return v;
}
export async function saveCatalog(raw, base) {
  const clean = sanitizeCatalog(raw);
  clean.updatedAt = new Date().toISOString();
  const b = base === 'default' ? null : String(base || '');
  const ver = usingPg() ? await pgPutCatalog(clean, b) : await putDoc('db/catalog', clean, b);
  catCache = { at: Date.now(), v: { catalog: clean, ver, seeded: false } };
  return { ver, catalog: clean };
}

/* ================= orders ================= */
export const STATUSES = ['new', 'confirmed', 'preparing', 'out', 'delivered', 'cancelled'];
const tz = () => new Date(Date.now() + 2 * 3600e3); // Cairo (UTC+2)
const shardOf = id => { const m = /^BA-(\d{2})(\d{2})\d{2}-/.exec(id); return m ? `orders/20${m[1]}-${m[2]}` : null; };
const r2 = n => Math.round(n * 100) / 100;

export function effPrice(p, now = new Date()) {
  if (p.sale && p.sale < p.p) {
    if (!p.saleEnd) return p.sale;
    if (new Date(p.saleEnd + 'T23:59:59+02:00') >= now) return p.sale;
  }
  return p.p;
}
const STEPS = [0.25, 0.5, 1];
const pStep = p => p.u === 'pk' ? 1 : (STEPS.includes(+p.st) ? +p.st : 0.5);
const fq = (q, p) => p.u === 'pk' ? q + ' ' + (p.ul || 'باكو')
  : q === 0.25 ? 'ربع كيلو' : q === 0.5 ? 'نص كيلو' : q === 0.75 ? '750 جرام' : q + ' كجم';

export function buildOrder(input, catalog, { manual = false } = {}) {
  const st = catalog.settings;
  if (!manual && st.open === false) throw bad('closed', st.closedMsg || 'استلام الطلبات متوقف مؤقتًا', 423);
  if (input.hp) throw bad('spam', 'حصل خطأ', 400);
  const c = input.customer || {};
  const customer = { name: S(c.name, 60), phone: PHONE(c.phone), area: S(c.area, 60), addr: ML(c.addr, 240) };
  if (customer.name.length < 2) throw bad('name', 'اكتب الاسم');
  if (!/^01[0125]\d{8}$/.test(customer.phone)) throw bad('phone', 'رقم الموبايل مش صحيح');
  if (!manual && customer.area.length < 2) throw bad('area', 'اكتب المنطقة');
  if (!manual && customer.addr.length < 6) throw bad('addr', 'اكتب العنوان بالتفصيل');
  const M = Object.fromEntries(catalog.products.map(p => [p.id, p]));
  const items = arr(input.items, 40);
  if (!items.length) throw bad('empty', 'السلة فاضية');
  const now = new Date();
  const lines = [];
  for (const it of items) {
    if (it && it.box) {
      const b = st.boxes.find(x => x.id === it.box);
      if (!b) throw bad('box', 'البوكس مش متاح');
      const ids = arr(it.items, 12);
      if (ids.length !== b.cap) throw bad('box', 'البوكس لازم يتملي');
      const ps = ids.map(id => M[id]);
      if (ps.some(p => !p || p.hidden || p.stock === 'out' || p.u !== 'kg' || p.cuts.length)) throw bad('box_item', 'فيه صنف في البوكس مش متاح دلوقتي');
      const q = Math.round(N(it.q, 1, 20));
      const raw = r2(ps.reduce((s, p) => s + effPrice(p, now), 0) * q);
      const save = r2(raw * b.off);
      lines.push({ type: 'box', box: b.id, n: b.n, cap: b.cap, off: b.off, q, items: ps.map(p => ({ id: p.id, n: p.n })), raw, save, line: r2(raw - save) });
      continue;
    }
    const p = M[it && it.id];
    if (!p || p.hidden) throw bad('gone', 'فيه صنف في السلة مش متاح دلوقتي');
    if (p.stock === 'out') throw bad('out', `${p.n} خلص دلوقتي`);
    const kg = p.u !== 'pk', st = pStep(p);
    let q = Number(it.q);
    if (!Number.isFinite(q)) throw bad('qty', 'كمية مش صحيحة');
    q = r2(Math.round(q / st) * st);
    if (q < st || q > (kg ? 100 : 200)) throw bad('qty', 'كمية مش صحيحة');
    let cut = S(it.cut, 30);
    if (p.cuts.length) { if (!p.cuts.includes(cut)) throw bad('cut', `اختار القطعية لـ ${p.n}`); } else cut = '';
    const unit = effPrice(p, now);
    lines.push({ type: 'item', id: p.id, n: p.n, cut, u: p.u, ul: p.ul || '', q, qty: fq(q, p), unit, was: unit < p.p ? p.p : null, line: r2(unit * q), note: S(it.note, 140) });
  }
  const gross = r2(lines.reduce((s, l) => s + (l.type === 'box' ? l.raw : l.line), 0));
  const save = r2(lines.reduce((s, l) => s + (l.type === 'box' ? l.save : 0), 0));
  const sub = r2(gross - save);
  const del = sub >= st.freeOver ? 0 : st.fee;
  const pay = st.pay.includes(input.pay) ? input.pay : st.pay[0];
  return {
    customer, lines, pay, slot: S(input.slot, 40), note: ML(input.note, 300), source: manual ? 'manual' : 'web',
    totals: { gross, save, sub, del, tot: r2(sub + del) },
  };
}

const newId = ymd => `BA-${ymd}-${crypto.randomBytes(3).toString('base64url').replace(/[^A-Za-z0-9]/g, 'X').slice(0, 3).toUpperCase()}`;

export async function createOrder(draft) {
  const d = tz();
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  if (usingPg()) {
    const db = await pg();
    for (let i = 0; i < 6; i++) {
      const id = newId(ymd), at = new Date().toISOString();
      const order = { id, createdAt: at, status: 'new', history: [{ s: 'new', at }], adminNote: '', ...draft };
      const r = await db.query(`insert into pa_orders (id, created_at, status, phone, data) values ($1, $2, 'new', $3, $4) on conflict (id) do nothing returning id`, [id, at, draft.customer.phone, JSON.stringify(order)]);
      if (r.rows[0]) return order;
    }
    throw Object.assign(new Error('busy'), { status: 503 });
  }
  const shard = `orders/${d.toISOString().slice(0, 7)}`;
  return mutateDoc(shard, data => {
    let id;
    do { id = `BA-${ymd}-${crypto.randomBytes(3).toString('base64url').replace(/[^A-Za-z0-9]/g, 'X').slice(0, 3).toUpperCase()}`; } while (data.orders[id]);
    const at = new Date().toISOString();
    const order = { id, createdAt: at, status: 'new', history: [{ s: 'new', at }], adminNote: '', ...draft };
    data.orders[id] = order;
    return order;
  }, { orders: {} });
}

function applyPatch(o, patch) {
  if (patch.status && STATUSES.includes(patch.status) && patch.status !== o.status) {
    o.status = patch.status;
    o.history.push({ s: patch.status, at: new Date().toISOString() });
  }
  if (typeof patch.adminNote === 'string') o.adminNote = ML(patch.adminNote, 400);
  if (typeof patch.paid === 'boolean') o.paid = patch.paid;
  return o;
}

export async function getOrder(id) {
  if (usingPg()) {
    const r = await (await pg()).query(`select data from pa_orders where id = $1`, [String(id || '')]);
    return r.rows[0] ? r.rows[0].data : null;
  }
  const shard = shardOf(String(id || ''));
  if (!shard) return null;
  const d = await getDoc(shard);
  return d && d.data.orders[id] || null;
}

export async function updateOrder(id, patch) {
  if (usingPg()) {
    const client = await (await pg()).connect();
    try {
      await client.query('begin');
      const r = await client.query(`select data from pa_orders where id = $1 for update`, [String(id || '')]);
      if (!r.rows[0]) throw bad('not_found', 'الطلب مش موجود', 404);
      const o = applyPatch(r.rows[0].data, patch);
      await client.query(`update pa_orders set data = $2, status = $3, updated_at = now() where id = $1`, [o.id, JSON.stringify(o), o.status]);
      await client.query('commit');
      return o;
    } catch (e) { await client.query('rollback').catch(() => {}); throw e; }
    finally { client.release(); }
  }
  const shard = shardOf(String(id || ''));
  if (!shard) throw bad('not_found', 'الطلب مش موجود', 404);
  return mutateDoc(shard, data => {
    const o = data.orders[id];
    if (!o) throw bad('not_found', 'الطلب مش موجود', 404);
    return applyPatch(o, patch);
  }, { orders: {} });
}

export async function listOrders(months = 2) {
  if (usingPg()) {
    const days = Math.min(12, Math.max(1, months)) * 31;
    const r = await (await pg()).query(`select data from pa_orders where created_at > now() - make_interval(days => $1) order by created_at desc limit 2000`, [days]);
    return r.rows.map(x => x.data);
  }
  const out = [];
  const d = tz();
  for (let i = 0; i < Math.min(12, Math.max(1, months)); i++) {
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1));
    const doc = await getDoc(`orders/${m.toISOString().slice(0, 7)}`);
    if (doc) out.push(...Object.values(doc.data.orders));
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const publicOrder = o => { const { adminNote, ...rest } = o; return rest; };

export function waMessage(o, st) {
  const L = o.lines.map(l => l.type === 'box'
    ? `• ${l.n} (${l.cap} كيلو) × ${l.q} = ${l.line} ج\n   ${l.items.map(x => x.n).join('، ')}`
    : `• ${l.n}${l.cut ? ' (' + l.cut + ')' : ''} × ${l.qty} = ${l.line} ج${l.note ? '\n   ملاحظة: ' + l.note : ''}`);
  const t = o.totals;
  return [`*طلب جديد من موقع ${st.name}*`, 'رقم الطلب: ' + o.id, '', '*الأصناف:*', ...L, '',
    'الأصناف: ' + t.gross + ' ج', ...(t.save ? ['خصم البوكسات: ' + t.save + ' ج'] : []), 'التوصيل: ' + (t.del ? t.del + ' ج' : 'ببلاش'), '*الإجمالي: ' + t.tot + ' ج*', '',
    'الاسم: ' + o.customer.name, 'الموبايل: ' + o.customer.phone, 'العنوان: ' + [st.city, o.customer.area, o.customer.addr].filter(Boolean).join('، '),
    ...(o.slot ? ['الميعاد: ' + o.slot] : []), 'الدفع: ' + o.pay, ...(o.note ? ['ملاحظات: ' + o.note] : [])].join('\n');
}
export const phoneEq = (a, b) => PHONE(a) === PHONE(b);
export { bad, PHONE };
