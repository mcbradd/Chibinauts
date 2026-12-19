import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const url = process.env.LIVE_URL || "https://mcbradd.github.io/GTFM_Party/";
const build = JSON.parse(readFileSync("dist/build.json", "utf8"));
for (let attempt = 0; attempt < 24; attempt++) {
  try {
    const response = await fetch(`${url}build.json?t=${Date.now()}`, {
      signal: AbortSignal.timeout(5000),
    });
    const remote = await response.json();
    if (remote.sha === build.sha && remote.time === build.time) {
      const result = spawnSync(process.execPath, ["node_modules/@playwright/test/cli.js", "test"], {
        env: { ...process.env, LIVE_URL: url },
        stdio: "inherit",
      });
      process.exit(result.status ?? 1);
    }
  } catch (error) {
    console.warn(String(error));
  }
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
throw Error(`Timed out waiting for ${build.sha} at ${url}`);
