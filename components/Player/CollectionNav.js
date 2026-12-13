'use client';

import { useState } from 'react';
import { MdClose, MdHome, MdMenu } from 'react-icons/md';
import { SECTIONS } from '@/utils/collections';

function NavList({ title, onNavigate }) {
  return (
    <nav aria-label="Collections" className="flex flex-col gap-6">
      <a href="/" onClick={onNavigate} className="flex items-center gap-3 h-12 px-3 rounded-xl text-white/80 hover:bg-white/5">
        <MdHome size={22} /> Home
      </a>
      {SECTIONS.map((section) => (
        <div key={section.name}>
          <p className="px-3 pb-2 text-xs font-bold uppercase tracking-widest text-saffron">{section.name}</p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((c) => {
              const active = c.title === title;
              return (
                <li key={c.href}>
                  <a
                    href={c.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center min-h-[48px] px-3 rounded-xl leading-tight ${
                      active ? 'bg-white text-ink-950 font-semibold' : 'text-white/75 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {c.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Logo() {
  return (
    <a href="/" className="flex items-center gap-3">
      <img src="/logos/ios/180.png" alt="" className="w-10 h-10 rounded-xl" />
      <span className="text-xl font-bold tracking-tight text-white">Keerat</span>
    </a>
  );
}

// Permanent rail on wide screens (Tesla / desktop).
export function CollectionRail({ title }) {
  return (
    <aside className="hidden xl:flex flex-col w-64 shrink-0 border-r border-white/10 bg-ink-950 overflow-y-auto p-4 gap-6">
      <Logo />
      <NavList title={title} />
    </aside>
  );
}

// Compact header + drawer below xl.
export function CollectionHeader({ title }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="xl:hidden flex items-center gap-3 h-16 px-4 border-b border-white/10 bg-ink-950 shrink-0">
      <button onClick={() => setOpen(true)} aria-label="Collections" className="grid place-items-center w-12 h-12 -ml-2 rounded-full hover:bg-white/10">
        <MdMenu size={26} />
      </button>
      <Logo />
      <span className="text-white/30">/</span>
      <span className="truncate text-white/80 font-medium">{title}</span>
      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
          <div className="w-80 max-w-[85vw] h-full overflow-y-auto bg-ink-950 p-4 flex flex-col gap-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid place-items-center w-12 h-12 rounded-full hover:bg-white/10">
                <MdClose size={24} />
              </button>
            </div>
            <NavList title={title} onNavigate={() => setOpen(false)} />
          </div>
          <button className="flex-1 bg-black/60" aria-label="Close menu" onClick={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}
