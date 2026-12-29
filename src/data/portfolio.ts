export type Category =
  | "All"
  | "Landscape"
  | "Architecture"
  | "Portrait"
  | "Street"
  | "Monochrome";

export interface PhotoExif {
  camera: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
  focalLength: string;
  process?: string;
}

export interface PhotoItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<Category, "All">;
  seriesId?: string;
  location: string;
  year: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  aspect: "portrait" | "landscape" | "wide";
  featured?: boolean;
  story: string;
  exif: PhotoExif;
}

export interface PhotoSeries {
  id: string;
  roman: string;
  title: string;
  location: string;
  years: string;
  summary: string;
  coverId: string;
  photoIds: string[];
}

export interface ExhibitionItem {
  year: string;
  title: string;
  venue: string;
  city: string;
  type: "Solo" | "Group" | "Award" | "Monograph";
}

export interface GearItem {
  category: string;
  name: string;
  note: string;
}

/**
 * Single source of truth for customizing your photography profile.
 * Edit values below and replace images in /public/images/ to make this site yours.
 */
export const siteConfig = {
  name: "Aarav Sen",
  wordmark: "AARAV SEN",
  studioLabel: "Visual Archive",
  tagline: "Chasing quiet light across glass, stone, and horizon.",
  heroEyebrow: "Editorial · Architecture · Landscape",
  heroDescription:
    "Medium-format photography and long-form visual essays crafted between Mumbai and Reykjavik.",
  location: "Mumbai & Reykjavik",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  availability: "Booking Q1–Q2 2027",
  email: "studio@maevor.photo",
  phone: "+91 22 4890 3142",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://maevor.photo"),
  heroImageId: "reynisdrangar-dawn",
  aboutImage: {
    src: "/images/photographer-about.jpg",
    alt: "Aarav Sen holding a medium-format rangefinder camera along a coastal basalt ridge at dusk",
    width: 1200,
    height: 1600,
  },
  aboutBio: [
    "I am an independent architectural, landscape, and editorial photographer drawn to moments when noise recedes and light becomes structure.",
    "Working slowly across digital medium format and 120 film, I collaborate with architects, design houses, publications, and cultural institutions to build calm, enduring visual narratives.",
    "Select archival pigment prints are issued in signed, numbered editions of 15 and shipped worldwide.",
  ],
  stats: [
    { label: "Years Active", value: "09" },
    { label: "Countries", value: "24" },
    { label: "Exhibitions", value: "14" },
    { label: "Print Editions", value: "Limited / 15" },
  ],
  clients: [
    "Monocle",
    "Architectural Digest",
    "Kinfolk",
    "Aperture",
    "Wallpaper*",
    "Cereal",
    "Frame Magazine",
    "Aesop",
  ],
  socials: [
    { label: "Instagram", handle: "@aaravsen.photo", href: "https://instagram.com" },
    { label: "Behance", handle: "aaravsen", href: "https://behance.net" },
    { label: "Unsplash", handle: "@aaravsen", href: "https://unsplash.com" },
    { label: "X / Journal", handle: "@aaravsen", href: "https://x.com" },
  ],
  inquiryTypes: [
    "Editorial Commission",
    "Architectural Documentation",
    "Portrait Session",
    "Brand Campaign",
    "Fine-Art Print Inquiry",
    "Exhibition / Licensing",
  ],
};

export const categories: Category[] = [
  "All",
  "Landscape",
  "Architecture",
  "Portrait",
  "Street",
  "Monochrome",
];

export const photos: PhotoItem[] = [
  {
    id: "reynisdrangar-dawn",
    index: "01",
    title: "Reynisdrangar at First Light",
    subtitle: "Southern Coast Study",
    category: "Landscape",
    seriesId: "nordic-silence",
    location: "Vík í Mýrdal, Iceland",
    year: "2026",
    src: "/images/hero-iceland.jpg",
    alt: "Black volcanic basalt sea stacks emerging from misty North Atlantic water at blue hour",
    width: 1920,
    height: 1080,
    aspect: "wide",
    featured: true,
    story:
      "Exposed for twelve seconds while the Atlantic swell dissolved into vapor. For four minutes before sunrise, a single amber crease separated storm cloud from basalt.",
    exif: {
      camera: "Hasselblad X2D 100C",
      lens: "XCD 38mm f/2.5V",
      aperture: "f/11",
      shutter: "12s",
      iso: "64",
      focalLength: "38mm",
      process: "Digital Medium Format · ND1.8",
    },
  },
  {
    id: "diagonal-study-iv",
    index: "02",
    title: "Diagonal Study IV",
    subtitle: "Formwork Concrete Atrium",
    category: "Architecture",
    seriesId: "geometry-of-light",
    location: "Basel, Switzerland",
    year: "2026",
    src: "/images/arch-concrete.jpg",
    alt: "Minimalist brutalist concrete museum interior sliced by a diagonal shaft of warm afternoon sunlight",
    width: 1200,
    height: 1600,
    aspect: "portrait",
    featured: true,
    story:
      "Every October afternoon, low western sun cuts precisely across the cantilevered stair. I waited ninety minutes for the room to empty and the geometry to sharpen.",
    exif: {
      camera: "Leica M11",
      lens: "Summilux-M 35mm ASPH",
      aperture: "f/8",
      shutter: "1/160s",
      iso: "100",
      focalLength: "35mm",
      process: "Natural Light · Straight Horizon",
    },
  },
  {
    id: "after-the-monsoon",
    index: "03",
    title: "After the Monsoon",
    subtitle: "Rain-Slicked Alleyway",
    category: "Street",
    seriesId: "quiet-hours",
    location: "Kyoto, Japan",
    year: "2025",
    src: "/images/street-tokyo.jpg",
    alt: "Quiet rain-soaked narrow alleyway at night lit by a warm amber lantern with a lone figure holding a clear umbrella",
    width: 1200,
    height: 1600,
    aspect: "portrait",
    story:
      "Half an hour after a heavy summer squall, the back lanes turn into dark mirrors. A single wooden doorway lantern carried the entire color balance of the block.",
    exif: {
      camera: "Leica M11",
      lens: "Summilux-M 50mm f/1.4",
      aperture: "f/1.8",
      shutter: "1/60s",
      iso: "1600",
      focalLength: "50mm",
      process: "Handheld · Cine Tone Curve",
    },
  },
  {
    id: "ridge-of-ochre",
    index: "04",
    title: "Ridge of Ochre & Indigo",
    subtitle: "Namib Desert Twilight",
    category: "Landscape",
    seriesId: "nordic-silence",
    location: "Sossusvlei, Namibia",
    year: "2025",
    src: "/images/landscape-dune.jpg",
    alt: "Minimalist sand dunes divided by a razor-sharp ridge between warm ochre sunlight and deep indigo shadow",
    width: 1600,
    height: 1067,
    aspect: "landscape",
    featured: true,
    story:
      "At dusk the desert simplifies into two planes and a single curve. Standing on the crest, wind erased every footprint within seconds.",
    exif: {
      camera: "Hasselblad X2D 100C",
      lens: "XCD 90mm f/2.5V",
      aperture: "f/10",
      shutter: "1/200s",
      iso: "64",
      focalLength: "90mm",
      process: "Digital Medium Format",
    },
  },
  {
    id: "north-window-portrait",
    index: "05",
    title: "North Window, Quiet Hour",
    subtitle: "Studio Portrait Series",
    category: "Portrait",
    seriesId: "quiet-hours",
    location: "Mumbai, India",
    year: "2026",
    src: "/images/portrait-studio.jpg",
    alt: "Chiaroscuro editorial portrait of an artist in a dark charcoal turtleneck beside a tall overcast studio window",
    width: 1200,
    height: 1600,
    aspect: "portrait",
    story:
      "Photographed using only overcast monsoon daylight from a single four-meter north window. No reflectors, no strobes—just patience between sentences.",
    exif: {
      camera: "Hasselblad 500C/M",
      lens: "Carl Zeiss 80mm f/2.8",
      aperture: "f/2.8",
      shutter: "1/125s",
      iso: "400",
      focalLength: "80mm",
      process: "Kodak Portra 400 · 120 Film",
    },
  },
  {
    id: "vanishing-span",
    index: "06",
    title: "Vanishing Span",
    subtitle: "Silver Gelatin Study",
    category: "Monochrome",
    seriesId: "geometry-of-light",
    location: "San Francisco, USA",
    year: "2025",
    src: "/images/mono-bridge.jpg",
    alt: "Minimalist black-and-white suspension bridge disappearing into thick silver morning fog over still harbor water",
    width: 1600,
    height: 1067,
    aspect: "landscape",
    story:
      "When marine fog erases the opposite shore, suspension cables become ink strokes on pale gray paper. Printed on warm-tone baryta fiber stock.",
    exif: {
      camera: "Hasselblad X2D 100C",
      lens: "XCD 55mm f/2.5V",
      aperture: "f/14",
      shutter: "8s",
      iso: "64",
      focalLength: "55mm",
      process: "Monochrome · Baryta Profile",
    },
  },
  {
    id: "pavilion-blue-hour",
    index: "07",
    title: "Pavilion at Blue Hour",
    subtitle: "Glass & Still Water",
    category: "Architecture",
    seriesId: "nordic-silence",
    location: "Lofoten, Norway",
    year: "2026",
    src: "/images/arch-pavilion.jpg",
    alt: "Minimalist dark-steel and glass lakeside pavilion glowing warmly and reflected in still twilight water",
    width: 1600,
    height: 1067,
    aspect: "landscape",
    story:
      "Commissioned to document how timber and blackened steel answer the Arctic dusk. The interior warmth matched twilight for barely seven minutes.",
    exif: {
      camera: "Cambo WRS-1600",
      lens: "Rodenstock 40mm HR-W",
      aperture: "f/11",
      shutter: "2.5s",
      iso: "64",
      focalLength: "40mm",
      process: "Technical Camera · Tilt-Shift",
    },
  },
  {
    id: "spires-above-veil",
    index: "08",
    title: "Spires Above the Veil",
    subtitle: "High Alpine Dawn",
    category: "Landscape",
    seriesId: "quiet-hours",
    location: "Dolomites, Italy",
    year: "2025",
    src: "/images/landscape-dolomites.jpg",
    alt: "Jagged Dolomites limestone peaks rising above ribbons of drifting morning valley mist",
    width: 1200,
    height: 1600,
    aspect: "portrait",
    story:
      "After an overnight ascent in freezing rain, cloud layers parted below the saddle to leave only limestone islands floating in pale rose air.",
    exif: {
      camera: "Hasselblad X2D 100C",
      lens: "XCD 90mm f/2.5V",
      aperture: "f/8",
      shutter: "1/320s",
      iso: "100",
      focalLength: "90mm",
      process: "Digital Medium Format",
    },
  },
  {
    id: "platform-nine",
    index: "09",
    title: "Platform Nine, Last Line",
    subtitle: "Transit Geometry",
    category: "Street",
    seriesId: "geometry-of-light",
    location: "Berlin, Germany",
    year: "2025",
    src: "/images/street-subway.jpg",
    alt: "Minimalist brutalist underground metro station with soft horizontal motion blur of a departing silver train",
    width: 1600,
    height: 1067,
    aspect: "landscape",
    story:
      "Late evening commutes compress concrete architecture and passing steel into calm linear symmetry. Captured at a quarter-second on a compact travel tripod.",
    exif: {
      camera: "Leica SL3",
      lens: "APO-Summicron-SL 28mm",
      aperture: "f/8",
      shutter: "1/4s",
      iso: "200",
      focalLength: "28mm",
      process: "Tripod Long Exposure",
    },
  },
];

export const photoSeries: PhotoSeries[] = [
  {
    id: "nordic-silence",
    roman: "I",
    title: "Nordic Silence",
    location: "Iceland, Norway & Namibia",
    years: "2024 — 2026",
    summary:
      "An ongoing meditation on tidal stillness, black basalt, sculpted dunes, and the delicate boundary between architecture and twilight.",
    coverId: "pavilion-blue-hour",
    photoIds: ["reynisdrangar-dawn", "pavilion-blue-hour", "ridge-of-ochre"],
  },
  {
    id: "geometry-of-light",
    roman: "II",
    title: "Geometry of Light",
    location: "Basel, San Francisco & Berlin",
    years: "2025 — 2026",
    summary:
      "Structural studies in concrete, cable, and terrazzo—where transient sunlight and fog reveal the quiet rhythm hidden inside engineered space.",
    coverId: "diagonal-study-iv",
    photoIds: ["diagonal-study-iv", "vanishing-span", "platform-nine"],
  },
  {
    id: "quiet-hours",
    roman: "III",
    title: "Quiet Hours",
    location: "Kyoto, Mumbai & Dolomites",
    years: "2024 — 2026",
    summary:
      "Intimate portraits and unhurried frames made in the margins of the day—just after rain, above the cloudline, and beside open north windows.",
    coverId: "after-the-monsoon",
    photoIds: ["after-the-monsoon", "north-window-portrait", "spires-above-veil"],
  },
];

export const exhibitions: ExhibitionItem[] = [
  {
    year: "2026",
    title: "Where Light Becomes Structure",
    venue: "Chemould Prescott Gallery",
    city: "Mumbai",
    type: "Solo",
  },
  {
    year: "2026",
    title: "Nordic Silence (Hardcover, 128 pp.)",
    venue: "Maevor Editions · First Printing",
    city: "Reykjavik",
    type: "Monograph",
  },
  {
    year: "2025",
    title: "Quiet Horizons: Contemporary Medium Format",
    venue: "Fotografiska Viewing Room",
    city: "Stockholm",
    type: "Group",
  },
  {
    year: "2025",
    title: "Architectural Photographer of the Year — Shortlist",
    venue: "World Architecture & Design Awards",
    city: "London",
    type: "Award",
  },
  {
    year: "2024",
    title: "Margin & Rain",
    venue: "Kyoto Art Center Annex",
    city: "Kyoto",
    type: "Solo",
  },
];

export const gearList: GearItem[] = [
  {
    category: "Medium Format",
    name: "Hasselblad X2D 100C + 500C/M",
    note: "Primary digital & 120 film bodies",
  },
  {
    category: "Rangefinder",
    name: "Leica M11 & Leica M-A",
    note: "Street, documentary & monochrome essays",
  },
  {
    category: "Prime Glass",
    name: "35mm · 50mm · 80mm · 90mm",
    note: "XCD V-Series & Summilux ASPH primes",
  },
  {
    category: "Film Stock",
    name: "Portra 400 · Ilford HP5 Plus",
    note: "Drum-scanned & proofed in-studio",
  },
  {
    category: "Archival Output",
    name: "Hahnemühle Photo Rag Baryta",
    note: "315 gsm signed museum-grade editions",
  },
];

export function getPhotoById(id: string): PhotoItem | undefined {
  return photos.find((p) => p.id === id);
}
