import Navbar from "./components/Navbar";
import DarkroomExperience from "./components/DarkroomExperience";
import { TRIPS, getTripCoverUrl, getTripOrigCoverUrl } from "./lib/trips";
import { getAllTripSummaries } from "./lib/photos";

export const revalidate = 3600;

export const metadata = {
  title: "The Darkroom — 35mm Film by Jimmy Nguyen",
  description:
    "Interactive 35mm film darkroom featuring rolls from Yosemite, Vietnam, Sydney, Melbourne, San Francisco, Austin, Japan, and Loveland.",
};

export default async function PhotosPage() {
  const summaries = await getAllTripSummaries();
  const trips = TRIPS.map((trip) => ({
    ...trip,
    cover: getTripOrigCoverUrl(trip),
    thumb: getTripCoverUrl(trip),
    count: summaries[trip.id]?.count ?? 0,
    coverAspect: summaries[trip.id]?.coverAspect ?? 1.5,
  }));
  const totalPhotos = trips.reduce((sum, t) => sum + t.count, 0);

  return (
    <div className="min-h-dvh bg-[#0c0a08] text-white">
      <Navbar />
      <main id="main-content">
        <DarkroomExperience trips={trips} totalPhotos={totalPhotos} />
      </main>
    </div>
  );
}
