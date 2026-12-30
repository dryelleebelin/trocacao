import js from "@eslint/js"
import reactHooks from "eslint-plugin-react-hooks"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

const FLOW_RULES = {
  regex: "domain/combo/(flow|fix|complete|index)(\\.ts)?$",
  message: "Áudio e lutador recebem o combo pronto e não conhecem a regra de fluxo.",
}

export default defineConfig([
  globalIgnores(["dist", "coverage", "referencia", "playwright-report", "test-results"]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat["recommended-latest"]],
    languageOptions: { globals: globals.browser },
    rules: { "no-console": "error" },
  },
  {
    files: ["src/domain/**/*.ts"],
    ignores: ["**/*.test.ts", "**/*.test-util.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\.)|/(audio|fighter|storage|features|app)/",
              message: "O domínio só importa o próprio domínio.",
            },
          ],
        },
      ],
      "no-restricted-globals": ["error", ...Object.keys(globals.browser)],
    },
  },
  {
    files: ["src/audio/**/*.ts", "src/fighter/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [FLOW_RULES] }] },
  },
  {
    files: [
      "*.config.{js,ts}",
      "e2e/**/*.ts",
      "tests-audio/**/*.ts",
      "scripts/**/*.ts",
      "tests-audio/**/*.mjs",
    ],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // O Playwright exige um objeto como primeiro parâmetro, mesmo sem usar nada dele.
    files: ["e2e/**/*.ts"],
    rules: { "no-empty-pattern": ["error", { allowObjectPatternsAsParameters: true }] },
  },
])
