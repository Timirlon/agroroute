import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
for (const mode of ["baseline", "optimized"]) {
  const root = "dist/" + mode + "/";
  const manifest = JSON.parse(
    readFileSync(root + ".vite/manifest.json", "utf8"),
  );
  for (const route of ["shell", "history"]) {
    const seen = new Set();
    function visit(key) {
      if (seen.has(key)) return;
      seen.add(key);
      manifest[key].imports?.forEach(visit);
    }
    visit("index.html");
    if (route === "history")
      Object.keys(manifest)
        .filter((k) => k.endsWith("/History.tsx"))
        .forEach(visit);
    const files = [...seen].map((k) => manifest[k].file);
    const buffers = files.map((f) => readFileSync(root + f));
    console.log(
      mode,
      route,
      files,
      buffers.reduce((n, b) => n + b.length, 0),
      buffers.reduce((n, b) => n + gzipSync(b).length, 0),
    );
  }
}
