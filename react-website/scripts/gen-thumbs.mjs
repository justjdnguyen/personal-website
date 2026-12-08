/**
 * Generates WebP thumbnails + base64 LQIP blur placeholders for all trips.
 * Outputs a JSON sidecar file per trip: public/images/trips/[id]/meta.json
 *
 * Usage:
 *   node scripts/gen-thumbs.mjs              # all trips
 *   node scripts/gen-thumbs.mjs japan-2025   # one trip
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tripsDir = path.join(__dirname, "../public/images/trips");
const THUMB_WIDTH = 640;
const THUMB_QUALITY = 75;
const LQIP_WIDTH = 16;
const CONCURRENCY = 6;

const targetTrip = process.argv[2];
const trips = targetTrip
  ? [targetTrip]
  : fs.readdirSync(tripsDir).filter((d) =>
      fs.statSync(path.join(tripsDir, d)).isDirectory()
    );

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
  return results;
}

for (const trip of trips) {
  const tripDir = path.join(tripsDir, trip);
  const thumbDir = path.join(tripDir, "thumbs");
  if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir);

  const files = fs
    .readdirSync(tripDir)
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))
    .sort();

  console.log(`\n${trip}: ${files.length} images`);

  const entries = await mapLimit(files, CONCURRENCY, async (file) => {
    const srcPath = path.join(tripDir, file);
    const key = path.parse(file).name;
    const thumbPath = path.join(thumbDir, `${key}.webp`);

    const img = sharp(srcPath).rotate();
    const { width, height } = await img.metadata();

    if (!fs.existsSync(thumbPath)) {
      await img
        .clone()
        .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
        .webp({ quality: THUMB_QUALITY, effort: 5 })
        .toFile(thumbPath);
      process.stdout.write(`  ✓ thumb  ${file}\n`);
    }

    const lqipBuf = await img
      .clone()
      .resize({ width: LQIP_WIDTH })
      .webp({ quality: 20 })
      .toBuffer();
    const lqip = `data:image/webp;base64,${lqipBuf.toString("base64")}`;

    return [key, { width, height, lqip }];
  });

  const meta = Object.fromEntries(entries);
  const metaPath = path.join(tripDir, "meta.json");
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  console.log(`  → wrote meta.json (${files.length} entries)`);
}

console.log("\nDone.");
