import { artistPhoto, initials } from './lib';

// Real photo when Chet has one, otherwise quiet initials.
export default function ArtistArt({ name, className = '' }) {
  const src = artistPhoto(name);
  return src ? (
    <img src={src} alt="" loading="lazy" className={`object-cover object-top bg-ink-700 ${className}`} />
  ) : (
    <span aria-hidden className={`grid place-items-center bg-ink-700 text-white/40 font-semibold ${className}`}>
      {initials(name) || '☬'}
    </span>
  );
}
