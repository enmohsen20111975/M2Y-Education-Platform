# Architecture and Migration Rules

- Canonical authority: `01-الدستور.md`.
- The constitution overrides this summary and any conflicting README or plan.
- The combined platform is a single Next.js modular monolith.
- `_sources/` is outside the platform repository and must not be copied wholesale.
- Keep one root `node_modules` and one root `.venv`; no nested dependency or Python environments.
- Use shared components and canonical implementations; do not create duplicate sub-project engines or UI copies.
- Do not commit secrets or `.env` files.
- Do not copy `node_modules`, build output, or unrelated databases.
- Record source repository, commit, extracted files, destination, and review status for every migration.
- Preserve original repositories and do not modify them unless a separate migration decision is approved.
- Merge functions and content selectively; do not merge project folders or duplicate engines.

