import Link from "next/link";
import Navbar from "../../components/Navbar";
import TripGallery from "../../components/TripGallery";
import { getAllStaticTripIds, getTripMeta } from "../../lib/trips";
import { getTripPhotos } from "../../lib/photos";

export const revalidate = 3600;

export function generateStaticParams() {
  return getAllStaticTripIds().map((tripId) => ({ tripId }));
}

export async function generateMetadata({ params }) {
  const { tripId } = await params;
  const meta = getTripMeta(tripId);
  return {
    title: `${meta.name} (${meta.sub || "35mm"}) — Darkroom`,
    description: `35mm film photography from ${meta.name}.`,
  };
}

export default async function TripPage({ params }) {
  const { tripId } = await params;
  const meta = getTripMeta(tripId);
  const photos = await getTripPhotos(tripId);

  if (photos.length === 0) {
    return (
      <div className="min-h-dvh bg-[#0c0a08] text-white">
        <Navbar />
        <main
          id="main-content"
          className="pt-32 flex flex-col items-center justify-center gap-3 px-6"
        >
          <h1 className="font-display text-4xl text-white">No frames yet</h1>
          <p className="text-[#9e9890] text-[16px]">Check back soon.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0c0a08] text-white">
      <Navbar />
      <main
        id="main-content"
        className="pt-28 max-w-6xl mx-auto px-6 md:px-10 pb-28"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 enter-rise">
          <div>
            <h1 className="font-display text-[clamp(3.25rem,7.5vw,6rem)] leading-[0.94] tracking-[-0.02em] text-white mb-3">
              {meta.name}
            </h1>
            <p className="text-[17px] text-[#d4cfc8] tabular-nums">
              {meta.sub ? `${meta.sub} · ` : ""}
              {photos.length} frames on 35mm film
            </p>
          </div>
          <Link
            href="/photos/trips"
            className="min-h-[46px] px-5 inline-flex items-center gap-2 bg-[#181512] hover:bg-[#221e1a] text-white text-[15px] font-medium rounded-sm transition-colors"
          >
            ← All rolls
          </Link>
        </div>

        <TripGallery photos={photos} />
      </main>
    </div>
  );
}
