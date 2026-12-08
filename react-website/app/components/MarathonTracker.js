"use client";

import { useState } from "react";

function formatCountdown(daysUntilRace) {
  if (daysUntilRace > 1) return `${daysUntilRace} days out`;
  if (daysUntilRace === 1) return "Tomorrow";
  if (daysUntilRace === 0) return "Race day";
  return "Completed";
}

function formatMiles(value) {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return value >= 100 ? Math.round(value).toString() : value.toFixed(1);
}

export default function MarathonTracker({ data }) {
  const [activeWeekIdx, setActiveWeekIdx] = useState(null);

  const {
    configured,
    error,
    raceName,
    raceDateLabel,
    blockStartLabel,
    totalWeeks,
    daysUntilRace,
    currentWeekNumber,
    profileUrl,
    totalMiles,
    totalRuns,
    avgPace,
    longestRunMiles,
    peakWeekMiles,
    weeks,
    latestRun,
  } = data;

  const hasData = configured && !error && totalRuns > 0;
  const maxMiles = Math.max(peakWeekMiles || 0, 10);
  const activeWeek = activeWeekIdx !== null ? weeks[activeWeekIdx] : null;

  return (
    <div className="bg-[#181512] p-7 md:p-8 flex flex-col justify-between gap-5 h-full">
      {/* Header + countdown badge */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#9e9890] mb-1">
            Training for
          </p>
          <h3 className="font-display text-[28px] md:text-[30px] leading-[1.08] tracking-[-0.02em] text-white">
            {raceName}
          </h3>
          <p className="text-[13px] text-[#9e9890] mt-1">
            {blockStartLabel} → {raceDateLabel}
          </p>
        </div>
        <span className="shrink-0 inline-flex items-center px-2.5 py-1 bg-[#c9a45a]/[0.12] border border-[#c9a45a]/[0.28] text-[#c9a45a] text-[12px] font-medium rounded-[2px] tabular-nums">
          {formatCountdown(daysUntilRace)}
        </span>
      </div>

      {/* Headline running figures */}
      <div className="grid grid-cols-3 gap-3 py-3.5 border-y border-white/[0.07] tabular-nums">
        <div>
          <p className="font-display text-[24px] md:text-[26px] leading-none text-white mb-1">
            {hasData ? formatMiles(totalMiles) : "—"}
            {hasData && (
              <span className="font-sans text-[12px] text-[#9e9890] ml-1">
                mi
              </span>
            )}
          </p>
          <p className="text-[12px] text-[#9e9890]">Block miles</p>
        </div>

        <div>
          <p className="font-display text-[24px] md:text-[26px] leading-none text-white mb-1">
            {hasData ? avgPace : "—"}
            {hasData && avgPace !== "—" && (
              <span className="font-sans text-[12px] text-[#9e9890] ml-1">
                /mi
              </span>
            )}
          </p>
          <p className="text-[12px] text-[#9e9890]">Avg pace</p>
        </div>

        <div>
          <p className="font-display text-[24px] md:text-[26px] leading-none text-white mb-1">
            {hasData ? longestRunMiles.toFixed(1) : "—"}
            {hasData && (
              <span className="font-sans text-[12px] text-[#9e9890] ml-1">
                mi
              </span>
            )}
          </p>
          <p className="text-[12px] text-[#9e9890]">Longest run</p>
        </div>
      </div>

      {/* 19-week Weekly Mileage Build Bars */}
      <div
        className="bg-[#13100d] border border-white/[0.05] rounded-[2px] px-3.5 pt-3.5 pb-3"
        onMouseLeave={() => setActiveWeekIdx(null)}
      >
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#9e9890] mb-2.5 min-h-[18px]">
          {activeWeek ? (
            <>
              <span className="truncate">
                <strong className="text-[#e5e0d8] font-medium">
                  Wk {activeWeek.weekNumber}
                </strong>{" "}
                · {activeWeek.rangeLabel}
              </span>
              <span className="shrink-0 tabular-nums text-[#c9a45a]">
                {activeWeek.isRaceWeek && activeWeek.status === "future"
                  ? "Race week · 26.2 mi"
                  : activeWeek.status === "future"
                  ? "Upcoming"
                  : `${activeWeek.miles.toFixed(1)} mi · ${activeWeek.runs} ${
                      activeWeek.runs === 1 ? "run" : "runs"
                    }`}
              </span>
            </>
          ) : (
            <>
              <span>
                <strong className="text-[#e5e0d8] font-medium">
                  Weekly mileage
                </strong>{" "}
                · Wk {currentWeekNumber} of {totalWeeks}
              </span>
              <span className="shrink-0 tabular-nums text-[#c9a45a]">
                {hasData ? `Peak ${peakWeekMiles.toFixed(1)} mi` : "19-week block"}
              </span>
            </>
          )}
        </div>

        <div
          className="grid gap-[4px] sm:gap-[5px] items-end h-[88px] pt-2"
          style={{
            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
          }}
          role="group"
          aria-label="Weekly running mileage across the 19-week Austin Marathon training block"
        >
          {weeks.map((week, idx) => {
            const isActive = activeWeekIdx === idx;
            const isCurrent = week.status === "current";
            const isFuture = week.status === "future";

            let barClass = "w-full rounded-t-[1.5px] transition-all duration-150";
            let barHeight = "12px";

            if (week.isRaceWeek && isFuture) {
              barClass +=
                " bg-gradient-to-t from-[#d93829]/25 to-[#d93829]";
              barHeight = "100%";
            } else if (isFuture) {
              barClass +=
                " border border-dashed border-white/[0.14] border-b-0 bg-transparent";
              barHeight = "18%";
            } else if (week.miles <= 0) {
              barClass += isCurrent
                ? " bg-[#c9a45a]/45"
                : " bg-[#2a2520]";
              barHeight = "5px";
            } else {
              const pct = Math.max(
                14,
                Math.min(100, Math.round((week.miles / maxMiles) * 100))
              );
              barHeight = `${pct}%`;
              if (week.isRaceWeek) {
                barClass += " bg-[#d93829]";
              } else if (isCurrent) {
                barClass +=
                  " bg-[#f0d08a] shadow-[0_0_8px_rgba(201,164,90,0.4)]";
              } else if (peakWeekMiles > 0 && week.miles >= peakWeekMiles * 0.8) {
                barClass += " bg-[#c9a45a]";
              } else {
                barClass += " bg-[#9a7b42]";
              }
            }

            const ariaText =
              week.isRaceWeek && isFuture
                ? `Week ${week.weekNumber} (${week.rangeLabel}): Austin Marathon race week`
                : isFuture
                ? `Week ${week.weekNumber} (${week.rangeLabel}): upcoming`
                : `Week ${week.weekNumber} (${week.rangeLabel}): ${week.miles.toFixed(
                    1
                  )} miles across ${week.runs} runs`;

            return (
              <button
                key={week.weekNumber}
                type="button"
                aria-label={ariaText}
                onMouseEnter={() => setActiveWeekIdx(idx)}
                onFocus={() => setActiveWeekIdx(idx)}
                onBlur={() => setActiveWeekIdx(null)}
                onClick={() =>
                  setActiveWeekIdx((prev) => (prev === idx ? null : idx))
                }
                className={`h-full flex items-end p-0 border-0 bg-transparent cursor-pointer focus-visible:outline-none ${
                  isActive ? "opacity-100" : activeWeekIdx !== null ? "opacity-55" : "opacity-100"
                }`}
              >
                <span
                  className={`${barClass} ${
                    isActive ? "ring-1 ring-white/70" : ""
                  }`}
                  style={{ height: barHeight }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-2 text-[11px] text-[#7d776f] tabular-nums">
          <span>{blockStartLabel}</span>
          {daysUntilRace > 0 && (
            <span className="text-[#d4cfc8]">Now</span>
          )}
          <span className="text-[#d93829]">Feb 14 (26.2)</span>
        </div>
      </div>

      {/* Latest run strip */}
      {latestRun ? (
        <a
          href={latestRun.stravaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group bg-[#201c18] hover:bg-[#27221d] transition-colors rounded-[2px] px-3.5 py-2.5 flex items-center justify-between gap-3 tabular-nums"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-7 bg-[#14110e] border border-white/[0.06] rounded-[2px] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {latestRun.route ? (
                <svg
                  viewBox="0 0 36 26"
                  width="30"
                  height="22"
                  fill="none"
                >
                  <path
                    d={latestRun.route.d}
                    stroke="#c9a45a"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {latestRun.route.start && (
                    <circle
                      cx={latestRun.route.start[0]}
                      cy={latestRun.route.start[1]}
                      r="1.8"
                      fill="#ffffff"
                    />
                  )}
                </svg>
              ) : (
                <span className="w-2 h-2 rounded-full bg-[#c9a45a]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white group-hover:text-[#c9a45a] transition-colors truncate">
                {latestRun.name}
              </p>
              <p className="text-[11.5px] text-[#9e9890] truncate">
                Latest · {latestRun.dateLabel}
                {latestRun.elevationGainFt > 0
                  ? ` · +${latestRun.elevationGainFt} ft`
                  : ""}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 leading-tight">
            <p className="text-[13px] font-medium text-[#e5e0d8]">
              {latestRun.distanceMiles.toFixed(1)} mi
            </p>
            <p className="text-[11.5px] text-[#c9a45a] mt-0.5">
              {latestRun.pace} /mi
            </p>
          </div>
        </a>
      ) : (
        <div className="bg-[#201c18] rounded-[2px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12.5px] text-[#9e9890]">
          <span>
            {!configured
              ? "Ready to sync running activities via Strava"
              : error
              ? "Strava stats temporarily unavailable"
              : `No runs logged since ${blockStartLabel} yet`}
          </span>
          <span className="text-[11.5px] text-[#c9a45a] shrink-0">
            Runs only
          </span>
        </div>
      )}

      {/* Footer attribution */}
      <div className="flex items-center justify-between gap-3 text-[12px] text-[#8f8980]">
        <span className="tabular-nums">
          {hasData
            ? `${totalRuns} ${totalRuns === 1 ? "run" : "runs"} logged · runs only`
            : "Running stats · auto-updates"}
        </span>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-white transition-colors"
        >
          <span>Powered by</span>
          <strong className="text-[#fc4c02] font-semibold tracking-[0.03em]">
            STRAVA
          </strong>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
