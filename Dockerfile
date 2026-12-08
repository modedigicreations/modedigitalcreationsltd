# ---- deps + build (Bun) ----
FROM oven/bun:1 AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# SITE_URL is read at build for prerendered pages' canonical/OG links; Railway passes service variables as build args.
ARG SITE_URL
ENV SITE_URL=${SITE_URL}
RUN bun run build

# ---- runtime (Node, standalone server) ----
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN groupadd -r app && useradd -r -g app app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# migrations + the migrate script's dependencies run before the server starts
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts/migrate.mjs /app/scripts/bootstrap-admin.mjs ./scripts/
COPY --from=builder /app/node_modules/drizzle-orm ./node_modules/drizzle-orm
# Next writes optimised images and data-cache entries here at runtime.
RUN mkdir -p .next/cache && chown -R app:app .next/cache
USER app
EXPOSE 3000
CMD ["sh", "-c", "node scripts/migrate.mjs && node scripts/bootstrap-admin.mjs && node server.js"]
