export const OFFICIAL_CLINIC_FILM_YOUTUBE_ID = 'ZKTthO4-Dn8';

const YOUTUBE_NO_COOKIE_EMBED_BASE = 'https://www.youtube-nocookie.com/embed/';
const VALID_YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

export function buildClinicFilmEmbedUrl(
  videoId: string | null | undefined,
): string | null {
  if (!videoId) {
    return null;
  }

  const trimmed = videoId.trim();
  if (!VALID_YOUTUBE_ID_PATTERN.test(trimmed)) {
    return null;
  }

  return `${YOUTUBE_NO_COOKIE_EMBED_BASE}${trimmed}?autoplay=1&rel=0`;
}
