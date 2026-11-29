import crypto from 'node:crypto';
import { getMedia, putMedia, send, body, fail, requireAdmin, bad } from '../lib/core.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const p = String(req.query.p || '');
      if (!/^media\/[a-z0-9]{10,40}\.(webp|jpg|png)$/.test(p)) return send(res, 404, { error: 'not_found' });
      const m = await getMedia(p);
      if (!m) return send(res, 404, { error: 'not_found' });
      res.statusCode = 200;
      res.setHeader('Content-Type', m.type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
      return res.end(m.buf);
    }
    if (req.method === 'POST') {
      requireAdmin(req);
      const data = String(body(req).data || '');
      const m = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(data);
      if (!m) throw bad('type', 'الصورة لازم تبقى webp أو jpg أو png');
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 1.5 * 1024 * 1024) throw bad('size', 'الصورة كبيرة، الحد 1.5 ميجا');
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const name = `media/${crypto.randomBytes(9).toString('hex')}.${ext}`;
      await putMedia(name, buf, 'image/' + m[1]);
      return send(res, 201, { path: name });
    }
    send(res, 405, { error: 'method' });
  } catch (e) { fail(res, e); }
}
