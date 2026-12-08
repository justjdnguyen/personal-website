import Navbar from "./components/Navbar";
import DarkroomExperience from "./components/DarkroomExperience";
import { TRIPS, getTripCoverUrl } from "./lib/trips";
import { getAllTripCounts } from "./lib/photos";

export const revalidate = 3600;

export const metadata = {
  title: "The Darkroom — 35mm Film by Jimmy Nguyen",
  description:
    "Interactive 35mm film darkroom featuring rolls from Sydney, Melbourne, San Francisco, Austin, Japan, and Loveland.",
};

export default async function PhotosPage() {
  const counts = await getAllTripCounts();
  const trips = TRIPS.map((trip) => ({
    ...trip,
    cover: getTripCoverUrl(trip),
    count: counts[trip.id] ?? 0,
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
