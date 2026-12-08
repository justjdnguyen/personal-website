import { NextResponse } from "next/server";
import { getMarathonData } from "../../lib/strava";

export async function GET() {
  const data = await getMarathonData();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
