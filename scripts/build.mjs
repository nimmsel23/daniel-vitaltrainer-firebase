import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, "src");
const output = resolve(root, "dist-firebase");

// ChatGPT-Pakete (landingpage/, vitalos-public/) vor dem Copy nach src/ ziehen, falls Quellen da sind.
const imp = spawnSync(process.execPath, [resolve(import.meta.dirname, "import-gpt-packages.mjs")], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});
if (imp.status) process.exit(imp.status ?? 1);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });

for (const required of [
  "index.html",
  "vitalos.html",
  "vitalos/index.html",
  "landingpage/index.html",
  "styles.css",
  "app.js",
  "assets/hero.png",
]) {
  await stat(resolve(output, required));
}

console.log("Firebase build created in dist-firebase/");

// Alias-Pfade für /the-fire (Firebase: rewrite; Vercel: physische Kopie unter cleanUrls).
const theFireSrc = resolve(output, "produkte/the-fire");
for (const alias of ["the-fire", "angebote/the-fire", "angebot/the-fire"]) {
  const dest = resolve(output, alias);
  await rm(dest, { recursive: true, force: true });
  await cp(theFireSrc, dest, { recursive: true });
}

// Zweite Site daniel-nimmrichter (daniel-nimmrichter.at): Landingpage im Root.
const landingOut = resolve(root, "dist-landingpage");
await rm(landingOut, { recursive: true, force: true });
await cp(resolve(source, "landingpage"), landingOut, { recursive: true });
for (const page of ["index.html", "datenschutz/index.html", "impressum/index.html", "rechtliches/index.html", "angebot/index.html"]) {
  const file = resolve(landingOut, page);
  const html = await readFile(file, "utf8");
  await writeFile(file, html.replaceAll("https://daniel-vitaltrainer.web.app/landingpage/", "/"));
}

// Cloudflare Pages: Redirects/Headers (Firebase-Äquivalent für daniel-nimmrichter).
await writeFile(
  resolve(landingOut, "_redirects"),
  [
    "/angebot/the-fire https://vitalos.at/the-fire 301",
    "/angebot/the-fire/* https://vitalos.at/the-fire 301",
    "",
  ].join("\n"),
);
await writeFile(
  resolve(landingOut, "_headers"),
  [
    "/*.png",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*.jpg",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*.jpeg",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*.webp",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*.svg",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*.woff2",
    "  Cache-Control: public,max-age=31536000,immutable",
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "",
  ].join("\n"),
);
console.log("Landingpage build created in dist-landingpage/");
