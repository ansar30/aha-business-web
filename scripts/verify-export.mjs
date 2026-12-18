import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}
const files = await walk(root);
const pages = files.filter((file) => file.endsWith(".html"));
const errors = [];
for (const file of pages) {
  const html = await readFile(file, "utf8");
  if (!html.includes("<title>")) errors.push(`${file}: missing title`);
  if (!html.includes('name="description"') && !file.endsWith("404.html"))
    errors.push(`${file}: missing description`);
  for (const match of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const href = decodeURIComponent(match[1]);
    if (href.startsWith("//")) continue;
    const relative = href.replace(/^\//, "");
    const target = path.resolve(
      root,
      relative.endsWith("/") || !path.extname(relative)
        ? path.join(relative, "index.html")
        : relative,
    );
    if (!target.startsWith(root + path.sep)) {
      errors.push(`Invalid path: ${href}`);
      continue;
    }
    try {
      await access(target);
    } catch {
      errors.push(`${path.relative(root, file)}: missing ${href}`);
    }
  }
}
for (const file of files.filter((f) => /\.(html|js|json|txt|xml)$/.test(f))) {
  const text = await readFile(file, "utf8");
  if (
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|re_[A-Za-z0-9]{32,}/.test(
      text,
    )
  )
    errors.push(`Possible secret: ${path.relative(root, file)}`);
}
if (
  !pages.length ||
  !files.some((f) => f.endsWith("sitemap.xml")) ||
  !files.some((f) => f.endsWith("robots.txt"))
)
  errors.push("Missing export artifacts");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Verified ${pages.length} HTML files, internal links, SEO artifacts and public secret patterns.`,
  );
