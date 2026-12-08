import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import { SORTED_TRIPS, getTripCoverUrl } from "../lib/trips";
import { getAllTripCounts } from "../lib/photos";

export const revalidate = 3600;

export const metadata = {
  title: "All Trips — Film Photography",
  description: "Every 35mm film roll by location and date.",
};

export default async function TripsPage() {
  const counts = await getAllTripCounts();

  return (
    <div className="min-h-dvh bg-white">
      <Navbar />

      <div className="pt-32 max-w-6xl mx-auto px-6 pb-28">
        <div className="mb-16 fade-up">
          <p className="font-outfit text-xs tracking-[0.22em] uppercase text-stone-500 mb-4">
            All Trips
          </p>
          <h1 className="font-cormorant font-light text-6xl text-[#0D0D0D]">
            The <span className="font-semibold italic">roll.</span>
          </h1>
        </div>

        <div className="space-y-0">
          {SORTED_TRIPS.map((trip, i) => {
            const count = counts[trip.id];
            return (
              <div
                key={trip.id}
                className="fade-up"
                style={{ animationDelay: `${Math.min(i * 50, 250)}ms` }}
              >
                <Link
                  href={trip.path}
                  className="group flex items-center justify-between border-t border-stone-100 py-7 hover:pl-2 transition-[padding] duration-300"
                >
                  <div className="flex items-center gap-8">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                      <Image
                        src={getTripCoverUrl(trip)}
                        alt=""
                        fill
                        priority={i < 4}
                        quality={75}
                        decoding="async"
                        className="object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-500"
                        sizes="64px"
                      />
                    </div>
                    <div>
                      <h2 className="font-cormorant text-2xl font-semibold text-[#0D0D0D] leading-tight">
                        {trip.name}
                      </h2>
                      <p className="font-outfit text-sm text-stone-500 mt-0.5 tabular-nums">
                        {trip.sub}
                        {count > 0 ? ` · ${count} photos` : ""}
                      </p>
                    </div>
                  </div>

                  <svg
                    className="w-5 h-5 text-stone-400 group-hover:text-[#0D0D0D] group-hover:translate-x-1 transition-[color,transform] duration-300"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 7h12M8 2l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            );
          })}
          <div className="border-t border-stone-100" />
        </div>
      </div>
    </div>
  );
}
