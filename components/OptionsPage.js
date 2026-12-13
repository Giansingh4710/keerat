'use client';

import { useEffect, useState } from 'react';
import { MdChevronRight, MdPlayArrow } from 'react-icons/md';
import { SECTIONS } from '@/utils/collections';
import { CollectionRail, CollectionHeader } from '@/components/Player/CollectionNav';
import { trackTitle } from '@/components/Player/lib';

// Home (all sections) or one section's collections.
export default function OptionsPage({ section }) {
  const sections = section ? SECTIONS.filter((s) => s.name === section) : SECTIONS;
  const [recent, setRecent] = useState([]);

  useEffect(() => {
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
  }, []);

  return (
    <div className="min-h-dvh xl:h-dvh flex bg-ink-900 text-white">
      <CollectionRail title={section} />
      <div className="flex-1 min-w-0 flex flex-col xl:overflow-y-auto">
        <CollectionHeader title={section || 'Home'} />
        <main className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-10">
          {!section && (
            <div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh</h1>
              <p className="mt-3 text-lg text-white/60 max-w-2xl">
                Keertan, katha and paath — tap a collection and it starts playing.
              </p>
            </div>
          )}

          {!section && recent.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3">Continue listening</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recent.map((c) => (
                  <a key={c.href} href={c.href} className="flex items-center gap-4 p-4 rounded-2xl bg-saffron/10 border border-saffron/30 hover:bg-saffron/20 min-h-[88px]">
                    <span className="grid place-items-center w-14 h-14 rounded-full bg-saffron text-ink-950 shrink-0">
                      <MdPlayArrow size={32} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-saffron font-semibold">{c.title}</span>
                      <span className="block text-white truncate">{trackTitle(c.track.link)}</span>
                      <span className="block text-sm text-white/50 truncate">{c.track.artist}</span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {sections.map((s) => (
            <section key={s.name}>
              <h2 className="text-xs font-bold uppercase tracking-widest text-saffron mb-3">{s.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {s.items.map((c) => (
                  <a key={c.href} href={c.href} className="group flex items-center gap-3 p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 min-h-[96px]">
                    <span className="flex-1 min-w-0">
                      <span className="block text-lg font-semibold text-white leading-snug">{c.title}</span>
                      <span className="block text-sm text-white/50 mt-0.5">{c.blurb}</span>
                    </span>
                    <MdChevronRight size={28} className="text-white/30 group-hover:text-saffron shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
