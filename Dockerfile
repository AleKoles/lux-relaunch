# syntax=docker/dockerfile:1.7

FROM node:lts-alpine AS base
RUN apk add --no-cache libc6-compat && \
    corepack enable pnpm

# --- Dependencies ---
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
  pnpm install --frozen-lockfile

# --- Build ---
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN --mount=type=cache,id=nextjs,target=/app/.next/cache \
  pnpm run build --experimental-build-mode compile

# --- Runner ---
FROM node:lts-alpine AS runner
RUN apk add --no-cache postgresql-client
WORKDIR /home/node/app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    mkdir -p /home/node/app/public/media /home/node/app/.next && \
    chown -R nextjs:nodejs /home/node/app

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/src/migrations ./src/migrations
COPY --from=builder --chown=nextjs:nodejs /app/service-secrets.json ./service-secrets.json
COPY --chown=nextjs:nodejs ansible/commands/entrypoint.sh ansible/commands/start.sh ./
RUN chmod +x ./entrypoint.sh ./start.sh

USER nextjs
EXPOSE 3000

ENTRYPOINT ["./entrypoint.sh"]
CMD ["./start.sh"]
