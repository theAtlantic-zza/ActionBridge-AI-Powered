import { spawnSync } from "node:child_process";
import { cp, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const build = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_PAGES_BUILD: "true" },
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

// Serve PDF.js assets from the project site, including maps for Chinese PDFs.
const pdfjs = dirname(require.resolve("pdfjs-dist/package.json"));
const destination = "out/pdfjs";
await mkdir(destination, { recursive: true });
await cp(join(pdfjs, "legacy/build/pdf.worker.min.mjs"), join(destination, "pdf.worker.min.mjs"));
for (const asset of ["cmaps", "standard_fonts", "wasm", "LICENSE"]) {
  await cp(join(pdfjs, asset), join(destination, asset), { recursive: true });
}
await writeFile("out/.nojekyll", "");
