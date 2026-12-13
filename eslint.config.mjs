import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // ビルド成果物とPrismaが生成するコードは検査対象から外す。
  globalIgnores([
    ".next/**",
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
    files: [
      "src/domain/**/*.{js,jsx,ts,tsx,mjs,mts}",
      "src/usecase/**/*.{js,jsx,ts,tsx,mjs,mts}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/**",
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
              ],
              message:
                "domain・usecaseから外部サービスやアプリの実装に依存しないでください。",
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
    files: ["**/*.{test,spec}.{js,jsx,ts,tsx,mjs,mts}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.object.name='vi'][callee.property.name='mock']",
          message:
            "vi.mockで直接importを差し替えず、テスト用の依存実装を注入してください。",
        },
      ],
    },
  },
  prettier,
]);

export default eslintConfig;
