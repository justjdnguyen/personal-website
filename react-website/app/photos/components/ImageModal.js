"use client";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";

function getOptimizedUrl(src, width = 1080, quality = 82) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

export default function ImageModal({ isOpen, onClose, photos, initialIndex }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const minSwipeDistance = 50;

  const handleNext = useCallback(() => {
    setCurrentIndex((i) => (i < photos.length - 1 ? i + 1 : i));
  }, [photos.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((i) => (i > 0 ? i - 1 : i));
  }, []);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const preventScroll = (e) => e.preventDefault();
    document.addEventListener("wheel", preventScroll, { passive: false });
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("wheel", preventScroll);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleNext, handlePrev, onClose]);

  // Proactively preload adjacent full-resolution optimized images for instant stepping
  useEffect(() => {
    if (!isOpen || !photos?.length) return;
    const targets = [photos[currentIndex + 1], photos[currentIndex - 1]].filter(
      Boolean
    );
    const preloaders = targets.map((p) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = getOptimizedUrl(p.src, 1080, 82);
      return img;
    });
    return () => {
      preloaders.forEach((img) => {
        img.src = "";
      });
    };
  }, [isOpen, currentIndex, photos]);

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = () => {
    if (touchStart == null || touchEnd == null) return;
    const d = touchStart - touchEnd;
    if (d > minSwipeDistance) handleNext();
    if (d < -minSwipeDistance) handlePrev();
  };

  if (!isOpen || !photos?.length) return null;

  const photo = photos[currentIndex];
  if (!photo) return null;

  const isFullLoaded = loadedSrc === photo.src;
  const aspectWidth = photo.width || 1200;
  const aspectHeight = photo.height || 900;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${currentIndex + 1} of ${photos.length}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
      style={{ touchAction: "none" }}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Counter */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 font-outfit text-xs text-white/60 tracking-widest tabular-nums">
        {currentIndex + 1} / {photos.length}
      </div>

      {/* Close */}
      <button
        type="button"
        aria-label="Close photo viewer"
        onClick={onClose}
        className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center text-white/60 hover:text-white transition-colors"
      >
        <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4" aria-hidden="true">
          <path
            d="M1 1l12 12M13 1L1 13"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Prev */}
      <button
        type="button"
        aria-label="Previous photo"
        onClick={(e) => {
          e.stopPropagation();
          handlePrev();
        }}
        className={`absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 hidden md:flex items-center justify-center text-white/50 hover:text-white transition-opacity duration-200 ${
          currentIndex === 0 ? "opacity-0 pointer-events-none" : ""
        }`}
      >
        <svg viewBox="0 0 14 14" fill="none" className="w-5 h-5" aria-hidden="true">
          <path
            d="M9 2L4 7l5 5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Progressive image frame: cached thumb renders at 0ms while full-res swaps in */}
      <div
        className="relative flex items-center justify-center px-6 md:px-16"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative overflow-hidden rounded-lg"
          style={{
            aspectRatio: `${aspectWidth} / ${aspectHeight}`,
            maxHeight: "85dvh",
            maxWidth: "88vw",
            width: `min(88vw, calc(85dvh * ${aspectWidth / aspectHeight}))`,
          }}
        >
          {photo.thumb && !isFullLoaded && (
            <Image
              src={photo.thumb}
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              quality={75}
              className="object-contain"
              aria-hidden="true"
            />
          )}
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt || `Photo ${currentIndex + 1}`}
            fill
            sizes="(max-width: 1080px) 90vw, 1080px"
            quality={82}
            priority
            onLoad={() => setLoadedSrc(photo.src)}
            className={`object-contain transition-opacity duration-200 ${
              isFullLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>

      {/* Next */}
      <button
        type="button"
        aria-label="Next photo"
        onClick={(e) => {
          e.stopPropagation();
          handleNext();
        }}
        className={`absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 hidden md:flex items-center justify-center text-white/50 hover:text-white transition-opacity duration-200 ${
          currentIndex === photos.length - 1 ? "opacity-0 pointer-events-none" : ""
        }`}
      >
        <svg viewBox="0 0 14 14" fill="none" className="w-5 h-5" aria-hidden="true">
          <path
            d="M5 2l5 5-5 5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Mobile nav */}
      <div className="md:hidden absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
        <button
          type="button"
          aria-label="Previous photo"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className={`w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white transition-opacity ${
            currentIndex === 0 ? "opacity-0 pointer-events-none" : ""
          }`}
        >
          <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4" aria-hidden="true">
            <path
              d="M9 2L4 7l5 5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Next photo"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className={`w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white transition-opacity ${
            currentIndex === photos.length - 1 ? "opacity-0 pointer-events-none" : ""
          }`}
        >
          <svg viewBox="0 0 14 14" fill="none" className="w-4 h-4" aria-hidden="true">
            <path
              d="M5 2l5 5-5 5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
