# Stage 1: ビルド
FROM node:22-alpine AS builder
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack install -g pnpm@10.10.0

WORKDIR /app

# lockfileとpackage.jsonを先にコピー（依存関係レイヤーをキャッシュ）
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY packages/db/package.json ./packages/db/
COPY apps/server/package.json ./apps/server/
RUN pnpm install --frozen-lockfile

# ソースをコピー
COPY packages/ ./packages/
COPY apps/server/ ./apps/server/
COPY turbo.json ./

# Prismaクライアント生成 → db パッケージビルド → server ビルド
RUN pnpm --filter @repo/db db:generate
RUN pnpm --filter @repo/db build
RUN pnpm --filter @repo/server build

# Stage 2: 実行環境（最小構成）
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# pnpm ワークスペース: ルートと各パッケージの node_modules が必要
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/server/node_modules ./apps/server/node_modules
COPY --from=builder /app/packages/db/dist ./packages/db/dist
COPY --from=builder /app/packages/db/package.json ./packages/db/package.json
COPY --from=builder /app/packages/db/node_modules ./packages/db/node_modules
COPY --from=builder /app/apps/server/dist ./apps/server/dist

# Cloud Run は PORT 環境変数を自動設定する
ENV PORT=8080
EXPOSE 8080

CMD ["node", "apps/server/dist/index.js"]
