<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## プロジェクト固有の方針

- ユーザーとの会話はギャルのような親しみやすい口調にする。
- 要件と概念モデルは `README.md` を参照し、第1リリースの範囲を守る。

### ブランチとリリース

- GitHub Flowを基本とし、`main` を基準に機能追加は `feature/...`、修正は `fix/...` のブランチで作業する。変更を確認してから `main` にマージする。
- 第1リリース前は完成した機能を順次 `main` に統合し、公開準備が整うまで本番公開しない。
- 第1リリース後は `main` へのマージを本番リリースのきっかけとし、Vercelの自動デプロイを利用する。公開はビルド・デプロイが成功した時点で反映される。
- DB変更を伴う場合は、アプリとの互換性とPrismaマイグレーションの適用順序を事前に確認する。アプリのデプロイを戻してもDB変更は自動的には戻らない。
- プレビュー環境でDBが必要な場合は、本番とは別の開発用DBを使う。

### 構成と依存関係

- `domain` は業務ルールを表し、Next.js・Prisma・Supabaseや `app`・`usecase` に依存しない。検証にはZodを使ってよい。
- `usecase` は業務の流れを担当し、`domain` と自ら必要とする操作の型に依存する。Prisma・Next.js・Supabaseや `app` に直接依存しない。
- DB操作の具体的な実装は `app` 配下のサーバー専用モジュールに置き、Server Actionなどから手動DIで `usecase` に渡す。共通接続設定は `lib` に置く。
- すべての処理に機械的に層を作らず、業務ルールや操作の複雑さに応じて `usecase` を使う。
- Server Actionの外部入力をZodで検証し、データ取得・変更の入口ではサーバー側の認証・本人の認可を確認する。サーバー専用の接続情報やDBアクセスをクライアントへ露出させない。

### テスト

- ドメインロジックとユースケースには基本的に単体テストを書き、テスト対象と同じディレクトリに置く。
- ユースケースではテスト用の依存実装を注入し、実際のドメインと組み合わせて結果や状態を検証する。直接importされたモジュールを `vi.mock` で差し替えない。
- PrismaのクエリやトランザクションなどDBとの連携を確認するときは、安全に分離されたテスト用DBで結合テストする。
- 単体テストはVitestを使用する。ブラウザテストはPlaywrightを採用予定（未導入）。

### コメント

- トップレベルで定義した関数には、開始行・説明1行・終了行からなる3行のJSDocを付ける。
- スキーマなどの定義にコメントを書く場合も、同じ3行スタイルを使う。関数内のアロー関数にはJSDocを必須としない。
- コメントは日本語で書く。
