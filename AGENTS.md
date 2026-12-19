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
- アプリの目的・現在の機能・概念モデルは `README.md` を参照する。変更時は既存の業務ルールとの整合性を確認する。

### ブランチとリリース

- GitHub Flowを基本とし、`main` を基準に機能追加は `feature/...`、修正は `fix/...` のブランチで作業する。変更を確認してから `main` にマージする。
- `main` へのマージを本番リリースのきっかけとし、GitHub ActionsでCIとPrismaマイグレーションの成功後にVercelへデプロイする。公開はVercelのビルド・デプロイが成功した時点で反映される。
- DB変更を伴う場合は、アプリとの互換性とPrismaマイグレーションの適用順序を事前に確認する。アプリのデプロイを戻してもDB変更は自動的には戻らない。
- プレビュー環境でDBが必要な場合は、本番とは別の開発用DBを使う。

### 構成と依存関係

- `domain` は業務ルールを表し、Next.js・Prisma・Supabaseや `app`・`usecase` に依存しない。検証にはZodを使ってよい。
- `lib`・`domain`・`usecase` 配下では `server-only` をimportしない。サーバー専用処理のクライアントへの露出を防ぐため、必要に応じて `app` 配下のサーバー専用モジュールに `server-only` を付ける。
- `usecase` は業務の流れとデータの取得・変更を担当し、`domain` とPrismaに依存してよい。Next.js・Supabaseや `app` には直接依存しない。
- `usecase` は基本的に1関数1ファイルとし、ファイル名と関数名は画面ではなく取得・実行する業務を表す。取得処理の関数名は `get` で始め、1件と複数件は単数形・複数形で区別する。
- `usecase` は業務ごとに配置し、ファイルが多い場合は業務の段階や目的ごとにサブディレクトリを設ける。テストは対象と同じディレクトリに置く。
- DB操作を伴うユースケースはPrisma Clientを引数で受け取り、クエリやトランザクションを直接実装してよい。アプリからは `lib/prisma` の共通インスタンスを、テストからは分離されたテスト用DBに接続するPrisma Clientを渡す。ユースケース自身は共通インスタンスを直接importしない。
- StorageなどPrisma以外の外部操作は、必要に応じて操作を注入する。Prismaを使用するユースケースはクライアントから直接・間接にimportせず、サーバー側の入口から呼び出す。
- コンポーネントは使用するページ配下の `_components` に置く。複数画面で共有する場合は共通の親ルート配下の `_components` に置き、画面を問わず使う汎用コンポーネントは `src/app/_components` に置く。
- ページ表示用の一覧・詳細の取得を含め、PrismaによるDBの取得・作成・変更・削除は `usecase` に置く。`app` はPrisma Clientを渡してユースケースを呼び出し、認証・認可や入力検証、画面表示などWebアプリとしての処理を担当する。
- Server Actionと、そこから呼び出すStorage操作などWeb側に属する内部実装は、対象ページ配下の `_actions` に置く。複数のページで共有する場合は共通の親ルート配下の `_actions` に置く。
- Server Actionの入口はファイルの先頭に `"use server"` を付ける。ファイル名は操作を表す名前とし、`-action` は付けない。内部実装は別ファイルに分け、`"use server"` を付けずに `import "server-only"` を付ける。型・スキーマ・テストのファイルはそれぞれの用途に合わせて配置する。
- DBを使わない処理については、業務ルールや操作の複雑さに応じて `usecase` を使い、機械的に層を増やさない。
- Server Actionの外部入力をZodで検証し、データ取得・変更の入口ではサーバー側の認証・本人の認可を確認する。サーバー専用の接続情報やDBアクセスをクライアントへ露出させない。
- Server Action内では `redirect` などの画面遷移処理を行わない。処理結果を返し、遷移が必要な場合は呼び出し側で行う。
- リポジトリ内でReactの `useActionState` を使用しない。フォーム送信の状態管理と成功時の処理は呼び出し側で明示する。
- 状態によって必要なデータが異なる場合は、事前に判別可能なunion型を定義し、各状態で必要なフィールドだけを持たせる。不要なフィールドを空文字やダミー値で埋めない。
- Server Actionの戻り値の型はアクションごとに定義し、汎用的な共通結果型を作らない。フォームの初期状態と実際に返す結果の型は区別する。
- 認証・認可はServer Action、Route Handler、サーバー側のページなどクライアントからの入口で行う。入口から呼ばれる内部の取得関数では重複して確認しない。各入口から必ず確認してから内部処理を呼ぶ。
- Prismaクライアントはサーバープロセス内の共通インスタンスを直接使い、取得用の関数を設けない。開発時の再読み込みでもインスタンスを再利用する。
- DBクエリの並列実行はコネクションプールの上限、同時リクエスト数、実行環境ごとのインスタンス数を考慮する。無制限の並列処理を避け、必要な並列度だけに抑える。トランザクション内のクエリは同一接続で実行される点にも注意する。
- PrismaでDBからデータを取得するときは `select` で必要なカラムを明示し、関連データも必要な項目だけを取得する。
- 取得結果をそのまま使える場合は、不必要な `map` などの変換を行わない。境界を越えるための型変換など、必要な変換は明示する。
- `id: 1` のように特定のレコードIDを決め打ちしない。普段使いの器具などのデフォルト情報はDBに保存し、DBから取得する。
- Zodのスキーマを変数に定義するときは、`recipeSchema` のように変数名を `Schema` で終える。
- `safeParse`・`safeParseAsync` の結果を変数に入れるときは、`beanIdParsed` のように検証対象の名前を `Parsed` で終える。成功後の `data` は必要に応じて値を表す名前で取り出し、1回しか使わない値を変数に取り出すことは強制しない。
- アプリのテーブルIDをURLやフォームなどから受け取る場合は、`src/schema/id.ts` の `idSchema` で検証して `bigint` に変換する。IDをJavaScriptの `number` に変換しない。
- テーブルIDは `domain`・`usecase` では `bigint` で扱う。フォームやURLなどで文字列が必要な場合は、その利用箇所の境界で変換する。
- `usecase` の戻り値は、数値を原則 `number`、日時を `Date`、テーブルIDを `bigint` で扱う。厳密な精度が必要な数値は理由を明確にしたうえで `Decimal` を返してよい。画面表示やフォームなどで別の形式が必要な場合は `app` 側で変換する。

### 画面デザイン

- 画面のスタイリングは原則としてTailwind CSSのユーティリティクラスを使い、CSS Modules（`*.module.css`）は使用しない。
- 情報の登録・変更には専用の登録・変更画面を設ける。ただし、登録・変更する項目が1〜2項目の場合は、モーダルを使用してもよい。
- 器具の登録・変更は、名前・普段使い・使用状態をまとめるため、3項目でもモーダルを使用する。

### テスト

- テストファイルは対象と同じディレクトリに置き、共通のテスト用コードは `test` 配下に置く。`src` の実装から `test` 配下をimportしない。
- ドメインロジックには基本的に単体テストを書く。テストは対象と同じディレクトリに置き、Vitestを使用する。
- Prismaを使う登録・更新などのユースケースは、基本的に結合テストする。取得処理は一律にテストせず、重要な業務条件・並び順・変換や、他のテストとの重複を考慮して判断する。結合テストでは安全に分離されたテスト用DBに接続する本物のPrisma Clientを渡し、`*.integration.test.ts` で検証する。DBを使わないユースケースは単体テストする。
- 結合テストはテスト用DBに必要なデータを用意し、戻り値とDBに保存された状態を確認する。失敗時にデータが変更されないことや、必要なトランザクション・競合時の動作も検証する。
- 各テストが他のテストのデータに依存しないようにする。既存のテストランナーで作成する専用DBを使い、開発・本番データを変更しない。使用した接続は終了し、一時データは片付ける。
- Prisma以外の外部操作では、必要に応じてテスト用の依存実装を注入して検証する。直接importされたモジュールを `vi.mock` で差し替えない。
- 既存の単体テストを結合テストに移すときは、必要な正常・異常ケースを移行先で確認してから整理する。両方に同じテストを機械的に重複させない。
- ブラウザの主要な操作はPlaywrightで `test/e2e` 配下にテストする。ローカルSupabaseの専用DBと一時認証ユーザーを使い、通常の開発データには触れない。

### コメント

- 関数内で定義する関数はアロー関数で書く。
- `if` 文では、処理が1行でも波括弧を省略しない。
- `if` の条件式内で関数・メソッドを呼び出さない。非同期処理も含め、先に結果を変数に代入してから条件を判定する。
- 基本的に、処理と処理・宣言と宣言・宣言と処理の間は1行空ける。
- トップレベルで定義した関数には、開始行・説明1行・終了行からなる3行のJSDocを付ける。
- スキーマなどの定義にコメントを書く場合も、同じ3行スタイルを使う。関数内のアロー関数にはJSDocを必須としない。
- コメントは日本語で書く。
