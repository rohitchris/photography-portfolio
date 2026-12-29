"use client";

import { useMemo, useState } from "react";
import { type AlbumData, type PhotoItem } from "@/data/portfolio";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Gallery } from "./Gallery";
import { SeriesSection } from "./SeriesSection";
import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { Lightbox } from "./Lightbox";

interface PortfolioAppProps {
  album: AlbumData;
}

export function PortfolioApp({ album }: PortfolioAppProps) {
  const { meta, photos, series, years } = album;
  const [activeYear, setActiveYear] = useState<string>("All");
  const [lightboxPhotos, setLightboxPhotos] = useState<PhotoItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxContext, setLightboxContext] = useState<string | undefined>();

  const heroPhoto = useMemo(() => {
    if (meta.coverPhotoId) {
      const found = photos.find((p) => p.id === meta.coverPhotoId);
      if (found) return found;
    }
    return photos.find((p) => !p.isVideo && p.aspect === "wide") ?? photos[0] ?? null;
  }, [meta.coverPhotoId, photos]);

  const openPhoto = (
    photo: PhotoItem,
    collection: PhotoItem[],
    label?: string
  ) => {
    const idx = collection.findIndex((p) => p.id === photo.id);
    setLightboxPhotos(collection);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setLightboxContext(
      label ?? (activeYear === "All" ? "Full Archive" : `Year ${activeYear}`)
    );
  };

  const openSeries = (seriesPhotos: PhotoItem[], title: string) => {
    if (seriesPhotos.length === 0) return;
    setLightboxPhotos(seriesPhotos);
    setLightboxIndex(0);
    setLightboxContext(title);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Header albumUrl={meta.shareUrl} />

      <main>
        <Hero
          meta={meta}
          heroPhoto={heroPhoto}
          years={years}
          onSelectYear={setActiveYear}
          onInspectHero={() => {
            if (heroPhoto) {
              openPhoto(heroPhoto, photos, "Album Cover");
            }
          }}
        />

        <Gallery
          meta={meta}
          photos={photos}
          years={years}
          activeYear={activeYear}
          onYearChange={setActiveYear}
          onOpenPhoto={(photo, collection) => openPhoto(photo, collection)}
        />

        <SeriesSection
          series={series}
          photos={photos}
          onOpenSeries={openSeries}
        />

        <AboutSection meta={meta} photos={photos} />

        <ContactSection albumUrl={meta.shareUrl} />
      </main>

      <Footer albumUrl={meta.shareUrl} />

      <Lightbox
        meta={meta}
        photos={lightboxPhotos}
        activeIndex={lightboxIndex}
        contextLabel={lightboxContext}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
