# M2Y Education Platform — production image (Wave W8-B)
# Lightweight multi-stage build for the single medium VPS (docs/05-ARCHITECT-LOG.md §5):
# Next.js `output: "standalone"` + Node 22 Alpine + non-root runtime + PostgreSQL
# reachable through DATABASE_URL only. Zero Python, zero heavyweight containers.
#
# Build (from the repository root):
#   DOCKER_BUILDKIT=1 docker build -f deploy/Dockerfile -t m2y-platform:latest .

# ─── Stage 1: dependencies (cached layer) ─────────────────────────────────────
FROM node:22-alpine AS deps
# Prisma engines on Alpine (musl) require OpenSSL 3.
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ─── Stage 2: build (Next.js standalone output) ───────────────────────────────
FROM node:22-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# DATABASE_URL is intentionally NOT set: the DAL client is lazy, so `next build`
# (static prerender of marketing/SEO routes) never needs a database connection.
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate \
  && npm run build

# ─── Stage 3: minimal non-root runtime ────────────────────────────────────────
FROM node:22-alpine AS runner
# openssl: Prisma query engine; libc6-compat: glibc-linked binaries in Next standalone.
RUN apk add --no-cache openssl libc6-compat \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs nextjs
WORKDIR /app
ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  PORT=3000 \
  HOSTNAME=0.0.0.0

# Standalone server + static assets. NOTE: the repo has no public/ directory yet
# (no brand assets); when one lands, add:  COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Prisma generated client + musl query engine — copied explicitly because
# standalone file tracing can miss native engines (runbook §4, verification step).
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma

USER nextjs
EXPOSE 3000

# Lightweight healthcheck against the canonical W1 health endpoint.
HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/api/v1/health || exit 1

CMD ["node", "server.js"]
