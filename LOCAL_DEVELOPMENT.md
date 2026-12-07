# Run SikaFields locally

This repo runs the website, API, and Sanity Studio as separate local processes. The public site, admin area, chat, CMS, and gallery each depend on different services, so complete local development needs PostgreSQL plus valid Clerk, Sanity, and OpenAI-compatible credentials.

## Requirements

- Node.js 24
- pnpm 10.26.1 (the repo pins this with Corepack)
- PostgreSQL running on this computer
- Development credentials for Clerk, Sanity, and an OpenAI-compatible API
- The gallery image bundle downloaded while the Replit preview is still available

## First-time setup

1. Install dependencies from the repository root:

   ```sh
   corepack enable
   pnpm install --frozen-lockfile
   ```

2. Create a **local, empty** PostgreSQL database named `sikafields_dev`.

3. Copy `.env.local.example` to `.env.local` and fill in the development values. Keep `.env.local` private; it is excluded from Git.

   - Use `localhost` or `127.0.0.1` in `DATABASE_URL`. The database setup and local runner refuse non-local database hosts.
   - Use a development Clerk instance and allow both `http://localhost:5173` and `http://127.0.0.1:5173` as origins. Authentication remains enabled locally.
   - Create a non-production Sanity dataset, such as `development`, if it does not already exist. The local site and Studio use the same project and dataset. Allow the localhost origins for ports 5173 and 3333 in Sanity.
   - Set `SANITY_WRITE_TOKEN` only in `.env.local`; never expose it as a `VITE_` variable.
   - The OpenAI-compatible key and base URL are used by the API server. Replit-provisioned integration credentials may not work outside Replit; use credentials and an endpoint authorized for your local environment.

4. Download the gallery’s optimized images from the running Replit preview. Use the preview’s origin only (no page path):

   ```sh
   node scripts/download-gallery.mjs "https://your-current-replit-preview-origin"
   ```

   The script saves 184 WebP variants for the 92-photo gallery under `generated-artifacts/gallery-local/`. The files are local-only and ignored by Git. The app uses this directory instead of Replit App Storage when `GALLERY_STORAGE_MODE=local`.

5. Apply the database schema to the local database:

   ```sh
   pnpm db:local:push
   ```

   This command checks that `DATABASE_URL` points to a loopback host before running Drizzle. It does not run automatically when the app starts.

## Start the local services

From the repository root:

```sh
pnpm dev:local
```

The cross-platform runner starts all three services together and stops them when you press **Ctrl+C**:

- Website: `http://localhost:5173`
- API health check: `http://localhost:8080/api/healthz`
- Sanity Studio: `http://localhost:3333`

Ports can be changed in `.env.local` with `WEB_PORT`, `API_PORT`, and `CMS_PORT`. The web server proxies `/api` to the local API server.

## What is local and what remains hosted

- PostgreSQL conversation data is stored in your local database.
- Gallery photos are served from your local downloaded files; the Replit storage sidecar is not used.
- Sanity content and Studio use your configured Sanity project and development dataset.
- Clerk sign-in uses your configured Clerk development instance; login is not bypassed.
- Ask Sika and AI-assisted authoring use the configured OpenAI-compatible endpoint.
- Website routes and static pages run locally through Vite.

## Docker deployments outside Replit

The Docker images download the 184 optimized gallery variants at build time from the public Replit-hosted gallery and serve them from the container. This avoids depending on Replit's storage sidecar on external hosts. The download source defaults to `https://sika-fields-impact.replit.app`; override it with `--build-arg GALLERY_SOURCE_ORIGIN=https://your-gallery-host` if needed. The bundle adds about 56 MB to the image.

Builds require network access to that source and fail if an image cannot be downloaded. Behind a network proxy with a private certificate authority, use BuildKit's `--secret id=gallery_ca,src=/path/to/trusted-ca.pem` to supply its trusted CA bundle without disabling TLS verification or embedding that bundle in the image.

The images set `GALLERY_STORAGE_MODE=local` and `GALLERY_LOCAL_DIR=/app/generated-artifacts/gallery-local`. Preserve these settings in your deployment environment. On Replit, leave the existing App Storage mode unchanged.

Without the relevant credentials, the runner stops before launching and names the missing environment-variable keys without printing values. Never use a production database URL with the local schema command.

## Checks

```sh
pnpm run typecheck
pnpm --filter @workspace/api-server run test
```

The API tests include local-gallery file serving and missing-file behavior.
