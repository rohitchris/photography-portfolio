import { unstable_cache } from "next/cache";
import {
  type AlbumData,
  type AlbumMeta,
  type PhotoAspect,
  type PhotoItem,
  type PhotoSeries,
  siteConfig,
} from "@/data/portfolio";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const MAX_PAGES = 15; // Safety guard (up to 4,500 items)
const CACHE_TTL_SECONDS = 3600; // Refresh from Google Photos every hour

type RawItem = [
  string, // 0: itemId
  [
    string, // 0: baseUrl
    number, // 1: width
    number, // 2: height
    unknown,
    unknown,
    unknown,
    unknown,
    unknown,
    [number | null, number | null, number | null, unknown?, [string?, string?, unknown?, number?]?]?, // 8: exif / camera
    [number]? // 9: file size bytes
  ],
  number, // 2: capture timestamp ms
  string?, // 3: hash
  number?, // 4: timezone offset ms
  number?, // 5: upload timestamp ms
  unknown?,
  unknown?,
  unknown?,
  Record<string, unknown>? // 9: extra metadata (76647426 = video)
];

function classifyAspect(width: number, height: number): PhotoAspect {
  if (!width || !height) return "landscape";
  const ratio = width / height;
  if (ratio >= 1.55) return "wide";
  if (ratio > 1.08) return "landscape";
  if (ratio < 0.92) return "portrait";
  return "square";
}

function formatAspectRatio(width: number, height: number): string {
  if (!width || !height) return "—";
  const ratio = width / height;
  const presets: Array<[number, string]> = [
    [16 / 9, "16:9"],
    [9 / 16, "9:16"],
    [3 / 2, "3:2"],
    [2 / 3, "2:3"],
    [4 / 3, "4:3"],
    [3 / 4, "3:4"],
    [1, "1:1"],
    [4 / 5, "4:5"],
    [5 / 4, "5:4"],
    [21 / 9, "21:9"],
  ];
  for (const [target, label] of presets) {
    if (Math.abs(ratio - target) < 0.06) return label;
  }
  return `${ratio.toFixed(2)}:1`;
}

function formatBytes(bytes?: number): string | undefined {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return undefined;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function formatDateParts(timestamp: number, offsetMs = 0) {
  // Google Photos stores UTC timestamp + timezone offset ms.
  // Shift into local wall-clock time using UTC formatter so SSR matches original capture day/time.
  const shifted = new Date(timestamp + offsetMs);
  const safe = Number.isNaN(shifted.getTime()) ? new Date(timestamp) : shifted;

  const year = String(safe.getUTCFullYear());
  const dateLong = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(safe);
  const monthYear = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(safe);
  const timeShort = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(safe);

  return { year, dateLong, monthYear, timeShort, iso: safe.toISOString() };
}

function cleanCameraName(rawMake?: string, rawModel?: string): string | undefined {
  const model = rawModel?.trim();
  const make = rawMake?.trim();
  if (!model && !make) return undefined;
  if (model && make && model.toLowerCase().includes(make.toLowerCase())) {
    return model;
  }
  return [make, model].filter(Boolean).join(" ");
}

function buildGooglePhotosSizedUrl(baseUrl: string, width: number): string {
  const clean = baseUrl.replace(/=[a-zA-Z0-9\-_]+$/, "");
  return `${clean}=w${width}`;
}

function buildChapters(photos: PhotoItem[]): PhotoSeries[] {
  const byYear = new Map<string, PhotoItem[]>();
  for (const photo of photos) {
    const list = byYear.get(photo.year) ?? [];
    list.push(photo);
    byYear.set(photo.year, list);
  }

  const yearsDesc = [...byYear.keys()].sort((a, b) => Number(b) - Number(a));
  const chapters: PhotoSeries[] = [];

  const addChapter = (
    id: string,
    roman: string,
    title: string,
    location: string,
    years: string,
    summary: string,
    items: PhotoItem[]
  ) => {
    if (items.length === 0) return;
    // Pick a crisp wide/landscape image for the cover when available
    const cover =
      items.find((p) => !p.isVideo && (p.aspect === "wide" || p.aspect === "landscape")) ??
      items[0];
    chapters.push({
      id,
      roman,
      title,
      location,
      years,
      summary,
      coverId: cover.id,
      photoIds: items.map((p) => p.id),
    });
  };

  const y2024 = byYear.get("2024") ?? [];
  const y2020 = byYear.get("2020") ?? [];
  const y2019 = byYear.get("2019") ?? [];
  const y2018 = byYear.get("2018") ?? [];
  const earlier = yearsDesc
    .filter((y) => Number(y) <= 2017)
    .flatMap((y) => byYear.get(y) ?? []);

  // Dynamically adapt if future/unexpected years exist
  if (y2024.length > 0 || y2020.length > 0) {
    addChapter(
      "latest-tastes",
      "I",
      "Recent Cravings",
      "Latest Album Entries",
      y2024.length > 0 && y2020.length > 0 ? "2020 — 2024" : y2024.length > 0 ? "2024" : "2020",
      "The newest additions to FooDelicious — square close-ups, quick returns, and the most recent plates added straight to the shared album.",
      [...y2024, ...y2020]
    );
  }

  if (y2019.length > 0) {
    addChapter(
      "peak-appetite",
      chapters.length === 0 ? "I" : "II",
      "The 2019 Feast",
      `${y2019.length} Plates Archived`,
      "2019",
      "Our most prolific year at the table. Hundreds of tried-and-tasted frames capturing vibrant courses, casual stops, and shared spreads.",
      y2019
    );
  }

  if (y2018.length > 0) {
    addChapter(
      "golden-year",
      ["I", "II", "III"][chapters.length] ?? "III",
      "Second Helpings",
      `${y2018.length} Plates Archived`,
      "2018",
      "A rich chapter of steady exploration — evolving angles, tighter crops, and bold everyday meals photographed as they landed on the table.",
      y2018
    );
  }

  if (earlier.length > 0) {
    const earliest = yearsDesc[yearsDesc.length - 1];
    addChapter(
      "first-bites",
      ["I", "II", "III", "IV"][chapters.length] ?? "IV",
      "First Bites",
      `${earlier.length} Plates Archived`,
      earliest === "2017" ? "2017" : `${earliest} — 2017`,
      "Where the tasting journal began. Early dishes and memorable finds from the founding years of FooDelicious.",
      earlier
    );
  }

  // Fallback for any other album URL with different years
  if (chapters.length === 0 && photos.length > 0) {
    addChapter(
      "full-collection",
      "I",
      "The Complete Tasting Log",
      `${photos.length} Plates Archived`,
      `${yearsDesc[yearsDesc.length - 1]} — ${yearsDesc[0]}`,
      "Every frame from the live Google Photos shared album collected into a single visual essay.",
      photos
    );
  }

  return chapters;
}

function parseInitialDataset(html: string): {
  items: RawItem[];
  nextPageToken: string | null;
  albumInfo: unknown[];
} {
  const match = html.match(
    /AF_initDataCallback\(\{key:\s*'ds:1',\s*hash:\s*'([^']+)',\s*data:([\s\S]*?),\s*sideChannel:\s*\{\}\}\);/
  );
  if (!match) {
    throw new Error("Could not locate Google Photos album dataset (ds:1) in HTML.");
  }

  const parsed = JSON.parse(match[2]) as unknown[];
  const items = Array.isArray(parsed[1]) ? (parsed[1] as RawItem[]) : [];
  const nextPageToken = typeof parsed[2] === "string" && parsed[2].length > 0 ? parsed[2] : null;
  const albumInfo = Array.isArray(parsed[3]) ? (parsed[3] as unknown[]) : [];

  return { items, nextPageToken, albumInfo };
}

async function fetchNextPage(
  albumId: string,
  authKey: string,
  pageToken: string
): Promise<{ items: RawItem[]; nextPageToken: string | null }> {
  const payload = JSON.stringify([albumId, pageToken, null, authKey]);
  const fReq = JSON.stringify([[["snAcKc", payload, null, "generic"]]]);
  const body = new URLSearchParams({ "f.req": fReq }).toString();

  const res = await fetch(
    `https://photos.google.com/_/PhotosUi/data/batchexecute?rpcids=snAcKc&source-path=%2Fshare%2F${encodeURIComponent(albumId)}&rt=c`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": USER_AGENT,
      },
      body,
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`Google Photos pagination RPC failed with HTTP ${res.status}`);
  }

  const text = await res.text();
  for (const line of text.split("\n")) {
    if (line.includes("wrb.fr") && line.includes("snAcKc")) {
      const outer = JSON.parse(line) as unknown[][];
      const innerRaw = outer?.[0]?.[2];
      if (typeof innerRaw === "string") {
        const inner = JSON.parse(innerRaw) as unknown[];
        const items = Array.isArray(inner[1]) ? (inner[1] as RawItem[]) : [];
        const nextPageToken =
          typeof inner[2] === "string" && inner[2].length > 0 ? inner[2] : null;
        return { items, nextPageToken };
      }
    }
  }

  return { items: [], nextPageToken: null };
}

function createEmptyFallback(shareUrl: string): AlbumData {
  const now = new Date().toISOString();
  return {
    meta: {
      albumId: "",
      authKey: "",
      shareUrl,
      canonicalUrl: shareUrl,
      title: `${siteConfig.name}: ${siteConfig.tagline}`,
      ownerName: siteConfig.curator,
      coverPhotoId: "",
      coverUrl: "",
      totalCount: 0,
      photoCount: 0,
      videoCount: 0,
      dateRangeLabel: "Live Archive",
      earliestYear: "",
      latestYear: "",
      fetchedAt: now,
      source: "fallback",
      yearStats: [],
      aspectStats: { wide: 0, landscape: 0, portrait: 0, square: 0 },
    },
    photos: [],
    series: [],
    years: [],
  };
}

async function fetchGooglePhotosAlbumUncached(shareUrl: string): Promise<AlbumData> {
  const res = await fetch(shareUrl, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "follow",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch Google Photos album: HTTP ${res.status}`);
  }

  const html = await res.text();
  const { items: firstPage, nextPageToken: initialToken, albumInfo } =
    parseInitialDataset(html);

  const albumId = typeof albumInfo[0] === "string" ? albumInfo[0] : "";
  const title =
    typeof albumInfo[1] === "string" && albumInfo[1].trim().length > 0
      ? albumInfo[1].trim()
      : `${siteConfig.name}: ${siteConfig.tagline}`;
  const authKey = typeof albumInfo[19] === "string" ? albumInfo[19] : "";
  const canonicalShortUrl =
    typeof albumInfo[32] === "string" ? albumInfo[32] : shareUrl;

  const ownerTuple = albumInfo[5] as unknown[] | undefined;
  const ownerName =
    typeof ownerTuple?.[2] === "string" && ownerTuple[2].trim().length > 0
      ? ownerTuple[2].trim()
      : siteConfig.curator;

  const coverMedia = albumInfo[4] as
    | [
        string,
        number,
        number,
        unknown,
        unknown,
        unknown,
        unknown,
        unknown,
        [number?, number?, number?, unknown?, [string?, string?, unknown?, number?]?]?,
        [number]?
      ]
    | undefined;
  const coverBaseUrl = typeof coverMedia?.[0] === "string" ? coverMedia[0] : "";
  const coverCamera = cleanCameraName(
    coverMedia?.[8]?.[4]?.[0],
    coverMedia?.[8]?.[4]?.[1]
  );
  const coverFocalMm =
    typeof coverMedia?.[8]?.[4]?.[3] === "number"
      ? `${coverMedia[8][4][3].toFixed(1)}mm`
      : undefined;
  const coverIdHint = typeof albumInfo[40] === "string" ? albumInfo[40] : "";

  const allRaw: RawItem[] = [...firstPage];
  let nextToken = initialToken;
  let pageCount = 1;

  if (albumId && authKey) {
    while (nextToken && pageCount < MAX_PAGES) {
      try {
        const page = await fetchNextPage(albumId, authKey, nextToken);
        if (page.items.length === 0) break;
        allRaw.push(...page.items);
        nextToken = page.nextPageToken;
        pageCount += 1;
      } catch (err) {
        console.error("[googlePhotos] Pagination stopped early:", err);
        break;
      }
    }
  }

  // Deduplicate by item ID and sort newest first
  const seen = new Set<string>();
  const uniqueRaw: RawItem[] = [];
  for (const item of allRaw) {
    const id = item?.[0];
    const baseUrl = item?.[1]?.[0];
    if (!id || !baseUrl || seen.has(id)) continue;
    seen.add(id);
    uniqueRaw.push(item);
  }

  uniqueRaw.sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0));

  const padLen = Math.max(2, String(uniqueRaw.length).length);
  const yearCounts = new Map<string, number>();
  const aspectStats = { wide: 0, landscape: 0, portrait: 0, square: 0 };
  let videoCount = 0;

  const photos: PhotoItem[] = uniqueRaw.map((raw, idx) => {
    const id = raw[0];
    const media = raw[1];
    const baseUrl = media[0];
    const width = Number(media[1]) || 1600;
    const height = Number(media[2]) || 1067;
    const timestamp = Number(raw[2]) || Date.now();
    const tzOffsetMs = Number(raw[4]) || 0;
    const extraMeta = raw[9] ?? {};
    const isVideo = Boolean(extraMeta["76647426"]);
    if (isVideo) videoCount += 1;

    const aspect = classifyAspect(width, height);
    aspectStats[aspect] += 1;

    const dateParts = formatDateParts(timestamp, tzOffsetMs);
    yearCounts.set(dateParts.year, (yearCounts.get(dateParts.year) ?? 0) + 1);

    const isCoverMatch =
      (coverIdHint && id === coverIdHint) ||
      (coverBaseUrl && baseUrl === coverBaseUrl);

    const cameraTuple = media[8]?.[4];
    const camera =
      cleanCameraName(cameraTuple?.[0], cameraTuple?.[1]) ??
      (isCoverMatch ? coverCamera : undefined);
    const focalLengthMm =
      typeof cameraTuple?.[3] === "number"
        ? `${cameraTuple[3].toFixed(1)}mm`
        : isCoverMatch
          ? coverFocalMm
          : undefined;

    const fileSize = formatBytes(media[9]?.[0]);
    const index = String(idx + 1).padStart(padLen, "0");
    const aspectLabel = formatAspectRatio(width, height);

    return {
      id,
      index,
      year: dateParts.year,
      capturedTimestamp: timestamp,
      baseUrl: baseUrl.replace(/=[a-zA-Z0-9\-_]+$/, ""),
      width,
      height,
      aspect,
      isVideo,
      exif: {
        ...(camera ? { camera } : {}),
        ...(focalLengthMm ? { focalLengthMm } : {}),
        dimensions: `${width} × ${height}`,
        aspectRatioLabel: aspectLabel,
        ...(fileSize ? { fileSize } : {}),
        capturedDate: dateParts.dateLong,
        capturedTime: dateParts.timeShort,
      },
    };
  });

  const years = [...yearCounts.keys()].sort((a, b) => Number(b) - Number(a));
  const yearStats = years.map((year) => ({ year, count: yearCounts.get(year) ?? 0 }));
  const earliestYear = years[years.length - 1] ?? "";
  const latestYear = years[0] ?? "";
  const dateRangeLabel =
    earliestYear && latestYear
      ? earliestYear === latestYear
        ? earliestYear
        : `${earliestYear} — ${latestYear}`
      : "Live Archive";

  const coverPhoto =
    photos.find((p) => coverIdHint && p.id === coverIdHint) ??
    photos.find((p) => !p.isVideo && p.aspect === "wide") ??
    photos[0];

  const meta: AlbumMeta = {
    albumId,
    authKey,
    shareUrl: canonicalShortUrl,
    canonicalUrl: res.url,
    title,
    ownerName,
    coverPhotoId: coverPhoto?.id ?? "",
    coverUrl: coverBaseUrl
      ? buildGooglePhotosSizedUrl(coverBaseUrl, 1920)
      : coverPhoto
        ? buildGooglePhotosSizedUrl(coverPhoto.baseUrl, 1920)
        : "",
    totalCount: photos.length,
    photoCount: photos.length - videoCount,
    videoCount,
    dateRangeLabel,
    earliestYear,
    latestYear,
    fetchedAt: new Date().toISOString(),
    source: "live",
    yearStats,
    aspectStats,
  };

  const series = buildChapters(photos);

  return { meta, photos, series, years };
}

const getCachedAlbum = unstable_cache(
  async (shareUrl: string) => fetchGooglePhotosAlbumUncached(shareUrl),
  ["google-photos-shared-album-v2"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["google-photos-album"] }
);

export async function getAlbumData(
  shareUrl: string = siteConfig.googlePhotosUrl
): Promise<AlbumData> {
  try {
    return await getCachedAlbum(shareUrl);
  } catch (err) {
    console.error("[googlePhotos] Falling back to empty state:", err);
    return createEmptyFallback(shareUrl);
  }
}
