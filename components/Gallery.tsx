"use client";

import React, { useState } from "react";
import { galleryData } from "../data/portfolioData";
import { GalleryItem } from "../types/portfolio";
import ImageModal from "./ImageModal";

interface ImageModalState {
  isOpen: boolean;
  images: string[];
  index: number;
  galleryId: string | null;
}

interface GalleryProps {
  items?: GalleryItem[];
}

export default function Gallery({ items }: GalleryProps = {}) {
  const list = items && items.length > 0 ? items : galleryData;
  const [sliderIndices, setSliderIndices] = useState<Record<string, number>>({});
  const [imageModalState, setImageModalState] = useState<ImageModalState>({
    isOpen: false,
    images: [],
    index: 0,
    galleryId: null,
  });

  const getSliderIndex = (id: string): number => sliderIndices[id] || 0;

  const handlePrevSlide = (id: string) => {
    const current = getSliderIndex(id);
    if (current > 0) {
      setSliderIndices((prev) => ({ ...prev, [id]: current - 1 }));
    }
  };

  const handleNextSlide = (id: string, totalImages: number) => {
    const current = getSliderIndex(id);
    if (current < totalImages - 1) {
      setSliderIndices((prev) => ({ ...prev, [id]: current + 1 }));
    }
  };

  const setExactSlide = (id: string, idx: number) => {
    setSliderIndices((prev) => ({ ...prev, [id]: idx }));
  };

  const openImageModal = (item: GalleryItem, index: number) => {
    setImageModalState({
      isOpen: true,
      images: item.images,
      index,
      galleryId: item.id,
    });
  };

  const closeImageModal = () => {
    setImageModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const prevImageModal = () => {
    if (imageModalState.index > 0) {
      const newIndex = imageModalState.index - 1;
      setImageModalState((prev) => ({ ...prev, index: newIndex }));
      if (imageModalState.galleryId) {
        setSliderIndices((prev) => ({ ...prev, [imageModalState.galleryId!]: newIndex }));
      }
    }
  };

  const nextImageModal = () => {
    if (imageModalState.index < imageModalState.images.length - 1) {
      const newIndex = imageModalState.index + 1;
      setImageModalState((prev) => ({ ...prev, index: newIndex }));
      if (imageModalState.galleryId) {
        setSliderIndices((prev) => ({ ...prev, [imageModalState.galleryId!]: newIndex }));
      }
    }
  };

  return (
    <section
      id="gallery"
      className="py-20 sm:py-24 bg-[#ECE8DF]/55 dark:bg-[#181B1F]/50 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Public Exhibitions &amp; Showcase
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-2">
              On-site event photography from VR demos and public exhibitions.
            </p>
          </div>
          <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            {list.length} exhibition record{list.length !== 1 ? "s" : ""}
          </span>
        </div>

        {list.length === 0 ? (
          <div className="p-8 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-center">
            <p className="text-sm text-[#525A65] dark:text-[#9AA2AC]">
              No exhibition entries published yet.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {list.map((item) => {
              const currentIndex = getSliderIndex(item.id);
              const images =
                item.images && item.images.length > 0
                  ? item.images
                  : ["/images/background1.jpg"];

              return (
                <article
                  key={item.id}
                  className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-7"
                >
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12 text-xs font-mono">
                    <span className="text-[#A3320F] dark:text-[#F4784E] font-semibold">
                      Exhibition Documentation
                    </span>
                    <span className="text-[#525A65] dark:text-[#9AA2AC]">
                      Photo {currentIndex + 1} of {images.length}
                    </span>
                  </div>

                  {/* Main Slider Viewport */}
                  <div className="relative aspect-video sm:aspect-[21/9] rounded-md overflow-hidden bg-[#ECE8DF] dark:bg-[#20242A] mb-4 border border-[#141619]/15 dark:border-[#F3F2EE]/15">
                    <div
                      className="flex h-full transition-transform duration-300 ease-out"
                      style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                    >
                      {images.map((imgSrc, imgIdx) => (
                        <button
                          key={imgIdx}
                          type="button"
                          onClick={() => openImageModal(item, imgIdx)}
                          aria-label={`Open full view of ${item.title}, photo ${imgIdx + 1}`}
                          className="w-full h-full flex-shrink-0 block cursor-zoom-in p-0 border-0 bg-transparent"
                        >
                          <img
                            src={imgSrc}
                            alt={`${item.title} photo ${imgIdx + 1}`}
                            width={1280}
                            height={720}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePrevSlide(item.id)}
                          disabled={currentIndex === 0}
                          className="absolute left-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
                          aria-label={`Previous photo for ${item.title}`}
                        >
                          <i className="fas fa-chevron-left text-xs" aria-hidden="true"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNextSlide(item.id, images.length)}
                          disabled={currentIndex === images.length - 1}
                          className="absolute right-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
                          aria-label={`Next photo for ${item.title}`}
                        >
                          <i className="fas fa-chevron-right text-xs" aria-hidden="true"></i>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail Filmstrip */}
                  {images.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-2 mb-5">
                      {images.map((thumbSrc, tIdx) => (
                        <button
                          key={tIdx}
                          type="button"
                          onClick={() => setExactSlide(item.id, tIdx)}
                          aria-label={`Select photo ${tIdx + 1} of ${images.length}`}
                          aria-current={currentIndex === tIdx ? "true" : undefined}
                          className={`relative w-20 min-h-[44px] h-12 rounded-md overflow-hidden flex-shrink-0 transition-all border-2 ${
                            currentIndex === tIdx
                              ? "border-[#B83B14] dark:border-[#E85D2F]"
                              : "border-[#78808A]/50 dark:border-[#626A75]/50 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={thumbSrc}
                            alt={`Thumbnail ${tIdx + 1}`}
                            width={80}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div>
                    <h3 className="font-display text-xl font-bold text-[#141619] dark:text-[#F3F2EE] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed max-w-3xl">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ImageModal
        isOpen={imageModalState.isOpen}
        onClose={closeImageModal}
        images={imageModalState.images}
        currentIndex={imageModalState.index}
        onPrev={prevImageModal}
        onNext={nextImageModal}
      />
    </section>
  );
}
