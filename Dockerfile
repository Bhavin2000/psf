# Builds the site for Fly.io. Values that are part of the pages come from [build.args] in fly.toml.
# No passwords are needed or stored here: the server gets them from `fly secrets`.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ARG R2_PUBLIC_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL R2_PUBLIC_URL=$R2_PUBLIC_URL NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_SITE_URL" || (echo "Set NEXT_PUBLIC_SITE_URL under [build.args] in fly.toml" && exit 1)
RUN npm run build
RUN npx esbuild scripts/setup-db.ts --bundle --platform=node --format=cjs --conditions=react-server --external:pg-native --external:@electric-sql/pglite --external:drizzle-orm/pglite --external:drizzle-orm/pglite/migrator --outfile=setup-db.cjs

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/assets ./assets
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --from=build --chown=node:node /app/setup-db.cjs ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
