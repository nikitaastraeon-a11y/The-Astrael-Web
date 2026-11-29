// Vercel build entry: picks the Vite mode (and so the .env.<mode> file) from the
// git branch being deployed.  main → production · qa → qa · anything else → development
import { execSync } from "node:child_process";

const branch = process.env.VERCEL_GIT_COMMIT_REF || "";
const mode = branch === "main" ? "production" : branch === "qa" ? "qa" : "development";

console.log(`[vercel-build] branch="${branch || "(unknown)"}" → mode=${mode}`);
execSync(`npx vite build --mode ${mode}`, { stdio: "inherit" });
