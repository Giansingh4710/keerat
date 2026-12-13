'use client';

import { useEffect, useState } from 'react';
import { MdChevronRight, MdPlayArrow } from 'react-icons/md';
import { SECTIONS } from '@/utils/collections';
import { CollectionRail, CollectionHeader } from '@/components/Player/CollectionNav';
import { trackTitle } from '@/components/Player/lib';
import ArtistArt from '@/components/Player/ArtistArt';
import SyncCard from '@/components/SyncCard';
import { syncReady } from '@/utils/sync.js';

// Home (all sections) or one section's collections.
export default function OptionsPage({ section }) {
  const sections = section ? SECTIONS.filter((s) => s.name === section) : SECTIONS;
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    syncReady().then(loadRecent);
  }, []);

  function loadRecent() {
    const found = [];
    for (const s of SECTIONS) {
      for (const c of s.items) {
        try {
          const t = JSON.parse(localStorage.getItem(`LastPlayed: ${c.title}`));
          if (t?.link) found.push({ ...c, track: t });
        } catch {}
      }
    }
    setRecent(found.slice(0, 4));
  }

  return (
    <div className="min-h-dvh xl:h-dvh flex bg-ink-900 text-white">
      <CollectionRail title={section} />
      <div className="flex-1 min-w-0 flex flex-col xl:overflow-y-auto">
        <CollectionHeader title={section || 'Home'} />
        <main className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-10">
          {!section && recent.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-4">Continue listening</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recent.map((c) => (
                  <a key={c.href} href={c.href} className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10">
                    <span className="relative shrink-0">
                      <ArtistArt name={c.track.artist} className="w-16 h-16 rounded-lg text-lg" />
                      <MdPlayArrow size={32} className="absolute inset-0 m-auto text-white opacity-0 group-hover:opacity-100 drop-shadow" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-white font-medium truncate">{trackTitle(c.track.link)}</span>
                      <span className="block text-sm text-white/50 truncate">
                        {c.track.artist} · {c.title}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {sections.map((s) => (
            <section key={s.name}>
              <h2 className="text-2xl font-bold mb-4">{s.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {s.items.map((c) => (
                  <a key={c.href} href={c.href} className="group flex items-center gap-3 p-5 rounded-xl bg-white/5 hover:bg-white/10 min-h-[88px]">
                    <span className="flex-1 min-w-0">
                      <span className="block text-lg font-semibold text-white leading-snug">{c.title}</span>
                      {c.blurb && <span className="block text-sm text-white/50 mt-0.5">{c.blurb}</span>}
                    </span>
                    <MdChevronRight size={28} className="text-white/30 group-hover:text-saffron shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          ))}

          {!section && <SyncCard />}
        </main>
      </div>
    </div>
  );
}
