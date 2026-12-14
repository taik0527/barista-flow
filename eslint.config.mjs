import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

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
    files: ["**/*.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      eqeqeq: ["error", "always"],
      curly: ["error", "all"],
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
    files: ["src/usecase/**/*.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/**",
                "server-only",
                "@supabase/*",
                "pg",
                "@/app",
                "@/app/**",
                "**/app/**",
                "@/infra/**",
                "**/infra/**",
                "@/server/**",
                "**/server/**",
              ],
              message:
                "usecaseからNext.js・Supabaseやアプリの実装に依存しないでください。",
            },
            {
              regex: "(^|/)lib(?:$|/)",
              message:
                "usecaseからlibを直接importせず、必要なPrisma Clientなどを注入してください。",
            },
            {
              regex: "(^|/)generated(?:$|/(?!prisma(?:/|$)))",
              message:
                "usecaseからはPrisma以外の生成コードに依存しないでください。",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/domain/**/*.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/**",
                "server-only",
                "@prisma/*",
                "@supabase/*",
                "prisma",
                "pg",
                "@/app",
                "@/app/**",
                "**/app/**",
                "@/lib",
                "@/lib/**",
                "**/lib/**",
                "@/generated",
                "@/generated/**",
                "**/generated/**",
                "@/infra/**",
                "**/infra/**",
                "@/server/**",
                "**/server/**",
                "@/usecase",
                "@/usecase/**",
                "**/usecase/**",
              ],
              message:
                "domainは外部サービス・アプリ・usecaseに依存しないでください。",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/lib/**/*.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "server-only",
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
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,mts}"],
    rules: { curly: ["error", "all"] },
  },
]);

export default eslintConfig;
