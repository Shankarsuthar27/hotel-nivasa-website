import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  clampGuestCount,
  defaultRoomGuests,
  guestDescription,
  guestLimits,
  type RoomGuests,
} from "../roomGuests";

type Props = {
  rooms: RoomGuests[];
  onChange: (rooms: RoomGuests[]) => void;
  onClose: () => void;
  className: string;
};

const counters = [
  { key: "adults", label: "Adults", age: "(12+ yrs)" },
  { key: "children", label: "Children", age: "(0–11 yrs)" },
] as const;

export function RoomGuestPicker({ rooms, onChange, onClose, className }: Props) {
  const [active, setActive] = useState(rooms.length - 1);
  const panel = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const current = editor.current;
    const list = current?.parentElement;
    if (!current || !list) return;
    const top = current.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + current.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + current.offsetHeight - list.clientHeight;
    }
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [active, rooms.length]);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (!panel.current?.parentElement?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [onClose]);

  function remove(index: number) {
    if (rooms.length === 1) return;
    onChange(rooms.filter((_, i) => i !== index));
    setActive(index < active ? active - 1 : Math.min(active, rooms.length - 2));
  }

  function adjust(key: keyof RoomGuests, delta: number) {
    onChange(
      rooms.map((room, i) =>
        i === active ? { ...room, [key]: clampGuestCount(key, room[key] + delta) } : room,
      ),
    );
  }

  return (
    <div
      ref={panel}
      className={`room-guest-picker ${className}`}
      role="group"
      aria-label="Guests by room"
    >
      <div className="relative min-h-0 overflow-y-auto overscroll-contain">
        {rooms.map((room, index) => {
          const title = `Room ${index + 1}`;
          if (index !== active) {
            return (
              <div
                key={index}
                className="flex min-h-[68px] items-center gap-3 border-b border-[#f3f4f6] bg-[#f9fafb] pl-4 pr-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase text-[#6b7280]">{title}</p>
                  <p className="mt-1 text-sm font-medium text-[#111827] sm:text-[15px]">
                    {guestDescription(room)}
                  </p>
                </div>
                <button
                  type="button"
                  className="picker-action"
                  aria-label={`Edit ${title}`}
                  onClick={() => setActive(index)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${title}`}
                  className="grid size-8 cursor-pointer place-items-center text-[#9ca3af] hover:text-red-500"
                  onClick={() => remove(index)}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />
                  </svg>
                </button>
              </div>
            );
          }
          return (
            <div key={index} ref={editor} className="space-y-3.5 p-4" role="group" aria-label={title}>
              <div className="flex items-center justify-between">
                <strong className="text-lg">{title}</strong>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    className="cursor-pointer text-red-500 hover:underline"
                    onClick={() => remove(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
              {counters.map(({ key, label, age }) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <span className="block text-[15px] leading-[22px] text-[#374151]">{label}</span>
                    <small className="block text-[13px] leading-[18px] font-medium text-[#9ca3af]">{age}</small>
                  </div>
                  <div className="be-stepper flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Decrease ${key}`}
                      disabled={room[key] <= guestLimits[key].min}
                      onClick={() => adjust(key, -1)}
                    >
                      −
                    </button>
                    <b className="w-5 text-center text-lg" aria-live="polite">
                      {room[key]}
                    </b>
                    <button
                      type="button"
                      aria-label={`Increase ${key}`}
                      disabled={room[key] >= guestLimits[key].max}
                      onClick={() => adjust(key, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[#e5e7eb] px-4 py-2.5">
        <button
          type="button"
          className="picker-action"
          onClick={() => {
            onChange([...rooms, { ...defaultRoomGuests }]);
            setActive(rooms.length);
          }}
        >
          + Add Room
        </button>
        <button type="button" className="picker-apply" onClick={onClose}>
          Apply
        </button>
      </div>
    </div>
  );
}
