import { NextResponse } from "next/server";
import { getPhotosForIds } from "../../photos/lib/photos";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const tripIdsParam = searchParams.get("tripIds");
  const tripId = searchParams.get("tripId");

  const ids = tripIdsParam
    ? tripIdsParam.split(",").map((s) => s.trim()).filter(Boolean)
    : tripId
    ? [tripId]
    : [];

  if (ids.length === 0) {
    return NextResponse.json(
      { error: "tripId or tripIds is required" },
      { status: 400 }
    );
  }

  try {
    const photos = await getPhotosForIds(ids);
    return NextResponse.json(
      { photos },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    console.error("Error loading photos:", error);
    return NextResponse.json(
      { error: "Failed to load photos" },
      { status: 500 }
    );
  }
}
