import { RoomGallery } from "./RoomGallery.jsx";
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
  const beds = [...bedding, room.bed];
  const amenities = getRoomAmenities(room).filter(
    (item) => !beds.includes(item) && !bathroom.includes(item),
  );
  const metadata = [room.size, room.guests, room.view === "View" ? "" : room.view].filter(Boolean);
  const move = (step: number) => onChange((index + step + photos.length) % photos.length);

  return (
    <div className="relative h-full overflow-visible">
      <div className="room-details-card relative grid h-full overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          aria-label="Close room details"
          onClick={onClose}
          className="absolute top-4 right-5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white transition hover:bg-black/55 focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <RoomGallery
          photos={photos}
          index={index}
          onChange={onChange}
          onClose={onClose}
          showControls={false}
        />
        <div
          className="room-details-info min-h-0 overflow-y-auto overscroll-contain text-[#505c70]"
          tabIndex={0}
          role="region"
          aria-label="Room information and amenities"
        >
          <h2
            id="room-details-title"
            className="m-0 pr-12 font-sans text-[22px] leading-tight font-bold tracking-tight text-gray-900 lg:text-[26px]"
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

      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => move(-1)}
            className="absolute top-[calc(var(--photo-height,50%)/2)] left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white/90 transition hover:bg-black/65 hover:text-white min-[900px]:top-1/2 min-[900px]:-left-14 min-[900px]:h-12 min-[900px]:w-12 min-[900px]:bg-transparent min-[900px]:hover:bg-transparent min-[900px]:hover:scale-110"
          >
            <svg
              aria-hidden="true"
              className="size-6 min-[900px]:size-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => move(1)}
            className="absolute top-[calc(var(--photo-height,50%)/2)] right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white/90 transition hover:bg-black/65 hover:text-white min-[900px]:top-1/2 min-[900px]:-right-14 min-[900px]:h-12 min-[900px]:w-12 min-[900px]:bg-transparent min-[900px]:hover:bg-transparent min-[900px]:hover:scale-110"
          >
            <svg
              aria-hidden="true"
              className="size-6 min-[900px]:size-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
