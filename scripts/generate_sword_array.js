const fs = require('fs');

function generateSwordArraySvg() {
  const cx = 260, cy = 260;
  const numSwords = 24;
  let swords = '';

  for (let i = 0; i < numSwords; i++) {
    const angle = (360 / numSwords) * i;
    swords += `
      <g transform="translate(${cx},${cy}) rotate(${angle}) translate(0,-182)">
        <!-- Blade Shadow & Glow -->
        <path d="M 0,-34 L 3.8,-6 L 3,8 L 6.5,9.5 L 6.5,12 L 2.2,12 L 1.6,22 L -1.6,22 L -2.2,12 L -6.5,12 L -6.5,9.5 L -3,8 L -3.8,-6 Z" 
              fill="rgba(16, 185, 129, 0.28)" stroke="#4ade80" stroke-width="1.2" />
        <!-- Tích Tà Thần Lôi golden core spine -->
        <line x1="0" y1="-30" x2="0" y2="8" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round" filter="drop-shadow(0 0 4px #facc15)" />
        <!-- Sword tip lightning sparks -->
        <circle cx="0" cy="-34" r="1.5" fill="#ffffff" filter="drop-shadow(0 0 3px #4ade80)" />
      </g>`;
  }

  // Intersecting Kiếm Ti filaments (connecting nodes on r=140)
  const numNodes = 24;
  const rSilk = 142;
  const nodes = [];
  for (let i = 0; i < numNodes; i++) {
    const rad = (i * 2 * Math.PI) / numNodes;
    nodes.push({ x: cx + rSilk * Math.cos(rad), y: cy + rSilk * Math.sin(rad) });
  }

  let silkLines = '';
  // Connect every node to (i + 7) and (i + 9) to create celestial web
  for (let i = 0; i < numNodes; i++) {
    const target1 = nodes[(i + 7) % numNodes];
    const target2 = nodes[(i + 11) % numNodes];
    silkLines += `
      <line x1="${nodes[i].x.toFixed(2)}" y1="${nodes[i].y.toFixed(2)}" 
            x2="${target1.x.toFixed(2)}" y2="${target1.y.toFixed(2)}" 
            stroke="url(#agySilkGrad1)" stroke-width="0.8" opacity="0.6" />
      <line x1="${nodes[i].x.toFixed(2)}" y1="${nodes[i].y.toFixed(2)}" 
            x2="${target2.x.toFixed(2)}" y2="${target2.y.toFixed(2)}" 
            stroke="url(#agySilkGrad2)" stroke-width="0.7" opacity="0.45" />`;
  }

  // Cardinal marks & Bagua ticks on r=244
  let ticks = '';
  for (let a = 0; a < 360; a += 10) {
    const isMajor = a % 30 === 0;
    const isCardinal = a % 90 === 0;
    const len = isCardinal ? 14 : (isMajor ? 9 : 4.5);
    const rad = (a * Math.PI) / 180;
    const x1 = cx + (248 - len) * Math.cos(rad);
    const y1 = cy + (248 - len) * Math.sin(rad);
    const x2 = cx + 248 * Math.cos(rad);
    const y2 = cy + 248 * Math.sin(rad);
    const color = isCardinal ? '#facc15' : (isMajor ? '#4ade80' : 'rgba(74, 222, 128, 0.45)');
    ticks += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${isCardinal ? 2 : 1}" />`;
  }

  const svg = `<svg class="agy-sword-array-svg" viewBox="0 0 520 520" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="agySilkGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4ade80" stop-opacity="0.9" />
        <stop offset="50%" stop-color="#facc15" stop-opacity="0.95" />
        <stop offset="100%" stop-color="#22c55e" stop-opacity="0.9" />
      </linearGradient>
      <linearGradient id="agySilkGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.8" />
        <stop offset="100%" stop-color="#10b981" stop-opacity="0.75" />
      </linearGradient>
      <filter id="agySwordGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Outer Celestial Compass Ring (Static or very slow) -->
    <circle cx="${cx}" cy="${cy}" r="248" stroke="rgba(74, 222, 128, 0.35)" stroke-width="1.2" />
    <g class="agy-sword-ticks">${ticks}</g>

    <!-- Layer 1: Rotating Flying Swords & Rune Ring (CW) -->
    <g class="agy-sword-orbit-cw">
      <!-- Outer Rune Circle with dashes -->
      <circle cx="${cx}" cy="${cy}" r="226" stroke="#facc15" stroke-width="1.5" stroke-dasharray="16 8 4 8 28 8 4 8" opacity="0.8" />
      <circle cx="${cx}" cy="${cy}" r="218" stroke="rgba(34, 197, 94, 0.45)" stroke-width="1" stroke-dasharray="8 6 14 6" />
      <!-- Flying Swords (72 Phi Kiếm represented by 24 primary swords) -->
      <g filter="url(#agySwordGlow)">${swords}</g>
    </g>

    <!-- Layer 2: Counter-Rotating Kiếm Ti (Sword Silk Network) (CCW) -->
    <g class="agy-sword-silk-ccw">
      <circle cx="${cx}" cy="${cy}" r="142" stroke="#facc15" stroke-width="1.5" stroke-dasharray="32 12 12 12 60 12" opacity="0.85" />
      <circle cx="${cx}" cy="${cy}" r="132" stroke="rgba(74, 222, 128, 0.5)" stroke-width="1" stroke-dasharray="6 8" />
      ${silkLines}
    </g>

    <!-- Layer 3: Inner Core Formation Ring (CW) -->
    <g class="agy-sword-core-cw">
      <circle cx="${cx}" cy="${cy}" r="96" stroke="#4ade80" stroke-width="1.8" stroke-dasharray="14 10 32 10" opacity="0.9" />
      <circle cx="${cx}" cy="${cy}" r="86" stroke="#fef08a" stroke-width="1" stroke-dasharray="4 6" opacity="0.7" />
      <!-- 8 Inner formation node pips -->
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
        const rad = (deg * Math.PI) / 180;
        const x = cx + 96 * Math.cos(rad);
        const y = cy + 96 * Math.sin(rad);
        return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2.8" fill="#facc15" filter="drop-shadow(0 0 4px #facc15)" />`;
      }).join('')}
    </g>
  </svg>`;

  return svg;
}

const svg = generateSwordArraySvg();
fs.writeFileSync('C:\\Users\\ACER\\antigravity-custom-theme-mod\\themes\\assets\\dai_canh_kiem_tran.svg', svg);
console.log('Saved dai_canh_kiem_tran.svg, size:', svg.length);
