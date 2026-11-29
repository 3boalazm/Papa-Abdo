import { getOrder, publicOrder, phoneEq, send, fail } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') return send(res, 405, { error: 'method' });
    const id = String(req.query.id || '').toUpperCase();
    const o = /^BA-\d{6}-[A-Z0-9]{3}$/.test(id) ? await getOrder(id) : null;
    if (!o || !phoneEq(o.customer.phone, req.query.phone)) return send(res, 404, { error: 'not_found', msg: 'مش لاقيين طلب بالرقم ده' });
    send(res, 200, { order: publicOrder(o) });
  } catch (e) { fail(res, e); }
}
