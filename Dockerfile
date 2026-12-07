# ── Dev / Staging image ──────────────────────────────────────────────────────
FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache python3 make g++ && \
    corepack enable && corepack prepare pnpm@10.26.1 --activate

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json tsconfig.json ./
COPY lib/ ./lib/
COPY artifacts/ ./artifacts/
COPY scripts/ ./scripts/

RUN pnpm install --frozen-lockfile

ARG GALLERY_SOURCE_ORIGIN=https://sika-fields-impact.replit.app
RUN --mount=type=secret,id=gallery_ca \
    if [ -f /run/secrets/gallery_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/gallery_ca; fi; \
    node scripts/download-gallery.mjs "$GALLERY_SOURCE_ORIGIN"

ENV NODE_ENV=production
ENV GALLERY_STORAGE_MODE=local
ENV GALLERY_LOCAL_DIR=/app/generated-artifacts/gallery-local
ENV PORT=3000
ENV BASE_PATH=/
ENV VITE_CLERK_PUBLISHABLE_KEY=pk_test_aGFuZHktaGlwcG8tNjcuY2xlcmsuYWNjb3VudHMuZGV2JA

RUN cd artifacts/api-server && pnpm exec tsx ./build.ts

RUN cd artifacts/sikafields && pnpm run build

RUN cp -r artifacts/sikafields/dist/public ./public

EXPOSE 3000

CMD ["node", "artifacts/api-server/dist/index.cjs"]
