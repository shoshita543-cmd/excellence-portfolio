# منصة ملف إنجاز المديرة للتميز المؤسسي

هذه نسخة مستقلة ذاتية الاستضافة من المنصة، تعمل كتطبيق واحد يقدّم واجهة React وواجهة Express/tRPC من الحاوية نفسها، مع قاعدة MySQL منفصلة. لا تعتمد النسخة على Manus في المصادقة أو التخزين أو التشغيل، ولا تحتوي الحزمة على كلمات مرور أو مفاتيح أو بيانات المنصة المنشورة.

## البنية التقنية

| الطبقة | التقنية | مسار المصدر |
|---|---|---|
| الواجهة | React 19 وTypeScript وVite | `client/` |
| الخادم | Node.js 22 وExpress وtRPC | `server/` |
| قاعدة البيانات | MySQL 8.4 وDrizzle ORM | `drizzle/` |
| المصادقة | اسم مستخدم وكلمة مرور مشفّرة وJWT داخل Cookie آمنة | `server/_core/auth.ts` |
| التخزين | قرص دائم محلي أو S3/R2 متوافق | `server/storage.ts` |
| النشر | Dockerfile متعدد المراحل وDocker Compose | جذر المشروع |

## متطلبات VPS

يحتاج الخادم إلى Docker Engine وDocker Compose ومساحة دائمة لقاعدة البيانات والملفات. يُنصح بوضع Reverse Proxy مثل Nginx أو Caddy أمام التطبيق لتفعيل HTTPS وربط النطاق. قاعدة MySQL لا تُنشر على منفذ عام في ملف Compose المرفق.

## التشغيل السريع عبر Docker Compose

بعد رفع المشروع إلى الخادم، ادخلي إلى مجلده وانسخي قالب الإعدادات الآمن إلى ملف التشغيل:

```bash
cp environment.example .env
nano .env
openssl rand -base64 48
```

ضعي الناتج العشوائي في `JWT_SECRET`، ثم غيّري جميع قيم `CHANGE_ME`. حددي بيانات المدير الأول بهذه المتغيرات:

```env
ADMIN_NAME=مديرة المنصة
ADMIN_USERNAME=admin
ADMIN_PASSWORD=CHANGE_ME_AT_LEAST_12_CHARACTERS
ADMIN_EMAIL=
```

اسم الدخول هو قيمة `ADMIN_USERNAME`، وكلمة المرور هي قيمة `ADMIN_PASSWORD`. لا تُكتب كلمة المرور داخل الكود أو Dockerfile. بعد ضبط الملف، تحققي من Compose ثم شغلي المنصة:

```bash
docker compose config
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

تعمل المنصة افتراضياً على `http://SERVER_IP:3000`. عند أول تشغيل، تنتظر حاوية التطبيق جاهزية MySQL، ثم تطبق الترحيلات، وتنشئ المدير إذا لم يكن موجوداً، وبعدها تشغّل الخادم.

## متغيرات البيئة

| المتغير | مطلوب | الغرض |
|---|---:|---|
| `DATABASE_URL` | نعم | رابط اتصال MySQL المستخدم بواسطة التطبيق |
| `MYSQL_DATABASE` | نعم | اسم قاعدة البيانات التي تنشئها حاوية MySQL |
| `MYSQL_USER` | نعم | مستخدم MySQL للتطبيق |
| `MYSQL_PASSWORD` | نعم | كلمة مرور مستخدم MySQL |
| `MYSQL_ROOT_PASSWORD` | نعم | كلمة مرور مدير MySQL |
| `JWT_SECRET` | نعم | مفتاح جلسات عشوائي لا يقل عن 32 حرفاً |
| `ADMIN_NAME` | نعم | الاسم الظاهر للحساب الإداري |
| `ADMIN_USERNAME` | نعم | اسم دخول المدير، مثل `admin` |
| `ADMIN_PASSWORD` | نعم | كلمة مرور المدير الأول، 12 حرفاً على الأقل |
| `ADMIN_EMAIL` | لا | بريد اختياري للحساب الإداري |
| `CORS_ALLOWED_ORIGINS` | نعم عند استخدام نطاق | قائمة نطاقات مسموحة مفصولة بفواصل |
| `STORAGE_DRIVER` | نعم | `local` للقرص الدائم أو `s3` للتخزين المتوافق |
| `UPLOAD_DIR` | عند التخزين المحلي | مسار الملفات داخل الحاوية، افتراضياً `/app/uploads` |
| `S3_*` | عند استخدام S3 | بيانات مزود S3 أو R2 أو MinIO |

## أوامر الإدارة

| الأمر | الوظيفة |
|---|---|
| `docker compose up -d --build` | بناء وتشغيل التطبيق وMySQL |
| `docker compose down` | إيقاف الحاويات مع إبقاء البيانات |
| `docker compose down -v` | حذف الحاويات والبيانات نهائياً؛ لا يُستخدم في الإنتاج المعتاد |
| `docker compose logs -f app` | متابعة سجل التطبيق |
| `docker compose logs -f db` | متابعة سجل MySQL |
| `docker compose restart app` | إعادة تشغيل التطبيق فقط |
| `docker compose exec app corepack pnpm db:migrate` | تطبيق ترحيلات قاعدة البيانات يدوياً |
| `docker compose exec app corepack pnpm admin:init` | التأكد من إنشاء المدير الأول |

## التشغيل المباشر دون Docker

يتطلب هذا الأسلوب Node.js 22 وقاعدة MySQL متاحة وملف `.env` مضبوطاً. شغلي الأوامر التالية:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm db:migrate
pnpm admin:init
pnpm start
```

## الأمان والإنتاج

يستخدم الخادم ترويسات أمنية، وسياسة CORS مبنية على `CORS_ALLOWED_ORIGINS`، وحماية Origin للطلبات المعدّلة، وتحديد معدل عام لـ tRPC وحداً أشد لمحاولات الدخول، وضغطاً للاستجابات، وCookie من نوع `HttpOnly`. ملفات المستخدم لا تُعرض إلا للمستخدم صاحب المسار بعد التحقق من الجلسة.

شغلي المنصة خلف HTTPS قبل استخدامها فعلياً، ولا ترفعي `.env` إلى Git، ولا تعرضي منفذ MySQL للعامة. احتفظي بنسخ احتياطية من حجم `mysql_data` وحجم `uploads` أو من حاوية S3 المستخدمة.

## الأدلة الإضافية

راجعي [دليل النشر الخارجي](docs/DEPLOYMENT_AR.md) لتفاصيل VPS وReverse Proxy وربط النطاق، و[دليل النسخ الاحتياطي ونقل البيانات](docs/BACKUP_AND_MIGRATION_AR.md) قبل نقل أي بيانات أو تغيير DNS، و[تقرير التدقيق الإنتاجي](docs/PRODUCTION_AUDIT.md) لمعرفة ما تم تنظيفه واختباره.

## حالة التحقق

قبل حذف ملفات الاختبارات من حزمة الإنتاج، نجحت 41 حالة اختبار. بعد التنظيف، يجب الاعتماد على نتائج التثبيت والبناء وفحص TypeScript واختبارات Docker الموثقة في تقرير التدقيق النهائي.
