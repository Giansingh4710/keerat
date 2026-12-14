'use client';

import { useEffect, useRef, useState } from 'react';
import { MdArrowDownward, MdArrowUpward, MdClose, MdOpenInNew } from 'react-icons/md';
import { isSelected, useStore } from '@/utils/store.js';
import { chetShabadLink, currentMarkerIdx, formatClock, trackTitle, useClock, useSurat } from './lib';

export default function SidePanel({ audioRef }) {
  const queueLen = useStore((s) => s.queue.length);
  const link = useStore((s) => s.history[s.hstIdx]?.link);
  const shabadCount = useSurat((s) => s.index?.[link]?.m.length ?? 0);
  const [tab, setTab] = useState('queue');

  // Show shabads when a newly played track has them, unless the user has a queue going.
  useEffect(() => {
    if (shabadCount && queueLen === 0) setTab('shabads');
  }, [link, shabadCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const tabs = [
    ['queue', 'Up Next', queueLen],
    ['shabads', 'Shabads', shabadCount],
    ['history', 'History'],
  ];
  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div role="tablist" className="flex gap-1 px-4 md:px-5 border-b border-white/10">
        {tabs.map(([id, label, n]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-14 px-3 text-base font-semibold border-b-2 -mb-px flex items-center gap-2 ${
              tab === id ? 'border-saffron text-white' : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            {label}
            {!!n && <span className="text-xs rounded-full bg-white/10 px-2 py-0.5 tabular-nums">{n}</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {tab === 'queue' && <Queue />}
        {tab === 'shabads' && <Shabads link={link} audioRef={audioRef} />}
        {tab === 'history' && <History />}
      </div>
    </div>
  );
}

function Row({ children, onClick, active }) {
  return (
    <li
      className={`flex items-center gap-2 min-h-[64px] px-4 md:px-5 border-b border-white/5 ${active ? 'bg-saffron/10' : ''}`}
    >
      <button onClick={onClick} className="flex-1 min-w-0 text-left py-2">
        {children}
      </button>
    </li>
  );
}

function Queue() {
  const { allOptsTracks, queue, removeFromQueue, moveInQueue, clearQueue, shuffle, tracksInQueue } = useStore();
  const iconBtn = 'grid place-items-center w-11 h-11 rounded-full text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-20';
  return (
    <div>
      {queue.length === 0 ? (
        <p className="px-5 py-6 text-white/55 leading-relaxed">
          Your queue is empty. Tap <span className="text-white">＋</span> on any track to line it up here.
        </p>
      ) : (
        <>
          <div className="flex justify-between items-center px-5 pt-3 text-sm text-white/50">
            <span>{queue.length} queued</span>
            <button className="h-10 px-3 rounded-lg hover:bg-white/10 text-white/70" onClick={clearQueue}>
              Clear
            </button>
          </div>
          <ol>
            {queue.map((t, i) => (
              <li key={`${t.link}-${i}`} className="flex items-center gap-1 min-h-[64px] pl-5 pr-2 border-b border-white/5">
                <span className="w-6 text-white/40 tabular-nums text-sm">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-white">{trackTitle(t.link)}</p>
                  <p className="truncate text-sm text-white/50">{t.artist}{!isSelected(allOptsTracks, t) && ' · Skipped by filter'}</p>
                </div>
                <button className={iconBtn} disabled={i === 0} onClick={() => moveInQueue(i, -1)} aria-label="Move up">
                  <MdArrowUpward size={20} />
                </button>
                <button className={iconBtn} disabled={i === queue.length - 1} onClick={() => moveInQueue(i, 1)} aria-label="Move down">
                  <MdArrowDownward size={20} />
                </button>
                <button className={iconBtn} onClick={() => removeFromQueue(i)} aria-label="Remove">
                  <MdClose size={20} />
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="px-5 py-4 text-sm text-white/40">
        Then auto-play continues {shuffle ? 'shuffling' : 'in order'} through {tracksInQueue.length.toLocaleString()} tracks
        from your selected artists.
      </p>
    </div>
  );
}

function Shabads({ link, audioRef }) {
  const entry = useSurat((s) => s.index?.[link]);
  const t = useClock((s) => Math.floor(s.currentTime));
  const activeRef = useRef(null);
  const idx = entry ? currentMarkerIdx(entry.m, t) : -1;

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [idx]);

  if (!entry) {
    return (
      <p className="px-5 py-6 text-white/55 leading-relaxed">
        No shabad timestamps for this track yet. Surat is automatically indexing more keertan every week.
      </p>
    );
  }
  return (
    <ol>
      {entry.m.map(([start, , shabadId, line], i) => (
        <li
          key={start}
          ref={i === idx ? activeRef : null}
          className={`flex items-center gap-2 pl-5 pr-2 border-b border-white/5 ${i === idx ? 'bg-saffron/10' : ''}`}
        >
          <button
            className="flex-1 min-w-0 flex items-center gap-3 text-left py-3 min-h-[64px]"
            onClick={() => {
              if (!audioRef.current) return;
              audioRef.current.currentTime = start;
              audioRef.current.play();
            }}
          >
            <span className={`w-16 shrink-0 tabular-nums text-sm ${i === idx ? 'text-saffron font-semibold' : 'text-white/50'}`}>
              {formatClock(start)}
            </span>
            <span className={`font-gurmukhi text-lg leading-snug ${i === idx ? 'text-white' : 'text-white/80'}`}>{line}</span>
          </button>
          {shabadId && (
            <a
              href={chetShabadLink(shabadId)}
              className="shrink-0 grid place-items-center h-11 px-3 rounded-lg text-xs text-white/50 hover:bg-white/10 hover:text-white"
              title="Read this shabad in Chet"
            >
              <MdOpenInNew size={18} />
              Chet
            </a>
          )}
        </li>
      ))}
      <li className="px-5 py-4 text-sm text-white/40">
        Shabad timestamps from{' '}
        <a href="https://surat.dev" target="_blank" rel="noreferrer" className="underline hover:text-white/70">
          Surat
        </a>{' '}
        (CC BY-NC-SA).
      </li>
    </ol>
  );
}

function History() {
  const { history, hstIdx, setHstIdx } = useStore();
  const items = history.map((t, i) => [t, i]).reverse();
  return (
    <ol>
      {items.map(([t, i]) => (
        <Row key={i} active={i === hstIdx} onClick={() => setHstIdx(i)}>
          <p className="truncate text-white">{trackTitle(t.link)}</p>
          <p className="truncate text-sm text-white/50">{t.artist}</p>
        </Row>
      ))}
    </ol>
  );
}
