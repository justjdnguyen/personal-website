"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SORTED_TRIPS } from "../lib/trips";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [tripsOpen, setTripsOpen] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openTrips = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setTripsOpen(true);
  };

  const closeTripsSoon = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setTripsOpen(false), 180);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 border-b border-stone-100 transition-colors duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-md" : "bg-white/85 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Back to portfolio */}
        <Link
          href="/"
          className="group flex items-center gap-2 text-stone-500 hover:text-[#0D0D0D] transition-colors"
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
          <span className="font-outfit text-sm tracking-wide">Portfolio</span>
        </Link>

        {/* Center logo */}
        <Link href="/photos" className="absolute left-1/2 -translate-x-1/2">
          <span className="font-cormorant text-xl font-light tracking-widest text-[#0D0D0D] uppercase">
            Film
          </span>
        </Link>

        {/* Trips dropdown */}
        <div
          className="relative"
          onMouseEnter={openTrips}
          onMouseLeave={closeTripsSoon}
        >
          <button
            type="button"
            aria-expanded={tripsOpen}
            aria-haspopup="menu"
            onClick={() => setTripsOpen((o) => !o)}
            className="flex items-center gap-1.5 font-outfit text-sm text-stone-500 hover:text-[#0D0D0D] transition-colors"
          >
            Trips
            <svg
              className={`w-3 h-3 transition-transform duration-200 ${
                tripsOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 4l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {tripsOpen && (
            <div
              role="menu"
              className="absolute top-full right-0 mt-3 w-52 bg-white border border-stone-100 rounded-xl shadow-xl overflow-hidden"
              onMouseEnter={openTrips}
              onMouseLeave={closeTripsSoon}
            >
              <Link
                href="/photos/trips"
                onClick={() => setTripsOpen(false)}
                className="block px-5 py-3 font-outfit text-xs tracking-[0.15em] uppercase text-stone-500 hover:text-[#0D0D0D] hover:bg-stone-50 transition-colors border-b border-stone-100"
              >
                All Trips
              </Link>
              {SORTED_TRIPS.map((trip) => (
                <Link
                  key={trip.id}
                  href={trip.path}
                  onClick={() => setTripsOpen(false)}
                  className={`block px-5 py-3 font-outfit text-sm hover:bg-stone-50 transition-colors ${
                    pathname === trip.path
                      ? "text-[#0D0D0D] font-medium"
                      : "text-stone-500 hover:text-[#0D0D0D]"
                  }`}
                >
                  {trip.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
