import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored Bklit UI chart source (copied in via the shadcn registry);
    // upstream patterns trip react-hooks/refs — lint our compositions, not it.
    "src/components/charts/**",
    // Python scraper service (incl. its .venv with bundled JS drivers)
    "scraper/**",
  ]),
]);

export default eslintConfig;
