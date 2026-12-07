import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const root = path.resolve(import.meta.dirname, "..");
const rawPort = process.env.PORT || process.env.CMS_PORT || "3333";
const port = Number(rawPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT must be a number from 1 to 65535.");
  process.exit(1);
}

const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const child = spawn(command, [
  "--filter",
  "@workspace/cms",
  "exec",
  "sanity",
  "dev",
  "--host",
  "0.0.0.0",
  "--port",
  String(port),
], {
  cwd: root,
  env: process.env,
  stdio: "inherit",
  shell: process.platform === "win32",
});

child.once("error", (error) => {
  console.error(`Could not start Sanity Studio: ${error.message}`);
  process.exitCode = 1;
});
child.once("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (child.pid && child.exitCode === null) child.kill(signal);
  });
}
