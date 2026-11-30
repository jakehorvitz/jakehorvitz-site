/* Room behaviour that is pure enhancement: the drifting screens on the wall,
   the live effect wall in the VFX room and the spotlight on the album stage.
   Every room is complete and readable without any of this. */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

export function createRooms({ site, screens, dialog, motion, phone, isLive }) {
  const live = () => isLive() && !motion.matches;
  const videosAllowed = () => live() && !phone.matches;

  /* ---------- wall: curved screens drifting down the gallery ---------- */
  const wallScreens = [...screens.values()];
  const state = new Map(wallScreens.map((fig, i) => [fig, { x: 0, y: 0, z: -3000, ry: -24, o: 0, i }]));
  let curvesBuilt = false, paradeFrame = 0, paradeOn = false, lastWidth = 0;
  const STRIPS = 14, ARC = 58; // degrees of arc across one screen

  function buildCurves() {
    curvesBuilt = true;
    wallScreens.forEach(fig => {
      const img = $(':scope > img', fig);
      if (!img) return;
      const src = img.getAttribute('src');
      const probe = new Image();
      probe.onload = () => {
        const ratio = probe.naturalWidth / probe.naturalHeight;
        // Tall or square captures stay flat; only landscape screens bend.
        if (!(ratio > 1.15)) return;
        const curve = document.createElement('div');
        curve.className = 'curve'; curve.setAttribute('aria-hidden', 'true');
        curve.style.setProperty('--ar', ratio.toFixed(4));
        for (let i = 0; i < STRIPS; i++) {
          const strip = document.createElement('i');
          strip.style.backgroundImage = `url("${src}")`;
          strip.style.backgroundSize = `${STRIPS * 100}% 100%`;
          strip.style.backgroundPosition = `${(i / (STRIPS - 1)) * 100}% 0`;
          curve.append(strip);
        }
        fig.prepend(curve); fig.classList.add('is-curved');
        layoutCurve(fig);
      };
      probe.src = src;
    });
  }
  function layoutCurve(fig) {
    const curve = $('.curve', fig);
    if (!curve) return;
    const width = fig.clientWidth || innerWidth * .28;
    const w = width / STRIPS, step = ARC / STRIPS;
    const radius = w / (2 * Math.tan((step * Math.PI) / 360));
    $$('i', curve).forEach((strip, i) => {
      const theta = -(i - (STRIPS - 1) / 2) * step;
      strip.style.width = `${w + .6}px`;
      strip.style.left = `${width / 2 - w / 2}px`;
      strip.style.transform = `translateZ(${radius.toFixed(1)}px) rotateY(${theta.toFixed(2)}deg) translateZ(${(-radius).toFixed(1)}px)`;
    });
  }
  addEventListener('resize', () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; wallScreens.forEach(layoutCurve); } }, { passive: true });

  const PERIOD = 90000;
  function paradeStep(now) {
    paradeFrame = 0;
    if (!paradeOn) return;
    const W = innerWidth, H = innerHeight;
    const previewing = wallScreens.find(f => f.classList.contains('is-preview') && !f.classList.contains('is-front'));
    wallScreens.forEach((fig, i) => {
      if (fig.classList.contains('is-front')) return;
      const s = state.get(fig);
      // A slow carousel around an axis standing in the right of the hall: the near
      // side passes in front, the far side fades out. Every centre stays right of the middle third.
      const phi = (now / PERIOD + i / wallScreens.length) * Math.PI * 2;
      const depth = (Math.cos(phi) + 1) / 2; // 1 at the front
      const lift = ((i * 37) % 9 - 4) / 4; // -1..1, fixed per screen
      let t;
      if (fig === previewing) t = { x: W * .8, y: H * .5, z: 160, ry: -12, o: 1 };
      else t = {
        x: W * (.815 + Math.sin(phi) * .13),
        y: H * (.5 + lift * .21),
        z: -560 + Math.cos(phi) * 620,
        ry: -16 - Math.sin(phi) * 30,
        o: Math.max(0, Math.min(1, (depth - .5) / .25)) * (previewing ? .22 : 1),
      };
      const ease = fig === previewing ? .12 : .06;
      for (const key of ['x', 'y', 'z', 'ry', 'o']) s[key] += (t[key] - s[key]) * (s.o < .01 && key !== 'o' ? 1 : ease);
      const w = fig.offsetWidth, h = fig.offsetHeight;
      fig.style.transform = `translate3d(${(s.x - w / 2).toFixed(1)}px,${(s.y - h / 2).toFixed(1)}px,${s.z.toFixed(1)}px) rotateY(${s.ry.toFixed(2)}deg)`;
      fig.style.opacity = s.o.toFixed(3);
      fig.style.zIndex = String(Math.round(s.z + 4000));
    });
    paradeFrame = requestAnimationFrame(paradeStep);
  }
  function startParade() {
    if (!curvesBuilt) buildCurves();
    if (paradeOn) return;
    paradeOn = true; paradeFrame = requestAnimationFrame(paradeStep);
  }
  function stopParade() { paradeOn = false; cancelAnimationFrame(paradeFrame); paradeFrame = 0; }

  /* ---------- vfx: eighty effects, four mosaics, one featured loop ---------- */
  const vfxRoot = $('[data-vfx]');
  const vfxWall = $('[data-vfx-wall]');
  const poster = $('[data-vfx-poster]');
  const nameEl = $('[data-vfx-name]'), countEl = $('[data-vfx-count]');
  const BASE = 'assets/img/vfx/loops/';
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
    if (featureVideo) { featureVideo.src = `${BASE}${effect.id}.mp4`; featureVideo.play().catch(() => {}); }
    if (!quiet) nameEl.closest('figure').classList.add('is-changed');
  }
  function vfxMedia(on) {
    vfxActive = on && videosAllowed();
    if (vfxActive) {
      if (!mosaicVideos.length) {
        $$('.vfx-mosaic', vfxWall).forEach(box => {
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

  /* ---------- album: one stage, a spotlight per player ---------- */
  const band = $('.band');
  const players = $$('.player');
  const picks = $$('.photo-pick');
  let spotTimer = 0, spotHeld = false;
  function spot(name) {
    const player = players.find(p => p.dataset.player === name);
    if (!player) return;
    players.forEach(p => p.setAttribute('aria-pressed', String(p === player)));
    picks.forEach(p => p.classList.toggle('is-on', p.dataset.pick === name));
    band.style.setProperty('--lx', getComputedStyle(player).getPropertyValue('--px').trim() || '1250');
  }
  players.forEach(p => {
    p.addEventListener('click', () => { spotHeld = true; spot(p.dataset.player); });
    p.addEventListener('pointerenter', () => { spotHeld = true; spot(p.dataset.player); });
    p.addEventListener('focus', () => { spotHeld = true; spot(p.dataset.player); });
  });
  picks.forEach(p => p.addEventListener('click', () => { spotHeld = true; spot(p.dataset.pick); }));
  if (band) spot('red-bass');
  function albumNear(on) {
    if (on && live() && !spotTimer) {
      const order = ['red-bass', 'drums', 'upright-stage', 'guitar', 'upright-bw'];
      spotTimer = setInterval(() => {
        if (spotHeld) return;
        const now = players.find(p => p.getAttribute('aria-pressed') === 'true')?.dataset.player;
        spot(order[(order.indexOf(now) + 1) % order.length]);
      }, 3600);
    } else if ((!on || !live()) && spotTimer) { clearInterval(spotTimer); spotTimer = 0; }
  }

  return {
    tick(scene) {
      const wallNear = scene >= 2 && scene <= 4 && live() && innerWidth >= 900 && !dialog.open;
      if (wallNear) startParade(); else if (paradeOn && !dialog.open) stopParade();
      vfxMedia(scene >= 7 && scene <= 9);
      albumNear(scene >= 9 && scene <= 11);
    },
    still() { stopParade(); vfxMedia(false); albumNear(false); },
  };
}
