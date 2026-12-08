import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import { SORTED_TRIPS, getTripCoverUrl } from "../lib/trips";
import { getAllTripCounts } from "../lib/photos";

export const revalidate = 3600;

export const metadata = {
  title: "All Rolls — Darkroom by Jimmy Nguyen",
  description: "Every 35mm film roll by location and date.",
};

export default async function TripsPage() {
  const counts = await getAllTripCounts();
  const totalPhotos = Object.values(counts).reduce((s, n) => s + n, 0);

  return (
    <div className="min-h-dvh bg-[#0c0a08] text-white">
      <Navbar />

      <main
        id="main-content"
        className="pt-28 max-w-6xl mx-auto px-6 md:px-10 pb-28"
      >
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 enter-rise">
          <div>
            <h1 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.94] tracking-[-0.02em] text-white mb-4">
              All film rolls
            </h1>
            <p className="text-[17px] leading-[1.55] text-[#d4cfc8] max-w-lg">
              Six rolls from 2025 ({totalPhotos} frames total), scanned and
              served directly in AVIF.
            </p>
          </div>
          <Link
            href="/photos"
            className="min-h-[46px] px-5 inline-flex items-center gap-2 bg-[#181512] hover:bg-[#221e1a] text-white text-[15px] font-medium rounded-sm transition-colors"
          >
            ← Back to 3D darkroom
          </Link>
        </div>

        <div className="space-y-4">
          {SORTED_TRIPS.map((trip, i) => {
            const count = counts[trip.id];
            return (
              <div
                key={trip.id}
                className="enter-rise"
                style={{ animationDelay: `${Math.min(i * 55, 275)}ms` }}
              >
                <Link
                  href={trip.path}
                  className="group flex items-center justify-between gap-6 bg-[#181512] hover:bg-[#221e1a] p-4 md:p-5 transition-colors duration-200"
                >
                  <div className="flex items-center gap-5 md:gap-7">
                    <div className="relative w-24 h-16 md:w-32 md:h-20 overflow-hidden bg-[#0c0a08] flex-shrink-0">
                      <Image
                        src={getTripCoverUrl(trip)}
                        alt={`${trip.name} roll cover`}
                        fill
                        priority={i < 4}
                        quality={78}
                        decoding="async"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="128px"
                      />
                    </div>
                    <div>
                      <h2 className="font-display text-[26px] md:text-[32px] leading-tight text-white">
                        {trip.name}
                      </h2>
                      <p className="text-[15px] text-[#9e9890] mt-1 tabular-nums">
                        {trip.fullSub}
                        {count > 0 ? ` · ${count} frames` : ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className="text-[#c9a45a] text-[18px] pr-2 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
