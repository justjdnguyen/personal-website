"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Reveal from "../../components/Reveal";

const DarkroomCanvas = dynamic(() => import("./DarkroomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#090505] flex items-center justify-center text-[14px] text-[#9e8682]">
      Warming up the safelight…
    </div>
  ),
});

export default function DarkroomExperience({ trips, totalPhotos }) {
  const router = useRouter();
  const [workLight, setWorkLight] = useState(false);
  const [hoveredTrip, setHoveredTrip] = useState(null);

  return (
    <div className={workLight ? "worklight-active" : ""}>
      {/* Hero header + controls */}
      <section className="pt-28 pb-8 max-w-6xl mx-auto px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="enter-rise">
            <h1 className="font-display text-[clamp(3rem,7.2vw,5.75rem)] leading-[0.94] tracking-[-0.02em] text-white mb-4">
              The darkroom
            </h1>
            <p className="text-[17px] leading-[1.55] text-[#d4cfc8] max-w-xl">
              {totalPhotos} frames shot on 35mm across six trips. Move across
              the hanging prints to inspect them in color, or flip the work
              light on.
            </p>
          </div>

          <div
            className="enter-rise flex flex-wrap items-center gap-3"
            style={{ animationDelay: "100ms" }}
          >
            <button
              type="button"
              onClick={() => setWorkLight((w) => !w)}
              aria-pressed={workLight}
              className="min-h-[46px] px-5 inline-flex items-center gap-2.5 bg-[#181512] hover:bg-[#221e1a] text-white text-[15px] font-medium rounded-sm transition-colors"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  workLight ? "bg-[#c9a45a]" : "bg-[#d93829]"
                }`}
                aria-hidden="true"
              />
              {workLight ? "Work light on" : "Safelight on"}
            </button>
            <Link
              href="/photos/trips"
              className="min-h-[46px] px-5 inline-flex items-center gap-2 bg-[#c9a45a] text-[#0c0a08] text-[15px] font-medium rounded-sm hover:bg-[#d6b36b] transition-colors"
            >
              All rolls
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive 3D Red-Safelight Darkroom Stage */}
      <section
        aria-label="Interactive 3D darkroom"
        className="max-w-6xl mx-auto px-6 md:px-10 pb-24"
      >
        <div className="relative w-full h-[380px] sm:h-[460px] md:h-[540px] overflow-hidden bg-[#090505]">
          <DarkroomCanvas
            trips={trips}
            workLight={workLight}
            onHoverTrip={setHoveredTrip}
            onSelectTrip={(trip) => router.push(trip.path)}
          />

          {/* Live HUD strip anchored to bottom of stage */}
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[14px]">
            <div className="bg-[#0c0a08]/85 px-3.5 py-2 text-white">
              {hoveredTrip ? (
                <span>
                  <strong className="font-medium">{hoveredTrip.name}</strong>
                  <span className="text-[#9e9890]">
                    {" "}
                    · {hoveredTrip.sub} · {hoveredTrip.count} frames — click
                    print to open
                  </span>
                </span>
              ) : (
                <span className="text-[#b5afa8]">
                  Hover a hanging print to reveal true color · click to open
                  roll
                </span>
              )}
            </div>
            <div className="hidden sm:block bg-[#0c0a08]/85 px-3.5 py-2 text-[#9e9890]">
              {workLight ? "5000K viewing lamp" : "Red safelight · 35mm"}
            </div>
          </div>
        </div>
      </section>

      {/* Equal-edge 6-Roll Contact Sheet Grid */}
      <section
        aria-labelledby="contact-sheet-heading"
        className="max-w-6xl mx-auto px-6 md:px-10 pb-28"
      >
        <Reveal className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
          <h2
            id="contact-sheet-heading"
            className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.04] tracking-[-0.02em] text-white"
          >
            Contact sheet
          </h2>
          <span className="text-[14px] text-[#9e9890] tabular-nums">
            {trips.length} rolls · {totalPhotos} frames
          </span>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip, i) => (
            <Reveal key={trip.id} delay={i * 55}>
              <Link
                href={trip.path}
                className="group block bg-[#181512] p-3 hover:-translate-y-0.5 transition-transform duration-200"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c0a08] mb-3.5">
                  <Image
                    src={trip.cover}
                    alt={`${trip.name} 35mm film cover`}
                    fill
                    priority={i < 3}
                    fetchPriority={i < 2 ? "high" : "auto"}
                    quality={78}
                    decoding="async"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 350px"
                    className="object-cover safelight-print group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-3 px-1 pb-1">
                  <span className="font-display text-[24px] leading-tight text-white">
                    {trip.name}
                  </span>
                  <span className="text-[14px] text-[#9e9890] tabular-nums">
                    {trip.sub} · {trip.count}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
