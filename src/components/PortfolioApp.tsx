"use client";

import { useState } from "react";
import {
  type Category,
  type PhotoItem,
  photoSeries,
  photos,
  siteConfig,
} from "@/data/portfolio";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Gallery } from "./Gallery";
import { SeriesSection } from "./SeriesSection";
import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { Lightbox } from "./Lightbox";

export function PortfolioApp() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [lightboxPhotos, setLightboxPhotos] = useState<PhotoItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxContext, setLightboxContext] = useState<string | undefined>();

  const heroPhoto =
    photos.find((p) => p.id === siteConfig.heroImageId) ?? photos[0];

  const openPhoto = (
    photo: PhotoItem,
    collection: PhotoItem[],
    label?: string
  ) => {
    const idx = collection.findIndex((p) => p.id === photo.id);
    setLightboxPhotos(collection);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setLightboxContext(label ?? (activeCategory === "All" ? "Archive" : activeCategory));
  };

  const openSeries = (seriesPhotos: PhotoItem[], title: string) => {
    if (seriesPhotos.length === 0) return;
    setLightboxPhotos(seriesPhotos);
    setLightboxIndex(0);
    setLightboxContext(title);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Header />

      <main>
        <Hero
          heroPhoto={heroPhoto}
          totalPhotos={photos.length}
          onSelectCategory={setActiveCategory}
          onInspectHero={() => openPhoto(heroPhoto, photos, "Cover Plate")}
        />

        <Gallery
          photos={photos}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onOpenPhoto={(photo, collection) => openPhoto(photo, collection)}
        />

        <SeriesSection series={photoSeries} onOpenSeries={openSeries} />

        <AboutSection />

        <ContactSection />
      </main>

      <Footer />

      <Lightbox
        photos={lightboxPhotos}
        activeIndex={lightboxIndex}
        contextLabel={lightboxContext}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
