'use client';

import toast from 'react-hot-toast';
import {
  MdPause,
  MdPlayArrow,
  MdSkipNext,
  MdSkipPrevious,
  MdShuffle,
  MdRepeat,
  MdLink,
  MdPhoneIphone,
  MdGraphicEq,
} from 'react-icons/md';
import { useStore } from '@/utils/store.js';
import {
  albumName,
  artistHue,
  chetTrackLink,
  currentMarkerIdx,
  formatClock,
  initials,
  suratLink,
  trackTitle,
  useClock,
  useSurat,
} from './lib';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SKIPS = [5, 10, 30, 60];

export default function NowPlaying({ audioRef, title, compact = false }) {
  const track = useStore((s) => s.history[s.hstIdx]);
  if (!track) {
    return <div className="p-6 text-white/60">Pick something to play from the library.</div>;
  }
  const hue = artistHue(track.artist);

  return (
    <section aria-label="Now playing" className="flex flex-col gap-4 p-4 md:p-5">
      <div className="flex items-center gap-4">
        <div
          className="shrink-0 grid place-items-center rounded-2xl text-2xl font-bold text-white shadow-lg w-20 h-20 md:w-24 md:h-24"
          style={{ background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${(hue + 40) % 360} 60% 22%))` }}
        >
          {initials(track.artist) || '☬'}
        </div>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-saffron font-semibold">Now playing</p>
          <h2 className="text-lg md:text-xl font-semibold text-white leading-snug line-clamp-2 break-words">
            {trackTitle(track.link)}
          </h2>
          <p className="text-white/70 truncate">{track.artist}</p>
          <p className="text-white/45 text-sm truncate">{albumName(track.type, title)}</p>
        </div>
      </div>

      {!compact && <CurrentShabad link={track.link} />}
      <SeekBar audioRef={audioRef} />
      <Transport audioRef={audioRef} />
      <Extras audioRef={audioRef} link={track.link} />
    </section>
  );
}

function CurrentShabad({ link }) {
  const entry = useSurat((s) => s.index?.[link]);
  const t = useClock((s) => Math.floor(s.currentTime));
  if (!entry) return null;
  const idx = currentMarkerIdx(entry.m, t);
  const marker = entry.m[idx];
  return (
    <div className="rounded-2xl bg-ink-700/70 border border-white/5 px-4 py-3 min-h-[72px]">
      <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-white/50">
        <MdGraphicEq className="text-saffron" /> {marker ? `Shabad ${idx + 1} of ${entry.m.length}` : `${entry.m.length} shabads in this track`}
      </p>
      <p className="font-gurmukhi text-xl md:text-2xl text-white leading-relaxed mt-1 line-clamp-2">
        {marker ? marker[3] : 'Between shabads'}
      </p>
    </div>
  );
}

function SeekBar({ audioRef }) {
  const { currentTime, duration, buffered } = useClock();
  const pct = duration ? (currentTime / duration) * 100 : 0;
  const buf = duration ? (buffered / duration) * 100 : 0;
  return (
    <div>
      <input
        type="range"
        aria-label="Seek"
        className="seek w-full"
        min={0}
        max={duration || 0}
        step={1}
        value={Math.min(currentTime, duration || 0)}
        onChange={(e) => audioRef.current && (audioRef.current.currentTime = Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #F58F29 ${pct}%, rgba(255,255,255,.35) ${pct}% ${buf}%, rgba(255,255,255,.12) ${buf}%)`,
        }}
      />
      <div className="flex justify-between text-sm tabular-nums text-white/60 mt-1">
        <span>{formatClock(currentTime)}</span>
        <span>-{formatClock(Math.max(0, duration - currentTime))}</span>
      </div>
    </div>
  );
}

function Transport({ audioRef }) {
  const { paused, prevTrack, nextTrack, skipTime } = useStore();
  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    a.paused ? a.play() : a.pause();
  };
  const skip = (d) => audioRef.current && (audioRef.current.currentTime += d);
  const btn = 'grid place-items-center rounded-full text-white active:scale-95 transition hover:bg-white/10';
  return (
    <div className="flex items-center justify-between px-1">
      <button className={`${btn} w-14 h-14 md:w-16 md:h-16`} onClick={prevTrack} aria-label="Previous track">
        <MdSkipPrevious size={36} />
      </button>
      <button className={`${btn} w-14 h-14 md:w-16 md:h-16 flex-col leading-none`} onClick={() => skip(-skipTime)} aria-label={`Back ${skipTime} seconds`}>
        <span className="text-lg font-semibold">-{skipTime}</span>
        <span className="text-[10px] text-white/50">sec</span>
      </button>
      <button
        className="grid place-items-center rounded-full bg-saffron text-ink-950 w-20 h-20 md:w-24 md:h-24 shadow-lg shadow-saffron/20 active:scale-95 transition hover:bg-saffron-light"
        onClick={toggle}
        aria-label={paused ? 'Play' : 'Pause'}
      >
        {paused ? <MdPlayArrow size={52} /> : <MdPause size={52} />}
      </button>
      <button className={`${btn} w-14 h-14 md:w-16 md:h-16 flex-col leading-none`} onClick={() => skip(skipTime)} aria-label={`Forward ${skipTime} seconds`}>
        <span className="text-lg font-semibold">+{skipTime}</span>
        <span className="text-[10px] text-white/50">sec</span>
      </button>
      <button className={`${btn} w-14 h-14 md:w-16 md:h-16`} onClick={nextTrack} aria-label="Next track">
        <MdSkipNext size={36} />
      </button>
    </div>
  );
}

function Extras({ audioRef, link }) {
  const { shuffle, setShuffle, playBackSpeed, setPlayBackSpeed, skipTime, setSkipTime } = useStore();
  const surat = useSurat((s) => s.index?.[link]);
  const now = () => audioRef.current?.currentTime || 0;

  const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
  const copyLink = () => {
    const url = new URL(window.location.href.split(/[?#]/)[0]);
    url.searchParams.set('time', Math.floor(now()));
    url.searchParams.set('url', link);
    navigator.clipboard?.writeText(url.href);
    toast.success(`Link copied at ${formatClock(now())}`);
  };

  const pill =
    'flex items-center justify-center gap-1.5 h-12 px-3 rounded-xl bg-white/5 hover:bg-white/10 active:bg-white/15 text-sm font-medium text-white/85 whitespace-nowrap';
  return (
    <div className="grid grid-cols-3 gap-2">
      <button
        className={`${pill} ${shuffle ? '!bg-saffron/20 !text-saffron' : ''}`}
        onClick={() => {
          setShuffle(!shuffle);
          try { localStorage.setItem('shuffle', !shuffle); } catch {}
        }}
      >
        {shuffle ? <MdShuffle size={20} /> : <MdRepeat size={20} />} {shuffle ? 'Shuffle' : 'In order'}
      </button>
      <button
        className={pill}
        onClick={() => {
          const v = cycle(SPEEDS, playBackSpeed);
          setPlayBackSpeed(v);
          if (audioRef.current) audioRef.current.playbackRate = v;
        }}
      >
        {playBackSpeed}× speed
      </button>
      <button className={pill} onClick={() => setSkipTime(cycle(SKIPS, skipTime))}>
        Skip {skipTime}s
      </button>
      <button className={pill} onClick={copyLink}>
        <MdLink size={20} /> Share
      </button>
      <a className={pill} href={chetTrackLink(link, now())} onClick={(e) => (e.currentTarget.href = chetTrackLink(link, now()))}>
        <MdPhoneIphone size={20} /> Open in Chet
      </a>
      {surat ? (
        <a className={pill} target="_blank" rel="noreferrer" href={suratLink(surat.id)} onClick={(e) => (e.currentTarget.href = suratLink(surat.id, now()))}>
          <MdGraphicEq size={20} /> Surat
        </a>
      ) : (
        <span className={`${pill} opacity-40`} title="Not indexed by Surat yet">
          <MdGraphicEq size={20} /> Surat
        </span>
      )}
    </div>
  );
}
