export type PhotoAspect = "portrait" | "landscape" | "wide" | "square";

export type AspectFilter = "All" | "Wide" | "Portrait" | "Square";

export interface PhotoExif {
  camera?: string;
  focalLengthMm?: string;
  dimensions: string;
  aspectRatioLabel: string;
  fileSize?: string;
  capturedDate: string;
  capturedTime: string;
}

export interface PhotoItem {
  id: string;
  index: string;
  year: string;
  capturedTimestamp: number;
  baseUrl: string; // Raw Google Photos lh3.googleusercontent.com/pw/... URL (zero duplication)
  width: number;
  height: number;
  aspect: PhotoAspect;
  isVideo: boolean;
  exif: PhotoExif;
}

export function getPhotoSrc(photo: PhotoItem, width: number): string {
  const clean = photo.baseUrl.replace(/=[a-zA-Z0-9\-_]+$/, "");
  return `${clean}=w${width}`;
}

export function getPhotoTitle(photo: PhotoItem): string {
  return `Plate ${photo.index} · ${photo.exif.capturedDate}`;
}

export function getPhotoSubtitle(photo: PhotoItem): string {
  const orientationLabel =
    photo.aspect === "square"
      ? "Square"
      : photo.aspect === "portrait"
        ? "Portrait"
        : photo.aspect === "wide"
          ? "Widescreen"
          : "Landscape";
  return photo.isVideo
    ? "Shared Video Frame"
    : `${orientationLabel} Study · ${photo.exif.capturedDate}`;
}

export function getPhotoAlt(photo: PhotoItem): string {
  const orientationLabel =
    photo.aspect === "square"
      ? "square"
      : photo.aspect === "portrait"
        ? "portrait"
        : photo.aspect === "wide"
          ? "widescreen"
          : "landscape";
  return `FooDelicious ${orientationLabel} food photograph captured on ${photo.exif.capturedDate}`;
}

export function getPhotoStory(photo: PhotoItem): string {
  const formatWord = photo.isVideo
    ? "motion clip"
    : photo.aspect === "square"
      ? "square plate"
      : photo.aspect === "portrait"
        ? "vertical tasting frame"
        : photo.aspect === "wide"
          ? "widescreen table study"
          : "classic frame";
  return `Captured on ${photo.exif.capturedDate} and streamed directly from the live FooDelicious Google Photos album as a ${formatWord}. Open the original entry in Google Photos for full resolution and album context.`;
}

export function getPhotoAlbumUrl(
  photo: PhotoItem,
  meta: Pick<AlbumMeta, "albumId" | "authKey" | "shareUrl">
): string {
  if (meta.albumId && meta.authKey) {
    return `https://photos.google.com/share/${meta.albumId}/photo/${photo.id}?key=${meta.authKey}`;
  }
  return meta.shareUrl;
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

export interface AlbumYearStat {
  year: string;
  count: number;
}

export interface AlbumMeta {
  albumId: string;
  authKey: string;
  shareUrl: string;
  canonicalUrl: string;
  title: string;
  ownerName: string;
  coverPhotoId: string;
  coverUrl: string;
  totalCount: number;
  photoCount: number;
  videoCount: number;
  dateRangeLabel: string;
  earliestYear: string;
  latestYear: string;
  fetchedAt: string;
  source: "live" | "fallback";
  yearStats: AlbumYearStat[];
  aspectStats: {
    wide: number;
    landscape: number;
    portrait: number;
    square: number;
  };
}

export interface AlbumData {
  meta: AlbumMeta;
  photos: PhotoItem[];
  series: PhotoSeries[];
  years: string[];
}

/**
 * Single source of truth for FooDelicious site configuration.
 * Photos are streamed live from the Google Photos shared album — nothing is downloaded locally.
 */
export const siteConfig = {
  name: "FooDelicious",
  wordmark: "FOODELICIOUS",
  studioLabel: "Tasting Archive",
  tagline: "True testament to the tried & tasted!",
  curator: "Rohit Chris D'Souza",
  heroEyebrow: "Live Food Archive · Google Photos",
  heroDescription:
    "A decade-long visual journal of dishes, cafés, street bites, and memorable plates — streamed directly from our shared Google Photos album without storing copies locally.",
  location: "Curated by Rohit Chris D'Souza",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  availability: "Live Album Sync Active",
  email: "hello@foodelicious.photo",
  googlePhotosUrl:
    process.env.GOOGLE_PHOTOS_ALBUM_URL ||
    "https://photos.app.goo.gl/FC5sOcx0PnK6lSE52",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://foodelicious.photo"),
  aboutBio: [
    "FooDelicious began in August 2014 as a simple instinct: capture every plate worth remembering before the first bite disappears.",
    "Over the years it grew into a sprawling, unfiltered testament to the tried & tasted — comforting bowls, late-night cravings, plated experiments, and everyday favorites documented across nearly a thousand frames.",
    "Every photograph you see here lives directly inside Google Photos and streams straight to your browser at optimal resolution — keeping the archive effortless, live, and always up to date.",
  ],
  inquiryTypes: [
    "Food Recommendation",
    "Restaurant / Café Feature",
    "Collaboration Inquiry",
    "Photo Licensing",
    "General Hello",
  ],
};

export function getPhotoById(photos: PhotoItem[], id: string): PhotoItem | undefined {
  return photos.find((p) => p.id === id);
}
