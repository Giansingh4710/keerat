'use client';

import { useEffect, useRef, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { MdExpandMore, MdPause, MdPlayArrow, MdSkipNext } from 'react-icons/md';
import { getLinkFromOldUrlDate, getObjFromUrl, getSecondsFromTimeStamp, secondsToHMS, validTrackObj } from '@/utils/helper_funcs.js';
import { isSelected, useStore } from '@/utils/store.js';
import AudioEngine from '@/components/Player/AudioEngine';
import ArtistArt from '@/components/Player/ArtistArt';
import NowPlaying from '@/components/Player/NowPlaying';
import SidePanel from '@/components/Player/SidePanel';
import Library from '@/components/Player/Library';
import { CollectionHeader, CollectionRail } from '@/components/Player/CollectionNav';
import { albumName, trackTitle, useClock, useSurat } from '@/components/Player/lib';

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

export default function ListenPage({ title, allTheOpts }) {
  const audioRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [initialQuery, setInitialQuery] = useState('');
  const track = useStore((s) => s.history[s.hstIdx]);
  const queue = useStore((s) => s.queue);
  const allOpts = useStore((s) => s.allOptsTracks);
  const restored = useRef(false);

  // Restore session: checked artists, queue, then URL > last played > first track.
  useEffect(() => {
    if (restored.current) return; // StrictMode re-runs effects; restoring twice skips a track
    restored.current = true;
    const s = useStore.getState();
    s.setTitle(title);
    s.setTracks(allTheOpts);
    if (read('shuffle') === 'true') s.setShuffle(true);
    useSurat.getState().load();

    try {
      const checked = JSON.parse(read(`Checked: ${title}`));
      if (checked && typeof checked === 'object') {
        for (const artist in allTheOpts) {
          if (!Array.isArray(checked[artist])) continue;
          allTheOpts[artist].forEach((album, idx) => s.setCheckedType(artist, idx, checked[artist].includes(album.type)));
        }
      }
      const savedQueue = JSON.parse(read(`Queue: ${title}`));
      // Saved indices go stale when tracks are added; re-resolve every saved track from its link.
      if (Array.isArray(savedQueue)) s.setQueue(savedQueue.map((t) => getObjFromUrl(t?.link, allTheOpts, t?.artist)).filter(validTrackObj));
    } catch {}

    // Older saved filters can have every artist turned off.
    if (!useStore.getState().tracksInQueue.length) s.setCheckedForAllArtists(true);
    const params = new URLSearchParams(window.location.search);
    const time = getSecondsFromTimeStamp(params.get('time'));
    const fromUrl = (() => {
      if (params.get('search')) {
        setInitialQuery(params.get('search'));
        return false;
      }
      let trk = getObjFromUrl(params.get('url'), allTheOpts);
      if (!validTrackObj(trk)) trk = getObjFromUrl(getLinkFromOldUrlDate(params.get('artist'), params.get('trackIndex'), allTheOpts), allTheOpts);
      if (!validTrackObj(trk)) return false;
      s.setTimeToGoTo(time);
      s.setHistory([trk]);
      if (time) toast.success(`Starting from ${secondsToHMS(time)}`);
      window.history.replaceState(null, '', window.location.pathname);
      return true;
    })();

    if (!fromUrl) {
      try {
        const saved = JSON.parse(read(`LastPlayed: ${title}`));
        const last = getObjFromUrl(saved?.link, allTheOpts, saved?.artist);
        if (!validTrackObj(last) || !isSelected(useStore.getState().allOptsTracks, last)) throw new Error('stale');
        s.setHistory([last]);
        s.setTimeToGoTo(getSecondsFromTimeStamp(read(`LastTime: ${title}`)));
      } catch {
        s.nextTrack();
      }
    }
    setReady(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return;
    write(`Queue: ${title}`, JSON.stringify(queue));
  }, [queue, ready, title]);

  useEffect(() => {
    if (!ready) return;
    const checked = {};
    for (const artist in allOpts) checked[artist] = allOpts[artist].filter((a) => a.checked).map((a) => a.type);
    write(`Checked: ${title}`, JSON.stringify(checked));
  }, [allOpts, ready, title]);

  // Persist + lock-screen / steering-wheel controls for the current track.
  useEffect(() => {
    if (!validTrackObj(track)) return;
    write(`LastPlayed: ${title}`, JSON.stringify(track));
    useClock.getState().set({ currentTime: 0, duration: 0, buffered: 0 });
    if (!('mediaSession' in navigator)) return;
    const a = () => audioRef.current;
    const { prevTrack, nextTrack } = useStore.getState();
    const skip = () => useStore.getState().skipTime;
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => a()?.play());
    ms.setActionHandler('pause', () => a()?.pause());
    ms.setActionHandler('seekforward', () => a() && (a().currentTime += skip()));
    ms.setActionHandler('seekbackward', () => a() && (a().currentTime -= skip()));
    ms.setActionHandler('previoustrack', prevTrack);
    ms.setActionHandler('nexttrack', nextTrack);
    ms.setActionHandler('seekto', (e) => a() && (a().currentTime = e.seekTime));
    ms.metadata = new MediaMetadata({
      title: trackTitle(track.link),
      artist: track.artist,
      album: albumName(track.type, title),
      artwork: [{ src: '/logos/ios/1024.png', sizes: '1024x1024', type: 'image/png' }],
    });
  }, [track, title]);

  if (!ready) return <div className="h-dvh bg-ink-950" />;

  return (
    <div className="h-dvh flex bg-ink-900 text-white overflow-hidden">
      <Toaster
        position="bottom-center"
        toastOptions={{ duration: 1800, style: { background: '#133a63', color: '#fff', fontSize: '16px', borderRadius: '14px' } }}
      />
      <AudioEngine key={track?.link} link={track?.link} audioRef={audioRef} title={title} />
      <CollectionRail title={title} />

      <div className="flex-1 min-w-0 flex flex-col">
        <CollectionHeader title={title} />
        <div className="flex-1 min-h-0 flex">
          <main className="flex-1 min-w-0">
            <Library title={title} audioRef={audioRef} initialQuery={initialQuery} />
          </main>
          <PlayerColumn audioRef={audioRef} title={title} />
        </div>
      </div>
    </div>
  );
}

// md+: fixed right column. Phones: mini bar that expands into a full-screen sheet.
function PlayerColumn({ audioRef, title }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <aside className="hidden md:flex flex-col w-[400px] lg:w-[440px] 2xl:w-[500px] shrink-0 border-l border-white/10 bg-ink-800">
        <NowPlaying audioRef={audioRef} title={title} />
        <SidePanel audioRef={audioRef} />
      </aside>

      <div className="md:hidden">
        {expanded ? (
          <div className="fixed inset-0 z-40 flex flex-col bg-ink-800" role="dialog" aria-label="Player">
            <button onClick={() => setExpanded(false)} className="flex items-center justify-center h-12 text-white/60 shrink-0" aria-label="Close player">
              <MdExpandMore size={32} />
            </button>
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
              <NowPlaying audioRef={audioRef} title={title} />
              <SidePanel audioRef={audioRef} />
            </div>
          </div>
        ) : (
          <MiniPlayer audioRef={audioRef} onExpand={() => setExpanded(true)} />
        )}
      </div>
    </>
  );
}

function MiniPlayer({ audioRef, onExpand }) {
  const track = useStore((s) => s.history[s.hstIdx]);
  const paused = useStore((s) => s.paused);
  const nextTrack = useStore((s) => s.nextTrack);
  const pct = useClock((s) => (s.duration ? (s.currentTime / s.duration) * 100 : 0));
  if (!track) return null;
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-ink-700 border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
      <div className="h-1 bg-white/10">
        <div className="h-full bg-saffron" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center gap-2 pl-4 pr-2 h-[72px]">
        <button className="flex-1 min-w-0 flex items-center gap-3 text-left" onClick={onExpand}>
          <ArtistArt name={track.artist} className="w-12 h-12 rounded-md text-sm shrink-0" />
          <span className="min-w-0">
            <span className="block truncate text-white font-medium">{trackTitle(track.link)}</span>
            <span className="block truncate text-sm text-white/55">{track.artist}</span>
          </span>
        </button>
        <button
          className="grid place-items-center w-14 h-14 rounded-full bg-saffron text-ink-950"
          aria-label={paused ? 'Play' : 'Pause'}
          onClick={() => {
            const a = audioRef.current;
            if (a) a.paused ? a.play() : a.pause();
          }}
        >
          {paused ? <MdPlayArrow size={34} /> : <MdPause size={34} />}
        </button>
        <button className="grid place-items-center w-12 h-12 rounded-full text-white" aria-label="Next track" onClick={nextTrack}>
          <MdSkipNext size={30} />
        </button>
      </div>
    </div>
  );
}
