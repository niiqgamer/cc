const paths = {
  sword:'<path d="m5 17 12-12 4-2-2 4L7 19m-3-4 5 5m-6 1 3-3"/>',
  swords:'<path d="m14 17 6-6 1-8-8 1-5 5m3 10 3 3m-5-5 8-8m-7 11-3 3m9-7 5 5M3 3l6 1-5 5-1-6Zm4 8 4 4m5 2 3-3"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-3-12a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
  cards:'<rect x="8" y="3" width="12" height="17" rx="2"/><path d="M5 7 3 18a2 2 0 0 0 2 2l10 2m-1-15 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
  gem:'<path d="m2 9 4-5h12l4 5-10 12L2 9Zm0 0h20M8 9l4 12 4-12m-8 0 2-5m6 5-2-5"/>',
  hammer:'<path d="m13 11-9 9 2 2 9-9M7 7l5-5 4 4-1 2 2 2 2-1 3 3-5 5-3-3 1-2-2-2-2 1z"/>',
  bag:'<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3m-11 6h16m-10-2v4h4v-4z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.6 2.4-2 .9-2.2-1.2-2.1 2.1 1.2 2.2-.9 2L1 12l.6 2.8 2.4.6.9 2-1.2 2.2 2.1 2.1 2.2-1.2 2 .9.6 2.4h3l.6-2.4 2-.9 2.2 1.2 2.1-2.1-1.2-2.2.9-2 2.4-.6v-3l-2.4-.6-.9-2 1.2-2.2-2.1-2.1-2.2 1.2-2-.9L13 3z" transform="translate(1 -1) scale(.92)"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8z"/>',
  coin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 9v6"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2ZM5 2v6M2 5h6m12 11v6m-3-3h6"/>',
  fire:'<path d="M12 22c5 0 8-3 8-7 0-3-2-5-4-7 0 3-1 4-2 4 1-4-2-7-5-10 1 5-5 7-5 13 0 4 3 7 8 7Z"/><path d="M12 22c2 0 3-2 3-4 0-2-1-3-3-5 0 2-3 3-3 5s1 4 3 4Z"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 10l4-.7L7 5m10 14-1-4 4-1M4 14l4 .7L7 19M17 5l-1 4 4 1"/>',
  leaf:'<path d="M20 4c-9-2-16 2-16 9a6 6 0 0 0 6 6c7 0 11-7 10-15ZM3 21 15 9"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 2v6m-3-3h6"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  plus:'<path d="M12 5v14m-7-7h14"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  crown:'<path d="m2 6 5 5 5-7 5 7 5-5-2 13H4L2 6Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'
};
export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}
