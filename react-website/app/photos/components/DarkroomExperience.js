"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import Reveal from "../../components/Reveal";

const DarkroomCanvas = dynamic(() => import("./DarkroomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#080404] flex items-center justify-center text-[14px] text-[#9e8682]">
      Entering the darkroom…
    </div>
  ),
});

export default function DarkroomExperience({ trips, totalPhotos }) {
  const router = useRouter();
  const [workLight, setWorkLight] = useState(false);
  const [hoveredTrip, setHoveredTrip] = useState(null);
  const [focusedIdx, setFocusedIdx] = useState(null);
  const [targetWalkIdx, setTargetWalkIdx] = useState(null);

  const toggleLight = useCallback(() => setWorkLight((w) => !w), []);
  const openTrip = useCallback(
    (trip) => {
      if (trip?.path) router.push(trip.path);
    },
    [router]
  );

  const focusedTrip = focusedIdx !== null ? trips[focusedIdx] : null;

  const stepFocus = (delta) => {
    if (focusedIdx === null) return;
    const next = Math.max(0, Math.min(trips.length - 1, focusedIdx + delta));
    setFocusedIdx(next);
    setTargetWalkIdx(next);
  };

  return (
    <div className={workLight ? "worklight-active" : ""}>
      {/* Full-viewport immersive 3D Darkroom */}
      <section
        aria-label="Interactive 3D darkroom"
        className="relative w-full pt-[68px] h-[100svh] min-h-[600px] bg-[#080404] overflow-hidden"
      >
        <div className="relative w-full h-full">
          <DarkroomCanvas
            trips={trips}
            workLight={workLight}
            focusedIdx={focusedIdx}
            targetWalkIdx={targetWalkIdx}
            onHoverTrip={setHoveredTrip}
            onFocusTrip={setFocusedIdx}
            onOpenTrip={openTrip}
            onToggleLight={toggleLight}
          />

          {/* Top overlay inside room: bare title + light switch */}
          <div className="pointer-events-none absolute top-4 sm:top-6 left-0 right-0 z-10">
            <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="pointer-events-auto enter-rise">
                <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.94] tracking-[-0.02em] text-white">
                  The darkroom
                </h1>
                <p className="text-[14px] text-[#b5afa8] mt-1 tabular-nums">
                  {trips.length} rolls · {totalPhotos} frames on 35mm
                </p>
              </div>

              <div className="pointer-events-auto enter-rise flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleLight}
                  aria-pressed={workLight}
                  className="min-h-[44px] px-3.5 sm:px-4 inline-flex items-center gap-2 bg-[#181512]/90 hover:bg-[#221e1a] text-white text-[14px] font-medium rounded-sm transition-colors whitespace-nowrap"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      workLight ? "bg-[#c9a45a]" : "bg-[#d93829]"
                    }`}
                    aria-hidden="true"
                  />
                  {workLight ? "Work light" : "Safelight"}
                </button>
                <Link
                  href="/photos/trips"
                  className="min-h-[44px] px-3.5 sm:px-4 inline-flex items-center gap-1.5 bg-[#c9a45a] text-[#0c0a08] text-[14px] font-medium rounded-sm hover:bg-[#d6b36b] transition-colors whitespace-nowrap"
                >
                  All rolls
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom interactive room controls (step-up inspector OR expandable roll scrubber) */}
          <div className="pointer-events-none absolute bottom-5 left-0 right-0 z-10">
            <div className="max-w-6xl mx-auto px-6 md:px-10">
              {focusedTrip ? (
                <div className="pointer-events-auto bg-[#14100f]/95 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-[26px] leading-none text-white">
                      {focusedTrip.name}
                    </p>
                    <p className="text-[14px] text-[#9e9890] mt-1 tabular-nums">
                      {focusedTrip.sub} · {focusedTrip.count} frames
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => stepFocus(-1)}
                      disabled={focusedIdx === 0}
                      aria-label="Previous roll"
                      className="min-h-[44px] px-3.5 bg-[#221e1a] text-white text-[14px] rounded-sm disabled:opacity-35 hover:bg-[#2d2722] transition-colors"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => stepFocus(1)}
                      disabled={focusedIdx === trips.length - 1}
                      aria-label="Next roll"
                      className="min-h-[44px] px-3.5 bg-[#221e1a] text-white text-[14px] rounded-sm disabled:opacity-35 hover:bg-[#2d2722] transition-colors"
                    >
                      Next →
                    </button>
                    <button
                      type="button"
                      onClick={() => setFocusedIdx(null)}
                      className="min-h-[44px] px-4 bg-[#221e1a] text-[#d4cfc8] text-[14px] rounded-sm hover:text-white transition-colors"
                    >
                      Step back
                    </button>
                    <Link
                      href={focusedTrip.path}
                      className="min-h-[44px] px-5 inline-flex items-center gap-2 bg-[#c9a45a] text-[#0c0a08] text-[14px] font-medium rounded-sm hover:bg-[#d6b36b] transition-colors"
                    >
                      Open roll ({focusedTrip.count}) →
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Expandable roll jumper bar */}
                  <div className="pointer-events-auto flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible items-center gap-1.5 max-w-full bg-[#0c0a08]/85 p-1.5">
                    {trips.map((trip, i) => {
                      const isHot = hoveredTrip?.id === trip.id;
                      return (
                        <button
                          key={trip.id}
                          type="button"
                          onClick={() => {
                            setTargetWalkIdx(i);
                            setFocusedIdx(i);
                          }}
                          className={`min-h-[36px] px-3 text-[13px] whitespace-nowrap rounded-sm transition-colors ${
                            isHot
                              ? "bg-[#c9a45a] text-[#0c0a08] font-medium"
                              : "text-[#d4cfc8] hover:bg-[#1f1a17] hover:text-white"
                          }`}
                        >
                          {trip.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="hidden md:flex items-center gap-3 bg-[#0c0a08]/85 px-3.5 py-2 text-[13px] text-[#9e9890]">
                    <span>Drag or ← → to walk</span>
                    <span aria-hidden="true">·</span>
                    <span>Click print to step up</span>
                    <span aria-hidden="true">·</span>
                    <span>Click lamp or L for light</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Sheet Grid below the 3D room */}
      <section
        aria-labelledby="contact-sheet-heading"
        className="max-w-6xl mx-auto px-6 md:px-10 py-24"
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
                    src={trip.thumb || trip.cover}
                    alt={`${trip.name} 35mm film cover`}
                    fill
                    unoptimized={Boolean(trip.thumb)}
                    priority={i < 3}
                    fetchPriority={i < 2 ? "high" : "auto"}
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
