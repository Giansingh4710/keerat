'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useStore } from '@/utils/store.js';
import { useClock } from './lib';

// The single <audio> element. Remounts per link so the previous buffer is dropped.
export default function AudioEngine({ link, audioRef, title }) {
  const nextTrack = useStore((s) => s.nextTrack);
  const setPaused = useStore((s) => s.setPaused);
  const lastSave = useRef(0);

  // Keep autoplay fixed for this source, even after metadata updates the store.
  const [autoPlay] = useState(() => useStore.getState().pauseOnLoad !== link);
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, [link, audioRef]);

  if (!link) return null;

  const onTime = (e) => {
    const a = e.currentTarget;
    let buffered = 0;
    for (let i = 0; i < a.buffered.length; i++) {
      if (a.buffered.start(i) <= a.currentTime) buffered = a.buffered.end(i);
    }
    useClock.getState().set({ currentTime: a.currentTime, duration: a.duration || 0, buffered });
    if (Date.now() - lastSave.current > 5000) {
      lastSave.current = Date.now();
      try {
        localStorage.setItem(`LastTime: ${title}`, Math.floor(a.currentTime));
      } catch {}
    }
  };

  return (
    <audio
      ref={audioRef}
      src={link}
      autoPlay={autoPlay}
      preload="auto"
      onPlay={() => setPaused(false)}
      onPause={() => setPaused(true)}
      onTimeUpdate={onTime}
      onProgress={onTime}
      onDurationChange={onTime}
      onEnded={(event) => {
        nextTrack();
        const state = useStore.getState();
        if (state.tracksInQueue.length && state.getCurrentTrack().link === link) {
          event.currentTarget.play();
        }
      }}
      onError={() => toast.error("Couldn't load this track. Skip with ⏭")}
      onLoadedMetadata={(e) => {
        const a = e.currentTarget;
        const { timeToGoTo, setTimeToGoTo, playBackSpeed } = useStore.getState();
        if (timeToGoTo) a.currentTime = timeToGoTo;
        a.playbackRate = playBackSpeed;
        setTimeToGoTo(0);
        setPaused(a.paused); // browsers may block autoplay on first load
      }}
    />
  );
}
