# 06 - دليل النشر الإنتاجي / Deployment Runbook (Wave W8-B)

> **المرجع المعماري:** `docs/05-ARCHITECT-LOG.md` §5 (خريطة الاستضافة) و`docs/01-الدستور.md`.
> **Layout:** VPS متوسط واحد: nginx (TLS) + حاوية Next.js standalone + حاوية PostgreSQL 16 — **صفر حاويات Python**.
> **Architectural reference:** one medium VPS running nginx (TLS) + a Next.js standalone container + PostgreSQL 16 — zero Python containers.

---

## 1. نظرة عامة / Overview

```text
Internet ──> nginx (443, TLS, gzip/brotli, 301 legacy redirects)
                └──> 127.0.0.1:3000  ──>  m2y app (Next.js standalone, Docker, non-root)
                                             └──> db:5432 (PostgreSQL 16, internal network only)
```

- التطبيق يعمل بحاوية واحدة خفيفة (حد الذاكرة 768m) وقاعدة بيانات واحدة (حد 512m).
- الأسرار **متغيرات بيئة فقط** — لا كلمات مرور مضمّنة في أي ملف (الدستور §4.7).
- The app is one lightweight container (768m memory cap) + one database container (512m cap). Secrets are **env-vars only** — no hardcoded passwords anywhere.

## 2. المتطلبات / Prerequisites

| Component | Minimum |
|---|---|
| VPS | 2 vCPU / 4 GB RAM (Hostinger medium) |
| OS | Ubuntu 22.04+ / Debian 12+ |
| Docker | Engine 24+ with **BuildKit** (for `deploy/Dockerfile.dockerignore`) |
| Docker Compose | v2 (`docker compose version`) |
| nginx | 1.18+ (optional `libnginx-mod-brotli` for brotli) |
| DNS | `m2y.net` → VPS IP (A/AAAA records) |

```bash
# On the VPS — install Docker (official channel) / تثبيت Docker على السيرفر
curl -fsSL https://get.docker.com | sh
docker compose version
```

## 3. الأسرار وبيئة التشغيل / Secrets & environment

Create **`deploy/.env`** (NEVER commit it — gitignored; it is also excluded from image layers by `deploy/Dockerfile.dockerignore`):

أنشئ ملف `deploy/.env` ولا ترفعه إلى Git إطلاقاً:

```dotenv
# generate: openssl rand -base64 24  (no quotes inside the file)
POSTGRES_USER=m2y
POSTGRES_DB=m2y
POSTGRES_PASSWORD=<GENERATED>
SESSION_SECRET=<openssl rand -base64 48>
NEXT_PUBLIC_SITE_URL=https://m2y.net
```

| Variable | Used by | Notes |
|---|---|---|
| `POSTGRES_PASSWORD` | compose → `db`, `DATABASE_URL` | required (`:?` fails fast) |
| `SESSION_SECRET` | `src/core/auth/session.ts` | required in production — signed session cookies |
| `NEXT_PUBLIC_SITE_URL` | `src/core/security/site-url.ts` | canonical URL for sitemap/robots/manifest |
| `DATABASE_URL` | Prisma / `src/core/db` | composed automatically inside the stack |

> ⚠️ **لا تُطبع الأسرار ولا تُرسل في الرسائل. / Never print secrets in chat, logs, or screenshots.**

## 4. النشر الأول / First deployment

```bash
# 1) Get the code on the VPS / جلب الكود إلى السيرفر
git clone https://github.com/enmohsen20111975/M2Y-Education-Platform.git /srv/m2y
cd /srv/m2y
git checkout main   # the merged, verified commit — never deploy unreviewed branches

# 2) Secrets / إعداد الأسرار (step 3), then build & start / البناء والتشغيل
cd deploy
docker compose --env-file .env -f docker-compose.prod.yml up -d --build

# 3) Watch the healthcheck / مراقبة الصحة
docker compose -f docker-compose.prod.yml ps
curl -sS https://m2y.net/api/v1/health
```

**Container smoke checks / فحوصات التشغيل:**

```bash
docker compose -f docker-compose.prod.yml logs app | grep -i "ready"
curl -fsS https://m2y.net/api/v1/health | grep '"status":"ok"'
curl -fsS https://m2y.net/robots.txt   | grep 'Sitemap:'
curl -fsS https://m2y.net/sitemap.xml  | head -n 5
curl -sSI https://m2y.net | grep -Ei 'x-frame-options|strict-transport|x-content-type'
```

If Prisma DB routes ever fail with a missing engine, re-check the explicit
`node_modules/.prisma` COPY line inside `deploy/Dockerfile` (musl/Alpine quirk).

## 5. ترحيل قاعدة البيانات / PostgreSQL migration (Prisma)

**Status note (honest):** the canonical schema (`prisma/schema.prisma`) ships with
`provider = "sqlite"` for local waves. The production cutover to PostgreSQL is an
**owner-approved one-line change plus a baseline migration**, documented here as
runbook steps — it is *not* part of any code wave touching `prisma/**`.

**الحالة الصادقة:** المخطط الكنوني يعمل محلياً بـ SQLite؛ التحويل الإنتاجي إلى PostgreSQL
يحتاج قرار مالك موثقاً (سطر واحد + baseline migration) ثم تُنفَّذ الخطوات الآتية:

```bash
# 5.1 One-time owner-approved cutover / خطوة مالك لمرة واحدة (تُراجع وتُدمج كوضعية):
#     in prisma/schema.prisma:  provider = "postgresql"
#     then commit the change on main through the normal review pipeline.

# 5.2 From the repo checkout on the VPS (uses devDependencies: prisma/tsx):
cd /srv/m2y
npm ci
export DATABASE_URL="postgresql://m2y:<POSTGRES_PASSWORD>@127.0.0.1:5432/m2y"
#    (temporarily expose the DB or run through a one-off container — see note below)

# 5.3 Baseline (only for a fresh cluster) / التهيئة الأولى:
npx prisma migrate deploy            # applies committed migrations
#    If no migration history exists yet, create the baseline once from a
#    reviewed branch:  npx prisma migrate dev --name init   → commit prisma/migrations/**

# 5.4 Seeds (idempotent) / البذر التشغيلي:
npm run db:seed
npm run db:seed:cmrp
```

> The `db` service is loopback-only by design. For host-side migrations either
> temporarily publish the port (`docker compose -f docker-compose.prod.yml up -d db`
> plus a short-lived `docker run --network` step) or run the commands inside a
> one-off container on the compose network: `docker compose -f docker-compose.prod.yml
> run --rm app sh -c "npx prisma migrate deploy"` against the builder stage.
> خدمة `db` معزولة بالشبكة الداخلية؛ نفّذ الترحيل من حاوية واحدة مؤقتة أو انشر المنفذ مؤقتاً ثم أغلقه.

## 6. النسخ الاحتياطي والاستعادة / Backup & restore

```bash
# Daily backup (cron, e.g. 03:15) / نسخة يومية مضغوطة
docker compose -f /srv/m2y/deploy/docker-compose.prod.yml exec -T db \
  pg_dump -U m2y -d m2y -Fc > /srv/backups/m2y-$(date +%F).dump

# Restore / الاستعادة (stops the app first)
docker compose -f /srv/m2y/deploy/docker-compose.prod.yml stop app
docker compose -f /srv/m2y/deploy/docker-compose.prod.yml exec -T db \
  pg_restore -U m2y -d m2y --clean --if-exists < /srv/backups/m2y-2026-01-01.dump
docker compose -f /srv/m2y/deploy/docker-compose.prod.yml start app

# Test restores quarterly on a scratch instance / اختبر الاستعادة ربعياً على نسخة معزولة
```

Keep ≥ 14 days of dumps on a **separate** disk/off-box location. احتفظ بأربع عشرة نسخة على الأقل خارج الجهاز.

## 7. TLS وnginx وترحيل EngiSuite-Analytics / TLS, nginx & legacy 301 migration

```bash
# 1) Install the template / تركيب القالب
sudo cp /srv/m2y/deploy/nginx.m2y-platform.conf /etc/nginx/sites-available/m2y-platform.conf
sudo ln -sf /etc/nginx/sites-available/m2y-platform.conf /etc/nginx/sites-enabled/

# 2) Fill placeholders / إكمال العناصر المؤقتة:
#    - the real storefront domain (server_name)
#    - the legacy EngiSuite-Analytics domain in the 301 server block
#    - cert paths after issuing certificates:
sudo certbot --nginx -d m2y.net -d www.m2y.net
sudo nginx -t && sudo systemctl reload nginx
```

**Legacy migration order / ترتيب الترحيل من النظام القديم:**
1. Verify M2Y `/engineering` fully works (calculators run + save flows) — **تحقق كامل أولاً**.
2. Enable the legacy `server_name` 301 block — **توجيه 301**.
3. Monitor nginx logs for residual legacy traffic ≥ 30 days.
4. Decommission EngiSuite-Analytics and reclaim VPS resources — **إيقاف الخدمة القديمة**.

## 8. قائمة التراجع / Rollback checklist

- [ ] `docker compose -f deploy/docker-compose.prod.yml down` (keep `db-data` volume — never drop it)
- [ ] Re-deploy the previous image tag: `docker compose ... up -d` after `git checkout <previous-main-sha>` + rebuild
- [ ] Restore last good DB dump **only** if a migration corrupted data (`pg_restore` from §6)
- [ ] Point nginx back to the legacy EngiSuite-Analytics upstream **only** if M2Y is unrecoverable (remove the 301 block)
- [ ] Record the incident + fix in `docs/05-ARCHITECT-LOG.md` before the next deploy

## 9. التحقق النهائي قبل الإعلان / Final go-live verification

- [ ] `curl https://m2y.net/api/v1/health` → `{"status":"ok",...}`
- [ ] `/robots.txt` disallows `/api/`, `/admin`, `/dashboard` and points to `/sitemap.xml`
- [ ] `/sitemap.xml` contains the landing page, `/certifications/cmrp`, all 8 canonical calculators, `/school` subjects/units, `/free-tools` — and **never** `wirerope` or `LCT_Maintenance`
- [ ] Security headers present on `/` (X-Frame-Options, HSTS, nosniff, Referrer-Policy, Permissions-Policy)
- [ ] Manual-payment flow verified end-to-end on production with a real admin review (الدستور §9.6)
- [ ] Backups scheduled + one restore tested
