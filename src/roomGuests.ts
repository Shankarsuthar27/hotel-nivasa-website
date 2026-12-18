export type RoomGuests = { adults: number; children: number };

export const defaultRoomGuests: RoomGuests = { adults: 2, children: 0 };
export const guestLimits = {
  adults: { min: 1, max: 2 },
  children: { min: 0, max: 2 },
};

export function clampGuestCount(key: keyof RoomGuests, count: number) {
  const { min, max } = guestLimits[key];
  return Math.min(max, Math.max(min, Number.isNaN(count) ? min : count));
}

export function guestTotals(rooms: RoomGuests[]) {
  return rooms.reduce(
    (total, room) => ({
      adults: total.adults + room.adults,
      children: total.children + room.children,
      rooms: rooms.length,
    }),
    { adults: 0, children: 0, rooms: rooms.length },
  );
}

export function guestDescription({ adults, children }: RoomGuests) {
  return `${adults} ${adults === 1 ? "Adult" : "Adults"}, ${children} ${children === 1 ? "Child" : "Children"}`;
}

export function writeGuestParams(params: URLSearchParams, rooms: RoomGuests[]) {
  const totals = guestTotals(rooms);
  for (const key of ["adults", "children", "rooms", "roomData"]) params.delete(key);
  if (totals.adults !== 2 || rooms.length > 1) params.set("adults", String(totals.adults));
  if (totals.children) params.set("children", String(totals.children));
  if (rooms.length > 1) {
    params.set("rooms", String(rooms.length));
    params.set("roomData", rooms.map(({ adults, children }) => `${adults}-${children}`).join(","));
  }
}

export function readGuestParams(params: URLSearchParams): RoomGuests[] {
  const data = params.get("roomData");
  if (data && /^\d+-\d+(,\d+-\d+)*$/.test(data)) {
    return data.split(",").map((entry) => {
      const [adults, children] = entry.split("-").map(Number);
      return {
        adults: clampGuestCount("adults", adults),
        children: clampGuestCount("children", children),
      };
    });
  }

  // Older links only have totals. Reserve an adult for each remaining room.
  const rawCount = params.get("rooms") ?? "1";
  const count = /^\d{1,3}$/.test(rawCount) ? Math.max(1, Number(rawCount)) : 1;
  let adults = parseInt(params.get("adults") ?? "", 10) || count * defaultRoomGuests.adults;
  let children = parseInt(params.get("children") ?? "", 10) || 0;
  return Array.from({ length: count }, (_, index) => {
    const room = {
      adults: clampGuestCount("adults", adults - (count - index - 1)),
      children: clampGuestCount("children", children),
    };
    adults -= room.adults;
    children -= room.children;
    return room;
  });
}
