export const R2_BASE =
  process.env.NEXT_PUBLIC_R2_URL || "https://images.jimmynguyen.dev";

export const TRIPS = [
  {
    id: "yosemite-2026",
    name: "Yosemite",
    sub: "Jun 2026",
    fullSub: "June 2026",
    path: "/photos/trips/yosemite-2026",
    date: { year: 2026, month: 6 },
    r2Ids: ["yosemite-2026"],
    coverPath: "trips/yosemite-2026/thumbs/1-0879081_0879081-R1-026-11A.webp",
  },
  {
    id: "vietnam-2026",
    name: "Vietnam",
    sub: "Jan 2026",
    fullSub: "January 2026",
    path: "/photos/trips/vietnam-2026",
    date: { year: 2026, month: 1 },
    r2Ids: ["vietnam-2026"],
    coverPath: "trips/vietnam-2026/thumbs/1-0884889_0884889-R2-008-2A.webp",
  },
  {
    id: "sydney-2025",
    name: "Sydney",
    sub: "Nov 2025",
    fullSub: "November 2025",
    path: "/photos/trips/sydney-2025",
    date: { year: 2025, month: 11 },
    r2Ids: ["sydney-2025"],
    coverPath: "trips/sydney-2025/thumbs/0388383_0388383-R1-005-1.webp",
  },
  {
    id: "melbourne-2025",
    name: "Melbourne",
    sub: "Nov 2025",
    fullSub: "November 2025",
    path: "/photos/trips/melbourne-2025",
    date: { year: 2025, month: 11 },
    r2Ids: ["melbourne-2025"],
    coverPath: "trips/melbourne-2025/thumbs/0388383_0388383-R2-056-26A.webp",
  },
  {
    id: "sf-2025",
    name: "San Francisco",
    sub: "Sep 2025",
    fullSub: "September 2025",
    path: "/photos/trips/sf-2025",
    date: { year: 2025, month: 9 },
    r2Ids: ["sf-2025"],
    coverPath: "trips/sf-2025/thumbs/0388383_0388383-R2-042-19A.webp",
  },
  {
    id: "austin-2025",
    name: "Austin",
    sub: "2025–2026",
    fullSub: "May 2025 – 2026",
    path: "/photos/trips/austin-2025",
    date: { year: 2025, month: 5 },
    r2Ids: ["austin-2025"],
    coverPath: "trips/austin-2025/thumbs/0388383_0388383-R2-004-0A.webp",
  },
  {
    id: "japan-2025",
    name: "Japan",
    sub: "Apr 2025",
    fullSub: "April 2025",
    path: "/photos/trips/japan-2025",
    date: { year: 2025, month: 4 },
    r2Ids: ["japan-2025"],
    coverPath: "trips/japan-2025/thumbs/1-0704401-R2-032-14A.webp",
    coverV: 2,
  },
  {
    id: "loveland-2025",
    name: "Loveland",
    sub: "Feb–Apr 2025",
    fullSub: "Feb–Apr 2025",
    path: "/photos/trips/loveland-2025",
    date: { year: 2025, month: 4 },
    r2Ids: ["loveland-feb-2025", "loveland-mar-2025", "loveland-apr-2025"],
    coverPath: "trips/loveland-apr-2025/thumbs/1-0704401-R5-071-34.webp",
    coverV: 2,
  },
];

export const EXTRA_TRIP_META = {
  "loveland-apr-2025": { name: "Loveland", fullSub: "April 2025", r2Ids: ["loveland-apr-2025"] },
  "loveland-mar-2025": { name: "Loveland", fullSub: "March 2025", r2Ids: ["loveland-mar-2025"] },
  "loveland-feb-2025": { name: "Loveland", fullSub: "February 2025", r2Ids: ["loveland-feb-2025"] },
};

export const SORTED_TRIPS = [...TRIPS].sort((a, b) => {
  if (b.date.year !== a.date.year) return b.date.year - a.date.year;
  return b.date.month - a.date.month;
});

export function getTripCoverUrl(trip) {
  const qs = trip.coverV ? `?v=${trip.coverV}` : "";
  return `${R2_BASE}/${trip.coverPath}${qs}`;
}

export function getTripOrigCoverUrl(trip) {
  const origPath = trip.coverPath
    .replace("/thumbs/", "/")
    .replace(/\.webp$/i, ".jpg");
  const qs = trip.coverV ? `?v=${trip.coverV}` : "";
  return `${R2_BASE}/${origPath}${qs}`;
}

export function getTripMeta(tripId) {
  const found = TRIPS.find((t) => t.id === tripId);
  if (found) {
    return { name: found.name, sub: found.fullSub, r2Ids: found.r2Ids };
  }
  const extra = EXTRA_TRIP_META[tripId];
  if (extra) {
    return { name: extra.name, sub: extra.fullSub, r2Ids: extra.r2Ids };
  }
  return { name: tripId, sub: "", r2Ids: [tripId] };
}

export function getAllStaticTripIds() {
  return [...TRIPS.map((t) => t.id), ...Object.keys(EXTRA_TRIP_META)];
}
