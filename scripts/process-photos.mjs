// Turns phone photos into web-ready files in public/photos (AVIF + JPEG fallback).
// Usage: node scripts/process-photos.mjs <folder with photos> [name=file ...]
// e.g.   node scripts/process-photos.mjs ~/Pictures/dropins spike-nation=IMG_1.jpg
// - Fixes phone rotation, removes metadata (incl. GPS location), caps the width at 900px.
// - Never upscales. Add each new photo to src/lib/photos.ts (alt text + focal point).
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [dir, ...pairs] = process.argv.slice(2);
if (!dir || pairs.length === 0) {
  console.error("Usage: node scripts/process-photos.mjs <folder> name=file.jpg [name=file.jpg ...]");
  process.exit(1);
}
const out = path.resolve("public/photos");
await mkdir(out, { recursive: true });

for (const pair of pairs) {
  const [name, file] = pair.split("=");
  const input = sharp(path.join(dir, file)).rotate().resize({ width: 900, withoutEnlargement: true });
  const meta = await input.clone().jpeg().toBuffer({ resolveWithObject: true });
  await input.clone().avif({ quality: 72 }).toFile(path.join(out, `${name}.avif`));
  await input.clone().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
  console.log(`${name}: ${meta.info.width}x${meta.info.height}`);
}
