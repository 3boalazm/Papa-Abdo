# بابا عبده للمجمدات

متجر أونلاين ولوحة تحكم لبابا عبده (المحلة الكبرى).

## التركيب

| المسار | الوظيفة |
|---|---|
| `public/index.html` | المتجر (صفحة واحدة بروابط داخلية: الرئيسية، المتجر، المنتج، العروض، البوكس، السلة، إتمام الطلب، طلباتي) |
| `public/admin/` | لوحة التحكم |
| `api/catalog.js` | قراءة المنيو (للكل) وحفظه (للأدمن) |
| `api/orders.js` | إنشاء طلب (للكل، والتسعير بيتحسب على السيرفر) وعرض الطلبات وتحديث حالتها (للأدمن) |
| `api/track.js` | متابعة الطلب برقم الطلب والموبايل |
| `api/login.js` | دخول اللوحة |
| `api/media.js` | رفع صور الأصناف وعرضها |
| `lib/core.js` | التخزين والتسعير والتحقق من البيانات |
| `lib/default-catalog.js` | المنيو الأساسي لحد أول حفظ من اللوحة |

## الإعداد على Vercel

- قاعدة البيانات: Postgres (Neon) للطلبات والمنيو عن طريق `DATABASE_URL`، وVercel Blob (خاص) لصور الأصناف عن طريق `BLOB_READ_WRITE_TOKEN`. لو `DATABASE_URL` مش موجود، كل حاجة بتتخزن في Blob.
- `ADMIN_PASSWORD`: باسورد لوحة التحكم، بيتحط من Settings ← Environment Variables.

## التشغيل محليًا

```bash
npm install
LOCAL_STORE_DIR=.data ADMIN_PASSWORD=your-local-pass node dev/server.mjs
```

وافتح `http://localhost:8790` للمتجر و`http://localhost:8790/admin` للوحة.
