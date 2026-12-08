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
    title: `${meta.name} (${meta.sub || "Film"}) — Jimmy Nguyen`,
    description: `Film photography from ${meta.name}.`,
  };
}

export default async function TripPage({ params }) {
  const { tripId } = await params;
  const meta = getTripMeta(tripId);
  const photos = await getTripPhotos(tripId);

  if (photos.length === 0) {
    return (
      <div className="min-h-dvh bg-white">
        <Navbar />
        <div className="pt-28 flex flex-col items-center justify-center gap-3">
          <p className="font-cormorant text-3xl text-[#0D0D0D]">
            No photos yet.
          </p>
          <p className="font-outfit text-stone-500 text-sm">Check back soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-white">
      <Navbar />
      <div className="pt-28 max-w-6xl mx-auto px-6 pb-28">
        {/* Header */}
        <div className="mb-14 fade-up">
          <Link
            href="/photos/trips"
            className="group inline-flex items-center gap-2 font-outfit text-sm text-stone-500 hover:text-[#0D0D0D] transition-colors mb-6"
          >
            <svg
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M13 7H1M6 2L1 7l5 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            All trips
          </Link>
          <div>
            {meta.sub && (
              <p className="font-outfit text-xs tracking-[0.22em] uppercase text-stone-500 mb-2">
                {meta.sub}
              </p>
            )}
            <h1 className="font-cormorant font-light text-6xl text-[#0D0D0D]">
              {meta.name}
              <span className="font-semibold italic">.</span>
            </h1>
            <p className="font-outfit text-sm text-stone-500 mt-2 tabular-nums">
              {photos.length} photos
            </p>
          </div>
        </div>

        <TripGallery photos={photos} />
      </div>
    </div>
  );
}
