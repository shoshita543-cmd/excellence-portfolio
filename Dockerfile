FROM node:22-slim AS builder

WORKDIR /app
COPY . .
RUN npm install -g corepack@latest \
  && corepack enable \
  && corepack pnpm install --frozen-lockfile \
  && corepack pnpm run check \
  && corepack pnpm run build \
  && corepack pnpm prune --prod

FROM node:22-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000

RUN npm install -g corepack@latest \
  && corepack enable \
  && groupadd --system --gid 1001 app \
  && useradd --system --uid 1001 --gid app --create-home app

COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/server ./server
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/tsconfig.json ./tsconfig.json

RUN mkdir -p /app/uploads \
  && chmod +x /app/scripts/docker-entrypoint.sh \
  && chown -R app:app /app

USER app
EXPOSE 3000

ENTRYPOINT ["/app/scripts/docker-entrypoint.sh"]
