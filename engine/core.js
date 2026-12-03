(() => {
  const THEMES = /*__THEMES_PLACEHOLDER__*/{};
  const BOOT_ASSETS = /*__BOOT_ASSETS_PLACEHOLDER__*/{};
  const THEME_KEYS = Object.keys(THEMES);
  const DEFAULT_THEME_KEY = THEME_KEYS[0] || 'Default';

  const STORAGE_THEME = 'agy_theme_v3';
  const STORAGE_BUBBLE = 'agy_bubble_v3';
  const STORAGE_INPUT = 'agy_input_v3';
  const STORAGE_DIMMING = 'agy_dimming_v3';
  const STORAGE_WP_ENABLED = 'agy_wp_enabled_v3';
  const STORAGE_WP_MODE = 'agy_wp_mode_v3';
  const STORAGE_CUSTOM_WP = 'agy_custom_wp_v3';
  const STORAGE_CUSTOM_VIDEO = 'agy_custom_video_v3';
  const STORAGE_SAVED_IMAGES = 'agy_saved_images_v3';
  const STORAGE_SAVED_VIDEOS = 'agy_saved_videos_v3';
  const STORAGE_TASK_VOICES = 'agy_task_voices_v3';
  const STORAGE_TASK_VOICE_ENABLED = 'agy_task_voice_enabled_v3';
  const STORAGE_TASK_VOICE_VOL = 'agy_task_voice_vol_v3';
  const STORAGE_CUSTOM_GREETINGS = 'agy_custom_greetings_v3';
  const STORAGE_USER_AVATAR = 'agy_user_avatar_v3';
  const STORAGE_AGENT_AVATAR = 'agy_agent_avatar_v3';
  const STORAGE_GLASS_BLUR = 'agy_glass_blur_v3';
  const STORAGE_AVATAR_SIZE = 'agy_avatar_size_v3';
  const STORAGE_AVATAR_RADIUS = 'agy_avatar_radius_v3';
  const STORAGE_BOOT_INTRO = 'agy_boot_intro_v3';
  const STORAGE_BOOT_VIDEO = 'agy_boot_video_v3';
  const STORAGE_SKETCH_REVEAL = 'agy_sketch_reveal_v3';
  const STORAGE_TAWA_GREETING = 'agy_tawa_greeting_v3';
  const STORAGE_STATIC_CLEANUP = 'agy_static_preset_cleanup_v1';

  try {
    if (!localStorage.getItem(STORAGE_STATIC_CLEANUP)) {
      localStorage.removeItem(STORAGE_CUSTOM_WP);
      localStorage.removeItem(STORAGE_SAVED_IMAGES);
      const prevTheme = localStorage.getItem(STORAGE_THEME);
      if (prevTheme && !THEMES[prevTheme]) localStorage.removeItem(STORAGE_THEME);
      const prevBubble = localStorage.getItem(STORAGE_BUBBLE);
      if (prevBubble && !THEMES[prevBubble]) localStorage.removeItem(STORAGE_BUBBLE);
      localStorage.setItem(STORAGE_STATIC_CLEANUP, '1');
    }
  } catch (e) {}
  const GREETING_RX = /^(?:Hey\s+[^,]{1,40},\s+what\s+should\s+we\s+build\s+today\??|Good\s+to\s+see\s+you,\s+[^.]{1,40}\.\s+What'?s\s+next\??|What\s+(?:should|are)\s+we\s+build(?:ing)?\s+today\??|Welcome\s+back[,.!\s]+[^.!?]{0,40}(?:[.!?]\s*(?:Where\s+should\s+we\s+pick\s+up|What'?s\s+next|What\s+should\s+we\s+build)[^.!?]{0,40}[.!?]?)?|Where\s+should\s+we\s+pick\s+up\??|Ready\s+(?:to\s+build|when\s+you\s+are)[,.!\s]*.*)$/i;
  const DEFAULT_CUSTOM_GREETINGS = [];

  const CHECK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  const INPUT_STYLES = {
    'thanh_truc': {
      label: 'Thanh Trúc Phong Vân Kiếm',
      desc: 'Follows the active theme borders & decorative SVG ornament'
    },
    'sync': {
      label: 'Synced Ornament Frame',
      desc: 'Follows the active theme borders & decorative SVG ornament'
    },
    'double_gold': {
      label: 'Amber Gold Double Border',
      desc: 'Warm metallic double border with corner filigree'
    },
    'glass': {
      label: 'Translucent Crystal Glass',
      desc: 'Lets more of your background artwork shine through'
    },
    'minimal': {
      label: 'Minimal Clean',
      desc: 'Sleek subtle border without top decorative stickers'
    }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function canonicalMediaKey(urlStr) {
    if (!urlStr) return '';
    const s = String(urlStr).trim();
    if (!s) return '';
    const match = s.match(/(?:^|\/)(user_media\/[^?#]+)/i);
    if (match) {
      try {
        return 'user_media/' + decodeURIComponent(match[1].slice('user_media/'.length));
      } catch (e) {
        return match[1];
      }
    }
    return s;
  }

  function isSameMediaUrl(a, b) {
    const ka = canonicalMediaKey(a);
    const kb = canonicalMediaKey(b);
    return Boolean(ka && kb && ka === kb);
  }

  function deriveMediaName(urlOrName, fallback = 'Custom Media') {
    if (!urlOrName) return fallback;
    const s = String(urlOrName).trim();
    if (!s) return fallback;
    if (s.startsWith('data:')) return fallback;
    const key = canonicalMediaKey(s);
    const tail = key.split('/').pop() || '';
    const cleaned = tail.replace(/^\d{10,}_/, '').trim();
    return cleaned || fallback;
  }

  function normalizeSavedMediaList(list, fallbackLabel) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of list) {
      const url = typeof raw === 'string' ? raw.trim() : (raw && typeof raw.url === 'string' ? raw.url.trim() : '');
      if (!url || /^blob:/i.test(url)) continue;
      const key = canonicalMediaKey(url);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const name = (raw && typeof raw.name === 'string' && raw.name.trim())
        ? raw.name.trim()
        : deriveMediaName(url, fallbackLabel);
      const addedAt = (raw && Number.isFinite(Number(raw.addedAt))) ? Number(raw.addedAt) : 0;
      out.push({ url, name, addedAt });
    }
    return out;
  }

  function readStoredMediaList(storageKey, initList, fallbackLabel) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null) {
        return normalizeSavedMediaList(JSON.parse(raw), fallbackLabel);
      }
    } catch (e) {}
    return normalizeSavedMediaList(initList, fallbackLabel);
  }

  function mediaKindMeta(kind) {
    if (kind === 'video') {
      return {
        bucket: 'videos',
        storageKey: STORAGE_SAVED_VIDEOS,
        initListKey: 'savedVideos',
        activeStorageKey: STORAGE_CUSTOM_VIDEO,
        activeInitKey: 'customVideo',
        fallbackLabel: 'Custom Video'
      };
    }
    if (kind === 'audio') {
      return {
        bucket: 'audios',
        storageKey: STORAGE_TASK_VOICES,
        initListKey: 'taskVoices',
        activeStorageKey: '',
        activeInitKey: '',
        fallbackLabel: 'Task Voice'
      };
    }
    return {
      bucket: 'images',
      storageKey: STORAGE_SAVED_IMAGES,
      initListKey: 'savedImages',
      activeStorageKey: STORAGE_CUSTOM_WP,
      activeInitKey: 'customWp',
      fallbackLabel: 'Custom Image'
    };
  }

  function getMediaLibrary(kind, initOverride, activeCustomOverride) {
    const meta = mediaKindMeta(kind);
    const init = initOverride || window.__AGY_INITIAL_CONFIG__ || {};
    const stored = readStoredMediaList(meta.storageKey, init[meta.initListKey], meta.fallbackLabel);

    const serverMedia = window.__AGY_USER_MEDIA__;
    const hasServerList = Boolean(serverMedia && Array.isArray(serverMedia[meta.bucket]));
    const diskList = hasServerList ? normalizeSavedMediaList(serverMedia[meta.bucket], meta.fallbackLabel) : [];

    const byKey = new Map();
    if (hasServerList) {
      const diskByKey = new Map();
      diskList.forEach((it) => diskByKey.set(canonicalMediaKey(it.url), it));
      stored.forEach((it) => {
        const key = canonicalMediaKey(it.url);
        if (key.startsWith('user_media/')) {
          const diskMatch = diskByKey.get(key);
          if (diskMatch) {
            byKey.set(key, {
              url: diskMatch.url,
              name: it.name || diskMatch.name,
              addedAt: Math.max(it.addedAt || 0, diskMatch.addedAt || 0)
            });
          }
        } else {
          byKey.set(key, it);
        }
      });
      diskList.forEach((it) => {
        const key = canonicalMediaKey(it.url);
        if (!byKey.has(key)) {
          byKey.set(key, it);
        }
      });
    } else {
      stored.forEach((it) => byKey.set(canonicalMediaKey(it.url), it));
    }

    const activeUrl = activeCustomOverride !== undefined
      ? activeCustomOverride
      : (meta.activeStorageKey ? (localStorage.getItem(meta.activeStorageKey) ?? init[meta.activeInitKey] ?? '') : '');
    if (activeUrl && !/^blob:/i.test(String(activeUrl).trim())) {
      const activeKey = canonicalMediaKey(activeUrl);
      if (activeKey && !byKey.has(activeKey)) {
        if (!hasServerList || !activeKey.startsWith('user_media/')) {
          byKey.set(activeKey, {
            url: activeUrl,
            name: deriveMediaName(activeUrl, meta.fallbackLabel),
            addedAt: Date.now()
          });
        }
      }
    }

    return Array.from(byKey.values()).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  }

  function upsertSavedMedia(kind, item) {
    if (!item || !item.url) return getMediaLibrary(kind);
    const meta = mediaKindMeta(kind);
    const current = getMediaLibrary(kind);
    const key = canonicalMediaKey(item.url);
    const filtered = current.filter((it) => canonicalMediaKey(it.url) !== key);
    const nextItem = {
      url: item.url,
      name: (item.name && String(item.name).trim()) || deriveMediaName(item.url, meta.fallbackLabel),
      addedAt: item.addedAt || Date.now()
    };
    const next = [nextItem, ...filtered];
    try {
      localStorage.setItem(meta.storageKey, JSON.stringify(next));
    } catch (e) {}
    if (window.__AGY_USER_MEDIA__ && key.startsWith('user_media/')) {
      const arr = Array.isArray(window.__AGY_USER_MEDIA__[meta.bucket]) ? window.__AGY_USER_MEDIA__[meta.bucket] : [];
      window.__AGY_USER_MEDIA__[meta.bucket] = [nextItem, ...arr.filter((it) => canonicalMediaKey(it.url) !== key)];
    }
    return next;
  }

  function removeSavedMediaFromStore(kind, url) {
    const meta = mediaKindMeta(kind);
    const key = canonicalMediaKey(url);
    const next = getMediaLibrary(kind).filter((it) => canonicalMediaKey(it.url) !== key);
    try {
      localStorage.setItem(meta.storageKey, JSON.stringify(next));
    } catch (e) {}
    if (window.__AGY_USER_MEDIA__) {
      if (Array.isArray(window.__AGY_USER_MEDIA__[meta.bucket])) {
        window.__AGY_USER_MEDIA__[meta.bucket] = window.__AGY_USER_MEDIA__[meta.bucket].filter((it) => canonicalMediaKey(it.url) !== key);
      }
    }
    return next;
  }

  function normalizeGreetingLines(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const item of list) {
      const s = String(item || '').trim();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  }

  function readCustomGreetings(initOverride) {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_GREETINGS);
      if (raw !== null) {
        return normalizeGreetingLines(JSON.parse(raw));
      }
    } catch (e) {}
    const init = initOverride || window.__AGY_INITIAL_CONFIG__ || {};
    return normalizeGreetingLines(init.customGreetings);
  }

  function getState() {
    const init = window.__AGY_INITIAL_CONFIG__ || {};
    const rawTheme = localStorage.getItem(STORAGE_THEME) || init.themeName || DEFAULT_THEME_KEY;
    const themeName = THEMES[rawTheme] ? rawTheme : DEFAULT_THEME_KEY;
    const rawBubble = localStorage.getItem(STORAGE_BUBBLE) || init.bubbleName || themeName;
    const bubbleName = THEMES[rawBubble] ? rawBubble : themeName;
    const inputStyle = localStorage.getItem(STORAGE_INPUT) || init.inputStyle || 'sync';
    const dimming = parseInt(localStorage.getItem(STORAGE_DIMMING) || (init.dimming !== undefined ? init.dimming : '69'), 10);
    const wpEnabled = localStorage.getItem(STORAGE_WP_ENABLED) !== null
      ? localStorage.getItem(STORAGE_WP_ENABLED) !== 'false'
      : (init.wpEnabled !== undefined ? init.wpEnabled : true);
    const activeThObj = THEMES[themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const storedMode = localStorage.getItem(STORAGE_WP_MODE);
    const wpMode = (storedMode === 'video' || storedMode === 'image')
      ? storedMode
      : ((init.wpMode === 'video' || init.wpMode === 'image') ? init.wpMode : (activeThObj.wallpaperVideo ? 'video' : 'image'));
    const rawCustomWp = localStorage.getItem(STORAGE_CUSTOM_WP);
    const validRawWp = rawCustomWp !== null && !/^blob:/i.test(rawCustomWp.trim()) ? rawCustomWp : null;
    const initWp = init.customWp && !/^blob:/i.test(String(init.customWp).trim()) ? init.customWp : '';
    const customWp = validRawWp !== null ? validRawWp : initWp;
    const rawCustomVid = localStorage.getItem(STORAGE_CUSTOM_VIDEO);
    const validRawVid = rawCustomVid !== null && !/^blob:/i.test(rawCustomVid.trim()) ? rawCustomVid : null;
    const initVid = init.customVideo && !/^blob:/i.test(String(init.customVideo).trim()) ? init.customVideo : '';
    const customVideo = validRawVid !== null ? validRawVid : initVid;
    const savedImages = getMediaLibrary('image', init, customWp);
    const savedVideos = getMediaLibrary('video', init, customVideo);
    const taskVoices = getMediaLibrary('audio', init, '');
    const taskVoiceEnabled = localStorage.getItem(STORAGE_TASK_VOICE_ENABLED) !== null
      ? localStorage.getItem(STORAGE_TASK_VOICE_ENABLED) !== 'false'
      : (init.taskVoiceEnabled !== undefined ? init.taskVoiceEnabled : true);
    const rawTaskVol = localStorage.getItem(STORAGE_TASK_VOICE_VOL) ?? init.taskVoiceVol;
    const parsedTaskVol = parseInt(rawTaskVol, 10);
    const taskVoiceVol = rawTaskVol !== undefined && rawTaskVol !== null && rawTaskVol !== '' && Number.isFinite(parsedTaskVol)
      ? Math.max(0, Math.min(100, parsedTaskVol))
      : 85;
    const customGreetings = readCustomGreetings(init);
    const userAvatar = localStorage.getItem(STORAGE_USER_AVATAR) ?? init.userAvatar ?? '';
    const agentAvatar = localStorage.getItem(STORAGE_AGENT_AVATAR) ?? init.agentAvatar ?? '';
    const rawBlur = localStorage.getItem(STORAGE_GLASS_BLUR) ?? init.glassBlur;
    const glassBlur = rawBlur !== undefined && rawBlur !== null && rawBlur !== '' ? parseInt(rawBlur, 10) : 3;
    const rawAvSize = localStorage.getItem(STORAGE_AVATAR_SIZE) ?? init.avatarSize;
    const avatarSize = rawAvSize !== undefined && rawAvSize !== null && rawAvSize !== '' ? parseInt(rawAvSize, 10) : 32;
    const rawAvRad = localStorage.getItem(STORAGE_AVATAR_RADIUS) ?? init.avatarRadius;
    const avatarRadius = rawAvRad !== undefined && rawAvRad !== null && rawAvRad !== '' ? parseInt(rawAvRad, 10) : 50;
    const bootIntro = localStorage.getItem(STORAGE_BOOT_INTRO) !== null
      ? localStorage.getItem(STORAGE_BOOT_INTRO) !== 'false'
      : (init.bootIntro !== undefined ? init.bootIntro : true);
    const sketchReveal = localStorage.getItem(STORAGE_SKETCH_REVEAL) !== null
      ? localStorage.getItem(STORAGE_SKETCH_REVEAL) !== 'false'
      : (init.sketchReveal !== undefined ? init.sketchReveal : true);
    const tawaGreeting = localStorage.getItem(STORAGE_TAWA_GREETING) !== null
      ? localStorage.getItem(STORAGE_TAWA_GREETING) !== 'false'
      : (init.tawaGreeting !== undefined ? init.tawaGreeting : true);
    const rawBootVideo = localStorage.getItem(STORAGE_BOOT_VIDEO);
    const customBootVideo = rawBootVideo !== null ? rawBootVideo : (init.customBootVideo || '');
    return {
      themeName, bubbleName, inputStyle, dimming, wpEnabled, wpMode,
      customWp, customVideo, savedImages, savedVideos,
      taskVoices, taskVoiceEnabled, taskVoiceVol, customGreetings,
      userAvatar, agentAvatar, glassBlur, avatarSize, avatarRadius,
      bootIntro, sketchReveal, tawaGreeting,
      customBootVideo
    };
  }

  function resolveMediaUrl(relOrAbs) {
    if (!relOrAbs) return '';
    const s = String(relOrAbs).trim();
    if (!s) return '';
    const base = (typeof window !== 'undefined' && window.__AGY_MEDIA_BASE_URL__)
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    const localMediaMatch = s.match(/^https?:\/\/127\.0\.0\.1:\d+\/((?:assets|user_media)\/.+)$/i);
    if (localMediaMatch) {
      return base ? `${base}/${localMediaMatch[1]}` : s;
    }
    if (/^(https?:|data:|blob:|file:)/i.test(s)) return s;
    const cleanRel = s.replace(/^\.\//, '').replace(/^\/+/, '');
    return base ? `${base}/${cleanRel}` : `./${cleanRel}`;
  }

  function getVoiceVolumeFraction(volPercent = 85) {
    const n = Number(volPercent);
    return Math.max(0, Math.min(1, (Number.isFinite(n) ? n : 85) / 100));
  }

  function sanitizeCssUrl(u) {
    return String(u || '').replace(/["\\()\r\n]/g, (ch) => encodeURIComponent(ch));
  }

  // Downscale user/agent avatar uploads to 192x192 WebP once so theme_config.json stays tiny
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function findActiveShell() {
    const all = Array.from(document.querySelectorAll('.agy-shell'));
    if (all.length <= 1) return all[0] || null;
    let best = all[0];
    let bestArea = 0;
    for (const el of all) {
      const r = el.getBoundingClientRect();
      const area = r.width * r.height;
      if (area > bestArea) {
        bestArea = area;
        best = el;
      }
    }
    return best;
  }

  // Pre-bake L-shaped header/sidebar glass blur once per theme/dimming change to avoid per-frame GPU backdrop readback
  function syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, tintBg, blurStr) {
    const shell = findActiveShell();
    if (!wpUrl) {
      if (shell) shell.style.removeProperty('--agy-l-glass-bg');
      return;
    }
    const key = `${wpUrl.slice(0, 64)}|${wpUrl.length}|${overlayRgb}|${overlayAlpha.toFixed(3)}|${tintBg}|${blurStr}`;
    window.__AGY_BLUR_CACHE__ = window.__AGY_BLUR_CACHE__ || {};
    const cached = window.__AGY_BLUR_CACHE__[key];
    if (cached) {
      if (shell) shell.style.setProperty('--agy-l-glass-bg', 'url("' + cached + '")');
      return;
    }
    const img = new Image();
    if (!/^(?:data|blob|file):/i.test(wpUrl)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const w = 640;
        const h = Math.max(180, Math.round((img.naturalHeight || 1440) * (w / (img.naturalWidth || 2560))));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const pxMatch = String(blurStr !== undefined ? blurStr : '3px').match(/(\d+(?:\.\d+)?)/);
        const scaledBlur = Math.max(0, Math.min(16, Math.round((pxMatch ? parseFloat(pxMatch[1]) : 3) * 0.75)));
        ctx.filter = scaledBlur > 0 ? `blur(${scaledBlur}px)` : 'none';
        ctx.drawImage(img, -12, -12, w + 24, h + 24);
        ctx.filter = 'none';
        ctx.fillStyle = `rgba(${overlayRgb}, ${overlayAlpha})`;
        ctx.fillRect(0, 0, w, h);
        if (tintBg) {
          ctx.fillStyle = tintBg;
          ctx.fillRect(0, 0, w, h);
        }
        const baked = canvas.toDataURL('image/webp', 0.85);
        canvas.width = 0;
        canvas.height = 0;
        const cache = window.__AGY_BLUR_CACHE__;
        if (Object.prototype.hasOwnProperty.call(cache, key)) {
          delete cache[key];
        }
        cache[key] = baked;
        const cacheKeys = Object.keys(cache);
        while (cacheKeys.length > 4) {
          delete cache[cacheKeys.shift()];
        }
        const curShell = document.querySelector('.agy-shell');
        if (curShell) curShell.style.setProperty('--agy-l-glass-bg', 'url("' + baked + '")');
      } catch (e) {}
    };
    img.src = wpUrl;
  }

  // ==================== UNIVERSAL ANIME LINE-ART TRACER (CANNY-STYLE NMS + COVER CROP + BEZIER) ====================
  function parseObjPosRatio(posStr) {
    const parts = String(posStr || '50% 50%').trim().split(/\s+/);
    const mapTok = (tok, def) => {
      if (!tok) return def;
      if (tok === 'left' || tok === 'top') return 0;
      if (tok === 'center') return 0.5;
      if (tok === 'right' || tok === 'bottom') return 1;
      if (tok.endsWith('%')) {
        const v = parseFloat(tok);
        return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : def;
      }
      return def;
    };
    return [mapTok(parts[0], 0.5), mapTok(parts[1] || parts[0], 0.5)];
  }

  function simplifyChainRDPFlat(ptsX, ptsY, count, epsSq) {
    if (count <= 3) {
      const out = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        out[i * 2] = ptsX[i];
        out[i * 2 + 1] = ptsY[i];
      }
      return out;
    }
    const keep = new Uint8Array(count);
    keep[0] = 1;
    keep[count - 1] = 1;
    const stack = [[0, count - 1]];
    while (stack.length > 0) {
      const [s, e] = stack.pop();
      if (e - s <= 1) continue;
      const ax = ptsX[s];
      const ay = ptsY[s];
      const dx = ptsX[e] - ax;
      const dy = ptsY[e] - ay;
      const lenSq = dx * dx + dy * dy;
      let maxD = 0;
      let maxI = -1;
      for (let i = s + 1; i < e; i++) {
        const px = ptsX[i] - ax;
        const py = ptsY[i] - ay;
        let dSq;
        if (lenSq < 1e-9) {
          dSq = px * px + py * py;
        } else {
          const t = Math.max(0, Math.min(1, (px * dx + py * dy) / lenSq));
          const cx = px - t * dx;
          const cy = py - t * dy;
          dSq = cx * cx + cy * cy;
        }
        if (dSq > maxD) {
          maxD = dSq;
          maxI = i;
        }
      }
      if (maxD > epsSq && maxI > s) {
        keep[maxI] = 1;
        stack.push([s, maxI], [maxI, e]);
      }
    }
    let kept = 0;
    for (let i = 0; i < count; i++) if (keep[i]) kept++;
    const out = new Float32Array(kept * 2);
    let k = 0;
    for (let i = 0; i < count; i++) {
      if (keep[i]) {
        out[k++] = ptsX[i];
        out[k++] = ptsY[i];
      }
    }
    return out;
  }

  function extractStrokesJS(mediaEl, targetW = 1280, targetH = 800, objPosStr = '50% 50%', maxStrokes = 1380) {
    const strokes = [];
    try {
      const srcW = mediaEl.videoWidth || mediaEl.naturalWidth || 0;
      const srcH = mediaEl.videoHeight || mediaEl.naturalHeight || 0;
      if (srcW > 0 && srcH > 0) {
        const viewAspect = Math.max(0.4, Math.min(3.5, targetW / Math.max(1, targetH)));
        const w = 920;
        const h = Math.max(240, Math.round(w / viewAspect));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d', { willReadFrequently: true });
        if (octx) {
          // Match exact CSS object-fit: cover + object-position crop so every contour aligns 1:1 with the video/image
          const [rx, ry] = parseObjPosRatio(objPosStr);
          const srcAspect = srcW / srcH;
          let sx = 0, sy = 0, sw = srcW, sh = srcH;
          if (srcAspect > viewAspect) {
            sw = srcH * viewAspect;
            sx = Math.max(0, (srcW - sw) * rx);
          } else if (srcAspect < viewAspect) {
            sh = srcW / viewAspect;
            sy = Math.max(0, (srcH - sh) * ry);
          }
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'medium';
          octx.drawImage(mediaEl, sx, sy, sw, sh, 0, 0, w, h);

          const data = octx.getImageData(0, 0, w, h).data;
          off.width = 0;
          off.height = 0;
          const totalPx = w * h;
          // Uint16Array scaled x8 preserves sub-unit accuracy at half the RAM of Float32Array
          const mag = new Uint16Array(totalPx);
          const dirBin = new Uint8Array(totalPx);
          let maxMag = 8;
          const rowBytes = w * 4;
          for (let y = 2; y < h - 2; y++) {
            const row = y * w;
            const rTopBase = (y - 1) * rowBytes;
            const rMidBase = y * rowBytes;
            const rBotBase = (y + 1) * rowBytes;

            let p0 = rTopBase + 4, p1 = rMidBase + 4, p2 = rBotBase + 4;
            let sR0 = data[p0] + 2 * data[p1] + data[p2], dR0 = data[p2] - data[p0];
            let sG0 = data[p0 + 1] + 2 * data[p1 + 1] + data[p2 + 1], dG0 = data[p2 + 1] - data[p0 + 1];
            let sB0 = data[p0 + 2] + 2 * data[p1 + 2] + data[p2 + 2], dB0 = data[p2 + 2] - data[p0 + 2];

            p0 += 4; p1 += 4; p2 += 4;
            let sR1 = data[p0] + 2 * data[p1] + data[p2], dR1 = data[p2] - data[p0];
            let sG1 = data[p0 + 1] + 2 * data[p1 + 1] + data[p2 + 1], dG1 = data[p2 + 1] - data[p0 + 1];
            let sB1 = data[p0 + 2] + 2 * data[p1 + 2] + data[p2 + 2], dB1 = data[p2 + 2] - data[p0 + 2];

            for (let x = 2; x < w - 2; x++) {
              const rxPos = (x + 1) * 4;
              const q0 = rTopBase + rxPos, q1 = rMidBase + rxPos, q2 = rBotBase + rxPos;
              const sR2 = data[q0] + 2 * data[q1] + data[q2], dR2 = data[q2] - data[q0];
              const sG2 = data[q0 + 1] + 2 * data[q1 + 1] + data[q2 + 1], dG2 = data[q2 + 1] - data[q0 + 1];
              const sB2 = data[q0 + 2] + 2 * data[q1 + 2] + data[q2 + 2], dB2 = data[q2 + 2] - data[q0 + 2];

              const gxR = sR2 - sR0, gyR = dR0 + 2 * dR1 + dR2;
              const gxG = sG2 - sG0, gyG = dG0 + 2 * dG1 + dG2;
              const gxB = sB2 - sB0, gyB = dB0 + 2 * dB1 + dB2;

              sR0 = sR1; sR1 = sR2; dR0 = dR1; dR1 = dR2;
              sG0 = sG1; sG1 = sG2; dG0 = dG1; dG1 = dG2;
              sB0 = sB1; sB1 = sB2; dB0 = dB1; dB1 = dB2;

              const gxL = 0.299 * gxR + 0.587 * gxG + 0.114 * gxB;
              const gyL = 0.299 * gyR + 0.587 * gyG + 0.114 * gyB;
              const gx1 = gxR - gxG;
              const gy1 = gyR - gyG;
              const gx2 = 0.5 * (gxR + gxG) - gxB;
              const gy2 = 0.5 * (gyR + gyG) - gyB;

              const lSq = gxL * gxL + gyL * gyL;
              const c1Sq = gx1 * gx1 + gy1 * gy1;
              const c2Sq = gx2 * gx2 + gy2 * gy2;
              // Stronger chroma weight preserves isoluminant anime iris boundaries (e.g. gold/pink vs white sclera)
              const m = Math.sqrt(lSq + 0.90 * (c1Sq + c2Sq));
              const mScaled = m > 8191 ? 65535 : Math.round(m * 8);
              const idx = row + x;
              mag[idx] = mScaled;
              if (mScaled > maxMag) maxMag = mScaled;

              let gx = gxL, gy = gyL;
              if (0.90 * c1Sq > lSq && c1Sq >= c2Sq) { gx = gx1; gy = gy1; }
              else if (0.90 * c2Sq > lSq && c2Sq > c1Sq) { gx = gx2; gy = gy2; }
              const ax = Math.abs(gx);
              const ay = Math.abs(gy);
              if (ax > ay * 2.414) dirBin[idx] = 0;
              else if (ay > ax * 2.414) dirBin[idx] = 2;
              else dirBin[idx] = (gx * gy >= 0) ? 1 : 3;
            }
          }

          // Canny NMS + 8x5 spatial tile peak tracking so soft foreground corners aren't drowned by global high-contrast areas
          const nms = new Uint16Array(totalPx);
          const bins = new Int32Array(128);
          const GRID_X = 8, GRID_Y = 5;
          const tileMax = new Uint16Array(GRID_X * GRID_Y);
          let nmsCount = 0;
          const margin = 3;
          const noiseFloor = 7 * 8;
          for (let y = margin; y < h - margin; y++) {
            const row = y * w;
            const ty = Math.min(GRID_Y - 1, Math.floor((y * GRID_Y) / h));
            for (let x = margin; x < w - margin; x++) {
              const i = row + x;
              const m = mag[i];
              if (m < noiseFloor) continue;
              const d = dirBin[i];
              let m1 = 0, m2 = 0;
              if (d === 0) { m1 = mag[i - 1]; m2 = mag[i + 1]; }
              else if (d === 2) { m1 = mag[i - w]; m2 = mag[i + w]; }
              else if (d === 1) { m1 = mag[i - w - 1]; m2 = mag[i + w + 1]; }
              else { m1 = mag[i - w + 1]; m2 = mag[i + w - 1]; }
              if (m >= m1 && m >= m2) {
                nms[i] = m;
                const b = Math.min(127, Math.floor((m / maxMag) * 127));
                bins[b]++;
                nmsCount++;
                const tx = Math.min(GRID_X - 1, Math.floor((x * GRID_X) / w));
                const tIdx = ty * GRID_X + tx;
                if (m > tileMax[tIdx]) tileMax[tIdx] = m;
              }
            }
          }

          let targetEdges = Math.max(140, Math.floor(nmsCount * 0.17));
          let hiBin = 22;
          for (let b = 127; b >= 1; b--) {
            targetEdges -= bins[b];
            if (targetEdges <= 0) {
              hiBin = b;
              break;
            }
          }
          const hiThresh = Math.max(20 * 8, (hiBin / 127) * maxMag);
          const loThresh = Math.max(10 * 8, hiThresh * 0.34);

          const tileSeed = new Uint16Array(GRID_X * GRID_Y);
          const tileFollow = new Uint16Array(GRID_X * GRID_Y);
          for (let ty = 0; ty < GRID_Y; ty++) {
            for (let tx = 0; tx < GRID_X; tx++) {
              const tIdx = ty * GRID_X + tx;
              const nx = (tx + 0.5) / GRID_X;
              const ny = (ty + 0.5) / GRID_Y;
              const inFocal = nx >= 0.25 && nx <= 0.75 && ny >= 0.20 && ny <= 0.78;
              const tmax = tileMax[tIdx];
              const minFloor = inFocal ? 22 * 8 : 26 * 8;
              const adaptCap = inFocal ? hiThresh * 0.30 : hiThresh * 0.34;
              const seed = tmax < minFloor ? 65535 : Math.max(minFloor, Math.min(adaptCap, tmax * 0.20));
              tileSeed[tIdx] = Math.round(seed);
              tileFollow[tIdx] = Math.max(7 * 8, Math.round(seed * 0.42));
            }
          }

          const visited = dirBin;
          visited.fill(0);
          const dirs = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
          const candidates = [];

          // Reusable flat typed scratch buffers prevent creating tens of thousands of [x, y] tuples during tracing
          const MAX_HALF = 140;
          const fwdX = new Int16Array(MAX_HALF);
          const fwdY = new Int16Array(MAX_HALF);
          const revX = new Int16Array(MAX_HALF);
          const revY = new Int16Array(MAX_HALF);
          const chainX = new Float32Array(MAX_HALF * 2 + 2);
          const chainY = new Float32Array(MAX_HALF * 2 + 2);
          const smX = new Float32Array(MAX_HALF * 2 + 2);
          const smY = new Float32Array(MAX_HALF * 2 + 2);

          function traceHalf(startX, startY, initDx, initDy, minEdge, outX, outY) {
            let cx = startX, cy = startY;
            let tanX = initDx, tanY = initDy;
            let steps = 0, energy = 0;
            while (steps < MAX_HALF) {
              let bestX = -1, bestY = -1, bestScore = -1;
              const tanLen = (tanX === 0 && tanY === 0) ? 0 : Math.hypot(tanX, tanY);
              for (let d = 0; d < 8; d++) {
                const dx = dirs[d][0];
                const dy = dirs[d][1];
                const dot = tanLen === 0 ? 1 : (dx * tanX + dy * tanY);
                // Smoothed EMA tangent keeps curved eye irises & circles continuous across 1px raster steps without U-turns
                if (tanLen > 0 && dot < -0.18 * tanLen) continue;
                const nx = cx + dx;
                const ny = cy + dy;
                if (nx < margin || nx >= w - margin || ny < margin || ny >= h - margin) continue;
                const ni = ny * w + nx;
                const nVal = nms[ni];
                if (visited[ni] || nVal < minEdge) continue;
                const align = tanLen === 0 ? 1.0 : (1.0 + 0.55 * (dot / tanLen));
                const sc = nVal * align;
                if (sc > bestScore) {
                  bestScore = sc;
                  bestX = nx;
                  bestY = ny;
                }
              }

              if (bestX < 0 && tanLen > 0) {
                const ux = Math.round(tanX / tanLen);
                const uy = Math.round(tanY / tanLen);
                const gx2 = cx + ux * 2;
                const gy2 = cy + uy * 2;
                if (gx2 >= margin && gx2 < w - margin && gy2 >= margin && gy2 < h - margin) {
                  const gi = gy2 * w + gx2;
                  if (!visited[gi] && nms[gi] >= minEdge * 0.85) {
                    bestX = gx2;
                    bestY = gy2;
                  }
                }
              }

              if (bestX < 0) break;
              const bi = bestY * w + bestX;
              visited[bi] = 1;
              outX[steps] = bestX;
              outY[steps] = bestY;
              energy += nms[bi];
              const stepX = bestX - cx;
              const stepY = bestY - cy;
              tanX = tanLen === 0 ? stepX : (tanX * 0.52 + stepX * 0.48);
              tanY = tanLen === 0 ? stepY : (tanY * 0.52 + stepY * 0.48);
              cx = bestX;
              cy = bestY;
              steps++;
            }
            return { len: steps, energy };
          }

          function collectPass(mode) {
            for (let y = margin; y < h - margin; y++) {
              const ty = Math.min(GRID_Y - 1, Math.floor((y * GRID_Y) / h));
              for (let x = margin; x < w - margin; x++) {
                const sIdx = y * w + x;
                if (visited[sIdx]) continue;
                const val = nms[sIdx];
                let seedThresh, followThresh;
                if (mode === 1) {
                  const tx = Math.min(GRID_X - 1, Math.floor((x * GRID_X) / w));
                  const tIdx = ty * GRID_X + tx;
                  seedThresh = tileSeed[tIdx];
                  followThresh = tileFollow[tIdx];
                } else if (mode === 2) {
                  seedThresh = 21 * 8;
                  followThresh = 9 * 8;
                } else {
                  seedThresh = hiThresh;
                  followThresh = loThresh;
                }
                if (val < seedThresh) continue;

                visited[sIdx] = 1;
                const fwd = traceHalf(x, y, 0, 0, followThresh, fwdX, fwdY);
                let rev = { len: 0, energy: 0 };
                if (fwd.len > 0) {
                  const initDx = x - fwdX[0];
                  const initDy = y - fwdY[0];
                  rev = traceHalf(x, y, initDx, initDy, followThresh, revX, revY);
                }

                const totalLen = rev.len + 1 + fwd.len;
                const totalEnergy = val + fwd.energy + rev.energy;
                const avgEnergy = totalEnergy / totalLen;

                // Mode 2 mines long coherent low-contrast curves (white-on-snow silhouettes, soft jawlines) while ignoring short grain
                if (mode === 2) {
                  if (totalLen < 18) continue;
                } else {
                  const crispDotFloor = Math.max(48 * 8, hiThresh * 0.50);
                  const minLen = (avgEnergy >= crispDotFloor) ? 3 : 6;
                  if (totalLen < minLen) continue;
                }

                let p = 0;
                for (let i = rev.len - 1; i >= 0; i--) { chainX[p] = revX[i]; chainY[p] = revY[i]; p++; }
                chainX[p] = x; chainY[p] = y; p++;
                for (let i = 0; i < fwd.len; i++) { chainX[p] = fwdX[i]; chainY[p] = fwdY[i]; p++; }

                smX[0] = chainX[0]; smY[0] = chainY[0];
                smX[totalLen - 1] = chainX[totalLen - 1]; smY[totalLen - 1] = chainY[totalLen - 1];
                for (let i = 1; i < totalLen - 1; i++) {
                  smX[i] = 0.25 * chainX[i - 1] + 0.5 * chainX[i] + 0.25 * chainX[i + 1];
                  smY[i] = 0.25 * chainY[i - 1] + 0.5 * chainY[i] + 0.25 * chainY[i + 1];
                }

                const flatPx = simplifyChainRDPFlat(smX, smY, totalLen, 0.68);
                const vertCount = flatPx.length / 2;
                if (vertCount < 2) continue;

                for (let i = 0; i < flatPx.length; i += 2) {
                  flatPx[i] /= w;
                  flatPx[i + 1] /= h;
                }
                const midIdx = Math.floor(vertCount / 2) * 2;
                const nx = flatPx[midIdx];
                const ny = flatPx[midIdx + 1];
                const distSq = (nx - 0.5) * (nx - 0.5) * 1.3 + (ny - 0.45) * (ny - 0.45) * 1.4;
                const gentleBias = 0.68 + 0.70 * Math.exp(-distSq / 0.22);
                const eyeFocusBoost = (nx >= 0.34 && nx <= 0.66 && ny >= 0.32 && ny <= 0.60 && totalLen <= 18) ? 1.38 : 1.0;
                flatPx.w = Math.max(0.18, Math.min(1, avgEnergy / Math.max(1, hiThresh * 1.45)));

                const cTx = Math.min(GRID_X - 1, Math.floor(nx * GRID_X));
                const cTy = Math.min(GRID_Y - 1, Math.floor(ny * GRID_Y));
                candidates.push({
                  pts: flatPx,
                  score: avgEnergy * Math.pow(totalLen, 0.72) * gentleBias * eyeFocusBoost,
                  distCenter: Math.hypot(nx - 0.5, ny - 0.43),
                  cell: cTy * GRID_X + cTx
                });
              }
            }
          }

          collectPass(0);
          collectPass(1);
          collectPass(2);

          candidates.sort((a, b) => b.score - a.score);
          const picked = [];
          const usedIdx = new Uint8Array(candidates.length);
          const cellCounts = new Int32Array(GRID_X * GRID_Y);
          const cellQuota = Math.max(12, Math.floor((maxStrokes * 0.60) / (GRID_X * GRID_Y)));

          for (let i = 0; i < candidates.length && picked.length < maxStrokes; i++) {
            const c = candidates[i];
            if (cellCounts[c.cell] < cellQuota) {
              cellCounts[c.cell]++;
              usedIdx[i] = 1;
              picked.push(c);
            }
          }
          for (let i = 0; i < candidates.length && picked.length < maxStrokes; i++) {
            if (!usedIdx[i]) picked.push(candidates[i]);
          }

          picked.sort((a, b) => a.distCenter - b.distCenter);
          for (let i = 0; i < picked.length; i++) {
            strokes.push(picked[i].pts);
          }
        }
      }
    } catch (e) {}

    if (strokes.length < 18) {
      for (let i = 0; i < 48; i++) {
        const t = i / 48;
        const bx = 0.14 + 0.72 * ((i * 37) % 100) / 100;
        const by = 0.16 + 0.68 * ((i * 53) % 100) / 100;
        const len = 0.08 + 0.14 * Math.sin(t * Math.PI);
        const ang = (i * 0.7) % Math.PI;
        const fallback = new Float32Array([
          bx, by,
          bx + Math.cos(ang) * len * 0.5, by + Math.sin(ang) * len * 0.5 - 0.03,
          bx + Math.cos(ang) * len, by + Math.sin(ang) * len
        ]);
        fallback.w = 0.65;
        strokes.push(fallback);
      }
    }
    return strokes;
  }

  function createBloomSeeds() {
    const baseRegions = [
      [54, 42], [26, 28], [74, 66], [24, 72],
      [76, 26], [46, 74], [16, 46], [84, 48]
    ];
    return baseRegions.map(([bx, by], idx) => ({
      x: Math.max(10, Math.min(90, bx + (Math.random() - 0.5) * 14)),
      y: Math.max(10, Math.min(90, by + (Math.random() - 0.5) * 14)),
      delay: idx === 0 ? 0 : idx < 3 ? 0.1 + idx * 0.1 : 0.28 + (idx - 3) * 0.08,
      speed: 0.95 + Math.random() * 0.2
    }));
  }

  function clearRevealRaf() {
    if (window.__AGY_REVEAL_RAF__) {
      cancelAnimationFrame(window.__AGY_REVEAL_RAF__);
      window.__AGY_REVEAL_RAF__ = null;
    }
    if (typeof window.__AGY_REVEAL_CLEANUP__ === 'function') {
      try { window.__AGY_REVEAL_CLEANUP__(); } catch (e) {}
      window.__AGY_REVEAL_CLEANUP__ = null;
    }
    document.querySelectorAll('.agy-shell.agy-revealing').forEach((el) => el.classList.remove('agy-revealing'));
  }

  function triggerSketchBloomReveal(instant = false) {
    clearRevealRaf();
    const st = getState();
    const layer = document.getElementById('agy-live-bg-layer');
    const mediaWrap = document.getElementById('agy-live-media-wrap');
    const canvas = document.getElementById('agy-sketch-reveal-canvas');
    const videoEl = document.getElementById('agy-live-bg-video');
    const imgEl = document.getElementById('agy-live-bg-img');
    if (!layer || !mediaWrap || !canvas) return;

    const isVideoMode = st.wpMode === 'video';
    if (!st.wpEnabled) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.display = 'none';
      layer.classList.add('agy-bg-hidden');
      return;
    }

    if (instant || !st.sketchReveal) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.display = 'none';
      mediaWrap.style.webkitMaskImage = 'none';
      mediaWrap.style.maskImage = 'none';
      layer.style.background = 'transparent';
      const hasVideo = isVideoMode && videoEl && videoEl.getAttribute('data-src');
      const hasImg = !isVideoMode && imgEl && (imgEl.getAttribute('data-src') || imgEl.src);
      if (hasVideo || hasImg) {
        layer.classList.remove('agy-bg-hidden');
        if (hasVideo && videoEl.paused && videoEl.src) {
          videoEl.play().catch(() => {});
        }
      } else {
        layer.classList.add('agy-bg-hidden');
      }
      return;
    }

    const shell = findActiveShell();
    if (shell) shell.classList.add('agy-revealing');
    layer.classList.remove('agy-bg-hidden');
    layer.style.background = '#06080e';
    canvas.style.display = 'block';
    const rect = (shell || layer).getBoundingClientRect();
    const dpr = Math.min(1.25, window.devicePixelRatio || 1);
    const cw = Math.max(320, Math.round((rect.width || window.innerWidth) * dpr));
    const ch = Math.max(240, Math.round((rect.height || window.innerHeight) * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pick live frame or static image for contour extraction with exact cover-crop matching
    const activeMedia = (isVideoMode && videoEl && videoEl.readyState >= 2)
      ? videoEl
      : (imgEl && imgEl.complete && imgEl.naturalWidth > 0 ? imgEl : null);
    const objPos = activeMedia ? (getComputedStyle(activeMedia).objectPosition || '50% 50%') : '50% 50%';
    let strokes = activeMedia ? extractStrokesJS(activeMedia, rect.width || window.innerWidth, rect.height || window.innerHeight, objPos, 1380) : extractStrokesJS({});
    const seeds = createBloomSeeds();

    let cacheCanvas = document.createElement('canvas');
    cacheCanvas.width = cw;
    cacheCanvas.height = ch;
    let cacheCtx = cacheCanvas.getContext('2d');
    if (cacheCtx) {
      cacheCtx.fillStyle = '#06080e';
      cacheCtx.fillRect(0, 0, cw, ch);
      cacheCtx.lineCap = 'round';
      cacheCtx.lineJoin = 'round';
    }
    let drawnSettled = 0;
    let fullCacheReady = false;

    window.__AGY_REVEAL_CLEANUP__ = () => {
      strokes = null;
      if (cacheCanvas) {
        cacheCanvas.width = 0;
        cacheCanvas.height = 0;
        cacheCanvas = null;
        cacheCtx = null;
      }
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas.style.display = 'none';
      }
    };

    mediaWrap.style.webkitMaskImage = 'none';
    mediaWrap.style.maskImage = 'none';
    if (isVideoMode && videoEl && videoEl.paused && videoEl.src) {
      videoEl.play().catch(() => {});
    }

    const sketchDur = 2100;
    const bloomDur = 2150;
    const start = performance.now();

    function strokeOnePath(targetCtx, pts, wFactor, isFresh) {
      if (!pts || pts.length < 4) return;
      const vertCount = pts.length >> 1;
      const alpha = isFresh ? 0.96 : (0.48 + 0.40 * wFactor);
      targetCtx.strokeStyle = isFresh ? `rgba(255, 255, 255, ${alpha})` : `rgba(232, 239, 252, ${alpha.toFixed(2)})`;
      targetCtx.lineWidth = (0.64 + 0.78 * wFactor) * dpr;
      targetCtx.beginPath();
      targetCtx.moveTo(pts[0] * cw, pts[1] * ch);
      if (vertCount === 2) {
        targetCtx.lineTo(pts[2] * cw, pts[3] * ch);
      } else {
        for (let k = 1; k < vertCount - 1; k++) {
          const xk = pts[k * 2] * cw;
          const yk = pts[k * 2 + 1] * ch;
          const mx = (xk + pts[k * 2 + 2] * cw) * 0.5;
          const my = (yk + pts[k * 2 + 3] * ch) * 0.5;
          targetCtx.quadraticCurveTo(xk, yk, mx, my);
        }
        const lastOff = (vertCount - 1) * 2;
        targetCtx.lineTo(pts[lastOff] * cw, pts[lastOff + 1] * ch);
      }
      targetCtx.stroke();
    }

    function drawStrokesProgress(p) {
      const total = strokes ? strokes.length : 0;
      const count = p >= 1 ? total : Math.max(1, Math.floor(total * p));
      if (cacheCtx && cacheCanvas) {
        if (p >= 1) {
          if (!fullCacheReady && strokes) {
            for (let i = drawnSettled; i < total; i++) {
              const pts = strokes[i];
              const wFactor = (pts && typeof pts.w === 'number') ? pts.w : 0.6;
              strokeOnePath(cacheCtx, pts, wFactor, false);
            }
            drawnSettled = total;
            fullCacheReady = true;
          }
          ctx.clearRect(0, 0, cw, ch);
          ctx.drawImage(cacheCanvas, 0, 0);
          return;
        }
        if (!strokes) return;
        const settleLimit = Math.max(0, count - 18);
        while (drawnSettled < settleLimit) {
          const pts = strokes[drawnSettled];
          const wFactor = (pts && typeof pts.w === 'number') ? pts.w : 0.6;
          strokeOnePath(cacheCtx, pts, wFactor, false);
          drawnSettled++;
        }
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(cacheCanvas, 0, 0);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = drawnSettled; i < count; i++) {
          const pts = strokes[i];
          const wFactor = (pts && typeof pts.w === 'number') ? pts.w : 0.6;
          strokeOnePath(ctx, pts, wFactor, true);
        }
        ctx.restore();
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = '#06080e';
      ctx.fillRect(0, 0, cw, ch);
      if (!strokes) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < count; i++) {
        const pts = strokes[i];
        const wFactor = (pts && typeof pts.w === 'number') ? pts.w : 0.6;
        strokeOnePath(ctx, pts, wFactor, i > count - 18);
      }
      ctx.restore();
    }

    function applySeedBloom(bp) {
      const diag = Math.hypot(cw, ch);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < seeds.length; i++) {
        const sd = seeds[i];
        const raw = (bp - sd.delay) / (1 - sd.delay);
        if (raw <= 0) continue;
        const lp = Math.min(1, raw * sd.speed);
        const eased = lp < 0.5 ? 2 * lp * lp : 1 - Math.pow(-2 * lp + 2, 2) / 2;
        const rad = eased * diag * 0.46;
        const cx = (sd.x / 100) * cw;
        const cy = (sd.y / 100) * ch;
        const g = ctx.createRadialGradient(cx, cy, Math.max(0, rad * 0.45), cx, cy, Math.max(1, rad));
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.7, 'rgba(0,0,0,0.85)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawStrokesProgress(0.01);

    function step(now) {
      const elapsed = now - start;
      if (elapsed <= sketchDur) {
        drawStrokesProgress(Math.min(1, elapsed / sketchDur));
      } else {
        const bp = Math.min(1, (elapsed - sketchDur) / bloomDur);
        drawStrokesProgress(1);
        if (fullCacheReady) strokes = null;
        applySeedBloom(bp);
      }
      if (elapsed < sketchDur + bloomDur) {
        window.__AGY_REVEAL_RAF__ = requestAnimationFrame(step);
      } else {
        window.__AGY_REVEAL_RAF__ = null;
        document.querySelectorAll('.agy-shell.agy-revealing').forEach((el) => el.classList.remove('agy-revealing'));
        if (typeof window.__AGY_REVEAL_CLEANUP__ === 'function') {
          try { window.__AGY_REVEAL_CLEANUP__(); } catch (e) {}
          window.__AGY_REVEAL_CLEANUP__ = null;
        }
        mediaWrap.style.webkitMaskImage = 'none';
        mediaWrap.style.maskImage = 'none';
        layer.style.background = 'transparent';
        const hasVideo = isVideoMode && videoEl && videoEl.getAttribute('data-src');
        const hasImg = !isVideoMode && imgEl && (imgEl.getAttribute('data-src') || imgEl.src);
        if (!hasVideo && !hasImg) {
          layer.classList.add('agy-bg-hidden');
        }
      }
    }

    window.__AGY_REVEAL_RAF__ = requestAnimationFrame(step);
  }
  window.__ANTIGRAVITY_REPLAY_REVEAL__ = () => triggerSketchBloomReveal(false);

  function scheduleRevealWhenReady(allowInstant = false) {
    window.__AGY_BOOT_FINISHED__ = true;
    const shell = findActiveShell();
    if (shell) {
      const liveLayer = document.getElementById('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== shell) {
        applyTheme();
      }
    }
    const st = getState();
    const shouldInstant = allowInstant || !st.sketchReveal;
    if (shouldInstant) {
      window.__AGY_REVEAL_DONE_ONCE__ = true;
      triggerSketchBloomReveal(true);
      return;
    }
    const vidEl = document.getElementById('agy-live-bg-video');
    const imgEl = document.getElementById('agy-live-bg-img');
    const isVideoMode = st.wpMode === 'video' && Boolean(vidEl && vidEl.getAttribute('data-src'));
    if (isVideoMode && vidEl && vidEl.readyState < 2) {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        window.__AGY_REVEAL_DONE_ONCE__ = true;
        triggerSketchBloomReveal(false);
      };
      vidEl.addEventListener('loadeddata', fire, { once: true });
      setTimeout(fire, 650);
    } else if (!isVideoMode && imgEl && imgEl.getAttribute('data-src') && !imgEl.complete) {
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        window.__AGY_REVEAL_DONE_ONCE__ = true;
        triggerSketchBloomReveal(false);
      };
      imgEl.addEventListener('load', fire, { once: true });
      setTimeout(fire, 500);
    } else {
      window.__AGY_REVEAL_DONE_ONCE__ = true;
      triggerSketchBloomReveal(false);
    }
  }

  function releaseVideoDecoder(videoEl) {
    if (!videoEl) return;
    videoEl.pause();
    videoEl.style.opacity = '0';
    videoEl.style.display = 'none';
    if (videoEl.getAttribute('src') || videoEl.getAttribute('data-src')) {
      videoEl.removeAttribute('src');
      videoEl.removeAttribute('data-src');
      videoEl.removeAttribute('poster');
      videoEl.load();
    }
  }

  function syncVideoAndRevealLayer(st, mainTheme, wpImageUrl, wpVideoUrl, isVideoMode, overlayRgb, overlayAlpha, bgPosition, blurStr) {
    const shell = findActiveShell();
    if (!shell) return;

    let layer = document.getElementById('agy-live-bg-layer');
    if (layer && (layer.tagName !== 'AGY-LIVE-BG' || layer.parentElement !== shell)) {
      layer.remove();
      layer = null;
    }
    if (!st.wpEnabled) {
      clearRevealRaf();
      releaseVideoDecoder(document.getElementById('agy-live-bg-video'));
      if (layer) layer.classList.add('agy-bg-hidden');
      return;
    }

    if (!layer) {
      layer = document.createElement('agy-live-bg');
      layer.id = 'agy-live-bg-layer';
      layer.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:hidden;background:transparent;';
      layer.innerHTML = `
        <div id="agy-live-media-wrap" style="position:absolute;inset:0;overflow:hidden;">
          <video id="agy-live-bg-video" autoplay muted loop playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;opacity:0;transition:opacity 0.3s ease;"></video>
          <img id="agy-live-bg-img" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;" />
          <div id="agy-live-scrim" style="position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 0.25s ease;"></div>
        </div>
        <canvas id="agy-sketch-reveal-canvas" style="position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;display:none;"></canvas>
      `;
      shell.insertBefore(layer, shell.firstChild);
    }

    const mediaWrap = document.getElementById('agy-live-media-wrap');
    const videoEl = document.getElementById('agy-live-bg-video');
    const imgEl = document.getElementById('agy-live-bg-img');
    const scrimEl = document.getElementById('agy-live-scrim');

    const secondaryGlowStop = mainTheme.secondaryGlow
      ? `, radial-gradient(circle at 22% 72%, ${mainTheme.secondaryGlow} 0%, transparent 55%)`
      : '';
    scrimEl.style.background = mainTheme.clearBackdrop
      ? `linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%)`
      : `radial-gradient(circle at 75% 40%, ${mainTheme.glow} 0%, transparent 65%)${secondaryGlowStop}, linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha * 0.85}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%)`;

    if (videoEl) {
      videoEl.style.objectPosition = bgPosition || 'center center';
    }
    if (imgEl) {
      imgEl.style.objectPosition = bgPosition || 'center center';
    }

    if (isVideoMode && wpVideoUrl) {
      layer.classList.remove('agy-bg-hidden');
      if (imgEl) imgEl.style.display = 'none';
      if (videoEl) {
        videoEl.style.display = 'block';
        if (!/^(?:data|blob|file):/i.test(wpVideoUrl)) {
          videoEl.crossOrigin = 'anonymous';
        } else {
          videoEl.removeAttribute('crossorigin');
        }
        if (!st.customVideo && wpImageUrl) {
          videoEl.poster = wpImageUrl;
        } else {
          videoEl.removeAttribute('poster');
        }
        const markVideoReady = () => {
          videoEl.style.opacity = '1';
          if (scrimEl) scrimEl.style.opacity = '1';
        };
        if (videoEl.readyState >= 2) {
          markVideoReady();
        }
        if (videoEl.getAttribute('data-src') !== wpVideoUrl) {
          videoEl.removeAttribute('data-fallback-tried');
          videoEl.style.opacity = '0';
          if (scrimEl) scrimEl.style.opacity = '0';
          videoEl.setAttribute('data-src', wpVideoUrl);
          videoEl.onloadeddata = () => {
            markVideoReady();
            if (!wpImageUrl || Boolean(st.customVideo)) {
              try {
                const c = document.createElement('canvas');
                c.width = 480;
                c.height = Math.max(240, Math.round(480 * ((videoEl.videoHeight || 1080) / Math.max(1, videoEl.videoWidth || 1920))));
                const gctx = c.getContext('2d');
                if (gctx) {
                  gctx.drawImage(videoEl, 0, 0, c.width, c.height);
                  const frameUrl = c.toDataURL('image/webp', 0.82);
                  syncPrebakedGlass(frameUrl, overlayRgb, overlayAlpha, mainTheme.headerBg || '', blurStr);
                }
              } catch (e) {}
            }
          };
          videoEl.onplaying = markVideoReady;
          videoEl.onerror = () => {
            const fallbackVid = resolveMediaUrl(mainTheme.wallpaperVideo || '');
            if (fallbackVid && wpVideoUrl !== fallbackVid && !videoEl.getAttribute('data-fallback-tried')) {
              videoEl.setAttribute('data-fallback-tried', '1');
              videoEl.removeAttribute('crossorigin');
              videoEl.setAttribute('data-src', fallbackVid);
              videoEl.src = fallbackVid;
              videoEl.load();
              videoEl.play().catch(() => {});
              return;
            }
            videoEl.style.opacity = '0';
            if (scrimEl) scrimEl.style.opacity = '0';
          };
          videoEl.src = wpVideoUrl;
          videoEl.load();
          videoEl.play().catch(() => {});
        } else if (videoEl.paused) {
          videoEl.play().catch(() => {});
        }
      }
      if (!window.__AGY_REVEAL_DONE_ONCE__ && (!st.bootIntro || window.__AGY_BOOT_FINISHED__)) {
        scheduleRevealWhenReady(false);
      } else if (!window.__AGY_REVEAL_RAF__ && mediaWrap) {
        mediaWrap.style.webkitMaskImage = 'none';
        mediaWrap.style.maskImage = 'none';
      }
    } else {
      if (scrimEl) scrimEl.style.opacity = '0';
      releaseVideoDecoder(videoEl);
      if (imgEl && wpImageUrl) {
        if (!/^(?:data|blob|file):/i.test(wpImageUrl)) {
          imgEl.crossOrigin = 'anonymous';
        } else {
          imgEl.removeAttribute('crossorigin');
        }
        imgEl.style.display = 'block';
        if (imgEl.getAttribute('data-src') !== wpImageUrl) {
          imgEl.setAttribute('data-src', wpImageUrl);
          imgEl.src = wpImageUrl;
        }
      }
      if (!window.__AGY_REVEAL_DONE_ONCE__ && (!st.bootIntro || window.__AGY_BOOT_FINISHED__)) {
        scheduleRevealWhenReady(false);
      } else if (!window.__AGY_REVEAL_RAF__) {
        if (wpImageUrl) {
          layer.classList.remove('agy-bg-hidden');
        } else {
          layer.classList.add('agy-bg-hidden');
        }
      }
    }
  }

  // ==================== MONOCHROME STARFIELD BOOT HUD + ARISU-TAWA VOICE ====================
  function clearBootTimers() {
    if (Array.isArray(window.__AGY_BOOT_TIMERS__)) {
      window.__AGY_BOOT_TIMERS__.forEach((id) => clearTimeout(id));
    }
    window.__AGY_BOOT_TIMERS__ = [];
    if (window.__AGY_BOOT_CLOCK__) {
      clearInterval(window.__AGY_BOOT_CLOCK__);
      window.__AGY_BOOT_CLOCK__ = null;
    }
    if (window.__AGY_BOOT_HEX__) {
      clearInterval(window.__AGY_BOOT_HEX__);
      window.__AGY_BOOT_HEX__ = null;
    }
    if (window.__AGY_BOOT_KEYDOWN__) {
      window.removeEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
      window.__AGY_BOOT_KEYDOWN__ = null;
    }
  }

  function disposeBootAudioEl(audio) {
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
    } catch (e) {}
  }

  function stopBootAudio() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function teardownBootOverlay() {
    clearBootTimers();
    stopBootAudio();
    const bv = document.getElementById('agy-boot-video-bg');
    if (bv) {
      try {
        bv.pause();
        bv.removeAttribute('src');
        bv.load();
        bv.remove();
      } catch (_) {}
    }
    const ov = document.getElementById('agy-boot-overlay');
    if (ov) ov.remove();
    const fl = document.getElementById('agy-flash-curtain');
    if (fl) fl.remove();
    const st = document.getElementById('agy-boot-styles');
    if (st) st.remove();
  }

  function mountBootSequence(forceReplay = false) {
    const st = getState();
    if (!forceReplay && (!st.bootIntro || window.__AGY_BOOT_PLAYED__)) {
      return;
    }
    window.__AGY_BOOT_PLAYED__ = true;
    teardownBootOverlay();

    const bootVideoRaw = st.customBootVideo || '';
    const bootVideoUrl = bootVideoRaw ? resolveMediaUrl(bootVideoRaw) : '';
    const starfieldUrl = sanitizeCssUrl(BOOT_ASSETS.starfieldBg || resolveMediaUrl('assets/starfield-boot-bg.jpg'));
    const iconColorUrl = BOOT_ASSETS.agyColorIcon || resolveMediaUrl('assets/agy-icon-color.png');
    const daiCanhKiemTranUrl = sanitizeCssUrl(BOOT_ASSETS.daiCanhKiemTran || resolveMediaUrl('assets/dai_canh_kiem_tran.jpg'));
    const swordArraySvgHtml = /*__SWORD_SVG_PLACEHOLDER__*/"";
    const splashBambooCfg = (typeof THEMES !== 'undefined' && THEMES['Phàm Nhân Tu Tiên']) || {};
    const activeThemeCfg = (typeof THEMES !== 'undefined' && THEMES[st.themeName]) || {};
    const activeBubbleCfg = (typeof THEMES !== 'undefined' && THEMES[st.bubbleName]) || {};
    const lightning3dSrc = activeThemeCfg.lightning3dPng || activeBubbleCfg.lightning3dPng || splashBambooCfg.lightning3dPng || '';
    const swordFormationSrc = activeThemeCfg.swordFormationPng || activeBubbleCfg.swordFormationPng || splashBambooCfg.swordFormationPng || '';

    const bootStyle = document.createElement('style');
    bootStyle.id = 'agy-boot-styles';
    bootStyle.textContent = `
      #agy-boot-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        background: #000000;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 30px;
        font-family: ui-monospace, 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace;
        color: #f4f4f5;
        overflow: hidden;
        transition: background-color 0.6s ease, opacity 0.65s ease;
        user-select: none;
      }
      #agy-boot-overlay.hud-mode { background: #050507; }
      #agy-boot-overlay.done { opacity: 0; pointer-events: none; }
      #agy-boot-overlay.done.instant { display: none; transition: none; }

      #agy-boot-overlay .agy-boot-video-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 1;
        opacity: 1;
        filter: brightness(0.72) contrast(1.08) !important;
        pointer-events: none;
        animation: agyKenBurnsSlow 24s ease-out forwards;
      }

      #agy-boot-overlay .agy-boot-starfield {
        position: absolute;
        inset: -8px;
        z-index: 0;
        background: url("${starfieldUrl}") center center / cover no-repeat;
        filter: brightness(0.72) contrast(1.08) !important;
        opacity: 0;
        transition: opacity 0.85s ease;
        pointer-events: none;
        animation: agyKenBurnsSlow 24s ease-out forwards;
      }
      @keyframes agyKenBurnsSlow {
        from { transform: scale(1); }
        to { transform: scale(1.05); }
      }
      #agy-boot-overlay.hud-mode .agy-boot-starfield { opacity: 0.55; }
      #agy-boot-overlay .agy-boot-vignette {
        position: absolute;
        inset: 0;
        z-index: 2;
        background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.18) 25%, rgba(0,0,0,0.72) 100%);
        opacity: 0;
        transition: opacity 0.85s ease;
        pointer-events: none;
      }
      #agy-boot-overlay.hud-mode .agy-boot-vignette { opacity: 0.72; }
      #agy-boot-overlay .agy-splash-sheen {
        position: absolute;
        inset: -30%;
        z-index: 3;
        pointer-events: none;
        transform: translateX(-85%);
        background: linear-gradient(112deg, transparent 38%, rgba(255,255,255,0.06) 48%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.05) 52%, transparent 62%);
      }
      #agy-boot-overlay .agy-splash-sheen.run { animation: agyDiagSheen 1.25s cubic-bezier(0.25,0.1,0.25,1) forwards; }
      @keyframes agyDiagSheen { from { transform: translateX(-85%); } to { transform: translateX(85%); } }

      #agy-boot-overlay .agy-hud-scanline {
        position: absolute; left: 0; right: 0; height: 46px; z-index: 4; pointer-events: none; opacity: 0;
        background: linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent);
      }
      #agy-boot-overlay .agy-hud-scanline.sweep { animation: agyHudScan 0.85s ease-out forwards; }
      @keyframes agyHudScan {
        0% { top: 8%; opacity: 0; }
        25% { opacity: 1; }
        100% { top: 92%; opacity: 0; }
      }

      #agy-flash-curtain {
        position: fixed;
        inset: 0;
        z-index: 2147483001;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(circle at 82% 85%, rgba(255,255,255,0.96) 0%, rgba(212,212,216,0.78) 48%, rgba(161,161,170,0.55) 100%);
      }
      #agy-flash-curtain.burst { animation: agyFlashBurst 1.15s cubic-bezier(0.22,1,0.36,1) forwards; }
      @keyframes agyFlashBurst { 0% { opacity: 0; } 28% { opacity: 0.92; } 100% { opacity: 0; } }

      #agy-boot-overlay .agy-boot-header,
      #agy-boot-overlay .agy-boot-footer {
        position: relative; z-index: 5; display: flex; justify-content: space-between;
        font-size: 10.5px; letter-spacing: 0.14em; color: #e4e4e7; opacity: 0; transition: opacity 0.45s ease;
        text-shadow: 0 2px 8px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.95);
      }
      #agy-boot-overlay .agy-boot-header { align-items: flex-start; }
      #agy-boot-overlay .agy-boot-footer { align-items: center; padding-bottom: 18px; }
      #agy-boot-overlay #agy-boot-status-bottom {
        position: absolute; left: 50%; transform: translateX(-50%);
        text-align: center; white-space: nowrap; pointer-events: none;
      }
      #agy-boot-overlay.hud-mode .agy-boot-header,
      #agy-boot-overlay.hud-mode .agy-boot-footer { opacity: 1; }

      #agy-boot-overlay .agy-boot-brand { display: flex; flex-direction: column; gap: 3px; }
      #agy-boot-overlay .agy-boot-brand strong {
        font-size: 14px; color: #ffffff; letter-spacing: 0.16em;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-weight: 700;
        text-shadow: 0 2px 10px rgba(0,0,0,0.95), 0 0 16px rgba(34,197,94,0.3);
      }
      #agy-boot-overlay .agy-boot-brand .sub-line { font-size: 9px; color: #a1a1aa; letter-spacing: 0.22em; text-shadow: 0 1px 6px rgba(0,0,0,0.9); }
      #agy-boot-overlay .agy-boot-rev { margin-top: 10px; font-size: 9.5px; color: #d4d4d8; display: flex; align-items: center; gap: 8px; text-shadow: 0 1px 6px rgba(0,0,0,0.9); }
      #agy-boot-overlay .agy-boot-rev .blue-rev { color: #60a5fa; text-shadow: 0 0 10px rgba(96,165,250,0.5); }

      #agy-boot-overlay .agy-boot-skip {
        cursor: pointer; background: transparent; border: none; color: #e4e4e7;
        padding: 4px 8px; font-family: inherit; font-size: 10.5px; letter-spacing: 0.16em; transition: color 0.15s ease;
        text-shadow: 0 1px 6px rgba(0,0,0,0.9);
      }
      #agy-boot-overlay .agy-boot-skip:hover { color: #ffffff; text-shadow: 0 0 8px rgba(255,255,255,0.8); }

      #agy-boot-overlay .agy-boot-stage-wrap {
        position: relative; z-index: 5; flex: 1; display: flex; align-items: center; justify-content: center;
      }
      #agy-boot-overlay .agy-boot-stage {
        display: none; flex-direction: column; align-items: center; text-align: center; max-width: 560px; width: 100%;
      }
      #agy-boot-overlay .agy-boot-stage.active { display: flex; }

      #agy-boot-overlay .agy-stagger-char {
        display: inline-block; opacity: 0; transform: translateY(2px); filter: blur(1.5px);
        animation: agyCharFadeIn 0.24s cubic-bezier(0.22,1,0.36,1) forwards;
      }
      #agy-boot-overlay .agy-stagger-space { display: inline-block; width: 0.32em; }
      @keyframes agyCharFadeIn { to { opacity: 1; transform: translateY(0); filter: blur(0); } }
      #agy-boot-overlay .wipe-out { opacity: 0; transition: opacity 0.28s ease; }
      #agy-boot-overlay .stage-fade-out { opacity: 0 !important; transform: scale(1.06); transition: opacity 0.58s ease, transform 0.58s cubic-bezier(0.22,1,0.36,1); }
      #agy-boot-overlay .agy-welcome-reveal { opacity: 0; transform: translateY(6px); animation: agyWelcomeIn 0.48s cubic-bezier(0.22,1,0.36,1) forwards; }
      @keyframes agyWelcomeIn { to { opacity: 1; transform: translateY(0); } }

      #agy-boot-overlay .agy-splash-logo {
        width: 68px; height: 68px; object-fit: contain; margin-bottom: 16px; opacity: 0;
        filter: sepia(0.85) saturate(3.5) hue-rotate(5deg) drop-shadow(0 0 22px rgba(245,158,11,0.65));
        animation: agySplashFade 2.5s ease forwards;
      }
      #agy-boot-overlay .agy-splash-wordmark {
        font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; font-weight: 700; letter-spacing: 0.42em;
        color: #ffffff; margin-bottom: 5px; opacity: 0; animation: agySplashFade 2.5s ease 0.15s forwards;
      }
      @keyframes agySplashFade {
        0% { opacity: 0; transform: scale(0.95); }
        20% { opacity: 1; transform: scale(1); }
        76% { opacity: 1; }
        100% { opacity: 0; }
      }

      #agy-boot-overlay .agy-hud-title {
        font-family: 'Segoe UI', system-ui, sans-serif; font-size: 26px; font-weight: 600; letter-spacing: 0.22em; color: #ffffff;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important;
      }
      #agy-boot-overlay .agy-hud-subtitle {
        font-size: 10.5px; letter-spacing: 0.38em; color: #e4e4e7; margin-bottom: 30px;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important;
      }
      #agy-boot-overlay .agy-hud-btn {
        overflow: visible;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        color: #f4f4f5;
        font-family: inherit; font-size: 11px; font-weight: 600; letter-spacing: 0.2em;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important;
      }
      #agy-boot-overlay .agy-cta-trigger {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 10px 24px;
        cursor: pointer;
        pointer-events: auto;
        user-select: none;
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), letter-spacing 260ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms ease, filter 220ms ease;
      }
      #agy-boot-overlay .agy-cta-trigger > span { position: relative; z-index: 1; }
      #agy-boot-overlay .agy-cta-trigger .agy-cta-star {
        display: inline-block;
        margin: 0 6px;
        transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      #agy-boot-overlay .agy-cta-trigger::after {
        content: '';
        position: absolute;
        left: 12%;
        right: 12%;
        bottom: 2px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(253, 224, 71, 0.85), rgba(94, 234, 212, 0.85), transparent);
        transform: scaleX(0);
        transform-origin: center;
        transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
      }
      #agy-boot-overlay .agy-cta-trigger:hover {
        color: #fef08a !important;
        letter-spacing: 0.21em !important;
        text-shadow: 0 2px 8px #000, 0 0 18px rgba(250, 204, 21, 0.65), 0 0 32px rgba(52, 245, 197, 0.45) !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
      }
      #agy-boot-overlay .agy-cta-trigger:hover::after {
        transform: scaleX(1);
      }
      #agy-boot-overlay .agy-cta-trigger:hover .agy-cta-star {
        transform: rotate(45deg);
      }
      #agy-boot-overlay .agy-cta-trigger:active {
        transform: translateY(2.5px) scale(0.97) !important;
        transition-duration: 85ms !important;
        filter: brightness(1.35) !important;
      }
      #agy-boot-overlay .agy-hud-hint {
        margin-top: 12px; font-size: 9.5px; color: #d4d4d8; letter-spacing: 0.14em;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important;
      }

      #agy-boot-overlay .agy-id-table {
        width: 356px; padding: 14px 20px; margin-bottom: 22px; display: flex; flex-direction: column; gap: 8px; font-size: 10.5px;
        background: transparent !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        border: 1px solid rgba(255,255,255,0.22);
        border-radius: 8px;
        box-shadow: none !important;
      }
      #agy-boot-overlay .agy-id-row { display: flex; justify-content: space-between; align-items: center; gap: 14px; white-space: nowrap; }
      #agy-boot-overlay .agy-id-row span:first-child { color: #a1a1aa; letter-spacing: 0.14em; text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important; }
      #agy-boot-overlay .agy-id-row span:last-child { color: #f4f4f5; font-weight: 600; letter-spacing: 0.16em; text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important; }

      #agy-boot-overlay .agy-icon-morph-box { position: relative; width: 112px; height: 112px; margin: 8px 0 14px; display: flex; align-items: center; justify-content: center; }
      #agy-boot-overlay .agy-icon-outline-svg { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity 0.45s ease; }
      #agy-boot-overlay .agy-icon-outline-svg.fade-stroke { opacity: 0; }
      #agy-boot-overlay .agy-icon-outline-path { fill: none; stroke: url(#agyBootStrokeGrad); stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 6px rgba(255,255,255,0.28)); }
      #agy-boot-overlay .agy-icon-outline-path.trace { animation: agyTraceOutline 1.25s cubic-bezier(0.35,0.05,0.25,1) forwards; }
      @keyframes agyTraceOutline { to { stroke-dashoffset: 0; } }
      #agy-boot-overlay .agy-icon-color-fill {
        position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: fill;
        clip-path: inset(85% 0 0 0); opacity: 0;
        transition: clip-path 1.15s cubic-bezier(0.35,0.05,0.25,1), opacity 0.12s ease, filter 0.45s ease;
      }
      #agy-boot-overlay .agy-icon-color-fill.filled {
        clip-path: inset(13% 0 0 0);
        opacity: 1;
        filter: sepia(0.85) saturate(3.5) hue-rotate(5deg) drop-shadow(0 0 18px rgba(245,158,11,0.7));
      }

      #agy-boot-overlay .agy-lightning-3d {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 56% center;
        z-index: 3;
        pointer-events: none;
        user-select: none;
        mix-blend-mode: screen;
        opacity: 0;
        transition: opacity 0.32s ease-out;
        will-change: opacity, transform;
      }
      #agy-boot-overlay .agy-lightning-3d.active {
        opacity: 0.88;
        animation: agyLightning3dStrike 1.85s ease-out forwards;
      }
      @keyframes agyLightning3dStrike {
        0% { opacity: 0; transform: scale(1.03); filter: brightness(1.3); }
        12% { opacity: 0.96; transform: scale(1); filter: brightness(1.22); }
        28% { opacity: 0.72; filter: brightness(1.02); }
        46% { opacity: 0.92; filter: brightness(1.15); }
        100% { opacity: 0.88; transform: scale(1); filter: brightness(1.04); }
      }
      #agy-boot-overlay.shake {
        animation: agyScreenShake 0.4s ease-out;
      }
      @keyframes agyScreenShake {
        0%, 100% { transform: translate(0, 0); }
        20% { transform: translate(-4px, 2px); }
        40% { transform: translate(4px, -3px); }
        60% { transform: translate(-3px, -1px); }
        80% { transform: translate(2px, 2px); }
      }

      #agy-boot-overlay .agy-dot-grid-small { font-size: 10px; letter-spacing: 0.48em; color: #52525b; line-height: 1.8; }
      #agy-boot-overlay .agy-hex-column {
        position: absolute; right: 36px; top: 50%; transform: translateY(-50%); font-size: 9.5px; line-height: 1.85;
        color: rgba(255,255,255,0.24); letter-spacing: 0.16em; text-align: right; pointer-events: none; opacity: 0; transition: opacity 0.3s ease;
      }
      #agy-boot-overlay .agy-hex-column.visible { opacity: 1; }

      #agy-boot-overlay .agy-sword-array-stage {
        position: relative;
        width: min(540px, 72vh);
        height: min(540px, 72vh);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #agy-boot-overlay .agy-sword-formation-3d {
        position: relative;
        z-index: 2;
        width: 100%;
        height: 100%;
        object-fit: contain;
        pointer-events: none;
        user-select: none;
        opacity: 0.88;
        mix-blend-mode: screen;
        will-change: transform;
        transform-origin: 50% 50%;
        animation: agySwordFormationSpin 28s linear infinite;
      }
      @keyframes agySwordFormationSpin {
        from { transform: rotate(0deg) translateZ(0); }
        to { transform: rotate(360deg) translateZ(0); }
      }
      #agy-boot-overlay .agy-sword-halo-glow {
        position: absolute;
        inset: -20px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(34,197,94,0.25) 0%, rgba(234,179,8,0.16) 45%, transparent 72%);
        pointer-events: none;
        animation: agyPulseGlow 3s ease-in-out infinite alternate;
      }
      @keyframes agyPulseGlow {
        from { transform: scale(0.96); opacity: 0.65; }
        to { transform: scale(1.04); opacity: 1; }
      }
      #agy-boot-overlay .agy-sword-array-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        filter: drop-shadow(0 0 16px rgba(34, 197, 94, 0.55)) drop-shadow(0 0 32px rgba(234, 179, 8, 0.35));
      }
      #agy-boot-overlay .agy-sword-orbit-cw {
        transform-origin: 260px 260px;
        animation: agySpinCW 32s linear infinite;
      }
      #agy-boot-overlay .agy-sword-silk-ccw {
        transform-origin: 260px 260px;
        animation: agySpinCCW 18s linear infinite;
      }
      #agy-boot-overlay .agy-sword-core-cw {
        transform-origin: 260px 260px;
        animation: agySpinCW 12s linear infinite;
      }
      @keyframes agySpinCW { to { transform: rotate(360deg); } }
      @keyframes agySpinCCW { to { transform: rotate(-360deg); } }

      #agy-boot-overlay .agy-sword-center-badge {
        position: relative;
        z-index: 6;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 24px 38px;
        background: radial-gradient(circle at center, rgba(4,9,7,0.85) 0%, rgba(4,9,7,0.55) 60%, transparent 100%);
        border-radius: 50%;
      }
      #agy-boot-overlay .agy-sword-badge-tag {
        font-size: 10px;
        letter-spacing: 0.32em;
        color: #facc15;
        font-weight: 700;
        margin-bottom: 6px;
        text-shadow: 0 0 12px rgba(250, 204, 21, 0.95), 0 2px 6px #000000;
      }
      #agy-boot-overlay .agy-hud-title.sword-title {
        font-size: 24px;
        font-weight: 800;
        letter-spacing: 0.22em;
        color: #ffffff;
        margin-bottom: 6px;
        text-shadow: 0 0 16px rgba(250, 204, 21, 0.8), 0 0 28px rgba(74, 222, 128, 0.6), 0 2px 8px #000000;
      }
      #agy-boot-overlay .agy-hud-subtitle.sword-sub {
        font-size: 11px;
        letter-spacing: 0.28em;
        color: #86efac;
        font-weight: 600;
        margin-bottom: 0;
        text-shadow: 0 0 10px rgba(74, 222, 128, 0.9), 0 1px 6px #000000;
      }

      #agy-boot-overlay .agy-welcome-eyebrow {
        font-size: 16px; font-weight: 700; letter-spacing: 0.26em; color: #f4f4f5; margin-bottom: 12px;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(0, 0, 0, 0.85) !important;
      }
      #agy-boot-overlay .agy-welcome-solid-box {
        background: transparent !important;
        color: #fef08a;
        padding: 10px 24px;
        border: none !important;
        border-radius: 0;
        font-family: ui-monospace, 'JetBrains Mono', 'Segoe UI', sans-serif;
        font-size: 18px;
        font-weight: 800;
        letter-spacing: 0.28em;
        margin-bottom: 22px;
        box-shadow: none !important;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 1), 0 0 18px rgba(0, 0, 0, 0.95), 0 0 32px rgba(245, 158, 11, 0.45) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      #agy-boot-overlay .agy-welcome-flare-wrap { position: relative; width: 260px; height: 58px; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; }
      #agy-boot-overlay .agy-welcome-flare-wrap img {
        width: 46px; height: 46px; object-fit: contain; position: relative; z-index: 2;
        filter: sepia(0.85) saturate(3.5) hue-rotate(5deg) drop-shadow(0 0 16px rgba(245,158,11,0.65));
      }

      #agy-boot-overlay .agy-bottom-progress-track {
        position: absolute; left: 50%; transform: translateX(-50%); width: 33.33vw; max-width: 440px;
        bottom: 4px; height: 2px; background: rgba(255,255,255,0.12);
      }
      #agy-boot-overlay .agy-bottom-progress-bar { width: 0%; height: 100%; background: #ffffff; transition: width 0.55s cubic-bezier(0.22,1,0.36,1); }
      #agy-boot-overlay .agy-eq-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 11px; margin-right: 10px; }
      #agy-boot-overlay .agy-eq-bars span { width: 2px; background: #60a5fa; animation: agyEqPulse 0.9s ease-in-out infinite alternate; }
      #agy-boot-overlay .agy-eq-bars span:nth-child(2) { animation-delay: 0.2s; }
      #agy-boot-overlay .agy-eq-bars span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes agyEqPulse { from { height: 3px; opacity: 0.45; } to { height: 11px; opacity: 1; } }
    `;
    document.head.appendChild(bootStyle);

    const flashCurtain = document.createElement('div');
    flashCurtain.id = 'agy-flash-curtain';
    document.body.appendChild(flashCurtain);

    const overlay = document.createElement('section');
    overlay.id = 'agy-boot-overlay';
    overlay.setAttribute('aria-label', 'Boot Sequence');
    overlay.innerHTML = `
      ${bootVideoUrl ? `<video class="agy-boot-video-bg" id="agy-boot-video-bg" autoplay loop muted playsinline src="${bootVideoUrl}"></video>` : ''}
      <div class="agy-boot-starfield"></div>
      <div class="agy-boot-vignette"></div>
      <div class="agy-splash-sheen" id="agy-splash-sheen"></div>
      <div class="agy-hud-scanline" id="agy-hud-scanline"></div>

      <header class="agy-boot-header">
        <div class="agy-boot-brand">
          <strong>LẠC VÂN TIÊN PHỦ</strong>
          <span class="sub-line">THANH TRÚC KIẾM CÁC • ĐỘNG PHỦ KHỞI NGUYÊN</span>
          <div class="agy-boot-rev">
            <span>BẢO TỌA PHONG TỎA</span>
            <span>•</span>
            <span class="blue-rev" id="agy-hud-clock">CHU THIÊN LINH KHÍ 00:00:00</span>
          </div>
        </div>
        <button class="agy-boot-skip" id="agy-boot-skip" type="button" title="Nhấn Esc để bỏ qua intro">PHONG LÔI ĐỘN ▸</button>
      </header>

      <div class="agy-boot-stage-wrap">
        <div class="agy-boot-stage active" id="agy-stage-0">
          <img class="agy-splash-logo" id="agy-splash-logo" src="${iconColorUrl}" alt="Lạc Vân Tông" />
          <div class="agy-splash-wordmark agy-cta-trigger" id="agy-btn-splash" role="button" tabindex="0">LẠC VÂN TÔNG</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-1">
          <div style="margin-bottom:6px"><span class="agy-hud-title" data-stagger="26">KHAI MỞ HỘ PHÁP CẤM CHẾ</span></div>
          <div class="agy-hud-subtitle" data-stagger="14">CẤM CHẾ ĐẠI TRẬN PHONG TỎA ĐỘNG PHỦ</div>
          <button class="agy-hud-btn agy-cta-trigger" id="agy-btn-grant" type="button">
            <span>RÓT VÀO LINH LỰC <span class="agy-cta-star">✦</span> DẪN KHÍ PHÁ TRẬN</span>
          </button>
          <div class="agy-hud-hint">Nhấn Enter / Space để dẫn khí khai mở đại trận</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-2">
          <div style="margin-bottom:6px"><span class="agy-hud-title" data-stagger="26">GIÁM ĐỊNH THÂN PHẬN TU SĨ</span></div>
          <div class="agy-hud-subtitle" data-stagger="14">ĐỐI CHIẾU THẦN THỨC • TIẾN VÀO LẠC VÂN TIÊN PHỦ</div>
          <div class="agy-id-table">
            <div class="agy-id-row"><span>ĐẠO HIỆU</span><span>Hàn Lập</span></div>
            <div class="agy-id-row"><span>CẢNH GIỚI</span><span>Nguyên Anh Hậu Kỳ</span></div>
            <div class="agy-id-row"><span>PHÁP BẢO</span><span>Thanh Trúc Phong Vân Kiếm</span></div>
          </div>
          <button class="agy-hud-btn agy-cta-trigger" id="agy-btn-confirm" type="button">
            <span>KHẮC SÂU HỒN ẤN <span class="agy-cta-star">✦</span> TIẾN VÀO ĐỘNG PHỦ</span>
          </button>
          <div class="agy-hud-hint">Nhấn Enter / Space để ngưng tụ thần thức</div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-morph">
          <div style="margin-bottom:6px"><span class="agy-hud-title" id="agy-morph-title" data-stagger="16">VẬN HÀNH ĐẠI DIỄN QUYẾT</span></div>
          <div class="agy-hud-subtitle" id="agy-morph-sub" data-stagger="10" style="margin-bottom:10px">CHU THIÊN TỤ KHÍ • THẦN THỨC HÓA HÌNH</div>
          <div class="agy-icon-morph-box">
            <svg class="agy-icon-outline-svg" id="agy-icon-outline-svg" viewBox="0 0 256 256">
              <defs>
                <linearGradient id="agyBootStrokeGrad" x1="10%" y1="90%" x2="88%" y2="12%">
                  <stop offset="0%" stop-color="#10b981" />
                  <stop offset="30%" stop-color="#22c55e" />
                  <stop offset="65%" stop-color="#eab308" />
                  <stop offset="85%" stop-color="#f59e0b" />
                  <stop offset="100%" stop-color="#10b981" />
                </linearGradient>
              </defs>
              <path
                id="agy-boot-outline-path"
                class="agy-icon-outline-path"
                d="M 116.50,42.00 Q 111.00,44.00 105.00,49.50 Q 99.00,55.00 94.00,64.00 Q 89.00,73.00 74.50,119.50 Q 60.00,166.00 53.50,178.00 Q 47.00,190.00 40.00,198.00 Q 33.00,206.00 32.50,209.00 Q 32.00,212.00 34.00,213.50 Q 36.00,215.00 39.00,215.00 Q 42.00,215.00 49.00,211.00 Q 56.00,207.00 64.50,198.00 Q 73.00,189.00 82.50,173.00 Q 92.00,157.00 98.00,149.50 Q 104.00,142.00 110.00,138.50 Q 116.00,135.00 125.50,134.50 Q 135.00,134.00 141.50,137.00 Q 148.00,140.00 152.50,144.50 Q 157.00,149.00 169.00,168.50 Q 181.00,188.00 187.50,195.50 Q 194.00,203.00 200.50,208.00 Q 207.00,213.00 210.00,214.00 Q 213.00,215.00 216.50,214.50 Q 220.00,214.00 221.00,213.00 Q 222.00,212.00 221.50,208.50 Q 221.00,205.00 212.00,194.00 Q 203.00,183.00 197.00,170.00 Q 191.00,157.00 182.50,127.00 Q 174.00,97.00 166.50,78.50 Q 159.00,60.00 153.50,53.50 Q 148.00,47.00 144.00,44.50 Q 140.00,42.00 131.00,41.00 Q 122.00,40.00 116.50,42.00 Z"
              />
            </svg>
            <img id="agy-boot-color-fill" class="agy-icon-color-fill" src="${iconColorUrl}" alt="Phàm Nhân Tu Tiên" />
          </div>
        </div>

        <div class="agy-boot-stage" id="agy-stage-4">
          <div class="agy-welcome-eyebrow" data-stagger="28">CẤM CHẾ HOÀN TOÀN KHAI MỞ</div>
          <div class="agy-welcome-solid-box agy-welcome-reveal agy-cta-trigger" id="agy-btn-welcome" role="button" tabindex="0" style="animation-delay:240ms">LẠC VÂN TIÊN PHỦ</div>
          <div class="agy-welcome-flare-wrap agy-welcome-reveal" style="animation-delay:360ms">
            <img src="${iconColorUrl}" alt="Phàm Nhân Tu Tiên" />
          </div>
        </div>
      </div>

      <div class="agy-hex-column" id="agy-hex-column"></div>

      <footer class="agy-boot-footer">
        <div style="display:flex;align-items:center">
          <div class="agy-eq-bars"><span></span><span></span><span></span></div>
          <span id="agy-boot-step-label">[ 01 / 04 ] KHAI MỞ CẤM CHẾ</span>
        </div>
        <span id="agy-boot-status-bottom">CHỜ DẪN KHÍ NHẬP TRẬN</span>
        <span>HỒN ẤN : ĐÃ ĐỊNH</span>
        <div class="agy-bottom-progress-track">
          <div class="agy-bottom-progress-bar" id="agy-bottom-progress"></div>
        </div>
      </footer>
    `;
    document.body.appendChild(overlay);

    const splashSheen = document.getElementById('agy-splash-sheen');
    const hudScanline = document.getElementById('agy-hud-scanline');
    const stepLabel = document.getElementById('agy-boot-step-label');
    const statusBottom = document.getElementById('agy-boot-status-bottom');
    const bottomProgress = document.getElementById('agy-bottom-progress');
    const hexColumn = document.getElementById('agy-hex-column');
    const hudClock = document.getElementById('agy-hud-clock');
    const morphTitle = document.getElementById('agy-morph-title');
    const morphSub = document.getElementById('agy-morph-sub');
    const iconOutlineSvg = document.getElementById('agy-icon-outline-svg');
    const outlinePath = document.getElementById('agy-boot-outline-path');
    const colorFillImg = document.getElementById('agy-boot-color-fill');
    const outlineTotalLen = Math.ceil(outlinePath.getTotalLength() || 673);
    outlinePath.style.strokeDasharray = `${outlineTotalLen}`;
    outlinePath.style.strokeDashoffset = `${outlineTotalLen}`;

    let currentStage = 0;
    let bootActx = null;
    const bootStartMs = performance.now();

    function playClickSfx(freq = 640, dur = 0.06, vol = 0.045) {
      try {
        bootActx = bootActx || new (window.AudioContext || window.webkitAudioContext)();
        if (bootActx.state === 'suspended') bootActx.resume();
        const osc = bootActx.createOscillator();
        const g = bootActx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, bootActx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, bootActx.currentTime + dur);
        g.gain.setValueAtTime(vol, bootActx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, bootActx.currentTime + dur);
        osc.connect(g);
        g.connect(bootActx.destination);
        osc.start();
        osc.stop(bootActx.currentTime + dur);
      } catch (e) {}
    }

    function playChimeSfx() {
      try {
        bootActx = bootActx || new (window.AudioContext || window.webkitAudioContext)();
        if (bootActx.state === 'suspended') bootActx.resume();
        const now = bootActx.currentTime;
        [432, 864, 1296].forEach((f, idx) => {
          const osc = bootActx.createOscillator();
          const g = bootActx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, now);
          const v = 0.04 / (idx + 1);
          g.gain.setValueAtTime(v, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8 + idx * 0.2);
          osc.connect(g);
          g.connect(bootActx.destination);
          osc.start(now);
          osc.stop(now + 1.2);
        });
      } catch (e) {}
    }

    function playThunderSfx() {
      try {
        bootActx = bootActx || new (window.AudioContext || window.webkitAudioContext)();
        if (bootActx.state === 'suspended') bootActx.resume();
        const now = bootActx.currentTime;
        const osc = bootActx.createOscillator();
        const g = bootActx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g);
        g.connect(bootActx.destination);
        osc.start(now);
        osc.stop(now + 0.45);
      } catch (e) {}
    }

    function playSwordChimeSfx() {
      try {
        bootActx = bootActx || new (window.AudioContext || window.webkitAudioContext)();
        if (bootActx.state === 'suspended') bootActx.resume();
        const now = bootActx.currentTime;
        [1080, 2160, 3240].forEach((f, idx) => {
          const osc = bootActx.createOscillator();
          const g = bootActx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          osc.frequency.exponentialRampToValueAtTime(f * 1.02, now + 0.7);
          const v = 0.035 / (idx + 1);
          g.gain.setValueAtTime(v, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
          osc.connect(g);
          g.connect(bootActx.destination);
          osc.start(now);
          osc.stop(now + 0.95);
        });
      } catch (e) {}
    }

    function triggerScanline() {
      hudScanline.classList.remove('sweep');
      void hudScanline.offsetWidth;
      hudScanline.classList.add('sweep');
    }

    function startHexStream(active) {
      if (window.__AGY_BOOT_HEX__) {
        clearInterval(window.__AGY_BOOT_HEX__);
        window.__AGY_BOOT_HEX__ = null;
      }
      hexColumn.classList.toggle('visible', active);
      if (!active) return;
      const runicSpells = [
        '0x7F :: TỤ LINH ĐẠI TRẬN',
        '0x8A :: ĐẠI DIỄN QUYẾT',
        '0x9C :: TÍCH TÀ THẦN LÔI',
        '0xB1 :: MINH THANH LINH MỤC',
        '0xC4 :: THANH TRÚC PHONG VÂN KIẾM',
        '0xD2 :: PHONG LÔI ĐỘN SÍ',
        '0xE8 :: PHỆ KIM TRÙNG ĐÀN',
        '0xFF :: NGUYÊN ANH XUẤT THỂ'
      ];
      const gen = () => {
        const lines = [];
        for (let i = 0; i < 6; i++) {
          const item = runicSpells[Math.floor(Math.random() * runicSpells.length)];
          lines.push(item);
        }
        hexColumn.innerHTML = lines.join('<br>');
      };
      gen();
      window.__AGY_BOOT_HEX__ = setInterval(gen, 110);
    }

    function applyCharStagger(el, stepMs = 24, baseDelayMs = 0) {
      if (!el) return;
      const raw = el.dataset.rawText || el.textContent.trim();
      el.dataset.rawText = raw;
      el.innerHTML = '';
      Array.from(raw).forEach((ch, idx) => {
        if (ch === ' ') {
          const sp = document.createElement('span');
          sp.className = 'agy-stagger-space';
          el.appendChild(sp);
        } else {
          const span = document.createElement('span');
          span.className = 'agy-stagger-char';
          span.textContent = ch;
          span.style.animationDelay = `${baseDelayMs + idx * stepMs}ms`;
          el.appendChild(span);
        }
      });
    }

    function showStage(idx, withCharAnim = true) {
      currentStage = idx;
      const ids = ['agy-stage-0', 'agy-stage-1', 'agy-stage-2', 'agy-stage-morph', 'agy-stage-4'];
      const targetId = ids[idx];
      ['agy-stage-0', 'agy-stage-1', 'agy-stage-2', 'agy-stage-morph', 'agy-stage-4'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('wipe-out', 'stage-fade-out');
        el.classList.toggle('active', id === targetId);
      });
      if (withCharAnim && idx > 0) {
        const activeEl = document.getElementById(targetId);
        if (activeEl) {
          activeEl.querySelectorAll('[data-stagger]').forEach((el, tIdx) => {
            applyCharStagger(el, parseInt(el.getAttribute('data-stagger') || '24', 10), tIdx * 90);
          });
        }
      }
      const meta = [
        ['[ 00 / 04 ] KHỞI NGUYÊN', 'HỖN ĐỘN SƠ KHAI • TỤ KHÍ...', 10],
        ['[ 01 / 04 ] KHAI MỞ CẤM CHẾ', 'CHỜ DẪN KHÍ NHẬP TRẬN', 25],
        ['[ 02 / 04 ] GIÁM ĐỊNH THÂN PHẬN', 'HÀN LẬP • NGUYÊN ANH HẬU KỲ', 50],
        ['[ 03 / 04 ] ĐẠI DIỄN QUYẾT', 'CHU THIÊN TỤ KHÍ • THẦN THỨC HÓA HÌNH', 75],
        ['[ 04 / 04 ] TIÊN PHỦ KHAI MÔN', 'CUNG NGHÊNH THÁI THƯỢNG TRƯỞNG LÃO', 100]
      ];
      stepLabel.textContent = meta[idx][0];
      statusBottom.textContent = meta[idx][1];
      bottomProgress.style.width = `${meta[idx][2]}%`;
    }

    function finishBoot(instant = false) {
      clearBootTimers();
      startHexStream(false);
      window.__AGY_BOOT_FINISHED__ = true;
      if (instant) {
        stopBootAudio();
        overlay.classList.add('done', 'instant');
        scheduleRevealWhenReady(false);
        return;
      }
      flashCurtain.classList.remove('burst');
      void flashCurtain.offsetWidth;
      flashCurtain.classList.add('burst');
      window.__AGY_BOOT_TIMERS__.push(
        setTimeout(() => {
          overlay.classList.add('done');
          scheduleRevealWhenReady(false);
          if (typeof syncNganNguyet === 'function') syncNganNguyet();
          window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
            overlay.style.display = 'none';
          }, 700));
        }, 340)
      );
    }

    function runAutoSequenceAfterConfirm() {
      morphTitle.dataset.rawText = 'VẬN HÀNH ĐẠI DIỄN QUYẾT';
      morphTitle.textContent = 'VẬN HÀNH ĐẠI DIỄN QUYẾT';
      morphSub.dataset.rawText = 'CHU THIÊN TỤ KHÍ • THẦN THỨC HÓA HÌNH';
      morphSub.textContent = 'CHU THIÊN TỤ KHÍ • THẦN THỨC HÓA HÌNH';
      iconOutlineSvg.classList.remove('fade-stroke');
      colorFillImg.classList.remove('filled');
      outlinePath.classList.remove('trace');
      outlinePath.style.strokeDashoffset = String(outlineTotalLen);
      showStage(3, true);
      void outlinePath.offsetWidth;
      outlinePath.classList.add('trace');
      playChimeSfx();

      let fillPhaseStarted = false;
      const startColorFillStage = () => {
        if (fillPhaseStarted || !overlay.isConnected || overlay.classList.contains('done')) return;
        fillPhaseStarted = true;

        void colorFillImg.offsetWidth;
        colorFillImg.classList.add('filled');

        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => iconOutlineSvg.classList.add('fade-stroke'), 500));

        // Chuyển thẳng sang Bước 04 / 04 (Tiên Phủ Khai Môn)
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
          showStage(4, true);
          triggerScanline();
          playChimeSfx();
        }, 1100));

        // Kết thúc và mở không gian làm việc
        window.__AGY_BOOT_TIMERS__.push(setTimeout(() => finishBoot(false), 3400));
      };

      outlinePath.addEventListener('animationend', startColorFillStage, { once: true });
      window.__AGY_BOOT_TIMERS__.push(setTimeout(startColorFillStage, 1800));
    }

    window.__AGY_BOOT_CLOCK__ = setInterval(() => {
      const sec = Math.floor((performance.now() - bootStartMs) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      hudClock.textContent = `CHU THIÊN LINH KHÍ 00:${mm}:${ss}`;
    }, 250);

    showStage(0, false);
    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      splashSheen.classList.remove('run');
      void splashSheen.offsetWidth;
      splashSheen.classList.add('run');
    }, 1050));

    window.__AGY_BOOT_TIMERS__.push(setTimeout(() => {
      if (currentStage !== 0) return;
      overlay.classList.add('hud-mode');
      showStage(1, true);
      triggerScanline();
    }, 2600));

    const splashBtn = document.getElementById('agy-btn-splash');
    if (splashBtn) {
      splashBtn.addEventListener('click', () => {
        if (currentStage !== 0) return;
        playChimeSfx();
        overlay.classList.add('hud-mode');
        showStage(1, true);
        triggerScanline();
      });
    }

    const welcomeBtn = document.getElementById('agy-btn-welcome');
    if (welcomeBtn) {
      welcomeBtn.addEventListener('click', () => {
        if (currentStage !== 4) return;
        playChimeSfx();
        finishBoot(false);
      });
    }

    const grantBtn = document.getElementById('agy-btn-grant');
    grantBtn.addEventListener('click', (e) => {
      if (currentStage !== 1) return;
      e.currentTarget.classList.add('triggered');
      playChimeSfx();
      const st1 = document.getElementById('agy-stage-1');
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => st1 && st1.classList.add('wipe-out'), 240));
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => showStage(2, true), 580));
    });

    const confirmBtn = document.getElementById('agy-btn-confirm');
    confirmBtn.addEventListener('click', (e) => {
      if (currentStage !== 2) return;
      e.currentTarget.classList.add('triggered');
      playChimeSfx();
      const st2 = document.getElementById('agy-stage-2');
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => st2 && st2.classList.add('wipe-out'), 240));
      window.__AGY_BOOT_TIMERS__.push(setTimeout(() => runAutoSequenceAfterConfirm(), 580));
    });

    document.getElementById('agy-boot-skip').addEventListener('click', () => finishBoot(true));

    window.__AGY_BOOT_KEYDOWN__ = (e) => {
      if (overlay.classList.contains('done')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (currentStage === 1) {
          e.preventDefault();
          e.stopPropagation();
          const btn = document.getElementById('agy-btn-grant');
          if (btn) btn.click();
        } else if (currentStage === 2) {
          e.preventDefault();
          e.stopPropagation();
          const btn = document.getElementById('agy-btn-confirm');
          if (btn) btn.click();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishBoot(true);
      }
    };
    window.addEventListener('keydown', window.__AGY_BOOT_KEYDOWN__, true);
  }
  window.__ANTIGRAVITY_REPLAY_BOOT__ = () => mountBootSequence(true);

  /** Embed local Mali 500 handwriting WOFF2 subsets once to avoid re-parsing on theme slider drags. */
  function ensureGreetingFonts() {
    if (document.getElementById('agy-greeting-font-style')) return;
    const host = document.head || document.documentElement;
    if (!host) return;
    const subsets = [
      {
        src: BOOT_ASSETS.greetingFontVi || resolveMediaUrl('assets/fonts/mali-500-vi.woff2'),
        range: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'
      },
      {
        src: BOOT_ASSETS.greetingFontLatinExt || resolveMediaUrl('assets/fonts/mali-500-latin-ext.woff2'),
        range: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF'
      },
      {
        src: BOOT_ASSETS.greetingFontLatin || resolveMediaUrl('assets/fonts/mali-500-latin.woff2'),
        range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
      }
    ];
    const fontEl = document.createElement('style');
    fontEl.id = 'agy-greeting-font-style';
    fontEl.textContent = subsets.map((s) => `
      @font-face {
        font-family: 'AgyTawaMali';
        font-style: normal;
        font-weight: 500;
        font-display: swap;
        src: url("${sanitizeCssUrl(s.src)}") format('woff2');
        unicode-range: ${s.range};
      }`).join('\n');
    host.appendChild(fontEl);
  }

  function applyTheme(overrides = {}) {
    window.__AGY_APPLY_THEME__ = applyTheme;
    const st = { ...getState(), ...overrides };
    if (st.tawaGreeting) ensureGreetingFonts();
    try {
      localStorage.setItem(STORAGE_THEME, st.themeName);
      localStorage.setItem(STORAGE_BUBBLE, st.bubbleName);
      localStorage.setItem(STORAGE_INPUT, st.inputStyle);
      localStorage.setItem(STORAGE_DIMMING, String(st.dimming));
      localStorage.setItem(STORAGE_WP_ENABLED, String(st.wpEnabled));
      localStorage.setItem(STORAGE_WP_MODE, st.wpMode);
      if (overrides.customWp !== undefined) {
        localStorage.setItem(STORAGE_CUSTOM_WP, overrides.customWp);
      }
      if (overrides.customVideo !== undefined) {
        localStorage.setItem(STORAGE_CUSTOM_VIDEO, overrides.customVideo);
      }
      if (overrides.savedImages !== undefined) {
        localStorage.setItem(STORAGE_SAVED_IMAGES, JSON.stringify(st.savedImages));
      }
      if (overrides.savedVideos !== undefined) {
        localStorage.setItem(STORAGE_SAVED_VIDEOS, JSON.stringify(st.savedVideos));
      }
      if (overrides.taskVoices !== undefined) {
        localStorage.setItem(STORAGE_TASK_VOICES, JSON.stringify(st.taskVoices));
      }
      if (overrides.taskVoiceEnabled !== undefined) {
        localStorage.setItem(STORAGE_TASK_VOICE_ENABLED, String(st.taskVoiceEnabled));
      }
      if (overrides.taskVoiceVol !== undefined) {
        localStorage.setItem(STORAGE_TASK_VOICE_VOL, String(st.taskVoiceVol));
      }
      if (overrides.customGreetings !== undefined) {
        localStorage.setItem(STORAGE_CUSTOM_GREETINGS, JSON.stringify(st.customGreetings));
      }
      if (overrides.bootIntro !== undefined) {
        localStorage.setItem(STORAGE_BOOT_INTRO, String(st.bootIntro));
      }
      if (overrides.customBootVideo !== undefined) {
        localStorage.setItem(STORAGE_BOOT_VIDEO, String(overrides.customBootVideo));
      }
      if (overrides.sketchReveal !== undefined) {
        localStorage.setItem(STORAGE_SKETCH_REVEAL, String(st.sketchReveal));
      }
      if (overrides.tawaGreeting !== undefined) {
        localStorage.setItem(STORAGE_TAWA_GREETING, String(st.tawaGreeting));
      }
      if (overrides.userAvatar !== undefined) {
        localStorage.setItem(STORAGE_USER_AVATAR, overrides.userAvatar);
      }
      if (overrides.agentAvatar !== undefined) {
        localStorage.setItem(STORAGE_AGENT_AVATAR, overrides.agentAvatar);
      }
      if (overrides.glassBlur !== undefined) {
        localStorage.setItem(STORAGE_GLASS_BLUR, String(overrides.glassBlur));
      }
      if (overrides.avatarSize !== undefined) {
        localStorage.setItem(STORAGE_AVATAR_SIZE, String(overrides.avatarSize));
      }
      if (overrides.avatarRadius !== undefined) {
        localStorage.setItem(STORAGE_AVATAR_RADIUS, String(overrides.avatarRadius));
      }
    } catch (e) {}

    if (window.agySaveThemeConfig) {
      try {
        window.agySaveThemeConfig(JSON.stringify(st));
      } catch (e) {}
    }

    const mainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const bubbleTheme = THEMES[st.bubbleName] || mainTheme;
    const wpUrl = resolveMediaUrl(st.customWp || mainTheme.wallpaper || '');
    const wpVideoUrl = resolveMediaUrl(st.customVideo || mainTheme.wallpaperVideo || '');
    const isVideoMode = Boolean(st.wpEnabled && st.wpMode === 'video' && wpVideoUrl);

    const oldLegacy = document.getElementById('antigravity-ho-ly-chibi-theme');
    if (oldLegacy) oldLegacy.remove();

    let styleEl = document.getElementById('antigravity-custom-theme-active');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'antigravity-custom-theme-active';
      document.head.appendChild(styleEl);
    }

    const overlayAlpha = mainTheme.clearBackdrop
      ? Math.min(0.92, Math.max(0.0, ((st.dimming - 10) / 82) * 0.85))
      : Math.min(0.92, Math.max(0.12, (st.dimming / 100) * 0.78));
    const overlayRgb = mainTheme.overlayRgb || '10, 7, 6';
    const bgPosition = mainTheme.bgPosition || 'center center';
    const secondaryGlowStop = mainTheme.secondaryGlow
      ? `, radial-gradient(circle at 22% 72%, ${mainTheme.secondaryGlow} 0%, transparent 55%)`
      : '';

    const bambooOverlayAlpha = (mainTheme.isBamboo && !isVideoMode && wpUrl)
      ? Math.max(overlayAlpha, 0.35)
      : overlayAlpha;
    const bambooOverlayRgb = (mainTheme.isBamboo && !isVideoMode && wpUrl)
      ? '4, 12, 14'
      : overlayRgb;

    let bgLayers = '';
    if (wpUrl) {
      bgLayers = mainTheme.clearBackdrop
        ? `linear-gradient(180deg, rgba(${bambooOverlayRgb}, ${bambooOverlayAlpha}) 0%, rgba(${bambooOverlayRgb}, ${bambooOverlayAlpha}) 100%), url("${wpUrl}")`
        : `radial-gradient(circle at 75% 40%, ${mainTheme.glow} 0%, transparent 65%)${secondaryGlowStop}, linear-gradient(180deg, rgba(${bambooOverlayRgb}, ${bambooOverlayAlpha * 0.85}) 0%, rgba(${bambooOverlayRgb}, ${bambooOverlayAlpha}) 100%), url("${wpUrl}")`;
    } else {
      bgLayers = mainTheme.pureBg || `radial-gradient(circle at 75% 30%, ${mainTheme.glow} 0%, transparent 60%), linear-gradient(160deg, rgba(${overlayRgb}, 0.96) 0%, #070910 100%)`;
    }

    const wpCss = st.wpEnabled ? `
      .agy-shell {
        background-image: ${bgLayers} !important;
        background-size: cover !important;
        background-position: ${bgPosition} !important;
        background-repeat: no-repeat !important;
        ${mainTheme.isBamboo && !isVideoMode && wpUrl ? 'background-attachment: fixed !important;' : ''}
        image-rendering: auto !important;
      }
      .agy-shell > :not(#agy-live-bg-layer):not([data-has-browser-hole="true"]) {
        position: relative;
        z-index: 1;
      }
      /* Keep transparent scrollers on GPU composited-scrolling layers */
      .agy-shell .overflow-y-auto {
        will-change: scroll-position;
      }
      .agy-sheet,
      .agy-inset-shell,
      .browser-hole-opaque,
      [data-main-content-body="true"],
      [data-side-panel-body="true"],
      [class*="agy-inset-shell"],
      [class*="--shell-canvas"],
      .agy-shell div.absolute.bottom-0.pointer-events-none,
      .agy-shell [class*="z-50"] .pointer-events-none.right-full,
      .agy-shell .bg-background:not(.settings-modal-container):not(.settings-modal-container *):not(#agy-custom-theme-modal-backdrop *) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      /* Browser split-pane hole cutout: keep wallpaper & L-glass visible outside [data-browser-hole] without covering live BrowserView */
      ${isVideoMode ? '' : `
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"]::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background-image: ${bgLayers};
        background-size: cover;
        background-position: ${bgPosition};
        background-repeat: no-repeat;
        clip-path: var(--agy-hole-clip, none);
        will-change: transform;
      }
      `}
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] > :not([data-has-browser-hole="true"]):not([data-browser-hole]:not([data-browser-hole="false"])):not(.settings-modal-container),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] .browser-hole-opaque:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-pane-id]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-tiling-pane]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-main-content-header]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-side-panel-strip]:not([data-has-browser-hole="true"]) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] :is([data-main-content-body], [data-side-panel-body]):not([data-has-browser-hole="true"]) {
        box-shadow: none !important;
      }
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-split-sash] {
        background: rgba(56, 189, 248, 0.14) !important;
        background-image: none !important;
      }
    ` : `
      .agy-shell {
        background: #111113 !important;
      }
    `;

    const defaultCornerSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M2 20 L2 6 Q2 2 6 2 L20 2' stroke='%23fbbf24' stroke-width='1.5' fill='none' opacity='0.65'/%3E%3Ccircle cx='6' cy='6' r='2' fill='%23fbbf24' opacity='0.75'/%3E%3C/svg%3E";
    const cornerFiligreeUrl = bubbleTheme.cornerSvg || defaultCornerSvg;

    const bambooTheme = THEMES['Phàm Nhân Tu Tiên'] || bubbleTheme;
    const hasPngFrame = Boolean(bubbleTheme.bambooFramePng || bambooTheme.bambooFramePng);
    const bambooFrameSrc = bubbleTheme.bambooFramePng || bambooTheme.bambooFramePng || bubbleTheme.frameSvg || bambooTheme.frameSvg || '';
    const cornerTrSrc = bubbleTheme.cornerTrPng || bambooTheme.cornerTrPng || bambooTheme.aiCornerTrSvg || '';
    const cornerBlSrc = bubbleTheme.cornerBlPng || bambooTheme.cornerBlPng || bambooTheme.aiCornerBlSvg || '';
    const f1NineSliceSrc = bubbleTheme.f1NineSlicePng || bambooTheme.f1NineSlicePng || '';
    const f1CornerTrSrc = bubbleTheme.f1CornerTrPng || bambooTheme.f1CornerTrPng || '';
    const f1EdgeLeftSrc = bubbleTheme.f1EdgeLeftPng || bambooTheme.f1EdgeLeftPng || '';
    const f1EdgeRightSrc = bubbleTheme.f1EdgeRightPng || bambooTheme.f1EdgeRightPng || '';
    const f1CornerBrSrc = bubbleTheme.f1CornerBrPng || bambooTheme.f1CornerBrPng || '';
    const hasF1Master = Boolean(f1NineSliceSrc);
    const f2NineSliceSrc = bubbleTheme.f2NineSlicePng || bambooTheme.f2NineSlicePng || '';
    const f2CornerTrSrc = bubbleTheme.f2CornerTrPng || bambooTheme.f2CornerTrPng || '';
    const f2TopWaveSrc = bubbleTheme.f2TopWavePng || bambooTheme.f2TopWavePng || '';
    const f2EdgeLeftSrc = bubbleTheme.f2EdgeLeftPng || bambooTheme.f2EdgeLeftPng || '';
    const f2CornerBrSrc = bubbleTheme.f2CornerBrPng || bambooTheme.f2CornerBrPng || '';
    const f2BottomWaveSrc = bubbleTheme.f2BottomWavePng || bambooTheme.f2BottomWavePng || '';
    const hasF2Master = Boolean(f2NineSliceSrc && f2CornerTrSrc && f2TopWaveSrc && f2EdgeLeftSrc && f2CornerBrSrc && f2BottomWaveSrc);
    const f3NineSliceSrc = bubbleTheme.f3NineSlicePng || bambooTheme.f3NineSlicePng || '';
    const f3CornerTrSrc = bubbleTheme.f3CornerTrPng || bambooTheme.f3CornerTrPng || '';
    const f3TopWaveSrc = bubbleTheme.f3TopWavePng || bambooTheme.f3TopWavePng || '';
    const f3EdgeLeftSrc = bubbleTheme.f3EdgeLeftPng || bambooTheme.f3EdgeLeftPng || '';
    const f3EdgeRightSrc = bubbleTheme.f3EdgeRightPng || bambooTheme.f3EdgeRightPng || '';
    const f3BottomWaveSrc = bubbleTheme.f3BottomWavePng || bambooTheme.f3BottomWavePng || '';
    const hasF3Master = Boolean(f3NineSliceSrc && f3CornerTrSrc && f3TopWaveSrc && f3EdgeLeftSrc && f3EdgeRightSrc && f3BottomWaveSrc);
    const swordMiniSrc = bubbleTheme.swordMiniPng || bambooTheme.swordMiniPng || bubbleTheme.sticker || bambooTheme.sticker || '';
    const isBambooBubble = Boolean(bubbleTheme.isBamboo && (hasF2Master || bubbleTheme.bambooFramePng || bubbleTheme.frameSvg));

    const bubbleStickerCss = (isBambooBubble && hasF2Master) ? `
      .group\\/user-input-step {
        padding-top: 22px !important;
      }
    ` : swordMiniSrc ? (isBambooBubble ? `
      .group\\/user-input-step {
        padding-top: 18px !important;
      }
      .agy-user-bubble-frame::before {
        content: "";
        position: absolute;
        top: -12px;
        right: 8px;
        width: 68px;
        height: 34px;
        background-image: url("${swordMiniSrc}");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 3 !important;
        pointer-events: none !important;
        user-select: none !important;
        animation: tt-lightning-pulse 4s ease-in-out infinite;
        transition: transform 0.2s ease;
      }
    ` : bubbleTheme.isOrnament ? `
      .group\\/user-input-step {
        padding-top: 18px !important;
      }
      .agy-user-bubble-frame::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: ${bubbleTheme.stickerRight}px;
        width: ${bubbleTheme.stickerW}px;
        height: ${bubbleTheme.stickerH}px;
        background-image: url("${bubbleTheme.sticker}");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 25;
        pointer-events: none;
        transition: transform 0.2s ease;
      }
    ` : `
      .group\\/user-input-step {
        padding-top: ${Math.max(36, Math.abs(bubbleTheme.stickerTop) + 8)}px !important;
      }
      .agy-user-bubble-frame::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: ${bubbleTheme.stickerRight}px;
        width: ${bubbleTheme.stickerW}px;
        height: ${bubbleTheme.stickerH}px;
        background-image: url("${bubbleTheme.sticker}");
        background-size: contain;
        background-position: bottom center;
        background-repeat: no-repeat;
        z-index: 25;
        pointer-events: none;
        transition: transform 0.2s ease;
      }
    `) : `
      .agy-user-bubble-frame::before { display: none !important; }
    `;

    const isBambooInput = st.inputStyle === 'thanh_truc';
    const petStandSrc = bubbleTheme.petStandWebm || bambooTheme.petStandWebm || '';
    const petSitSrc = bubbleTheme.petSitWebm || bambooTheme.petSitWebm || '';
    const petLieSrc = bubbleTheme.petLieWebm || bambooTheme.petLieWebm || '';
    const petSleepSrc = bubbleTheme.petSleepWebm || bambooTheme.petSleepWebm || '';
    const petCheerSrc = bubbleTheme.petCheerWebm || bambooTheme.petCheerWebm || '';
    const petThinkSrc = bubbleTheme.petThinkWebm || bambooTheme.petThinkWebm || '';
    const petJuggleSrc = bubbleTheme.petJuggleWebm || bambooTheme.petJuggleWebm || '';
    const hasNganNguyet = Boolean(isBambooInput && petStandSrc && petSitSrc && petLieSrc && petSleepSrc && petCheerSrc && petThinkSrc && petJuggleSrc);
    window.__AGY_NGAN_NGUYET_CFG__ = {
      enabled: hasNganNguyet,
      stand: petStandSrc,
      sit: petSitSrc,
      lie: petLieSrc,
      sleep: petSleepSrc,
      cheer: petCheerSrc,
      think: petThinkSrc,
      juggle: petJuggleSrc
    };
    const bambooSticker = swordMiniSrc || bambooTheme.sticker || bubbleTheme.sticker;
    const bambooFrame = bambooFrameSrc;
    const bambooRailH = bambooTheme.bambooRailPng || bambooTheme.composerRailSvg || '';
    const bambooComposerSword = bambooTheme.swordPhongVanPng || bambooTheme.composerSwordSvg || bambooSticker || '';

    const showInputSticker = st.inputStyle !== 'minimal' && (bubbleTheme.sticker || isBambooInput);
    const inputStickerCss = (isBambooInput && hasF3Master) ? `
      .agy-shell .surface-composer {
        margin-top: 32px !important;
        margin-bottom: 24px !important;
        overflow: visible !important;
      }
      .agy-shell .surface-composer::before {
        content: "" !important;
        position: absolute !important;
        top: -29px !important;
        left: -21px !important;
        right: -16px !important;
        height: 96px !important;
        background:
          url("${f3CornerTrSrc}") no-repeat top right / clamp(165px, 24%, 225px) auto,
          url("${f3TopWaveSrc}") no-repeat top left / calc(100% - 145px) 48px !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }
      .agy-shell .surface-composer::after {
        content: "" !important;
        position: absolute !important;
        inset: -28px -24px -28px -26px !important;
        background:
          url("${f3EdgeLeftSrc}") no-repeat left center / 58px calc(100% - 50px),
          url("${f3EdgeRightSrc}") no-repeat right center / 66px calc(100% - 46px),
          url("${f3BottomWaveSrc}") no-repeat 8px bottom / calc(100% - 58px) 44px !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }
    ` : isBambooInput ? `
      .surface-composer {
        margin-top: 30px !important;
        margin-bottom: 18px !important;
        overflow: visible !important;
      }
      .surface-composer::before {
        content: "";
        position: absolute;
        inset: -8px -10px;
        background-image:
          url("${bambooRailH}"),
          url("${bambooRailH}");
        background-position:
          top center,
          bottom center;
        background-size:
          100% 15px,
          100% 15px;
        background-repeat: no-repeat;
        z-index: 3 !important;
        pointer-events: none !important;
        user-select: none !important;
      }
      .surface-composer::after {
        content: "";
        position: absolute;
        top: -30px;
        right: -12px;
        width: 236px;
        height: 92px;
        background-image: url("${bambooComposerSword}");
        background-size: contain;
        background-position: top right;
        background-repeat: no-repeat;
        z-index: 3 !important;
        pointer-events: none !important;
        user-select: none !important;
        animation: tt-lightning-pulse 3.8s ease-in-out infinite;
      }
    ` : showInputSticker ? (bubbleTheme.isOrnament ? `
      .surface-composer {
        margin-top: 16px !important;
        overflow: visible !important;
      }
      .surface-composer::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: 16px;
        width: ${bubbleTheme.stickerW + 8}px;
        height: ${bubbleTheme.stickerH + 2}px;
        background-image: url("${bubbleTheme.sticker}");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 30;
        pointer-events: none;
      }
      .surface-composer::after {
        content: "";
        position: absolute;
        bottom: 3px;
        left: 4px;
        width: 16px;
        height: 16px;
        background-image: url("${cornerFiligreeUrl}");
        background-size: contain;
        background-repeat: no-repeat;
        transform: rotate(180deg);
        z-index: 25;
        pointer-events: none;
        opacity: 0.78;
      }
    ` : `
      .surface-composer {
        margin-top: 28px !important;
        overflow: visible !important;
      }
      .surface-composer::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop - 4}px;
        right: 16px;
        width: ${bubbleTheme.stickerW + 6}px;
        height: ${bubbleTheme.stickerH + 6}px;
        background-image: url("${bubbleTheme.sticker}");
        background-size: contain;
        background-position: bottom center;
        background-repeat: no-repeat;
        z-index: 30;
        pointer-events: none;
      }
      .surface-composer::after { display: none !important; }
    `) : `
      .surface-composer::before,
      .surface-composer::after { display: none !important; }
    `;

    const inputCardBg =
      st.inputStyle === 'thanh_truc'
        ? 'linear-gradient(145deg, rgba(6, 20, 15, 0.90) 0%, rgba(4, 12, 10, 0.94) 100%)'
        : st.inputStyle === 'glass'
        ? (bubbleTheme.inputGlassBg || 'rgba(20, 15, 13, 0.52)')
        : st.inputStyle === 'double_gold'
        ? 'linear-gradient(145deg, rgba(44, 28, 20, 0.90) 0%, rgba(24, 15, 12, 0.92) 100%)'
        : (bubbleTheme.inputCardBg || 'rgba(28, 19, 16, 0.88)');

    const inputOuterBorder =
      st.inputStyle === 'thanh_truc'
        ? 'linear-gradient(135deg, #34d399 0%, rgba(250, 204, 21, 0.65) 50%, #10b981 100%)'
        : st.inputStyle === 'double_gold'
        ? 'linear-gradient(135deg, #f59e0b 0%, rgba(217, 119, 6, 0.35) 50%, #fbbf24 100%)'
        : bubbleTheme.frameBg;

    const sidebarBg = mainTheme.sidebarBg || 'rgba(14, 10, 8, 0.68)';
    const sidebarHoverBg = mainTheme.sidebarHoverBg || 'rgba(255, 255, 255, 0.08)';
    const btnBg = mainTheme.btnBg || 'rgba(48, 30, 22, 0.62)';
    const modalBg = mainTheme.modalBg || 'rgba(14, 12, 12, 0.96)';
    const innerBubbleBorder = bubbleTheme.isScroll
      ? '2px solid #78350f'
      : (bubbleTheme.innerBorder || '1px solid rgba(255, 255, 255, 0.06)');

    const isLight = Boolean(mainTheme.isLight);
    const uiInk = mainTheme.uiTextColor || (isLight ? '#0f172a' : 'rgba(248, 250, 252, 0.96)');
    const uiMutedInk = mainTheme.uiMutedColor || (isLight ? '#334155' : 'rgba(241, 245, 249, 0.92)');
    const uiShadow = isLight ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.92), 0 0 8px rgba(0, 0, 0, 0.68)';
    const pillBg = mainTheme.pillBg || (isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(6, 11, 24, 0.78)');
    const pillHoverBg = mainTheme.pillHoverBg || (isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(10, 18, 38, 0.92)');
    const pillText = mainTheme.pillTextColor || (isLight ? '#0f172a' : '#f8fafc');
    const pillBorder = mainTheme.pillBorder || (isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.16)');
    const preCodeBg = isLight ? `rgba(${overlayRgb}, 0.72)` : `rgba(${overlayRgb}, 0.56)`;

    const effectiveUserAvatar = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const effectiveAgentAvatar = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');
    const avSize = Math.min(52, Math.max(22, Number(st.avatarSize) || 32));
    const avAgentSize = Math.max(22, avSize - 2);
    const avRadius = Math.min(50, Math.max(0, Number.isFinite(Number(st.avatarRadius)) ? Number(st.avatarRadius) : 50));

    const avatarCss = `
      ${effectiveUserAvatar ? `
      .agy-shell [data-testid="user-message"] {
        position: relative !important;
        padding-right: ${avSize + 10}px !important;
      }
      .agy-shell [data-testid="user-message"]::after {
        content: "";
        position: absolute;
        right: 0;
        bottom: 6px;
        width: ${avSize}px;
        height: ${avSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveUserAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainTheme.glow};
        pointer-events: none;
      }
      ` : ''}
      ${effectiveAgentAvatar ? `
      .agy-shell [data-testid="agent-response"] {
        position: relative !important;
        padding-left: ${avAgentSize + 22}px !important;
        min-height: ${avAgentSize + 20}px !important;
      }
      .agy-shell [data-testid="agent-response"]::before {
        content: "";
        position: absolute;
        top: 12px;
        left: 12px;
        width: ${avAgentSize}px;
        height: ${avAgentSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveAgentAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.secondary || mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainTheme.secondaryGlow || mainTheme.glow};
        pointer-events: none;
      }
      ` : ''}
    `;

    const sidebarEnhanceCss = (mainTheme.sidebarEnhanceText || isLight) ? `
      .agy-shell .bg-sidebar a,
      .agy-shell .bg-sidebar span,
      .agy-shell .bg-sidebar button {
        color: ${isLight ? uiInk : 'inherit'};
        text-shadow: ${isLight ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.88)'};
      }
      .agy-shell .bg-sidebar .text-muted-foreground,
      .agy-shell .bg-sidebar .text-secondary-foreground {
        color: ${uiMutedInk} !important;
      }
    ` : '';

    const isBambooResponse = Boolean(bubbleTheme.isBamboo || mainTheme.isBamboo || bubbleTheme.bambooFramePng || bubbleTheme.frameSvg || hasF1Master || st.bubbleName === 'Phàm Nhân Tu Tiên' || st.inputStyle === 'thanh_truc');
    const bambooFrameSource = bambooFrameSrc;

    const aiCardCss = isBambooResponse && (hasF1Master || bambooFrameSource) ? `
      ${hasF1Master ? `
      /* === KHUNG 1 V4: AI RESPONSE BOX (THANH TRÚC PHONG VÂN ĐỒNG BỘ) === */
      .agy-shell [data-testid="agent-response"] {
        position: relative !important;
        background: rgba(6, 20, 20, 0.84) !important;
        background-clip: padding-box !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
        border: 14px solid transparent !important;
        border-image-source: url("${f1NineSliceSrc}") !important;
        border-image-slice: 36 fill !important;
        border-image-width: 15px !important;
        border-image-outset: 4px !important;
        border-image-repeat: stretch round !important;
        padding: 20px 28px !important;
        margin-top: 32px !important;
        margin-bottom: 22px !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.60), 0 0 20px rgba(20, 184, 166, 0.28), inset 0 0 22px rgba(20, 184, 166, 0.14) !important;
        ${isLight ? `color: ${uiInk} !important;` : 'color: #ecfdf5 !important;'}
        box-sizing: border-box !important;
        overflow: visible !important;
        z-index: 1 !important;
      }
      ${effectiveAgentAvatar ? `
      .agy-shell [data-testid="agent-response"]::after {
        content: "" !important;
        position: absolute !important;
        inset: -31px -32px -31px -36px !important;
        background:
          url("${f1CornerTrSrc}") no-repeat top right / clamp(220px, 34%, 340px) auto,
          url("${f1CornerBrSrc}") no-repeat right bottom / 150px auto,
          url("${f1EdgeLeftSrc}") no-repeat left center / 64px calc(100% - 42px),
          url("${f1EdgeRightSrc}") no-repeat right center / 68px calc(100% - 48px) !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }
      ` : `
      /* Cụm lá trúc + tia sét + đầu lụa góc Trên-Phải (responsive clamp + khóa tâm viền -11.3px) */
      .agy-shell [data-testid="agent-response"]::before {
        content: "" !important;
        position: absolute !important;
        top: -11.3px !important;
        right: -11.3px !important;
        width: clamp(220px, 34%, 340px) !important;
        aspect-ratio: 520 / 270 !important;
        transform: translate(10.10%, -24.76%) !important;
        background: url("${f1CornerTrSrc}") no-repeat top right / contain !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }
      /* Cạnh Trái + Cạnh Phải (giãn dọc theo chiều cao) + Góc Dưới-Phải (khóa tâm viền -11.3px) */
      .agy-shell [data-testid="agent-response"]::after {
        content: "" !important;
        position: absolute !important;
        inset: -31px -32px -31px -36px !important;
        background:
          url("${f1CornerBrSrc}") no-repeat right bottom / 150px auto,
          url("${f1EdgeLeftSrc}") no-repeat left center / 64px calc(100% - 42px),
          url("${f1EdgeRightSrc}") no-repeat right center / 68px calc(100% - 48px) !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }
      `}
      /* Thẻ Inline Code bên trong Khung 1 giống bản mẫu */
      .agy-shell [data-testid="agent-response"] code:not(pre code),
      .agy-shell [data-testid="agent-response"] :not(pre) > code {
        background: rgba(12, 36, 32, 0.85) !important;
        border: 1px solid rgba(52, 245, 197, 0.42) !important;
        border-radius: 5px !important;
        padding: 1px 6px !important;
        color: #a7f3d0 !important;
        font-size: 0.92em !important;
      }
      ` : `
      /* Translucent reading card with Bamboo 9-Slice Frame + TR/BL Corner Leaves & Lightning (Thanh Trúc Lôi Vân) */
      .agy-shell [data-testid="agent-response"] {
        background: var(--tt-glass-bg) !important;
        ${isLight ? `color: ${uiInk} !important;` : 'color: var(--tt-text-primary);'}
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
        border-style: solid !important;
        ${hasPngFrame ? `
        border-width: 14px !important;
        border-image: url("${bambooFrameSource}") 36 fill / 14px / 6px round !important;
        ` : `
        border-width: 12px 14px !important;
        border-image-source: url("${bambooFrameSource}") !important;
        border-image-slice: 110 !important;
        border-image-width: 34px !important;
        border-image-outset: 10px !important;
        border-image-repeat: round !important;
        `}
        border-radius: 4px !important;
        padding: var(--tt-safe-padding-ai) !important;
        margin-top: 16px !important;
        margin-bottom: 16px !important;
        box-shadow: 0 10px 32px rgba(0, 0, 0, 0.62), 0 0 22px rgba(52, 245, 197, 0.25), inset 0 0 24px rgba(16, 185, 129, 0.14) !important;
        box-sizing: border-box !important;
        overflow: visible !important;
        position: relative !important;
        z-index: 1 !important;
      }
      ${effectiveAgentAvatar ? `
      .agy-shell [data-testid="agent-response"]::after {
        content: "";
        position: absolute;
        inset: -10px;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
        background-image:
          url("${cornerTrSrc}"),
          url("${cornerBlSrc}");
        background-position:
          top right,
          bottom left;
        background-size:
          136px 118px,
          132px 118px;
        background-repeat: no-repeat;
        animation: tt-lightning-pulse 3.6s ease-in-out infinite;
      }
      ` : `
      .agy-shell [data-testid="agent-response"]::before {
        content: "";
        position: absolute;
        top: -10px;
        right: -10px;
        width: 136px;
        height: 118px;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
        background-image: url("${cornerTrSrc}");
        background-size: contain;
        background-position: top right;
        background-repeat: no-repeat;
        animation: tt-lightning-pulse 3.6s ease-in-out infinite;
      }
      .agy-shell [data-testid="agent-response"]::after {
        content: "";
        position: absolute;
        bottom: -10px;
        left: -10px;
        width: 132px;
        height: 118px;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
        background-image: url("${cornerBlSrc}");
        background-size: contain;
        background-position: bottom left;
        background-repeat: no-repeat;
        animation: tt-lightning-pulse 3.6s ease-in-out infinite;
      }
      `}
      .agy-shell [data-testid="agent-response"] code:not(pre code),
      .agy-shell [data-testid="agent-response"] :not(pre) > code {
        background: var(--tt-inline-code-bg) !important;
        border: 1px solid var(--tt-inline-code-border) !important;
        border-radius: 4px !important;
        padding: 1px 6px !important;
        color: var(--tt-lightning-core) !important;
      }
      `}
      .agy-shell [data-testid="agent-response"] .md-table-bleed,
      .agy-shell [data-testid="agent-response"] .md-table-host {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        margin-inline: 0 !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame) {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-bottom: 2px !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] table {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] pre {
        max-width: 100% !important;
        overflow-x: auto !important;
        box-sizing: border-box !important;
      }
    ` : mainTheme.aiCardBg ? `
      /* Translucent reading card for AI responses (zero live backdrop-filter for max 120fps scroll) */
      .agy-shell [data-testid="agent-response"] {
        background: ${mainTheme.aiCardBg} !important;
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.1)')} !important;
        border-radius: 14px !important;
        padding: 12px 16px !important;
        box-shadow: ${isLight ? '0 4px 14px rgba(15, 23, 42, 0.08)' : '0 4px 14px rgba(0, 0, 0, 0.28)'} !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-bleed,
      .agy-shell [data-testid="agent-response"] .md-table-host {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        margin-inline: 0 !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame) {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-bottom: 2px !important;
        box-sizing: border-box !important;
        /* Keep standard scrollbar-width: auto so Chromium does not disable ::-webkit-scrollbar */
        scrollbar-width: auto !important;
        scrollbar-color: auto !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-frame {
        /* .md-table-frame sits INSIDE .md-table-scroll; forcing width:100% + overflow:hidden hid overflow from .md-table-scroll */
        width: fit-content !important;
        min-width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll::-webkit-scrollbar,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame)::-webkit-scrollbar {
        height: 8px !important;
        display: block !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll::-webkit-scrollbar-track,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame)::-webkit-scrollbar-track {
        background: ${isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)'} !important;
        border-radius: 9999px !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll::-webkit-scrollbar-thumb,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame)::-webkit-scrollbar-thumb {
        background: ${isLight ? 'rgba(15, 23, 42, 0.34)' : 'rgba(148, 163, 184, 0.48)'} !important;
        border-radius: 9999px !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll::-webkit-scrollbar-thumb:hover,
      .agy-shell [data-testid="agent-response"] :has(> table):not(.md-table-frame)::-webkit-scrollbar-thumb:hover {
        background: ${isLight ? 'rgba(15, 23, 42, 0.54)' : 'rgba(148, 163, 184, 0.72)'} !important;
      }
      .agy-shell [data-testid="agent-response"] table {
        width: 100% !important;
        min-width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        table-layout: auto !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] :is(th, td) {
        max-width: none !important;
        white-space: normal !important;
        word-break: normal !important;
        overflow-wrap: break-word !important;
        padding: 8px 12px !important;
      }
      .agy-shell [data-testid="agent-response"] :is(td, th) .inline-pill-wrap {
        min-width: 0 !important;
      }
      ${isLight ? `
      .agy-shell [data-main-content-body="true"],
      .agy-shell [data-testid="agent-response"] :is(p, li, span, code, h1, h2, h3, h4, strong, td, th) {
        color: ${uiInk};
      }
      ` : ''}
      .agy-shell [data-main-content-body="true"] h1,
      .agy-shell [data-main-content-body="true"] h2 {
        text-shadow: ${isLight ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.85)'};
      }
    ` : '';

    const effectiveBlur = Number.isFinite(st.glassBlur) ? `${st.glassBlur}px` : (mainTheme.headerBlur || '3px');
    const useUnifiedGlass = Boolean(st.wpEnabled && wpUrl && mainTheme.unifiedGlass);
    if (useUnifiedGlass && typeof syncShellMetrics === 'function') {
      syncShellMetrics();
    }
    if (useUnifiedGlass) {
      syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, mainTheme.headerBg || '', effectiveBlur);
    } else {
      syncPrebakedGlass(null);
    }
    syncVideoAndRevealLayer(st, mainTheme, wpUrl, wpVideoUrl, isVideoMode, overlayRgb, overlayAlpha, bgPosition, effectiveBlur);

    const sidePanelCss = st.wpEnabled ? `
      /* Frosted pre-baked glass + dark/light reading scrim for right-side Artifact / Text / Diff split panels */
      ${useUnifiedGlass ? `
      .agy-shell[data-agy-side-glass="1"]::before {
        clip-path: polygon(
          evenodd,
          0 0,
          100% 0,
          100% var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) 100%,
          0 100%,
          0 0,
          var(--agy-side-l, 100%) var(--agy-side-t, 75px),
          var(--agy-side-r, 100%) var(--agy-side-t, 75px),
          var(--agy-side-r, 100%) var(--agy-side-b, 100%),
          var(--agy-side-l, 100%) var(--agy-side-b, 100%),
          var(--agy-side-l, 100%) var(--agy-side-t, 75px)
        ) !important;
      }
      ` : ''}
      body:not([data-has-browser-hole="true"]) .agy-shell [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) {
        background: ${mainTheme.aiCardBg || `rgba(${overlayRgb}, 0.72)`} !important;
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border-left: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
      }
      body:not([data-has-browser-hole="true"]) .agy-shell [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) pre {
        background: ${preCodeBg} !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        border-radius: 10px !important;
      }
      .agy-shell [data-side-panel-body="true"] :is(h1, h2, h3, h4) {
        ${isLight ? `color: ${uiInk} !important;` : ''}
        text-shadow: ${isLight ? 'none' : '0 1px 6px rgba(0, 0, 0, 0.85)'};
      }
    ` : '';

    const headerCss = mainTheme.headerBg ? `
      /* Frosted top titlebar & seamless L-shaped unified glass (zero live backdrop-filter) */
      ${useUnifiedGlass ? `
      .agy-shell {
        position: relative !important;
      }
      .agy-shell > div:first-of-type {
        position: relative !important;
        z-index: 3 !important;
      }
      .agy-shell > div:not(:first-of-type) {
        position: relative !important;
        z-index: 2 !important;
      }
      .agy-shell::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        ${isVideoMode ? `
        background-color: ${mainTheme.sidebarBg || 'rgba(7, 10, 18, 0.34)'};
        background-image: none;
        ` : `
        background-color: ${mainTheme.headerBg};
        background-image: var(--agy-l-glass-bg, none);
        background-size: cover;
        background-position: ${bgPosition};
        background-repeat: no-repeat;
        `}
        backdrop-filter: none !important;
        transition: opacity 0.28s ease;
        will-change: transform;
        clip-path: polygon(
          0 0,
          100% 0,
          100% var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) 100%,
          0 100%
        );
      }
      .agy-shell.agy-revealing::before {
        opacity: 0 !important;
      }
      .agy-shell [class*="@container/titlebar"] {
        background: transparent !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.10)'} !important;
      }
      ` : `
      .agy-shell [class*="@container/titlebar"] {
        background: ${mainTheme.headerBg} !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.15)'} !important;
      }
      `}
      .agy-shell [class*="@container/titlebar"] [data-testid="breadcrumb-segment"],
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] button,
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] span {
        color: ${uiInk} !important;
        text-shadow: ${uiShadow};
      }
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] button.border {
        background: ${isLight ? 'rgba(255, 255, 255, 0.56)' : 'rgba(6, 11, 24, 0.36)'} !important;
        border-color: ${pillBorder} !important;
      }
    ` : '';

    const sidebarOuterCss = useUnifiedGlass ? `
      .agy-shell aside,
      .agy-shell [data-sidebar="true"],
      .agy-shell .bg-sidebar {
        background: transparent !important;
        backdrop-filter: none !important;
      }
    ` : `
      .agy-shell aside,
      .agy-shell [data-sidebar="true"],
      .agy-shell .bg-sidebar {
        background: ${sidebarBg} !important;
        backdrop-filter: none !important;
      }
    `;

    styleEl.textContent = `
      :root {
        --tt-jade-bright: #34f5c5;
        --tt-jade-mid: #10b981;
        --tt-jade-dark: #064e3b;
        --tt-lightning-gold: #fbbf24;
        --tt-lightning-core: #fef08a;

        --tt-glass-bg: rgba(6, 20, 20, 0.82);
        --tt-glass-bg-user: linear-gradient(135deg, rgba(8, 30, 28, 0.88), rgba(4, 18, 18, 0.92));
        --tt-glass-border: rgba(52, 245, 197, 0.35);

        --tt-inline-code-bg: rgba(16, 185, 129, 0.16);
        --tt-inline-code-border: rgba(52, 245, 197, 0.45);
        --tt-text-primary: #ecfdf5;
        --tt-text-muted: #99f6e4;

        --tt-safe-padding-ai: 20px 24px;
        --tt-safe-padding-user: 12px 20px;
        --tt-safe-padding-input: 14px 18px;
      }

      @keyframes tt-lightning-pulse {
        0%, 100% {
          opacity: 0.9;
          filter: drop-shadow(0 0 6px rgba(52, 245, 197, 0.35));
        }
        50% {
          opacity: 1;
          filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.55));
        }
      }

      ${wpCss}

      /* Translucent themed sidebar (unified via ::before when unifiedGlass is active) */
      ${sidebarOuterCss}
      .agy-shell .bg-sidebar .bg-sidebar,
      .agy-shell [data-sidebar="true"] .bg-sidebar,
      .agy-shell .bg-sidebar [class*="group/headerbtn"],
      .agy-shell .bg-sidebar [class*="group/section-header"] {
        background: transparent !important;
        backdrop-filter: none !important;
      }
      /* Preserve virtual list positioning; hide sticky headers only while scrolled */
      .agy-shell .bg-sidebar .agy-scrolled > .w-full.relative > .bg-sidebar[style*="position: sticky"] {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.14s ease !important;
      }
      .agy-shell .bg-sidebar [class*="group/headerbtn"]:hover,
      .agy-shell .bg-sidebar a:hover {
        background: ${sidebarHoverBg} !important;
      }
      ${sidebarEnhanceCss}
      ${aiCardCss}
      ${sidePanelCss}
      ${avatarCss}
      ${headerCss}

      /* "+ New Conversation" button glow */
      .agy-button-custom.border.border-border {
        background: ${btnBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3) !important;
      }

      /* User Chat Bubble Double-Border Frame & Ornament */
      ${(isBambooBubble && hasF2Master) ? `
      /* === KHUNG 2: USER PROMPT BOX (THANH TRÚC PHONG VÂN LÔI KIẾM NHẸ, MẪU 5) === */
      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"]) {
        position: relative !important;
        background: rgba(8, 24, 24, 0.86) !important;
        color: #ecfdf5 !important;
        border: 10px solid transparent !important;
        border-image-source: url("${f2NineSliceSrc}") !important;
        border-image-slice: 30 fill !important;
        border-image-width: 11px !important;
        border-image-outset: 3px !important;
        border-image-repeat: stretch round !important;
        border-radius: 4px !important;
        padding: 18px 30px 16px 26px !important;
        margin-top: 28px !important;
        margin-bottom: 16px !important;
        min-width: 240px !important;
        min-height: 46px !important;
        overflow: visible !important;
        box-sizing: border-box !important;
        outline: none !important;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.50), 0 0 18px rgba(20, 184, 166, 0.26), inset 0 0 20px rgba(20, 184, 166, 0.12) !important;
        z-index: 1 !important;
      }

      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"])::before {
        content: "" !important;
        position: absolute !important;
        top: -36px !important;
        left: -18px !important;
        right: -22px !important;
        height: 96px !important;
        background:
          url("${f2CornerTrSrc}") no-repeat top right / 164px auto,
          url("${f2TopWaveSrc}") no-repeat top left / calc(100% - 130px) 46px !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }

      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"])::after {
        content: "" !important;
        position: absolute !important;
        inset: -14px -20px -24px -26px !important;
        background:
          url("${f2CornerBrSrc}") no-repeat right bottom / 160px auto,
          url("${f2EdgeLeftSrc}") no-repeat left center / 48px min(94%, 180px),
          url("${f2BottomWaveSrc}") no-repeat left bottom / calc(100% - 125px) 42px !important;
        pointer-events: none !important;
        user-select: none !important;
        z-index: 3 !important;
      }

      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"]) > .agy-user-bubble,
      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"]) [data-testid="user-message-bubble"] {
        background: transparent !important;
        border-radius: 3px !important;
        padding: 0 !important;
        color: #ecfdf5 !important;
        border: none !important;
        border-color: transparent !important;
        outline: none !important;
        box-shadow: none !important;
        overflow: visible !important;
        font-weight: 450 !important;
        position: relative !important;
        z-index: 2 !important;
      }

      .agy-shell .agy-user-bubble-frame:has([data-testid="user-message-bubble"]) [data-testid="user-message-bubble"] *:not(pre):not(code):not(button) {
        border: none !important;
        border-color: transparent !important;
        outline: none !important;
        box-shadow: none !important;
      }
      ` : isBambooBubble ? `
      .agy-user-bubble-frame {
        border-style: solid !important;
        ${hasPngFrame ? `
        border-width: 10px !important;
        border-image: url("${bambooFrameSrc}") 36 fill / 10px / 4px round !important;
        ` : `
        border-width: 8px 10px !important;
        border-image-source: url("${bambooFrameSrc}") !important;
        border-image-slice: 110 !important;
        border-image-width: 24px !important;
        border-image-outset: 7px !important;
        border-image-repeat: round !important;
        `}
        background: var(--tt-glass-bg-user) !important;
        background-clip: padding-box !important;
        backdrop-filter: blur(6px) !important;
        -webkit-backdrop-filter: blur(6px) !important;
        border-radius: 4px !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.48), 0 0 14px rgba(52, 245, 197, 0.24) !important;
        position: relative !important;
        overflow: visible !important;
        padding: 0 !important;
        margin: 10px 8px !important;
        min-width: 196px !important;
        z-index: 1 !important;
      }

      .agy-user-bubble-frame::after {
        display: none !important;
      }

      .agy-user-bubble {
        background: transparent !important;
        border-radius: 3px !important;
        padding: var(--tt-safe-padding-user) !important;
        color: var(--tt-text-primary) !important;
        border: none !important;
        border-color: transparent !important;
        outline: none !important;
        box-shadow: none !important;
        overflow: visible !important;
        font-weight: 450 !important;
      }

      .agy-user-bubble *:not(pre):not(code):not(button) {
        border: none !important;
        border-color: transparent !important;
        outline: none !important;
        box-shadow: none !important;
      }
      ` : `
      .agy-user-bubble-frame {
        background: ${bubbleTheme.frameBg} !important;
        border-radius: ${bubbleTheme.isScroll ? '6px' : '14px'} !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45), 0 0 12px ${bubbleTheme.glow} !important;
        position: relative !important;
        overflow: visible !important;
        padding: 1.2px !important;
      }

      .agy-user-bubble-frame::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        height: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        background-image: url("${cornerFiligreeUrl}");
        background-size: contain;
        background-repeat: no-repeat;
        pointer-events: none;
        opacity: ${bubbleTheme.isOrnament ? '0.85' : '0.65'};
      }

      .agy-user-bubble {
        background: ${bubbleTheme.bg} !important;
        border-radius: ${bubbleTheme.isScroll ? '5px' : '13px'} !important;
        padding: 8px 16px !important;
        color: ${bubbleTheme.textColor} !important;
        border: ${innerBubbleBorder} !important;
        overflow: visible !important;
        font-weight: 450 !important;
      }
      `}

      .agy-user-bubble * {
        color: ${bubbleTheme.textColor} !important;
      }

      /* Double-Border Input Composer */
      ${(isBambooInput && hasF3Master) ? `
      /* === KHUNG 3: COMPOSER BOX (PHONG VÂN LÔI KIẾM - 4 CẠNH KHÉP KÍN) === */
      .agy-shell .surface-composer {
        position: relative !important;
        background: rgba(7, 22, 22, 0.88) !important;
        background-clip: padding-box !important;
        color: #ecfdf5 !important;
        border: 8px solid transparent !important;
        border-left-style: solid !important;
        border-right-style: solid !important;
        border-radius: 10px !important;
        border-image-source: url("${f3NineSliceSrc}") !important;
        border-image-slice: 32 fill !important;
        border-image-width: 12px !important;
        border-image-outset: 0px !important;
        border-image-repeat: stretch round !important;
        padding: 14px 24px 12px 22px !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.54), 0 0 20px rgba(20, 184, 166, 0.24), inset 0 0 22px rgba(20, 184, 166, 0.14) !important;
        overflow: visible !important;
        box-sizing: border-box !important;
        z-index: 1 !important;
      }

      .agy-shell .surface-composer .surface-composer-card,
      .agy-shell .surface-composer .surface-composer-card > div,
      .agy-shell .surface-composer .surface-composer-card [class*="border"] {
        background: transparent !important;
        backdrop-filter: none !important;
        border-color: transparent !important;
        box-shadow: none !important;
        position: relative;
        z-index: 2;
      }

      .agy-shell .surface-composer + div,
      .agy-shell .surface-composer [data-testid="input-box-bottom-toolbar"] span {
        color: var(--tt-text-muted);
      }

      .agy-shell .surface-composer [data-testid="input-send-button"],
      .agy-shell .surface-composer button[type="submit"] {
        box-shadow: 0 0 12px rgba(251, 191, 36, 0.32) !important;
      }
      ` : isBambooInput ? `
      .surface-composer {
        border: none !important;
        border-left: none !important;
        border-right: none !important;
        border-radius: 8px !important;
        background: var(--tt-glass-bg) !important;
        padding: var(--tt-safe-padding-input) !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55), 0 0 18px rgba(52, 245, 197, 0.20) !important;
        position: relative !important;
        z-index: 1 !important;
      }

      .surface-composer-card {
        background: transparent !important;
        backdrop-filter: none !important;
        border-radius: 8px !important;
        border: none !important;
        position: relative;
        z-index: 2;
      }

      .surface-composer + div,
      .surface-composer [data-testid="input-box-bottom-toolbar"] span {
        color: var(--tt-text-muted);
      }

      .surface-composer [data-testid="input-send-button"],
      .surface-composer button[type="submit"] {
        box-shadow: 0 0 12px rgba(251, 191, 36, 0.32) !important;
      }
      ` : `
      .surface-composer {
        background: ${inputOuterBorder} !important;
        border-radius: 16px !important;
        padding: 1.5px !important;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5), 0 0 14px ${bubbleTheme.glow} !important;
        position: relative !important;
      }

      .surface-composer-card {
        background: ${inputCardBg} !important;
        backdrop-filter: none !important;
        border-radius: 14.5px !important;
        border: ${bubbleTheme.innerBorder || '1px solid rgba(255, 255, 255, 0.07)'} !important;
      }
      `}

      /* High-contrast pill badges for top composer bar (adaptive light/dark theme) */
      .surface-composer [data-testid="project-selector-trigger"],
      .surface-composer [data-testid="branch-pill-trigger"],
      .surface-composer [aria-label="Select Environment"],
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"] {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border: 1px solid ${pillBorder} !important;
        border-radius: 9999px !important;
        font-weight: 500 !important;
        box-shadow: 0 1px 6px rgba(0, 0, 0, 0.25) !important;
        margin: 1px 2px !important;
        transition: background-color 0.15s ease, border-color 0.15s ease !important;
      }
      .surface-composer [data-testid="branch-pill-trigger"],
      .surface-composer [aria-label="Select Environment"],
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button:not([data-testid="project-selector-trigger"]),
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"]:not([data-testid="project-selector-trigger"]) {
        padding-left: 8px !important;
        padding-right: 7px !important;
        gap: 4px !important;
      }
      .surface-composer [data-testid="project-selector-trigger"]:hover,
      .surface-composer [data-testid="branch-pill-trigger"]:hover,
      .surface-composer [aria-label="Select Environment"]:hover,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button:hover,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"]:hover {
        background: ${pillHoverBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        color: ${pillText} !important;
      }
      .surface-composer [data-testid="project-selector-trigger"] *,
      .surface-composer [data-testid="branch-pill-trigger"] *,
      .surface-composer [aria-label="Select Environment"] *,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button *,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"] * {
        color: ${pillText} !important;
      }
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] .ml-auto > * {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border-radius: 9999px !important;
        padding: 2px 8px !important;
      }

      ${bubbleStickerCss}
      ${inputStickerCss}

      ${(!isBambooBubble || !hasF2Master || !isBambooInput || !hasF3Master) ? `
      @media (max-width: 640px) {
        ${[
          !(isBambooBubble && hasF2Master) ? '.agy-user-bubble-frame::before' : '',
          !(isBambooInput && hasF3Master) && !isBambooInput ? '.surface-composer::before' : ''
        ].filter(Boolean).join(',\n        ') || '.agy-noop-mobile-sticker'} {
          transform: scale(0.78);
          transform-origin: bottom right;
        }
      }
      ` : ''}

      .settings-modal-container {
        background: ${modalBg} !important;
        border: 1px solid ${mainTheme.borderColor} !important;
        box-shadow: 0 12px 48px rgba(0, 0, 0, 0.75), 0 0 24px ${mainTheme.glow} !important;
        backdrop-filter: none !important;
      }

      .agy-overlay.surface-glass.overflow-y-auto {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      #agy-custom-theme-modal-dialog {
        background: ${modalBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.9), 0 0 32px ${mainTheme.glow} !important;
      }
      #agy-custom-theme-modal-header {
        background: ${mainTheme.modalHeaderBg || 'rgba(22, 16, 14, 0.85)'} !important;
      }
      #agy-custom-theme-badge {
        color: ${mainTheme.primary} !important;
        border-color: ${mainTheme.borderColor} !important;
        background: ${mainTheme.glow} !important;
      }
      #agy-custom-theme-sidebar-btn svg {
        color: ${mainTheme.primary} !important;
      }
      .agy-shell > #agy-live-bg-layer,
      #agy-live-bg-layer {
        display: block !important;
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        z-index: 0 !important;
        pointer-events: none !important;
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      #agy-live-bg-layer.agy-bg-hidden {
        display: none !important;
      }
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] > #agy-live-bg-layer {
        clip-path: var(--agy-hole-clip, none) !important;
      }
      .agy-shell [data-agy-greeting] {
        font-size: 0 !important;
        line-height: 0 !important;
        color: transparent !important;
        text-shadow: none !important;
      }
      .agy-shell [data-agy-greeting]::after {
        content: attr(data-agy-greeting);
        font-family: 'AgyTawaMali', 'Mali', 'Segoe Print', 'Comic Sans MS', cursive !important;
        font-size: clamp(22px, 2.15vw, 29px) !important;
        line-height: 1.44 !important;
        font-weight: 500 !important;
        color: ${isLight ? '#0f172a' : '#f8fafc'} !important;
        text-shadow: ${isLight ? '0 1px 2px rgba(255, 255, 255, 0.55)' : '0 2px 15px rgba(0, 0, 0, 0.85), 0 1px 4px rgba(0, 0, 0, 0.65)'} !important;
        display: block !important;
        text-align: center !important;
        letter-spacing: 0.01em !important;
        max-width: 820px;
        margin: 0 auto;
        white-space: normal !important;
        ${hasNganNguyet ? 'transform: translateY(-42px) !important;' : ''}
      }
      ${hasNganNguyet ? `
      /* === KHÍ LINH NGÂN NGUYỆT (BÁM VIỀN NGỌC TRÊN .surface-composer) === */
      .agy-ngan-nguyet-rail {
        position: absolute !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 100% !important;
        height: 124px !important;
        padding-top: 20px !important;
        box-sizing: border-box !important;
        pointer-events: none !important;
        overflow: visible !important;
        z-index: 30 !important;
      }
      .agy-ngan-nguyet-sprite {
        --mascot-action-scale: 1;
        position: absolute !important;
        bottom: 4px !important;
        height: 95px !important;
        width: auto !important;
        overflow: visible !important;
        transform: translateX(-50%) scale(var(--mascot-action-scale, 1)) !important;
        transform-origin: 50% 100% !important;
        pointer-events: auto !important;
        cursor: pointer !important;
        user-select: none !important;
        transition: opacity 180ms ease !important;
        will-change: opacity !important;
      }
      .agy-ngan-nguyet-sprite[data-pose="stand"] { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="sit"]   { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="lie"]   { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="sleep"] { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="cheer"] { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="think"] { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-pose="juggle"] { --mascot-action-scale: 1; height: 95px !important; bottom: 4px !important; }
      .agy-ngan-nguyet-sprite[data-dimmed="1"]   { opacity: 0.35 !important; }
      .agy-ngan-nguyet-sprite[data-collapsed="1"] { display: none !important; }
      .agy-ngan-nguyet-stage {
        position: relative !important;
        display: block !important;
        height: 100% !important;
        width: auto !important;
        overflow: visible !important;
        pointer-events: none !important;
        transform-origin: 50% 100% !important;
        opacity: 1 !important;
        transform: scale(1) translateY(0) !important;
        transition: opacity 160ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1) !important;
        will-change: transform, opacity !important;
      }
      .agy-ngan-nguyet-flip {
        position: relative !important;
        display: block !important;
        height: 100% !important;
        width: auto !important;
        overflow: visible !important;
        pointer-events: none !important;
        transform-origin: 50% 100% !important;
        transform: scaleX(1) !important;
      }
      .agy-ngan-nguyet-sprite[data-facing="left"] .agy-ngan-nguyet-flip {
        transform: scaleX(-1) !important;
      }
      .agy-ngan-nguyet-sprite[data-teleport="out"] .agy-ngan-nguyet-stage {
        opacity: 0 !important;
        transform: scale(0.86) translateY(-6px) !important;
      }
      .agy-ngan-nguyet-sprite[data-teleport="in"] .agy-ngan-nguyet-stage {
        animation: agyNnMistArrive 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
      }
      .agy-ngan-nguyet-video {
        display: block !important;
        position: absolute !important;
        left: 50% !important;
        bottom: 0 !important;
        transform: translateX(-50%) !important;
        height: 100% !important;
        width: auto !important;
        max-width: none !important;
        opacity: 0 !important;
        pointer-events: none !important;
        user-select: none !important;
        object-fit: contain !important;
        overflow: visible !important;
        background: transparent !important;
        transition: opacity 220ms ease !important;
        will-change: opacity !important;
        filter: brightness(0.92) contrast(1.04) saturate(0.95) drop-shadow(0 3px 4px rgba(0, 0, 0, 0.78)) drop-shadow(0 2px 7px rgba(52, 245, 197, 0.34)) !important;
      }
      .agy-ngan-nguyet-sprite[data-pose="stand"] .agy-ngan-nguyet-video[data-pose="stand"],
      .agy-ngan-nguyet-sprite[data-pose="sit"] .agy-ngan-nguyet-video[data-pose="sit"],
      .agy-ngan-nguyet-sprite[data-pose="lie"] .agy-ngan-nguyet-video[data-pose="lie"],
      .agy-ngan-nguyet-sprite[data-pose="sleep"] .agy-ngan-nguyet-video[data-pose="sleep"],
      .agy-ngan-nguyet-sprite[data-pose="cheer"] .agy-ngan-nguyet-video[data-pose="cheer"],
      .agy-ngan-nguyet-sprite[data-pose="think"] .agy-ngan-nguyet-video[data-pose="think"],
      .agy-ngan-nguyet-sprite[data-pose="juggle"] .agy-ngan-nguyet-video[data-pose="juggle"] {
        position: relative !important;
        left: auto !important;
        bottom: auto !important;
        transform: scaleX(1) !important;
        opacity: 1 !important;
      }
      .agy-ngan-nguyet-mist {
        position: absolute !important;
        bottom: -12px !important;
        width: 114px !important;
        height: 106px !important;
        transform: translateX(-50%) scale(0.45) !important;
        transform-origin: bottom center !important;
        pointer-events: none !important;
        opacity: 0 !important;
        z-index: 31 !important;
        will-change: transform, opacity !important;
        background:
          radial-gradient(ellipse 52% 46% at 50% 62%, rgba(236, 254, 255, 0.88) 0%, rgba(167, 243, 208, 0.56) 34%, rgba(52, 245, 197, 0.22) 60%, rgba(52, 245, 197, 0) 78%),
          radial-gradient(ellipse 40% 34% at 32% 48%, rgba(226, 232, 240, 0.62) 0%, rgba(148, 163, 184, 0.2) 52%, transparent 76%),
          radial-gradient(ellipse 42% 34% at 70% 52%, rgba(209, 250, 229, 0.58) 0%, rgba(52, 245, 197, 0.16) 54%, transparent 78%) !important;
      }
      .agy-ngan-nguyet-mist::before,
      .agy-ngan-nguyet-mist::after {
        content: '' !important;
        position: absolute !important;
        inset: 0 !important;
        pointer-events: none !important;
      }
      .agy-ngan-nguyet-mist::before {
        background:
          radial-gradient(circle 22px at 26% 64%, rgba(241, 245, 249, 0.72) 0%, rgba(203, 213, 225, 0.24) 55%, transparent 78%),
          radial-gradient(circle 20px at 74% 40%, rgba(167, 243, 208, 0.64) 0%, rgba(52, 245, 197, 0.18) 52%, transparent 78%) !important;
        transform: translateY(4px) scale(0.92) !important;
      }
      .agy-ngan-nguyet-mist::after {
        background:
          radial-gradient(circle 24px at 52% 34%, rgba(236, 254, 255, 0.76) 0%, rgba(110, 231, 183, 0.28) 48%, transparent 76%) !important;
        transform: translateY(-4px) scale(1.04) !important;
      }
      .agy-ngan-nguyet-mist.active {
        animation: agyNnMistPuff 440ms cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
      }
      .agy-ngan-nguyet-moon-badge {
        position: absolute !important;
        left: 66% !important;
        right: auto !important;
        bottom: 4px !important;
        width: 24px !important;
        height: 24px !important;
        border-radius: 999px !important;
        background: rgba(6, 18, 20, 0.86) !important;
        border: 1px solid rgba(52, 245, 197, 0.48) !important;
        color: #fde68a !important;
        font-size: 13px !important;
        line-height: 1 !important;
        display: none !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        pointer-events: auto !important;
        transform: translateX(-50%) !important;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.55), 0 0 8px rgba(52, 245, 197, 0.25) !important;
        transition: transform 160ms ease, border-color 160ms ease !important;
        padding: 0 !important;
      }
      .agy-ngan-nguyet-moon-badge:hover {
        transform: translateX(-50%) scale(1.12) !important;
        border-color: rgba(253, 230, 138, 0.85) !important;
      }
      .agy-ngan-nguyet-moon-badge[data-visible="1"] {
        display: inline-flex !important;
      }
      @keyframes agyNnMistArrive {
        0%   { opacity: 0; transform: scale(0.88) translateY(-5px); }
        65%  { opacity: 1; transform: scale(1.02) translateY(0); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes agyNnMistPuff {
        0%   { opacity: 0; transform: translateX(-50%) scale(0.45) translateY(6px); }
        28%  { opacity: 0.96; transform: translateX(-50%) scale(1.06) translateY(-4px); }
        100% { opacity: 0; transform: translateX(-50%) scale(1.36) translateY(-16px); }
      }
      ` : ''}
    `;

    syncTitleBarOverlay(st);
    scheduleTitleBarSync(st);
    syncEmptyGreeting(st);
    syncNganNguyet(st);
  }

  function syncTitleBarOverlay(stOverride) {
    const st = stOverride || getState();
    const activeTh = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({
          color: st.wpEnabled ? '#00000000' : '#111114',
          symbolColor: (st.wpEnabled && activeTh.isLight) ? '#0f172a' : '#f8fafc'
        });
      } catch (e) {}
    }
  }

  function clearTitleBarTimers() {
    if (Array.isArray(window.__AGY_TBO_TIMERS__)) {
      window.__AGY_TBO_TIMERS__.forEach(id => clearTimeout(id));
    }
    window.__AGY_TBO_TIMERS__ = [];
  }

  function scheduleTitleBarSync(stOverride) {
    clearTitleBarTimers();
    const st = stOverride || getState();
    syncTitleBarOverlay(st);
    [300, 900, 2000, 4000, 7000].forEach(ms => {
      window.__AGY_TBO_TIMERS__.push(setTimeout(() => syncTitleBarOverlay(), ms));
    });
  }

  function removeCustomTheme() {
    clearTitleBarTimers();
    clearRevealRaf();
    teardownBootOverlay();
    teardownNganNguyet();
    stopTaskAudio();
    if (window.__AGY_TASK_COMPLETE_TIMER__) {
      clearTimeout(window.__AGY_TASK_COMPLETE_TIMER__);
      window.__AGY_TASK_COMPLETE_TIMER__ = null;
    }
    if (window.__AGY_MODAL_OBSERVER__) {
      try { window.__AGY_MODAL_OBSERVER__.disconnect(); } catch (e) {}
      window.__AGY_MODAL_OBSERVER__ = null;
    }
    if (window.__AGY_TICK_RAF__) {
      cancelAnimationFrame(window.__AGY_TICK_RAF__);
      window.__AGY_TICK_RAF__ = 0;
    }
    if (window.__AGY_SHELL_RO__) {
      try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
      window.__AGY_SHELL_RO__ = null;
    }
    if (window.__AGY_SCROLL_AC__) {
      try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {}
    }
    const liveBgLayer = document.getElementById('agy-live-bg-layer');
    if (liveBgLayer) liveBgLayer.remove();
    const styleEl = document.getElementById('antigravity-custom-theme-active');
    if (styleEl) styleEl.remove();
    const fontStyleEl = document.getElementById('agy-greeting-font-style');
    if (fontStyleEl) fontStyleEl.remove();
    const navBtn = document.getElementById('agy-custom-theme-sidebar-btn');
    if (navBtn) navBtn.remove();
    const settingsBtn = document.getElementById('agy-custom-theme-settings-btn');
    if (settingsBtn) settingsBtn.remove();
    const modal = document.getElementById('agy-custom-theme-modal-backdrop');
    if (modal) modal.remove();
    document.querySelectorAll('[data-agy-greeting]').forEach((el) => {
      el.removeAttribute('data-agy-greeting');
      delete el.dataset.agyGreetingOrig;
    });
    const shell = findActiveShell();
    if (shell) {
      shell.classList.remove('agy-revealing');
      delete shell.dataset.agyHoleActive;
      shell.style.removeProperty('--agy-hole-clip');
      shell.style.removeProperty('--agy-l-glass-bg');
    }
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({ color: '#111114', symbolColor: '#f8fafc' });
      } catch (e) {}
    }
  }

  window.__ANTIGRAVITY_APPLY_CUSTOM_THEME__ = applyTheme;
  window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ = removeCustomTheme;
  window.__ANTIGRAVITY_OPEN_THEME_MODAL__ = openCustomThemeModal;

  function bootstrapEngineDom() {
    applyTheme();
    mountBootSequence(false);
  }
  if (document.body && document.head) {
    bootstrapEngineDom();
  } else {
    document.addEventListener('DOMContentLoaded', bootstrapEngineDom, { once: true });
  }

  function openCustomThemeModal() {
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      backdrop.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
        background: rgba(0, 0, 0, 0.65);
        backdrop-filter: blur(10px);
      `;

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" style="background: rgba(16, 12, 11, 0.97); border: 1.2px solid rgba(212, 148, 106, 0.35); border-radius: 18px; width: 100%; max-width: 900px; height: 86vh; max-height: 860px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.9), 0 0 32px rgba(224, 142, 85, 0.25); font-family: system-ui, -apple-system, sans-serif;">
          <div id="agy-custom-theme-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 18px 26px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(22, 16, 14, 0.85);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 17px; font-weight: 600; color: #f4f4f5; letter-spacing: -0.2px;">Custom Theme Studio</span>
              <span id="agy-custom-theme-badge" style="font-size: 11.5px; padding: 2.5px 9px; border-radius: 9999px; background: rgba(224, 142, 85, 0.2); color: #e08e55; font-weight: 500; border: 1px solid rgba(224, 142, 85, 0.3);">${THEME_KEYS.length} Preset${THEME_KEYS.length > 1 ? 's' : ''}</span>
            </div>
            <button id="agy-theme-modal-close-btn" type="button" style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); color: #d4d4d8; cursor: pointer; width: 30px; height: 30px; border-radius: 8px; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease;">✕</button>
          </div>
          <div id="agy-theme-modal-body" style="flex: 1; overflow-y: auto; height: 100%;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none') {
          backdrop.style.display = 'none';
        }
      });
    }

    backdrop.style.display = 'flex';
    const body = backdrop.querySelector('#agy-theme-modal-body');
    renderThemePanels(body);
  }

  function renderThemePanels(container) {
    const st = getState();
    const mainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const effUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const effAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');

    container.innerHTML = `
      <div id="agy-theme-scroll-container" style="padding: 24px 32px 48px 32px; max-width: 860px; margin: 0 auto; overflow-y: auto; height: 100%; color: #f4f4f5;">
        <div style="border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.cardBg || 'rgba(22, 16, 14, 0.72)'}; border-radius: 12px; padding: 16px 20px; margin-bottom: 14px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
              <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Wallpaper, Pre-Baked Blur & Config</div>
              <div style="font-size: 12.5px; color: #a1a1aa;">Balance artwork clarity, 120fps pre-baked frosted glass blur, or share config JSON.</div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-wp-toggle" type="checkbox" ${st.wpEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Backdrop
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a1a1aa;">
                Dim
                <input id="agy-dim-slider" type="range" min="15" max="92" value="${st.dimming}" style="width: 96px; cursor: pointer; accent-color: #ffffff; height: 5px;" />
                <span id="agy-dim-val" style="min-width: 32px; text-align: right;">${st.dimming}%</span>
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a1a1aa;">
                Blur
                <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 78px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-blur-val" style="min-width: 30px; text-align: right;">${st.glassBlur}px</span>
              </label>
              <div style="display: inline-flex; border-radius: 8px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.28);">
                <button id="agy-mode-image" type="button" style="padding: 4px 10px; font-size: 11.5px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Ảnh tĩnh</button>
                <button id="agy-mode-video" type="button" style="padding: 4px 10px; font-size: 11.5px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video động</button>
              </div>
              <label style="padding: 5px 10px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Chọn Ảnh / Video
                <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
              </label>
              <button id="agy-export-btn" type="button" style="padding: 5px 10px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Export JSON
              </button>
              <button id="agy-import-toggle" type="button" style="padding: 5px 10px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Import JSON
              </button>
              <button id="agy-reset-btn" type="button" style="padding: 5px 10px; border-radius: 8px; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.35); color: #fca5a5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Reset
              </button>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-boot-toggle" type="checkbox" ${st.bootIntro ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Boot Intro
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-sketch-toggle" type="checkbox" ${st.sketchReveal ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Vẽ nét → Loang màu
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-greeting-toggle" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Câu chào Custom
              </label>
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #d4d4d8; cursor: pointer;">
                <input id="agy-task-voice-toggle" type="checkbox" ${st.taskVoiceEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Voice xong Task
              </label>
              <span id="agy-upload-status" style="font-size: 11.5px; color: #93c5fd;"></span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <button id="agy-custom-vg-toggle" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Tùy chỉnh Voice &amp; Câu chào ▾
              </button>
              <button id="agy-replay-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Replay Intro
              </button>
              <button id="agy-replay-reveal-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">
                Replay Vẽ Nền
              </button>
            </div>
          </div>
          <div id="agy-custom-vg-box" style="display: none; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08);">
            <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Voice báo xong Task (Random)</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <button id="agy-task-voice-test" type="button" title="Nghe thử ngẫu nhiên" style="padding: 4px 8px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 11.5px; cursor: pointer;">🎲 Test</button>
                  <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                    Thêm Voice
                    <input id="agy-task-voice-upload" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" style="display: none;" />
                  </label>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 11.5px; color: #a1a1aa;">Âm lượng</span>
                <input id="agy-task-voice-vol" type="range" min="0" max="100" value="${st.taskVoiceVol}" style="flex: 1; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-task-voice-vol-val" style="min-width: 34px; text-align: right; font-size: 11.5px; color: #d4d4d8;">${st.taskVoiceVol}%</span>
              </div>
              <div id="agy-task-voice-list" style="display: flex; flex-direction: column; gap: 5px; max-height: 112px; overflow-y: auto;"></div>
              <div style="font-size: 11px; color: #71717a;">Chỉ tạo Audio khi tác vụ vừa xong rồi tự hủy (0 MB RAM khi rảnh).</div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Câu chào Custom (mỗi dòng 1 câu)</span>
                <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
              </div>
              <textarea id="agy-greeting-lines" rows="4" placeholder="Nhập câu chào riêng của bạn (mỗi dòng 1 câu)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.38); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
              <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button id="agy-greeting-reset" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa hết</button>
                <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Lưu câu chào</button>
              </div>
            </div>
          </div>
          <div id="agy-import-box" style="display: none; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.08);">
            <textarea id="agy-import-text" rows="3" placeholder='Paste exported theme config JSON here (e.g. {"themeName":"Midnight Obsidian","dimming":45,...})' style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.35); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 8px 10px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
            <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px;">
              <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
              <button id="agy-import-apply" type="button" style="padding: 5px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 12px; border: none; cursor: pointer;">Apply JSON</button>
            </div>
          </div>
        </div>

        <div style="border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.cardBg || 'rgba(22, 16, 14, 0.72)'}; border-radius: 12px; padding: 14px 20px; margin-bottom: 24px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div>
              <div style="font-size: 14px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Chat Avatars (User & AI Agent)</div>
              <div style="font-size: 12px; color: #a1a1aa;">Profile badges rendered beside chat messages (auto-compressed WebP).</div>
            </div>
            <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <div id="agy-user-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effUserAv ? '' : 'U'}</div>
                <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                  User
                  <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <button id="agy-user-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <div id="agy-agent-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effAgentAv ? '' : 'AI'}</div>
                <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                  Agent
                  <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                </label>
                <button id="agy-agent-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.07);">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
              Size
              <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              <span id="agy-av-size-val" style="min-width: 34px;">${st.avatarSize}px</span>
            </label>
            <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
              Corner Radius
              <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              <span id="agy-av-rad-val" style="min-width: 34px;">${st.avatarRadius}%</span>
            </label>
          </div>
        </div>

        <div id="agy-presets-section"></div>
      </div>
    `;

    const slider = container.querySelector('#agy-dim-slider');
    const valLabel = container.querySelector('#agy-dim-val');
    slider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      valLabel.textContent = v + '%';
      applyTheme({ dimming: v });
    });

    const wpToggle = container.querySelector('#agy-wp-toggle');
    wpToggle.addEventListener('change', (e) => {
      applyTheme({ wpEnabled: e.target.checked });
    });

    const modeImgBtn = container.querySelector('#agy-mode-image');
    const modeVidBtn = container.querySelector('#agy-mode-video');
    const uploadStatus = container.querySelector('#agy-upload-status');
    function syncModeButtons(activeMode) {
      if (modeImgBtn) {
        modeImgBtn.style.background = activeMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeImgBtn.style.color = activeMode === 'image' ? '#ffffff' : '#a1a1aa';
        modeImgBtn.style.fontWeight = activeMode === 'image' ? '600' : '400';
      }
      if (modeVidBtn) {
        modeVidBtn.style.background = activeMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeVidBtn.style.color = activeMode === 'video' ? '#ffffff' : '#a1a1aa';
        modeVidBtn.style.fontWeight = activeMode === 'video' ? '600' : '400';
      }
    }
    if (modeImgBtn) {
      modeImgBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'image', wpEnabled: true });
        syncModeButtons('image');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }
    if (modeVidBtn) {
      modeVidBtn.addEventListener('click', () => {
        const curSt = getState();
        const curTh = THEMES[curSt.themeName] || {};
        const hasVid = Boolean(curSt.customVideo || curTh.wallpaperVideo);
        applyTheme({ wpMode: 'video', wpEnabled: true });
        syncModeButtons('video');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) {
          uploadStatus.textContent = hasVid ? '' : 'Hãy chọn một Video đã lưu bên dưới';
        }
        renderPresetsSection();
      });
    }

    const bootToggle = container.querySelector('#agy-boot-toggle');
    if (bootToggle) {
      bootToggle.addEventListener('change', (e) => {
        applyTheme({ bootIntro: e.target.checked });
      });
    }
    const sketchToggle = container.querySelector('#agy-sketch-toggle');
    if (sketchToggle) {
      sketchToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        applyTheme({ tawaGreeting: e.target.checked });
      });
    }
    function closeHostModalsForPreview() {
      const bd = document.getElementById('agy-custom-theme-modal-backdrop');
      if (bd) bd.style.display = 'none';
      const settingsBox = document.querySelector('.settings-modal-container');
      if (settingsBox) {
        const sr = settingsBox.getBoundingClientRect();
        const closeBtn = Array.from(settingsBox.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.top - sr.top) < 64 && (sr.right - r.right) < 64;
        });
        if (closeBtn) {
          closeBtn.click();
        } else {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        }
      }
    }
    const replayBootBtn = container.querySelector('#agy-replay-boot-btn');
    if (replayBootBtn) {
      replayBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true);
      });
    }
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        setTimeout(() => triggerSketchBloomReveal(false), 120);
      });
    }

    async function uploadMediaToServer(file, fallbackName) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return { ok: false, error: 'Chưa kết nối được theme daemon' };
      try {
        const resp = await fetch(`${base}/upload?name=${encodeURIComponent(file.name || fallbackName)}`, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file
        });
        const info = await resp.json().catch(() => null);
        if (resp.ok && info && info.url) {
          return { ...info, ok: true };
        }
        return { ok: false, error: (info && info.error) || `HTTP ${resp.status}` };
      } catch (err) {
        return { ok: false, error: (err && err.message) || 'Lỗi mạng khi tải lên' };
      }
    }

    function triggerRevealOnReady(kind) {
      if (!getState().sketchReveal) return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (vidEl.readyState >= 2) onReady();
          else vidEl.addEventListener('loadeddata', onReady, { once: true });
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (imgEl.complete) onReady();
          else imgEl.addEventListener('load', onReady, { once: true });
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      if (uploadStatus) uploadStatus.textContent = isVideo ? 'Đang nạp video...' : 'Đang nạp ảnh nền...';

      const uploaded = await uploadMediaToServer(file, isVideo ? 'custom.mp4' : 'custom.png');
      let mediaUrl = uploaded && uploaded.ok && uploaded.url ? uploaded.url : '';
      const displayName = file.name || (uploaded && uploaded.name) || (isVideo ? 'Custom Video' : 'Custom Image');

      if (!mediaUrl) {
        if (isVideo) {
          wpUpload.value = '';
          if (uploadStatus) {
            uploadStatus.textContent = `Lỗi lưu video: ${(uploaded && uploaded.error) || 'Không thể lưu vào theme_daemon!'}`;
          }
          return;
        }
        if (file.size <= 10 * 1024 * 1024) {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          });
        } else {
          wpUpload.value = '';
          if (uploadStatus) {
            uploadStatus.textContent = `Lỗi lưu ảnh: ${(uploaded && uploaded.error) || 'Tệp quá lớn!'}`;
          }
          return;
        }
      }

      wpUpload.value = '';
      if (!mediaUrl) {
        if (uploadStatus) uploadStatus.textContent = 'Không đọc được tệp đã chọn!';
        return;
      }

      const nextList = upsertSavedMedia(kind, {
        url: mediaUrl,
        name: displayName,
        addedAt: Date.now()
      });

      if (isVideo) {
        applyTheme({ wpMode: 'video', customVideo: mediaUrl, savedVideos: nextList, wpEnabled: true });
        syncModeButtons('video');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại video đã lưu!' : 'Đã lưu & cập nhật video nền!';
      } else {
        applyTheme({ wpMode: 'image', customWp: mediaUrl, savedImages: nextList, wpEnabled: true });
        syncModeButtons('image');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại ảnh đã lưu!' : 'Đã lưu & cập nhật ảnh nền!';
      }
      if (wpToggle) wpToggle.checked = true;
      renderPresetsSection();
      triggerRevealOnReady(kind);
    });

    const userAvUpload = container.querySelector('#agy-user-av-upload');
    const userAvPreview = container.querySelector('#agy-user-av-preview');
    const userAvClear = container.querySelector('#agy-user-av-clear');
    const agentAvUpload = container.querySelector('#agy-agent-av-upload');
    const agentAvPreview = container.querySelector('#agy-agent-av-preview');
    const agentAvClear = container.querySelector('#agy-agent-av-clear');

    function syncAvPreview(el, url, fallbackText) {
      if (!el) return;
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.textContent = '';
      } else {
        el.style.backgroundImage = 'none';
        el.textContent = fallbackText;
      }
    }

    if (userAvUpload) {
      userAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ userAvatar: dataUrl });
          syncAvPreview(userAvPreview, dataUrl, 'U');
        });
      });
    }
    if (userAvClear) {
      userAvClear.addEventListener('click', () => {
        applyTheme({ userAvatar: 'none' });
        syncAvPreview(userAvPreview, '', 'U');
      });
    }
    if (agentAvUpload) {
      agentAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ agentAvatar: dataUrl });
          syncAvPreview(agentAvPreview, dataUrl, 'AI');
        });
      });
    }
    if (agentAvClear) {
      agentAvClear.addEventListener('click', () => {
        applyTheme({ agentAvatar: 'none' });
        syncAvPreview(agentAvPreview, '', 'AI');
      });
    }

    const blurSlider = container.querySelector('#agy-blur-slider');
    const blurLabel = container.querySelector('#agy-blur-val');
    if (blurSlider) {
      blurSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (blurLabel) blurLabel.textContent = v + 'px';
        applyTheme({ glassBlur: v });
      });
    }

    const avSizeSlider = container.querySelector('#agy-av-size');
    const avSizeVal = container.querySelector('#agy-av-size-val');
    if (avSizeSlider) {
      avSizeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avSizeVal) avSizeVal.textContent = v + 'px';
        applyTheme({ avatarSize: v });
      });
    }

    const avRadSlider = container.querySelector('#agy-av-rad');
    const avRadVal = container.querySelector('#agy-av-rad-val');
    if (avRadSlider) {
      avRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avRadVal) avRadVal.textContent = v + '%';
        if (userAvPreview) userAvPreview.style.borderRadius = v + '%';
        if (agentAvPreview) agentAvPreview.style.borderRadius = v + '%';
        applyTheme({ avatarRadius: v });
      });
    }

    const exportBtn = container.querySelector('#agy-export-btn');
    const importToggle = container.querySelector('#agy-import-toggle');
    const importBox = container.querySelector('#agy-import-box');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Export JSON'; }, 1500);
          }).catch(() => {
            if (importBox && importText) {
              importBox.style.display = 'flex';
              importText.value = json;
              importText.select();
            }
          });
        } else if (importBox && importText) {
          importBox.style.display = 'flex';
          importText.value = json;
          importText.select();
        }
      });
    }
    if (importToggle && importBox) {
      importToggle.addEventListener('click', () => {
        importBox.style.display = importBox.style.display === 'none' ? 'flex' : 'none';
        if (importMsg) importMsg.textContent = '';
      });
    }
    if (importApply && importText) {
      importApply.addEventListener('click', () => {
        try {
          const parsed = JSON.parse(importText.value.trim());
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Config must be a JSON object');
          }
          const allowed = {};
          const keys = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'customBootVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius', 'bootIntro', 'sketchReveal', 'tawaGreeting'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
        }
      });
    }

    const resetBtn = container.querySelector('#agy-reset-btn');
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_CUSTOM_WP);
      localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
      localStorage.removeItem(STORAGE_WP_MODE);
      localStorage.removeItem(STORAGE_USER_AVATAR);
      localStorage.removeItem(STORAGE_AGENT_AVATAR);
      localStorage.removeItem(STORAGE_GLASS_BLUR);
      localStorage.removeItem(STORAGE_AVATAR_SIZE);
      localStorage.removeItem(STORAGE_AVATAR_RADIUS);
      localStorage.removeItem(STORAGE_THEME);
      localStorage.removeItem(STORAGE_BUBBLE);
      localStorage.removeItem(STORAGE_INPUT);
      localStorage.removeItem(STORAGE_DIMMING);
      localStorage.removeItem(STORAGE_WP_ENABLED);
      localStorage.removeItem(STORAGE_BOOT_INTRO);
      localStorage.removeItem(STORAGE_BOOT_VIDEO);
      localStorage.removeItem(STORAGE_SKETCH_REVEAL);
      localStorage.removeItem(STORAGE_TAWA_GREETING);
      localStorage.removeItem(STORAGE_TASK_VOICE_ENABLED);
      localStorage.removeItem(STORAGE_TASK_VOICE_VOL);
      localStorage.removeItem(STORAGE_CUSTOM_GREETINGS);
      const defTh = THEMES[DEFAULT_THEME_KEY] || {};
      const defMode = defTh.wallpaperVideo ? 'video' : 'image';
      applyTheme({
        themeName: DEFAULT_THEME_KEY,
        bubbleName: DEFAULT_THEME_KEY,
        inputStyle: 'sync',
        dimming: 69,
        wpEnabled: true,
        wpMode: defMode,
        customWp: '',
        customVideo: '',
        customBootVideo: '',
        taskVoiceEnabled: true,
        taskVoiceVol: 85,
        customGreetings: [],
        userAvatar: '',
        agentAvatar: '',
        glassBlur: 3,
        avatarSize: 32,
        avatarRadius: 50,
        bootIntro: true,
        sketchReveal: true,
        tawaGreeting: true
      });
      syncModeButtons(defMode);
      if (bootToggle) bootToggle.checked = true;
      if (sketchToggle) sketchToggle.checked = true;
      if (greetingToggle) greetingToggle.checked = true;
      if (taskVoiceToggle) taskVoiceToggle.checked = true;
      if (taskVoiceVolSlider) taskVoiceVolSlider.value = 85;
      if (taskVoiceVolVal) taskVoiceVolVal.textContent = '85%';
      if (greetingLinesEl) greetingLinesEl.value = '';
      renderTaskVoiceList();
      window.__AGY_GREETING_NEED_FRESH__ = true;
      syncEmptyGreeting();
      if (uploadStatus) uploadStatus.textContent = '';
      syncAvPreview(userAvPreview, defTh.userAvatar || '', 'U');
      syncAvPreview(agentAvPreview, defTh.agentAvatar || '', 'AI');
      if (userAvPreview) userAvPreview.style.borderRadius = '50%';
      if (agentAvPreview) agentAvPreview.style.borderRadius = '50%';
      if (slider) slider.value = 69;
      if (valLabel) valLabel.textContent = '69%';
      if (blurSlider) blurSlider.value = 3;
      if (blurLabel) blurLabel.textContent = '3px';
      if (avSizeSlider) avSizeSlider.value = 32;
      if (avSizeVal) avSizeVal.textContent = '32px';
      if (avRadSlider) avRadSlider.value = 50;
      if (avRadVal) avRadVal.textContent = '50%';
      if (wpToggle) wpToggle.checked = true;

      renderPresetsSection();
    });

    const taskVoiceToggle = container.querySelector('#agy-task-voice-toggle');
    const customVgToggle = container.querySelector('#agy-custom-vg-toggle');
    const customVgBox = container.querySelector('#agy-custom-vg-box');
    const taskVoiceUpload = container.querySelector('#agy-task-voice-upload');
    const taskVoiceTestBtn = container.querySelector('#agy-task-voice-test');
    const taskVoiceVolSlider = container.querySelector('#agy-task-voice-vol');
    const taskVoiceVolVal = container.querySelector('#agy-task-voice-vol-val');
    const taskVoiceListEl = container.querySelector('#agy-task-voice-list');
    const greetingLinesEl = container.querySelector('#agy-greeting-lines');
    const greetingSaveBtn = container.querySelector('#agy-greeting-save');
    const greetingResetBtn = container.querySelector('#agy-greeting-reset');
    const greetingMsgEl = container.querySelector('#agy-greeting-msg');

    function renderTaskVoiceList() {
      if (!taskVoiceListEl) return;
      const voices = getMediaLibrary('audio');
      if (voices.length === 0) {
        taskVoiceListEl.innerHTML = `<div style="font-size: 11.5px; color: #71717a; padding: 6px 2px;">Chưa có file voice nào. Bấm "Thêm Voice" để nạp 1 hoặc nhiều file .mp3/.wav/.ogg/.m4a.</div>`;
        return;
      }
      taskVoiceListEl.innerHTML = voices.map((v, idx) => `
        <div style="display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.10); background: rgba(255,255,255,0.03);">
          <span style="font-size: 10.5px; color: #93c5fd; min-width: 16px;">#${idx + 1}</span>
          <span style="flex: 1; font-size: 11.5px; color: #e4e4e7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
          <button type="button" class="agy-tv-play-btn" data-url="${escapeHtml(v.url)}" title="Nghe thử" style="padding: 2px 6px; border-radius: 5px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 10.5px; cursor: pointer;">▶</button>
          <button type="button" class="agy-tv-del-btn" data-url="${escapeHtml(v.url)}" title="Xóa voice" style="padding: 2px 6px; border-radius: 5px; background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.28); color: #fca5a5; font-size: 10.5px; cursor: pointer;">✕</button>
        </div>
      `).join('');

      taskVoiceListEl.querySelectorAll('.agy-tv-play-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) playOneShotTaskAudio(url, getState().taskVoiceVol);
        });
      });
      taskVoiceListEl.querySelectorAll('.agy-tv-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) deleteSavedMediaItem('audio', url);
        });
      });
    }

    if (taskVoiceToggle) {
      taskVoiceToggle.addEventListener('change', (e) => {
        applyTheme({ taskVoiceEnabled: e.target.checked });
      });
    }
    if (taskVoiceVolSlider) {
      taskVoiceVolSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (taskVoiceVolVal) taskVoiceVolVal.textContent = v + '%';
        applyTheme({ taskVoiceVol: v });
      });
    }
    if (taskVoiceTestBtn) {
      taskVoiceTestBtn.addEventListener('click', () => {
        playRandomTaskVoice(true);
      });
    }
    if (taskVoiceUpload) {
      taskVoiceUpload.addEventListener('change', async (e) => {
        const files = Array.from((e.target && e.target.files) || []);
        if (files.length === 0) return;
        if (uploadStatus) uploadStatus.textContent = `Đang nạp ${files.length} voice...`;
        let nextVoices = getMediaLibrary('audio');
        for (const file of files) {
          const uploaded = await uploadMediaToServer(file, 'task_voice.mp3');
          let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
          const displayName = (uploaded && uploaded.name) || file.name || 'Task Voice';
          if (!mediaUrl) {
            mediaUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            });
          }
          if (mediaUrl) {
            nextVoices = upsertSavedMedia('audio', { url: mediaUrl, name: displayName, addedAt: Date.now() });
          }
        }
        taskVoiceUpload.value = '';
        applyTheme({ taskVoices: nextVoices, taskVoiceEnabled: true });
        if (taskVoiceToggle) taskVoiceToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = `Đã thêm ${files.length} voice (${nextVoices.length} tổng)!`;
        renderTaskVoiceList();
      });
    }

    if (customVgToggle && customVgBox) {
      customVgToggle.addEventListener('click', () => {
        const isHidden = customVgBox.style.display === 'none';
        customVgBox.style.display = isHidden ? 'grid' : 'none';
        customVgToggle.textContent = isHidden ? 'Tùy chỉnh Voice & Câu chào ▴' : 'Tùy chỉnh Voice & Câu chào ▾';
      });
    }
    if (greetingSaveBtn && greetingLinesEl) {
      greetingSaveBtn.addEventListener('click', () => {
        const lines = normalizeGreetingLines(greetingLinesEl.value.split(/\r?\n/));
        applyTheme({ customGreetings: lines, tawaGreeting: true });
        if (greetingToggle) greetingToggle.checked = true;
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = lines.length > 0 ? `Đã lưu (${lines.length} câu)` : 'Đã xóa câu chào custom';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }
    if (greetingResetBtn && greetingLinesEl) {
      greetingResetBtn.addEventListener('click', () => {
        greetingLinesEl.value = '';
        applyTheme({ customGreetings: [] });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = 'Đã xóa danh sách câu chào';
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }

    async function deleteSavedMediaItem(kind, targetUrl) {
      const isVideo = kind === 'video';
      const isAudio = kind === 'audio';
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base && canonicalMediaKey(targetUrl).startsWith('user_media/')) {
        try {
          const resp = await fetch(`${base}/delete_media`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: targetUrl })
          });
          if (resp.ok) {
            const info = await resp.json();
            if (info && info.media) {
              window.__AGY_USER_MEDIA__ = info.media;
            }
          }
        } catch (err) {}
      }

      const nextList = removeSavedMediaFromStore(kind, targetUrl);
      const curSt = getState();
      const patch = isVideo ? { savedVideos: nextList } : (isAudio ? { taskVoices: nextList } : { savedImages: nextList });
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && !isAudio && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? 'Đã xóa video khỏi thư viện!' : (isAudio ? 'Đã xóa voice khỏi danh sách!' : 'Đã xóa ảnh khỏi thư viện!');
      }
      if (isAudio) {
        renderTaskVoiceList();
      } else {
        renderPresetsSection();
      }
    }

    function renderPresetsSection() {
      const host = container.querySelector('#agy-presets-section');
      if (!host) return;
      const curSt = getState();
      const isVideoTab = curSt.wpMode === 'video';
      const builtInKeys = THEME_KEYS.filter((name) => {
        const th = THEMES[name] || {};
        const isLive = Boolean(th.wallpaperVideo || th.mediaType === 'video');
        return isVideoTab ? isLive : !isLive;
      });
      const savedItems = getMediaLibrary(isVideoTab ? 'video' : 'image');
      const totalCount = builtInKeys.length + savedItems.length;

      const headerBadge = document.getElementById('agy-custom-theme-badge');
      if (headerBadge) {
        headerBadge.textContent = `${totalCount} ${isVideoTab ? 'Video' : 'Ảnh'}`;
      }

      const builtInHtml = builtInKeys.map((name) => {
        const th = THEMES[name];
        const activeCustom = isVideoTab ? curSt.customVideo : curSt.customWp;
        const isSelected = name === curSt.themeName && !activeCustom;
        const wpThumb = resolveMediaUrl(th.wallpaper);
        const thumbBg = wpThumb
          ? `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(14,12,12,0.85)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card" data-name="${escapeHtml(name)}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 14px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${escapeHtml(th.concept || '')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      const savedHtml = savedItems.map((item) => {
        const resolvedUrl = resolveMediaUrl(item.url);
        const isSelected = isVideoTab
          ? isSameMediaUrl(curSt.customVideo, item.url)
          : isSameMediaUrl(curSt.customWp, item.url);
        const displayName = item.name || deriveMediaName(item.url, isVideoTab ? 'Saved Video' : 'Saved Image');
        const deleteBtnHtml = `
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" title="Xóa khỏi thư viện" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const previewInner = isVideoTab
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;">VIDEO</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">ẢNH</span>
          `;

        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${isVideoTab ? 'Video đã lưu' : 'Ảnh tĩnh đã lưu'}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Theme Presets — ${isVideoTab ? 'Video động' : 'Ảnh tĩnh'} (${totalCount})</div>
        <div style="font-size: 12.5px; color: #a1a1aa; margin-bottom: 14px;">${isVideoTab ? 'Live wallpaper mặc định & toàn bộ video nền bạn đã từng chọn.' : 'Preset tĩnh mặc định & toàn bộ ảnh nền bạn đã từng chọn.'}</div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
          ${builtInHtml}
          ${savedHtml}
        </div>
      `;

      host.querySelectorAll('.agy-preset-card').forEach((card) => {
        card.addEventListener('click', () => {
          const name = card.dataset.name;
          if (isVideoTab) {
            applyTheme({ themeName: name, bubbleName: name, customVideo: '', wpMode: 'video', wpEnabled: true });
          } else {
            applyTheme({ themeName: name, bubbleName: name, customWp: '', wpMode: 'image', wpEnabled: true });
          }
          if (wpToggle) wpToggle.checked = true;
          if (uploadStatus) uploadStatus.textContent = '';

          renderPresetsSection();
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const vidThumb = card.querySelector('.agy-saved-vid-thumb');
        if (vidThumb) {
          card.addEventListener('mouseenter', () => {
            vidThumb.play().catch(() => {});
          });
          card.addEventListener('mouseleave', () => {
            vidThumb.pause();
          });
        }
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          const kind = card.dataset.kind || 'image';
          if (!url) return;
          if (kind === 'video') {
            applyTheme({ wpMode: 'video', customVideo: url, wpEnabled: true });
            syncModeButtons('video');
            if (uploadStatus) uploadStatus.textContent = '';
          } else {
            applyTheme({ wpMode: 'image', customWp: url, wpEnabled: true });
            syncModeButtons('image');
            if (uploadStatus) uploadStatus.textContent = '';
          }
          if (wpToggle) wpToggle.checked = true;
          renderPresetsSection();
          triggerRevealOnReady(kind);
        });
      });

      host.querySelectorAll('.agy-saved-delete-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          btn.style.background = 'rgba(220, 38, 38, 0.85)';
          btn.style.borderColor = 'rgba(248, 113, 113, 0.9)';
          btn.style.color = '#ffffff';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'rgba(10, 12, 18, 0.72)';
          btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
          btn.style.color = '#fca5a5';
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          if (!url) return;
          deleteSavedMediaItem(isVideoTab ? 'video' : 'image', url);
        });
      });
    }

    renderPresetsSection();
    renderTaskVoiceList();

    (async () => {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return;
      try {
        const resp = await fetch(`${base}/user_media_list`);
        if (!resp.ok) return;
        const info = await resp.json();
        if (info && info.ok) {
          window.__AGY_USER_MEDIA__ = {
            images: Array.isArray(info.images) ? info.images : [],
            videos: Array.isArray(info.videos) ? info.videos : [],
            audios: Array.isArray(info.audios) ? info.audios : []
          };
          if (document.body.contains(container)) {
            renderPresetsSection();
            renderTaskVoiceList();
          }
        }
      } catch (err) {}
    })();

  }

  // Match native anchors across English and Agy Powertools i18n translations.
  const CUSTOMIZATIONS_LABELS = new Set([
    'Customizations', 'Tùy chỉnh', '自定义', 'Anpassungen',
    'Personalizaciones', 'Personnalisations', 'カスタマイズ',
    '사용자 지정', 'Personalizações', 'Кастомизация', 'Özelleştirmeler'
  ]);
  const APPEARANCE_LABELS = new Set([
    'Appearance', 'Giao diện', '外观', 'Darstellung',
    'Apariencia', 'Apparence', '外観',
    '모양', 'Aparência', 'Внешний вид', 'Görünüm'
  ]);

  function findElementByLabels(root, selector, labels) {
    return Array.from(root.querySelectorAll(selector)).find(el => labels.has(el.textContent?.trim()));
  }

  function injectMainSidebarButton() {
    if (document.getElementById('agy-custom-theme-sidebar-btn')) return;

    const sidebar = document.querySelector('.bg-sidebar');
    if (!sidebar) return;

    const customSpan = findElementByLabels(sidebar, 'span', CUSTOMIZATIONS_LABELS);
    if (!customSpan) return;

    const row = customSpan.closest('a, button, div[role="button"], .group\\/headerbtn') || customSpan.parentElement;
    if (!row || !row.parentNode) return;

    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-sidebar-btn';
    btn.type = 'button';
    btn.className = 'w-full flex items-center gap-2.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer select-none';
    btn.style.cssText = 'text-align: left;';
    btn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
      <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Custom theme</span>
    `;

    row.parentNode.insertBefore(btn, row.nextSibling);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.__ANTIGRAVITY_OPEN_THEME_MODAL__();
    });
  }

  function injectSettingsModalButton() {
    const modal = document.querySelector('.settings-modal-container');
    if (!modal || document.getElementById('agy-custom-theme-settings-btn')) return;

    const appearanceHeader = findElementByLabels(modal, 'h2, h3', APPEARANCE_LABELS);
    if (!appearanceHeader) return;

    let targetContainer = appearanceHeader.parentElement;
    while (targetContainer && !targetContainer.className.includes('justify-between') && targetContainer !== modal) {
      targetContainer = targetContainer.parentElement;
    }

    if (!targetContainer || !targetContainer.parentNode) return;

    Array.from(targetContainer.parentNode.children).forEach(child => {
      if (child.id === 'agy-custom-theme-settings-btn') child.remove();
    });

    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-settings-btn';
    btn.type = 'button';
    btn.className = 'select-none rounded px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer text-white';
    btn.style.cssText = 'background: linear-gradient(135deg, #e08e55 0%, #b45309 100%); border: 1px solid rgba(251, 191, 36, 0.4); box-shadow: 0 2px 10px rgba(224, 142, 85, 0.3); margin-top: 8px; margin-bottom: 8px; display: inline-flex; align-items: center; gap: 6px;';
    btn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
      <span>Open Custom Theme Studio</span>
    `;

    targetContainer.parentNode.insertBefore(btn, targetContainer.nextSibling);

    btn.addEventListener('click', () => {
      window.__ANTIGRAVITY_OPEN_THEME_MODAL__();
    });
  }

  function hookSidebarScroll() {
    if (!window.__AGY_SCROLL_AC__) return;
    const scrollers = document.querySelectorAll('.agy-shell .bg-sidebar .overflow-y-auto');
    scrollers.forEach(sc => {
      if (sc.dataset.agyScrollBound) return;
      sc.dataset.agyScrollBound = '1';
      const sync = () => sc.classList.toggle('agy-scrolled', sc.scrollTop > 2);
      sync();
      sc.addEventListener('scroll', sync, { passive: true, signal: window.__AGY_SCROLL_AC__.signal });
    });
  }

  function syncShellMetrics() {
    const shell = findActiveShell();
    if (!shell) return;
    const split = shell.querySelector('[data-testid="sidebar-split"]');
    const sidebarPane = split ? split.firstElementChild : null;
    const titleBar = shell.querySelector('[class*="@container/titlebar"]');
    const sw = sidebarPane ? Math.round(sidebarPane.getBoundingClientRect().width) : 0;
    const shellRect = shell.getBoundingClientRect();
    const hdrBottom = titleBar ? Math.round(titleBar.getBoundingClientRect().bottom - shellRect.top) : 35;
    shell.style.setProperty('--agy-sidebar-w', sw + 'px');
    shell.style.setProperty('--agy-hdr-h', hdrBottom + 'px');

    const hasHoleAttr = document.body.getAttribute('data-has-browser-hole') === 'true';
    const holeEl = hasHoleAttr ? shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])') : null;
    if (holeEl) {
      if (window.__AGY_SHELL_RO__ && window.__AGY_HOLE_EL__ !== holeEl) {
        try { window.__AGY_SHELL_RO__.observe(holeEl); } catch (e) {}
        window.__AGY_HOLE_EL__ = holeEl;
      }
      const hRect = holeEl.getBoundingClientRect();
      if (hRect.width > 1 && hRect.height > 1) {
        const l = Math.max(0, Math.round(hRect.left - shellRect.left));
        const t = Math.max(0, Math.round(hRect.top - shellRect.top));
        const r = Math.max(l, Math.round(hRect.right - shellRect.left));
        const b = Math.max(t, Math.round(hRect.bottom - shellRect.top));
        shell.style.setProperty(
          '--agy-hole-clip',
          `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px, ${l}px ${t}px)`
        );
        shell.dataset.agyHoleActive = '1';
        delete shell.dataset.agySideGlass;
        return;
      }
    }
    window.__AGY_HOLE_EL__ = null;
    delete shell.dataset.agyHoleActive;
    shell.style.removeProperty('--agy-hole-clip');

    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (sideBody) {
      if (window.__AGY_SHELL_RO__ && window.__AGY_SIDE_EL__ !== sideBody) {
        try { window.__AGY_SHELL_RO__.observe(sideBody); } catch (e) {}
        window.__AGY_SIDE_EL__ = sideBody;
      }
      const sRect = sideBody.getBoundingClientRect();
      const hasContent = sideBody.children.length > 0;
      if (hasContent && sRect.width > 24 && sRect.height > 24 && sRect.left < shellRect.right - 8 && sRect.right > shellRect.left + 8) {
        const sl = Math.max(sw, Math.round(sRect.left - shellRect.left));
        const st = Math.max(hdrBottom, Math.round(sRect.top - shellRect.top));
        const sr = Math.min(Math.round(shellRect.width), Math.max(sl, Math.round(sRect.right - shellRect.left)));
        const sb = Math.min(Math.round(shellRect.height), Math.max(st, Math.round(sRect.bottom - shellRect.top)));
        if (sr - sl > 20 && sb - st > 20) {
          shell.style.setProperty('--agy-side-l', sl + 'px');
          shell.style.setProperty('--agy-side-t', st + 'px');
          shell.style.setProperty('--agy-side-r', sr + 'px');
          shell.style.setProperty('--agy-side-b', sb + 'px');
          shell.dataset.agySideGlass = '1';
          return;
        }
      }
    }
    delete shell.dataset.agySideGlass;
  }

  function hookShellMetrics() {
    const shell = findActiveShell();
    if (!shell) return;
    if (!shell.dataset.agyTboMounted) {
      shell.dataset.agyTboMounted = '1';
      scheduleTitleBarSync();
    }
    if (!window.__AGY_SHELL_RO__ && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncShellMetrics);
      ro.observe(shell);
      const sidebarPane = shell.querySelector('[data-testid="sidebar-split"]')?.firstElementChild;
      if (sidebarPane) ro.observe(sidebarPane);
      window.__AGY_SHELL_RO__ = ro;
    }
    syncShellMetrics();
  }

  function pickTawaGreeting() {
    const st = getState();
    const customList = Array.isArray(st.customGreetings) ? st.customGreetings.filter(Boolean) : [];
    const pool = customList.length > 0 ? customList : DEFAULT_CUSTOM_GREETINGS;
    if (!pool.length) return '';
    const prev = window.__AGY_LAST_GREETING__;
    const choices = pool.length > 1 ? pool.filter(s => s !== prev) : pool;
    const picked = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    window.__AGY_LAST_GREETING__ = picked;
    return picked;
  }

  function syncEmptyGreeting(stOverride) {
    const st = stOverride || getState();
    const shell = findActiveShell();
    if (!shell) return;
    const hasCustom = Array.isArray(st.customGreetings) && st.customGreetings.some(Boolean);
    if (!st.tawaGreeting || (!hasCustom && !DEFAULT_CUSTOM_GREETINGS.length)) {
      shell.querySelectorAll('[data-agy-greeting]').forEach((el) => {
        el.removeAttribute('data-agy-greeting');
        delete el.dataset.agyGreetingOrig;
      });
      return;
    }
    const root = shell.querySelector('[data-main-content-body="true"]') || shell;
    const hasChat = Boolean(root.querySelector('[data-testid="agent-response"], .agy-user-bubble-frame'));
    if (hasChat) {
      window.__AGY_GREETING_NEED_FRESH__ = true;
      return;
    }
    const candidates = root.querySelectorAll('h1, h2, h3, p, div, span');
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.children.length > 0) continue;
      if (el.closest('.surface-composer, [data-testid="agent-response"], .agy-user-bubble-frame, .settings-modal-container, #agy-custom-theme-modal-backdrop, .bg-sidebar, [class*="@container/titlebar"], pre, code, button, input, textarea')) {
        continue;
      }
      const txt = (el.textContent || '').trim();
      if (!txt || txt.length > 85) continue;
      if (!GREETING_RX.test(txt)) continue;
      if (!el.hasAttribute('data-agy-greeting') || window.__AGY_GREETING_NEED_FRESH__ || el.dataset.agyGreetingOrig !== txt) {
        el.dataset.agyGreetingOrig = txt;
        el.setAttribute('data-agy-greeting', pickTawaGreeting());
        window.__AGY_GREETING_NEED_FRESH__ = false;
      }
      break;
    }
  }

  const taskVoiceState = {
    wasRunning: false,
    lastUrl: location.href,
    urlChangedAt: 0,
    userCancelledAt: 0,
    lastPlayedUrl: ''
  };

  function stopTaskAudio() {
    const audio = window.__AGY_TASK_AUDIO__;
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) {}
      window.__AGY_TASK_AUDIO__ = null;
    }
  }

  function playOneShotTaskAudio(rawUrl, volPercent = 85) {
    const resolved = resolveMediaUrl(rawUrl);
    if (!resolved) return;
    stopTaskAudio();
    try {
      const audio = new Audio(resolved);
      audio.volume = Math.max(0, Math.min(1, (Number.isFinite(Number(volPercent)) ? Number(volPercent) : 85) / 100));
      window.__AGY_TASK_AUDIO__ = audio;
      const cleanup = () => {
        try {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        } catch (e) {}
        if (window.__AGY_TASK_AUDIO__ === audio) {
          window.__AGY_TASK_AUDIO__ = null;
        }
      };
      audio.addEventListener('ended', cleanup, { once: true });
      audio.addEventListener('error', cleanup, { once: true });
      audio.play().catch(cleanup);
    } catch (e) {}
  }

  function playRandomTaskVoice(ignoreEnabled = false) {
    const st = getState();
    if (!ignoreEnabled && !st.taskVoiceEnabled) return;
    const pool = getMediaLibrary('audio');
    if (pool.length === 0) return;
    const choices = pool.length > 1
      ? pool.filter((item) => !isSameMediaUrl(item.url, taskVoiceState.lastPlayedUrl))
      : pool;
    const picked = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    if (!picked || !picked.url) return;
    taskVoiceState.lastPlayedUrl = picked.url;
    playOneShotTaskAudio(picked.url, st.taskVoiceVol);
  }
  window.__ANTIGRAVITY_TEST_TASK_VOICE__ = () => playRandomTaskVoice(true);

  function syncTaskCompletionVoice() {
    if (location.href !== taskVoiceState.lastUrl) {
      taskVoiceState.lastUrl = location.href;
      taskVoiceState.urlChangedAt = Date.now();
      taskVoiceState.wasRunning = false;
      if (window.__AGY_TASK_COMPLETE_TIMER__) {
        clearTimeout(window.__AGY_TASK_COMPLETE_TIMER__);
        window.__AGY_TASK_COMPLETE_TIMER__ = null;
      }
      return;
    }
    const shell = findActiveShell();
    if (!shell) return;
    const isRunning = Boolean(shell.querySelector('[data-testid="input-cancel-button"], [data-testid="agent-response"][data-streaming="true"]'));
    if (isRunning) {
      if (window.__AGY_TASK_COMPLETE_TIMER__) {
        clearTimeout(window.__AGY_TASK_COMPLETE_TIMER__);
        window.__AGY_TASK_COMPLETE_TIMER__ = null;
      }
      if (!taskVoiceState.wasRunning) {
        taskVoiceState.wasRunning = true;
        if (typeof window.__AGY_NN_ON_AI_START__ === 'function') {
          window.__AGY_NN_ON_AI_START__();
        }
      }
      return;
    }
    if (!taskVoiceState.wasRunning || window.__AGY_TASK_COMPLETE_TIMER__) return;
    window.__AGY_TASK_COMPLETE_TIMER__ = setTimeout(() => {
      window.__AGY_TASK_COMPLETE_TIMER__ = null;
      const curShell = findActiveShell();
      if (!curShell || curShell.querySelector('[data-testid="input-cancel-button"], [data-testid="agent-response"][data-streaming="true"]')) {
        return;
      }
      taskVoiceState.wasRunning = false;
      const now = Date.now();
      if (location.href !== taskVoiceState.lastUrl) return;
      if (now - taskVoiceState.urlChangedAt < 1200) return;
      if (now - taskVoiceState.userCancelledAt < 1800) {
        if (typeof window.__AGY_NN_ON_AI_CANCEL__ === 'function') {
          window.__AGY_NN_ON_AI_CANCEL__();
        }
        return;
      }
      if (!curShell.querySelector('[data-testid="agent-response"]')) return;
      playRandomTaskVoice(false);
      if (typeof window.__AGY_NN_ON_AI_DONE__ === 'function') {
        window.__AGY_NN_ON_AI_DONE__();
      }
    }, 450);
  }

  function teardownNganNguyet() {
    if (window.__AGY_NN_RAF__) {
      cancelAnimationFrame(window.__AGY_NN_RAF__);
      window.__AGY_NN_RAF__ = 0;
    }
    if (window.__AGY_NN_BOW_TIMER__) {
      clearTimeout(window.__AGY_NN_BOW_TIMER__);
      window.__AGY_NN_BOW_TIMER__ = null;
    }
    if (window.__AGY_NN_HOP_TIMER__) {
      clearTimeout(window.__AGY_NN_HOP_TIMER__);
      window.__AGY_NN_HOP_TIMER__ = null;
    }
    if (window.__AGY_NN_CLICK_TIMER__) {
      clearTimeout(window.__AGY_NN_CLICK_TIMER__);
      window.__AGY_NN_CLICK_TIMER__ = null;
    }
    if (window.__AGY_NN_TP_TIMER__) {
      clearTimeout(window.__AGY_NN_TP_TIMER__);
      window.__AGY_NN_TP_TIMER__ = null;
    }
    if (window.__AGY_NN_TP_END_TIMER__) {
      clearTimeout(window.__AGY_NN_TP_END_TIMER__);
      window.__AGY_NN_TP_END_TIMER__ = null;
    }
    if (window.__AGY_NN_BOOT_TIMER__) {
      clearTimeout(window.__AGY_NN_BOOT_TIMER__);
      window.__AGY_NN_BOOT_TIMER__ = null;
    }
    if (window.__AGY_NN_STAND_TIMER__) {
      clearTimeout(window.__AGY_NN_STAND_TIMER__);
      window.__AGY_NN_STAND_TIMER__ = null;
    }
    if (window.__AGY_NN_CHEER_TIMER__) {
      clearTimeout(window.__AGY_NN_CHEER_TIMER__);
      window.__AGY_NN_CHEER_TIMER__ = null;
    }
    if (window.__AGY_NN_JUGGLE_WAIT_TIMER__) {
      clearTimeout(window.__AGY_NN_JUGGLE_WAIT_TIMER__);
      window.__AGY_NN_JUGGLE_WAIT_TIMER__ = null;
    }
    if (window.__AGY_NN_JUGGLE_END_TIMER__) {
      clearTimeout(window.__AGY_NN_JUGGLE_END_TIMER__);
      window.__AGY_NN_JUGGLE_END_TIMER__ = null;
    }
    if (window.__AGY_NN_PATROL_TIMER__) {
      clearTimeout(window.__AGY_NN_PATROL_TIMER__);
      window.__AGY_NN_PATROL_TIMER__ = null;
    }
    if (window.__AGY_NN_IDLE_TIMER__) {
      clearTimeout(window.__AGY_NN_IDLE_TIMER__);
      window.__AGY_NN_IDLE_TIMER__ = null;
    }
    if (window.__AGY_NN_SUBMIT_FALLBACK_TIMER__) {
      clearTimeout(window.__AGY_NN_SUBMIT_FALLBACK_TIMER__);
      window.__AGY_NN_SUBMIT_FALLBACK_TIMER__ = null;
    }
    window.__AGY_NN_ON_AI_START__ = null;
    window.__AGY_NN_ON_AI_CANCEL__ = null;
    window.__AGY_NN_ON_AI_DONE__ = null;
    if (window.__AGY_NN_AC__) {
      try { window.__AGY_NN_AC__.abort(); } catch (e) {}
      window.__AGY_NN_AC__ = null;
    }
    document.querySelectorAll('.agy-ngan-nguyet-video').forEach((v) => {
      try { v.pause(); } catch (e) {}
    });
    document.querySelectorAll('.agy-ngan-nguyet-rail').forEach((el) => el.remove());
  }

  function syncNganNguyet(stOverride) {
    const NN_TRACK_MIN = 10;
    const NN_TRACK_MAX = 70;
    const NN_IDLE_MS = 150000;
    const NN_STAND_INTRO_MS = 3500;
    const NN_CHEER_MS = 3500;
    const NN_WALK_SPEED = 4.2;
    const NN_PAUSE_MIN_MS = 4000;
    const NN_PAUSE_MAX_MS = 5000;
    const NN_PAUSE_POSES = ['sit', 'think', 'cheer', 'juggle'];
    const cfg = window.__AGY_NGAN_NGUYET_CFG__;
    const st = stOverride || getState();
    const shell = findActiveShell();
    const composer = shell ? (shell.querySelector('.surface-composer') || document.querySelector('.surface-composer')) : null;
    if (!cfg || !cfg.enabled || !shell || !composer) {
      teardownNganNguyet();
      return;
    }

    const existingRails = Array.from(document.querySelectorAll('.agy-ngan-nguyet-rail'));
    let rail = existingRails.find((el) => el.parentElement === composer && el.dataset.nnMode === 'webm7') || null;
    if (rail) {
      existingRails.forEach((el) => {
        if (el !== rail) el.remove();
      });
      return;
    }

    teardownNganNguyet();
    rail = document.createElement('div');
    rail.className = 'agy-ngan-nguyet-rail';
    rail.dataset.nnMode = 'webm7';
    rail.setAttribute('aria-hidden', 'true');

    const poses = ['stand', 'sit', 'lie', 'sleep', 'cheer', 'think', 'juggle'];
    const awakeCycle = ['stand', 'sit', 'juggle', 'think', 'cheer', 'lie'];
    if (window.__AGY_NN_STATE__ && ('lastFrameAt' in window.__AGY_NN_STATE__ || window.__AGY_NN_STATE__.nnVersion !== 8)) {
      window.__AGY_NN_STATE__ = null;
    }
    const nnState = window.__AGY_NN_STATE__ || (window.__AGY_NN_STATE__ = {
      nnVersion: 8,
      x: 38,
      pose: 'stand',
      facing: 'right',
      walking: false,
      walkTargetX: 38,
      walkSpeed: NN_WALK_SPEED,
      lastPausePose: null,
      collapsed: Boolean(window.__AGY_NGAN_NGUYET_COLLAPSED__),
      bowPlayed: false,
      awaitingReply: false,
      lastCheerAt: 0,
      respCountAtSubmit: 0
    });
    if (!poses.includes(nnState.pose)) nnState.pose = 'stand';
    if (typeof nnState.x !== 'number' || Number.isNaN(nnState.x)) nnState.x = 38;
    nnState.x = Math.max(NN_TRACK_MIN, Math.min(NN_TRACK_MAX, nnState.x));
    if (nnState.facing !== 'left' && nnState.facing !== 'right') nnState.facing = 'right';
    nnState.walking = false;
    nnState.collapsed = Boolean(window.__AGY_NGAN_NGUYET_COLLAPSED__);

    const sprite = document.createElement('div');
    sprite.className = 'agy-ngan-nguyet-sprite';
    sprite.dataset.pose = nnState.pose;
    sprite.dataset.facing = nnState.facing;

    const stage = document.createElement('span');
    stage.className = 'agy-ngan-nguyet-stage';

    const flipWrap = document.createElement('span');
    flipWrap.className = 'agy-ngan-nguyet-flip';
    stage.appendChild(flipWrap);

    const ac = new AbortController();
    window.__AGY_NN_AC__ = ac;

    const videos = {};
    for (const p of poses) {
      const v = document.createElement('video');
      v.className = 'agy-ngan-nguyet-video';
      v.dataset.pose = p;
      v.autoplay = true;
      v.loop = true;
      v.defaultMuted = true;
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.disablePictureInPicture = true;
      v.setAttribute('autoplay', '');
      v.setAttribute('loop', '');
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.addEventListener('canplay', () => {
        if (!nnState.collapsed && v.paused) {
          v.play().catch(() => {});
        }
      }, { signal: ac.signal });
      v.src = cfg[p] || cfg.stand;
      videos[p] = v;
      flipWrap.appendChild(v);
    }

    sprite.appendChild(stage);

    const mistOut = document.createElement('div');
    mistOut.className = 'agy-ngan-nguyet-mist';
    const mistIn = document.createElement('div');
    mistIn.className = 'agy-ngan-nguyet-mist';

    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'agy-ngan-nguyet-moon-badge';
    badge.title = 'Linh Thú Đại — Triệu hồi Ngân Nguyệt';
    badge.textContent = '🌙';

    rail.appendChild(sprite);
    rail.appendChild(mistOut);
    rail.appendChild(mistIn);
    rail.appendChild(badge);
    composer.appendChild(rail);

    for (const p of poses) {
      const v = videos[p];
      if (v) v.play().catch(() => {});
    }

    let lastActivatedPose = null;

    const clampX = (x) => Math.max(NN_TRACK_MIN, Math.min(NN_TRACK_MAX, x));

    const isAiStreaming = () => Boolean(
      shell.querySelector('[data-testid="input-cancel-button"], [data-testid="agent-response"][data-streaming="true"]')
    );

    const stopPatrol = () => {
      nnState.walking = false;
      if (window.__AGY_NN_RAF__) {
        cancelAnimationFrame(window.__AGY_NN_RAF__);
        window.__AGY_NN_RAF__ = 0;
      }
      if (window.__AGY_NN_PATROL_TIMER__) {
        clearTimeout(window.__AGY_NN_PATROL_TIMER__);
        window.__AGY_NN_PATROL_TIMER__ = null;
      }
    };

    const syncPoseAndPos = () => {
      nnState.x = clampX(nnState.x);
      sprite.style.left = nnState.x.toFixed(2) + '%';
      sprite.dataset.pose = nnState.pose;
      if (nnState.pose !== 'juggle') {
        if (nnState.walking) stopPatrol();
        nnState.facing = 'right';
      }
      sprite.dataset.facing = nnState.facing === 'left' ? 'left' : 'right';
      for (const p of poses) {
        const v = videos[p];
        if (!v) continue;
        v.style.removeProperty('transform');
      }
      if (nnState.collapsed) return;
      const poseChanged = nnState.pose !== lastActivatedPose;
      if (poseChanged) {
        lastActivatedPose = nnState.pose;
      }
      const activeVideo = videos[nnState.pose];
      if (activeVideo) {
        if (poseChanged) {
          try { activeVideo.currentTime = 0; } catch (e) {}
        }
        if (poseChanged || activeVideo.paused) {
          activeVideo.play().catch(() => {});
        }
      }
    };

    const applyCollapsedUi = () => {
      if (nnState.collapsed) {
        lastActivatedPose = null;
        stopPatrol();
        sprite.dataset.collapsed = '1';
        badge.dataset.visible = '1';
        for (const p of poses) {
          try { videos[p].pause(); } catch (e) {}
        }
      } else {
        delete sprite.dataset.collapsed;
        delete badge.dataset.visible;
        for (const p of poses) {
          const v = videos[p];
          if (v && v.paused) v.play().catch(() => {});
        }
        syncPoseAndPos();
      }
    };

    const spawnMist = (mistEl, pctX) => {
      const clamped = clampX(pctX);
      mistEl.style.left = clamped.toFixed(2) + '%';
      mistEl.classList.remove('active');
      void mistEl.offsetWidth;
      mistEl.classList.add('active');
    };

    const pickPatrolTargetX = (curX) => {
      const mid = (NN_TRACK_MIN + NN_TRACK_MAX) / 2;
      let lo;
      let hi;
      if (curX <= mid) {
        lo = Math.max(mid + 2, curX + 16);
        hi = NN_TRACK_MAX;
      } else {
        lo = NN_TRACK_MIN;
        hi = Math.min(mid - 2, curX - 16);
      }
      if (lo > hi) {
        return curX <= mid ? NN_TRACK_MAX : NN_TRACK_MIN;
      }
      return lo + Math.random() * (hi - lo);
    };

    const pickPausePose = () => {
      const candidates = NN_PAUSE_POSES.filter((p) => p !== nnState.lastPausePose);
      const pool = candidates.length > 0 ? candidates : NN_PAUSE_POSES;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      nnState.lastPausePose = picked;
      return picked;
    };

    const clearTeleportTimers = () => {
      if (window.__AGY_NN_TP_TIMER__) {
        clearTimeout(window.__AGY_NN_TP_TIMER__);
        window.__AGY_NN_TP_TIMER__ = null;
      }
      if (window.__AGY_NN_TP_END_TIMER__) {
        clearTimeout(window.__AGY_NN_TP_END_TIMER__);
        window.__AGY_NN_TP_END_TIMER__ = null;
      }
    };

    const clearActionTimers = () => {
      stopPatrol();
      if (window.__AGY_NN_STAND_TIMER__) {
        clearTimeout(window.__AGY_NN_STAND_TIMER__);
        window.__AGY_NN_STAND_TIMER__ = null;
      }
      if (window.__AGY_NN_CHEER_TIMER__) {
        clearTimeout(window.__AGY_NN_CHEER_TIMER__);
        window.__AGY_NN_CHEER_TIMER__ = null;
      }
      if (window.__AGY_NN_SUBMIT_FALLBACK_TIMER__) {
        clearTimeout(window.__AGY_NN_SUBMIT_FALLBACK_TIMER__);
        window.__AGY_NN_SUBMIT_FALLBACK_TIMER__ = null;
      }
    };

    const mistTransition = (targetX, targetPose) => {
      clearTeleportTimers();
      spawnMist(mistOut, nnState.x);
      sprite.dataset.teleport = 'out';
      window.__AGY_NN_TP_TIMER__ = setTimeout(() => {
        window.__AGY_NN_TP_TIMER__ = null;
        if (!rail.isConnected || nnState.collapsed) return;
        nnState.x = clampX(targetX);
        nnState.pose = targetPose;
        syncPoseAndPos();
        spawnMist(mistIn, nnState.x);
        sprite.dataset.teleport = 'in';
        window.__AGY_NN_TP_END_TIMER__ = setTimeout(() => {
          window.__AGY_NN_TP_END_TIMER__ = null;
          if (sprite.dataset.teleport === 'in') delete sprite.dataset.teleport;
        }, 280);
      }, 155);
    };

    let startPatrolWalk;

    const schedulePatrolResume = (delayMs) => {
      if (window.__AGY_NN_PATROL_TIMER__) {
        clearTimeout(window.__AGY_NN_PATROL_TIMER__);
        window.__AGY_NN_PATROL_TIMER__ = null;
      }
      window.__AGY_NN_PATROL_TIMER__ = setTimeout(() => {
        window.__AGY_NN_PATROL_TIMER__ = null;
        if (!rail.isConnected || nnState.collapsed || nnState.awaitingReply || nnState.pose === 'sleep' || nnState.pose === 'lie') return;
        if (isAiStreaming()) {
          triggerThink();
          return;
        }
        startPatrolWalk();
      }, delayMs);
    };

    const startWalkTo = (targetX, walkPose, speed, onArrive) => {
      stopPatrol();
      if (!rail.isConnected || nnState.collapsed || nnState.pose === 'sleep') return;
      const dest = clampX(targetX);
      const dist = Math.abs(dest - nnState.x);
      if (dist < 0.2) {
        if (typeof onArrive === 'function') onArrive();
        return;
      }
      nnState.facing = dest >= nnState.x ? 'right' : 'left';
      nnState.walking = true;
      nnState.walkTargetX = dest;
      nnState.walkSpeed = speed;
      nnState.pose = walkPose;
      syncPoseAndPos();
      let lastTs = performance.now();
      const step = (now) => {
        if (!nnState.walking || !rail.isConnected || nnState.collapsed || nnState.pose !== 'juggle') {
          nnState.walking = false;
          window.__AGY_NN_RAF__ = 0;
          return;
        }
        const dt = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;
        const juggleVideo = videos.juggle;
        const vTime = juggleVideo ? Number(juggleVideo.currentTime || 0) : 0;
        const isFumblePause = vTime >= 4.5 && vTime <= 7.2;
        if (!isFumblePause) {
          const remaining = nnState.walkTargetX - nnState.x;
          const stepDist = nnState.walkSpeed * dt;
          if (Math.abs(remaining) <= stepDist || Math.abs(remaining) <= 0.05) {
            nnState.x = nnState.walkTargetX;
            nnState.walking = false;
            window.__AGY_NN_RAF__ = 0;
            syncPoseAndPos();
            if (typeof onArrive === 'function') onArrive();
            return;
          }
          nnState.x += Math.sign(remaining) * stepDist;
          sprite.style.left = nnState.x.toFixed(2) + '%';
        }
        window.__AGY_NN_RAF__ = requestAnimationFrame(step);
      };
      window.__AGY_NN_RAF__ = requestAnimationFrame(step);
    };

    startPatrolWalk = () => {
      if (!rail.isConnected || nnState.collapsed || nnState.awaitingReply || nnState.pose === 'sleep') return;
      if (isAiStreaming()) {
        triggerThink();
        return;
      }
      const dest = pickPatrolTargetX(nnState.x);
      const dist = Math.abs(dest - nnState.x);
      const speed = Math.min(7.5, Math.max(NN_WALK_SPEED, dist / 5.5));
      startWalkTo(dest, 'juggle', speed, () => {
        if (!rail.isConnected || nnState.collapsed || nnState.awaitingReply || nnState.pose === 'sleep') return;
        const pausePose = pickPausePose();
        nnState.pose = pausePose;
        syncPoseAndPos();
        const pauseMs = NN_PAUSE_MIN_MS + Math.floor(Math.random() * (NN_PAUSE_MAX_MS - NN_PAUSE_MIN_MS + 1));
        schedulePatrolResume(pauseMs);
      });
    };

    const resetIdleTimer = () => {
      if (window.__AGY_NN_IDLE_TIMER__) {
        clearTimeout(window.__AGY_NN_IDLE_TIMER__);
        window.__AGY_NN_IDLE_TIMER__ = null;
      }
      if (nnState.collapsed || !rail.isConnected) return;
      window.__AGY_NN_IDLE_TIMER__ = setTimeout(() => {
        window.__AGY_NN_IDLE_TIMER__ = null;
        if (!rail.isConnected || nnState.collapsed) return;
        if (isAiStreaming() || nnState.awaitingReply) {
          resetIdleTimer();
          return;
        }
        if (nnState.pose !== 'sleep') {
          clearActionTimers();
          mistTransition(nnState.x, 'sleep');
        }
      }, NN_IDLE_MS);
    };

    const scheduleStandToPatrol = () => {
      if (window.__AGY_NN_STAND_TIMER__) {
        clearTimeout(window.__AGY_NN_STAND_TIMER__);
        window.__AGY_NN_STAND_TIMER__ = null;
      }
      window.__AGY_NN_STAND_TIMER__ = setTimeout(() => {
        window.__AGY_NN_STAND_TIMER__ = null;
        if (rail.isConnected && !nnState.collapsed && nnState.pose === 'stand' && !nnState.awaitingReply) {
          startPatrolWalk();
        }
      }, NN_STAND_INTRO_MS);
    };

    const triggerCheer = () => {
      if (nnState.collapsed || !rail.isConnected) return;
      const now = Date.now();
      if (now - (nnState.lastCheerAt || 0) < 2000) return;
      nnState.lastCheerAt = now;
      nnState.awaitingReply = false;
      clearActionTimers();
      resetIdleTimer();
      mistTransition(nnState.x, 'cheer');
      window.__AGY_NN_CHEER_TIMER__ = setTimeout(() => {
        window.__AGY_NN_CHEER_TIMER__ = null;
        if (rail.isConnected && !nnState.collapsed && nnState.pose === 'cheer' && !nnState.awaitingReply) {
          startPatrolWalk();
        }
      }, NN_CHEER_MS);
    };
    window.__AGY_NN_ON_AI_DONE__ = triggerCheer;

    const triggerThink = () => {
      if (nnState.collapsed || !rail.isConnected) return;
      nnState.awaitingReply = true;
      stopPatrol();
      if (window.__AGY_NN_STAND_TIMER__) {
        clearTimeout(window.__AGY_NN_STAND_TIMER__);
        window.__AGY_NN_STAND_TIMER__ = null;
      }
      if (window.__AGY_NN_CHEER_TIMER__) {
        clearTimeout(window.__AGY_NN_CHEER_TIMER__);
        window.__AGY_NN_CHEER_TIMER__ = null;
      }
      resetIdleTimer();
      if (nnState.pose !== 'think') {
        mistTransition(nnState.x, 'think');
      }
    };
    window.__AGY_NN_ON_AI_START__ = triggerThink;

    const cancelThink = () => {
      nnState.awaitingReply = false;
      clearActionTimers();
      resetIdleTimer();
      if (rail.isConnected && !nnState.collapsed && nnState.pose === 'think') {
        startPatrolWalk();
      }
    };
    window.__AGY_NN_ON_AI_CANCEL__ = cancelThink;

    const onComposerSubmit = () => {
      resetIdleTimer();
      nnState.awaitingReply = true;
      nnState.respCountAtSubmit = shell.querySelectorAll('[data-testid="agent-response"]').length;
      triggerThink();
      if (window.__AGY_NN_SUBMIT_FALLBACK_TIMER__) {
        clearTimeout(window.__AGY_NN_SUBMIT_FALLBACK_TIMER__);
        window.__AGY_NN_SUBMIT_FALLBACK_TIMER__ = null;
      }
      window.__AGY_NN_SUBMIT_FALLBACK_TIMER__ = setTimeout(() => {
        window.__AGY_NN_SUBMIT_FALLBACK_TIMER__ = null;
        if (!rail.isConnected || nnState.collapsed || !nnState.awaitingReply) return;
        if (isAiStreaming()) return;
        const responses = shell.querySelectorAll('[data-testid="agent-response"]');
        if (responses.length > nnState.respCountAtSubmit || responses.length > 0) {
          triggerCheer();
        } else {
          nnState.awaitingReply = false;
          if (nnState.pose === 'think') {
            startPatrolWalk();
          }
        }
      }, 5500);
    };

    applyCollapsedUi();
    syncPoseAndPos();

    const triggerBowIfReady = () => {
      if (!rail.isConnected) return;
      if (nnState.bowPlayed) {
        if (!nnState.collapsed && !nnState.awaitingReply && !isAiStreaming() && nnState.pose !== 'sleep' && nnState.pose !== 'lie') {
          startPatrolWalk();
        }
        return;
      }
      const overlay = document.getElementById('agy-boot-overlay');
      const bootDone = !st.bootIntro || Boolean(window.__AGY_BOOT_FINISHED__) || !overlay || overlay.classList.contains('done');
      if (!bootDone) {
        if (!window.__AGY_NN_BOOT_TIMER__) {
          window.__AGY_NN_BOOT_TIMER__ = setTimeout(() => {
            window.__AGY_NN_BOOT_TIMER__ = null;
            triggerBowIfReady();
          }, 300);
        }
        return;
      }
      nnState.bowPlayed = true;
      window.__AGY_NN_BOW_PLAYED__ = true;
      nnState.pose = 'stand';
      syncPoseAndPos();
      if (!nnState.collapsed) {
        scheduleStandToPatrol();
      }
    };
    triggerBowIfReady();
    if (!nnState.collapsed && isAiStreaming()) {
      clearActionTimers();
      nnState.awaitingReply = true;
      nnState.pose = 'think';
      syncPoseAndPos();
    }
    resetIdleTimer();

    const handleComposerTyping = () => {
      resetIdleTimer();
      if (nnState.collapsed || !rail.isConnected) return;
      clearActionTimers();
      if (nnState.pose === 'lie') return;
      mistTransition(nnState.x, 'lie');
    };

    document.addEventListener('input', (e) => {
      if (!composer.contains(e.target)) return;
      if (!e.target.closest('textarea, [contenteditable="true"], input')) return;
      handleComposerTyping();
    }, { capture: true, signal: ac.signal });

    document.addEventListener('keydown', (e) => {
      const inComposerField = composer.contains(e.target) && Boolean(e.target.closest('textarea, [contenteditable="true"], input'));
      if (inComposerField) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          onComposerSubmit();
          return;
        }
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape', 'Tab'].includes(e.key)) {
          resetIdleTimer();
          return;
        }
        handleComposerTyping();
      } else {
        resetIdleTimer();
        if (!nnState.collapsed && nnState.pose === 'sleep') {
          startPatrolWalk();
        }
      }
    }, { capture: true, signal: ac.signal });

    document.addEventListener('click', (e) => {
      if (e.target && composer.contains(e.target) && typeof e.target.closest === 'function' && e.target.closest('[data-testid="input-send-button"], button[type="submit"]')) {
        onComposerSubmit();
        return;
      }
      if (sprite.contains(e.target) || badge.contains(e.target)) return;
      resetIdleTimer();
      if (!nnState.collapsed && nnState.pose === 'sleep') {
        startPatrolWalk();
      }
    }, { capture: true, signal: ac.signal });

    shell.addEventListener('pointermove', (e) => {
      const msgEl = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-testid="agent-response"], .agy-user-bubble-frame')
        : null;
      if (!msgEl) {
        if (sprite.dataset.dimmed) delete sprite.dataset.dimmed;
        return;
      }
      const compRect = composer.getBoundingClientRect();
      if (e.clientY >= compRect.top - 150 && e.clientY <= compRect.bottom) {
        sprite.dataset.dimmed = '1';
      } else {
        delete sprite.dataset.dimmed;
      }
    }, { passive: true, signal: ac.signal });

    shell.addEventListener('pointerleave', () => {
      if (sprite.dataset.dimmed) delete sprite.dataset.dimmed;
    }, { passive: true, signal: ac.signal });

    sprite.addEventListener('click', (e) => {
      e.stopPropagation();
      if (nnState.collapsed || !rail.isConnected) return;
      if (window.__AGY_NN_CLICK_TIMER__) {
        clearTimeout(window.__AGY_NN_CLICK_TIMER__);
        window.__AGY_NN_CLICK_TIMER__ = null;
      }
      resetIdleTimer();
      clearTeleportTimers();
      delete sprite.dataset.teleport;
      clearActionTimers();
      nnState.awaitingReply = false;
      const idx = awakeCycle.indexOf(nnState.pose);
      const nextPose = idx >= 0 ? awakeCycle[(idx + 1) % awakeCycle.length] : awakeCycle[0];
      if (nextPose === 'juggle') {
        startPatrolWalk();
      } else {
        nnState.pose = nextPose;
        syncPoseAndPos();
        const pauseMs = NN_PAUSE_MIN_MS + Math.floor(Math.random() * (NN_PAUSE_MAX_MS - NN_PAUSE_MIN_MS + 1));
        schedulePatrolResume(pauseMs);
      }
    }, { signal: ac.signal });

    sprite.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (window.__AGY_NN_CLICK_TIMER__) {
        clearTimeout(window.__AGY_NN_CLICK_TIMER__);
        window.__AGY_NN_CLICK_TIMER__ = null;
      }
      clearTeleportTimers();
      clearActionTimers();
      if (window.__AGY_NN_IDLE_TIMER__) {
        clearTimeout(window.__AGY_NN_IDLE_TIMER__);
        window.__AGY_NN_IDLE_TIMER__ = null;
      }
      delete sprite.dataset.teleport;
      spawnMist(mistOut, nnState.x);
      nnState.collapsed = true;
      window.__AGY_NGAN_NGUYET_COLLAPSED__ = true;
      applyCollapsedUi();
    }, { signal: ac.signal });

    const recallFromBag = (e) => {
      e.stopPropagation();
      nnState.collapsed = false;
      window.__AGY_NGAN_NGUYET_COLLAPSED__ = false;
      nnState.pose = 'stand';
      clearTeleportTimers();
      clearActionTimers();
      applyCollapsedUi();
      spawnMist(mistIn, nnState.x);
      sprite.dataset.teleport = 'in';
      window.__AGY_NN_TP_END_TIMER__ = setTimeout(() => {
        window.__AGY_NN_TP_END_TIMER__ = null;
        if (sprite.dataset.teleport === 'in') delete sprite.dataset.teleport;
      }, 280);
      scheduleStandToPatrol();
      resetIdleTimer();
    };
    badge.addEventListener('click', recallFromBag, { signal: ac.signal });
    badge.addEventListener('dblclick', recallFromBag, { signal: ac.signal });
  }

  function tick() {
    const activeShell = findActiveShell();
    if (activeShell) {
      const liveLayer = document.getElementById('agy-live-bg-layer');
      if (!liveLayer || liveLayer.tagName !== 'AGY-LIVE-BG' || liveLayer.parentElement !== activeShell) {
        applyTheme();
      }
    }
    injectMainSidebarButton();
    injectSettingsModalButton();
    hookSidebarScroll();
    hookShellMetrics();
    syncEmptyGreeting();
    syncTaskCompletionVoice();
    syncNganNguyet();
  }

  function scheduleTick() {
    if (window.__AGY_TICK_RAF__) return;
    window.__AGY_TICK_RAF__ = requestAnimationFrame(() => {
      window.__AGY_TICK_RAF__ = 0;
      tick();
    });
  }

  clearTitleBarTimers();
  teardownNganNguyet();
  if (window.__AGY_TICK_RAF__) {
    cancelAnimationFrame(window.__AGY_TICK_RAF__);
    window.__AGY_TICK_RAF__ = 0;
  }
  if (window.__AGY_SHELL_RO__) {
    try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
    window.__AGY_SHELL_RO__ = null;
  }
  if (window.__AGY_SCROLL_AC__) {
    try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {}
  }
  if (window.__AGY_TASK_COMPLETE_TIMER__) {
    clearTimeout(window.__AGY_TASK_COMPLETE_TIMER__);
    window.__AGY_TASK_COMPLETE_TIMER__ = null;
  }
  window.__AGY_SCROLL_AC__ = new AbortController();
  document.addEventListener('click', (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-testid="input-cancel-button"]')) {
      taskVoiceState.userCancelledAt = Date.now();
    }
  }, { capture: true, signal: window.__AGY_SCROLL_AC__.signal });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'd') {
      taskVoiceState.userCancelledAt = Date.now();
    }
  }, { capture: true, signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('load', () => scheduleTitleBarSync(), { signal: window.__AGY_SCROLL_AC__.signal });
  window.addEventListener('focus', () => syncTitleBarOverlay(), { signal: window.__AGY_SCROLL_AC__.signal });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncTitleBarOverlay();
  }, { signal: window.__AGY_SCROLL_AC__.signal });
  document.querySelectorAll('[data-agy-scroll-bound]').forEach(el => delete el.dataset.agyScrollBound);
  document.querySelectorAll('[data-agy-tbo-mounted]').forEach(el => delete el.dataset.agyTboMounted);
  const staleBackdrop = document.getElementById('agy-custom-theme-modal-backdrop');
  if (staleBackdrop) staleBackdrop.remove();
  const staleSidebarBtn = document.getElementById('agy-custom-theme-sidebar-btn');
  if (staleSidebarBtn) staleSidebarBtn.remove();
  const staleSettingsBtn = document.getElementById('agy-custom-theme-settings-btn');
  if (staleSettingsBtn) staleSettingsBtn.remove();

  window.__AGY_HOLE_EL__ = null;
  if (window.__AGY_MODAL_OBSERVER__) {
    window.__AGY_MODAL_OBSERVER__.disconnect();
  }
  window.__AGY_MODAL_OBSERVER__ = new MutationObserver(scheduleTick);
  const observeRoot = document.body || document.documentElement;
  if (observeRoot) {
    window.__AGY_MODAL_OBSERVER__.observe(observeRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-has-browser-hole', 'data-browser-hole']
    });
  }
  if (findActiveShell()) {
    applyTheme();
  }
  tick();

  return 'Antigravity Custom Theme Engine Ready!';
})();
