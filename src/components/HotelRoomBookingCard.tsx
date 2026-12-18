import React from "react";

export interface HotelRoomDeal {
  id: string;
  title: string;
  originalPrice: number;
  discountedPrice: number;
  priceNote: string;
}

export interface HotelRoomBookingData {
  name: string;
  image: string;
  availabilityText: string;
  size: string;
  maxGuests: string;
  view: string;
  description: string;
  amenities: string[];
  deals: HotelRoomDeal[];
}

export interface HotelRoomBookingCardProps {
  room: HotelRoomBookingData;
  onSelectDeal: (deal: HotelRoomDeal) => void;
  selectedDealId?: string | null;
  onImageClick?: () => void;
  dealSectionTitle?: string;
}

export const HotelRoomBookingCard: React.FC<HotelRoomBookingCardProps> = ({
  room,
  onSelectDeal,
  selectedDealId,
  onImageClick,
  dealSectionTitle = "Basic Deal",
}) => {
  return (
    <article className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Top Section: Room Overview (2-Column Flex) */}
      <div className="flex flex-col md:flex-row">
        {/* Left Column: Full-bleed Room Image (~35% width on desktop) */}
        <div
          className="relative group md:w-[35%] shrink-0 overflow-hidden cursor-pointer h-56 md:h-[205px]"
          role={onImageClick ? "button" : undefined}
          tabIndex={onImageClick ? 0 : undefined}
          aria-label={onImageClick ? `View ${room.name} photos in full screen` : undefined}
          onClick={onImageClick}
          onKeyDown={(e) => {
            if (onImageClick && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onImageClick();
            }
          }}
        >
          <img
            src={room.image}
            alt={room.name}
            className="object-cover w-full h-full"
          />
          {onImageClick && (
            <>
              {/* Desktop: centered hover overlay + expand button */}
              <div className="room-hover-overlay hidden md:flex" aria-hidden="true">
                <button type="button" className="expand-icon-btn" tabIndex={-1}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m4.5 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
                    />
                  </svg>
                </button>
              </div>

              {/* Mobile: always-visible top-right circular expand button */}
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                className="md:hidden absolute top-3 right-3 p-2 bg-white/90 rounded-full text-gray-800 shadow-sm flex items-center justify-center z-10 pointer-events-none"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m4.5 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
                  />
                </svg>
              </button>
            </>
          )}

          {/* Mobile: bottom-left green availability pill on image */}
          <span className="md:hidden absolute bottom-3 left-3 bg-[#10b981] text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-sm z-10">
            {room.availabilityText}
          </span>
        </div>

        {/* Right Column: Room Details (~65% width) */}
        <div className="md:w-[65%] p-5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xl font-bold text-gray-900 m-0">{room.name}</h2>
            <span className="hidden md:inline-block bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap">
              {room.availabilityText}
            </span>
          </div>

          {/* Metadata Row */}
          <div className="text-sm text-gray-500 mt-1">
            {room.size} • {room.maxGuests} • {room.view}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed mt-3 line-clamp-2 mb-0">
            {room.description}
          </p>

          {/* Amenities Row */}
          <div className="flex flex-wrap gap-2 mt-4">
            {room.amenities.map((amenity) => (
              <span
                key={amenity}
                className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-md"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Rate Plans / Deals */}
      <div className="p-5 pt-4 border-t border-gray-100">
        <div className="text-sm font-bold text-gray-900 mb-3">{dealSectionTitle}</div>

        <div className="flex flex-col gap-3">
          {room.deals.map((deal) => {
            const isSelected = selectedDealId === deal.id;
            return (
              <div
                key={deal.id}
                className={`border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white ${
                  isSelected ? "border-[#bfa888] ring-1 ring-[#cbb89d]" : "border-gray-200"
                }`}
              >
                {/* Left Side: Plan Title */}
                <div className="text-base font-bold text-gray-900">{deal.title}</div>

                {/* Right Side: Pricing Block + Action Button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-5">
                  <div className="text-left sm:text-right min-w-0 flex-1 sm:flex-initial">
                    <div>
                      {deal.originalPrice > deal.discountedPrice && (
                        <span className="text-sm text-gray-400 line-through mr-2">
                          ₹{deal.originalPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                      <span className="text-lg font-bold text-gray-900">
                        ₹{deal.discountedPrice.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 leading-snug">{deal.priceNote}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectDeal(deal)}
                    className={`w-[122px] h-[42px] px-4 rounded-lg text-[13px] tracking-[0.04em] whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#072154]/30 ${
                      isSelected
                        ? "bg-[#f2ca76] hover:bg-[#eab958] text-[#072154] border border-[#d6a94e] font-bold shadow-sm"
                        : "bg-[#072154] hover:bg-[#0d2f6e] text-white border border-[#072154] font-semibold shadow-sm hover:shadow"
                    }`}
                  >
                    {isSelected ? "Selected ✓" : "Select"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
};
