import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const required = [
  "DATABASE_URL",
  "CLERK_SECRET_KEY",
  "VITE_CLERK_PUBLISHABLE_KEY",
  "SANITY_PROJECT_ID",
  "SANITY_WRITE_TOKEN",
  "AI_INTEGRATIONS_OPENAI_API_KEY",
  "AI_INTEGRATIONS_OPENAI_BASE_URL",
];

const missing = required.filter((name) => {
  const value = process.env[name]?.trim();
  return !value || /(replace[-_ ]?me|your[-_ ]|<)/i.test(value);
});

if (missing.length > 0) {
  console.error("Local setup is missing values in .env.local:");
  for (const key of missing) console.error(`  - ${key}`);
  console.error("Copy .env.local.example to .env.local and fill those values. Do not commit .env.local.");
  process.exit(1);
}

let databaseUrl;
try {
  databaseUrl = new URL(process.env.DATABASE_URL);
} catch {
  console.error("DATABASE_URL is not a valid PostgreSQL URL.");
  process.exit(1);
}

if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol)) {
  console.error("DATABASE_URL must use the PostgreSQL URL scheme.");
  process.exit(1);
}

if (!["localhost", "127.0.0.1", "[::1]"].includes(databaseUrl.hostname)) {
  console.error("DATABASE_URL must point to a local PostgreSQL database, not an external host.");
  process.exit(1);
}

function portValue(name, fallback) {
  const raw = process.env[name] ?? String(fallback);
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`${name} must be a port number from 1 to 65535.`);
    process.exit(1);
  }
  return port;
}

const webPort = portValue("WEB_PORT", 5173);
const apiPort = portValue("API_PORT", 8080);
const cmsPort = portValue("CMS_PORT", 3333);
const galleryDir = path.resolve(root, process.env.GALLERY_LOCAL_DIR ?? "generated-artifacts/gallery-local");

if (!existsSync(galleryDir)) {
  console.error(`Local gallery files are missing: ${galleryDir}`);
  console.error("While the Replit preview is available, run: node scripts/download-gallery.mjs <Replit-preview-origin>");
  process.exit(1);
}

const galleryFileCount = readdirSync(galleryDir).filter((name) => /^[a-f0-9]{16}-(thumb|full)\.webp$/.test(name)).length;
if (galleryFileCount !== 184) {
  console.error(`Found ${galleryFileCount} of 184 local gallery image variants in ${galleryDir}.`);
  console.error("Run: node scripts/download-gallery.mjs <Replit-preview-origin>");
  process.exit(1);
}

const origins = [`http://localhost:${webPort}`, `http://127.0.0.1:${webPort}`].join(",");
const commonEnv = {
  ...process.env,
  NODE_ENV: "development",
  GALLERY_STORAGE_MODE: "local",
  GALLERY_LOCAL_DIR: galleryDir,
};
const dataset = process.env.SANITY_DATASET || "production";
const projectId = process.env.SANITY_PROJECT_ID;

const services = [
  {
    name: "API",
    port: apiPort,
    args: ["--filter", "@workspace/api-server", "run", "dev"],
    env: { ...commonEnv, PORT: String(apiPort), ALLOWED_ORIGINS: origins },
  },
  {
    name: "Web",
    port: webPort,
    args: ["--filter", "@workspace/sikafields", "run", "dev"],
    env: {
      ...commonEnv,
      PORT: String(webPort),
      API_PORT: String(apiPort),
      BASE_PATH: "/",
      LOCAL_DEV: "1",
      VITE_SANITY_PROJECT_ID: process.env.VITE_SANITY_PROJECT_ID || projectId,
      VITE_SANITY_DATASET: process.env.VITE_SANITY_DATASET || dataset,
    },
  },
  {
    name: "Sanity Studio",
    port: cmsPort,
    args: ["--filter", "@workspace/cms", "run", "dev"],
    env: {
      ...commonEnv,
      PORT: String(cmsPort),
      SANITY_STUDIO_PROJECT_ID: process.env.SANITY_STUDIO_PROJECT_ID || projectId,
      SANITY_STUDIO_DATASET: process.env.SANITY_STUDIO_DATASET || dataset,
    },
  },
];

const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const children = [];
let stopping = false;
let remaining = 0;

function stopAll(exitCode) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.pid || child.exitCode !== null) continue;
    try {
      if (process.platform === "win32") {
        const killer = spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true,
        });
        killer.unref();
      } else {
        process.kill(-child.pid, "SIGTERM");
      }
    } catch {
      child.kill("SIGTERM");
    }
  }
  if (exitCode !== null && exitCode !== undefined) process.exitCode = exitCode;
}

for (const service of services) {
  const child = spawn(command, service.args, {
    cwd: root,
    env: service.env,
    stdio: "inherit",
    shell: process.platform === "win32",
    detached: process.platform !== "win32",
  });
  children.push(child);
  remaining += 1;
  console.log(`[${service.name}] starting on port ${service.port}...`);
  child.once("error", (error) => {
    console.error(`[${service.name}] Could not start: ${error.message}`);
    stopAll(1);
  });
  child.once("exit", (code, signal) => {
    remaining -= 1;
    if (stopping) {
      console.log(`[${service.name}] stopped.`);
    } else {
      console.error(`[${service.name}] stopped${signal ? ` (${signal})` : ` with code ${code ?? 1}`}.`);
      stopAll(code ?? 1);
    }
    if (remaining === 0) process.exit();
  });
}

console.log(`SikaFields local services starting:
  Website:       http://localhost:${webPort}
  API health:    http://localhost:${apiPort}/api/healthz
  Sanity Studio: http://localhost:${cmsPort}`);

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
