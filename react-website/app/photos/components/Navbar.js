"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SORTED_TRIPS } from "../lib/trips";

export default function Navbar() {
  const pathname = usePathname();
  const [tripsOpen, setTripsOpen] = useState(false);
  const closeTimerRef = useRef(null);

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
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0c0a08]">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-[68px] flex items-center justify-between">
        {/* Back to portfolio */}
        <Link
          href="/"
          className="group min-h-[44px] inline-flex items-center gap-2 text-[#9e9890] hover:text-white transition-colors"
        >
          <span
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          >
            ←
          </span>
          <span className="text-[15px] font-sans">Portfolio</span>
        </Link>

        {/* Center link */}
        <Link
          href="/photos"
          className="min-h-[44px] inline-flex items-center gap-2 text-white hover:opacity-85 transition-opacity"
        >
          <span
            className="w-2 h-2 rounded-full bg-[#d93829]"
            aria-hidden="true"
          />
          <span className="font-display text-[22px] leading-none">
            Darkroom
          </span>
        </Link>

        {/* Rolls dropdown */}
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
            className="min-h-[44px] inline-flex items-center gap-1.5 text-[15px] font-sans text-[#9e9890] hover:text-white transition-colors"
          >
            Rolls
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                tripsOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 4l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {tripsOpen && (
            <div
              role="menu"
              className="absolute top-full right-0 mt-2 w-56 bg-[#1e1a16] rounded-sm overflow-hidden py-1"
              onMouseEnter={openTrips}
              onMouseLeave={closeTripsSoon}
            >
              <Link
                href="/photos/trips"
                onClick={() => setTripsOpen(false)}
                className="block px-5 py-3 text-[14px] font-medium text-[#c9a45a] hover:bg-[#221e1a] transition-colors"
              >
                All rolls
              </Link>
              {SORTED_TRIPS.map((trip) => (
                <Link
                  key={trip.id}
                  href={trip.path}
                  onClick={() => setTripsOpen(false)}
                  className={`block px-5 py-2.5 text-[14px] hover:bg-[#221e1a] transition-colors ${
                    pathname === trip.path
                      ? "text-white font-medium"
                      : "text-[#b5afa8] hover:text-white"
                  }`}
                >
                  {trip.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
