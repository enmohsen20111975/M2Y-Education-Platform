import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [".next/**", "out/**", "dist/**", "node_modules/**", ".venv/**", "staging-sources/**"],
  },
  {
    // Scoped integration note (wave CERT-ALL-CORE): the @next/next plugin
    // compiles every dynamic segment ([slug]) into a multi-segment wildcard
    // regex, so once /certifications/[slug] exists it flags ANY internal
    // <a href="/certifications/**"> — an upstream false positive of
    // no-html-link-for-pages with app-dir dynamic routes. The affected
    // anchors live only in the cmrp legacy experience, which is out of scope
    // / frozen for this wave; the rule stays fully active everywhere else.
    files: ["src/app/certifications/cmrp/**/*.tsx"],
    rules: {
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;
