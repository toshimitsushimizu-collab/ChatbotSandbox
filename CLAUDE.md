# AI駆動開発学習チャットボット — プロジェクト仕様

## プロジェクト概要

エンジニア未経験者がAI駆動開発の実践を習得するための、個人用AIチャットボット。
単一ユーザー向け（認証なし）。Claude APIを中核に、Mastraエージェントフレームワークで
ツール使用・マルチエージェント・RAGを実現する。

---

## アーキテクチャ

```
┌─────────────────────────────────────────────────────┐
│                   Google Cloud Run                  │
│                                                     │
│  ┌──────────────────┐    ┌───────────────────────┐  │
│  │  Service: web    │    │  Service: server      │  │
│  │  Next.js         │───▶│  Hono + Mastra        │  │
│  │  App Router      │    │  Prisma + MongoDB     │  │
│  └──────────────────┘    └───────────────────────┘  │
└─────────────────────────────────────────────────────┘
         │                          │
         │                          ├── Claude API (claude-sonnet-4-6)
         │                          ├── Tavily API (Web検索)
         │                          └── MongoDB Atlas
                                         └── Vector Search (RAG)
                                    │
                                    └── Google Cloud Storage (ファイル添付)
```

### サービス構成

| サービス | 技術 | 役割 |
|---------|------|------|
| `web` | Next.js 15 App Router | UI表示、ページルーティング |
| `server` | Hono + Mastra | API、AIエージェント、RAGパイプライン |

- `web` → `server` はHTTP通信（環境変数 `NEXT_PUBLIC_API_URL` で接続先指定）
- ファイルはGoogle Cloud Storageに保存し、URLをMongoDBに記録

---

## モノレポ構成

```
/
├── apps/
│   ├── web/                  # Next.js App Router
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── chat/
│   │   │       └── [threadId]/
│   │   │           └── page.tsx
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   │   ├── ChatWindow.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   ├── InputBar.tsx
│   │   │   │   └── ThreadSidebar.tsx
│   │   │   └── ui/           # 共通UIコンポーネント
│   │   └── Dockerfile
│   │
│   └── server/               # Hono APIサーバー
│       ├── src/
│       │   ├── index.ts      # Honoエントリーポイント
│       │   ├── routes/
│       │   │   ├── threads.ts
│       │   │   ├── messages.ts
│       │   │   ├── search.ts
│       │   │   └── files.ts
│       │   ├── agents/       # Mastraエージェント定義
│       │   │   ├── chat.ts
│       │   │   ├── webSearch.ts
│       │   │   ├── rag.ts
│       │   │   └── orchestrator.ts
│       │   ├── tools/        # Mastraツール定義
│       │   │   ├── tavily.ts
│       │   │   └── codeRunner.ts
│       │   └── rag/          # RAGパイプライン
│       │       ├── ingest.ts
│       │       └── retriever.ts
│       └── Dockerfile
│
├── packages/
│   └── db/                   # Prisma スキーマ・型定義
│       ├── prisma/
│       │   └── schema.prisma
│       └── index.ts
│
├── turbo.json
├── package.json
└── CLAUDE.md
```

---

## 技術スタック

| カテゴリ | 技術 | バージョン | 備考 |
|---------|------|-----------|------|
| フロントエンド | Next.js | 15.x | App Router, React Server Components |
| バックエンドAPI | Hono | 4.x | Cloud Run上でスタンドアロン動作 |
| AIエージェント | Mastra | latest | ツール/マルチエージェント/RAG |
| LLM | Claude API | claude-sonnet-4-6 | ストリーミング有効 |
| ORM | Prisma | 6.x | MongoDB connector使用 |
| データベース | MongoDB Atlas | - | Vector Search機能を利用 |
| Web検索 | Tavily API | - | Mastraツールとして統合 |
| ファイルストレージ | Google Cloud Storage | - | 添付ファイル・画像 |
| コードハイライト | Shiki | latest | サーバーサイドレンダリング対応 |
| UIデザイン | Material Design 3 | - | MUI v6 または手実装 |
| スタイリング | Tailwind CSS | v4.x | Material Design原則に従う |
| モノレポ管理 | Turborepo | latest | |
| コンテナ | Docker | - | Cloud Run用 |

---

## データモデル（Prisma + MongoDB）

```prisma
// packages/db/prisma/schema.prisma

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model Thread {
  id        String    @id @default(auto()) @map("_id") @db.ObjectId
  title     String
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  messages  Message[]
}

model Message {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  threadId    String   @db.ObjectId
  thread      Thread   @relation(fields: [threadId], references: [id], onDelete: Cascade)
  role        String   // "user" | "assistant"
  content     String
  attachments Json?    // [{ url: string, name: string, type: string }]
  createdAt   DateTime @default(now())
}

model Document {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  source    String   // "official_docs" | "notes" | "github"
  title     String
  url       String?
  content   String
  embedding Float[]  @db.Array(Float)  // MongoDB Vector Search用
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## 主要機能

### 1. チャット（ストリーミング）
- Claude API をストリーミングモードで呼び出し
- Server-Sent Events (SSE) でフロントエンドに逐次配信
- マークダウン + Shikiによるコードハイライトをリアルタイムレンダリング

### 2. チャットスレッド管理
- 左サイドバーにスレッド一覧表示
- 新規スレッド作成・削除・タイトル編集
- セッションをまたいで会話履歴を保持（MongoDB）

### 3. ファイル添付・画像アップロード
- 入力バーからドラッグ&ドロップ or ファイル選択
- Google Cloud Storageにアップロード後、URLをメッセージに紐付け
- 画像はClaudeのvision機能でそのまま解析可能

### 4. 過去会話のキーワード検索
- MongoDB の $text インデックスを使った全文検索
- 検索結果はスレッドタイトル + 一致メッセージのスニペット表示

### 5. Mastraエージェント構成

| エージェント | 役割 | 使用ツール |
|------------|------|----------|
| `chatAgent` | メイン会話、質問応答 | RAG retriever |
| `webSearchAgent` | 最新情報の検索 | Tavily API |
| `ragAgent` | ドキュメント検索・引用 | MongoDB Vector Search |
| `orchestrator` | 上記エージェントを状況に応じて選択・連携 | — |

### 6. RAGパイプライン

**ドキュメントソース:**
- 公式技術ドキュメント（Next.js, Mastra, Hono, Prisma, MongoDB など）
- 個人メモ・ノート（Markdownファイル）
- GitHubリポジトリ（README, コードファイル）

**フロー:**
```
ドキュメント取得 → チャンク分割 → Embedding生成（Claude）
→ MongoDB Atlas Vector Search に保存
→ クエリ時: Vector検索 → 上位k件を取得 → プロンプトに注入
```

---

## APIエンドポイント（Hono）

| メソッド | パス | 説明 |
|---------|------|------|
| GET | `/api/threads` | スレッド一覧取得 |
| POST | `/api/threads` | 新規スレッド作成 |
| DELETE | `/api/threads/:id` | スレッド削除 |
| GET | `/api/threads/:id/messages` | メッセージ一覧取得 |
| POST | `/api/threads/:id/messages` | メッセージ送信（SSEストリーム） |
| GET | `/api/search?q=...` | 過去会話のキーワード検索 |
| POST | `/api/files` | ファイルアップロード（GCS） |
| POST | `/api/rag/ingest` | ドキュメントRAG登録 |

---

## 環境変数

### apps/server/.env
```
ANTHROPIC_API_KEY=
TAVILY_API_KEY=
DATABASE_URL=mongodb+srv://...
GCS_BUCKET_NAME=
GOOGLE_APPLICATION_CREDENTIALS=
```

### apps/web/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:3001  # 開発時
```

---

## UIデザイン方針

- **スタイル**: シンプル・モダン・ミニマル
- **原則**: Material Design 3 に準拠
- **カラー**: ニュートラルなグレーベース、アクセントカラーは1色のみ
- **レイアウト**:
  - 左サイドバー（スレッド一覧 + 検索バー）
  - メインエリア（メッセージリスト + 入力バー）
- **レスポンシブ**: デスクトップ優先（個人用のため）
- **ダークモード**: 任意実装（後回し可）

---

## デプロイ（Google Cloud Run）

```yaml
# apps/web/Dockerfile, apps/server/Dockerfile を用意
# Cloud Build で CI/CD
# 各サービスを別々の Cloud Run サービスとしてデプロイ
```

- `web` サービス: ポート3000
- `server` サービス: ポート3001
- MongoDB: MongoDB Atlas（外部マネージドサービス）
- ファイル: Google Cloud Storage バケット
- シークレット管理: Google Secret Manager

---

## 開発コマンド

```bash
# 依存関係インストール
pnpm install

# 開発サーバー起動（全サービス）
pnpm dev

# Prismaスキーマ同期
pnpm --filter @repo/db db:push

# ビルド
pnpm build

# RAGドキュメント登録
pnpm --filter server rag:ingest
```

---

## 実装優先順位

1. **Phase 1**: モノレポ初期化、DB接続、基本チャット（ストリーミング）
2. **Phase 2**: スレッド管理、会話履歴保存
3. **Phase 3**: ファイル添付・画像アップロード
4. **Phase 4**: キーワード検索
5. **Phase 5**: Mastraエージェント（Web検索 → RAG → マルチエージェント）
6. **Phase 6**: Cloud Runデプロイ設定
