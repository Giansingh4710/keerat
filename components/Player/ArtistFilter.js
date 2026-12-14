'use client';

import { useState } from 'react';
import Popover from '@mui/material/Popover';
import { MdExpandMore } from 'react-icons/md';
import { useStore } from '@/utils/store.js';

export default function ArtistFilter({ className }) {
  const options = useStore((s) => s.allOptsTracks);
  const selectArtists = useStore((s) => s.selectArtists);
  const [anchor, setAnchor] = useState(null);
  const [draft, setDraft] = useState(new Set());
  const artists = Object.keys(options);
  const selected = artists.filter((name) => options[name].some((album) => album.checked));
  const filtered = selected.length !== artists.length;
  const close = () => setAnchor(null);

  return (
    <>
      <button
        className={`${className} ${filtered ? '!bg-saffron/20 !text-saffron' : ''}`}
        aria-expanded={!!anchor}
        aria-haspopup="dialog"
        onClick={(event) => {
          setDraft(new Set(selected));
          setAnchor(event.currentTarget);
        }}
      >
        {filtered ? `Artists (${selected.length})` : 'All artists'} <MdExpandMore size={18} />
      </button>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        PaperProps={{ sx: { borderRadius: 3, background: '#0a2c50' } }}
      >
        <div role="dialog" aria-label="Choose artists" className="flex flex-col max-h-[65dvh] w-80 max-w-full text-white">
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
            <strong>Artists ({draft.size})</strong>
            <button className="h-11 text-saffron text-sm font-semibold"
              onClick={() => setDraft(new Set(draft.size === artists.length ? [] : artists))}>
              {draft.size === artists.length ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className="overflow-y-auto overscroll-contain">
            {artists.map((name) => (
              <label key={name} className="flex items-center gap-3 px-4 py-2 min-h-12 cursor-pointer hover:bg-white/10">
                <input
                  type="checkbox"
                  className="w-5 h-5 shrink-0 accent-saffron"
                  checked={draft.has(name)}
                  onChange={(event) => {
                    const next = new Set(draft);
                    if (event.target.checked) next.add(name);
                    else next.delete(name);
                    setDraft(next);
                  }}
                />
                {name}
              </label>
            ))}
          </div>
          <div className="flex items-center justify-end gap-3 p-3 border-t border-white/10">
            <button className="h-11 px-3" onClick={close}>Cancel</button>
            <button
              className="h-11 px-6 rounded-xl bg-saffron text-ink-950 font-semibold disabled:opacity-40"
              disabled={!draft.size}
              onClick={() => {
                selectArtists(draft);
                close();
              }}
            >
              Apply
            </button>
          </div>
        </div>
      </Popover>
    </>
  );
}
