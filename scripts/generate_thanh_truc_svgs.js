const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.resolve(__dirname, '..', 'themes', 'assets');

function writeSvg(fileName, content) {
  const outPath = path.join(ASSETS_DIR, fileName);
  fs.writeFileSync(outPath, content.trim() + '\n', 'utf8');
  console.log(`[svg-gen] Generated ${fileName} (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB)`);
}

function lightningPaths(mainPath, branches = [], glowId = 'kimLoiGlow', mainW = 2.0) {
  const main = `
    <path d="${mainPath}" stroke="#f59e0b" stroke-width="${(mainW * 2.4).toFixed(2)}" stroke-opacity="0.34" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${mainPath}" stroke="#facc15" stroke-width="${mainW}" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${mainPath}" stroke="#fffbeb" stroke-width="${(mainW * 0.42).toFixed(2)}" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  `;
  const branchMarkup = branches.map((b) => `
    <path d="${b}" stroke="#f59e0b" stroke-width="2.6" stroke-opacity="0.24" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${b}" stroke="#facc15" stroke-width="1.3" stroke-opacity="0.94" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${b}" stroke="#fffbeb" stroke-width="0.5" stroke-opacity="0.96" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  `).join('');
  return `<g filter="url(#${glowId})">${main}${branchMarkup}</g>`;
}

function bambooLeaf(d, vein, grad = 'leafJadeA', opacity = 1) {
  return `
    <g opacity="${opacity}">
      <path d="${d}" fill="url(#${grad})" stroke="#022c22" stroke-width="0.55" stroke-linejoin="round" />
      ${vein ? `<path d="${vein}" stroke="#d1fae5" stroke-width="0.55" stroke-opacity="0.76" fill="none" stroke-linecap="round" />` : ''}
    </g>
  `;
}

function sparks(points) {
  return points.map(([cx, cy, r, rot = 0]) => `
    <g transform="translate(${cx}, ${cy}) rotate(${rot})">
      <circle cx="0" cy="0" r="${(r * 2.5).toFixed(1)}" fill="#f59e0b" opacity="0.30" />
      <ellipse cx="0" cy="0" rx="${(r * 1.45).toFixed(1)}" ry="${(r * 0.68).toFixed(1)}" fill="#fef08a" />
      <circle cx="0" cy="0" r="${(r * 0.58).toFixed(1)}" fill="#ffffff" />
    </g>
  `).join('');
}

function starSparkle(cx, cy, size = 10) {
  const s = size;
  const i = s * 0.24;
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="${(s * 0.9).toFixed(1)}" fill="#f59e0b" opacity="0.22" />
      <path d="M 0,${-s} Q ${i * 0.4},${-i * 0.4} ${s},0 Q ${i * 0.4},${i * 0.4} 0,${s} Q ${-i * 0.4},${i * 0.4} ${-s},0 Q ${-i * 0.4},${-i * 0.4} 0,${-s} Z" fill="#fef08a" />
      <circle cx="0" cy="0" r="${(s * 0.22).toFixed(1)}" fill="#ffffff" />
    </g>
  `;
}

function sharedDefs(prefix = 'tt') {
  return `
    <linearGradient id="${prefix}LeafA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a7f3d0" />
      <stop offset="45%" stop-color="#34d399" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <linearGradient id="${prefix}LeafB" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6ee7b7" />
      <stop offset="55%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#064e3b" />
    </linearGradient>
    <linearGradient id="${prefix}LeafBright" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="50%" stop-color="#6ee7b7" />
      <stop offset="100%" stop-color="#ecfdf5" />
    </linearGradient>
    <linearGradient id="${prefix}BladeUpper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="40%" stop-color="#ccfbf1" />
      <stop offset="100%" stop-color="#2dd4bf" />
    </linearGradient>
    <linearGradient id="${prefix}BladeLower" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#99f6e4" />
      <stop offset="52%" stop-color="#14b8a6" />
      <stop offset="100%" stop-color="#065f46" />
    </linearGradient>
    <linearGradient id="${prefix}HiltGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="45%" stop-color="#eab308" />
      <stop offset="100%" stop-color="#78350f" />
    </linearGradient>
    <filter id="kimLoiGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="2.0" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="swordAura" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3.0" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  `;
}

function bambooJointH(x, yCenter, halfH) {
  return `
    <g>
      <path d="M ${x - 2.4},${yCenter - halfH - 1.1} Q ${x},${yCenter} ${x - 2.4},${yCenter + halfH + 1.1}" stroke="#022c22" stroke-width="2.1" fill="none" stroke-linecap="round" />
      <path d="M ${x + 0.4},${yCenter - halfH - 0.5} Q ${x + 2.3},${yCenter} ${x + 0.4},${yCenter + halfH + 0.5}" stroke="#a7f3d0" stroke-width="1.3" stroke-opacity="0.86" fill="none" stroke-linecap="round" />
      <path d="M ${x + 2.6},${yCenter - halfH} Q ${x + 4.1},${yCenter} ${x + 2.6},${yCenter + halfH}" stroke="#064e3b" stroke-width="1.05" stroke-opacity="0.72" fill="none" stroke-linecap="round" />
    </g>
  `;
}

function bambooJointV(xCenter, y, halfW) {
  return `
    <g>
      <path d="M ${xCenter - halfW - 1.1},${y - 2.4} Q ${xCenter},${y} ${xCenter + halfW + 1.1},${y - 2.4}" stroke="#022c22" stroke-width="2.1" fill="none" stroke-linecap="round" />
      <path d="M ${xCenter - halfW - 0.5},${y + 0.4} Q ${xCenter},${y + 2.3} ${xCenter + halfW + 0.5},${y + 0.4}" stroke="#a7f3d0" stroke-width="1.3" stroke-opacity="0.86" fill="none" stroke-linecap="round" />
      <path d="M ${xCenter - halfW},${y + 2.6} Q ${xCenter},${y + 4.1} ${xCenter + halfW},${y + 2.6}" stroke="#064e3b" stroke-width="1.05" stroke-opacity="0.72" fill="none" stroke-linecap="round" />
    </g>
  `;
}

function flyingSwordGroup(cx, cy, angleDeg, scale = 1, prefix = 'tt') {
  return `
    <g transform="translate(${cx}, ${cy}) rotate(${angleDeg}) scale(${scale})" filter="url(#swordAura)">
      <!-- Luminous Cyan-Jade Sword Aura -->
      <polygon points="-86,0 -66,-8.5 16,-5.5 16,5.5 -66,8.5" fill="#14b8a6" opacity="0.28" />
      <polygon points="-84,0 -66,-6.6 15,-4.4 15,4.4 -66,6.6" fill="#5eead4" opacity="0.34" />
      <!-- Upper Bevel -->
      <polygon points="-82,0 -65,-4.1 16,-2.6 16,0" fill="url(#${prefix}BladeUpper)" />
      <!-- Lower Bevel -->
      <polygon points="-82,0 16,0 16,2.6 -65,4.1" fill="url(#${prefix}BladeLower)" />
      <!-- Blade Edge Contour & Bright Center Ridge -->
      <polygon points="-82,0 -65,-4.1 16,-2.6 16,2.6 -65,4.1" fill="none" stroke="#042f2e" stroke-width="0.9" />
      <line x1="-80" y1="0" x2="16" y2="0" stroke="#ffffff" stroke-width="1.35" opacity="0.99" />
      <!-- Subtle Gold Lightning Vein on Blade -->
      <path d="M -56,-0.5 L -42,1.0 L -26,-0.9 L -10,0.7 L 7,-0.4" stroke="#fef08a" stroke-width="0.8" opacity="0.82" fill="none" />

      <!-- Ornate Jade & Gold Guard (Hộ Thủ) -->
      <path d="M 14,-8.2 Q 19,-8.6 21,-3.2 L 25,-2.9 L 25,2.9 L 21,3.2 Q 19,8.6 14,8.2 L 17,0 Z" fill="url(#${prefix}HiltGold)" stroke="#451a03" stroke-width="0.8" />
      <path d="M 14,-8.2 Q 11,-4 16,-2.4 M 14,8.2 Q 11,4 16,2.4" stroke="#99f6e4" stroke-width="0.85" fill="none" />
      <circle cx="19.5" cy="0" r="2.2" fill="#5eead4" stroke="#fef08a" stroke-width="0.75" />

      <!-- Wrapped Jade & Gold Hilt -->
      <rect x="24.5" y="-2.1" width="19" height="4.2" rx="1.4" fill="#064e3b" stroke="url(#${prefix}HiltGold)" stroke-width="0.85" />
      <line x1="28.5" y1="-1.9" x2="28.5" y2="1.9" stroke="#facc15" stroke-width="0.85" />
      <line x1="32.5" y1="-1.9" x2="32.5" y2="1.9" stroke="#facc15" stroke-width="0.85" />
      <line x1="36.5" y1="-1.9" x2="36.5" y2="1.9" stroke="#facc15" stroke-width="0.85" />
      <line x1="40.5" y1="-1.9" x2="40.5" y2="1.9" stroke="#facc15" stroke-width="0.85" />

      <!-- Lotus Pommel -->
      <circle cx="46" cy="0" r="3.1" fill="url(#${prefix}HiltGold)" stroke="#451a03" stroke-width="0.75" />
      <circle cx="46" cy="0" r="1.2" fill="#99f6e4" />
    </g>
  `;
}

// =============================================================================
// 1. 9-SLICE BAMBOO FRAME (thanh_truc_frame.svg) - 480x480, slice: 110
//    Bamboo centerlines at 44 & 436 (thickness = 20 -> 34..54 & 426..446)
//    Includes crisp jagged golden Kim Loi arcs + subtle outer-left bamboo leaves
// =============================================================================
const frameSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480" fill="none">
  <defs>
    ${sharedDefs('fr')}
    <linearGradient id="caneTop" x1="0" y1="34" x2="0" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#022c22" />
      <stop offset="16%" stop-color="#059669" />
      <stop offset="34%" stop-color="#a7f3d0" />
      <stop offset="52%" stop-color="#34d399" />
      <stop offset="80%" stop-color="#047857" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <linearGradient id="caneBtm" x1="0" y1="426" x2="0" y2="446" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#022c22" />
      <stop offset="16%" stop-color="#059669" />
      <stop offset="34%" stop-color="#a7f3d0" />
      <stop offset="52%" stop-color="#34d399" />
      <stop offset="80%" stop-color="#047857" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <linearGradient id="caneLeft" x1="34" y1="0" x2="54" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#022c22" />
      <stop offset="16%" stop-color="#059669" />
      <stop offset="34%" stop-color="#a7f3d0" />
      <stop offset="52%" stop-color="#34d399" />
      <stop offset="80%" stop-color="#047857" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <linearGradient id="caneRight" x1="426" y1="0" x2="446" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#022c22" />
      <stop offset="16%" stop-color="#059669" />
      <stop offset="34%" stop-color="#a7f3d0" />
      <stop offset="52%" stop-color="#34d399" />
      <stop offset="80%" stop-color="#047857" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
    <filter id="rimAura" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="2.0" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>

  <!-- Vertical Bamboo Stalks (behind crossed horizontal caps) -->
  <rect x="34" y="16" width="20" height="448" rx="8" fill="url(#caneLeft)" stroke="#022c22" stroke-width="0.9" />
  <rect x="426" y="16" width="20" height="448" rx="8" fill="url(#caneRight)" stroke="#022c22" stroke-width="0.9" />
  <line x1="41" y1="22" x2="41" y2="458" stroke="#ecfdf5" stroke-opacity="0.42" stroke-width="1.35" />
  <line x1="433" y1="22" x2="433" y2="458" stroke="#ecfdf5" stroke-opacity="0.42" stroke-width="1.35" />

  <!-- Horizontal Bamboo Stalks (overlapping cleanly at 4 corners) -->
  <rect x="16" y="34" width="448" height="20" rx="8" fill="url(#caneTop)" stroke="#022c22" stroke-width="0.9" />
  <rect x="16" y="426" width="448" height="20" rx="8" fill="url(#caneBtm)" stroke="#022c22" stroke-width="0.9" />
  <line x1="22" y1="41" x2="458" y2="41" stroke="#ecfdf5" stroke-opacity="0.45" stroke-width="1.35" />
  <line x1="22" y1="433" x2="458" y2="433" stroke="#ecfdf5" stroke-opacity="0.45" stroke-width="1.35" />

  <!-- Crossed Bamboo End Caps (Hollow dark-jade cut ends) -->
  <ellipse cx="20" cy="44" rx="2.3" ry="6.8" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="460" cy="44" rx="2.3" ry="6.8" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="20" cy="436" rx="2.3" ry="6.8" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="460" cy="436" rx="2.3" ry="6.8" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="44" cy="20" rx="6.8" ry="2.3" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="436" cy="20" rx="6.8" ry="2.3" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="44" cy="460" rx="6.8" ry="2.3" fill="#022c22" stroke="#10b981" stroke-width="0.8" />
  <ellipse cx="436" cy="460" rx="6.8" ry="2.3" fill="#022c22" stroke="#10b981" stroke-width="0.8" />

  <!-- Sculpted Bamboo Node Joints (4 corners + midpoints) -->
  ${bambooJointH(64, 44, 10)}
  ${bambooJointH(416, 44, 10)}
  ${bambooJointH(64, 436, 10)}
  ${bambooJointH(416, 436, 10)}
  ${bambooJointV(44, 64, 10)}
  ${bambooJointV(436, 64, 10)}
  ${bambooJointV(44, 416, 10)}
  ${bambooJointV(436, 416, 10)}

  <!-- Mid-internode joints -->
  ${bambooJointH(240, 44, 10)}
  ${bambooJointH(240, 436, 10)}
  ${bambooJointV(44, 240, 10)}
  ${bambooJointV(436, 240, 10)}

  <!-- Small outward-facing bamboo leaves on mid-left stalk (matches reference image left edge, zero text overlap) -->
  ${bambooLeaf('M 35,232 Q 18,214 6,204 Q 20,226 35,232 Z', 'M 32,229 Q 20,218 10,208', 'frLeafBright', 0.92)}
  ${bambooLeaf('M 35,242 Q 16,246 8,262 Q 22,256 35,242 Z', 'M 32,244 Q 21,250 11,258', 'frLeafA', 0.88)}

  <!-- Crisp Jagged Kim Loi Lightning Hugging All 4 Bamboo Stalks (meets at 110 & 370) -->
  <g opacity="0.94" filter="url(#rimAura)">
    <!-- Top rail lightning -->
    <path d="M 110,44 L 146,35 L 176,51 L 208,34 L 240,44 L 274,52 L 306,34 L 338,49 L 370,44" stroke="#f59e0b" stroke-width="3.6" stroke-opacity="0.28" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 110,44 L 146,35 L 176,51 L 208,34 L 240,44 L 274,52 L 306,34 L 338,49 L 370,44" stroke="#facc15" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 110,44 L 146,35 L 176,51 L 208,34 L 240,44 L 274,52 L 306,34 L 338,49 L 370,44" stroke="#fffbeb" stroke-width="0.65" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 176,51 L 166,60 M 306,34 L 316,24" stroke="#facc15" stroke-width="1.1" fill="none" stroke-linecap="round" />
    <!-- Bottom rail lightning -->
    <path d="M 110,436 L 148,445 L 182,429 L 216,446 L 240,436 L 272,428 L 304,445 L 338,430 L 370,436" stroke="#f59e0b" stroke-width="3.6" stroke-opacity="0.28" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 110,436 L 148,445 L 182,429 L 216,446 L 240,436 L 272,428 L 304,445 L 338,430 L 370,436" stroke="#facc15" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 110,436 L 148,445 L 182,429 L 216,446 L 240,436 L 272,428 L 304,445 L 338,430 L 370,436" stroke="#fffbeb" stroke-width="0.65" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 182,429 L 192,420 M 304,445 L 294,455" stroke="#facc15" stroke-width="1.1" fill="none" stroke-linecap="round" />
    <!-- Left rail lightning -->
    <path d="M 44,110 L 35,148 L 51,182 L 34,214 L 44,240 L 52,272 L 35,306 L 50,338 L 44,370" stroke="#f59e0b" stroke-width="3.6" stroke-opacity="0.28" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 44,110 L 35,148 L 51,182 L 34,214 L 44,240 L 52,272 L 35,306 L 50,338 L 44,370" stroke="#facc15" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 44,110 L 35,148 L 51,182 L 34,214 L 44,240 L 52,272 L 35,306 L 50,338 L 44,370" stroke="#fffbeb" stroke-width="0.65" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <!-- Right rail lightning -->
    <path d="M 436,110 L 445,148 L 429,182 L 446,216 L 436,240 L 428,274 L 445,308 L 430,338 L 436,370" stroke="#f59e0b" stroke-width="3.6" stroke-opacity="0.28" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 436,110 L 445,148 L 429,182 L 446,216 L 436,240 L 428,274 L 445,308 L 430,338 L 436,370" stroke="#facc15" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 436,110 L 445,148 L 429,182 L 446,216 L 436,240 L 428,274 L 445,308 L 430,338 L 436,370" stroke="#fffbeb" stroke-width="0.65" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  </g>
</svg>`;
writeSvg('thanh_truc_frame.svg', frameSvg);

// =============================================================================
// 2. AI RESPONSE 4 CORNER DECALS (Safe-Zone Hugging! Zero Text Overlap!)
//    Anchored to ::before (inset: -18px). Bamboo centerline is at ~22px from edge.
// =============================================================================
const aiTopLeftSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="110" viewBox="0 0 140 110" fill="none">
  <defs>${sharedDefs('tl')}</defs>
  <!-- Outer-corner tiny bamboo leaves only (text stays 100% clear) -->
  ${bambooLeaf('M 24,20 Q 12,8 2,12 Q 12,24 24,20 Z', 'M 21,18 Q 12,13 5,13', 'tlLeafBright', 0.92)}
  ${bambooLeaf('M 22,26 Q 8,32 4,46 Q 18,38 22,26 Z', 'M 19,28 Q 12,35 7,42', 'tlLeafA', 0.88)}
  <!-- Golden Kim Loi Lightning arcing tightly around top-left corner -->
  ${lightningPaths('M 98,22 L 78,15 L 58,28 L 40,16 L 22,24 L 14,42 L 26,60 L 18,84 L 24,102', [
    'M 58,28 L 50,36',
    'M 22,24 L 10,16',
    'M 14,42 L 6,46',
  ], 'kimLoiGlow', 1.8)}
  ${sparks([[76, 17, 1.3, 15], [26, 22, 1.6, -20], [18, 66, 1.2, 30]])}
</svg>`;
writeSvg('thanh_truc_ai_tl.svg', aiTopLeftSvg);

const aiTopRightSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150" viewBox="0 0 240 150" fill="none">
  <defs>${sharedDefs('tr')}</defs>
  <!-- Signature Sweeping Bamboo Branch Along TOP Rail & OUTER Right Edge (matches reference!) -->
  <path d="M 216,23 Q 160,18 96,24 M 216,23 Q 222,68 216,118" stroke="#047857" stroke-width="1.5" fill="none" />
  <!-- Canopy sweeping left along the top bamboo rail (above & on rail, NOT hanging deep into text) -->
  ${bambooLeaf('M 142,22 Q 112,6 76,10 Q 108,26 142,22 Z', 'M 136,21 Q 108,14 82,12', 'trLeafBright')}
  ${bambooLeaf('M 158,25 Q 134,32 114,40 Q 140,36 158,25 Z', 'M 154,26 Q 136,33 119,38', 'trLeafA')}
  ${bambooLeaf('M 174,20 Q 146,2 116,2 Q 144,18 174,20 Z', 'M 168,18 Q 144,8 122,4', 'trLeafB')}
  ${bambooLeaf('M 190,23 Q 168,32 150,42 Q 174,36 190,23 Z', 'M 186,25 Q 170,32 155,39', 'trLeafBright')}
  ${bambooLeaf('M 204,19 Q 186,2 164,2 Q 184,16 204,19 Z', 'M 200,17 Q 184,7 169,4', 'trLeafA')}
  ${bambooLeaf('M 214,24 Q 194,36 180,48 Q 202,40 214,24 Z', 'M 210,27 Q 196,36 184,44', 'trLeafB')}
  <!-- Rightward & downward outer spray -->
  ${bambooLeaf('M 218,20 Q 232,8 238,2 Q 230,18 218,20 Z', 'M 220,19 Q 230,11 235,5', 'trLeafBright')}
  ${bambooLeaf('M 220,34 Q 236,38 238,54 Q 226,46 220,34 Z', 'M 222,36 Q 232,42 236,51', 'trLeafA')}
  ${bambooLeaf('M 218,52 Q 206,66 204,84 Q 216,70 218,52 Z', 'M 217,56 Q 210,68 206,80', 'trLeafBright')}
  ${bambooLeaf('M 220,74 Q 234,86 236,106 Q 224,92 220,74 Z', 'M 222,78 Q 230,89 234,101', 'trLeafB')}
  ${bambooLeaf('M 218,98 Q 208,116 212,136 Q 220,118 218,98 Z', 'M 217,102 Q 214,118 213,131', 'trLeafA', 0.9)}

  <!-- Dramatic Branching Golden Kim Loi Lightning at Top-Right -->
  ${lightningPaths('M 68,24 L 94,16 L 118,29 L 144,14 L 170,27 L 196,13 L 218,24 L 228,44 L 212,66 L 224,90 L 214,118 L 222,140', [
    'M 118,29 L 108,38',
    'M 170,27 L 160,37',
    'M 218,24 L 232,14',
    'M 212,66 L 200,74',
    'M 224,90 L 235,96',
  ], 'kimLoiGlow', 1.9)}
  ${sparks([[134, 13, 1.4, 10], [190, 16, 1.8, -15], [224, 52, 1.7, 45], [216, 122, 1.4, 20]])}
</svg>`;
writeSvg('thanh_truc_ai_tr.svg', aiTopRightSvg);

const aiBottomLeftSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="130" viewBox="0 0 160 130" fill="none">
  <defs>${sharedDefs('bl')}</defs>
  <!-- Bottom-Left Outer Corner Leaves (hug the rail, never invade text) -->
  ${bambooLeaf('M 20,72 Q 6,54 4,34 Q 18,52 20,72 Z', 'M 19,68 Q 11,52 6,39', 'blLeafBright')}
  ${bambooLeaf('M 20,86 Q 4,76 2,58 Q 16,72 20,86 Z', 'M 18,83 Q 10,74 5,63', 'blLeafA')}
  ${bambooLeaf('M 20,104 Q 6,108 2,124 Q 16,116 20,104 Z', 'M 17,106 Q 10,113 5,120', 'blLeafB')}
  ${bambooLeaf('M 28,110 Q 44,124 66,126 Q 46,112 28,110 Z', 'M 32,112 Q 48,120 62,124', 'blLeafBright')}
  ${bambooLeaf('M 46,108 Q 68,122 92,120 Q 68,110 46,108 Z', 'M 52,110 Q 70,117 86,118', 'blLeafA', 0.9)}
  <!-- Golden Kim Loi Lightning along Bottom-Left Corner -->
  ${lightningPaths('M 22,12 L 14,38 L 26,62 L 15,86 L 24,108 L 52,100 L 82,112 L 116,104 L 144,110', [
    'M 15,86 L 6,92',
    'M 24,108 L 12,120',
    'M 82,112 L 94,122',
  ], 'kimLoiGlow', 1.85)}
  ${sparks([[18, 52, 1.4, -20], [26, 108, 1.9, 15], [98, 110, 1.4, 10]])}
</svg>`;
writeSvg('thanh_truc_ai_bl.svg', aiBottomLeftSvg);

const aiBottomRightSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="130" viewBox="0 0 160 130" fill="none">
  <defs>${sharedDefs('br')}</defs>
  <!-- Crisp 4-point Golden Sparkle inside bottom-right corner (signature detail in reference!) -->
  ${starSparkle(114, 86, 8)}
  <!-- Outer Bottom-Right Corner Bamboo Leaves -->
  ${bambooLeaf('M 138,104 Q 152,88 156,66 Q 140,84 138,104 Z', 'M 140,100 Q 148,86 154,72', 'brLeafBright')}
  ${bambooLeaf('M 136,108 Q 152,106 158,120 Q 142,116 136,108 Z', 'M 139,109 Q 148,111 155,117', 'brLeafA')}
  ${bambooLeaf('M 130,112 Q 110,122 88,126 Q 112,116 130,112 Z', 'M 124,114 Q 108,120 93,124', 'brLeafB')}
  ${bambooLeaf('M 134,90 Q 144,70 142,48 Q 130,70 134,90 Z', 'M 135,85 Q 139,68 140,54', 'brLeafA', 0.9)}
  <!-- Golden Kim Loi Lightning at Bottom-Right -->
  ${lightningPaths('M 34,110 L 66,102 L 94,114 L 122,102 L 138,108 L 132,82 L 144,54 L 136,24', [
    'M 94,114 L 104,124',
    'M 138,108 L 150,116',
    'M 132,82 L 144,76',
  ], 'kimLoiGlow', 1.85)}
  ${sparks([[84, 108, 1.4, 20], [136, 106, 1.8, -15], [142, 62, 1.4, 30]])}
</svg>`;
writeSvg('thanh_truc_ai_br.svg', aiBottomRightSvg);

// =============================================================================
// 3. USER BUBBLE SWORD & SIDE DECALS (Khung 2: Thanh Trúc Lôi Vân)
//    Compact sleek jade sword resting ON TOP-RIGHT BORDER (never covering text!)
//    Left/right leaf sprays stay on the outer edges!
// =============================================================================
const bubbleSwordSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="124" height="54" viewBox="0 0 124 54" fill="none">
  <defs>${sharedDefs('bs')}</defs>
  <!-- Golden Kim Loi arcs cradling the sword along the top-right border -->
  ${lightningPaths('M 12,32 L 28,24 L 46,31 L 64,19 L 84,26 L 104,14 L 116,20', [
    'M 46,31 L 40,40',
    'M 84,26 L 92,35',
  ], 'kimLoiGlow', 1.65)}
  <!-- Sleek Miniature Jade Sword angled gently along top-right rail -->
  ${flyingSwordGroup(68, 24, -17, 0.72, 'bs')}
  ${sparks([[32, 20, 1.2, 15], [64, 30, 1.5, -20], [104, 16, 1.3, 0]])}
</svg>`;
writeSvg('thanh_truc_bubble_sword.svg', bubbleSwordSvg);

const bubbleLeftSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="68" height="76" viewBox="0 0 68 76" fill="none">
  <defs>${sharedDefs('bl2')}</defs>
  <!-- Edge-hugging Bamboo Leaves on Left Rail (never intruding past x=30) -->
  ${bambooLeaf('M 14,42 Q 24,28 28,14 Q 14,26 14,42 Z', 'M 15,38 Q 21,27 26,18', 'bl2LeafBright')}
  ${bambooLeaf('M 14,48 Q 26,46 32,38 Q 20,40 14,48 Z', 'M 16,46 Q 23,44 29,40', 'bl2LeafA')}
  ${bambooLeaf('M 14,54 Q 24,64 34,68 Q 24,56 14,54 Z', 'M 16,56 Q 24,62 31,66', 'bl2LeafB')}
  ${bambooLeaf('M 12,36 Q 4,24 6,12 Q 14,24 12,36 Z', 'M 11,32 Q 8,23 7,15', 'bl2LeafA', 0.9)}
  <!-- Golden Lightning along Left & Bottom-Left -->
  ${lightningPaths('M 16,8 L 10,24 L 18,40 L 10,56 L 20,66 L 44,60 L 64,66', [
    'M 10,24 L 4,28',
    'M 10,56 L 4,62',
  ], 'kimLoiGlow', 1.65)}
  ${sparks([[12, 18, 1.3, 15], [18, 62, 1.7, -25], [52, 63, 1.3, 10]])}
</svg>`;
writeSvg('thanh_truc_bubble_left.svg', bubbleLeftSvg);

const bubbleRightSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="76" viewBox="0 0 72 76" fill="none">
  <defs>${sharedDefs('br2')}</defs>
  <!-- Edge-hugging Bamboo Leaves on Right Rail (staying to the right of x=40) -->
  ${bambooLeaf('M 58,42 Q 46,34 38,38 Q 48,46 58,42 Z', 'M 55,41 Q 47,39 41,39', 'br2LeafBright')}
  ${bambooLeaf('M 56,48 Q 42,50 36,60 Q 48,58 56,48 Z', 'M 53,50 Q 45,54 39,58', 'br2LeafA')}
  ${bambooLeaf('M 54,54 Q 44,64 38,72 Q 50,66 54,54 Z', 'M 52,57 Q 46,63 41,69', 'br2LeafB')}
  ${bambooLeaf('M 58,34 Q 52,20 48,10 Q 58,22 58,34 Z', 'M 57,30 Q 53,21 50,14', 'br2LeafA', 0.88)}
  <!-- Golden Lightning & Ember Flare at Bottom-Right -->
  ${lightningPaths('M 8,64 L 28,58 L 46,66 L 58,56 L 64,36 L 56,18', [
    'M 46,66 L 54,72',
    'M 58,56 L 68,60',
  ], 'kimLoiGlow', 1.65)}
  ${sparks([[34, 62, 1.9, -15], [40, 60, 1.3, 25], [58, 54, 1.6, 10]])}
</svg>`;
writeSvg('thanh_truc_bubble_right.svg', bubbleRightSvg);

// =============================================================================
// 4. COMPOSER 2-RAIL + WIND/QI RIBBON + SWORD (Khung 3: Thanh Trúc Phong Vân Kiếm)
// =============================================================================
const railHSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="22" viewBox="0 0 800 22" preserveAspectRatio="none" fill="none">
  <defs>
    <linearGradient id="railCane" x1="0" y1="3" x2="0" y2="19" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#022c22" />
      <stop offset="16%" stop-color="#059669" />
      <stop offset="34%" stop-color="#a7f3d0" />
      <stop offset="52%" stop-color="#34d399" />
      <stop offset="80%" stop-color="#047857" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
  </defs>
  <rect x="4" y="3" width="792" height="16" rx="8" fill="url(#railCane)" stroke="#022c22" stroke-width="0.9" />
  <line x1="12" y1="8.2" x2="788" y2="8.2" stroke="#ecfdf5" stroke-opacity="0.48" stroke-width="1.25" />
  <ellipse cx="7" cy="11" rx="2" ry="5.5" fill="#022c22" stroke="#10b981" stroke-width="0.7" />
  <ellipse cx="793" cy="11" rx="2" ry="5.5" fill="#022c22" stroke="#10b981" stroke-width="0.7" />
  ${bambooJointH(118, 11, 8)}
  ${bambooJointH(276, 11, 8)}
  ${bambooJointH(436, 11, 8)}
  ${bambooJointH(592, 11, 8)}
  ${bambooJointH(724, 11, 8)}
</svg>`;
writeSvg('thanh_truc_rail_h.svg', railHSvg);

const topRibbonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="90" viewBox="0 0 800 90" preserveAspectRatio="none" fill="none">
  <defs>
    <linearGradient id="qiTopA" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.08" />
      <stop offset="20%" stop-color="#5eead4" stop-opacity="0.68" />
      <stop offset="52%" stop-color="#99f6e4" stop-opacity="0.95" />
      <stop offset="84%" stop-color="#ccfbf1" stop-opacity="0.96" />
      <stop offset="100%" stop-color="#14b8a6" stop-opacity="0.22" />
    </linearGradient>
    <linearGradient id="qiTopCore" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#99f6e4" stop-opacity="0" />
      <stop offset="28%" stop-color="#ccfbf1" stop-opacity="0.82" />
      <stop offset="68%" stop-color="#ffffff" stop-opacity="0.98" />
      <stop offset="100%" stop-color="#5eead4" stop-opacity="0" />
    </linearGradient>
    <filter id="qiBlur" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur stdDeviation="2.8" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
  <!-- Luminous Silky Aqua Wind Ribbon arching cleanly over & weaving across top bamboo rail -->
  <path d="M 14,72 C 110,48 228,10 364,14 C 464,17 526,52 612,56 C 676,58 728,40 784,26" stroke="#2dd4bf" stroke-opacity="0.30" stroke-width="13" fill="none" stroke-linecap="round" filter="url(#qiBlur)" />
  <path d="M 22,68 C 116,44 234,12 366,16 C 466,19 528,53 614,56 C 676,58 724,41 778,28" stroke="url(#qiTopA)" stroke-width="5.4" fill="none" stroke-linecap="round" />
  <path d="M 36,64 C 126,42 242,15 368,19 C 468,22 530,54 614,56 C 670,57 716,42 768,31" stroke="url(#qiTopCore)" stroke-width="1.8" fill="none" stroke-linecap="round" />
  <!-- Secondary swirling wisp -->
  <path d="M 150,36 C 254,8 378,4 488,28 C 562,44 624,64 714,46" stroke="url(#qiTopA)" stroke-width="2.6" stroke-opacity="0.72" fill="none" stroke-linecap="round" />
</svg>`;
writeSvg('thanh_truc_composer_top_ribbon.svg', topRibbonSvg);

const bottomRibbonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="58" viewBox="0 0 800 58" preserveAspectRatio="none" fill="none">
  <defs>
    <linearGradient id="qiBtmA" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.22" />
      <stop offset="28%" stop-color="#99f6e4" stop-opacity="0.94" />
      <stop offset="64%" stop-color="#5eead4" stop-opacity="0.78" />
      <stop offset="100%" stop-color="#0d9488" stop-opacity="0.12" />
    </linearGradient>
    <linearGradient id="qiBtmCore" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#99f6e4" stop-opacity="0" />
      <stop offset="32%" stop-color="#ffffff" stop-opacity="0.96" />
      <stop offset="68%" stop-color="#99f6e4" stop-opacity="0.62" />
      <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0" />
    </linearGradient>
    <filter id="qiBtmBlur" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur stdDeviation="2.2" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
  <!-- Sweeping Qi Ribbon looping smoothly beneath & across bottom bamboo rail -->
  <path d="M 12,10 C 66,44 152,50 250,32 C 336,16 426,46 544,42 C 632,39 704,26 768,18" stroke="#2dd4bf" stroke-opacity="0.28" stroke-width="10.5" fill="none" stroke-linecap="round" filter="url(#qiBtmBlur)" />
  <path d="M 14,12 C 70,44 156,48 252,31 C 338,16 428,45 544,41 C 630,38 700,26 762,19" stroke="url(#qiBtmA)" stroke-width="4.6" fill="none" stroke-linecap="round" />
  <path d="M 22,16 C 74,44 160,46 254,31 C 338,18 428,44 540,40 C 618,37 680,28 740,21" stroke="url(#qiBtmCore)" stroke-width="1.5" fill="none" stroke-linecap="round" />
  <!-- Golden Lightning & Sparks along bottom rail -->
  <path d="M 410,24 L 440,32 L 474,21 L 512,30 L 548,22" stroke="#facc15" stroke-width="1.45" stroke-opacity="0.90" fill="none" stroke-linecap="round" />
  <path d="M 410,24 L 440,32 L 474,21 L 512,30 L 548,22" stroke="#fffbeb" stroke-width="0.5" fill="none" stroke-linecap="round" />
  ${sparks([[228, 35, 1.4, -15], [472, 22, 1.7, 20], [588, 36, 1.5, -10]])}
</svg>`;
writeSvg('thanh_truc_composer_bottom_ribbon.svg', bottomRibbonSvg);

const composerSwordSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="290" height="96" viewBox="0 0 290 96" fill="none">
  <defs>${sharedDefs('cs')}</defs>
  <!-- Lush Bamboo Leaf Spray at Far Top-Right Corner -->
  <path d="M 274,14 Q 254,28 236,44" stroke="#064e3b" stroke-width="1.3" fill="none" />
  ${bambooLeaf('M 270,18 Q 246,12 222,20 Q 248,28 270,18 Z', 'M 265,18 Q 246,17 228,19', 'csLeafBright')}
  ${bambooLeaf('M 276,12 Q 266,2 248,2 Q 264,14 276,12 Z', 'M 272,10 Q 262,5 253,3', 'csLeafA')}
  ${bambooLeaf('M 264,28 Q 240,32 224,48 Q 248,42 264,28 Z', 'M 260,30 Q 243,36 229,45', 'csLeafB')}
  ${bambooLeaf('M 278,28 Q 286,44 282,66 Q 268,46 278,28 Z', 'M 279,32 Q 282,46 281,60', 'csLeafBright')}
  ${bambooLeaf('M 272,38 Q 256,52 248,72 Q 266,58 272,38 Z', 'M 269,42 Q 259,54 252,66', 'csLeafA')}
  <!-- Small drifting bamboo leaves near top-right/left of sword -->
  ${bambooLeaf('M 42,16 Q 54,10 68,12 Q 55,20 42,16 Z', 'M 46,15 Q 56,13 64,13', 'csLeafBright', 0.92)}
  ${bambooLeaf('M 164,14 Q 176,6 188,10 Q 176,18 164,14 Z', 'M 168,13 Q 176,10 184,10', 'csLeafA', 0.88)}

  <!-- Crackling Golden Kim Loi Lightning behind & around sword -->
  ${lightningPaths('M 74,44 L 96,32 L 116,44 L 140,22 L 164,38 L 190,18 L 218,34 L 246,20', [
    'M 116,44 L 106,56',
    'M 164,38 L 176,52 L 196,46',
    'M 140,22 L 130,10',
    'M 218,34 L 230,48',
  ], 'kimLoiGlow', 2.0)}

  <!-- Long Sleek Glowing Phong Van Kiem (gently angled along top-right rail) -->
  ${flyingSwordGroup(172, 42, -16, 1.15, 'cs')}

  <!-- Glowing Golden Sparks -->
  ${sparks([[28, 28, 1.5, -20], [104, 28, 1.7, 15], [156, 52, 1.8, -30], [210, 20, 1.6, 25], [254, 58, 1.5, 10]])}
</svg>`;
writeSvg('thanh_truc_composer_sword.svg', composerSwordSvg);

const composerLeftSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="88" viewBox="0 0 132 88" fill="none">
  <defs>${sharedDefs('cl')}</defs>
  <!-- Left Corner Drifting Bamboo Leaves & Qi Swirl -->
  ${bambooLeaf('M 42,16 Q 56,8 72,12 Q 56,20 42,16 Z', 'M 46,15 Q 57,12 67,12', 'clLeafBright', 0.92)}
  ${bambooLeaf('M 14,50 Q 26,64 42,74 Q 26,54 14,50 Z', 'M 18,54 Q 28,62 38,71', 'clLeafA', 0.9)}
  ${bambooLeaf('M 10,44 Q 2,34 4,22 Q 14,34 10,44 Z', 'M 9,41 Q 6,33 5,25', 'clLeafB', 0.85)}
  <!-- Luminous Qi Swirl hugging left rounded glass edge -->
  <path d="M 38,24 C 14,24 6,42 16,60 C 24,74 44,78 68,78" stroke="#5eead4" stroke-opacity="0.72" stroke-width="2.8" fill="none" stroke-linecap="round" />
  <path d="M 34,26 C 14,27 9,43 18,58 C 26,71 44,75 64,75" stroke="#ffffff" stroke-opacity="0.80" stroke-width="1.0" fill="none" stroke-linecap="round" />
  ${sparks([[26, 30, 1.4, 20], [16, 62, 1.5, -15]])}
</svg>`;
writeSvg('thanh_truc_composer_left.svg', composerLeftSvg);

writeSvg('thanh_truc_sword_ornament.svg', composerSwordSvg);
