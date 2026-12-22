import { readFileSync } from "node:fs";
import { gameConfig } from "./vite.shared.ts";

export default gameConfig({
  product: "Chibinauts",
  upstream: readFileSync(".github/release/upstream", "utf8").trim(),
  sha: process.env.PRODUCT_SHA,
  adapter: "/src/chibinauts/product/adapter.ts",
  featureUrl: "?features",
});
