// Live effect wall in the VFX room.
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

export function createRooms({ site, motion, phone, isLive }) {
  const live = () => isLive() && !motion.matches;
  const videosAllowed = () => !motion.matches;

  /* ---------- vfx: eighty effects, four mosaics, one featured loop ---------- */
  const vfxRoot = $('[data-vfx]');
  const vfxWall = $('[data-vfx-wall]');
  const poster = $('[data-vfx-poster]');
  const nameEl = $('[data-vfx-name]'), countEl = $('[data-vfx-count]');
  const BASE = '../assets/img/vfx/loops/';
  // The automatic cycle on the large tile only shows effects that read well at size (picked by eye);
  // every one of the eighty stays reachable on the wall by pointer and keyboard.
  const SHOWCASE = ['thermal', 'chromatic-fringe', 'linocut', 'vhs', 'xray', 'portal-ring', 'dither-1bit', 'cyanotype', 'face-particles',
    'knockout', 'low-poly', 'pointcloud-cube', 'halftone-dots', 'shard-tiles', 'vortex-storm', 'album-box', 'fluid-cube', 'particle-shapes',
    'light-particles', 'cloth-reveal', 'snow-globe', 'polar-curves', 'pisano'];
  let effects = [], current = -1, buttons = [], featureVideo = null, mosaicVideos = [], vfxActive = false, cycle = 0, userHeld = false;
  async function initVfx() {
    try {
      const response = await fetch(BASE + 'index.json');
      if (!response.ok) return;
      effects = await response.json();
    } catch { return; }
    if (!Array.isArray(effects) || !effects.length) return;
    const mosaics = [...new Set(effects.map(e => e.mosaic))].sort();
    mosaics.forEach(m => {
      const box = document.createElement('div');
      box.className = 'vfx-mosaic'; box.dataset.mosaic = m;
      const still = document.createElement('img');
      still.src = `${BASE}mosaic-${m}.jpg`; still.alt = ''; still.loading = 'lazy'; still.decoding = 'async';
      const tiles = document.createElement('div'); tiles.className = 'vfx-tiles';
      box.append(still, tiles); vfxWall.append(box);
    });
    effects.forEach((effect, i) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'vfx-tile'; button.tabIndex = -1;
      button.setAttribute('aria-label', effect.name);
      button.style.gridColumn = String(effect.col + 1); button.style.gridRow = String(effect.row + 1);
      button.addEventListener('click', () => { userHeld = true; feature(i); });
      button.addEventListener('pointerenter', () => { userHeld = true; feature(i); });
      button.addEventListener('focus', () => { userHeld = true; feature(i); });
      $(`.vfx-mosaic[data-mosaic="${effect.mosaic}"] .vfx-tiles`, vfxWall).append(button);
      buttons.push(button);
    });
    vfxWall.addEventListener('pointerleave', () => { userHeld = false; });
    vfxWall.addEventListener('keydown', keys);
    const start = Math.max(0, effects.findIndex(e => poster.getAttribute('src').endsWith(`/${e.id}.jpg`)));
    feature(start, true);
    buttons[start].tabIndex = 0;
  }
  function grid(i) {
    const e = effects[i];
    return { x: ((e.mosaic - 1) % 2) * 5 + e.col, y: Math.floor((e.mosaic - 1) / 2) * 4 + e.row };
  }
  function keys(event) {
    const moves = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    if (!(event.key in moves) || current < 0) return;
    event.preventDefault();
    const at = grid(current), [dx, dy] = moves[event.key];
    const want = { x: Math.max(0, Math.min(9, at.x + dx)), y: Math.max(0, Math.min(7, at.y + dy)) };
    const next = effects.findIndex((_, i) => { const g = grid(i); return g.x === want.x && g.y === want.y; });
    if (next >= 0) { buttons[next].focus(); }
  }
  function feature(i, quiet = false) {
    if (i === current || !effects[i]) return;
    current = i;
    const effect = effects[i];
    buttons.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.tabIndex = k === i ? 0 : -1; });
    poster.src = `${BASE}${effect.id}.jpg`;
    poster.alt = `The ${effect.name} effect from VFX Studio, running on a stage photo of Jake playing bass.`;
    nameEl.textContent = effect.name;
    countEl.textContent = `${String(i + 1).padStart(2, '0')} / ${effects.length}`;
    if (featureVideo && vfxActive) { featureVideo.src = `${BASE}${effect.id}.mp4`; featureVideo.play().catch(() => {}); }
    if (!quiet) nameEl.closest('figure').classList.add('is-changed');
  }
  function vfxMedia(on) {
    if (vfxActive === (on && videosAllowed())) return;
    vfxActive = on && videosAllowed();
    if (vfxActive) {
      if (!featureVideo) {
        if (!phone.matches && live() && !mosaicVideos.length) $$('.vfx-mosaic', vfxWall).forEach(box => {
          const video = document.createElement('video');
          video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
          video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
          video.poster = `${BASE}mosaic-${box.dataset.mosaic}.jpg`;
          video.src = `${BASE}mosaic-${box.dataset.mosaic}.mp4`;
          video.addEventListener('error', () => video.remove());
          $('.vfx-tiles', box).before(video); mosaicVideos.push(video);
        });
        featureVideo = document.createElement('video');
        featureVideo.muted = true; featureVideo.loop = true; featureVideo.playsInline = true;
        featureVideo.setAttribute('muted', ''); featureVideo.setAttribute('playsinline', ''); featureVideo.setAttribute('aria-hidden', 'true');
        featureVideo.addEventListener('error', () => featureVideo?.remove());
        if (effects[current]) featureVideo.src = `${BASE}${effects[current].id}.mp4`;
        poster.after(featureVideo);
      }
      mosaicVideos.forEach(v => { if (v.paused) v.play().catch(() => {}); });
      if (featureVideo?.paused) featureVideo.play().catch(() => {});
      if (!cycle) cycle = setInterval(() => {
        if (userHeld || document.activeElement?.closest?.('[data-vfx]')) return;
        const ids = SHOWCASE.filter(id => effects.some(e => e.id === id));
        const next = ids[(ids.indexOf(effects[current]?.id) + 1) % ids.length];
        feature(effects.findIndex(e => e.id === next));
      }, 3400);
    } else {
      mosaicVideos.forEach(v => v.pause()); featureVideo?.pause();
      clearInterval(cycle); cycle = 0;
    }
  }
  if (vfxRoot) initVfx();

  return {
    tick(scene) {
      const vfx = site.scenes.indexOf('room-vfx');
      vfxMedia(scene === vfx);
    },
    still() { vfxMedia(false); },
  };
}
