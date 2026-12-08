import Link from "next/link";
import Navbar from "./components/Navbar";
import TripCarousel from "./components/TripCarousel";
import { TRIPS, getTripCoverUrl } from "./lib/trips";

export const metadata = {
  title: "Film Photography — Jimmy Nguyen",
  description: "35mm film photography rolls from Sydney, Melbourne, San Francisco, Austin, Japan, and Loveland.",
};

export default function PhotosPage() {
  const trips = TRIPS.map((trip) => ({
    ...trip,
    cover: getTripCoverUrl(trip),
  }));

  return (
    <div className="min-h-dvh bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 max-w-6xl mx-auto px-6">
        <div className="fade-up">
          <p className="font-outfit text-xs tracking-[0.22em] uppercase text-stone-500 mb-5">
            Film Photography
          </p>
          <h1 className="font-cormorant font-light text-[clamp(3.5rem,10vw,7rem)] leading-[0.9] tracking-tight text-[#0D0D0D] mb-6">
            Captured
            <br />
            <span className="font-semibold italic">on film.</span>
          </h1>
          <p className="font-outfit text-stone-600 text-lg max-w-md mb-10">
            Recently got my hands on a film camera. Here&apos;s what I&apos;ve
            been capturing.
          </p>
          <Link
            href="/photos/trips"
            className="group inline-flex items-center gap-2 font-outfit text-sm text-[#0D0D0D] border-b border-[#0D0D0D] pb-0.5 transition-transform duration-200 hover:translate-x-1"
          >
            View all trips
            <svg
              className="w-3.5 h-3.5"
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
      </section>

      <TripCarousel trips={trips} />
    </div>
  );
}
