# Barista Flow

Barista Flowは、コーヒーの注文受付から抽出、記録の振り返りまでをサポートするWebアプリです。

## プロジェクトの目的

コーヒーカウンターでの注文と抽出をスムーズにし、バリスタが一杯ずつ丁寧にコーヒーを淹れられるようにすることを目指しています。

豆やレシピ、抽出条件とその結果を記録することで、試行錯誤を重ねながら、おいしい一杯につながる条件を見つけられます。

## 主な機能

- **注文**：豆を選んで注文を受け付け、注文のキャンセルや履歴の確認ができます。
- **抽出**：同じ豆の注文をまとめて抽出できます。選択した注文数に合わせて、豆とお湯の量を計算します。
- **抽出のガイド**：タイマーに合わせて現在の注ぎ方と目標の累計湯量、次の注湯を表示し、注湯のタイミングを音で知らせます。
- **おすすめ条件**：豆と器具の組み合わせごとに、レシピ・挽き目・湯温を保存し、次回の抽出に適用できます。
- **抽出履歴**：抽出時の条件や手順、落ち切り時間、メモを振り返れます。
- **焙煎日**：豆に焙煎日を任意で登録し、抽出履歴で焙煎からの日数を確認できます。
- **豆・レシピ・器具の管理**：豆の画像や産地、レシピの注湯手順、普段使いの器具などを登録・編集できます。

抽出画面を閉じたり再読み込みした場合も、開始時刻から進行状況を復元できます。PCでは注湯手順と進行状況を横方向のゲージで確認できます。

注文画面と管理画面では、共通メニューから注文・履歴・豆・レシピ・器具の画面に移動できます。

## 概念モデル

```mermaid
erDiagram
    BEAN ||--o{ ORDER : "注文される"
    BEAN ||--o{ BREW : "抽出に使う"
    RECIPE ||--|{ RECIPE_POUR : "注湯手順"
    GRINDER ||--o{ RECIPE : "初期挽き目の器具"
    BEAN ||--o{ RECOMMENDATION : "対象"
    RECIPE ||--o{ RECOMMENDATION : "対象"
    GRINDER ||--o{ RECOMMENDATION : "対象"
    DRIPPER ||--o{ RECOMMENDATION : "対象"
    GRINDER o|--o| EQUIPMENT_SETTINGS : "普段使い"
    DRIPPER o|--o| EQUIPMENT_SETTINGS : "普段使い"
    RECIPE ||--o{ BREW : "元になる"
    GRINDER ||--o{ BREW : "使用する"
    DRIPPER ||--o{ BREW : "使用する"
    BREW ||--|{ BREW_POUR : "抽出時の手順"
    BREW ||--|{ BREW_ORDER : "注文をまとめる"
    ORDER ||--o| BREW_ORDER : "最大1回の抽出"
```

- **豆とレシピ**：レシピは特定の豆に限定せず、1杯分の豆量と注湯手順を基準に登録します。
- **注文と抽出**：1注文は1杯分。同じ豆の複数の注文を、1回の抽出にまとめられます。
- **おすすめ条件**：豆・グラインダー・ドリッパーの組み合わせごとに、おすすめのレシピ・挽き目・湯温を1件保存します。
- **抽出記録**：抽出時のレシピや器具、条件、注湯手順を記録します。後から元のレシピを編集しても、抽出当時の内容を振り返れます。
- **焙煎日**：豆には使用中の袋の焙煎日を登録し、抽出準備時の焙煎日を抽出記録にも残します。経過日数は日本時間の抽出開始日を基準に、焙煎当日を0日として計算します。

## 技術構成

| 分野 | 技術 |
| --- | --- |
| アプリケーション | Next.js、React、TypeScript |
| スタイリング | Tailwind CSS |
| データベース・ORM | Supabase PostgreSQL、Prisma |
| 認証・画像保存 | Supabase Auth、Supabase Storage |
| 入力検証 | Zod |
| テスト | Vitest、Playwright |
| コード品質 | ESLint、Prettier |
| CI・デプロイ | GitHub Actions、Vercel |

## 主なディレクトリ

| 場所 | 役割 |
| --- | --- |
| `src/app` | 画面、Server Action、Route HandlerなどWebアプリの入口 |
| `src/app/_components` | 画面をまたいで使う汎用コンポーネント |
| `src/domain` | 抽出量の計算など、外部サービスに依存しない業務ルール |
| `src/usecase` | 業務の流れと、Prismaを使ったデータの取得・更新 |
| `src/schema` | 複数の機能から利用する入力スキーマ |
| `src/lib` | PrismaやSupabaseの接続設定 |
| `src/generated/prisma` | Prismaが生成するクライアント |
| `prisma` | データベースのスキーマとマイグレーション |
| `supabase` | ローカルSupabaseの設定 |
| `test` | 結合テストの共通処理とPlaywrightのテスト |
| `.github` | GitHub Actionsのワークフローと共通処理 |

画面固有のコンポーネントやServer Actionなどは、対象のページ配下に置いています。単体テストと結合テストは、テスト対象と同じディレクトリに配置しています。

### ディレクトリ間の依存関係

矢印はimportの方向、点線は型のみの参照を表します。

```mermaid
flowchart TD
    app["app<br/>画面・Webの入口"]
    usecase["usecase<br/>業務の流れ・DB操作"]
    domain["domain<br/>業務ルール"]
    schema["schema<br/>共通の入力スキーマ"]
    lib["lib<br/>接続設定"]
    prisma["generated/prisma<br/>生成されたPrisma Client"]

    app --> usecase
    app --> domain
    app --> schema
    app --> lib
    usecase --> domain
    domain --> schema
    usecase -. 型参照 .-> prisma
    lib --> prisma

    classDef web fill:#f0e2d3,stroke:#936746,color:#382418
    classDef business fill:#e8d5bc,stroke:#79543a,color:#382418
    classDef shared fill:#f5eee5,stroke:#a98d75,color:#382418
    class app web
    class usecase,domain business
    class schema,lib,prisma shared
```

`app` は `lib` のPrisma Clientを `usecase` に渡します。結合テストでは、テスト専用DBに接続するPrisma Clientを渡します。

## テスト戦略

テストの目的に応じて、業務ルール・DB操作・画面からの操作をそれぞれ確認します。

| 種類 | 主な対象 | 確認すること |
| --- | --- | --- |
| 単体テスト | ドメインロジックなど | 抽出量の計算や入力値のルールが正しいこと |
| 結合テスト | Prismaを使うユースケース | データの保存・取得、失敗時の状態、トランザクションなどが正しいこと |
| E2Eテスト | ブラウザからの主要な操作 | ログインから注文・抽出・履歴確認までの操作がつながること |

単体・結合テストにはVitest、E2EテストにはPlaywrightを使用します。単体・結合テストは対象のコードと同じディレクトリに、E2Eテストは `test/e2e` に配置しています。E2Eテストのスマートフォン表示は、Chromiumのエミュレーションで確認しています。

## CI・デプロイ

GitHub Actionsで、フォーマット・Lint・型検査・単体テスト・結合テスト・E2Eテストを実行します。`main` への変更は、これらの検証に成功した後、本番DBへのマイグレーションを経てVercelへデプロイされます。

## ローカル開発

ローカルSupabaseはDocker上で動作するため、ローカル開発にSupabaseのアカウントは必要ありません。

### 前提

- Node.js 22.12以上の22系、またはNode.js 24系とnpm
- Dockerなど、Supabase CLIが利用できるコンテナ実行環境

### 初回セットアップ

1. 依存パッケージをインストールし、ローカルSupabaseを起動します。

   ```bash
   npm ci
   npx supabase start
   ```

2. `.env.example` をコピーして `.env` を作成します。

   ```bash
   cp .env.example .env
   ```

   `npx supabase status` でローカルSupabaseのURLとキーを確認し、次の値を設定します。

   | 環境変数 | ローカル開発で設定する値 |
   | --- | --- |
   | `DATABASE_URL` | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |
   | `NEXT_PUBLIC_SUPABASE_URL` | `http://127.0.0.1:54321` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | ローカルSupabaseのPublishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | ローカルSupabaseのサービスロールキー |
   | `BARISTA_USER_ID` | 次の手順で作成するユーザーのID |

3. [ローカルSupabase Studio](http://127.0.0.1:54323) のAuthenticationで、メールアドレスとパスワードを持つユーザーを作成します。メール確認済みの状態にし、ユーザーIDを `BARISTA_USER_ID` に設定します。

4. マイグレーションを適用し、Prisma Clientと豆画像用のStorageを準備します。

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npm run storage:setup
   ```

   `storage:setup` は設定されたSupabaseに豆画像用のバケットを作成します。実行前に接続先がローカルSupabaseであることを確認してください。

5. アプリを起動し、[http://localhost:3000](http://localhost:3000) にアクセスします。作成したユーザーでログインできます。

   ```bash
   npm run dev
   ```

ローカルSupabaseは `npx supabase stop` で停止できます。`.env` を変更した場合は開発サーバーを再起動してください。

### 検証コマンド

```bash
npm test                   # 単体テスト
npm run test:watch         # 単体テストの継続実行
npm run test:integration   # 結合テスト
npm run test:e2e:install   # PlaywrightのChromiumをインストール
npm run test:e2e           # E2Eテスト
npm run lint               # ESLint
npm run format:check       # Prettierの確認
npm run format             # Prettierによる整形
npm run build              # 本番用ビルド
```

結合テストとE2EテストにはローカルSupabaseの起動と、初回セットアップの環境変数が必要です。テストでは分離された一時DBを使用し、終了後に削除します。E2Eテストでは一時的な認証ユーザーも作成・削除します。

## 今後実装したい機能

- AIを使った画像・URLからのレシピや豆情報の入力
- QRコードからの注文
- スケール連携による注湯タイミングの計測
- 豆の在庫管理
