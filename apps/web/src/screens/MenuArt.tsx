export function Ornament() {
  return (
    <svg className="market-ornament" width="116" height="24" viewBox="0 0 116 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M0 12h19l8-6 8 6-8 6-8-6m16 0 9-8 9 8-9 8-9-8m18 0 9-11 9 11-9 11-9-11m18 0 9-8 9 8-9 8-9-8m18 0 8-6 8 6-8 6-8-6m16 0h11M58 12l4-5 4 5-4 5Z" />
    </svg>
  );
}

export function GiftArt() {
  return (
    <svg className="market-gift-art" width="118" height="113" viewBox="0 0 118 113" aria-hidden="true">
      <defs>
        <linearGradient id="menu-gift-gold" x2="70%" y2="100%"><stop stopColor="#ffe7a3" /><stop offset="1" stopColor="#b77927" /></linearGradient>
        <pattern id="menu-gift-tile" width="15" height="15" patternUnits="userSpaceOnUse"><path d="m7.5 1 2 4.5 4.5 2-4.5 2-2 4.5-2-4.5L1 7.5l4.5-2Z" fill="none" stroke="#64c8ba" strokeOpacity=".5" /></pattern>
      </defs>
      <path d="m15 45 45-17 44 16-4 47-39 17-42-18Z" fill="#144550" stroke="#a87d41" />
      <path d="m15 45 45-17 44 16-4 47-39 17-42-18Z" fill="url(#menu-gift-tile)" />
      <path d="m61 60 43-16-4 47-39 17Z" fill="#031c29" opacity=".42" />
      <path d="m11 36 49-17 48 17v15L61 68 11 51Z" fill="#23676d" stroke="#d9a441" />
      <path d="m11 36 49-17 48 17v15L61 68 11 51Z" fill="url(#menu-gift-tile)" />
      <path d="m49 22 9-3 50 17-10 4Zm5 30 12 4v50l-5 2-7-3ZM13 38l9 3 44-16-11-4Z" fill="url(#menu-gift-gold)" />
      <path d="M58 29C16 27 28-3 48 10q11 7 10 19Zm0 0Q60 5 78 6c23 0 18 27-20 23Z" fill="none" stroke="url(#menu-gift-gold)" strokeWidth="7" />
    </svg>
  );
}

export function MapArt() {
  return (
    <svg className="market-map-art" viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="menu-map-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0h20v20" fill="none" stroke="#acd2a6" strokeOpacity=".15" /></pattern>
      </defs>
      <rect width="320" height="130" fill="#284743" />
      <rect width="320" height="130" fill="url(#menu-map-grid)" />
      <g transform="translate(160 12) rotate(-19) skewX(19)">
        <path d="M-150 18h302v70h-302Z" fill="#829174" />
        <path d="M-150 45h302v13h-302ZM-15-14H1v114h-16Z" fill="#d8c599" />
        <path d="M-142 20h73v20h-73Zm87 0h34v20h-34Zm66 0h66v20H11Zm78 0h56v20H89ZM-140 66h58v17h-58Zm66 0h53v17h-53Zm84 0h38v17H10Zm48 0h87v17H58Z" fill="#a96a48" stroke="#e7bf75" strokeWidth="2" />
        <path d="M-134 28h60m24 0h23m44 0h54m24 0h44m-270 45h41m24 0h39m44 0h25m21 0h71" stroke="#e6b578" fill="none" />
      </g>
    </svg>
  );
}

export function Trophy() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4h10v7a5 5 0 0 1-10 0V4Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 4v5m-4 0h8" />
    </svg>
  );
}
