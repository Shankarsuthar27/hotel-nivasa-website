import { useEffect, useRef, useState } from "react";
import logoImg from "./assets/hotel_nivasa_logo_transparent.png";
import room1Img from "./assets/nivasa-deluxe.jpg";
import room1Img2 from "./assets/nivasa-deluxe-2.jpg";
import room1Img3 from "./assets/nivasa-deluxe-3.jpg";
import roomAmenitiesTrayImg from "./assets/nivasa-amenities-tray.jpg";
import roomBathMirrorImg from "./assets/nivasa-bath-mirror.jpg";
import roomBathSuiteImg from "./assets/nivasa-bath-suite.jpg";
import roomTeaServiceImg from "./assets/nivasa-tea-service.jpg";
import roomRainShowerImg from "./assets/nivasa-rain-shower.jpg";
import room2Img from "./assets/nivasa-superior.jpg";
import room3Img from "./assets/nivasa-double-single.jpg";
import heroLoungeImg from "./assets/hero-lounge.jpg";
import heroReceptionDeskImg from "./assets/hero-reception-desk.jpg";
import heroReceptionImg from "./assets/hero-reception.jpg";
import heroExteriorImg from "./assets/hero-exterior.jpg";
import {
  getDefaultRoomCatalog,
  subscribeToRoomCatalog,
  type RoomCatalogItem,
} from "./services/roomsService";
import {
  calculatePayableAmount,
  calculateTaxAmount,
  DEFAULT_TAX_SETTINGS,
  getTaxRateForAmount,
  splitTaxAmount,
  subscribeToTaxSettings,
  type TaxSettings,
} from "./services/taxService";
import { saveConfirmedBookingToFirestore } from "./services/reservationsService";
import {
  createRazorpayOrder,
  openRazorpayCheckout,
  verifyRazorpayPayment,
} from "./services/razorpayService";
import { HotelRoomBookingCard } from "./components/HotelRoomBookingCard";

const photos = {
  hero: heroExteriorImg,
  courtyard: heroLoungeImg,
  detail: roomTeaServiceImg,
  room1: room1Img,
  room1Alt: room1Img2,
  room1Alt2: room1Img3,
  amenitiesTray: roomAmenitiesTrayImg,
  bathMirror: roomBathMirrorImg,
  bathSuite: roomBathSuiteImg,
  teaService: roomTeaServiceImg,
  rainShower: roomRainShowerImg,
  room2: room2Img,
  room3: room3Img,
  dining: roomTeaServiceImg,
  fort: heroReceptionImg,
  hall: heroReceptionDeskImg,
  architecture: heroExteriorImg,
};

const heroSlides = [
  {
    url: heroExteriorImg,
    title: "Hotel Nivasa Exterior, Station Road Jalore",
    caption: "Meenakshi Tower · Shivaji Nagar, Jalore",
  },
  {
    url: heroReceptionImg,
    title: "Hotel Nivasa Reception & Lobby, Jalore",
    caption: "Warm 24-Hour Front Desk Welcome",
  },
  {
    url: heroLoungeImg,
    title: "Hotel Nivasa Guest Lounge",
    caption: "Modern Comfort & Serene Seating",
  },
  {
    url: heroReceptionDeskImg,
    title: "Hotel Nivasa Concierge & Front Desk",
    caption: "Station Road, Jalore",
  },
 
  

  


  

  
];

type IconName =
  | "calendar"
  | "users"
  | "concierge"
  | "wifi"
  | "dining"
  | "parking"
  | "compass"
  | "celebration"
  | "arrow"
  | "pin"
  | "train"
  | "plane"
  | "close"
  | "menu"
  | "chevron"
  | "check"
  | "tag"
  | "shield"
  | "expand";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    calendar: (
      <>
        <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20c0-4 2-7 6-7s6 3 6 7M16 5a3 3 0 0 1 0 6M17 14c2.5.5 4 2.5 4 6" />
      </>
    ),
    concierge: (
      <>
        <path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 11V8" />
        <circle cx="12" cy="6" r="2" />
      </>
    ),
    wifi: (
      <>
        <path d="M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9.5 17a4 4 0 0 1 5 0" />
        <circle cx="12" cy="20" r=".7" fill="currentColor" />
      </>
    ),
    dining: (
      <>
        <path d="M7 3v8M4 3v5c0 2 6 2 6 0V3M7 11v10M16 3v18M16 3c4 2 5 8 0 10" />
      </>
    ),
    parking: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </>
    ),
    celebration: (
      <>
        <path d="m5 20 3-10 6 6-9 4ZM14 4l1 3M19 7l-3 1M18 13l3 1M10 3l2 2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    train: (
      <>
        <rect x="5" y="3" width="14" height="15" rx="3" />
        <path d="M5 10h14M8 21l2-3M16 21l-2-3M9 6h6" />
        <circle cx="9" cy="14" r="1" />
        <circle cx="15" cy="14" r="1" />
      </>
    ),
    plane: (
      <>
        <path d="m22 2-8 20-3-9-9-3 20-8ZM11 13l4-4" />
      </>
    ),
    close: (
      <>
        <path d="m5 5 14 14M19 5 5 19" />
      </>
    ),
    menu: (
      <>
        <path d="M3 7h18M3 12h18M3 17h18" />
      </>
    ),
    chevron: (
      <>
        <path d="m8 10 4 4 4-4" />
      </>
    ),
    check: (
      <>
        <path d="M20 6 9 17l-5-5" />
      </>
    ),
    tag: (
      <>
        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
        <path d="M7 7h.01" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </>
    ),
    expand: (
      <>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m4.5 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
        />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

const defaultRoomCatalog = getDefaultRoomCatalog({
  room1: room1Img,
  room2: room2Img,
  room3: room3Img,
});

const gallery = [
  {
    src: heroExteriorImg,
    category: "architecture",
    alt: "Hotel Nivasa Exterior Building at Meenakshi Tower, Station Road Jalore",
  },
  {
    src: heroReceptionImg,
    category: "architecture",
    alt: "Hotel Nivasa Reception & Lobby Desk in Jalore",
  },
  {
    src: heroLoungeImg,
    category: "courtyards",
    alt: "Hotel Nivasa Guest Waiting Lounge & Seating Area",
  },
  {
    src: heroReceptionDeskImg,
    category: "architecture",
    alt: "Hotel Nivasa 24-Hour Front Desk & Concierge",
  },
  { src: photos.room1, category: "chambers", alt: "Nivasa Deluxe King Room at Hotel Nivasa Jalore" },
  { src: photos.room1Alt, category: "chambers", alt: "Nivasa Deluxe Room Interior & Seating at Hotel Nivasa Jalore" },
  { src: photos.room1Alt2, category: "chambers", alt: "Nivasa Deluxe Twin & Family Bed Layout at Hotel Nivasa Jalore" },
  { src: photos.amenitiesTray, category: "chambers", alt: "Hotel Nivasa In-Room Tea Tray & Toiletries Kit" },
  { src: photos.bathMirror, category: "chambers", alt: "Illuminated LED Vanity Mirror & Washbasin at Hotel Nivasa" },
  { src: photos.bathSuite, category: "chambers", alt: "Modern Marble En-Suite Bathroom at Hotel Nivasa Jalore" },
  { src: photos.teaService, category: "chambers", alt: "Complimentary Tea & Glass Carafe Service at Hotel Nivasa" },
  { src: photos.rainShower, category: "chambers", alt: "Rain Shower & Bath Amenities at Hotel Nivasa Jalore" },
  { src: photos.room2, category: "chambers", alt: "Nivasa Superior Room at Hotel Nivasa Jalore" },
  { src: photos.room3, category: "chambers", alt: "Nivasa Double & Single Bed Family Room at Hotel Nivasa Jalore" },
];

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/travel/search?q=hotel%20nivasa%20jalore&g2lbs=ALtlIY2fl56SRaG4T8QuR4pCYYPEvQckWPi6mGhVpCjaQgVBEXbK49PfeHGhfqWXAl7esjDDJndrkhm8TVaysTR-lDlW-Tj7c78ReK5Q7fxkVk6nT-fjL2DtqFLYdXS6ZV1i7GjfsmFGRDbfxHfeyXNedSPxvhl9KdonfT5IvDZQObelWvVhYwJuzq2JUfciS4C0OPMbNRPn6bHlh33cPvPaGaOYqeEKm2PTjMTqTq0xcytQdhRmn7FskjhGvIXadIHOi7IaKrdV&hl=en-IN&gl=in&cs=1&ssta=1&ts=CAEaKwopEicyJTB4Mzk0MzAxYzU5OGFhNGY5ZDoweGEyNDRhYTM2MWE2ZmNjNmI&qs=CAEyFENnc0k2NWlfMC1IR3FxS2lBUkFCOAI&ap=ugEHcmV2aWV3cw&ictx=111&ved=0CAAQ5JsGahcKEwi41YOyz9yYAxUAAAAAHQAAAAAQBg";

const googleReviews = [
  {
    author: "Mahesh Kumawat",
    rating: 5,
    timeAgo: "Edited a day ago",
    text: "Done",
    avatarUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocLphaWAM2Lm8lRRQAxbhkMGwmhcLRqK14V9m8EyaTqtDpD0x1Q=s80-rp-mo-br100",
  },
  {
    author: "Dhanaram Jangid",
    rating: 5,
    timeAgo: "a day ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocLZk0vtek5a9wkA585PPC3BhdpDObVeWZAjTFzpsk68LCaNqw=s80-rp-mo-br100",
  },
  {
    author: "Rajendra Kumar Joshi",
    rating: 5,
    timeAgo: "a day ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjU4nX3DCaaC-Hiz7Njod8ENDPuQitEj3c2C2NuiOWj5RBHF1MFAkQ=s80-rp-mo-br100",
  },
  {
    author: "Jeetu Prajapat",
    rating: 5,
    timeAgo: "4 days ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocIO259_N1Th5XgFhzBt7K4zgOl9h9pjTrZfGZNyjIx5m237ZA=s80-rp-mo-br100",
  },
  {
    author: "Hitesh Kumar",
    rating: 5,
    timeAgo: "a week ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjWqnFF_Lqvk0GJexg9hZxrWl1oetk0v1OvznGsKUfaxlI5Vplc=s80-rp-mo-br100",
  },
  {
    author: "shankar suthar 27",
    rating: 5,
    timeAgo: "2 weeks ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjWJOLhOn_X9nAVUEKOn4KVDmbqiCTZWTAypeW1Wdy__dV1THUc=s80-rp-mo-br100",
  },
  {
    author: "Asthasoft Technologies Pvt. Ltd.",
    rating: 5,
    timeAgo: "a month ago",
    text: "",
    avatarUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocLXhwIBV9Fz9nDOHclALrfcDonbMWP0dwIqP4MFEYGMt8Lmxq47Tw=s80-rp-mo-br100",
  },
];

function formatBEDate(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`);
  return {
    short: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" }),
    full: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    weekday: d.toLocaleDateString("en-US", { weekday: "long" }),
  };
}

type LocalLandingPage = {
  slug: string;
  town: string;
  title: string;
  metaDescription: string;
  h1: string;
  distance: string;
  highway: string;
  intro: string;
  whyChoose: string[];
  highlights: string;
};

const localLandingPages: Record<string, LocalLandingPage> = {
  "/hotel-near-ahore": {
    slug: "/hotel-near-ahore",
    town: "Ahore",
    title: "Best Hotel Near Ahore | Luxury Stay at Hotel Nivasa Jalore",
    metaDescription:
      "Looking for a luxury hotel near Ahore? Hotel Nivasa on Station Road, Jalore is just 25 minutes from Ahore with spacious rooms, parking & Marwari dining.",
    h1: "Best Hotel Near Ahore — Luxury Stay at Hotel Nivasa Jalore",
    distance: "~18 km · 25 mins from Ahore",
    highway: "Direct access via NH-325 (Jalore–Ahore Highway)",
    intro:
      "Located on Station Road in Shivaji Nagar, Jalore, Hotel Nivasa is the premier luxury hotel near Ahore for business travelers, wedding guests, and families visiting Jalore District. Just a smooth 25-minute drive from Ahore town via NH-325, our boutique heritage property offers quiet, air-conditioned comfort far superior to standard roadside lodges.",
    whyChoose: [
      "Only 18 km (25 minutes) from Ahore via NH-325 with effortless arrival at Station Road, Jalore",
      "Spacious Deluxe, Superior, and Family (Double + Single Bed) rooms starting from ₹4,800/night",
      "Secure on-site private parking, 24-hour front desk check-in, and high-speed Wi-Fi",
      "Authentic Royal Marwari dining prepared fresh daily with seasonal regional ingredients",
    ],
    highlights:
      "Whether you are attending a family celebration in Ahore, visiting regional offices, or exploring historic temples and Suvarnagiri Fort in Jalore, Hotel Nivasa combines traditional Marwari warmth with modern hospitality. Book directly online for guaranteed best rates and priority check-in.",
  },
  "/hotel-near-bhinmal": {
    slug: "/hotel-near-bhinmal",
    town: "Bhinmal",
    title: "Best Hotel Near Bhinmal | Room Booking – Hotel Nivasa Jalore",
    metaDescription:
      "Book the best hotel near Bhinmal at Hotel Nivasa Jalore. Spacious family rooms, Marwari dining & secure parking with easy connectivity from Bhinmal.",
    h1: "Best Hotel Near Bhinmal — Room Booking at Hotel Nivasa Jalore",
    distance: "~72 km · 1 hr 20 mins from Bhinmal",
    highway: "Smooth connectivity via SH-16 & Jalore Station Road",
    intro:
      "Travelers seeking a refined, dependable hotel near Bhinmal choose Hotel Nivasa in Jalore for its serene boutique atmosphere, artisanal interiors, and direct highway access. Positioned centrally on Station Road near Jalore Railway Station, our property serves guests traveling between Bhinmal, Sundha Mata Temple, and Jodhpur.",
    whyChoose: [
      "Convenient regional hub ~72 km from Bhinmal with direct road & rail links at Jalore Station",
      "Ideal stopover for pilgrims visiting Sundha Mataji and families traveling across Marwar",
      "Thoughtfully appointed chambers with king beds, climate control, and private courtyard views",
      "Instant online room booking with flexible meal plans (Breakfast, MAP, and All Meals)",
    ],
    highlights:
      "After a long journey from Bhinmal or a day of business and pilgrimage, unwind in quiet luxury at Hotel Nivasa. Enjoy freshly cooked Rajasthani thalis, dedicated concierge assistance for local excursions, and safe parking for private vehicles.",
  },
  "/hotel-near-sanchore": {
    slug: "/hotel-near-sanchore",
    town: "Sanchore",
    title: "Hotel Near Sanchore | Luxury Rooms at Hotel Nivasa Jalore",
    metaDescription:
      "Searching for a luxury hotel near Sanchore? Stay at Hotel Nivasa on Station Road, Jalore with modern rooms, secure parking, and direct online booking.",
    h1: "Hotel Near Sanchore — Luxury Rooms at Hotel Nivasa Jalore",
    distance: "~135 km · 2 hrs 15 mins from Sanchore",
    highway: "Connected via NH-168A & Bhinmal–Jalore Corridor",
    intro:
      "For corporate executives, highway travelers, and families looking for an upscale hotel near Sanchore, Hotel Nivasa in Jalore delivers boutique heritage hospitality worth the drive. Situated on Station Road in Shivaji Nagar, we provide a peaceful sanctuary with contemporary comforts and attentive 24-hour service.",
    whyChoose: [
      "Preferred luxury accommodation for Sanchore–Jalore–Jodhpur business and family routes",
      "Family-friendly Double & Single Bed suites accommodating up to 3 guests comfortably",
      "24-hour concierge, reliable high-speed Wi-Fi for remote work, and GST-compliant invoicing",
      "Celebration lawn and curated Royal Marwari dining for group gatherings and stays",
    ],
    highlights:
      "Skip basic transit motels and enjoy a restful night in Jalore's finest boutique address. Whether you are heading toward Sanchore, Barmer, or Mount Abu, Hotel Nivasa ensures seamless check-in, spotless rooms, and direct booking savings with promo code NIVASA10.",
  },
  "/hotel-near-takhatgarh": {
    slug: "/hotel-near-takhatgarh",
    town: "Takhatgarh",
    title: "Best Hotel Near Takhatgarh | Hotel Nivasa Jalore Booking",
    metaDescription:
      "Book the best hotel near Takhatgarh at Hotel Nivasa Jalore. Just 50 minutes away via Ahore–Takhatgarh Road with luxury rooms, parking & Marwari dining.",
    h1: "Best Hotel Near Takhatgarh — Hotel Nivasa Jalore Booking",
    distance: "~48 km · 50 mins from Takhatgarh",
    highway: "Easy drive via Takhatgarh–Ahore–Jalore Road (NH-325)",
    intro:
      "Hotel Nivasa is the closest luxury boutique hotel near Takhatgarh, located just 50 minutes away in the heart of Jalore on Station Road. Guests visiting Takhatgarh, Sanderao, and Sumerpur frequently stay with us for our tranquil ambiance, spacious rooms, and warm Rajasthani hospitality.",
    whyChoose: [
      "Quick 48 km (50-minute) drive from Takhatgarh via smooth NH-325 highway connectivity",
      "Minutes from Jalore Railway Station for guests arriving by train to visit Takhatgarh",
      "Quiet heritage courtyard setting with Deluxe, Superior, and Family rooms",
      "Complimentary morning tea, secure parking, and Royal Marwari dining on-site",
    ],
    highlights:
      "Perfect for NRI families, wedding parties, and business visitors traveling to Takhatgarh and nearby towns, Hotel Nivasa offers clean, refined rooms and effortless online reservations. Reserve your room directly on our website for instant confirmation.",
  },
};

function LotusMark() {
  return (
    <div className="lotus-mark" aria-hidden="true">
      <span>◆</span>
      <i />
      <span>◆</span>
    </div>
  );
}

export default function App() {
  const [roomCatalog, setRoomCatalog] = useState<RoomCatalogItem[]>(defaultRoomCatalog);
  const [taxSettings, setTaxSettings] = useState<TaxSettings>(DEFAULT_TAX_SETTINGS);
  const bookingRooms = roomCatalog;
  const rooms = roomCatalog.map((r) => ({ ...r, price: r.priceFormatted }));

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [checkIn, setCheckIn] = useState("2026-11-19");
  const [checkOut, setCheckOut] = useState("2026-11-20");
  const checkInDateInputRef = useRef<HTMLInputElement>(null);
  const checkOutDateInputRef = useRef<HTMLInputElement>(null);
  const [guestOpen, setGuestOpen] = useState(false);
  const [beGuestOpen, setBeGuestOpen] = useState(false);
  const [bookingSummaryOpen, setBookingSummaryOpen] = useState(false);
  const [checkoutSummaryOpen, setCheckoutSummaryOpen] = useState(false);
  const [guests, setGuests] = useState({ adults: 2, children: 0, rooms: 1 });
  const [roomFilter, setRoomFilter] = useState("all");
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [lightbox, setLightbox] = useState<{
    items: { src: string; alt: string }[];
    index: number;
  } | null>(null);

  const openRoomLightbox = (roomId: string, primaryImage: string, roomName: string) => {
    const sharedAmenityPhotos = [
      { src: photos.amenitiesTray, alt: `${roomName} — Complimentary Tea Tray & Hotel Nivasa Toiletries` },
      { src: photos.teaService, alt: `${roomName} — In-Room Tea & Glass Carafe Service` },
      { src: photos.bathSuite, alt: `${roomName} — Modern Marble En-Suite Bathroom` },
      { src: photos.bathMirror, alt: `${roomName} — Illuminated LED Vanity Mirror` },
      { src: photos.rainShower, alt: `${roomName} — Rain Shower & Bath Dispensers` },
    ];
    if (roomId === "deluxe") {
      setLightbox({
        items: [
          { src: primaryImage, alt: `${roomName} — King Bed & Wardrobe at Hotel Nivasa Jalore` },
          { src: photos.room1Alt, alt: `${roomName} — Full Room View & Lounge Chair at Hotel Nivasa Jalore` },
          { src: photos.room1Alt2, alt: `${roomName} — Twin Bed & Work Desk Layout at Hotel Nivasa Jalore` },
          ...sharedAmenityPhotos,
        ],
        index: 0,
      });
      return;
    }
    setLightbox({
      items: [{ src: primaryImage, alt: `${roomName} at Hotel Nivasa Jalore` }, ...sharedAmenityPhotos],
      index: 0,
    });
  };
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
      const hash = window.location.hash.toLowerCase();
      if (path.includes("/checkout") || hash === "#checkout") {
        return "/checkout";
      }
      if (path.includes("/availability") || hash === "#availability") {
        return "/availability";
      }
      if (path === "/visit-us-on") {
        return path;
      }
      if (localLandingPages[path]) {
        return path;
      }
    }
    return "/";
  });
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const [reviewSlideIndex, setReviewSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const nextHeroSlide = () => {
    setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevHeroSlide = () => {
    setCurrentHeroSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const [bookingOpen, setBookingOpen] = useState(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      return path.includes("/availability") || hash === "#availability";
    }
    return false;
  });
  const [bookingError, setBookingError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<{
    roomId: string;
    roomName: string;
    planId: string;
    planName: string;
    price: number;
  } | null>(null);

  // Subscribe to live Firestore room types & room inventory
  useEffect(() => {
    const unsubscribe = subscribeToRoomCatalog(
      { room1: room1Img, room2: room2Img, room3: room3Img },
      (liveCatalog) => {
        setRoomCatalog(liveCatalog);
        setSelectedPlan((prev) => {
          if (!prev) return prev;
          const matchingRoom = liveCatalog.find((r) => r.id === prev.roomId);
          const matchingPlan = matchingRoom?.plans.find((p) => p.id === prev.planId);
          if (!matchingRoom || !matchingPlan) return prev;
          if (matchingPlan.price === prev.price && matchingRoom.name === prev.roomName) {
            return prev;
          }
          return {
            ...prev,
            roomName: matchingRoom.name,
            planName: matchingPlan.name,
            price: matchingPlan.price,
          };
        });
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => subscribeToTaxSettings(setTaxSettings), []);

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [guestForm, setGuestForm] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [checkoutForm, setCheckoutForm] = useState({
    title: "Mr.",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    country: "India",
    city: "",
    state: "",
    pincode: "",
    gstNumber: "",
    specialRequests: "",
    agreeTerms: false,
    agreeCancellation: false,
  });
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingId: string;
    roomName: string;
    planName: string;
    checkIn: string;
    checkOut: string;
    total: number;
    guestName: string;
    email?: string;
    phone?: string;
    paymentId?: string;
    firestoreSynced?: boolean;
  } | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const bookingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredGallery =
    galleryFilter === "all" ? gallery : gallery.filter((item) => item.category === galleryFilter);

  // Synchronize route with browser URL, query parameters, and back/forward history
  useEffect(() => {
    if (typeof window === "undefined") return;

    const parseUrl = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);

      const qIn = params.get("checkIn");
      const qOut = params.get("checkOut");
      const qRoom = params.get("room");
      const qPlan = params.get("plan");
      const qAdults = params.get("adults");
      const qRooms = params.get("rooms");
      const qChildren = params.get("children");

      if (qIn) setCheckIn(qIn);
      if (qOut) setCheckOut(qOut);
      if (qAdults) setGuests((g) => ({ ...g, adults: Math.max(1, parseInt(qAdults) || 1) }));
      if (qRooms) setGuests((g) => ({ ...g, rooms: Math.max(1, parseInt(qRooms) || 1) }));
      if (qChildren) setGuests((g) => ({ ...g, children: Math.max(0, parseInt(qChildren) || 0) }));

      let matched: {
        roomId: string;
        roomName: string;
        planId: string;
        planName: string;
        price: number;
      } | null = null;

      if (qRoom) {
        const match = bookingRooms.find(
          (r) => r.id === qRoom.toLowerCase() || r.name.toLowerCase().includes(qRoom.toLowerCase())
        );
        if (match) {
          const matchedPlan = qPlan
            ? match.plans.find((p) => p.id === qPlan) || match.plans[0]
            : match.plans[0];
          matched = {
            roomId: match.id,
            roomName: match.name,
            planId: matchedPlan.id,
            planName: matchedPlan.name,
            price: matchedPlan.price,
          };
          setSelectedPlan(matched);
        }
      }

      const knownSections = ["story", "accommodations", "dining", "experiences", "gallery", "contact"];
      const matchedSection = knownSections.find(
        (sec) =>
          path.endsWith(`/${sec}`) ||
          path.endsWith(`/${sec}/`) ||
          path.includes(`/${sec}/`) ||
          hash === `#${sec}`
      );

      const normalizedPath = path.replace(/\/+$/, "") || "/";
      const isCheckout = path.includes("/checkout") || hash === "#checkout";
      const isAvailability = path.includes("/availability") || hash === "#availability";
      const isLocalPage = Boolean(localLandingPages[normalizedPath]);
      const isVisitUsPage = normalizedPath === "/visit-us-on";

      if (isCheckout) {
        setCurrentRoute("/checkout");
        setBookingOpen(false);
        if (!selectedPlan && !matched) {
          setSelectedPlan({
            roomId: bookingRooms[0].id,
            roomName: bookingRooms[0].name,
            planId: bookingRooms[0].plans[0].id,
            planName: bookingRooms[0].plans[0].name,
            price: bookingRooms[0].plans[0].price,
          });
        }
      } else if (isAvailability) {
        setCurrentRoute("/availability");
        setBookingOpen(true);
      } else if (isLocalPage || isVisitUsPage) {
        setCurrentRoute(normalizedPath);
        setBookingOpen(false);
        setCheckoutOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setCurrentRoute("/");
        setBookingOpen(false);
        setCheckoutOpen(false);
        if (matchedSection) {
          setTimeout(() => {
            const el = document.getElementById(matchedSection);
            el?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        } else if (hash && hash !== "#top") {
          setTimeout(() => {
            const el = document.getElementById(hash.replace("#", ""));
            el?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      }
    };

    parseUrl();

    window.addEventListener("popstate", parseUrl);
    return () => window.removeEventListener("popstate", parseUrl);
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (lightbox !== null) {
          setLightbox(null);
          return;
        }
        if (currentRoute === "/checkout") {
          navigateToAvailability();
        } else if (bookingOpen || currentRoute === "/availability") {
          navigateToHome();
        }
        setMenuOpen(false);
      }
      if (lightbox !== null && lightbox.items.length > 1 && event.key === "ArrowRight") {
        setLightbox({ ...lightbox, index: (lightbox.index + 1) % lightbox.items.length });
      }
      if (lightbox !== null && lightbox.items.length > 1 && event.key === "ArrowLeft") {
        setLightbox({
          ...lightbox,
          index: (lightbox.index - 1 + lightbox.items.length) % lightbox.items.length,
        });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightbox, bookingOpen, currentRoute]);

  // Scroll reveal IntersectionObserver to trigger luxurious entrance animations
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    const elements = document.querySelectorAll(".reveal, .reveal-up, .reveal-scale");
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentRoute, roomFilter, galleryFilter]);

  const navigateToAvailability = (roomName?: string) => {
    setBookingError("");
    setMenuOpen(false);
    let chosenRoom = selectedPlan;
    if (roomName) {
      const match = bookingRooms.find((r) => r.name === roomName) || bookingRooms[0];
      chosenRoom = {
        roomId: match.id,
        roomName: match.name,
        planId: match.plans[0].id,
        planName: match.plans[0].name,
        price: match.plans[0].price,
      };
      setSelectedPlan(chosenRoom);
    }
    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests.adults !== 2) params.set("adults", String(guests.adults));
    if (guests.rooms !== 1) params.set("rooms", String(guests.rooms));
    if (guests.children > 0) params.set("children", String(guests.children));
    if (chosenRoom) {
      params.set("room", chosenRoom.roomId);
      params.set("plan", chosenRoom.planId);
    }

    const newUrl = `/availability${params.toString() ? `?${params.toString()}` : ""}`;
    window.history.pushState({ page: "availability" }, "", newUrl);
    setCurrentRoute("/availability");
    setBookingOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToCheckout = (chosenPlan?: typeof selectedPlan) => {
    setBookingError("");
    setMenuOpen(false);
    const plan =
      chosenPlan ||
      selectedPlan || {
        roomId: bookingRooms[0].id,
        roomName: bookingRooms[0].name,
        planId: bookingRooms[0].plans[0].id,
        planName: bookingRooms[0].plans[0].name,
        price: bookingRooms[0].plans[0].price,
      };
    setSelectedPlan(plan);
    setBookingOpen(false);
    setCurrentRoute("/checkout");

    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests.adults !== 2) params.set("adults", String(guests.adults));
    if (guests.rooms !== 1) params.set("rooms", String(guests.rooms));
    if (guests.children > 0) params.set("children", String(guests.children));
    if (plan) {
      params.set("room", plan.roomId);
      params.set("plan", plan.planId);
    }

    const newUrl = `/checkout${params.toString() ? `?${params.toString()}` : ""}`;
    window.history.pushState({ page: "checkout" }, "", newUrl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dynamically update document title and meta description per route for SEO
  useEffect(() => {
    if (typeof document === "undefined") return;
    const localPage = localLandingPages[currentRoute];
    let title = "Jalore Hotel Booking | Hotel Nivasa – Luxury Stay in Jalore";
    let description =
      "Book Hotel Nivasa, the best hotel in Jalore on Station Road. Luxury rooms, Marwari dining & easy access from Ahore, Bhinmal, Takhatgarh & Sanchore.";

    if (localPage) {
      title = localPage.title;
      description = localPage.metaDescription;
    } else if (currentRoute === "/visit-us-on") {
      title = "Plan Your Visit to Hotel Nivasa | Jalore, Rajasthan";
      description =
        "Find Hotel Nivasa on Station Road, Jalore. Get directions, transport information, and contact details for your visit.";
    } else if (currentRoute === "/availability") {
      title = "Check Room Availability & Book Hotel in Jalore | Hotel Nivasa";
      description =
        "Check live room availability and book Deluxe, Superior, and Family rooms directly at Hotel Nivasa on Station Road, Jalore.";
    } else if (currentRoute === "/checkout") {
      title = "Complete Your Reservation | Hotel Nivasa Jalore";
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", description);
    }
  }, [currentRoute]);

  const navigateToLocalPage = (slug: string) => {
    setMenuOpen(false);
    setBookingOpen(false);
    setCheckoutOpen(false);
    setConfirmedBooking(null);
    setCurrentRoute(slug);
    window.history.pushState({ page: slug }, "", slug);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToSection = (sectionId: string) => {
    setMenuOpen(false);
    setBookingOpen(false);
    setCheckoutOpen(false);
    setConfirmedBooking(null);
    setCurrentRoute("/");

    const targetUrl = `/${sectionId}`;
    window.history.pushState({ page: sectionId }, "", targetUrl);

    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 60);
  };

  const navigateToHome = (sectionId?: string) => {
    if (sectionId) {
      navigateToSection(sectionId);
      return;
    }
    setMenuOpen(false);
    setBookingOpen(false);
    setCheckoutOpen(false);
    setConfirmedBooking(null);
    setCurrentRoute("/");

    window.history.pushState({ page: "home" }, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateDates = (newIn?: string, newOut?: string) => {
    const inVal = newIn ?? checkIn;
    const outVal = newOut ?? checkOut;
    if (newIn) setCheckIn(newIn);
    if (newOut) setCheckOut(newOut);
    if (currentRoute === "/availability") {
      const params = new URLSearchParams(window.location.search);
      params.set("checkIn", inVal);
      params.set("checkOut", outVal);
      window.history.replaceState({ page: "availability" }, "", `/availability?${params.toString()}`);
    }
  };

  const scrollToBooking = () => {
    setMenuOpen(false);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => bookingRef.current?.querySelector("input")?.focus(), 700);
  };

  const checkAvailability = () => {
    if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
      setBookingError("Please choose a check-out date after your check-in date.");
      return;
    }
    setBookingError("");
    navigateToAvailability();
  };

  const adjustGuest = (key: keyof typeof guests, delta: number) => {
    const minimum = key === "children" ? 0 : 1;
    setGuests((current) => ({ ...current, [key]: Math.max(minimum, current[key] + delta) }));
  };

  useEffect(() => {
    if (bookingOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [bookingOpen]);

  const checkInDate = new Date(`${checkIn}T00:00:00`);
  const checkOutDate = new Date(`${checkOut}T00:00:00`);
  const rawDiff = Math.round((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  const nights = Number.isNaN(rawDiff) || rawDiff < 1 ? 1 : rawDiff;

  const tariff = selectedPlan ? selectedPlan.price * nights * guests.rooms : 0;
  const discount = promoApplied ? Math.round(tariff * 0.1) : 0;
  const netTariff = tariff - discount;
  const gstRate = selectedPlan ? getTaxRateForAmount(taxSettings, selectedPlan.price) : undefined;
  const taxes =
    gstRate === undefined
      ? 0
      : calculateTaxAmount(netTariff, gstRate, taxSettings.priceInclusion);
  const totalPayable = calculatePayableAmount(netTariff, taxes, taxSettings.priceInclusion);
  const taxSplits = splitTaxAmount(taxes, taxSettings.splits);
  const taxLabel =
    gstRate === undefined
      ? "Taxes & Fees"
      : `Taxes & Fees (${gstRate}% ${taxSettings.presentationLabel})`;

  const togglePlan = (
    roomId: string,
    roomName: string,
    plan: { id: string; name: string; price: number }
  ) => {
    if (selectedPlan?.planId === plan.id) {
      setSelectedPlan(null);
    } else {
      setSelectedPlan({
        roomId,
        roomName,
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
      });
    }
  };

  const applyPromo = () => {
    if (
      promoInput.trim().toUpperCase() === "NIVASA10" ||
      promoInput.trim().toUpperCase() === "DIRECT"
    ) {
      setPromoApplied(true);
      setPromoOpen(false);
    } else {
      alert("Invalid promo code. You can use NIVASA10 for 10% direct discount.");
    }
  };

  const handleWhatsAppBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.name || !guestForm.phone) {
      alert("Please provide your name and phone number.");
      return;
    }
    const text = `*HOTEL NIVASA RESERVATION REQUEST*%0A%0A*Guest Name:* ${guestForm.name}%0A*Phone:* ${guestForm.phone}%0A*Email:* ${guestForm.email || "Not provided"}%0A*Room:* ${selectedPlan?.roomName}%0A*Plan:* ${selectedPlan?.planName}%0A*Check-In:* ${formatBEDate(checkIn).full} (02:00 PM)%0A*Check-Out:* ${formatBEDate(checkOut).full} (11:00 AM)%0A*Nights:* ${nights}%0A*Guests:* ${guests.adults} Adults, ${guests.children} Children (${guests.rooms} Room)%0A*Total Payable:* ₹${totalPayable.toLocaleString("en-IN")}%0A*Special Requests:* ${guestForm.notes || "None"}`;
    window.open(`https://wa.me/916380430071?text=${text}`, "_blank");
    setConfirmedBooking({
      bookingId: `NIV-${Math.floor(100000 + Math.random() * 900000)}`,
      roomName: selectedPlan?.roomName || "",
      planName: selectedPlan?.planName || "",
      checkIn,
      checkOut,
      total: totalPayable,
      guestName: guestForm.name,
    });
  };

  const handleHotelConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.name || !guestForm.phone) {
      alert("Please provide your name and phone number.");
      return;
    }
    const bookingId = `NIV-${Math.floor(100000 + Math.random() * 900000)}`;
    const matchedRoom = bookingRooms.find((r) => r.id === selectedPlan?.roomId) || bookingRooms[0];
    const nameParts = guestForm.name.trim().split(/\s+/);
    const firstName = nameParts[0] || "Guest";
    const lastName = nameParts.slice(1).join(" ") || "-";
    const ratePlanCode = selectedPlan?.planId.split("-")[0] || "BSC";

    setIsSubmittingBooking(true);
    const result = await saveConfirmedBookingToFirestore({
      bookingId,
      roomTypeId: matchedRoom.firestoreId,
      roomTypeName: matchedRoom.pmsName,
      roomTypeCode: matchedRoom.code,
      displayRoomName: matchedRoom.name,
      planId: selectedPlan?.planId || matchedRoom.plans[0].id,
      planName: selectedPlan?.planName || matchedRoom.plans[0].name,
      ratePlanCode,
      baseRatePerNight: selectedPlan?.price || matchedRoom.basePrice,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      nights,
      adults: guests.adults,
      children: guests.children,
      roomsCount: guests.rooms,
      totalRoomCharges: netTariff,
      discountAmount: discount,
      taxAmount: taxes,
      totalAmount: totalPayable,
      promoCode: promoApplied ? promoInput.trim().toUpperCase() || "NIVASA10" : "",
      guest: {
        title: "Mr.",
        firstName,
        lastName,
        email: guestForm.email,
        phone: guestForm.phone,
        dob: "",
        country: "India",
        city: "",
        state: "",
        pincode: "",
        gstNumber: "",
        specialRequests: guestForm.notes,
      },
    });
    setIsSubmittingBooking(false);

    setConfirmedBooking({
      bookingId,
      roomName: selectedPlan?.roomName || "",
      planName: selectedPlan?.planName || "",
      checkIn,
      checkOut,
      total: totalPayable,
      guestName: guestForm.name,
      firestoreSynced: result.savedToFirestore,
    });
  };

  const activePlan =
    selectedPlan || {
      roomId: bookingRooms[0].id,
      roomName: bookingRooms[0].name,
      planId: bookingRooms[0].plans[0].id,
      planName: bookingRooms[0].plans[0].name,
      price: bookingRooms[0].plans[0].price,
    };

  const checkoutTariff = activePlan.price * nights * guests.rooms;
  const checkoutDiscount = promoApplied ? Math.round(checkoutTariff * 0.1) : 0;
  const checkoutNet = checkoutTariff - checkoutDiscount;
  const checkoutGstRate = getTaxRateForAmount(taxSettings, activePlan.price);
  const checkoutTaxes = calculateTaxAmount(
    checkoutNet,
    checkoutGstRate,
    taxSettings.priceInclusion
  );
  const checkoutTotal = calculatePayableAmount(
    checkoutNet,
    checkoutTaxes,
    taxSettings.priceInclusion
  );
  const checkoutTaxSplits = splitTaxAmount(checkoutTaxes, taxSettings.splits);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingBooking) return;
    if (!checkoutForm.firstName.trim() || !checkoutForm.lastName.trim()) {
      alert("Please provide your first and last name.");
      return;
    }
    if (!checkoutForm.email.trim() || !checkoutForm.phone.trim()) {
      alert("Please provide your email and phone number.");
      return;
    }
    if (checkoutForm.phone.replace(/\D/g, "").length < 10) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!checkoutForm.city.trim()) {
      alert("Please enter your city.");
      return;
    }
    if (!checkoutForm.agreeTerms || !checkoutForm.agreeCancellation) {
      alert("Please accept the terms and cancellation policy to proceed.");
      return;
    }

    const bookingId = `NIV-${Math.floor(100000 + Math.random() * 900000)}`;
    const matchedRoom = bookingRooms.find((r) => r.id === activePlan.roomId) || bookingRooms[0];
    const ratePlanCode = activePlan.planId.split("-")[0] || "BSC";
    const guestFullName = `${checkoutForm.title} ${checkoutForm.firstName} ${checkoutForm.lastName}`.trim();

    setIsSubmittingBooking(true);
    try {
      const order = await createRazorpayOrder({
        amountInRupees: checkoutTotal,
        currency: "INR",
        receipt: bookingId,
        notes: {
          bookingId,
          roomName: activePlan.roomName,
          planName: activePlan.planName,
          checkIn,
          checkOut,
          guestEmail: checkoutForm.email.trim(),
        },
      });

      const paymentResponse = await openRazorpayCheckout({
        order,
        bookingId,
        description: `${activePlan.roomName} (${activePlan.planName})`,
        guestName: guestFullName,
        guestEmail: checkoutForm.email.trim(),
        guestPhone: checkoutForm.phone.trim(),
      });

      await verifyRazorpayPayment(paymentResponse);

      const result = await saveConfirmedBookingToFirestore({
        bookingId,
        roomTypeId: matchedRoom.firestoreId,
        roomTypeName: matchedRoom.pmsName,
        roomTypeCode: matchedRoom.code,
        displayRoomName: activePlan.roomName,
        planId: activePlan.planId,
        planName: activePlan.planName,
        ratePlanCode,
        baseRatePerNight: activePlan.price,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        nights,
        adults: guests.adults,
        children: guests.children,
        roomsCount: guests.rooms,
        totalRoomCharges: checkoutNet,
        discountAmount: checkoutDiscount,
        taxAmount: checkoutTaxes,
        totalAmount: checkoutTotal,
        promoCode: promoApplied ? promoInput.trim().toUpperCase() || "NIVASA10" : "",
        payment: {
          method: "Razorpay",
          status: "PAID",
          reference: paymentResponse.razorpay_payment_id,
          razorpayOrderId: paymentResponse.razorpay_order_id,
          razorpayPaymentId: paymentResponse.razorpay_payment_id,
          razorpaySignature: paymentResponse.razorpay_signature,
        },
        guest: {
          title: checkoutForm.title,
          firstName: checkoutForm.firstName.trim(),
          lastName: checkoutForm.lastName.trim(),
          email: checkoutForm.email.trim(),
          phone: checkoutForm.phone.trim(),
          dob: checkoutForm.dob,
          country: checkoutForm.country,
          city: checkoutForm.city.trim(),
          state: checkoutForm.state.trim(),
          pincode: checkoutForm.pincode.trim(),
          gstNumber: checkoutForm.gstNumber.trim(),
          specialRequests: checkoutForm.specialRequests.trim(),
        },
      });

      setConfirmedBooking({
        bookingId,
        roomName: activePlan.roomName,
        planName: activePlan.planName,
        checkIn,
        checkOut,
        total: checkoutTotal,
        guestName: guestFullName,
        email: checkoutForm.email,
        phone: checkoutForm.phone,
        paymentId: paymentResponse.razorpay_payment_id,
        firestoreSynced: result.savedToFirestore,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment could not be completed.";
      if (msg !== "PAYMENT_CANCELLED") {
        alert(msg);
      }
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleCheckoutWhatsApp = () => {
    const text = `*HOTEL NIVASA RESERVATION INQUIRY*%0A%0A*Guest Name:* ${checkoutForm.title} ${checkoutForm.firstName} ${checkoutForm.lastName}%0A*Phone:* ${checkoutForm.phone}%0A*Email:* ${checkoutForm.email}%0A*Location:* ${checkoutForm.city}, ${checkoutForm.state}, ${checkoutForm.country}%0A*Room:* ${activePlan.roomName}%0A*Plan:* ${activePlan.planName}%0A*Check-In:* ${formatBEDate(checkIn).full} (02:00 PM)%0A*Check-Out:* ${formatBEDate(checkOut).full} (11:00 AM)%0A*Nights:* ${nights}%0A*Guests:* ${guests.adults} Adults, ${guests.children} Children (${guests.rooms} Room)%0A*Total Payable:* ₹${checkoutTotal.toLocaleString("en-IN")}%0A*Guest GSTIN:* ${checkoutForm.gstNumber || "N/A"}%0A*Hotel GSTIN:* ${taxSettings.hotelGstin || "Not available"}%0A*Special Requests:* ${checkoutForm.specialRequests || "None"}`;
    window.open(`https://wa.me/916380430071?text=${text}`, "_blank");
  };

  // Dedicated WelcomHeritage Checkout Page matching uploaded reference
  if (currentRoute === "/checkout") {
    return (
      <div className="co-page-wrapper">
        {/* Top bar matching WelcomHeritage screenshot */}
        <header className="co-topbar">
          <div className="co-topbar-inner">
            <button
              className="co-back-btn"
              onClick={() => navigateToAvailability()}
              aria-label="Back to selection"
            >
              <Icon name="arrow" size={16} /> Back to Selection
            </button>

            <div
              className="co-logo-container"
              onClick={() => navigateToHome()}
              title="Hotel Nivasa"
            >
              <img
                src={logoImg}
                alt="Hotel Nivasa"
                className="co-logo-img"
              />
            </div>

            <button
              className="co-hotel-page-link"
              onClick={() => navigateToHome()}
            >
              Hotel page
            </button>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="co-container">
          <button
            type="button"
            className="co-mobile-summary-toggle"
            onClick={() => setCheckoutSummaryOpen(true)}
            aria-expanded={checkoutSummaryOpen}
          >
            <span>Booking Summary</span>
            <strong>₹{checkoutTotal.toLocaleString("en-IN")}</strong>
            <Icon name="chevron" size={20} />
          </button>
          <div className="co-layout-grid">
            {/* Left Column: Guest Information & Agreements */}
            <div className="co-form-column">
              <h1 className="co-page-heading">Guest Information</h1>

              <form id="checkout-form" onSubmit={handleCheckoutSubmit}>
                {/* Personal Details Card */}
                <div className="co-card">
                  {/* TITLE * */}
                  <div className="co-field">
                    <label className="co-field-label" htmlFor="co-title">TITLE *</label>
                    <select
                      id="co-title"
                      className="co-select"
                      value={checkoutForm.title}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, title: e.target.value })}
                      required
                    >
                      <option value="Mr.">Mr.</option>
                      <option value="Ms.">Ms.</option>
                      <option value="Mrs.">Mrs.</option>
                      <option value="Dr.">Dr.</option>
                    </select>
                  </div>

                  {/* FIRST NAME * & LAST NAME * */}
                  <div className="co-row-2">
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-first-name">FIRST NAME *</label>
                      <input
                        id="co-first-name"
                        type="text"
                        className="co-input"
                        placeholder="Enter first name"
                        autoComplete="given-name"
                        required
                        value={checkoutForm.firstName}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, firstName: e.target.value })}
                      />
                    </div>
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-last-name">LAST NAME *</label>
                      <input
                        id="co-last-name"
                        type="text"
                        className="co-input"
                        placeholder="Enter last name"
                        autoComplete="family-name"
                        required
                        value={checkoutForm.lastName}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, lastName: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* EMAIL ADDRESS * */}
                  <div className="co-field">
                    <label className="co-field-label" htmlFor="co-email">EMAIL ADDRESS *</label>
                    <input
                      id="co-email"
                      type="email"
                      className="co-input"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      value={checkoutForm.email}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })}
                    />
                  </div>

                  {/* PHONE NUMBER * & DATE OF BIRTH */}
                  <div className="co-row-2">
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-phone">PHONE NUMBER *</label>
                      <input
                        id="co-phone"
                        type="tel"
                        inputMode="tel"
                        className="co-input"
                        placeholder="10-digit mobile number"
                        autoComplete="tel"
                        required
                        value={checkoutForm.phone}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-dob">DATE OF BIRTH</label>
                      <input
                        id="co-dob"
                        type="date"
                        className="co-input"
                        max={new Date().toISOString().split("T")[0]}
                        autoComplete="bday"
                        value={checkoutForm.dob}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, dob: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* COUNTRY * & CITY * */}
                  <div className="co-row-2">
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-country">COUNTRY *</label>
                      <select
                        id="co-country"
                        className="co-select"
                        autoComplete="country-name"
                        value={checkoutForm.country}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, country: e.target.value })}
                        required
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United Arab Emirates">United Arab Emirates</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Australia">Australia</option>
                        <option value="Canada">Canada</option>
                        <option value="Germany">Germany</option>
                        <option value="France">France</option>
                      </select>
                    </div>
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-city">CITY *</label>
                      <input
                        id="co-city"
                        type="text"
                        className="co-input"
                        placeholder="e.g., Jalore, Jaipur, Mumbai"
                        autoComplete="address-level2"
                        required
                        value={checkoutForm.city}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* STATE & PINCODE */}
                  <div className="co-row-2">
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-state">STATE</label>
                      <input
                        id="co-state"
                        type="text"
                        className="co-input"
                        placeholder="e.g., Rajasthan"
                        autoComplete="address-level1"
                        value={checkoutForm.state}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, state: e.target.value })}
                      />
                    </div>
                    <div className="co-field">
                      <label className="co-field-label" htmlFor="co-pincode">PINCODE</label>
                      <input
                        id="co-pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        className="co-input"
                        placeholder="e.g., 343001"
                        autoComplete="postal-code"
                        value={checkoutForm.pincode}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* GST NUMBER (OPTIONAL) */}
                  <div className="co-field">
                    <label className="co-field-label" htmlFor="co-gst">GST NUMBER (OPTIONAL)</label>
                    <input
                      id="co-gst"
                      type="text"
                      maxLength={15}
                      className="co-input"
                      placeholder="15-character GSTIN (e.g., 08ABCDE1234F1Z5)"
                      value={checkoutForm.gstNumber}
                      onChange={(e) =>
                        setCheckoutForm({ ...checkoutForm, gstNumber: e.target.value.toUpperCase() })
                      }
                    />
                  </div>

                  {/* Special Requests (Optional) */}
                  <div className="co-field" style={{ marginBottom: 0 }}>
                    <label className="co-field-label">
                      Special Requests
                      <small>(Optional)</small>
                    </label>
                    <textarea
                      rows={3}
                      className="co-textarea"
                      placeholder="e.g., High floor, early check-in, cot needed..."
                      value={checkoutForm.specialRequests}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, specialRequests: e.target.value })}
                    />
                  </div>
                </div>

                {/* 2. Terms and Condition */}
                <div className="co-policy-box">
                  <div className="co-card-title">2. Terms and Condition</div>
                  <label className="co-checkbox-row">
                    <input
                      type="checkbox"
                      checked={checkoutForm.agreeTerms}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, agreeTerms: e.target.checked })}
                      required
                    />
                    <span className="co-checkbox-text">
                      Yes, I agree with Hotel Nivasa <a href="#privacy" onClick={(e) => { e.preventDefault(); alert("Hotel Nivasa Privacy Policy:\nWe respect your personal privacy. Guest data is securely stored and never shared with third parties except for statutory local verification requirements."); }}>privacy policy</a>
                    </span>
                  </label>
                </div>

                {/* 3. Cancellation Policy */}
                <div className="co-policy-box">
                  <div className="co-card-title">3. Cancellation Policy</div>
                  <label className="co-checkbox-row">
                    <input
                      type="checkbox"
                      checked={checkoutForm.agreeCancellation}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, agreeCancellation: e.target.checked })}
                      required
                    />
                    <span className="co-checkbox-text">
                      Yes, I agree with Hotel Nivasa <a href="#cancellation" onClick={(e) => { e.preventDefault(); alert("Hotel Nivasa Cancellation Policy:\n• Free cancellation up to 48 hours prior to check-in (02:00 PM).\n• Cancellations made within 48 hours or no-shows are subject to a 1 night tariff charge."); }}>cancellation policy</a>
                    </span>
                  </label>
                  <div className="co-policy-disclaimer">
                    By clicking on the button, I acknowledge and agree that above information is accurate and that my reservation will be subject to the Hotel Booking Terms and Policies.
                  </div>
                </div>

                {/* Pay Split Strip matching screenshot */}
                <div className="co-pay-strip">
                  <div className="co-pay-now-text">
                    Pay now (100%): ₹{checkoutTotal.toLocaleString("en-IN")}.00
                  </div>
                  <div className="co-balance-text">
                    Balance payable at hotel: ₹0.00
                  </div>
                </div>

                {/* Confirm & Pay Button */}
                <button
                  type="submit"
                  className="co-confirm-button"
                  disabled={!checkoutForm.agreeTerms || !checkoutForm.agreeCancellation || isSubmittingBooking}
                >
                  {isSubmittingBooking ? "Confirming Booking..." : "Confirm & Pay"}
                </button>

                <div className="co-guarantee-note">
                  Your payment will be processed securely. You'll receive a confirmation email immediately.
                </div>

                <div className="co-whatsapp-action">
                  <button
                    type="button"
                    className="co-whatsapp-action-btn"
                    onClick={handleCheckoutWhatsApp}
                  >
                    💬 Or Confirm Directly with Front Desk on WhatsApp (+91 63804 30071)
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: STAY DETAILS Sidebar matching screenshot */}
            <aside
              className={`co-sidebar ${checkoutSummaryOpen ? "is-open" : ""}`}
              aria-label="Stay Details"
              role={checkoutSummaryOpen ? "dialog" : undefined}
              aria-modal={checkoutSummaryOpen || undefined}
            >
              <div className="co-mobile-sheet-top">
                <span className="co-mobile-sheet-handle" />
                <div>
                  <strong>Booking Summary</strong>
                  <button
                    type="button"
                    onClick={() => setCheckoutSummaryOpen(false)}
                    aria-label="Close booking summary"
                  >
                    <Icon name="close" size={22} />
                  </button>
                </div>
              </div>
              <div className="co-sidebar-title">STAY DETAILS</div>
              <div className="co-hotel-name">
                🏨 Hotel Nivasa, Jalore
              </div>

              {/* Check-In / Nights / Check-Out grid */}
              <div className="co-stay-dates-grid">
                <div className="co-stay-date-col">
                  <small>CHECK-IN</small>
                  <strong>{formatBEDate(checkIn).short}</strong>
                  <span>From 02:00 PM</span>
                </div>

                <div className="co-stay-meta-pill">
                  • {nights} Night{nights > 1 ? "s" : ""}<br />
                  {guests.rooms} Room(s)<br />
                  {guests.adults + guests.children} Guest(s)
                </div>

                <div className="co-stay-date-col" style={{ textAlign: "right" }}>
                  <small>CHECK-OUT</small>
                  <strong>{formatBEDate(checkOut).short}</strong>
                  <span>By 11:00 AM</span>
                </div>
              </div>

              <div className="co-divider" />

              {/* Selected Rooms Section */}
              <div className="co-sec-label">SELECTED ROOMS</div>
              <div className="co-selected-room-line">
                <div>
                  <b>1 x {activePlan.roomName}</b>
                  <small>{guests.adults} Adult(s){guests.children ? `, ${guests.children} Child(ren)` : ""}</small>
                </div>
                <div className="co-selected-room-price">
                  ₹{checkoutTariff.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="co-divider" />

              {/* Pricing Rows */}
              <div className="co-price-row">
                <span>Tariff for {nights} Night{nights > 1 ? "(s)" : ""}</span>
                <span>₹{checkoutTariff.toLocaleString("en-IN")}</span>
              </div>

              {promoApplied && (
                <div className="co-price-row" style={{ color: "#16a34a" }}>
                  <span>Promo Discount (10%)</span>
                  <span>−₹{checkoutDiscount.toLocaleString("en-IN")}</span>
                </div>
              )}

              {checkoutTaxSplits.length > 0 ? (
                <>
                  <div className="co-price-row">
                    <span>
                      {taxSettings.presentationLabel} ({checkoutGstRate}%)
                    </span>
                  </div>
                  {checkoutTaxSplits.map((split) => (
                    <div className="co-price-row" key={split.name}>
                      <span>
                        {split.name} (
                        {((checkoutGstRate * split.rate) / 100).toLocaleString("en-IN")}%)
                      </span>
                      <span>₹{split.amount.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </>
              ) : (
                <div className="co-price-row">
                  <span>
                    {taxSettings.presentationLabel} ({checkoutGstRate}%)
                  </span>
                  <span>₹{checkoutTaxes.toLocaleString("en-IN")}</span>
                </div>
              )}
              {taxSettings.hotelGstin && (
                <div className="co-price-row">
                  <span>Hotel GSTIN</span>
                  <span>{taxSettings.hotelGstin}</span>
                </div>
              )}

              <div className="co-price-row total">
                <span>Total Payable</span>
                <span>₹{checkoutTotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="co-divider" />

              {/* Split Breakdown */}
              <div className="co-price-split-row">
                <span>Pay now (100%)</span>
                <strong>₹{checkoutTotal.toLocaleString("en-IN")}.00</strong>
              </div>
              <div className="co-price-split-row">
                <span>Balance payable at hotel</span>
                <strong>₹0.00</strong>
              </div>

              {/* Security Seal */}
              <div className="co-trust-badge">
                <Icon name="shield" size={15} /> 100% Secured by Razorpay (UPI, Cards, Netbanking, Wallets)
              </div>
            </aside>
          </div>
        </main>

        {checkoutSummaryOpen && (
          <button
            type="button"
            className="co-summary-backdrop"
            aria-label="Close booking summary"
            onClick={() => setCheckoutSummaryOpen(false)}
          />
        )}
        <div className="co-mobile-paybar">
          <button
            type="button"
            className="co-mobile-total"
            onClick={() => setCheckoutSummaryOpen(true)}
            aria-label={`View booking summary, total ₹${checkoutTotal.toLocaleString("en-IN")}`}
          >
            <span>TOTAL</span>
            <strong>₹{checkoutTotal.toLocaleString("en-IN")}</strong>
            <small>Include taxes</small>
          </button>
          <button
            type="submit"
            form="checkout-form"
            className="co-mobile-pay-button"
            disabled={!checkoutForm.agreeTerms || !checkoutForm.agreeCancellation || isSubmittingBooking}
          >
            {isSubmittingBooking ? "Confirming..." : "Pay Now"}
          </button>
        </div>

        {/* Confirmation Modal when Confirm & Pay is submitted */}
        {confirmedBooking && (
          <div className="be-checkout-modal" role="dialog" aria-modal="true">
            <div className="co-success-card">
              <button
                className="card-close"
                onClick={() => setConfirmedBooking(null)}
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
              <div className="co-success-icon-wrap">
                <Icon name="check" size={32} />
              </div>
              <span className="eyebrow" style={{ color: "#059669" }}>Booking Confirmed</span>
              <h2 style={{ fontSize: "26px", color: "var(--navy)", margin: "8px 0" }}>
                Reservation ID: {confirmedBooking.bookingId}
              </h2>
              <p style={{ fontSize: "14px", color: "#475569", lineHeight: 1.6, margin: "8px 0 20px" }}>
                Thank you, <strong>{confirmedBooking.guestName}</strong>! Your stay at <strong>Hotel Nivasa, Jalore</strong> is reserved from <strong>{formatBEDate(confirmedBooking.checkIn).full}</strong> to <strong>{formatBEDate(confirmedBooking.checkOut).full}</strong>.
              </p>

              <div style={{ background: "#f8fafc", padding: "16px 20px", borderRadius: "10px", margin: "16px 0", textAlign: "left", fontSize: "13px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: "#64748b" }}>Room & Plan:</span>
                  <strong style={{ color: "#0f172a" }}>{confirmedBooking.roomName} ({confirmedBooking.planName})</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: "#64748b" }}>Guest Details:</span>
                  <span style={{ color: "#0f172a" }}>{confirmedBooking.email || "Email provided"} · {confirmedBooking.phone}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: "#64748b" }}>Total Paid:</span>
                  <strong style={{ color: "#0f172a", fontSize: "15px" }}>₹{confirmedBooking.total.toLocaleString("en-IN")}</strong>
                </div>
                {confirmedBooking.paymentId && (
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ color: "#64748b" }}>Razorpay Payment ID:</span>
                    <strong style={{ color: "#059669" }}>{confirmedBooking.paymentId}</strong>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b" }}>Hotel Address:</span>
                  <span style={{ color: "#0f172a", textAlign: "right", maxWidth: "60%" }}>Station Road, Mudtra Sili, Jalore 343001</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
                <button
                  className="co-confirm-button"
                  style={{ flex: 1, padding: "12px", fontSize: "13.5px" }}
                  onClick={() => window.print()}
                >
                  Print / Save Voucher
                </button>
                <button
                  className="co-whatsapp-action-btn"
                  style={{ flex: 1, padding: "12px", fontSize: "13.5px", justifyContent: "center" }}
                  onClick={handleCheckoutWhatsApp}
                >
                  WhatsApp Assistance
                </button>
              </div>

              <button
                className="text-link"
                style={{ display: "inline-block", marginTop: "16px", fontSize: "13px", cursor: "pointer", background: "none", border: "none" }}
                onClick={() => navigateToHome()}
              >
                ← Return to Hotel Nivasa Website
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const navItems: [string, string, string][] = [
    ["Our Story", "story", "/story"],
    ["Accommodations", "accommodations", "/accommodations"],
    ["Dining", "dining", "/dining"],
    ["Experiences", "experiences", "/experiences"],
    ["Gallery", "gallery", "/gallery"],
    ["Location & Contact", "contact", "/contact"],
    ["Visit Us", "visit-us-on", "/visit-us-on"],
  ];

  if (currentRoute === "/visit-us-on") {
    return (
      <main className="visit-us-page">
        <header className={`site-header ${scrolled || menuOpen ? "solid" : ""}`}>
          <a
            href="/"
            className="nav-logo"
            aria-label="Hotel Nivasa home"
            onClick={(e) => {
              e.preventDefault();
              navigateToHome();
            }}
          >
            <img src={logoImg} alt="Hotel Nivasa" />
          </a>
          <nav className={menuOpen ? "open" : ""} aria-label="Main navigation">
            {navItems.map(([label, target, path]) => (
              <a
                key={target}
                href={path}
                aria-current={path === "/visit-us-on" ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (path === "/visit-us-on") {
                    navigateToLocalPage(path);
                  } else {
                    navigateToSection(target);
                  }
                }}
              >
                {label}
              </a>
            ))}
            <a
              href="/availability"
              className="mobile-reserve"
              aria-label="Book Hotel in Jalore"
              onClick={(e) => {
                e.preventDefault();
                navigateToAvailability();
              }}
            >
              Reserve now
            </a>
          </nav>
          <a
            href="/availability"
            className="reserve-button"
            aria-label="Book Hotel in Jalore"
            onClick={(e) => {
              e.preventDefault();
              navigateToAvailability();
            }}
          >
            Reserve now
          </a>
          <button
            className="menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </header>

        <section className="visit-hero">
          <div
            className="visit-hero-image"
            style={{ backgroundImage: `url("${photos.hero}")` }}
            aria-hidden="true"
          />
          <div className="visit-hero-overlay" />
          <div className="visit-hero-content">
            <p className="eyebrow light">Your welcome begins in Jalore</p>
            <h1>Come find your way to Nivasa.</h1>
            <p>
              A gracious Marwari welcome awaits on Station Road, in the heart of Jalore.
              We look forward to having you with us.
            </p>
            <div className="visit-hero-actions">
              <a
                className="primary-button"
                href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
                target="_blank"
                rel="noreferrer"
              >
                Get directions <Icon name="arrow" size={18} />
              </a>
              <a
                className="text-link light"
                href="/availability"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToAvailability();
                }}
              >
                Book your stay <Icon name="arrow" size={18} />
              </a>
            </div>
          </div>
          <div className="visit-hero-caption">
            <Icon name="pin" size={16} />
            <span>Station Road · Jalore, Rajasthan</span>
          </div>
        </section>

        <section className="visit-location section">
          <div className="visit-section-heading">
            <p className="eyebrow">A central Jalore address</p>
            <h2>Easy to find.<br />A pleasure to arrive.</h2>
            <p>
              Settle into a quiet, welcoming stay with the city and the wider Jalore district
              close at hand.
            </p>
          </div>
          <div className="visit-location-grid">
            <div className="visit-address-card">
              <span className="visit-card-kicker">Hotel Nivasa</span>
              <h3>We’re here to welcome you</h3>
              <address>
                Plot No. 12, Station Road, Mudtra Sili
                <br />
                Shivaji Nagar (Near High School)
                <br />
                Jalor, Rajasthan 343001
              </address>
              <p className="visit-plus-code">Plus Code: 8JXJ+PC Jalor, Rajasthan</p>
              <div className="visit-contact-links">
                <a href="tel:+916380430071">Call +91 63804 30071</a>
                <a href="mailto:info@hotelnivasa.com">Email the hotel</a>
              </div>
              <a
                className="visit-map-link"
                href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps <Icon name="arrow" size={17} />
              </a>
            </div>
            <div className="visit-map-card">
              <iframe
                title="Map showing Hotel Nivasa in Jalore"
                src="https://maps.google.com/maps?q=25.3493262,72.6310398+(HOTEL+NIVASA)&t=&z=16&ie=UTF8&iwloc=B&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <span className="visit-map-label">
                <Icon name="pin" size={15} /> Hotel Nivasa, Jalore
              </span>
            </div>
          </div>
        </section>

        <section className="visit-arrivals section">
          <div className="visit-section-heading centered">
            <p className="eyebrow">Getting here</p>
            <h2>Choose your way to Jalore</h2>
            <p>Arriving by rail, air, or road? Our team is happy to help you plan the final leg.</p>
          </div>
          <div className="visit-arrival-grid">
            <article className="visit-arrival-card">
              <Icon name="train" size={26} />
              <span className="visit-card-kicker">By rail</span>
              <h3>Jalore Railway Station</h3>
              <p>Just minutes from the hotel. Call us if you need help arranging onward transport.</p>
            </article>
            <article className="visit-arrival-card">
              <Icon name="plane" size={26} />
              <span className="visit-card-kicker">By air</span>
              <h3>Jodhpur Airport</h3>
              <p>A regional air connection for Jalore, followed by a road journey to the hotel.</p>
            </article>
            <article className="visit-arrival-card">
              <Icon name="compass" size={26} />
              <span className="visit-card-kicker">By road</span>
              <h3>Connected across Marwar</h3>
              <p>Reach Station Road via NH-325 and regional routes linking Jalore with nearby towns.</p>
            </article>
          </div>
          <div className="visit-nearby">
            <span>Well placed for journeys to</span>
            <p>Ahore <i /> Takhatgarh <i /> Bhinmal <i /> Sanchore</p>
          </div>
        </section>

        <section className="visit-arrival-note">
          <div>
            <p className="eyebrow light">Make yourself at home</p>
            <h2>We’ll be ready when you arrive.</h2>
            <p>Check-in is from 2:00 PM and check-out is by 11:00 AM.</p>
          </div>
          <div className="visit-arrival-actions">
            <a
              className="primary-button"
              href="/availability"
              onClick={(e) => {
                e.preventDefault();
                navigateToAvailability();
              }}
            >
              Reserve your room <Icon name="arrow" size={18} />
            </a>
            <a href="tel:+916380430071">Questions? Call +91 63804 30071</a>
          </div>
        </section>

        <footer>
          <div className="footer-brand">
            <img src={logoImg} alt="Hotel Nivasa" />
            <p>Where the gracious spirit of Marwar meets the quiet comforts of today.</p>
          </div>
          <div className="footer-links">
            <div>
              <h3>Explore</h3>
              {navItems.slice(0, 4).map(([label, target, path]) => (
                <a
                  key={target}
                  href={path}
                  onClick={(e) => {
                    e.preventDefault();
                    if (path === "/visit-us-on") {
                      navigateToLocalPage(path);
                    } else {
                      navigateToSection(target);
                    }
                  }}
                >
                  {label}
                </a>
              ))}
            </div>
            <div>
              <h3>Nearby Destinations</h3>
              {[
                ["Hotel Near Ahore", "/hotel-near-ahore"],
                ["Hotel Near Bhinmal", "/hotel-near-bhinmal"],
                ["Hotel Near Sanchore", "/hotel-near-sanchore"],
                ["Hotel Near Takhatgarh", "/hotel-near-takhatgarh"],
              ].map(([label, slug]) => (
                <a
                  key={slug}
                  href={slug}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToLocalPage(slug);
                  }}
                >
                  {label}
                </a>
              ))}
            </div>
            <div>
              <h3>Contact</h3>
              <a href="tel:+916380430071">+91 63804 30071</a>
              <a href="mailto:info@hotelnivasa.com">info@hotelnivasa.com</a>
              <span>Check-in: 2:00 PM</span>
              <span>Check-out: 11:00 AM</span>
            </div>
            <div>
              <h3>Visit</h3>
              <span>
                Plot No. 12, Station Road
                <br />
                Shivaji Nagar, Mudtra Sili
                <br />
                Jalor, Rajasthan 343001
              </span>
              <a
                href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
                target="_blank"
                rel="noreferrer"
              >
                Google Maps Location
              </a>
              <a
                href="/visit-us-on"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToLocalPage("/visit-us-on");
                }}
              >
                Plan Your Visit
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Hotel Nivasa. All rights reserved.</span>
            <span>Hotel Nivasa, Jalore</span>
          </div>
        </footer>
      </main>
    );
  }

  return (
    <main>
      <header className={`site-header ${scrolled || menuOpen ? "solid" : ""}`}>
        <a
          href="/"
          className="nav-logo"
          aria-label="Hotel Nivasa home"
          onClick={(e) => {
            e.preventDefault();
            navigateToHome();
          }}
        >
          <img src={logoImg} alt="Hotel Nivasa" />
        </a>
        <nav className={menuOpen ? "open" : ""} aria-label="Main navigation">
          {navItems.map(([label, target, path]) => (
            <a
              key={target}
              href={path}
              onClick={(e) => {
                e.preventDefault();
                if (path === "/visit-us-on") {
                  navigateToLocalPage(path);
                } else {
                  navigateToSection(target);
                }
              }}
            >
              {label}
            </a>
          ))}
          <a
            href="/availability"
            className="mobile-reserve"
            aria-label="Book Hotel in Jalore"
            onClick={(e) => {
              e.preventDefault();
              navigateToAvailability();
            }}
          >
            Reserve now
          </a>
        </nav>
        <a
          href="/availability"
          className="reserve-button"
          aria-label="Book Hotel in Jalore"
          onClick={(e) => {
            e.preventDefault();
            navigateToAvailability();
          }}
        >
          Reserve now
        </a>
        <button
          className="menu-button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </header>

      <section id="top" className="hero">
        {/* Background hero showcase video */}
        <div className="hero-slider-viewport">
          <video
            className="hero-video"
            src="/hotel-video.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Hotel Nivasa Jalore showcase video"
          />
        </div>

        {/* Hero dark luxury gradient overlay for contrast */}
        <div className="hero-overlay" />

        {/* Hero Content */}
        <div className="hero-content">
          {localLandingPages[currentRoute] ? (
            <>
              <div className="hero-eyebrow-wrap">
                <span className="hero-eyebrow-line" aria-hidden="true" />
                <p className="eyebrow light">{localLandingPages[currentRoute].distance}</p>
                <span className="hero-eyebrow-line" aria-hidden="true" />
              </div>
              <h1>{localLandingPages[currentRoute].h1}</h1>
              <p className="hero-subtitle">
                {localLandingPages[currentRoute].highway} · Direct room booking on Station Road, Jalore.
              </p>
              <div className="hero-actions">
                <a
                  className="hero-btn-primary"
                  href="/availability"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToAvailability();
                  }}
                >
                  Check Availability
                </a>
                <a
                  className="hero-btn-secondary"
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToHome();
                  }}
                >
                  Explore Main Hotel Page <Icon name="arrow" size={16} />
                </a>
              </div>
            </>
          ) : (
            <>
              <div className="hero-eyebrow-wrap">
                <span className="hero-eyebrow-line" aria-hidden="true" />
                <p className="eyebrow light">A heritage address in Jalore</p>
                <span className="hero-eyebrow-line" aria-hidden="true" />
              </div>
              <h1>
                Hotel Nivasa —
                <br />
                Luxury Hotel in Jalore
              </h1>
              <p className="hero-subtitle">
                Timeless Rajasthani hospitality on Station Road. Enjoy spacious rooms, Royal Marwari
                dining, and instant direct hotel booking in Jalore.
              </p>
              <div className="hero-actions">
                <a
                  className="hero-btn-primary"
                  href="/availability"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToAvailability();
                  }}
                >
                  Book Your Stay
                </a>
                <a
                  className="hero-btn-secondary"
                  href="/story"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection("story");
                  }}
                >
                  Discover Nivasa <Icon name="arrow" size={16} />
                </a>
              </div>
              <div className="hero-highlights" aria-label="Hotel highlights">
                <span>Station Road, Jalore</span>
                <i aria-hidden="true">◆</i>
                <span>Royal Marwari Dining</span>
                <i aria-hidden="true">◆</i>
                <span>Best Direct Rate</span>
              </div>
            </>
          )}
        </div>

        <div className="scroll-mark">
          <span>Scroll</span>
          <i />
        </div>
      </section>

      <section className="booking-shell reveal-up" ref={bookingRef} aria-label="Check room availability">
        <div className="booking-bar">
          <label className="booking-field">
            <span>Check in</span>
            <div>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
              <Icon name="calendar" size={19} />
            </div>
          </label>
          <label className="booking-field">
            <span>Check out</span>
            <div>
              <input
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
              <Icon name="calendar" size={19} />
            </div>
          </label>
          <div className="booking-field guest-field">
            <span>Guests & rooms</span>
            <button aria-expanded={guestOpen} onClick={() => setGuestOpen(!guestOpen)}>
              {guests.adults} Adult{guests.adults !== 1 ? "s" : ""}
              {guests.children
                ? `, ${guests.children} Child${guests.children !== 1 ? "ren" : ""}`
                : ""}
              , {guests.rooms} Room{guests.rooms !== 1 ? "s" : ""}
              <Icon name="chevron" size={17} />
            </button>
            {guestOpen && (
              <div className="guest-popover">
                <div className="be-popover-title">Room {guests.rooms}</div>
                <div className="be-counter-row">
                  <div className="be-counter-label">
                    <span>Adults</span>
                    <small>(12+ yrs)</small>
                  </div>
                  <div className="be-stepper">
                    <button
                      type="button"
                      onClick={() => adjustGuest("adults", -1)}
                      aria-label="Decrease adults"
                    >
                      −
                    </button>
                    <b>{guests.adults}</b>
                    <button
                      type="button"
                      onClick={() => adjustGuest("adults", 1)}
                      aria-label="Increase adults"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="be-counter-row">
                  <div className="be-counter-label">
                    <span>Children</span>
                    <small>(0-11 yrs)</small>
                  </div>
                  <div className="be-stepper">
                    <button
                      type="button"
                      onClick={() => adjustGuest("children", -1)}
                      aria-label="Decrease children"
                    >
                      −
                    </button>
                    <b>{guests.children}</b>
                    <button
                      type="button"
                      onClick={() => adjustGuest("children", 1)}
                      aria-label="Increase children"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                  <button
                    type="button"
                    className="be-add-room-btn"
                    onClick={() => adjustGuest("rooms", 1)}
                  >
                    + Add Room
                  </button>
                  {guests.rooms > 1 && (
                    <button
                      type="button"
                      style={{ background: "none", border: "none", color: "#e11d48", fontSize: "12px", cursor: "pointer" }}
                      onClick={() => adjustGuest("rooms", -1)}
                    >
                      Remove Room
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="be-apply-btn"
                  onClick={() => setGuestOpen(false)}
                >
                  Apply
                </button>
              </div>
            )}
          </div>
          <a
            href="/availability"
            className="availability-button"
            aria-label="Check Room Availability and Book Hotel in Jalore"
            onClick={(e) => {
              e.preventDefault();
              checkAvailability();
            }}
          >
            Check availability <Icon name="arrow" size={18} />
          </a>
        </div>
        {bookingError && (
          <p className="booking-error" role="alert">
            {bookingError}
          </p>
        )}
      </section>

      {localLandingPages[currentRoute] && (
        <section className="section local-seo-section">
          <div className="local-seo-container">
            <p className="eyebrow">
              Convenient Stay Near {localLandingPages[currentRoute].town}
            </p>
            <h2>
              Why Guests from {localLandingPages[currentRoute].town} Choose Hotel Nivasa
            </h2>
            <LotusMark />
            <p className="lead">{localLandingPages[currentRoute].intro}</p>
            <ul className="local-seo-list">
              {localLandingPages[currentRoute].whyChoose.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="local-seo-highlights">
              {localLandingPages[currentRoute].highlights}
            </p>
            <div className="local-seo-actions">
              <a
                href="/availability"
                className="primary-button"
                aria-label={`Book Hotel in Jalore near ${localLandingPages[currentRoute].town}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToAvailability();
                }}
              >
                Book Your Room in Jalore <Icon name="arrow" size={18} />
              </a>
              <a
                href="/"
                className="text-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToHome();
                }}
              >
                Back to Hotel Nivasa Home <Icon name="arrow" size={18} />
              </a>
            </div>
          </div>
        </section>
      )}

      <section id="story" className="story section">
        <div className="story-images reveal">
          <img
            className="story-main"
            src={heroExteriorImg}
            alt="Hotel Nivasa Exterior Building on Station Road, Jalore"
          />
          <img
            className="story-detail"
            src={heroLoungeImg}
            alt="Hotel Nivasa Reception Lounge & Guest Seating"
          />
          <div className="year-seal">
            <strong>2026</strong>
            <span>A new chapter</span>
          </div>
        </div>
        <div className="story-copy reveal delay-1">
          <p className="eyebrow">Welcome to Jalore</p>
          <h2>
            The Spirit
            <br />
            of Nivasa
          </h2>
          <LotusMark />
          <p className="lead">
            Rooted in the spirit of Marwar, Hotel Nivasa brings together gracious Rajasthani
            hospitality, thoughtful interiors, and contemporary comfort.
          </p>
          <p>
            Located in the heart of Jalore, it is an inviting retreat for celebrations, business
            travel, family stays, and journeys through western Rajasthan.
          </p>
          <a
            className="text-link"
            href="/experiences"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection("experiences");
            }}
          >
            Discover our story <Icon name="arrow" size={18} />
          </a>
        </div>
      </section>

      <section id="accommodations" className="rooms-section section">
        <div className="section-heading centered reveal">
          <p className="eyebrow">Stay beautifully</p>
          <h2>Rooms & Suites</h2>
          <p>
            Private spaces shaped by local craft, quiet luxury, and the easy rhythm of Rajasthan.
          </p>
        </div>
        <div className="filter-tabs reveal delay-1" role="tablist" aria-label="Filter accommodations">
          {[
            ["all", "All"],
            ["deluxe", "Deluxe Rooms"],
            ["superior", "Nivasa Superior"],
            ["family", "Double & Single Bed"],
          ].map(([value, label]) => (
            <button
              key={value}
              className={roomFilter === value ? "active" : ""}
              onClick={() => setRoomFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="room-grid">
          {rooms
            .filter((room) => roomFilter === "all" || room.category === roomFilter)
            .map((room, index) => (
              <article className={`room-card reveal delay-${(index % 3) + 1}`} key={room.name}>
                <div
                  className="room-image"
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${room.name} photos in full screen`}
                  onClick={() => openRoomLightbox(room.id, room.image, room.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openRoomLightbox(room.id, room.image, room.name);
                    }
                  }}
                >
                  <img
                    src={room.image}
                    alt={`${room.name} (${room.bed}) at Hotel Nivasa Jalore`}
                    loading="lazy"
                  />
                  <div className="room-hover-overlay" aria-hidden="true">
                    <button type="button" className="expand-icon-btn" tabIndex={-1}>
                      <Icon name="expand" size={20} />
                    </button>
                  </div>
                  <span>From {room.price} / night</span>
                </div>
                <div className="room-content">
                  <p className="room-kicker">{room.kicker}</p>
                  <h3>{room.name}</h3>
                  <div className="room-meta">
                    <span>{room.size}</span>
                    <span>{room.bed}</span>
                    <span>{room.guests}</span>
                  </div>
                  <p>
                    {room.view}
                    {room.id === "family" ? " · Common bathroom" : ""} · High-speed Wi-Fi · Climate
                    control · Artisanal interiors
                  </p>
                  <div className="room-actions">
                    <button onClick={() => navigateToAvailability(room.name)}>View details</button>
                    <a
                      href={`/availability?room=${bookingRooms.find((r) => r.name === room.name)?.id || "deluxe"}`}
                      className="book-link"
                      aria-label={`Book ${room.name} at Hotel Nivasa Jalore`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToAvailability(room.name);
                      }}
                    >
                      Book this room <Icon name="arrow" size={17} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>

      <section id="dining" className="features section">
        <article className="feature-card reveal">
          <img
            src={photos.dining}
            alt="Royal Marwari Dining at Hotel Nivasa Jalore"
            loading="lazy"
          />
          <div className="feature-content">
            <p className="eyebrow light">Flavours of the region</p>
            <h2>
              Royal Marwari
              <br />
              Dining
            </h2>
            <p>
              Generous local recipes, seasonal ingredients, and contemporary classics—served with
              warmth.
            </p>
            <a
              href="/contact"
              className="text-link light"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection("contact");
              }}
            >
              Explore dining <Icon name="arrow" size={18} />
            </a>
          </div>
        </article>
        <article id="experiences" className="feature-card reveal delay-1">
          <img
            src={photos.fort}
            alt="Suvarnagiri Fort and Jalore heritage landscape near Hotel Nivasa"
            loading="lazy"
          />
          <div className="feature-content">
            <p className="eyebrow light">Beyond our doors</p>
            <h2>
              Discover
              <br />
              Jalore
            </h2>
            <p>
              Walk Suvarnagiri, visit Sundha Mata, and follow stories through ancient markets and
              monuments.
            </p>
            <a
              href="/contact"
              className="text-link light"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection("contact");
              }}
            >
              Plan an excursion <Icon name="arrow" size={18} />
            </a>
          </div>
        </article>
      </section>

      <section className="amenities section">
        <div className="section-heading centered reveal">
          <p className="eyebrow">Everything considered</p>
          <h2>Signature Comforts</h2>
        </div>
        <div className="amenity-grid reveal delay-1">
          {[
            ["concierge", "24-Hour Concierge"],
            ["wifi", "High-Speed Wi-Fi"],
            ["dining", "Rajasthani Dining"],
            ["parking", "Secure Parking"],
            ["compass", "Excursion Desk"],
            ["celebration", "Celebration Lawn"],
          ].map(([icon, label]) => (
            <div className="amenity" key={label}>
              <Icon name={icon as IconName} size={31} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="gallery" className="gallery-section section">
        <div className="gallery-head reveal">
          <div>
            <p className="eyebrow">A glimpse of Nivasa</p>
            <h2>Stories in Detail</h2>
          </div>
          <div className="filter-tabs compact">
            {[
              ["all", "All"],
              ["architecture", "Architecture"],
              ["chambers", "Chambers"],
              ["dining", "Dining"],
              ["courtyards", "Courtyards"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={galleryFilter === value ? "active" : ""}
                onClick={() => setGalleryFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="gallery-grid">
          {filteredGallery.map((item, index) => (
            <button
              className="reveal"
              key={item.src}
              onClick={() => setLightbox({ items: filteredGallery, index })}
              aria-label={`Open image: ${item.alt}`}
            >
              <img src={item.src} alt={item.alt} loading="lazy" />
              <span>View</span>
            </button>
          ))}
        </div>
      </section>

      <section id="reviews" className="section bg-white border-y border-gray-100">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {/* Header Row: Google Reviews Title + Rating Summary + Prev/Next Arrows */}
          <div className="flex items-center justify-between gap-4 mb-7">
            <div>
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 m-0 font-sans tracking-tight">
                  Google reviews
                </h2>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-base font-bold text-gray-900">5.0</span>
                <span className="text-[#fbbc04] text-base tracking-wide leading-none" aria-label="5 out of 5 stars">
                  ★★★★★
                </span>
                <span className="text-sm text-gray-500">{googleReviews.length} reviews</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous reviews"
                onClick={() =>
                  setReviewSlideIndex((prev) => (prev - 1 + googleReviews.length) % googleReviews.length)
                }
                className="w-10 h-10 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next reviews"
                onClick={() => setReviewSlideIndex((prev) => (prev + 1) % googleReviews.length)}
                className="w-10 h-10 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-gray-900 flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Carousel: Horizontal peek scroll on mobile, 3-Card Grid on desktop */}
          <div className="no-scrollbar flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-5 px-5 pb-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible">
            {googleReviews.map((_, offset) => {
              const review = googleReviews[(reviewSlideIndex + offset) % googleReviews.length];
              const avatarColors = [
                "bg-[#5b8c3e] text-white",
                "bg-[#072154] text-[#f2ca76]",
                "bg-[#8c5a32] text-white",
              ];
              return (
                <article
                  key={`${review.author}-${offset}`}
                  className={`bg-white border border-gray-200/90 rounded-xl p-6 min-h-[168px] flex-col justify-start shadow-[0_1px_3px_rgba(0,0,0,0.03)] shrink-0 w-[84%] sm:w-[60%] snap-start md:w-auto ${
                    offset >= 3 ? "flex md:hidden" : "flex"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {review.avatarUrl ? (
                        <img
                          src={review.avatarUrl}
                          alt={review.author}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100"
                        />
                      ) : (
                        <span
                          className={`w-10 h-10 rounded-full font-semibold text-base flex items-center justify-center shrink-0 ${
                            avatarColors[offset % avatarColors.length]
                          }`}
                          aria-hidden="true"
                        >
                          {review.author.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <h3 className="text-sm font-bold text-gray-900 truncate m-0">
                        {review.author}
                      </h3>
                    </div>
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                  </div>

                  <div className="flex items-center gap-2.5 mt-3.5">
                    <span className="text-[#fbbc04] text-sm tracking-wide leading-none" aria-label={`${review.rating} out of 5 stars`}>
                      {"★".repeat(review.rating)}
                    </span>
                    <span className="text-xs text-gray-500">{review.timeAgo}</span>
                  </div>

                  <p className="text-sm text-gray-700 leading-relaxed mt-3 mb-0">
                    {review.text || "Rated 5.0 out of 5 stars"}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Bottom Centered CTA Button */}
          <div className="flex justify-center mt-8">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-lg px-5 py-2.5 text-sm font-semibold text-[#1a73e8] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors no-underline"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Read all reviews on Google</span>
            </a>
          </div>
        </div>
      </section>

      <section id="contact" className="location section">
        <div className="map-panel reveal">
          <iframe
            title="Hotel Nivasa Location Map"
            src="https://maps.google.com/maps?q=25.3493262,72.6310398+(HOTEL+NIVASA)&t=&z=16&ie=UTF8&iwloc=B&output=embed"
            className="map-iframe"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
            target="_blank"
            rel="noreferrer"
            className="map-open-pill"
          >
            <Icon name="pin" size={16} />
            <span>Open in Google Maps</span>
          </a>
        </div>
        <div className="location-copy reveal delay-1">
          <p className="eyebrow">Find your way home</p>
          <h2>
            In the Heart
            <br />
            of Jalore
          </h2>
          <p className="address">
            <strong>Hotel Nivasa (होटल निवास)</strong>
            <br />
            Plot No. 12, Station Road, Mudtra Sili
            <br />
            Shivaji Nagar (Near High School)
            <br />
            Jalor, Rajasthan 343001
            <br />
            <span style={{ color: "var(--gold-muted)", display: "inline-block", marginTop: "4px", fontSize: "0.85em" }}>
              Plus Code: 8JXJ+PC Jalor, Rajasthan
            </span>
          </p>
          <div className="regional-connectivity">
            <strong>Conveniently Connected Across Jalore District</strong>
            <p>
              Located on Station Road in Shivaji Nagar—just minutes from Jalor Railway Station—Hotel
              Nivasa is the preferred luxury stay for travelers visiting <strong>Ahore</strong>,{" "}
              <strong>Takhatgarh</strong>, <strong>Bhinmal</strong>, and <strong>Sanchore</strong>.
              Whether you are traveling for business, family celebrations, or a heritage trip to
              Suvarnagiri Fort and Sundha Mata, our central Jalore hotel offers effortless highway
              connectivity across western Rajasthan.
            </p>
          </div>
          <div className="distance-grid">
            <div>
              <Icon name="train" />
              <span>
                <strong>Jalore Station</strong>Minutes from the hotel
              </span>
            </div>
            <div>
              <Icon name="plane" />
              <span>
                <strong>Jodhpur Airport</strong>Regional air connection
              </span>
            </div>
          </div>
          <a
            className="primary-button"
            href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
            target="_blank"
            rel="noreferrer"
          >
            Get directions <Icon name="arrow" size={18} />
          </a>
        </div>
      </section>

      <footer>
        <div className="footer-brand">
          <img src={logoImg} alt="Hotel Nivasa" />
          <p>Where the gracious spirit of Marwar meets the quiet comforts of today.</p>
        </div>
        <div className="footer-links">
          <div>
            <h3>Explore</h3>
            {navItems.slice(0, 4).map(([label, target, path]) => (
              <a
                key={target}
                href={path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection(target);
                }}
              >
                {label}
              </a>
            ))}
          </div>
          <div>
            <h3>Nearby Destinations</h3>
            {[
              ["Hotel Near Ahore", "/hotel-near-ahore"],
              ["Hotel Near Bhinmal", "/hotel-near-bhinmal"],
              ["Hotel Near Sanchore", "/hotel-near-sanchore"],
              ["Hotel Near Takhatgarh", "/hotel-near-takhatgarh"],
            ].map(([label, slug]) => (
              <a
                key={slug}
                href={slug}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToLocalPage(slug);
                }}
              >
                {label}
              </a>
            ))}
          </div>
          <div>
            <h3>Contact</h3>
            <a href="tel:+916380430071">+91 63804 30071</a>
            <a href="mailto:info@hotelnivasa.com">info@hotelnivasa.com</a>
            <span>Check-in: 2:00 PM</span>
            <span>Check-out: 11:00 AM</span>
          </div>
          <div>
            <h3>Visit</h3>
            <span>
              Plot No. 12, Station Road
              <br />
              Shivaji Nagar, Mudtra Sili
              <br />
              Jalor, Rajasthan 343001
            </span>
            <a
              href="https://maps.app.goo.gl/PW3ZuWLj1UmNFmqz8"
              target="_blank"
              rel="noreferrer"
            >
              Google Maps Location
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Hotel Nivasa. All rights reserved.</span>
          <span>Hotel Nivasa, Jalore</span>
        </div>
      </footer>

      {lightbox !== null && lightbox.items[lightbox.index] && (
        <div className="modal lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
          <button
            className="modal-close"
            onClick={() => setLightbox(null)}
            aria-label="Close image"
          >
            <Icon name="close" />
          </button>
          {lightbox.items.length > 1 && (
            <button
              className="lightbox-nav prev"
              onClick={() =>
                setLightbox({
                  ...lightbox,
                  index: (lightbox.index - 1 + lightbox.items.length) % lightbox.items.length,
                })
              }
              aria-label="Previous image"
            >
              ‹
            </button>
          )}
          <img
            src={lightbox.items[lightbox.index].src}
            alt={lightbox.items[lightbox.index].alt}
          />
          {lightbox.items.length > 1 && (
            <button
              className="lightbox-nav next"
              onClick={() =>
                setLightbox({
                  ...lightbox,
                  index: (lightbox.index + 1) % lightbox.items.length,
                })
              }
              aria-label="Next image"
            >
              ›
            </button>
          )}
          <p>
            {lightbox.items.length > 1 ? `${lightbox.index + 1} / ${lightbox.items.length} · ` : ""}
            {lightbox.items[lightbox.index].alt}
          </p>
        </div>
      )}

      {bookingOpen && (
        <div
          className="booking-engine-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Hotel Nivasa Booking Engine"
        >
          {/* Top Navigation */}
          <header className="be-top-nav">
            <a
              href="/"
              className="be-brand"
              onClick={(e) => {
                e.preventDefault();
                navigateToHome();
              }}
              style={{ textDecoration: "none" }}
            >
              <img src={logoImg} alt="Hotel Nivasa" />
              <div className="be-brand-text">
                <h1>Hotel Nivasa</h1>
                <span>Jalore, Rajasthan</span>
              </div>
            </a>
            <div className="be-nav-right">
              <a
                href="/"
                className="be-back-btn"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToHome();
                }}
              >
                ← Back to Hotel Website
              </a>
            </div>
          </header>

          {/* Search / Filter Bar matching Image 1 & Image 2 */}
          <div className="be-search-bar">
            {/* Hotel Selector */}
            <div className="be-bar-item hotel-item">
              <div>
                <span className="be-bar-label">Hotel</span>
                <span className="be-bar-val">Hotel Nivasa, Jalore</span>
              </div>
            </div>

            {/* Check-In */}
            <label className="be-bar-item be-date-item">
              <Icon name="calendar" size={18} />
              <div>
                <span className="be-bar-label">Check-In</span>
                <input
                  ref={checkInDateInputRef}
                  type="date"
                  value={checkIn}
                  onFocus={() => {
                    setBeGuestOpen(false);
                    setPromoOpen(false);
                  }}
                  onChange={(e) => updateDates(e.target.value, undefined)}
                />
              </div>
            </label>

            {/* Check-Out */}
            <label className="be-bar-item be-date-item">
              <Icon name="calendar" size={18} />
              <div>
                <span className="be-bar-label">Check-Out</span>
                <input
                  ref={checkOutDateInputRef}
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onFocus={() => {
                    setBeGuestOpen(false);
                    setPromoOpen(false);
                  }}
                  onChange={(e) => updateDates(undefined, e.target.value)}
                />
              </div>
            </label>

            {/* Rooms & Guests Picker matching Image 2 */}
            <div className="be-bar-item be-guests-item">
              <button
                className="be-guests-trigger"
                onClick={() => {
                  checkInDateInputRef.current?.blur();
                  checkOutDateInputRef.current?.blur();
                  setPromoOpen(false);
                  setBeGuestOpen((open) => !open);
                }}
                aria-expanded={beGuestOpen}
              >
                <Icon name="users" size={18} />
                <div>
                  <span className="be-bar-label">Rooms & Guests</span>
                  <span className="be-bar-val">
                    {guests.rooms} Room, {guests.adults} Adults, {guests.children} Children
                  </span>
                </div>
                <Icon name="chevron" size={14} />
              </button>

              {/* Dropdown Popover matching Image 2 */}
              {beGuestOpen && (
                <div className="be-guest-popover">
                  <div className="be-popover-title">Room {guests.rooms}</div>
                  <div className="be-counter-row">
                    <div className="be-counter-label">
                      <span>Adults</span>
                      <small>(12+ yrs)</small>
                    </div>
                    <div className="be-stepper">
                      <button
                        onClick={() => adjustGuest("adults", -1)}
                        aria-label="Decrease adults"
                      >
                        −
                      </button>
                      <b>{guests.adults}</b>
                      <button
                        onClick={() => adjustGuest("adults", 1)}
                        aria-label="Increase adults"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="be-counter-row">
                    <div className="be-counter-label">
                      <span>Children</span>
                      <small>(0-11 yrs)</small>
                    </div>
                    <div className="be-stepper">
                      <button
                        onClick={() => adjustGuest("children", -1)}
                        aria-label="Decrease children"
                      >
                        −
                      </button>
                      <b>{guests.children}</b>
                      <button
                        onClick={() => adjustGuest("children", 1)}
                        aria-label="Increase children"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                    <button
                      className="be-add-room-btn"
                      onClick={() => adjustGuest("rooms", 1)}
                    >
                      + Add Room
                    </button>
                    {guests.rooms > 1 && (
                      <button
                        style={{ background: "none", border: "none", color: "#e11d48", fontSize: "12px", cursor: "pointer" }}
                        onClick={() => adjustGuest("rooms", -1)}
                      >
                        Remove Room
                      </button>
                    )}
                  </div>

                  <button className="be-apply-btn" onClick={() => setBeGuestOpen(false)}>
                    Apply
                  </button>
                </div>
              )}
            </div>

            {/* Promo Code matching Image 1 */}
            <div className="be-bar-item be-promo-item">
              <button
                className="be-promo-trigger"
                onClick={() => {
                  checkInDateInputRef.current?.blur();
                  checkOutDateInputRef.current?.blur();
                  setBeGuestOpen(false);
                  setPromoOpen((open) => !open);
                }}
              >
                <Icon name="tag" size={16} />
                <span className="be-bar-val" style={{ color: promoApplied ? "#15803d" : "#475569" }}>
                  {promoApplied ? "NIVASA10 (10% Off)" : "Have a promo code?"}
                </span>
              </button>

              {promoOpen && (
                <div className="be-promo-popover">
                  <span className="be-bar-label" style={{ marginBottom: "6px" }}>Promo Code</span>
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      className="be-apply-btn"
                      style={{ marginTop: 0 }}
                      onClick={applyPromo}
                    >
                      Apply Code
                    </button>
                    <button
                      style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "6px 10px", fontSize: "12px", cursor: "pointer" }}
                      onClick={() => setPromoOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Direct Booking Advantage Banner matching Image 1 */}
          <div className="be-banner">
            <Icon name="shield" size={20} />
            <div>
              <strong>Unlock Exclusive Rates!</strong> Direct booking guarantee with complimentary traditional morning tea, high-speed Wi-Fi, and priority check-in.
            </div>
          </div>

          {/* Main Booking Two-Column Layout */}
          <div className="be-layout">
            {/* Left Column: Room Cards */}
            <div className="be-rooms-list">
              {bookingRooms.map((room) => (
                <HotelRoomBookingCard
                  key={room.id}
                  room={{
                    name: room.name,
                    image: room.image,
                    availabilityText: room.badge,
                    size: room.size,
                    maxGuests: room.guests,
                    view: room.view,
                    description: room.description,
                    amenities: room.amenities,
                    deals: room.plans.map((plan) => ({
                      id: plan.id,
                      title: plan.name,
                      originalPrice: plan.originalPrice,
                      discountedPrice: plan.price,
                      priceNote: `Estimate for 1 room / night${
                        plan.extraAdult
                          ? ` · Extra Adult ₹${plan.extraAdult.toLocaleString("en-IN")}`
                          : ""
                      }`,
                    })),
                  }}
                  dealSectionTitle="Inaugural Offer"
                  selectedDealId={selectedPlan?.planId}
                  onImageClick={() => openRoomLightbox(room.id, room.image, room.name)}
                  onSelectDeal={(deal) => {
                    const matchedPlan = room.plans.find((p) => p.id === deal.id);
                    if (matchedPlan) {
                      togglePlan(room.id, room.name, matchedPlan);
                    }
                  }}
                />
              ))}
            </div>

            {/* Right Column: Sticky STAY DETAILS Sidebar matching Image 1 */}
            {bookingSummaryOpen && (
              <button
                type="button"
                className="be-summary-backdrop"
                aria-label="Close booking summary"
                onClick={() => setBookingSummaryOpen(false)}
              />
            )}
            <aside
              className={`be-sidebar ${bookingSummaryOpen ? "is-open" : ""}`}
              aria-label="Stay Details Summary"
              role={bookingSummaryOpen ? "dialog" : undefined}
              aria-modal={bookingSummaryOpen || undefined}
            >
              <div className="be-mobile-sheet-top">
                <span className="be-mobile-sheet-handle" />
                <div>
                  <strong>Booking Summary</strong>
                  <button
                    type="button"
                    onClick={() => setBookingSummaryOpen(false)}
                    aria-label="Close booking summary"
                  >
                    <Icon name="close" size={22} />
                  </button>
                </div>
              </div>
              <div className="be-sidebar-title">STAY DETAILS</div>

              {/* Check-In / Nights / Check-Out */}
              <div className="be-stay-row">
                <div className="be-date-col">
                  <small>CHECK-IN</small>
                  <strong>{formatBEDate(checkIn).short}</strong>
                  <span>{formatBEDate(checkIn).weekday} · 02:00 PM</span>
                </div>

                <div className="be-nights-badge">
                  {nights} Night{nights > 1 ? "s" : ""}
                </div>

                <div className="be-date-col" style={{ textAlign: "right" }}>
                  <small>CHECK-OUT</small>
                  <strong>{formatBEDate(checkOut).short}</strong>
                  <span>{formatBEDate(checkOut).weekday} · 11:00 AM</span>
                </div>
              </div>

              {/* Guest & Rooms */}
              <div className="be-section-subtitle">GUEST & ROOMS</div>
              <div className="be-guest-summary">
                {guests.rooms} Room, {guests.adults} Adults{guests.children ? `, ${guests.children} Children` : ""}
              </div>

              {/* Selected Room Details */}
              {selectedPlan ? (
                <div className="be-selected-room-card">
                  <b>{selectedPlan.roomName}</b>
                  <span>{selectedPlan.planName}</span>
                  <div style={{ marginTop: "4px", fontSize: "12px", color: "var(--navy)", fontWeight: 600 }}>
                    ₹{selectedPlan.price.toLocaleString("en-IN")} / night
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic", marginBottom: "16px" }}>
                  Please select a room and meal plan from the list.
                </div>
              )}

              {/* Price Breakdown matching Image 1 */}
              <div className="be-section-subtitle">PRICE</div>
              <div className="be-price-breakdown">
                <div className="be-price-row">
                  <span>Tariff for {nights} night{nights > 1 ? "s" : ""}</span>
                  <span>₹{tariff.toLocaleString("en-IN")}</span>
                </div>

                {promoApplied && (
                  <div className="be-price-row" style={{ color: "#16a34a" }}>
                    <span>Promo Discount (10%)</span>
                    <span>−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}

                {taxSplits.length > 0 ? (
                  <>
                    <div className="be-price-row">
                      <span>{taxLabel}</span>
                    </div>
                    {taxSplits.map((split) => (
                      <div className="be-price-row" key={split.name}>
                        <span>
                          {split.name} (
                          {(((gstRate ?? 0) * split.rate) / 100).toLocaleString("en-IN")}%)
                        </span>
                        <span>₹{split.amount.toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="be-price-row">
                    <span>{taxLabel}</span>
                    <span>₹{taxes.toLocaleString("en-IN")}</span>
                  </div>
                )}

                <div className="be-price-row total">
                  <span>TOTAL PAYABLE</span>
                  <span>₹{totalPayable.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Checkout Action Button */}
              <button
                className={`be-checkout-button ${selectedPlan ? "active" : ""}`}
                disabled={!selectedPlan}
                onClick={() => navigateToCheckout()}
              >
                Continue to Checkout
              </button>
            </aside>
          </div>

          <div className="be-mobile-action-bar">
            <button
              type="button"
              className="be-mobile-total"
              onClick={() => setBookingSummaryOpen(true)}
              aria-label={`View booking summary, total ₹${totalPayable.toLocaleString("en-IN")}`}
            >
              <span>Total</span>
              <strong>₹{totalPayable.toLocaleString("en-IN")}</strong>
              <Icon name="chevron" size={20} />
            </button>
            <button
              type="button"
              className="be-mobile-continue"
              disabled={!selectedPlan}
              onClick={() => navigateToCheckout()}
            >
              Continue
            </button>
          </div>

          {/* Checkout Modal when Continue to Checkout is clicked */}
          {checkoutOpen && (
            <div className="be-checkout-modal" role="dialog" aria-modal="true">
              <div className="be-checkout-card">
                <button
                  className="card-close"
                  onClick={() => setCheckoutOpen(false)}
                  aria-label="Close checkout"
                >
                  <Icon name="close" />
                </button>

                {confirmedBooking ? (
                  <div style={{ textAlign: "center", padding: "10px 0" }}>
                    <div style={{ width: "54px", height: "54px", borderRadius: "50%", background: "#ebfbee", color: "#2b8a3e", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                      <Icon name="check" size={28} />
                    </div>
                    <span className="eyebrow" style={{ color: "#2b8a3e" }}>Reservation Confirmed</span>
                    <h2 style={{ fontSize: "28px", color: "var(--navy)", margin: "8px 0" }}>
                      Booking ID: {confirmedBooking.bookingId}
                    </h2>
                    <p style={{ fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>
                      Thank you, <strong>{confirmedBooking.guestName}</strong>! Your booking for <strong>{confirmedBooking.roomName}</strong> ({confirmedBooking.planName}) has been registered for <strong>{formatBEDate(confirmedBooking.checkIn).full}</strong> to <strong>{formatBEDate(confirmedBooking.checkOut).full}</strong>.
                    </p>
                    <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", margin: "20px 0", textAlign: "left", fontSize: "13px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span>Total Payable at Check-In:</span>
                        <strong style={{ color: "var(--navy)" }}>₹{confirmedBooking.total.toLocaleString("en-IN")}</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>Hotel Contact:</span>
                        <a href="tel:+916380430071" style={{ color: "var(--navy)", fontWeight: 600 }}>+91 63804 30071</a>
                      </div>
                    </div>
                    <button
                      className="primary-button"
                      style={{ width: "100%", justifyContent: "center" }}
                      onClick={() => {
                        navigateToHome();
                      }}
                    >
                      Back to Hotel Nivasa
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3>Guest Information</h3>
                    <p style={{ fontSize: "13px", color: "#64748b", margin: "-8px 0 16px" }}>
                      Please provide your contact details to complete your reservation for <strong>{selectedPlan?.roomName}</strong>.
                    </p>

                    <form onSubmit={handleHotelConfirm}>
                      <div className="be-form-group">
                        <label>Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Vikramaditya Rathore"
                          value={guestForm.name}
                          onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                        />
                      </div>

                      <div className="be-form-group">
                        <label>Phone / WhatsApp Number *</label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={guestForm.phone}
                          onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                        />
                      </div>

                      <div className="be-form-group">
                        <label>Email Address</label>
                        <input
                          type="email"
                          placeholder="vikram@example.com"
                          value={guestForm.email}
                          onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                        />
                      </div>

                      <div className="be-form-group">
                        <label>Special Requests (Optional)</label>
                        <textarea
                          rows={2}
                          placeholder="Early check-in, ground floor preference, Marwari meal requests..."
                          value={guestForm.notes}
                          onChange={(e) => setGuestForm({ ...guestForm, notes: e.target.value })}
                        />
                      </div>

                      <div className="be-form-actions">
                        <button
                          type="button"
                          className="be-whatsapp-btn"
                          onClick={handleWhatsAppBooking}
                        >
                          Book via WhatsApp
                        </button>
                        <button
                          type="submit"
                          className="be-hotel-confirm-btn"
                        >
                          Confirm & Pay at Hotel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
