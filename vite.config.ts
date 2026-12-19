import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

const builtAt = new Date();
const buildNumber = process.env.GITHUB_RUN_NUMBER
  ? `${process.env.GITHUB_RUN_NUMBER}.${process.env.GITHUB_RUN_ATTEMPT ?? "1"}`
  : `local.${builtAt.getTime()}`;
const build = {
  upstream: readFileSync(".github/release/upstream", "utf8").trim(),
  version: `${pkg.version}+${buildNumber}`,
  sha:
    process.env.PRODUCT_SHA ||
    execSync("git rev-parse --verify HEAD || echo local", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim(),
  time: builtAt.toISOString(),
};
export default defineConfig({
  base: "/Chibinauts/",
  define: { __BUILD__: JSON.stringify(build) },
  build: { chunkSizeWarningLimit: 1800 },
  plugins: [
    {
      name: "build-info",
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "build.json", source: JSON.stringify(build) });
      },
    },
  ],
});
