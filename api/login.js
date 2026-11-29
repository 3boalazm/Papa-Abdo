import { authConfigured, checkPassword, makeToken, isAdmin, send, body, fail } from '../lib/core.js';

const tries = new Map(); // per-instance throttle: ip -> {n, until}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') return send(res, 200, { configured: authConfigured(), ok: isAdmin(req) });
    if (req.method !== 'POST') return send(res, 405, { error: 'method' });
    if (!authConfigured()) return send(res, 503, { error: 'no_password', msg: 'باسورد اللوحة لسه متعملش في Vercel' });
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
    const t = tries.get(ip) || { n: 0, until: 0 };
    if (t.until > Date.now()) return send(res, 429, { error: 'locked', msg: 'محاولات كتير، استنى 10 دقايق' });
    await new Promise(r => setTimeout(r, 450));
    if (!checkPassword(body(req).password)) {
      t.n++; if (t.n >= 6) { t.until = Date.now() + 10 * 60e3; t.n = 0; }
      tries.set(ip, t);
      return send(res, 401, { error: 'wrong', msg: 'الباسورد غلط' });
    }
    tries.delete(ip);
    send(res, 200, { token: makeToken() });
  } catch (e) { fail(res, e); }
}
