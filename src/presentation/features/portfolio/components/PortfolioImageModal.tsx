'use client';

import React, { useEffect } from 'react';

export interface PortfolioImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function PortfolioImageModal({
  isOpen,
  onClose,
  images,
  currentIndex,
  onPrev,
  onNext,
}: PortfolioImageModalProps) {
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onPrev, onNext, onClose]);

  if (!isOpen || !images || images.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Image lightbox, photo ${currentIndex + 1} of ${images.length}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] rounded-md bg-[#181B1F] hover:bg-[#272C33] text-[#F3F2EE] border border-[#626A75] flex items-center justify-center transition-colors z-50"
        aria-label="Close image preview"
      >
        <i className="fas fa-times text-base" aria-hidden="true"></i>
      </button>

      <div className="relative max-w-5xl w-full max-h-[85vh] flex flex-col items-center justify-center">
        <div className="relative w-full rounded-lg overflow-hidden border border-[#626A75] bg-black flex items-center justify-center">
          <img
            src={images[currentIndex]}
            alt={`Preview ${currentIndex + 1} of ${images.length}`}
            className="w-full max-h-[75vh] object-contain select-none"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                disabled={currentIndex === 0}
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/90 hover:bg-[#141619] text-[#FFFFFF] border border-[#626A75] flex items-center justify-center disabled:opacity-30 transition-opacity"
                aria-label="Previous image"
              >
                <i className="fas fa-chevron-left text-sm" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={currentIndex === images.length - 1}
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/90 hover:bg-[#141619] text-[#FFFFFF] border border-[#626A75] flex items-center justify-center disabled:opacity-30 transition-opacity"
                aria-label="Next image"
              >
                <i className="fas fa-chevron-right text-sm" aria-hidden="true"></i>
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-3 px-3 py-1 rounded bg-[#181B1F] border border-[#626A75] text-[#F3F2EE] font-mono text-xs">
            {currentIndex + 1} / {images.length}
          </div>
        )}
      </div>
    </div>
  );
}
