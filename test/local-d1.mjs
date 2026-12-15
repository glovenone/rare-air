import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url));
if (!["localhost", "127.0.0.1"].includes(new URL(process.env.TEST_URL || "http://127.0.0.1").hostname))
  throw new Error("Integration fixtures require a local server");

export function localD1(args, options) {
  if (!args.includes("--local") || args.includes("--remote"))
    throw new Error("Only local D1 fixtures may be modified");
  if (process.env.TEST_D1_PATH) args = [...args, "--persist-to", process.env.TEST_D1_PATH];
  return execFileSync(process.execPath, [cli, "d1", "execute", "DB", ...args], options);
}
