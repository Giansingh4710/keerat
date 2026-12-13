import { create } from 'zustand';
import { getNameOfTrack } from '@/utils/helper_funcs';

export function trackTitle(link) {
  return getNameOfTrack(link)
    .replace(/\.(mp3|m4a|mp4|opus|ogg|wav)$/i, '')
    .replace(/_/g, ' ');
}

export function makeTrack(allOpts, artist, typeIdx, linkIdx) {
  const album = allOpts[artist][typeIdx];
  return { artist, typeIdx, linkIdx, type: album.type, link: album.links[linkIdx] };
}

export function albumName(type, title) {
  return type === 'main' || type === 'other' ? title : type;
}

export function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  return h ? `${h}:${m.toString().padStart(2, '0')}:${s}` : `${m}:${s}`;
}

// Stable warm/cool hue per artist so cards are recognisable at a glance.
export function artistHue(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export function initials(name) {
  return name
    .replace(/\b(Bhai|Ji|Sahib|Dr\.?|Sant|Giani|Bhagat)\b/gi, '')
    .split(/[\s.()]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

// Chet (iOS) deep links — see Chet/helpers/DeepLinkRoute.swift.
export const chetTrackLink = (link, seconds = 0) =>
  `chet://audiotrack?url=${encodeURIComponent(encodeURI(link))}&t=${Math.floor(seconds)}`;
export const chetShabadLink = (shabadId) => `chet://shabadid/${shabadId}`;
export const suratLink = (recordingId, seconds = 0) =>
  `https://surat.dev/recordings/${recordingId}?t=${Math.floor(seconds)}`;

// Live playback clock, kept out of the main store so lists don't re-render 4x/sec.
export const useClock = create((set) => ({
  currentTime: 0,
  duration: 0,
  buffered: 0,
  set: (v) => set(v),
}));

// Surat auto-index: { [link]: { id, m: [[start, end, shabadId|null, gurmukhiLine]] } }
export const useSurat = create((set, get) => ({
  index: null,
  load: () => {
    if (get().index) return;
    set({ index: {} });
    fetch('/surat_index.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((index) => set({ index }))
      .catch(() => {});
  },
}));

// Marker playing at `t` (markers sorted by start).
export function currentMarkerIdx(markers, t) {
  let found = -1;
  for (let i = 0; i < markers.length; i++) {
    if (markers[i][0] <= t + 0.5) found = i;
    else break;
  }
  if (found !== -1 && t > markers[found][1] + 20) return -1; // in a gap (katha/simran)
  return found;
}
