"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";

export default function TripCarousel({ trips }) {
  const scrollRef = useRef(null);
  const hoverDirRef = useRef(0);
  const rafRef = useRef(null);
  const lastTRef = useRef(0);
  const vRef = useRef(0);

  const MAX_V = 650;
  const ACCEL = 2600;

  const step = (t) => {
    const el = scrollRef.current;
    const dir = hoverDirRef.current;
    if (!el || dir === 0) return;

    const lastT = lastTRef.current || t;
    const dt = Math.min(0.032, (t - lastT) / 1000);
    lastTRef.current = t;

    const targetV = dir * MAX_V;
    const dv = Math.sign(targetV - vRef.current) * ACCEL * dt;
    if (Math.abs(targetV - vRef.current) <= Math.abs(dv)) vRef.current = targetV;
    else vRef.current += dv;

    if (dir < 0 && el.scrollLeft <= 0) return;
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth) return;

    el.scrollBy({ left: vRef.current * dt, behavior: "auto" });
    rafRef.current = requestAnimationFrame(step);
  };

  const startHoverScroll = (dir) => {
    hoverDirRef.current = dir;
    if (rafRef.current == null) {
      lastTRef.current = 0;
      rafRef.current = requestAnimationFrame(step);
    }
  };

  const stopHoverScroll = () => {
    hoverDirRef.current = 0;
    vRef.current = 0;
    lastTRef.current = 0;
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  useEffect(() => () => stopHoverScroll(), []);

  return (
    <section className="relative pb-28">
      {/* Hover zones (desktop) */}
      <div
        className="hidden md:block absolute left-0 top-0 bottom-0 w-16 z-20"
        onMouseEnter={() => startHoverScroll(-1)}
        onMouseLeave={stopHoverScroll}
      />
      <div
        className="hidden md:block absolute right-0 top-0 bottom-0 w-16 z-20"
        onMouseEnter={() => startHoverScroll(1)}
        onMouseLeave={stopHoverScroll}
      />
      {/* Fade-off gradient on the right */}
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-40 z-10 bg-gradient-to-l from-white to-transparent" />

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pl-6 md:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-16 md:pr-40 pb-4 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {trips.map((trip, i) => (
          <div
            key={trip.id}
            className="flex-shrink-0 w-60 md:w-72 fade-up"
            style={{ animationDelay: `${Math.min(i * 60, 240)}ms` }}
          >
            <Link href={trip.path} className="group block">
              <div className="relative h-96 overflow-hidden rounded-2xl bg-stone-100 mb-4">
                <Image
                  src={trip.cover}
                  alt={trip.name}
                  fill
                  priority={i < 3}
                  fetchPriority={i < 2 ? "high" : "auto"}
                  quality={78}
                  decoding="async"
                  className="object-cover transition-[transform,filter] duration-500 group-hover:scale-105 grayscale group-hover:grayscale-0"
                  sizes="(max-width: 768px) 240px, 288px"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-500" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-cormorant text-xl font-semibold text-[#0D0D0D]">
                  {trip.name}
                </span>
                <span className="font-outfit text-xs text-stone-500">
                  {trip.sub}
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
