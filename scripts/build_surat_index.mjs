// Builds public/surat_index.json: { [trackLink]: { id, m: [[start, end, shabadId|null, title]] } }
// for every Keerat track that Surat (api.gurbani-asr.com) has auto-indexed.
// Run: node scripts/build_surat_index.mjs   (Node 18+, ~5 min: pages the whole Surat catalog)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const API = 'https://api.gurbani-asr.com/api/v1/';
const OUT = 'public/surat_index.json';

// Same spelling rules both sides: Keerat links are raw ("a b.mp3"), Surat's are encoded.
export function normalizeUrl(url) {
  let u = url;
  try { u = decodeURIComponent(decodeURIComponent(url)); } catch { /* keep raw */ }
  return u.replace(/^http:/, 'https:').replace('s3.amazonaws.com/', 's3.us-east-1.amazonaws.com/').toLowerCase();
}

async function getJson(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error(`Failed: ${url}`);
}

function keeratLinks() {
  const files = execSync('ls app/*/TRACKS.js app/*/*/TRACKS.js').toString().trim().split('\n');
  const links = new Set();
  for (const f of files) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/"(https?:\/\/[^"]+)"/g)) links.add(m[1]);
  }
  return [...links];
}

async function suratCatalog() {
  const byUrl = new Map();
  let url = `${API}recordings/?page=1&page_size=200`;
  while (url) {
    const page = await getJson(url);
    for (const r of page.results) {
      for (const u of [r.source?.ref, r.source?.catalog?.url, r.playback?.url]) {
        if (u?.startsWith('http') && !byUrl.has(normalizeUrl(u))) byUrl.set(normalizeUrl(u), r.recording_id);
      }
    }
    url = page.next;
  }
  return byUrl;
}

function compactMarkers(rec) {
  return rec.markers
    .filter((m) => m.type === 'shabad' || m.type === 'bani')
    .filter((m) => m.type === 'shabad' || !rec.markers.some((s) => s.type === 'shabad' && s.start >= m.start && s.end <= m.end)) // drop bani wrappers that contain shabads
    .map((m) => [
      Math.round(m.start),
      Math.round(m.end),
      m.banidb_shabad_id ?? null,
      m.anchor_line_gurmukhi ?? m.first_line_gurmukhi ?? m.bani_name ?? 'Bani', // anchor = the line actually sung
    ])
    .sort((a, b) => a[0] - b[0]);
}

async function main() {
  const links = keeratLinks();
  console.log(`Keerat links: ${links.length}. Paging Surat catalog…`);
  const catalog = await suratCatalog();
  const matches = links.map((l) => [l, catalog.get(normalizeUrl(l))]).filter(([, id]) => id);
  console.log(`Matched ${matches.length}. Fetching markers…`);

  const out = {};
  let i = 0;
  const worker = async () => {
    while (i < matches.length) {
      const [link, id] = matches[i++];
      const rec = await getJson(`${API}recording/${id}/`);
      const m = rec ? compactMarkers(rec) : [];
      if (m.length) out[link] = { id, m };
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(`Wrote ${Object.keys(out).length} tracks → ${OUT}`);
}

if (process.argv[1]?.endsWith('build_surat_index.mjs')) main();
