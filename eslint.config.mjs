import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import prettier from "eslint-config-prettier/flat";

const sourceFiles = "**/*.{js,jsx,ts,tsx,mjs,mts}";

const prohibitedActionState = [
  {
    selector: "Identifier[name='useActionState']",
    message: "useActionStateを使わず、フォーム送信の状態を明示してください。",
  },
  {
    selector:
      "MemberExpression[computed=true][property.value='useActionState']",
    message: "useActionStateを使わず、フォーム送信の状態を明示してください。",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // ビルド成果物とPrismaが生成するコードは検査対象から外す。
  globalIgnores([
    ".next/**",
    ".next-e2e/**",
    "test-results/**",
    "playwright-report/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/generated/**",
  ]),
  {
    files: [sourceFiles],
    rules: {
      eqeqeq: ["error", "always"],
      "no-console": "error",
      "no-debugger": "error",
      "no-restricted-syntax": ["error", ...prohibitedActionState],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["src/**/*.{js,jsx,ts,tsx,mjs,mts}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: true },
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain" },
        { type: "usecase", pattern: "src/usecase" },
        { type: "app", pattern: "src/app" },
        { type: "lib", pattern: "src/lib" },
        { type: "prisma-client", pattern: "src/generated/prisma" },
        { type: "generated", pattern: "src/generated" },
        { type: "test-support", pattern: "test" },
      ],
      "boundaries/files": [
        { category: "source", pattern: "src/**/*.{js,jsx,ts,tsx,mjs,mts}" },
        {
          category: "test",
          pattern: "**/*.{test,spec}.{js,jsx,ts,tsx,mjs,mts}",
        },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          checkAllOrigins: true,
          policies: [
            {
              from: {
                file: { categories: { anyOf: ["source"], noneOf: ["test"] } },
              },
              disallow: { to: { element: { type: "test-support" } } },
              message:
                "アプリの実装からテスト専用コードに依存しないでください。",
            },
            {
              from: { element: { type: "domain" } },
              disallow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        "app",
                        "usecase",
                        "lib",
                        "generated",
                        "prisma-client",
                      ],
                    },
                  },
                },
              },
              message:
                "domainからアプリ・usecase・libや生成コードに依存しないでください。",
            },
            {
              from: { element: { type: "usecase" } },
              disallow: {
                to: {
                  element: { types: { anyOf: ["app", "lib", "generated"] } },
                },
              },
              message:
                "usecaseからアプリやlibに依存せず、必要な依存を注入してください。",
            },
            {
              from: { element: { types: { anyOf: ["domain", "usecase"] } } },
              disallow: {
                to: {
                  module: {
                    source: [
                      "next",
                      "next/**",
                      "server-only",
                      "@supabase/*",
                      "pg",
                    ],
                  },
                },
              },
              message:
                "domain・usecaseからNext.jsやSupabaseに依存しないでください。",
            },
            {
              from: { element: { type: "domain" } },
              disallow: {
                to: { module: { source: ["@prisma/*", "prisma"] } },
              },
              message: "domainからPrismaに依存しないでください。",
            },
            {
              from: { element: { type: "lib" } },
              disallow: { to: { module: { source: "server-only" } } },
              message: "libからserver-onlyをimportしないでください。",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.{test,spec}.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...prohibitedActionState,
        {
          selector:
            "CallExpression[callee.object.name='vi'][callee.property.name='mock']",
          message:
            "vi.mockで直接importを差し替えず、テスト用の依存実装または分離されたテスト用DBを使ってください。",
        },
      ],
    },
  },
  prettier,
  // Prettierが無効化するcurlyを再度有効にする。
  {
    files: [sourceFiles],
    rules: { curly: ["error", "all"] },
  },
]);

export default eslintConfig;
