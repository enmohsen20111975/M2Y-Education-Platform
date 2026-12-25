# M2Y Education Platform

Unified Modular Monolith combining **Professional Certifications (CMRP)**, **Engineering Tools & Simulators**, and **High School (Math & Physics)** under one Next.js application, one Prisma database layer, one shared UI library, and one root environment.

## Governance (Read Before Contributing)

1. [docs/01-الدستور.md](docs/01-%D8%A7%D9%84%D8%AF%D8%B3%D8%AA%D9%88%D8%B1.md) — Supreme architectural authority.
2. [docs/02-MASTER-PLAN.md](docs/02-MASTER-PLAN.md) — Phased roadmap and Wave acceptance gates.
3. [docs/Agent.md](docs/Agent.md) — Cloud developer task brief & review protocol.
4. [docs/repository-map.csv](docs/repository-map.csv) — Traceability log for all extracted code/content.

## Single Environment Rules

- **Node.js**: Single root `package.json`, `package-lock.json`, and `node_modules/` only. Zero nested `package.json` or `node_modules`.
- **Python**: Single root `pyproject.toml` and `.venv/` only when Python tooling is needed. Zero nested virtual environments.
- **File Sizes**: UI components/pages ≤ 300 lines; core services/routes ≤ 400 lines. Enforced automatically by `npm run verify:constitution`.

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run db:generate
npm run verify
npm run dev
```

## Verification Gates

Run `npm run verify` before opening any PR or delivering a Wave:

- `npm run verify:constitution` — single environment & modular file-size guard
- `npm run typecheck` — strict TypeScript check
- `npm run lint` — ESLint check
- `npm run test` — Vitest unit & smoke tests
- `npm run build` — production Next.js build
