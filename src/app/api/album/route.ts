import { NextResponse } from "next/server";
import { getAlbumData } from "@/lib/googlePhotos";

export const revalidate = 3600;

export async function GET() {
  const album = await getAlbumData();
  return NextResponse.json(album, {
    status: album.meta.source === "live" ? 200 : 503,
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
