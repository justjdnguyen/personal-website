/**
 * Uploads originals, WebP thumbs, and meta.json for all trips (or one) to R2
 * with immutable Cache-Control headers and parallel uploads.
 *
 * Usage:
 *   node scripts/upload-r2.mjs                   # upload all missing files
 *   node scripts/upload-r2.mjs japan-2025        # upload one trip
 *   node scripts/upload-r2.mjs --update-headers  # backfill Cache-Control on existing R2 objects
 */
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  CopyObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONCURRENCY = 8;

const envPath = path.join(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const [key, ...rest] = line.split("=");
    if (key && rest.length) process.env[key.trim()] = rest.join("=").trim();
  }
}

const {
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
} = process.env;

if (
  !R2_ACCOUNT_ID ||
  !R2_ACCESS_KEY_ID ||
  !R2_SECRET_ACCESS_KEY ||
  !R2_BUCKET_NAME
) {
  console.error("Missing R2 env vars. Check .env.local");
  process.exit(1);
}

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const META_CACHE = "public, max-age=3600, stale-while-revalidate=86400";

const mimeOf = (f) => {
  const ext = path.extname(f).toLowerCase();
  if (ext === ".webp") return "image/webp";
  if (ext === ".json") return "application/json";
  if (ext === ".png") return "image/png";
  return "image/jpeg";
};

const cacheOf = (f) =>
  path.extname(f).toLowerCase() === ".json" ? META_CACHE : IMMUTABLE_CACHE;

async function mapLimit(items, limit, fn) {
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      await fn(items[idx], idx);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
}

async function backfillHeaders() {
  let token;
  const keys = [];
  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: R2_BUCKET_NAME,
        Prefix: "trips/",
        ContinuationToken: token,
      })
    );
    for (const obj of res.Contents ?? []) keys.push(obj.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);

  console.log(`Updating Cache-Control headers on ${keys.length} R2 objects...`);
  await mapLimit(keys, CONCURRENCY, async (key) => {
    await s3.send(
      new CopyObjectCommand({
        Bucket: R2_BUCKET_NAME,
        CopySource: `${R2_BUCKET_NAME}/${encodeURIComponent(key).replace(/%2F/g, "/")}`,
        Key: key,
        MetadataDirective: "REPLACE",
        ContentType: mimeOf(key),
        CacheControl: cacheOf(key),
      })
    );
    process.stdout.write(`  ✓ hdr  ${key}\n`);
  });
  console.log(`\nDone. Updated ${keys.length} objects.`);
}

if (process.argv.includes("--update-headers")) {
  await backfillHeaders();
  process.exit(0);
}

const tripsDir = path.join(__dirname, "../public/images/trips");
const targetTrip = process.argv[2];
const trips = targetTrip
  ? [targetTrip]
  : fs
      .readdirSync(tripsDir)
      .filter((d) => fs.statSync(path.join(tripsDir, d)).isDirectory());

async function exists(key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function upload({ localPath, r2Key, contentType, cacheControl }) {
  if (await exists(r2Key)) {
    process.stdout.write(`  skip  ${r2Key}\n`);
    return;
  }
  await s3.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: r2Key,
      Body: fs.readFileSync(localPath),
      ContentType: contentType,
      CacheControl: cacheControl,
    })
  );
  process.stdout.write(`  ✓ up   ${r2Key}\n`);
}

let total = 0;

for (const trip of trips) {
  const tripDir = path.join(tripsDir, trip);
  const thumbDir = path.join(tripDir, "thumbs");
  console.log(`\n${trip}`);

  if (!fs.existsSync(path.join(tripDir, "meta.json"))) {
    console.warn(`  ⚠ meta.json missing — run gen-thumbs.mjs first`);
    continue;
  }

  const jobs = [];

  for (const f of fs
    .readdirSync(tripDir)
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))) {
    jobs.push({
      localPath: path.join(tripDir, f),
      r2Key: `trips/${trip}/${f}`,
      contentType: mimeOf(f),
      cacheControl: IMMUTABLE_CACHE,
    });
  }

  if (fs.existsSync(thumbDir)) {
    for (const f of fs
      .readdirSync(thumbDir)
      .filter((f) => f.endsWith(".webp"))) {
      jobs.push({
        localPath: path.join(thumbDir, f),
        r2Key: `trips/${trip}/thumbs/${f}`,
        contentType: "image/webp",
        cacheControl: IMMUTABLE_CACHE,
      });
    }
  }

  jobs.push({
    localPath: path.join(tripDir, "meta.json"),
    r2Key: `trips/${trip}/meta.json`,
    contentType: "application/json",
    cacheControl: META_CACHE,
  });

  await mapLimit(jobs, CONCURRENCY, upload);
  total += jobs.length;
}

console.log(`\nDone. Processed ${total} files.`);
