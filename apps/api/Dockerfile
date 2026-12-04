# Build context: repository root, because the API depends on workspace packages
# (@gekko/constants, @gekko/schemas). CI copies this file to ./Dockerfile and runs
# `gcloud run deploy --source .` (see .github/workflows/ci.yml).
FROM node:22-alpine AS build
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 HUSKY=0
RUN corepack enable
WORKDIR /repo
COPY . .
# Install only the API and its workspace dependencies, then bundle them into /out
RUN pnpm install --frozen-lockfile --filter @gekko/api...
RUN pnpm --filter @gekko/api deploy --prod /out

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out .
# Cloud Run sets PORT (8080); src/config/env.js reads it
EXPOSE 8080
CMD ["node", "src/index.js"]
