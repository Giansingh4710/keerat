import { create } from "zustand";
import { getAllLinkObjs } from "./helper_funcs.js";

export function isSelected(options, track) {
  return !!options[track?.artist]?.[track?.typeIdx]?.checked;
}

function adjacentTrack({ tracksInQueue: pool, history, hstIdx }, step) {
  const current = history[hstIdx];
  const index = pool.findIndex((t) => t.artist === current?.artist && t.link === current.link && Number(t.typeIdx) === Number(current.typeIdx));
  if (index < 0) return step > 0 ? pool[0] : pool.at(-1);
  return pool[(index + step + pool.length) % pool.length];
}

function advance(state) {
  const { allOptsTracks, queue, history, hstIdx, tracksInQueue: pool, shuffle } = state;
  const eligible = (t) => isSelected(allOptsTracks, t);
  // Keep excluded queue entries in place until their artist is selected again.
  const queued = queue.findIndex(eligible);
  if (queued >= 0) {
    return {
      queue: queue.filter((_, i) => i !== queued),
      history: [...history, queue[queued]],
      hstIdx: history.length,
    };
  }
  for (let i = hstIdx + 1; i < history.length; i++) {
    if (eligible(history[i])) return { hstIdx: i };
  }
  if (!pool.length) return {};
  const next = shuffle ? pool[Math.floor(Math.random() * pool.length)] : adjacentTrack(state, 1);
  return { history: [...history, next], hstIdx: history.length };
}

export const useStore = create((set) => ({
  title: "",
  setTitle: (value) => set({ title: value }),

  hstIdx: -1,
  history: [],
  setHistory: (lst) => set({ history: lst, hstIdx: lst.length - 1 }),
  clearHistory: () =>
    set((state) => {
      const currentTrack = state.history[state.hstIdx];
      return {
        history: [currentTrack],
        hstIdx: 0,
      };
    }),
  setHstIdx: (value) => set({ hstIdx: value }),
  appendHistory: (trackObj) =>
    set((state) => {
      const currTrack = state.history[state.hstIdx];
      if (currTrack && currTrack.link === trackObj.link) return {};
      // trackObj = {artist, typeIdx, linkIdx, type, link}

      return {
        history: [...state.history, trackObj],
        hstIdx: state.history.length,
      };
    }),
  getCurrentTrack: () => {
    const state = useStore.getState();
    if (state.hstIdx === -1) return {};
    return state.history[state.hstIdx];
  },

  tracksInQueue: [],
  allOptsTracks: {},
  setTracks: (allOpts) =>
    set(() => {
      const tracksLst = getAllLinkObjs(allOpts);
      return { allOptsTracks: allOpts, tracksInQueue: tracksLst };
    }),

  setCheckedForAllArtists: (checked) =>
    set((state) => {
      const allOpts = { ...state.allOptsTracks };
      for (const artist in allOpts) {
        for (const typeInd in allOpts[artist]) {
          allOpts[artist][typeInd].checked = checked;
        }
      }
      const tracksLst = getAllLinkObjs(allOpts);
      return { allOptsTracks: allOpts, tracksInQueue: tracksLst };
    }),
  setCheckedArtist: (artist, checked) =>
    set((state) => {
      const allOpts = { ...state.allOptsTracks }; // to change address and make new obj so it can rerender
      for (const typeInd in allOpts[artist]) {
        allOpts[artist][typeInd].checked = checked;
      }
      const tracksLst = getAllLinkObjs(allOpts);
      return { allOptsTracks: allOpts, tracksInQueue: tracksLst };
    }),
  setCheckedType: (artist, typeIdx, checked) =>
    set((state) => {
      const allOpts = { ...state.allOptsTracks };
      allOpts[artist][typeIdx].checked = checked;
      const tracksLst = getAllLinkObjs(allOpts);
      return { allOptsTracks: allOpts, tracksInQueue: tracksLst };
    }),

  selectArtists: (artists) =>
    set((state) => {
      const allOptsTracks = { ...state.allOptsTracks };
      for (const [artist, albums] of Object.entries(allOptsTracks)) {
        const checked = artists.has(artist);
        // Keep individual album choices for artists that remain selected.
        if (checked !== albums.some((a) => a.checked)) {
          allOptsTracks[artist] = albums.map((album) => ({ ...album, checked }));
        }
      }
      const selection = { allOptsTracks, tracksInQueue: getAllLinkObjs(allOptsTracks) };
      if (!selection.tracksInQueue.length) return {};
      if (isSelected(allOptsTracks, state.history[state.hstIdx])) return selection;
      const next = advance({ ...state, ...selection });
      const replacement = (next.history ?? state.history)[next.hstIdx];
      return { ...selection, ...next, timeToGoTo: 0, pauseOnLoad: state.paused ? replacement.link : null };
    }),

  prevTrack: () =>
    set((state) => {
      for (let i = state.hstIdx - 1; i >= 0; i--) {
        if (isSelected(state.allOptsTracks, state.history[i])) return { hstIdx: i };
      }
      const previous = adjacentTrack(state, -1);
      if (!previous) return {};
      return { hstIdx: 0, history: [previous, ...state.history] };
    }),

  // Explicit "Up Next" list; always wins over auto-play order/shuffle.
  queue: [],
  setQueue: (lst) => set({ queue: lst }),
  addToQueue: (trackObjs) => set((state) => ({ queue: [...state.queue, ...[].concat(trackObjs)] })),
  playNext: (trackObj) => set((state) => ({ queue: [trackObj, ...state.queue] })),
  removeFromQueue: (idx) => set((state) => ({ queue: state.queue.filter((_, i) => i !== idx) })),
  moveInQueue: (idx, delta) =>
    set((state) => {
      const to = idx + delta;
      if (to < 0 || to >= state.queue.length) return {};
      const queue = [...state.queue];
      [queue[idx], queue[to]] = [queue[to], queue[idx]];
      return { queue };
    }),
  clearQueue: () => set({ queue: [] }),

  nextTrack: () => set(advance),

  pauseOnLoad: null,
  shuffle: false,
  setShuffle: (value) => set({ shuffle: value }),

  skipTime: 10,
  setSkipTime: (value) => set({ skipTime: value }),

  timeToGoTo: 0,
  setTimeToGoTo: (value) => set({ timeToGoTo: value }),

  playBackSpeed: 1,
  setPlayBackSpeed: (value) => set({ playBackSpeed: value }),

  paused: true,
  setPaused: (value) => set({ paused: value, pauseOnLoad: null }),

  indexTracks: {},
  setIndexTracks: (value) => set({ indexTracks: value }),
  appendIndexObj: (trackObj) =>
    set((state) => {
      if (state.indexTracks[trackObj.link] === undefined)
        state.indexTracks[trackObj.link] = [];
      state.indexTracks[trackObj.link].push(trackObj);
      const newObj = { ...state.indexTracks };
      return { indexTracks: newObj };
    }),
}));

export const useSearchStore = create((set) => ({
  searchInput: "",
  setSearchInput: (value) => set({ searchInput: value }),
}));

export const useSavedTracksStore = create((set) => ({
  localStorageKey: "",
  setLocalStorageKey: (value) => set({ localStorageKey: value }),

  savedTracks: [],
  setSavedTracks: (value) => set({ savedTracks: value }),
  appendSavedTrack: (trackObj) =>
    set((state) => {
      const newLst = [...state.savedTracks, trackObj];
      if (typeof localStorage !== "undefined")
        localStorage.setItem(state.localStorageKey, JSON.stringify(newLst));
      return { savedTracks: newLst };
    }),
  deleteFromSavedTracks: (index) =>
    set((state) => {
      const newLst = state.savedTracks.filter((_, idx) => idx !== index);
      localStorage.setItem(state.localStorageKey, JSON.stringify(newLst));
      return {
        savedTracks: newLst,
      };
    }),

  modalOpened: false,
  setModalOpened: (value) => set({ modalOpened: value }),

  showTracks: false,
  setShowing: (value) => set({ showTracks: value }),

  note: "",
  setNote: (value) => set({ note: value }),
}));

export const useModalStore = create((set) => ({
  viewHistory: false,
  setViewHistory: (value) => set({ viewHistory: value }),

  viewAllTracks: false,
  setViewAllTracks: (value) => set({ viewAllTracks: value }),

  showArtists: false,
  setShowArtists: (value) => set({ showArtists: value }),

  artistToShowTypesFor: "", // "", [artist]
  setArtistToShowTypesFor: (value) => set({ artistToShowTypesFor: value }),

  typeToShowLinksFor: { artist: "", type: "" },
  setTypeToShowLinksFor: (value) => set({ typeToShowLinksFor: value }),
}));
