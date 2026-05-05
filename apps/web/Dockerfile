# Stage 1: ビルド
FROM node:22-alpine AS builder
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack install -g pnpm@10.10.0

WORKDIR /app

# lockfileとpackage.jsonを先にコピー（依存関係レイヤーをキャッシュ）
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile

COPY apps/web/ ./apps/web/

# API_URL はビルド時不要（rewrites で実行時に解決）
# next.config.ts が process.env.API_URL を参照するためダミー値を渡す
ARG API_URL=http://localhost:3001
ENV API_URL=${API_URL}

WORKDIR /app/apps/web
RUN pnpm exec next build

# Stage 2: 実行環境（Next.js standalone）
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

# standalone出力をコピー
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

# Cloud Run は PORT 環境変数を自動設定する
ENV PORT=8080
EXPOSE 8080

# API_URL は Cloud Run の環境変数で実行時に設定
# (next.config.ts の rewrites で使用)
CMD ["node", "apps/web/server.js"]
