import { rmSync } from "node:fs";
import { resolve } from "node:path";

const userAgent = process.env.npm_config_user_agent ?? "";
if (!userAgent.startsWith("pnpm/")) {
  console.error("This workspace uses pnpm. Run `pnpm install` from the repository root.");
  process.exit(1);
}

for (const lockfile of ["package-lock.json", "yarn.lock"]) {
  rmSync(resolve(process.cwd(), lockfile), { force: true });
}
