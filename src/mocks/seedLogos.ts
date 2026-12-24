/*
  A made-up demo logo for Riverside General Hospital: a white cross over a river,
  as an SVG "data URL" (an image stored as text, like an uploaded logo would be).
  The other demo facilities have no logo, so the app shows their initials instead.
*/
const RIVERSIDE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#0a4a8a"/><stop offset="1" stop-color="#38b6f0"/></linearGradient></defs>
<rect width="64" height="64" rx="14" fill="url(#g)"/>
<path d="M26 12h12v12h12v12H38v6H26v-6H14V24h12z" fill="#fff"/>
<path d="M8 50c6-5 10-5 16 0s10 5 16 0 10-5 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
</svg>`;

export const RIVERSIDE_LOGO = `data:image/svg+xml,${encodeURIComponent(RIVERSIDE_SVG)}`;
