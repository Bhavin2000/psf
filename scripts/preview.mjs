// npm run preview: builds the site and runs the finished version on this computer, with the local database and test
// payments. As fast as the real site, but code changes need a new run. `npm run preview -- --no-build` skips building.
import { spawnSync } from "node:child_process";

process.env.ALLOW_LOCAL_SERVICES ||= "true";
process.env.BETTER_AUTH_SECRET ||= "only-for-this-computer-never-for-the-real-site";
const next = (...args) => {
  const { status } = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", ...args], { stdio: "inherit" });
  if (status) process.exit(status);
};
if (!process.argv.includes("--no-build")) next("build");
next("start");
