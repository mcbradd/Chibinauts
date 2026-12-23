// Only the publisher and repository settings stay local. All other tracked paths come from GTFM_Party.
export const owned = [
  ".github",
  ".gitattributes",
  ".gitmodules",
  ".gitignore",
  ".npmrc",
  "AGENTS.md",
  "README.md",
  "vite.config.ts",
];
export const shared = [".", ...owned.map((path) => ":(exclude,icase,literal)" + path)];
