import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

copyFileSync(
  resolve(root, "src/styles/tokens.css"),
  resolve(distDir, "tokens.css"),
);

const tailwindBin = resolve(root, "node_modules/.bin/tailwindcss");
execFileSync(
  tailwindBin,
  [
    "-i",
    resolve(root, "src/styles/tokens.css"),
    "-o",
    resolve(distDir, "styles.css"),
    "--minify",
  ],
  { stdio: "inherit" },
);
