import { spawn } from "node:child_process";
import process from "node:process";

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) {
  console.error("DATABASE_URL is required. Copy .env.local.example to .env.local and set a local PostgreSQL URL.");
  process.exit(1);
}

let databaseUrl;
try {
  databaseUrl = new URL(rawUrl);
} catch {
  console.error("DATABASE_URL is not a valid PostgreSQL URL.");
  process.exit(1);
}

if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol)) {
  console.error("DATABASE_URL must use the PostgreSQL URL scheme.");
  process.exit(1);
}

if (!["localhost", "127.0.0.1", "[::1]"].includes(databaseUrl.hostname)) {
  console.error("Refusing to change schema on an external database. This command only runs against a local database.");
  process.exit(1);
}

console.log("Applying the SikaFields schema to local PostgreSQL.");
const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const child = spawn(command, ["--filter", "@workspace/db", "run", "push"], {
  cwd: process.cwd(),
  env: process.env,
  stdio: "inherit",
  shell: process.platform === "win32",
});

child.once("error", (error) => {
  console.error(`Could not start pnpm: ${error.message}`);
  process.exitCode = 1;
});
child.once("exit", (code) => {
  process.exitCode = code ?? 1;
});
