"use client";
import Image from "next/image";

export default function PhotoCard({ photo, index, onOpen }) {
  if (!photo) return null;

  const aspectRatio =
    photo.width && photo.height ? photo.width / photo.height : 4 / 3;

  const isAboveFold = index < 6;
  const isPriority = index < 4;
  const useBlur = Boolean(photo.lqip) && index < 24;

  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`Open film frame ${index + 1}`}
      className={`group relative block w-full overflow-hidden bg-[#181512] cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a45a] ${
        index >= 8 ? "photo-card-item" : ""
      }`}
      style={{ aspectRatio }}
    >
      <Image
        src={photo.thumb || photo.src}
        alt={photo.alt || `Film frame ${index + 1}`}
        fill
        unoptimized={Boolean(photo.thumb)}
        priority={isPriority}
        loading={isAboveFold ? "eager" : "lazy"}
        fetchPriority={isPriority ? "high" : "auto"}
        decoding="async"
        placeholder={useBlur ? "blur" : "empty"}
        blurDataURL={useBlur ? photo.lqip : undefined}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
      />
    </button>
  );
}
