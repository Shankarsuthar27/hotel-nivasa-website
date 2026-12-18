import { useRef } from "react";
import type { RoomCatalogItem } from "../services/roomsService";

const bedding = ["Pillows", "Cushions", "Blanket"];
const bathroom = [
  "Hair Dryer",
  "24×7 Hot Water",
  
  "Toiletries",
  "Towels",
  "Make-up Mirror",
  "Room Slippers",
  "Dental Kit",
];

export function getRoomAmenities(room: RoomCatalogItem) {
  // Older catalog entries include a "+5 more" label in the list itself.
  const listed = room.amenities.filter((item) => !/^\s*\+\d+\s*more\s*$/i.test(item));
  return [...new Set([...listed, ...bedding, room.bed, "Air Conditioning", ...bathroom])];
}

interface RoomDetailsProps {
  room: RoomCatalogItem;
  photos: { src: string; alt: string }[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}

function AmenityGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-7 lg:mt-8">
      <h3 className="border-b border-slate-200 pb-3 text-xs font-bold uppercase tracking-[0.16em] lg:text-sm">
        {title}
      </h3>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm font-medium lg:gap-y-5 lg:text-[15px]">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <svg
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-[#ed963a]"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="15" height="15" rx="2" />
              <path d="m7 9 3 3 8-9" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RoomDetails({ room, photos, index, onChange, onClose }: RoomDetailsProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const beds = [...bedding, room.bed];
  const amenities = getRoomAmenities(room).filter(
    (item) => !beds.includes(item) && !bathroom.includes(item),
  );
  const metadata = [room.size, room.guests, room.view === "View" ? "" : room.view].filter(Boolean);
  const move = (step: number) => onChange((index + step + photos.length) % photos.length);

  return (
    <>
      <button
        type="button"
        aria-label="Close room details"
        onClick={onClose}
        className="room-details-close absolute z-10 grid size-11 cursor-pointer place-items-center rounded-full text-white transition-colors"
      >
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <div className="room-details-card grid h-full overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div
          className="relative min-h-0 touch-pan-y bg-stone-200"
          onTouchStart={({ touches }) => {
            touchStart.current =
              touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={({ changedTouches }) => {
            if (!touchStart.current) return;
            const dx = changedTouches[0].clientX - touchStart.current.x;
            const dy = changedTouches[0].clientY - touchStart.current.y;
            touchStart.current = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
          }}
        >
          <img
            className="absolute inset-0 size-full object-cover"
            src={photos[index].src}
            alt={photos[index].alt}
          />
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/35 to-transparent pt-6 pb-2">
            {photos.map((photo, i) => (
              <button
                type="button"
                key={photo.src}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className="grid h-9 min-w-6 cursor-pointer place-items-center px-1"
                onClick={() => onChange(i)}
              >
                <span
                  className={`rounded-full transition-all ${i === index ? "h-1.5 w-7 bg-white" : "size-2 bg-white/65"}`}
                />
              </button>
            ))}
          </div>
          <span className="sr-only" aria-live="polite">
            {index + 1} of {photos.length}. {photos[index].alt}
          </span>
        </div>
        <div
          className="room-details-info min-h-0 overflow-y-auto overscroll-contain text-[#505c70]"
          tabIndex={0}
          role="region"
          aria-label="Room information and amenities"
        >
          <h2
            id="room-details-title"
            className="m-0 pr-9 font-sans text-[22px] leading-tight font-bold tracking-tight text-gray-900 lg:text-[26px]"
          >
            {room.name}
          </h2>
          <ul className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 overflow-hidden text-[11px] font-bold tracking-[0.05em] text-[#b96109] uppercase 2xl:text-xs">
            {metadata.map((item, i) => (
              <li key={item} className="relative flex items-center">
                {i > 0 && <span className="absolute -left-3 size-1 rounded-full bg-slate-300" />}
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] leading-relaxed lg:text-base xl:text-[17px] 2xl:text-lg">
            {room.description}
          </p>
          <AmenityGroup title="Beds and blankets" items={beds} />
          <AmenityGroup title="Room amenities" items={amenities} />
          <AmenityGroup title="Bathroom" items={bathroom} />
        </div>
      </div>
      {[-1, 1].map((step) => (
        <button
          key={step}
          type="button"
          aria-label={step < 0 ? "Previous image" : "Next image"}
          className={`room-details-nav absolute grid size-12 -translate-y-1/2 cursor-pointer place-items-center transition-colors ${step < 0 ? "prev" : "next"}`}
          onClick={() => move(step)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={step < 0 ? "rotate-180" : ""}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m8 4 8 8-8 8" />
          </svg>
        </button>
      ))}
    </>
  );
}
