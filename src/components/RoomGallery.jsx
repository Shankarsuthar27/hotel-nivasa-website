import { useEffect, useRef, useState } from "react";

function GalleryButton({ label, position, path, onClick }) {
  const [press, setPress] = useState(0);
  const ripple = () => setPress((value) => value + 1);

  return (
    <button
      type="button"
      aria-label={label}
      className={`absolute z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-[2px] transition duration-100 hover:bg-black/65 motion-safe:active:scale-95 motion-reduce:transition-none ${position}`}
      onPointerDown={ripple}
      onKeyDown={(event) => {
        if (!event.repeat && (event.key === "Enter" || event.key === " ")) ripple();
      }}
      onClick={onClick}
    >
      {press > 0 && (
        <span
          key={press}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-white opacity-0 motion-safe:animate-[room-ripple_300ms_ease-out]"
        />
      )}
      <svg
        aria-hidden="true"
        className="size-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </button>
  );
}

export function RoomGallery({ photos, index, onChange, onClose, transitionMode = "dip", showControls = true }) {
  const frame = useRef(null);
  const ready = useRef([]);
  const touchStart = useRef(null);
  const [slide, setSlide] = useState({ current: index, previous: null });
  const move = (step) => onChange((index + step + photos.length) % photos.length);

  // Decode the actual slide elements up front. Keep the old photo visible on a slow connection.
  useEffect(() => {
    ready.current = Array.from(frame.current.querySelectorAll("img"), (image) =>
      image.decode().catch(() => false),
    );
  }, [photos]);

  useEffect(() => {
    let cancelled = false;
    ready.current[index].then((decoded) => {
      if (cancelled || decoded === false) return;
      setSlide((last) =>
        last.current === index ? last : { current: index, previous: last.current },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [photos, index]);

  const crossfade = transitionMode === "crossfade";
  const fade = crossfade
    ? "motion-safe:animate-[room-fade-in_250ms_ease-out_backwards]"
    : "motion-safe:animate-[room-fade-in_240ms_ease-out_60ms_backwards]";

  return (
    <div
      ref={frame}
      className="relative isolate min-h-0 touch-pan-y overflow-hidden rounded-2xl bg-black"
      role="region"
      aria-label="Room photos"
      aria-roledescription="carousel"
      onTouchStart={({ touches }) => {
        touchStart.current = touches.length === 1 ? touches[0] : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touchStart.current) return;
        const dx = changedTouches[0].clientX - touchStart.current.clientX;
        const dy = changedTouches[0].clientY - touchStart.current.clientY;
        touchStart.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}
    >
      {photos.map((photo, i) => {
        const active = i === slide.current;
        // An opaque underlay keeps black out of the cross-dissolve in either direction.
        const underlay = crossfade && i === slide.previous;
        return (
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            aria-hidden={!active}
            draggable={false}
            loading="eager"
            className={`absolute inset-0 h-full w-full object-cover ${active ? "z-1" : underlay ? "z-0" : "opacity-0"} ${active && slide.previous !== null ? fade : ""}`}
          />
        );
      })}
      {showControls && (
        <GalleryButton
          label="Close room details"
          position="top-3 right-3"
          path="M6 6l12 12M18 6 6 18"
          onClick={onClose}
        />
      )}
      {photos.length > 1 && (
        <>
          {showControls && (
            <>
              <GalleryButton
                label="Previous image"
                position="top-1/2 left-3 -translate-y-1/2"
                path="m15 5-7 7 7 7"
                onClick={() => move(-1)}
              />
              <GalleryButton
                label="Next image"
                position="top-1/2 right-3 -translate-y-1/2"
                path="m9 5 7 7-7 7"
                onClick={() => move(1)}
              />
            </>
          )}
          <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
            {photos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === slide.current ? "true" : undefined}
                className={`relative h-1.5 cursor-pointer rounded-full transition-all duration-300 ease-out before:absolute before:-inset-x-1 before:-inset-y-3 motion-reduce:transition-none ${i === slide.current ? "w-7 bg-white" : "w-1.5 bg-white/45"}`}
                onClick={() => onChange(i)}
              />
            ))}
          </div>
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {slide.current + 1} of {photos.length}. {photos[slide.current].alt}
      </span>
    </div>
  );
}
