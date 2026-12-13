'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  MdArrowBack,
  MdClose,
  MdGraphicEq,
  MdPlayArrow,
  MdPlaylistAdd,
  MdQueuePlayNext,
  MdSearch,
  MdSwapVert,
} from 'react-icons/md';
import { useStore } from '@/utils/store.js';
import { SECTIONS } from '@/utils/collections';
import { albumName, artistHue, formatClock, initials, makeTrack, trackTitle, useSurat } from './lib';

const MAX_RESULTS = 200;

export function usePlayer() {
  const appendHistory = useStore((s) => s.appendHistory);
  const setTimeToGoTo = useStore((s) => s.setTimeToGoTo);
  return (track, audioRef, at = 0) => {
    const current = useStore.getState().history[useStore.getState().hstIdx];
    if (current?.link === track.link && audioRef.current) {
      audioRef.current.currentTime = at;
      audioRef.current.play();
      return;
    }
    setTimeToGoTo(at);
    appendHistory(track);
  };
}

export default function Library({ title, audioRef, initialQuery = '' }) {
  const allOpts = useStore((s) => s.allOptsTracks);
  const artists = useMemo(() => Object.keys(allOpts), [allOpts]);
  const single = artists.length === 1;
  const [artist, setArtist] = useState(single ? artists[0] : null);
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState('tracks');
  const surat = useSurat((s) => s.index);
  const hasShabadSearch = useMemo(
    () => !!surat && artists.some((a) => allOpts[a].some((t) => t.links.some((l) => surat[l]))),
    [surat, allOpts, artists],
  );

  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="px-4 md:px-6 pt-4 pb-3 flex flex-col gap-3 bg-ink-900/95 backdrop-blur sticky top-0 z-10">
        <div className="flex gap-2">
          <label className="flex-1 flex items-center gap-3 h-14 px-4 rounded-2xl bg-white/10 focus-within:bg-white/15 focus-within:ring-2 ring-saffron">
            <MdSearch size={26} className="text-white/60 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={mode === 'tracks' ? `Search ${title}` : 'First letters (e.g. msss) or words (e.g. har har)'}
              className="flex-1 min-w-0 bg-transparent text-lg text-white placeholder:text-white/40 outline-none"
              enterKeyHint="search"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search" className="grid place-items-center w-10 h-10 -mr-2 rounded-full hover:bg-white/10">
                <MdClose size={22} />
              </button>
            )}
          </label>
        </div>
        {hasShabadSearch && (
          <div className="flex gap-2" role="radiogroup" aria-label="Search by">
            {[
              ['tracks', 'Tracks'],
              ['shabads', 'Shabads (Surat)'],
            ].map(([id, label]) => (
              <button
                key={id}
                role="radio"
                aria-checked={mode === id}
                onClick={() => setMode(id)}
                className={`h-11 px-4 rounded-full text-sm font-semibold ${
                  mode === id ? 'bg-white text-ink-950' : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-32 md:pb-6">
        {query.trim() ? (
          mode === 'tracks' ? (
            <TrackSearch query={query} audioRef={audioRef} title={title} />
          ) : (
            <ShabadSearch query={query} audioRef={audioRef} />
          )
        ) : artist ? (
          <ArtistView artist={artist} onBack={single ? null : () => setArtist(null)} audioRef={audioRef} title={title} />
        ) : (
          <ArtistGrid artists={artists} onOpen={setArtist} heading={isKeertan(title) ? 'Artists' : 'Series'} />
        )}
      </div>
    </div>
  );
}

function Switch({ on, onChange, label, showText = true }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!on);
      }}
      className={`shrink-0 flex items-center gap-2 h-11 rounded-full text-xs font-semibold text-white/80 ${showText ? 'pl-3 pr-1.5 bg-black/20' : 'px-1'}`}
    >
      {showText && 'Auto-play'}
      <span className={`relative w-11 h-7 rounded-full transition ${on ? 'bg-saffron' : 'bg-white/20'}`}>
        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${on ? 'left-5' : 'left-1'}`} />
      </span>
    </button>
  );
}

const isKeertan = (title) => SECTIONS.find((s) => s.items.some((c) => c.title === title))?.name === 'Keertan';

function ArtistGrid({ artists, onOpen, heading }) {
  const allOpts = useStore((s) => s.allOptsTracks);
  const setCheckedArtist = useStore((s) => s.setCheckedArtist);
  const setCheckedForAll = useStore((s) => s.setCheckedForAllArtists);
  const current = useStore((s) => s.history[s.hstIdx]?.artist);
  const allOn = artists.every((a) => allOpts[a].every((t) => t.checked));

  return (
    <div className="px-4 md:px-6">
      <div className="flex items-center justify-between py-2">
        <div>
          <h2 className="text-2xl font-bold text-white">{heading}</h2>
          <p className="text-sm text-white/50">Tap to browse. Switch on = included in auto-play &amp; shuffle.</p>
        </div>
        <button className="h-11 px-4 rounded-full bg-white/5 hover:bg-white/10 text-sm text-white/80" onClick={() => setCheckedForAll(!allOn)}>
          {allOn ? 'Turn all auto-play off' : 'Auto-play everyone'}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3">
        {artists.map((a) => {
          const albums = allOpts[a];
          const count = albums.reduce((n, t) => n + t.links.length, 0);
          const on = albums.some((t) => t.checked);
          const hue = artistHue(a);
          return (
            <div
              key={a}
              role="button"
              tabIndex={0}
              onClick={() => onOpen(a)}
              onKeyDown={(e) => e.key === 'Enter' && onOpen(a)}
              className={`group flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition border ${
                current === a ? 'border-saffron/70 bg-saffron/10' : 'border-white/5 bg-white/5 hover:bg-white/10'
              } ${on ? '' : 'opacity-60'}`}
            >
              <div
                className="shrink-0 grid place-items-center w-16 h-16 rounded-2xl text-xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${(hue + 40) % 360} 60% 22%))` }}
              >
                {initials(a) || '☬'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-semibold text-white leading-snug">{a}</p>
                <p className="text-sm text-white/50">
                  {count.toLocaleString()} tracks · {albums.length} {albums.length === 1 ? 'album' : 'albums'}
                  {current === a && <span className="text-saffron"> · playing</span>}
                </p>
              </div>
              <Switch on={on} onChange={(v) => setCheckedArtist(a, v)} label={`Auto-play ${a}`} showText={false} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ArtistView({ artist, onBack, audioRef, title }) {
  const allOpts = useStore((s) => s.allOptsTracks);
  const setCheckedType = useStore((s) => s.setCheckedType);
  const addToQueue = useStore((s) => s.addToQueue);
  const current = useStore((s) => s.history[s.hstIdx]);
  const albums = allOpts[artist];
  const [typeIdx, setTypeIdx] = useState(() =>
    current?.artist === artist ? Math.max(0, albums.findIndex((t) => t.type === current.type)) : 0,
  );
  const [reversed, setReversed] = useState(false);
  const play = usePlayer();
  const album = albums[typeIdx] ?? albums[0];
  const idxs = useMemo(() => {
    const l = album.links.map((_, i) => i);
    return reversed ? l.reverse() : l;
  }, [album, reversed]);

  return (
    <div>
      <div className="px-4 md:px-6 pt-1 pb-3 flex flex-wrap items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="grid place-items-center w-12 h-12 rounded-full bg-white/5 hover:bg-white/10" aria-label="Back">
            <MdArrowBack size={24} />
          </button>
        )}
        <h2 className="flex-1 min-w-[12rem] text-2xl font-bold text-white">{artist}</h2>
        <button
          className="flex items-center gap-2 h-12 px-5 rounded-full bg-saffron text-ink-950 font-semibold hover:bg-saffron-light"
          onClick={() => play(makeTrack(allOpts, artist, typeIdx, idxs[0]), audioRef)}
        >
          <MdPlayArrow size={24} /> Play
        </button>
        <button
          className="flex items-center gap-2 h-12 px-4 rounded-full bg-white/10 hover:bg-white/15 font-semibold text-white"
          onClick={() => {
            addToQueue(idxs.map((i) => makeTrack(allOpts, artist, typeIdx, i)));
            toast.success(`Queued ${idxs.length} tracks`);
          }}
        >
          <MdPlaylistAdd size={22} /> Queue all
        </button>
      </div>

      {albums.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 md:px-6 pb-3">
          {albums.map((t, i) => (
            <button
              key={i}
              onClick={() => setTypeIdx(i)}
              className={`shrink-0 h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap ${
                i === typeIdx ? 'bg-white text-ink-950' : 'bg-white/5 text-white/75 hover:bg-white/10'
              } ${t.checked ? '' : 'line-through decoration-white/40'}`}
            >
              {albumName(t.type, title)} <span className="opacity-50 font-normal">{t.links.length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between px-4 md:px-6 pb-2 text-sm text-white/50">
        <span>{album.links.length.toLocaleString()} tracks</span>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1 h-11 px-3 rounded-full hover:bg-white/10" onClick={() => setReversed(!reversed)}>
            <MdSwapVert size={20} /> {reversed ? 'Last first' : 'First first'}
          </button>
          <Switch on={!!album.checked} onChange={(v) => setCheckedType(artist, typeIdx, v)} label={`Auto-play ${album.type}`} />
        </div>
      </div>

      <ul>
        {idxs.map((i) => (
          <TrackRow key={album.links[i]} track={makeTrack(allOpts, artist, typeIdx, i)} number={i + 1} audioRef={audioRef} />
        ))}
      </ul>
    </div>
  );
}

function TrackRow({ track, number, subtitle, audioRef, at }) {
  const active = useStore((s) => s.history[s.hstIdx]?.link === track.link);
  const addToQueue = useStore((s) => s.addToQueue);
  const playNext = useStore((s) => s.playNext);
  const shabads = useSurat((s) => s.index?.[track.link]?.m.length);
  const play = usePlayer();
  const iconBtn = 'grid place-items-center w-12 h-12 rounded-full text-white/60 hover:bg-white/10 hover:text-white active:bg-white/20';

  return (
    <li className={`row-cv flex items-center gap-1 pr-2 md:pr-4 border-b border-white/5 ${active ? 'bg-saffron/10' : 'hover:bg-white/[.03]'}`}>
      <button className="flex-1 min-w-0 flex items-center gap-3 md:gap-4 text-left pl-4 md:pl-6 py-2 min-h-[68px]" onClick={() => play(track, audioRef, at)}>
        <span className={`w-10 shrink-0 text-right tabular-nums text-sm ${active ? 'text-saffron' : 'text-white/35'}`}>
          {active ? <MdGraphicEq className="inline" size={20} /> : number}
        </span>
        <span className="min-w-0">
          <span className={`block leading-snug line-clamp-2 break-words ${active ? 'text-saffron font-semibold' : 'text-white'}`}>
            {trackTitle(track.link)}
          </span>
          {(subtitle || shabads) && (
            <span className="block text-sm text-white/45 truncate">
              {subtitle}
              {subtitle && shabads ? ' · ' : ''}
              {shabads ? `${shabads} shabads indexed` : ''}
            </span>
          )}
        </span>
      </button>
      <button
        className={iconBtn}
        aria-label="Play next"
        title="Play next"
        onClick={() => {
          playNext(track);
          toast.success('Playing next');
        }}
      >
        <MdQueuePlayNext size={22} />
      </button>
      <button
        className={iconBtn}
        aria-label="Add to queue"
        title="Add to queue"
        onClick={() => {
          addToQueue(track);
          toast.success('Added to queue');
        }}
      >
        <MdPlaylistAdd size={24} />
      </button>
    </li>
  );
}

function useTrackIndex() {
  const allOpts = useStore((s) => s.allOptsTracks);
  return useMemo(() => {
    const list = [];
    for (const artist in allOpts) {
      allOpts[artist].forEach((album, typeIdx) => {
        album.links.forEach((link, linkIdx) => {
          const track = { artist, typeIdx, linkIdx, type: album.type, link };
          list.push({ track, hay: `${trackTitle(link)} ${artist} ${album.type}`.toLowerCase() });
        });
      });
    }
    return list;
  }, [allOpts]);
}

function TrackSearch({ query, audioRef, title }) {
  const index = useTrackIndex();
  const q = useDeferredValue(query);
  const matches = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter(({ hay }) => words.every((w) => hay.includes(w)));
  }, [index, q]);

  if (!matches.length) return <p className="px-6 py-8 text-white/55 text-lg">No tracks match “{query}”.</p>;
  return (
    <div>
      <p className="px-4 md:px-6 pb-2 text-sm text-white/50">
        {matches.length > MAX_RESULTS ? `Top ${MAX_RESULTS} of ${matches.length.toLocaleString()}` : matches.length} results
      </p>
      <ul>
        {matches.slice(0, MAX_RESULTS).map(({ track }, i) => (
          <TrackRow
            key={track.link}
            track={track}
            number={i + 1}
            subtitle={`${track.artist} · ${albumName(track.type, title)}`}
            audioRef={audioRef}
          />
        ))}
      </ul>
    </div>
  );
}

// BaniDB finds the shabad; Surat's index says where it is sung inside our tracks.
function ShabadSearch({ query, audioRef }) {
  const surat = useSurat((s) => s.index);
  const allOpts = useStore((s) => s.allOptsTracks);
  const [state, setState] = useState({ status: 'idle', verses: [] });

  const byShabad = useMemo(() => {
    const trackByLink = new Map();
    for (const artist in allOpts)
      allOpts[artist].forEach((a, ti) => a.links.forEach((l, li) => trackByLink.set(l, makeTrack(allOpts, artist, ti, li))));
    const map = new Map();
    for (const link in surat || {}) {
      const track = trackByLink.get(link);
      if (!track) continue;
      for (const [start, , shabadId] of surat[link].m) {
        if (!shabadId) continue;
        if (!map.has(shabadId)) map.set(shabadId, []);
        map.get(shabadId).push({ track, start });
      }
    }
    return map;
  }, [surat, allOpts]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return setState({ status: 'idle', verses: [] });
    const ctrl = new AbortController();
    const type = /\s/.test(q) ? 4 : 1; // 4 = romanized words, 1 = first letters anywhere
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, status: 'loading' }));
      fetch(`https://api.banidb.com/v2/search/${encodeURIComponent(q)}?searchtype=${type}&results=40`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => setState({ status: 'done', verses: d.verses || [] }))
        .catch((e) => e.name !== 'AbortError' && setState({ status: 'error', verses: [] }));
    }, 350);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  const seen = new Set();
  const hits = state.verses.filter((v) => byShabad.has(v.shabadId) && !seen.has(v.shabadId) && seen.add(v.shabadId));

  if (state.status === 'loading' && !hits.length) return <p className="px-6 py-8 text-white/55">Searching Gurbani…</p>;
  if (state.status === 'error') return <p className="px-6 py-8 text-white/55">Could not reach BaniDB. Check the connection.</p>;
  if (state.status === 'done' && !hits.length)
    return (
      <p className="px-6 py-8 text-white/55 text-lg leading-relaxed">
        {state.verses.length
          ? `Found ${state.verses.length} matching lines, but none are in this collection's indexed tracks yet.`
          : 'No shabads found. Try first letters, e.g. “msss” for ਮਾਈ ਸਤਿ ਸਤਿ ਸਤਿ.'}
      </p>
    );

  return (
    <div className="px-4 md:px-6 flex flex-col gap-4">
      {hits.map((v) => {
        const recs = byShabad.get(v.shabadId);
        return (
          <section key={v.shabadId} className="rounded-2xl bg-white/5 border border-white/5 overflow-hidden">
            <header className="px-4 py-3 border-b border-white/5">
              <p className="font-gurmukhi text-xl text-white leading-relaxed">{v.verse?.unicode}</p>
              <p className="text-sm text-white/50 line-clamp-1">{v.translation?.en?.bdb}</p>
            </header>
            <ul>
              {recs.slice(0, 30).map(({ track, start }) => (
                <TrackRowAt key={`${track.link}-${start}`} track={track} start={start} audioRef={audioRef} />
              ))}
            </ul>
            {recs.length > 30 && <p className="px-4 py-2 text-sm text-white/40">+{recs.length - 30} more recordings</p>}
          </section>
        );
      })}
    </div>
  );
}

function TrackRowAt({ track, start, audioRef }) {
  const play = usePlayer();
  return (
    <li className="border-b border-white/5 last:border-0">
      <button className="w-full flex items-center gap-3 text-left px-4 py-2 min-h-[64px] hover:bg-white/5" onClick={() => play(track, audioRef, start)}>
        <span className="grid place-items-center w-10 h-10 rounded-full bg-saffron text-ink-950 shrink-0">
          <MdPlayArrow size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-white truncate">{trackTitle(track.link)}</span>
          <span className="block text-sm text-white/50 truncate">{track.artist}</span>
        </span>
        <span className="tabular-nums text-saffron text-sm shrink-0">{formatClock(start)}</span>
      </button>
    </li>
  );
}
