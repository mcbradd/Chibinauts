// Chibinauts owns these overlays. All other tracked paths come from GTFM_Party.
export const owned = [
  ".github",
  ".gitattributes",
  ".gitmodules",
  ".gitignore",
  ".npmrc",
  "src/chibinauts/art/index.ts",
  "src/chibinauts/art/sound.ts",
  "src/chibinauts/art/style.css",
  "src/chibinauts/paint.ts",
  "src/chibinauts/product",
  "src/chibinauts/wheel.ts",
  "public/chibinauts/game.webmanifest",
  "scripts/chibinauts-check.mjs",
  "AGENTS.md",
  "README.md",
  "vite.config.ts",
];
export const shared = [".", ...owned.map((path) => ":(exclude,icase,literal)" + path)];
