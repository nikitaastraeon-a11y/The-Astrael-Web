// Runs a command with the variables from .env.<mode> loaded, so qa and development builds
// can be made on any machine: `node scripts/with-env.mjs qa next build`.
// Variables already in the shell win, as with Next's own env files (and .env.local still applies).
import { spawn } from "node:child_process";
import fs from "node:fs";

const [mode, ...command] = process.argv.slice(2);
if (!mode || !command.length) { console.error("usage: with-env.mjs <mode> <command...>"); process.exit(1); }

const env = { ...process.env };
const load = (file) => {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !(match[1] in env)) env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
  }
};
load(`.env.${mode}.local`);
load(".env.local");
load(`.env.${mode}`);

const child = spawn(command[0], command.slice(1), { stdio: "inherit", env, shell: process.platform === "win32" });
child.on("exit", (code) => process.exit(code ?? 1));
