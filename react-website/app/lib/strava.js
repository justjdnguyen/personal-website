// Server-side Strava API v3 integration for the Austin Marathon running block.
// Fetches only running activities since BLOCK_START and aggregates weekly totals.

export const MARATHON_CONFIG = {
  raceName: "Austin Marathon",
  raceDate: "2027-02-14", // Sunday, Feb 14, 2027
  raceDateLabel: "Feb 14, 2027",
  blockStart: "2026-10-05", // Monday, Oct 5, 2026
  blockStartLabel: "Oct 5",
  totalWeeks: 19, // Mon Oct 5, 2026 -> Sun Feb 14, 2027 (133 days)
  distanceLabel: "26.2 mi",
  timeZone: "America/Chicago",
};

const METERS_PER_MILE = 1609.344;
const FEET_PER_METER = 3.28084;
const RUN_SPORT_TYPES = new Set(["Run", "TrailRun", "VirtualRun"]);
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseDateUTC(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function formatShortDateUTC(utcMs) {
  const d = new Date(utcMs);
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function getTodayIsoInZone(timeZone) {
  // en-CA formats reliably as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatPace(secondsPerMile) {
  if (!Number.isFinite(secondsPerMile) || secondsPerMile <= 0) return "—";
  const rounded = Math.round(secondsPerMile);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * Decode a Google/Strava encoded polyline string into [lat, lng] pairs
 * and normalize into a clean SVG path inside the given viewBox.
 */
function decodePolylineToSvg(encoded, width = 36, height = 26, pad = 3) {
  if (!encoded || typeof encoded !== "string") return null;

  const coords = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coords.push([lat / 1e5, lng / 1e5]);
  }

  if (coords.length < 2) return null;

  // Correct longitude compression by cos(meanLat) so routes aren't stretched
  const meanLatRad =
    (coords.reduce((sum, [la]) => sum + la, 0) / coords.length) *
    (Math.PI / 180);
  const cosLat = Math.cos(meanLatRad) || 1;

  const projected = coords.map(([la, ln]) => [ln * cosLat, -la]);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of projected) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const spanX = maxX - minX || 1e-6;
  const spanY = maxY - minY || 1e-6;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const scale = Math.min(innerW / spanX, innerH / spanY);
  const offsetX = pad + (innerW - spanX * scale) / 2;
  const offsetY = pad + (innerH - spanY * scale) / 2;

  // Downsample long polylines for crisp, lightweight SVG paths
  const step = Math.max(1, Math.floor(projected.length / 64));
  const points = [];
  for (let i = 0; i < projected.length; i += step) {
    const [x, y] = projected[i];
    points.push([
      Number((offsetX + (x - minX) * scale).toFixed(1)),
      Number((offsetY + (y - minY) * scale).toFixed(1)),
    ]);
  }
  const [lastX, lastY] = projected[projected.length - 1];
  points.push([
    Number((offsetX + (lastX - minX) * scale).toFixed(1)),
    Number((offsetY + (lastY - minY) * scale).toFixed(1)),
  ]);

  const d = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");

  return {
    d,
    start: points[0],
  };
}

function buildEmptyWeeks(todayMs) {
  const startMs = parseDateUTC(MARATHON_CONFIG.blockStart);
  const dayMs = 86400000;
  const daysSinceStart = Math.floor((todayMs - startMs) / dayMs);
  const currentWeekIndex = Math.floor(daysSinceStart / 7);

  const weeks = [];
  for (let w = 0; w < MARATHON_CONFIG.totalWeeks; w++) {
    const wStart = startMs + w * 7 * dayMs;
    const wEnd = wStart + 6 * dayMs;
    let status = "future";
    if (w < currentWeekIndex) status = "past";
    else if (w === currentWeekIndex) status = "current";

    weeks.push({
      weekNumber: w + 1,
      rangeLabel: `${formatShortDateUTC(wStart)} – ${formatShortDateUTC(wEnd)}`,
      miles: 0,
      runs: 0,
      movingSeconds: 0,
      status,
      isRaceWeek: w === MARATHON_CONFIG.totalWeeks - 1,
    });
  }

  return { weeks, currentWeekIndex };
}

function buildBaseMeta() {
  const todayIso = getTodayIsoInZone(MARATHON_CONFIG.timeZone);
  const todayMs = parseDateUTC(todayIso);
  const raceMs = parseDateUTC(MARATHON_CONFIG.raceDate);
  const daysUntilRace = Math.round((raceMs - todayMs) / 86400000);
  const { weeks, currentWeekIndex } = buildEmptyWeeks(todayMs);

  const clampedWeek = Math.min(
    MARATHON_CONFIG.totalWeeks,
    Math.max(1, currentWeekIndex + 1)
  );

  const athleteId = process.env.STRAVA_ATHLETE_ID?.trim();
  const profileUrl =
    process.env.NEXT_PUBLIC_STRAVA_PROFILE_URL?.trim() ||
    (athleteId
      ? `https://www.strava.com/athletes/${athleteId}`
      : "https://www.strava.com");

  return {
    todayIso,
    todayMs,
    daysUntilRace,
    currentWeekNumber: clampedWeek,
    currentWeekIndex,
    weeks,
    profileUrl,
  };
}

async function getAccessToken() {
  const clientId = process.env.STRAVA_CLIENT_ID?.trim();
  const clientSecret = process.env.STRAVA_CLIENT_SECRET?.trim();
  const refreshToken = process.env.STRAVA_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    next: { revalidate: 1800 },
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) {
    throw new Error(`Strava token refresh failed (${res.status})`);
  }

  const data = await res.json();
  return data.access_token || null;
}

async function fetchBlockActivities(accessToken) {
  // Buffer by 1 day before blockStart to handle timezone boundaries safely
  const afterEpoch =
    Math.floor(parseDateUTC(MARATHON_CONFIG.blockStart) / 1000) - 86400;

  const all = [];
  for (let page = 1; page <= 3; page++) {
    const url = new URL("https://www.strava.com/api/v3/athlete/activities");
    url.searchParams.set("after", String(afterEpoch));
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      throw new Error(`Strava activities request failed (${res.status})`);
    }

    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }

  return all;
}

export async function getMarathonData() {
  const meta = buildBaseMeta();
  const hasCreds = Boolean(
    process.env.STRAVA_CLIENT_ID?.trim() &&
      process.env.STRAVA_CLIENT_SECRET?.trim() &&
      process.env.STRAVA_REFRESH_TOKEN?.trim()
  );

  const emptyPayload = {
    configured: hasCreds,
    error: false,
    raceName: MARATHON_CONFIG.raceName,
    raceDateLabel: MARATHON_CONFIG.raceDateLabel,
    blockStartLabel: MARATHON_CONFIG.blockStartLabel,
    totalWeeks: MARATHON_CONFIG.totalWeeks,
    daysUntilRace: meta.daysUntilRace,
    currentWeekNumber: meta.currentWeekNumber,
    profileUrl: meta.profileUrl,
    totalMiles: 0,
    totalRuns: 0,
    avgPace: "—",
    longestRunMiles: 0,
    peakWeekMiles: 0,
    weeks: meta.weeks,
    latestRun: null,
  };

  if (!hasCreds) {
    return emptyPayload;
  }

  try {
    const accessToken = await getAccessToken();
    if (!accessToken) return emptyPayload;

    const activities = await fetchBlockActivities(accessToken);

    const startMs = parseDateUTC(MARATHON_CONFIG.blockStart);
    const raceEndMs = parseDateUTC(MARATHON_CONFIG.raceDate);
    const dayMs = 86400000;

    // Strictly running activities within the training block (excluding private "Only You" runs)
    const runs = activities
      .filter((a) => {
        if (!a || a.private) return false;
        const sport = a.sport_type || a.type;
        if (!RUN_SPORT_TYPES.has(sport)) return false;
        if (!a.distance || a.distance <= 0 || !a.moving_time) return false;

        const localDateStr = (a.start_date_local || a.start_date || "").slice(
          0,
          10
        );
        if (!/^\d{4}-\d{2}-\d{2}$/.test(localDateStr)) return false;
        const runMs = parseDateUTC(localDateStr);
        return runMs >= startMs && runMs <= raceEndMs;
      })
      .sort((a, b) =>
        (b.start_date_local || b.start_date || "").localeCompare(
          a.start_date_local || a.start_date || ""
        )
      );

    let totalMeters = 0;
    let totalMovingSeconds = 0;
    let longestMeters = 0;

    for (const run of runs) {
      totalMeters += run.distance;
      totalMovingSeconds += run.moving_time;
      if (run.distance > longestMeters) longestMeters = run.distance;

      const localDateStr = (run.start_date_local || run.start_date).slice(
        0,
        10
      );
      const weekIdx = Math.floor((parseDateUTC(localDateStr) - startMs) / (7 * dayMs));
      if (weekIdx >= 0 && weekIdx < meta.weeks.length) {
        meta.weeks[weekIdx].miles += run.distance / METERS_PER_MILE;
        meta.weeks[weekIdx].runs += 1;
        meta.weeks[weekIdx].movingSeconds += run.moving_time;
      }
    }

    let peakWeekMiles = 0;
    for (const w of meta.weeks) {
      w.miles = Number(w.miles.toFixed(1));
      if (w.miles > peakWeekMiles) peakWeekMiles = w.miles;
    }

    const totalMiles = totalMeters / METERS_PER_MILE;
    const longestRunMiles = longestMeters / METERS_PER_MILE;
    const avgPace =
      totalMiles > 0 ? formatPace(totalMovingSeconds / totalMiles) : "—";

    const newest = runs[0] || null;
    const latestRun = newest
      ? {
          id: newest.id,
          name: newest.name || "Run",
          distanceMiles: Number((newest.distance / METERS_PER_MILE).toFixed(1)),
          pace: formatPace(
            newest.moving_time / (newest.distance / METERS_PER_MILE)
          ),
          elevationGainFt: Math.round(
            (newest.total_elevation_gain || 0) * FEET_PER_METER
          ),
          dateLabel: formatShortDateUTC(
            parseDateUTC((newest.start_date_local || newest.start_date).slice(0, 10))
          ),
          route: decodePolylineToSvg(newest.map?.summary_polyline),
          stravaUrl: newest.id
            ? `https://www.strava.com/activities/${newest.id}`
            : meta.profileUrl,
        }
      : null;

    return {
      ...emptyPayload,
      configured: true,
      error: false,
      totalMiles: Number(totalMiles.toFixed(1)),
      totalRuns: runs.length,
      avgPace,
      longestRunMiles: Number(longestRunMiles.toFixed(1)),
      peakWeekMiles: Number(peakWeekMiles.toFixed(1)),
      weeks: meta.weeks,
      latestRun,
    };
  } catch (err) {
    console.error("Error loading Strava marathon data:", err);
    return {
      ...emptyPayload,
      error: true,
    };
  }
}
