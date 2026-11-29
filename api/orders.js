import { loadCatalog, buildOrder, createOrder, listOrders, updateOrder, publicOrder, waMessage, send, body, fail, isAdmin, requireAdmin } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const b = body(req);
      const manual = isAdmin(req) && b.manual === true;
      const { catalog } = await loadCatalog({ fresh: true });
      const draft = buildOrder(b, catalog, { manual });
      const order = await createOrder(draft);
      const msg = waMessage(order, catalog.settings);
      return send(res, 201, { order: publicOrder(order), msg, wa: 'https://wa.me/' + catalog.settings.wa + '?text=' + encodeURIComponent(msg) });
    }
    if (req.method === 'GET') {
      requireAdmin(req);
      const months = Number(req.query && req.query.months) || 2;
      return send(res, 200, { orders: await listOrders(months), at: new Date().toISOString() });
    }
    if (req.method === 'PATCH') {
      requireAdmin(req);
      const b = body(req);
      return send(res, 200, { order: await updateOrder(b.id, b) });
    }
    res.setHeader('Allow', 'GET, POST, PATCH');
    send(res, 405, { error: 'method' });
  } catch (e) { fail(res, e); }
}
