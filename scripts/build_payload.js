#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const THEMES_PATH = path.join(ROOT_DIR, 'themes', 'themes.json');
const ENGINE_PATH = path.join(ROOT_DIR, 'engine', 'core.js');
const OUT_PATH = path.join(ROOT_DIR, 'dist', 'theme_payload.js');

const ASSET_KEYS = [
  'wallpaper', 'sticker', 'cornerSvg', 'userAvatar', 'agentAvatar', 'frameSvg', 'swordSvg',
  'aiCornerTlSvg', 'aiCornerTrSvg', 'aiCornerBlSvg', 'aiCornerBrSvg',
  'bubbleLeftSvg', 'bubbleRightSvg',
  'composerRailSvg', 'composerTopRibbonSvg', 'composerBottomRibbonSvg', 'composerSwordSvg', 'composerLeftSvg',
  'bambooFramePng', 'cornerTrPng', 'cornerBlPng', 'swordMiniPng', 'swordPhongVanPng', 'bambooRailPng',
  'f1NineSlicePng', 'f1CornerTrPng', 'f1EdgeLeftPng', 'f1EdgeRightPng', 'f1CornerBrPng',
  'f2NineSlicePng', 'f2CornerTrPng', 'f2TopWavePng', 'f2EdgeLeftPng', 'f2CornerBrPng', 'f2BottomWavePng',
  'f3NineSlicePng', 'f3CornerTrPng', 'f3TopWavePng', 'f3EdgeLeftPng', 'f3EdgeRightPng', 'f3BottomWavePng',
  'lightning3dPng', 'swordFormationPng',
  'petStandPng', 'petSitPng', 'petLiePng',
  'petStandWebm', 'petSitWebm', 'petLieWebm', 'petSleepWebm', 'petCheerWebm', 'petThinkWebm', 'petJuggleWebm'
];
const OPTIONAL_DROPIN_KEYS = new Set([
  'bambooFramePng', 'cornerTrPng', 'cornerBlPng', 'swordMiniPng', 'swordPhongVanPng', 'bambooRailPng',
  'f1NineSlicePng', 'f1CornerTrPng', 'f1EdgeLeftPng', 'f1EdgeRightPng', 'f1CornerBrPng',
  'f2NineSlicePng', 'f2CornerTrPng', 'f2TopWavePng', 'f2EdgeLeftPng', 'f2CornerBrPng', 'f2BottomWavePng',
  'f3NineSlicePng', 'f3CornerTrPng', 'f3TopWavePng', 'f3EdgeLeftPng', 'f3EdgeRightPng', 'f3BottomWavePng',
  'lightning3dPng', 'swordFormationPng',
  'petStandPng', 'petSitPng', 'petLiePng',
  'petStandWebm', 'petSitWebm', 'petLieWebm', 'petSleepWebm', 'petCheerWebm', 'petThinkWebm', 'petJuggleWebm'
]);
const PLACEHOLDER = '/*__THEMES_PLACEHOLDER__*/{}';
const BOOT_ASSETS_PLACEHOLDER = '/*__BOOT_ASSETS_PLACEHOLDER__*/{}';
const SWORD_SVG_PLACEHOLDER = '/*__SWORD_SVG_PLACEHOLDER__*/""';

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.webp': return 'image/webp';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.gif': return 'image/gif';
    case '.svg': return 'image/svg+xml';
    case '.mp4': return 'video/mp4';
    case '.webm': return 'video/webm';
    case '.mov': return 'video/quicktime';
    case '.mp3': return 'audio/mpeg';
    case '.ogg': return 'audio/ogg';
    case '.wav': return 'audio/wav';
    case '.woff2': return 'font/woff2';
    default: return 'application/octet-stream';
  }
}

function sniffMimeType(buf, filePath) {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
    return 'image/png';
  }
  if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) {
    return 'image/jpeg';
  }
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return getMimeType(filePath);
}

function encodeAsset(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.svg') {
    const text = fs.readFileSync(filePath, 'utf8');
    return 'data:image/svg+xml,' + encodeURIComponent(text);
  }
  const buf = fs.readFileSync(filePath);
  const mime = sniffMimeType(buf, filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function resolveAssetValue(val, themesDir, key) {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  let resolved = path.isAbsolute(trimmed) ? trimmed : path.resolve(themesDir, trimmed);
  if (!fs.existsSync(resolved) && path.extname(resolved).toLowerCase() === '.webp') {
    const stem = resolved.slice(0, -5);
    for (const altExt of ['.png', '.jpg', '.jpeg']) {
      if (fs.existsSync(stem + altExt)) {
        resolved = stem + altExt;
        break;
      }
    }
  }
  if (!fs.existsSync(resolved)) {
    if (OPTIONAL_DROPIN_KEYS.has(key)) {
      console.log(`[build_payload] Pending drop-in asset (${key}): ${trimmed}`);
      return '';
    }
    console.warn(`[build_payload] Warning: Asset not found: ${trimmed} (${resolved})`);
    return trimmed;
  }
  return encodeAsset(resolved);
}

function main() {
  console.log('[build_payload] Reading themes & engine...');
  const themesRaw = JSON.parse(fs.readFileSync(THEMES_PATH, 'utf8'));
  const themesDir = path.dirname(THEMES_PATH);

  const resolvedThemes = {};
  for (const [name, cfg] of Object.entries(themesRaw)) {
    const copied = { ...cfg };
    for (const k of ASSET_KEYS) {
      if (k in copied) {
        copied[k] = resolveAssetValue(copied[k], themesDir, k);
      }
    }
    resolvedThemes[name] = copied;
  }

  let engineSrc = fs.readFileSync(ENGINE_PATH, 'utf8');
  if (!engineSrc.includes(PLACEHOLDER)) {
    throw new Error(`Placeholder ${PLACEHOLDER} not found in engine/core.js`);
  }

  const themesJson = JSON.stringify(resolvedThemes);
  engineSrc = engineSrc.replace(PLACEHOLDER, themesJson);

  if (engineSrc.includes(BOOT_ASSETS_PLACEHOLDER)) {
    const assetsDir = path.join(themesDir, 'assets');
    const bootCandidates = {
      starfieldBg: path.join(assetsDir, 'starfield-boot-bg.jpg'),
      agyColorIcon: path.join(assetsDir, 'agy-icon-color.png'),
      daiCanhKiemTran: path.join(assetsDir, 'dai_canh_kiem_tran.jpg'),
      voice1: path.join(assetsDir, 'voice', 'tawa_voice1.mp3'),
      voice2: path.join(assetsDir, 'voice', 'tawa_voice2.mp3'),
      voice3: path.join(assetsDir, 'voice', 'tawa_voice3.mp3'),
      voice4: path.join(assetsDir, 'voice', 'tawa_voice4.mp3'),
      greetingFontVi: path.join(assetsDir, 'fonts', 'mali-500-vi.woff2'),
      greetingFontLatinExt: path.join(assetsDir, 'fonts', 'mali-500-latin-ext.woff2'),
      greetingFontLatin: path.join(assetsDir, 'fonts', 'mali-500-latin.woff2'),
    };

    const bootAssets = {};
    for (const [key, fPath] of Object.entries(bootCandidates)) {
      if (fs.existsSync(fPath)) {
        bootAssets[key] = encodeAsset(fPath);
      }
    }
    engineSrc = engineSrc.replace(BOOT_ASSETS_PLACEHOLDER, JSON.stringify(bootAssets));
  }

  if (engineSrc.includes(SWORD_SVG_PLACEHOLDER)) {
    const swordSvgPath = path.join(themesDir, 'assets', 'dai_canh_kiem_tran.svg');
    if (fs.existsSync(swordSvgPath)) {
      const swordSvg = fs.readFileSync(swordSvgPath, 'utf8');
      engineSrc = engineSrc.replace(SWORD_SVG_PLACEHOLDER, JSON.stringify(swordSvg));
    }
  }

  const distDir = path.dirname(OUT_PATH);
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  fs.writeFileSync(OUT_PATH, engineSrc, 'utf8');
  const sizeKb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
  console.log(`[build_payload] Successfully built ${OUT_PATH} (${sizeKb} KB) with ${Object.keys(resolvedThemes).length} theme(s): ${Object.keys(resolvedThemes).join(', ')}`);
}

main();
