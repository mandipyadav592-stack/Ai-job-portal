import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const distDir = new URL("../dist/", import.meta.url);
const assetsDir = new URL("./assets/", distDir);
const indexPath = new URL("./index.html", distDir);

let html = readFileSync(indexPath, "utf8");

for (const file of readdirSync(assetsDir)) {
  const assetPath = join(fileURLToPath(assetsDir), file);
  const publicPath = `/assets/${file}`;
  const relativePath = `./assets/${file}`;

  if (file.endsWith(".css")) {
    const css = readFileSync(assetPath, "utf8");
    const linkPattern = new RegExp(
      `<link[^>]+href=["'](?:${escapeRegExp(publicPath)}|${escapeRegExp(relativePath)})["'][^>]*>`,
      "g",
    );
    html = html.replace(
      linkPattern,
      () => `<style data-inline="${basename(file)}">\n${css}\n</style>`,
    );
  }

  if (file.endsWith(".js")) {
    const js = readFileSync(assetPath, "utf8");
    const scriptPattern = new RegExp(
      `<script[^>]+src=["'](?:${escapeRegExp(publicPath)}|${escapeRegExp(relativePath)})["'][^>]*></script>`,
      "g",
    );
    html = html.replace(
      scriptPattern,
      () => `<script type="module" data-inline="${basename(file)}">\n${js}\n</script>`,
    );
  }
}

html = html.replace(/<link[^>]+rel=["']modulepreload["'][^>]*>\s*/g, "");
writeFileSync(indexPath, html);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
