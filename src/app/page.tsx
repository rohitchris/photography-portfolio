import { PortfolioApp } from "@/components/PortfolioApp";
import { getAlbumData } from "@/lib/googlePhotos";

export const revalidate = 3600;

export default async function HomePage() {
  const album = await getAlbumData();
  return <PortfolioApp album={album} />;
}
