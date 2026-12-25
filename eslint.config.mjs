import { defineConfig } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import noComments from "./eslint-rules/no-comments.mjs";

const eslintConfig = defineConfig([
  {
    ignores: ["node_modules/**", ".next/**", "out/**", ".velite/**", "next-env.d.ts"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: { "local/no-comments": "error" },
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-function-type": "error",
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.name='useEffect'] CallExpression[callee.name='fetch']",
          message: "Read data at build time in a server component (ADR 0002).",
        },
        {
          selector: "JSXAttribute[name.name='href'] Literal[value=/^\\/([^#?]*\\/)?[^/.#?]+$/]",
          message: "Internal links end in / (trailingSlash: true).",
        },
        {
          selector: "Property[key.name='basePath']",
          message: "The site is served from the domain root (ADR 0001).",
        },
        {
          selector: "JSXText[value=/[\\u2190-\\u21ff\\u2500-\\u27bf\\u2b00-\\u2bff]/]",
          message: "Use an icon from react-icons/lu, not a decorative glyph.",
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "velite", message: "Use z from zod; Velite's s stays in velite.config.ts." },
            { name: "zod/v3", message: "Import z from zod (v4)." },
          ],
          patterns: [
            {
              regex: "^react-icons/(?!lu$)",
              message: "Icons come from react-icons/lu.",
            },
          ],
        },
      ],
    },
  },
  {
    // Pages Router rule. It treats any file outside an `app/` path as a page,
    // so it flags SiteShell's <head>, which is the root layout's <head>.
    // There is no pages/ directory here (ADR 0002), and next/head, which
    // the rule suggests, does nothing in the App Router.
    rules: { "@next/next/no-head-element": "off" },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        console: "readonly",
        process: "readonly",
        URL: "readonly",
      },
    },
  },
]);

export default eslintConfig;
