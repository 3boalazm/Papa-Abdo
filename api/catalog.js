import { loadCatalog, saveCatalog, send, body, fail, isAdmin, requireAdmin, Conflict } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const admin = isAdmin(req);
      const { catalog, ver, seeded } = await loadCatalog({ fresh: admin });
      return send(res, 200, { catalog, ver, seeded }, admin
        ? { 'Cache-Control': 'private, no-store' }
        : { 'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=600' });
    }
    if (req.method === 'PUT') {
      requireAdmin(req);
      const b = body(req);
      try {
        const { ver, catalog } = await saveCatalog(b.catalog, b.base);
        return send(res, 200, { ver, catalog });
      } catch (e) {
        if (e instanceof Conflict) return send(res, 409, { error: 'conflict', msg: 'فيه تعديل اتحفظ من جهاز تاني، اعمل تحديث' });
        throw e;
      }
    }
    res.setHeader('Allow', 'GET, PUT');
    send(res, 405, { error: 'method' });
  } catch (e) { fail(res, e); }
}
