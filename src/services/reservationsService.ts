import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

const PROPERTY_ID = "prop_astha_01";


// const PROPERTY_ID = "prop_hotel_sun_56979";



export interface ConfirmBookingPayload {
  bookingId: string;
  roomTypeId: string;
  roomTypeName: string;
  roomTypeCode: string;
  displayRoomName: string;
  planId: string;
  planName: string;
  ratePlanCode: string;
  baseRatePerNight: number;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  totalRoomCharges: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  promoCode?: string;
  payment?: {
    method?: string;
    status?: "PAID" | "PENDING";
    reference?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  };
  guest: {
    title: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dob: string;
    country: string;
    city: string;
    state: string;
    pincode: string;
    gstNumber: string;
    specialRequests: string;
  };
}

export interface SaveReservationResult {
  savedToFirestore: boolean;
  reservationId: string;
  error?: string;
}

export async function saveConfirmedBookingToFirestore(
  input: ConfirmBookingPayload
): Promise<SaveReservationResult> {
  if (!db) {
    return {
      savedToFirestore: false,
      reservationId: input.bookingId,
      error: "Firestore is not configured.",
    };
  }

  const now = new Date();
  const isoNow = now.toISOString();
  const bookingDate = isoNow.slice(0, 10);
  const bookingTime = now.toTimeString().slice(0, 5);
  const bookingDateFormatted = now.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const fullName = `${input.guest.title} ${input.guest.firstName} ${input.guest.lastName}`.trim();
  const reservationId = `res_${input.bookingId.replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase()}_${Date.now().toString().slice(-4)}`;

  const reservationDoc = {
    id: reservationId,
    _firestoreDocId: reservationId,
    propertyId: PROPERTY_ID,
    bookingReference: `#${input.bookingId}`,
    status: "confirmed",
    bookingSource: "website",
    marketSegment: "direct",
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    checkInTime: "14:00",
    checkOutTime: "11:00",
    arrivalTime: "14:00",
    nights: input.nights,
    adults: input.adults,
    children: input.children,
    roomsCount: input.roomsCount,
    roomId: "",
    roomNumber: "",
    roomTypeId: input.roomTypeId,
    roomType: input.roomTypeName,
    roomTypeName: input.roomTypeName,
    roomTypeCode: input.roomTypeCode,
    displayRoomName: input.displayRoomName,
    ratePlanCode: input.ratePlanCode,
    ratePlanName: input.planName,
    baseRatePerNight: input.baseRatePerNight,
    totalRoomCharges: input.totalRoomCharges,
    discountAmount: input.discountAmount,
    promoCode: input.promoCode || "",
    taxAmount: input.taxAmount,
    totalAmount: input.totalAmount,
    paidAmount: input.totalAmount,
    advanceAmount: input.totalAmount,
    balanceDue: 0,
    isTaxInclusive: false,
    isTaxExempt: false,
    billTo: "Guest",
    paymentMethod: input.payment?.method || "Razorpay",
    paymentStatus: input.payment?.status || "PAID",
    paymentReference: input.payment?.reference || input.payment?.razorpayPaymentId || "Website Direct Payment",
    razorpayOrderId: input.payment?.razorpayOrderId || "",
    razorpayPaymentId: input.payment?.razorpayPaymentId || "",
    razorpaySignature: input.payment?.razorpaySignature || "",
    guestName: fullName,
    guestEmail: input.guest.email,
    guestPhone: input.guest.phone,
    guestGstin: input.guest.gstNumber || "",
    specialRequests: input.guest.specialRequests || "",
    notes: input.guest.specialRequests || "",
    nationality: input.guest.country === "India" ? "Indian" : input.guest.country,
    company: "",
    bookingDate,
    bookingTime,
    bookingDateFormatted,
    createdAt: isoNow,
    updatedAt: isoNow,
    lastSyncedAt: isoNow,
    sendConfirmationMail: true,
    isVIP: false,
    isSingleLady: false,
    isComplimentary: false,
    noPosting: false,
    applyToAllRooms: false,
    additionalGuests: [],
    configuredRooms: [
      {
        roomTypeId: input.roomTypeId,
        roomTypeName: input.roomTypeName,
        ratePlanCode: input.ratePlanCode,
        rate: input.baseRatePerNight,
        adults: input.adults,
        children: input.children,
        inclTax: false,
      },
    ],
    primaryGuest: {
      title: input.guest.title,
      firstName: input.guest.firstName,
      lastName: input.guest.lastName,
      name: fullName,
      email: input.guest.email,
      phone: input.guest.phone,
      mobile: input.guest.phone,
      birthDate: input.guest.dob || "",
      country: input.guest.country,
      state: input.guest.state || "",
      city: input.guest.city,
      zip: input.guest.pincode || "",
      address: "",
      gstin: input.guest.gstNumber || "",
      nationality: input.guest.country === "India" ? "Indian" : input.guest.country,
      guestType: "Adult",
      isPrimary: true,
      isVIP: false,
    },
    auditLogs: [
      {
        id: `at_${Date.now()}_web`,
        timestamp: isoNow.replace("T", " ").slice(0, 19),
        createdAtMs: Date.now(),
        actor: "WEBSITE BOOKING",
        userName: fullName,
        action: "CREATE_RESERVATION",
        entity: "RESERVATION",
        entityId: `#${input.bookingId}`,
        reservationId,
        bookingReference: `#${input.bookingId}`,
        details: `Confirmed online booking for ${fullName} (${input.displayRoomName}, ${input.nights} Night(s)). Paid: ₹${input.totalAmount.toLocaleString("en-IN")}`,
        meta: {
          actionType: "RESERVATION_CREATED",
          reservationId,
          bookingReference: `#${input.bookingId}`,
          guestName: fullName,
          status: "CONFIRMED",
          bookingSource: "website",
          nights: input.nights,
          rooms: input.roomsCount,
          totalAmount: input.totalAmount,
          paidAmount: input.totalAmount,
          stayDates: `${input.checkInDate} → ${input.checkOutDate}`,
        },
      },
    ],
  };

  try {
    await setDoc(
      doc(db, "properties", PROPERTY_ID, "website booking", reservationId),
      reservationDoc
    );
    return {
      savedToFirestore: true,
      reservationId,
    };
  } catch (err) {
    const lastError = err instanceof Error ? err.message : String(err);
    console.error("Failed to save website booking to Firestore:", lastError);
    return {
      savedToFirestore: false,
      reservationId,
      error: lastError,
    };
  }
}
