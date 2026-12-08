import fs from "fs";
import path from "path";
import { R2_BASE, TRIPS, getTripMeta } from "./trips";

// Bump when overwriting existing R2 meta.json files so Cloudflare Edge fetches fresh metadata
const META_VERSION = 2;

async function getPhotosFromR2(r2Id) {
  const metaUrl = `${R2_BASE}/trips/${r2Id}/meta.json?v=${META_VERSION}`;
  const res = await fetch(metaUrl, { next: { revalidate: 3600 } });
  if (!res.ok) return [];

  const meta = await res.json();
  return Object.entries(meta).map(([key, { width, height, lqip, v }], index) => {
    const file = `${key}.jpg`;
    const qs = v ? `?v=${v}` : "";
    return {
      id: index + 1,
      src: `${R2_BASE}/trips/${r2Id}/${file}${qs}`,
      thumb: `${R2_BASE}/trips/${r2Id}/thumbs/${key}.webp${qs}`,
      alt: key,
      width: width ?? null,
      height: height ?? null,
      lqip: lqip ?? null,
    };
  });
}

async function getPhotosFromLocal(tripId) {
  const tripDir = path.join(process.cwd(), "public", "images", "trips", tripId);
  const thumbDir = path.join(tripDir, "thumbs");
  const metaPath = path.join(tripDir, "meta.json");

  if (!fs.existsSync(tripDir)) return null;

  const files = fs
    .readdirSync(tripDir)
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))
    .sort();

  const meta = fs.existsSync(metaPath)
    ? JSON.parse(fs.readFileSync(metaPath, "utf8"))
    : {};

  let sharpMod = null;

  return Promise.all(
    files.map(async (file, index) => {
      const key = path.parse(file).name;
      const thumbName = `${key}.webp`;
      const hasThumb = fs.existsSync(path.join(thumbDir, thumbName));
      const cached = meta[key];

      let width = cached?.width ?? null;
      let height = cached?.height ?? null;
      const lqip = cached?.lqip ?? null;

      if (!width || !height) {
        try {
          if (!sharpMod) sharpMod = (await import("sharp")).default;
          const m = await sharpMod(path.join(tripDir, file)).metadata();
          width = m.width;
          height = m.height;
        } catch {}
      }

      return {
        id: index + 1,
        src: `/images/trips/${tripId}/${file}`,
        thumb: hasThumb
          ? `/images/trips/${tripId}/thumbs/${thumbName}`
          : `/images/trips/${tripId}/${file}`,
        alt: key,
        width,
        height,
        lqip,
      };
    })
  );
}

export async function getPhotosForIds(ids) {
  const useR2 = Boolean(process.env.NEXT_PUBLIC_R2_URL);

  const lists = await Promise.all(
    ids.map(async (id) => {
      try {
        if (!useR2) {
          const local = await getPhotosFromLocal(id);
          if (local !== null) return local;
        }
        return await getPhotosFromR2(id);
      } catch {
        return [];
      }
    })
  );

  return lists.flat().map((p, i) => ({
    ...p,
    id: i + 1,
    lqip: i < 24 ? p.lqip : null,
  }));
}

export async function getTripPhotos(tripId) {
  const { r2Ids } = getTripMeta(tripId);
  return getPhotosForIds(r2Ids);
}

export async function getAllTripCounts() {
  const entries = await Promise.all(
    TRIPS.map(async (trip) => {
      const photos = await getPhotosForIds(trip.r2Ids);
      return [trip.id, photos.length];
    })
  );
  return Object.fromEntries(entries);
}

export async function getAllTripSummaries() {
  const entries = await Promise.all(
    TRIPS.map(async (trip) => {
      const photos = await getPhotosForIds(trip.r2Ids);
      const coverStem = trip.coverPath.split("/").pop()?.replace(/\.[^.]+$/, "");
      const coverPhoto =
        photos.find((p) => p.alt === coverStem) || photos[0] || null;
      const coverAspect =
        coverPhoto?.width && coverPhoto?.height
          ? coverPhoto.width / coverPhoto.height
          : 1.5;
      return [trip.id, { count: photos.length, coverAspect }];
    })
  );
  return Object.fromEntries(entries);
}
