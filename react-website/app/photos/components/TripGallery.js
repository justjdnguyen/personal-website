"use client";
import { useState, useCallback } from "react";
import PhotoCard from "./PhotoCard";
import ImageModal from "./ImageModal";
import Reveal from "../../components/Reveal";

export default function TripGallery({ photos }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const handleOpen = useCallback((idx) => setActiveIndex(idx), []);
  const handleClose = useCallback(() => setActiveIndex(null), []);

  return (
    <>
      <div
        className="columns-2 md:columns-3 lg:columns-4"
        style={{ columnGap: "0.75rem" }}
      >
        {photos.map((photo, index) => (
          <div key={photo.id} className="break-inside-avoid mb-3">
            {index < 12 ? (
              <Reveal delay={Math.min(index * 40, 280)}>
                <PhotoCard photo={photo} index={index} onOpen={handleOpen} />
              </Reveal>
            ) : (
              <PhotoCard photo={photo} index={index} onOpen={handleOpen} />
            )}
          </div>
        ))}
      </div>

      {activeIndex !== null && (
        <ImageModal
          isOpen
          onClose={handleClose}
          photos={photos}
          initialIndex={activeIndex}
        />
      )}
    </>
  );
}
