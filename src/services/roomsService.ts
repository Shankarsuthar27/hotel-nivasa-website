import { collection, onSnapshot, query, where, type DocumentData } from "firebase/firestore";
import { db } from "../firebase";

const PROPERTY_ID = "prop_astha_01";

export interface RoomPlan {
  id: string;
  name: string;
  originalPrice: number;
  price: number;
  extraAdult?: number;
  extraChild?: number;
}

export interface RoomCatalogItem {
  id: string;
  firestoreId: string;
  category: string;
  name: string;
  pmsName: string;
  code: string;
  kicker: string;
  badge: string;
  image: string;
  size: string;
  bed: string;
  guests: string;
  view: string;
  priceFormatted: string;
  basePrice: number;
  extraAdultPrice: number;
  extraChildPrice: number;
  maxAdults: number;
  maxChildren: number;
  availableCount: number;
  description: string;
  amenities: string[];
  plans: RoomPlan[];
}

export interface RoomAssets {
  room1: string;
  room2: string;
  room3: string;
}

/**
 * Default luxury catalog used immediately on first paint and as fallback
 * if Firestore is unreachable.
 */
export function getDefaultRoomCatalog(assets: RoomAssets): RoomCatalogItem[] {
  return [
    {
      id: "deluxe",
      firestoreId: "rt_1795427283389",
      category: "deluxe",
      name: "Nivasa Deluxe",
      pmsName: "DELUXE",
      code: "DX",
      kicker: "Quietly considered",
      badge: "Few Rooms Available",
      image: assets.room1,
      size: "310 sq ft",
      bed: "King Bed",
      guests: "Up to 4 Adults, 2 Children",
      view: "View",
      priceFormatted: "₹2,500",
      basePrice: 2500,
      extraAdultPrice: 1000,
      extraChildPrice: 250,
      maxAdults: 4,
      maxChildren: 2,
      availableCount: 6,
      description:
        "The Nivasa Deluxe offers a serene heritage escape surrounded by lush greenery, featuring comfortable interiors, charming aesthetics, and a tranquil ambience for a relaxing stay.",
      amenities: [
        "Wi-Fi Facility",
        "Television",
        "Tea/coffee Maker",
        "Bottled Water",
        "Air Conditioning",
        "+5 more",
      ],
      plans: [
        {
          id: "BSC-deluxe",
          name: "BASIC (INDIAN)",
          originalPrice: 2900,
          price: 2500,
          extraAdult: 1000,
          extraChild: 250,
        },
      ],
    },
    {
      id: "superior",
      firestoreId: "rt_1795427201150",
      category: "superior",
      name: "Nivasa Superior",
      pmsName: "SUPIRIOR",
      code: "SUP",
      kicker: "Quietly considered",
      badge: "Few Rooms Available",
      image: assets.room2,
      size: "380 sq ft",
      bed: "King Bed",
      guests: "Up to 4 Adults, 2 Children",
      view: "City & Garden View",
      priceFormatted: "₹3,000",
      basePrice: 3000,
      extraAdultPrice: 1000,
      extraChildPrice: 250,
      maxAdults: 4,
      maxChildren: 2,
      availableCount: 6,
      description:
        "Experience the perfect harmony of contemporary luxury and palace heritage in our Nivasa Superior rooms. Designed for today's modern traveller with premium hardwood flooring and generous natural light.",
      amenities: [
        "Wi-Fi Facility",
        "Television",
        "Tea/coffee Maker",
        "Bottled Water",
        "Air Conditioning",
        "+5 more",
      ],
      plans: [
        {
          id: "BSC-superior",
          name: "BASIC (INDIAN)",
          originalPrice: 3450,
          price: 3000,
          extraAdult: 1000,
          extraChild: 250,
        },
      ],
    },
    {
      id: "family",
      firestoreId: "rt_1795426301011",
      category: "family",
      name: "Nivasa Semi Deluxe",
      pmsName: "SEMI DELUXE",
      code: "SD",
      kicker: "Family & group stay",
      badge: "Few Rooms Available",
      image: assets.room3,
      size: "480 sq ft",
      bed: "1 Double + 1 Single Bed",
      guests: "Up to 4 Adults, 2 Children",
      view: "City & Courtyard View",
      priceFormatted: "₹2,000",
      basePrice: 2000,
      extraAdultPrice: 1000,
      extraChildPrice: 250,
      maxAdults: 4,
      maxChildren: 2,
      availableCount: 3,
      description:
        "Common bathroom access. Ideal for families and traveling companions, featuring one double bed and one single bed with generous lounging room and a spacious vanity desk.",
      amenities: [
        "Common Bathroom",
        "1 Double + 1 Single Bed",
        "Wi-Fi Facility",
        "Television",
        "Tea/coffee Maker",
        "+5 more",
      ],
      plans: [
        {
          id: "BSC-family",
          name: "BASIC (INDIAN)",
          originalPrice: 2300,
          price: 2000,
          extraAdult: 1000,
          extraChild: 250,
        },
      ],
    },
  ];
}

function findMatchingDefault(docId: string, data: DocumentData, defaults: RoomCatalogItem[]) {
  const code = String(data.code || "").toUpperCase();
  const rawName = String(data.name || "").toUpperCase();

  if (docId === "rt_1795427283389" || code === "DX" || rawName === "DELUXE") {
    return defaults[0];
  }
  if (
    docId === "rt_1795427201150" ||
    code === "SUP" ||
    rawName.includes("SUPIRIOR") ||
    rawName.includes("SUPERIOR")
  ) {
    return defaults[1];
  }
  if (
    docId === "rt_1795426301011" ||
    code === "SD" ||
    rawName.includes("SEMI DELUXE") ||
    rawName.includes("DOUBLE")
  ) {
    return defaults[2];
  }
  return defaults[0];
}

/**
 * Subscribes to live Firestore `properties/prop_astha_01/roomTypes`,
 * `properties/prop_astha_01/ratePlans`, and `properties/prop_astha_01/rooms`.
 */
export function subscribeToRoomCatalog(
  assets: RoomAssets,
  onUpdate: (items: RoomCatalogItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!db) {
    return () => {};
  }

  const defaults = getDefaultRoomCatalog(assets);
  let latestRoomTypes: Array<{ id: string; data: DocumentData }> = [];
  let latestRatePlans: Array<{ id: string; data: DocumentData }> = [];
  let roomCountsByType: Record<string, number> = {};

  const emitMerged = () => {
    if (latestRoomTypes.length === 0) return;

    const merged = latestRoomTypes.map(({ id, data }) => {
      const preset = findMatchingDefault(id, data, defaults);
      const slugId = preset.id;

      // Build rate plans from Firestore `ratePlans` subcollection for this roomTypeId
      const matchedPlans: RoomPlan[] = [];
      for (const rp of latestRatePlans) {
        const rpData = rp.data;
        const ratesMap = (rpData.roomTypeRates || {}) as Record<string, Record<string, unknown>>;
        const rtRate = ratesMap[id];
        if (!rtRate || rtRate.active === false) continue;

        const price = Number(rtRate.basePrice ?? data.basePrice ?? 0);
        if (price <= 0) continue;

        const rpName = String(rpData.name || rp.id);
        const mealPlanName = String(rpData.mealPlanName || "").trim();
        const planLabel = mealPlanName ? `${rpName} (${mealPlanName})` : rpName;
        const originalPrice = Number(
          rtRate.originalPrice ?? Math.round((price * 1.15) / 50) * 50
        );

        matchedPlans.push({
          id: `${rp.id}-${slugId}`,
          name: planLabel,
          originalPrice,
          price,
          extraAdult: Number(rtRate.extraAdult || data.extraAdultPrice || preset.extraAdultPrice),
          extraChild: Number(rtRate.extraChild || data.extraChildPrice || preset.extraChildPrice),
        });
      }

      // Sort BASIC (BSC) first so it is the primary starting rate
      matchedPlans.sort((a, b) => {
        if (a.id.startsWith("BSC-") && !b.id.startsWith("BSC-")) return -1;
        if (!a.id.startsWith("BSC-") && b.id.startsWith("BSC-")) return 1;
        return a.price - b.price;
      });

      const finalPlans = matchedPlans.length > 0 ? matchedPlans : preset.plans;
      const primaryPlan = finalPlans[0];
      const startingPrice = primaryPlan?.price || Number(data.basePrice || preset.basePrice);

      const availableCount =
        roomCountsByType[id] ?? Number(data.assignedRoomsCount ?? preset.availableCount);

      const maxAdults = Number(data.maxAdults ?? data.baseAdults ?? preset.maxAdults);
      const maxChildren = Number(data.maxChildren ?? preset.maxChildren);

      return {
        id: slugId,
        firestoreId: id,
        category: preset.category,
        name: String(data.displayName || preset.name),
        pmsName: String(data.name || preset.pmsName),
        code: String(data.code || preset.code),
        kicker: String(data.kicker || preset.kicker),
        badge:
          availableCount > 0
            ? availableCount <= 3
              ? `Only ${availableCount} Rooms Left`
              : "Few Rooms Available"
            : "Limited Availability",
        image:
          preset.id === "superior" || preset.id === "family"
            ? preset.image
            : String(data.imageUrl || preset.image),
        size: String(data.size || preset.size),
        bed: String(data.bed || preset.bed),
        guests: `Up to ${maxAdults} Adults, ${maxChildren} Children`,
        view: String(data.view || preset.view),
        priceFormatted: `₹${startingPrice.toLocaleString("en-IN")}`,
        basePrice: startingPrice,
        extraAdultPrice: Number(
          primaryPlan?.extraAdult ?? data.extraAdultPrice ?? preset.extraAdultPrice
        ),
        extraChildPrice: Number(
          primaryPlan?.extraChild ?? data.extraChildPrice ?? preset.extraChildPrice
        ),
        maxAdults,
        maxChildren,
        availableCount,
        description: String(data.description || preset.description),
        amenities:
          Array.isArray(data.amenities) && data.amenities.length > 0
            ? data.amenities.map(String)
            : preset.amenities,
        plans: finalPlans,
      } satisfies RoomCatalogItem;
    });

    // Keep consistent luxury ordering: Deluxe -> Superior -> Semi Deluxe
    const order = ["deluxe", "superior", "family"];
    merged.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    onUpdate(merged);
  };

  const roomTypesQuery = query(
    collection(db, "properties", PROPERTY_ID, "roomTypes"),
    where("status", "==", "ACTIVE")
  );
  const unsubTypes = onSnapshot(
    roomTypesQuery,
    (snapshot) => {
      latestRoomTypes = snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
      emitMerged();
    },
    (err) => {
      console.warn("Firestore roomTypes subscription error, using defaults:", err);
      onError?.(err);
    }
  );

  const unsubRatePlans = onSnapshot(
    collection(db, "properties", PROPERTY_ID, "ratePlans"),
    (snapshot) => {
      // Deduplicate rate plans by code (PMS may leave older rp_* docs when syncing code-keyed docs)
      const byCode = new Map<string, { id: string; data: DocumentData; ts: number }>();
      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        const codeKey = String(data.code || data.name || doc.id).trim().toUpperCase();
        const tsStr = String(data.lastSyncedAt || data.updatedAt || data.createdAt || "");
        const ts = tsStr ? Date.parse(tsStr) || 0 : 0;
        const existing = byCode.get(codeKey);
        if (!existing || ts > existing.ts || (ts === existing.ts && doc.id === codeKey)) {
          byCode.set(codeKey, { id: doc.id, data, ts });
        }
      });

      // Only keep rate plans whose latest synced status is ACTIVE
      latestRatePlans = Array.from(byCode.values())
        .filter(({ data }) => String(data.status || "").toUpperCase() === "ACTIVE")
        .map(({ id, data }) => ({ id, data }));
      emitMerged();
    },
    (err) => {
      console.warn("Firestore ratePlans subscription error:", err);
    }
  );

  const unsubRooms = onSnapshot(
    collection(db, "properties", PROPERTY_ID, "rooms"),
    (snapshot) => {
      const counts: Record<string, number> = {};
      snapshot.docs.forEach((doc) => {
        const d = doc.data();
        const typeId = String(d.roomTypeId || "");
        const isOperational = String(d.operational || "available").toLowerCase() === "available";
        if (typeId && isOperational) {
          counts[typeId] = (counts[typeId] || 0) + 1;
        }
      });
      roomCountsByType = counts;
      emitMerged();
    },
    (err) => {
      console.warn("Firestore rooms subscription error:", err);
    }
  );

  return () => {
    unsubTypes();
    unsubRatePlans();
    unsubRooms();
  };
}
