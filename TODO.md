# 実装TODO リスト

## Phase 1 — 基盤構築・基本チャット ✅

### 1-1. モノレポ初期化
- [x] `pnpm` + `Turborepo` でモノレポをセットアップ
- [x] ルートの `package.json` / `turbo.json` を作成
- [x] `apps/web`、`apps/server`、`packages/db` ディレクトリを作成

### 1-2. データベースパッケージ（`packages/db`）
- [x] `prisma` + `@prisma/client` をインストール
- [x] `schema.prisma` を作成（Thread / Message / Document モデル）
- [x] MongoDB Atlas クラスターを作成し接続文字列を取得
- [x] `prisma db push` でスキーマを MongoDB に反映
- [x] `packages/db/index.ts` で PrismaClient をエクスポート

### 1-3. バックエンド初期化（`apps/server`）
- [x] Hono + TypeScript プロジェクトを初期化
- [x] `src/index.ts` でサーバーエントリーポイントを作成（ポート3001）
- [x] CORS 設定（web からのリクエストを許可）
- [x] `packages/db` を依存関係に追加
- [x] ヘルスチェックエンドポイント `GET /health` を実装
- [x] 開発用ホットリロード設定（`tsx watch`）

### 1-4. フロントエンド初期化（`apps/web`）
- [x] `create-next-app` で Next.js 16 App Router プロジェクトを作成
- [x] Tailwind CSS v4 をセットアップ
- [x] `NEXT_PUBLIC_API_URL` 環境変数を設定
- [x] ルートレイアウト（`app/layout.tsx`）を作成
- [x] ルートページ（`app/page.tsx`）をチャット画面にリダイレクト

### 1-5. 基本チャット機能
- [x] **server**: `POST /api/threads/:id/messages` エンドポイントを実装
  - [x] Claude API（`claude-sonnet-4-6`）を呼び出し
  - [x] `ANTHROPIC_API_KEY` を環境変数から読み込み
- [x] **web**: シンプルな1画面チャットUIを作成
  - [x] `InputBar.tsx`（テキスト入力 + 送信ボタン、Shift+Enterで改行）
  - [x] `MessageBubble.tsx`（ロールによるスタイル切り替え）
  - [x] `ChatWindow.tsx`（メッセージ一覧 + API呼び出し）
  - [x] API呼び出しを `fetch` + `ReadableStream` で実装

### 1-6. ストリーミング対応
- [x] **server**: SSE（Server-Sent Events）でストリーミングレスポンスを実装
  - [x] Claude API のストリーミングを有効化（`messages.stream()`）
  - [x] Hono `streamSSE` で `text/event-stream` レスポンス
- [x] **web**: SSE を受信してメッセージをリアルタイム表示
  - [x] `fetch` + `ReadableStream` で SSE 受信・パース
  - [x] 受信中はドットアニメーションのローディングUI
  - [x] ストリーミング中はカーソル点滅表示

### 1-7. その他（Phase 1 で同時実装）
- [x] コードハイライト（`shiki` + `react-markdown`）
- [x] スレッドタイトル自動生成（初回メッセージ送信後に `claude-haiku` で生成）
- [x] スレッド CRUD API（`GET / POST / PATCH / DELETE /api/threads`）
- [x] `ThreadSidebar.tsx`（スレッド一覧・作成・削除）
- [x] `.env.example` ファイルを各パッケージに作成
- [x] TypeScript strict モード有効化・型チェック通過

---

## Phase 2 — スレッド管理・会話履歴

### 2-1. スレッド CRUD API
- [x] `GET /api/threads` — スレッド一覧（新しい順）
- [x] `POST /api/threads` — 新規スレッド作成
- [x] `DELETE /api/threads/:id` — スレッド削除（Cascade でメッセージも削除）
- [x] `PATCH /api/threads/:id` — タイトル編集

### 2-2. メッセージ履歴 API
- [x] `GET /api/threads/:id/messages` — メッセージ一覧取得
- [x] メッセージ送信時に Thread / Message を MongoDB に保存
- [x] Claude API 呼び出し時に過去メッセージを履歴として渡す

### 2-3. サイドバーUI
- [x] `ThreadSidebar.tsx` — 左サイドバーを実装
  - [x] スレッド一覧表示（タイトル）
  - [x] 新規スレッド作成ボタン
  - [x] スレッド削除ボタン
  - [x] 選択中スレッドのハイライト
  - [x] スレッドのタイトルインライン編集（ダブルクリック→Enter保存/Escキャンセル）
  - [x] 削除確認ダイアログ（インライン確認バー）
- [x] `app/chat/[threadId]/page.tsx` — スレッド別ページ
  - [x] URL のスレッドIDに対応するメッセージを取得・表示
  - [x] ページ遷移でスレッドを切り替え

### 2-4. スレッドタイトル自動生成
- [x] 最初のメッセージ送信後、Claude APIで短いタイトルを生成
- [x] 生成したタイトルで Thread レコードを更新

---

## Phase 3 — ファイル添付・画像アップロード

### 3-1. Google Cloud Storage セットアップ
- [ ] GCS バケットを作成
- [ ] サービスアカウントを作成し、権限を付与
- [ ] `GOOGLE_APPLICATION_CREDENTIALS` / `GCS_BUCKET_NAME` を設定

### 3-2. ファイルアップロード API
- [ ] `POST /api/files` エンドポイントを実装
  - [ ] `multipart/form-data` でファイルを受け取る
  - [ ] GCS にアップロードし、公開URLを返す
  - [ ] 対応形式: 画像（jpg/png/gif/webp）、テキスト、PDF

### 3-3. フロントエンド対応
- [ ] `InputBar.tsx` にファイル添付ボタンを追加
- [ ] ドラッグ&ドロップでファイルをアップロード可能にする
- [ ] アップロード中はプログレス表示
- [ ] 添付ファイルのプレビュー表示（画像はサムネイル）
- [ ] メッセージ送信時にファイルURLをペイロードに含める

### 3-4. Claude Vision 対応
- [ ] 画像添付時、`image` コンテンツブロックとして Claude API に渡す
- [ ] PDF / テキストは内容を抽出してテキストとして渡す

---

## Phase 4 — 過去会話のキーワード検索

### 4-1. MongoDB 全文検索インデックス
- [ ] `Message.content` に MongoDB テキストインデックスを作成
- [ ] Prisma スキーマに `@@index` を追加、または MongoDB Atlas UI で設定

### 4-2. 検索 API
- [ ] `GET /api/search?q=<キーワード>` エンドポイントを実装
  - [ ] MongoDB `$text` 検索でメッセージを検索
  - [ ] 結果にスレッド情報とスニペット（一致前後の文字）を含める

### 4-3. 検索UI
- [ ] サイドバーに検索バーを追加
- [ ] 入力中にデバウンス（300ms）してAPI呼び出し
- [ ] 検索結果をスレッドタイトル + スニペットでリスト表示
- [ ] 検索結果クリックで該当スレッド・メッセージにジャンプ

---

## Phase 5 — Mastra エージェント・RAG

### 5-1. Mastra セットアップ
- [ ] `mastra` パッケージをインストール
- [ ] `apps/server/src/mastra.ts` でMastraインスタンスを初期化
- [ ] Claude API を Mastra に統合

### 5-2. Tavily Web検索ツール
- [ ] `TAVILY_API_KEY` を環境変数に設定
- [ ] `tools/tavily.ts` で Tavily 検索ツールを実装
- [ ] `webSearchAgent` を定義（Web検索に特化）

### 5-3. RAGパイプライン
- [ ] **ドキュメント取得スクリプト** (`rag/ingest.ts`)
  - [ ] 公式ドキュメントをHTTPフェッチ or クロールして取得
  - [ ] Markdownファイル（個人メモ）をローカルから読み込み
  - [ ] GitHubリポジトリのファイルをGitHub APIで取得
- [ ] **チャンク分割**
  - [ ] テキストを適切なサイズ（512〜1024 token）に分割
- [ ] **Embedding生成**
  - [ ] Claude API の Embedding エンドポイントでベクトル化
- [ ] **MongoDB Atlas Vector Search インデックス作成**
  - [ ] Atlas UI で Vector Search インデックスを設定
- [ ] **Retrieverの実装** (`rag/retriever.ts`)
  - [ ] クエリをベクトル化し、Vector Search で上位k件取得
  - [ ] 取得結果をコンテキストとしてフォーマット
- [ ] `ragAgent` を定義（Retrieverを使ったQ&A）

### 5-4. マルチエージェント・オーケストレーター
- [ ] `chatAgent` — メイン会話（RAGコンテキストを注入）
- [ ] `orchestrator` — ユーザー入力を分析し適切なエージェントに振り分け
  - [ ] 最新情報が必要 → `webSearchAgent`
  - [ ] ドキュメント参照が必要 → `ragAgent`
  - [ ] 通常会話 → `chatAgent`
- [ ] オーケストレーターを `POST /api/threads/:id/messages` に統合

---

## Phase 6 — デプロイ（Google Cloud Run）

### 6-1. Docker化
- [x] `apps/server/Dockerfile` を作成（マルチステージビルド、ポート8080）
- [x] `apps/web/Dockerfile` を作成（Next.js standalone、ポート8080）
- [x] `.dockerignore` を作成
- [x] `next.config.ts` に `output: 'standalone'` と `rewrites` を追加
- [x] クライアントAPIコールを相対URL `/api/...` に統一（Next.js rewrites でプロキシ）
- [x] `packages/db` をTypeScriptからJSにコンパイルするビルドを追加

### 6-2. Google Cloud セットアップ ← **ユーザー作業**
- [x] Google Cloud プロジェクトを作成（または既存を使用）
- [x] 必要なAPIを有効化（Cloud Run, Cloud Build, Artifact Registry, Secret Manager）
- [x] Artifact Registry にコンテナリポジトリを作成（名前: `ai-chatbot`）
- [x] Google Secret Manager に環境変数を登録
  - [x] `ANTHROPIC_API_KEY`
  - [x] `DATABASE_URL`

### 6-3. Cloud Run デプロイ ← **ユーザー作業**
- [x] `server` サービスを手動で初回デプロイ（URLを確認するため）
- [x] `cloudbuild.yaml` の `_SERVER_URL` を server の Cloud Run URL に更新
- [x] `web` サービスをデプロイ（`API_URL` に server URL を設定）
- [x] `web` → `server` 間の通信を確認

### 6-4. CI/CD（Cloud Build）
- [x] `cloudbuild.yaml` を作成（server・web を並列ビルド＆デプロイ）
- [x] GitHub リポジトリと Cloud Build を連携 ← **ユーザー作業**

---

## 横断的タスク（随時対応）

- [ ] ESLint + Prettier の設定（モノレポ共通）
- [x] TypeScript strict モードを有効化
- [x] エラーハンドリング（APIエラー時のUI表示）
- [x] ローディング状態のUI（ドットアニメーション）
- [ ] レスポンシブ対応（デスクトップ優先、モバイルも最低限対応）
- [x] `.env.example` ファイルを各パッケージに作成
- [ ] `README.md` にセットアップ手順を記載
