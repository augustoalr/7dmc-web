'use client';

import { useEffect, useId, useRef } from 'react';
import { CloseIcon } from '@/components/ui/Icons';
import {
  buildClinicFilmEmbedUrl,
  OFFICIAL_CLINIC_FILM_YOUTUBE_ID,
} from '@/lib/media/clinicFilm';

export interface ClinicFilmModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly closeLabel: string;
  readonly iframeTitle: string;
  readonly unavailableLabel: string;
  readonly videoId?: string;
}

export function ClinicFilmModal({
  isOpen,
  onClose,
  title,
  closeLabel,
  iframeTitle,
  unavailableLabel,
  videoId = OFFICIAL_CLINIC_FILM_YOUTUBE_ID,
}: ClinicFilmModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const embedUrl = buildClinicFilmEmbedUrl(videoId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-surface/85 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-4xl flex-col gap-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id={titleId}
            className="text-overflow-safe font-serif text-xl font-normal text-ink-inverse sm:text-2xl"
          >
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-pill border border-border-inverse bg-brand-primary text-ink-inverse transition-colors hover:bg-surface-primary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-inverse"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-brand-surface shadow-elevated">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={iframeTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6 text-sm text-ink-inverse-muted">
              {unavailableLabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
