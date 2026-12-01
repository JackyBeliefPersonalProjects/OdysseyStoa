# OdysseyStoa production image (Next.js standalone + Payload).
# Debian slim rather than Alpine so native modules (sharp, libsql) work out of the box.

# Override to use a registry mirror, e.g. --build-arg NODE_IMAGE=mirror.gcr.io/library/node:22-bookworm-slim
ARG NODE_IMAGE=node:22-bookworm-slim

FROM ${NODE_IMAGE} AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time only; the real secret is provided at runtime.
RUN PAYLOAD_SECRET=build-time-placeholder-not-used-at-runtime DATABASE_URL=file:/tmp/build.db pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/data/odysseystoa.db \
    MEDIA_DIR=/app/media

RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs nextjs \
 && mkdir -p /app/data /app/media /app/.next \
 && chown -R nextjs:nodejs /app

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
VOLUME ["/app/data", "/app/media"]
EXPOSE 3000

# Database migrations run automatically on start (see src/lib/db.ts).
CMD ["node", "server.js"]
