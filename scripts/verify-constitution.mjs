#!/usr/bin/env node
/**
 * Constitution Guard (docs/01-الدستور.md)
 * Enforces:
 *  - Single root package.json & node_modules (no nested package manifests or node_modules)
 *  - No nested Python virtual environments
 *  - File size ceilings (<= 300 lines for UI components/pages, <= 400 lines for core/services)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORED_DIRS = new Set(["node_modules", ".next", ".git", ".venv", "dist", "out", "coverage"]);
const FORBIDDEN_NESTED_DIRS = new Set(["node_modules", ".venv", "venv"]);

const errors = [];

function walk(dir, depth = 0) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(ROOT, fullPath);

    if (entry.isDirectory()) {
      if (depth > 0 && FORBIDDEN_NESTED_DIRS.has(entry.name)) {
        errors.push(`Forbidden nested environment directory: ${relPath}`);
        continue;
      }
      if (IGNORED_DIRS.has(entry.name)) continue;
      walk(fullPath, depth + 1);
      continue;
    }

    if (depth > 0 && entry.name === "package.json") {
      errors.push(`Forbidden nested package.json (Constitution §2): ${relPath}`);
    }

    if (relPath.startsWith("src/") && (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))) {
      const lines = fs.readFileSync(fullPath, "utf8").split("\n").length;
      const isUi = relPath.includes("/components/") || relPath.includes("/app/");
      const limit = isUi ? 300 : 400;
      if (lines > limit) {
        errors.push(`File exceeds Constitution §5 limit (${lines} > ${limit} lines): ${relPath}`);
      }
    }
  }
}

walk(ROOT, 0);

if (errors.length > 0) {
  console.error("Constitution check failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log("Constitution check passed: single environment & modular file limits verified.");
