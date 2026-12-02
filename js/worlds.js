/* The original HTML copy remains canonical. Motion progressively enhances the rooms. */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const root = document.documentElement;
const site = window.__site;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 699px)');
const sections = $$('#journey > [data-scene]');
const loader = $('[data-loader]');
const dialog = $('[data-project-detail]');
const sources = new Map($$('.project-source').map(el => [el.id.slice(2), el]));
sources.set('pipeline', sources.get('horvitz-pipeline'));
const atmospheres = $$('[data-atmosphere]');
const homes = new Map(atmospheres.map(el => [el, el.parentElement]));
const screens = new Map($$('[data-project-screen]').map(el => [el.dataset.projectScreen, el]));
const videos = new Map();
const agentThresholds = [.1, .3, .5];
let graphics = null, offsets = [], pendingFrame = 0, progress = 0;
let activeSource = null, opener = null, selectedScreen = null, screenHome = null;
let screenNext = null, flight = null, readingMode = root.classList.contains('static-mode');
let bootFinished = false;
let rooms = null, music = null, particles = null, atmosFixed = false;
const LAST = sections.length - 1;
// Which nav link a scene belongs to.
const NAV = { stage: 'top', agents: 'agents', wall: 'projects', album: 'album', contact: 'contact' };
// Desktop rooms share one fixed backdrop stack that crossfades; on phones each room keeps its own
// sticky backdrop so text never sits over the neighbouring room's picture.
function placeAtmospheres() {
  const fixed = !!graphics && !readingMode && innerWidth >= 900;
  if (fixed === atmosFixed) return;
  atmosFixed = fixed;
  atmospheres.forEach(el => {
    if (fixed) $('#atmosphere').append(el);
    else {
      homes.get(el).prepend(el);
      el.style.removeProperty('opacity'); el.style.removeProperty('visibility');
      $('[data-backdrop]', el)?.style.removeProperty('transform');
    }
  });
}

function measure() {
  offsets = sections.map(el => el.offsetTop);
  update();
}
function update() {
  pendingFrame = 0;
  const y = Math.max(0, scrollY);
  let index = 0;
  while (index < offsets.length - 1 && y >= offsets[index + 1]) index++;
  const span = (offsets[index + 1] ?? root.scrollHeight) - offsets[index];
  const fraction = Math.max(0, Math.min(1, (y - offsets[index]) / Math.max(1, span)));
  progress = Math.min(sections.length - 1, index + fraction);
  site.scene = y + innerHeight >= root.scrollHeight - 3 ? sections.length - 1 : index;
  root.dataset.at = site.scene;
  $('.scene-readout').textContent = `${String(site.scene).padStart(2, '0')} / ${LAST}`;
  root.classList.toggle('is-scrolled', y > 40);
  $('.journey-progress span').style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - innerHeight)})`;
  const name = site.scenes[site.scene] || 'stage';
  const navID = NAV[name] || (name.startsWith('room-') ? 'projects' : 'top');
  $$('.nav-links a').forEach(a => {
    if (a.hash === '#' + navID) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  $$('[data-agent]').forEach((agent, i) => {
    const arrived = readingMode || index > 2 || (index === 2 && fraction >= agentThresholds[i]);
    agent.classList.toggle('is-in', arrived);
  });
  if (graphics) {
    const current = Math.max(1, site.scene);
    const mix = index === 0 ? 0 : Math.max(0, Math.min(1, (fraction - .76) / .24));
    if (atmosFixed) atmospheres.forEach((el, i) => {
      const room = i + 1;
      const visible = room === current || room === current + 1;
      el.style.opacity = room === current ? '1' : room === current + 1 ? String(mix) : '0';
      el.style.visibility = visible ? 'visible' : 'hidden';
      const backdrop = $('[data-backdrop]', el);
      // The alcoves room stays at rest so its agents stay standing in their doorways.
      if (el.dataset.atmosphere !== 'agents') backdrop.style.transform = `scale(${1.025 + (room === current ? fraction : 0) * .045})`;
    });
    const roomShot = $('.room-shot', sections[index]);
    if (roomShot && innerWidth >= 900) roomShot.style.translate = `0 ${(fraction - .5) * -24}px`;
    updateVideos(current);
    // Scene 0 is the loading bookend; the first visible frame is already the stage.
    graphics.draw(Math.max(1, progress));
  }
  rooms?.tick(site.scene);
}
function schedule() { if (!pendingFrame) pendingFrame = requestAnimationFrame(update); }
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', () => { configureVideos(); if (graphics) placeAtmospheres(); measure(); }, { passive: true });
new ResizeObserver(measure).observe($('#journey'));

function configureVideos() {
  const eligible = !!graphics && !readingMode && !motion.matches && !phone.matches;
  if (!eligible) {
    videos.forEach(video => {
      video.pause();
      const img = document.createElement('img');
      img.dataset.backdrop = video.dataset.backdrop;
      img.src = video.poster; img.alt = ''; img.width = 1920; img.height = 1080;
      video.replaceWith(img);
      video.removeAttribute('src'); video.load();
    });
    videos.clear();
    return;
  }
  if (videos.size) return;
  atmospheres.forEach(el => {
    const img = $('[data-backdrop]', el);
    // Still-only rooms have no loop; never request a file that does not exist.
    if (img.hasAttribute('data-still')) return;
    const video = document.createElement('video');
    video.dataset.backdrop = img.dataset.backdrop;
    video.poster = img.getAttribute('src');
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.preload = 'none'; video.setAttribute('aria-hidden', 'true');
    video.addEventListener('error', () => {
      // The real supplied still remains the fallback if a codec or file fails.
      video.pause(); video.classList.add('video-unavailable');
    });
    img.replaceWith(video); videos.set(video.dataset.backdrop, video);
  });
}
function updateVideos(index) {
  videos.forEach((video, name) => {
    const number = site.scenes.indexOf(name);
    const needed = number === index || number === index + 1;
    if (needed && !video.hasAttribute('src') && !video.classList.contains('video-unavailable')) {
      video.preload = 'auto'; video.src = `assets/backdrops/${name}.mp4`;
    }
    if (number === index && !document.hidden && !video.classList.contains('video-unavailable')) {
      if (video.paused) video.play().catch(() => {});
    } else video.pause();
  });
}
phone.addEventListener('change', () => { configureVideos(); schedule(); });
document.addEventListener('visibilitychange', () => {
  videos.forEach(video => video.pause());
  if (!document.hidden) schedule();
});
function initCarousel(article) {
  if (article.dataset.carouselReady) return;
  article.dataset.carouselReady = 'true';
  $$('.gal-grid', article).forEach(track => {
    const slides = [...track.children];
    if (slides.length < 2) return;
    let index = 0;
    track.classList.add('is-carousel');
    track.setAttribute('aria-roledescription', 'carousel');
    track.tabIndex = 0;
    const controls = document.createElement('div');
    controls.className = 'car-controls';
    const prev = document.createElement('button');
    const next = document.createElement('button');
    prev.type = next.type = 'button';
    prev.textContent = '←'; next.textContent = '→';
    prev.setAttribute('aria-label', 'Previous image');
    next.setAttribute('aria-label', 'Next image');
    const dots = document.createElement('div'); dots.className = 'car-dots';
    dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Choose an image');
    const count = document.createElement('span'); count.className = 'car-count';
    count.setAttribute('aria-live', 'polite'); count.setAttribute('aria-atomic', 'true');
    const buttons = slides.map((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      const button = document.createElement('button');
      button.className = 'car-dot'; button.type = 'button'; button.textContent = String(i + 1).padStart(2, '0');
      button.setAttribute('aria-label', `Show image ${i + 1}`);
      button.addEventListener('click', () => show(i));
      dots.append(button);
      return button;
    });
    function show(i) {
      index = Math.max(0, Math.min(slides.length - 1, i));
      slides.forEach((slide, k) => {
        slide.hidden = k !== index;
        if (k === index) $$('img', slide).forEach(img => { img.loading = 'eager'; });
      });
      buttons.forEach((button, k) => {
        button.setAttribute('aria-current', String(k === index));
        button.tabIndex = k === index ? 0 : -1;
      });
      prev.disabled = index === 0;
      next.disabled = index === slides.length - 1;
      count.textContent = `${index + 1} / ${slides.length}`;
    }
    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    function keys(event) {
      let target;
      if (event.key === 'ArrowRight') target = index + 1;
      if (event.key === 'ArrowLeft') target = index - 1;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = slides.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      show(target);
      if (dots.contains(event.target)) buttons[index].focus();
    }
    track.addEventListener('keydown', keys);
    let touchStart = null;
    track.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') touchStart = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    track.addEventListener('pointerup', event => {
      if (!touchStart) return;
      const dx = event.clientX - touchStart.x, dy = event.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    track.addEventListener('pointercancel', () => { touchStart = null; });
    controls.addEventListener('keydown', keys);
    controls.append(prev, dots, next, count);
    track.after(controls);
    show(0);
  });
}
function preview(slug) {
  screens.forEach((screen, name) => screen.classList.toggle('is-preview', name === slug));
  $$('[data-project]').forEach(a => a.classList.toggle('is-active', a.dataset.project === slug));
}
$('.work-list').addEventListener('pointerleave', () => { if (!dialog.open) preview(null); });
$('.work-list').addEventListener('focusout', event => { if (!event.relatedTarget?.closest?.('.work-list') && !dialog.open) preview(null); });
function openProject(slug, trigger) {
  const source = sources.get(slug);
  if (!source || dialog.open) return;
  activeSource = source;
  const canonical = slug === 'horvitz-pipeline' ? 'pipeline' : slug;
  opener = trigger || $(`[data-project="${canonical}"]`);
  const article = $('.proj', source);
  initCarousel(article);
  $('h3', article).id = 'project-dialog-title';
  $('.detail-content', dialog).append(article);
  const screen = screens.get(canonical);
  const start = screen?.getBoundingClientRect();
  if (screen) {
    ['transform', 'opacity', 'z-index'].forEach(k => screen.style.removeProperty(k));
    selectedScreen = screen; screenHome = screen.parentElement; screenNext = screen.nextSibling;
    $('.detail-screen-slot', dialog).append(screen);
    screen.classList.add('is-front'); screen.removeAttribute('aria-hidden');
    $$('img', screen).forEach(img => { img.loading = 'eager'; });
  }
  root.style.overflow = 'hidden';
  dialog.showModal(); dialog.scrollTop = 0;
  if (screen && start?.width && start?.height && innerWidth >= 900 && !motion.matches && !readingMode) {
    const end = screen.getBoundingClientRect();
    const dx = start.left + start.width / 2 - end.left - end.width / 2;
    const dy = start.top + start.height / 2 - end.top - end.height / 2;
    flight = screen.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${start.width / end.width}) rotateY(-22deg) rotateZ(3deg)` },
      { transform: 'translate(0,0) scale(1) rotateY(0) rotateZ(0)' }
    ], { duration: 1250, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  $('[data-close-detail]').focus({ preventScroll: true });
}
function closeProject() { if (dialog.open) dialog.close(); }
$('[data-close-detail]').addEventListener('click', closeProject);
dialog.addEventListener('cancel', event => { event.preventDefault(); closeProject(); });
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeProject();
});
dialog.addEventListener('close', () => {
  flight?.cancel(); flight = null;
  if (activeSource) {
    const article = $('.proj', dialog);
    $('h3', article)?.removeAttribute('id');
    activeSource.append(article);
  }
  if (selectedScreen) {
    selectedScreen.classList.remove('is-front'); selectedScreen.setAttribute('aria-hidden', 'true');
    screenHome.insertBefore(selectedScreen, screenNext);
  }
  selectedScreen = screenHome = screenNext = activeSource = null;
  root.style.overflow = '';
  opener?.focus({ preventScroll: true }); opener = null;
  measure();
});
$$('[data-project], [data-room-open]').forEach(control => {
  control.addEventListener('click', event => {
    event.preventDefault(); openProject(control.dataset.project || control.dataset.roomOpen, control);
  });
  if (control.hasAttribute('data-project')) {
    control.addEventListener('pointerenter', () => preview(control.dataset.project));
    control.addEventListener('focus', () => preview(control.dataset.project));
  }
});
// Native details remain the complete reading path if the enhancement cannot boot.
$('.project-library').hidden = true;
function openHash() {
  const slug = location.hash.startsWith('#p-') ? location.hash.slice(3) : null;
  if (slug && sources.has(slug)) {
    $('#projects').scrollIntoView(); openProject(slug);
  }
  const agent = $(`[data-agent][id="${location.hash.slice(1).replace(/[^a-z-]/g, '')}"]`);
  if (agent) revealAgent(agent);
}
function revealAgent(agent) {
  if (!graphics || innerWidth < 900) return false;
  const index = $$('[data-agent]').indexOf(agent);
  if (index < 0) return false;
  // A portrait link lands after that agent's reveal instead of on hidden content.
  scrollTo({ top: offsets[2] + (offsets[3] - offsets[2]) * (agentThresholds[index] + .04), behavior: 'instant' });
  update();
  return true;
}
addEventListener('hashchange', openHash);
addEventListener('popstate', openHash);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.dataset.project || link.dataset.roomOpen || event.defaultPrevented) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (!target.hasAttribute('tabindex')) {
    target.tabIndex = -1;
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  const revealed = target.hasAttribute('data-agent') && revealAgent(target);
  target.focus({ preventScroll: true });
  if (!revealed) target.scrollIntoView({ behavior: motion.matches || readingMode ? 'instant' : 'smooth', block: 'start' });
  history.pushState(null, '', link.hash);
});
function watchImage(img) {
  function unavailable() {
    if (img.nextElementSibling?.classList.contains('image-unavailable')) return;
    const message = document.createElement('p'); message.className = 'image-unavailable';
    message.textContent = `Image unavailable. ${img.alt}`;
    img.after(message); img.hidden = true;
    $('[data-image-status]').textContent = 'An image could not load. All project descriptions remain available.';
  }
  img.addEventListener('error', unavailable);
  if (img.complete && img.currentSrc && !img.naturalWidth) unavailable();
}
$$('img:not([data-backdrop])').forEach(watchImage);

function staticMode() {
  readingMode = true;
  graphics?.dispose(); graphics = null;
  root.classList.remove('has-world'); root.classList.add('static-mode');
  site.webgl = false;
  configureVideos();
  atmosFixed = false;
  atmospheres.forEach(el => {
    homes.get(el).prepend(el);
    el.style.removeProperty('opacity'); el.style.removeProperty('visibility');
    $('[data-backdrop]', el).style.removeProperty('transform');
  });
  $$('.room-shot').forEach(el => el.style.removeProperty('translate'));
  rooms?.still();
  music?.still();
  stopParticles(); syncStageBand();
  // Preserve GIF stillness as well as camera and video stillness in the fallback.
  for (const [animated, still] of [['invisible/vanish.gif','invisible/vanish-still.jpg'], ['album-particles/scene.gif','album-particles/scene-still.jpg']]) {
    $$(`img[src="assets/img/${animated}"]`).forEach(img => { img.src = `assets/img/${still}`; });
  }
  measure();
}
addEventListener('world-timeout', staticMode);
function ready() {
  clearTimeout(window.__worldSafety);
  bootFinished = true; site.ready = true; loader.hidden = true;
  measure(); openHash();
  // The particle field is built after first paint; until then (and as the fallback) the photo shows.
  setTimeout(() => { syncParticles(); syncStageBand(); }, 60);
}
/* ---------- album: the red-bass photo as a particle field (desktop, motion allowed, WebGL) ---------- */
site.particles = { live: false, count: 0, src: null };
const particlesWanted = () => !!graphics && !readingMode && !motion.matches && innerWidth >= 900;
let particlesLoading = false;
function syncParticles() {
  if (!particlesWanted()) { stopParticles(); return; }
  if (particles || particlesLoading) return;
  particlesLoading = true;
  import('./particles.js').then(({ createParticles }) => {
    particlesLoading = false;
    if (!particlesWanted() || particles) return;
    particles = createParticles({ figure: $('.band-frame'), img: $('[data-band-poster]'), section: $('#album'), scatter: [.58, .4],
      onState: state => { site.particles = state; } });
    particles.ready.catch(() => stopParticles());
  }).catch(() => { particlesLoading = false; });
}
function stopParticles() { particles?.dispose(); particles = null; }
/* ---------- opening: the band on one stage, looping silently under the headline (same conditions) ---------- */
let stageVideo = null, stageWatcher = null;
function syncStageBand() {
  const figure = $('[data-stage-photo]');
  if (!particlesWanted()) {
    stageWatcher?.disconnect(); stageWatcher = null;
    stageVideo?.pause(); stageVideo?.remove(); stageVideo = null;
    figure.classList.remove('is-moving');
    return;
  }
  if (stageVideo) return;
  const video = stageVideo = document.createElement('video');
  video.className = 'stage-video';
  video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
  video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
  video.preload = 'auto';
  video.src = 'assets/img/album/band.mp4';
  // If the loop cannot play, the still picture stays.
  video.addEventListener('error', () => { if (stageVideo === video) { video.remove(); stageVideo = null; figure.classList.remove('is-moving'); } });
  video.addEventListener('playing', () => figure.classList.add('is-moving'));
  $('img', figure).after(video);
  stageWatcher = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) video.play().catch(() => {}); else video.pause();
  });
  stageWatcher.observe(figure);
}
addEventListener('resize', () => { if (bootFinished) { syncParticles(); syncStageBand(); } }, { passive: true });
function loadImages(urls) {
  let complete = 0;
  return Promise.all(urls.map(url => new Promise(resolve => {
    const img = new Image();
    img.onload = img.onerror = () => {
      complete++;
      const percentage = Math.round(complete / urls.length * 100);
      $('[data-load-bar]').style.width = `${percentage}%`;
      $('[data-load-value]').textContent = `${percentage}%`;
      $('.loader-track').setAttribute('aria-valuenow', String(percentage));
      resolve();
    };
    img.src = url;
  })));
}
async function boot() {
  measure();
  const started = performance.now();
  const initialAssets = ['assets/backdrops/stage.jpg','assets/img/album/band.jpg',
    ...$$('.agent-face img').map(img => img.getAttribute('src'))];
  await loadImages([...new Set(initialAssets)]);
  if (!motion.matches && !readingMode) {
    let context;
    try { context = $('#world').getContext('webgl2', { antialias: innerWidth >= 700, alpha: true, powerPreference: 'default' }); }
    catch { context = null; }
    if (context) {
      try {
        const { createWorld } = await import('./world-renderer.js');
        if (!readingMode) {
          graphics = createWorld($('#world'), context, LAST);
          site.webgl = true; root.classList.add('has-world');
          placeAtmospheres();
          configureVideos();
          $('#world').addEventListener('webglcontextlost', event => { event.preventDefault(); staticMode(); });
        }
      } catch { staticMode(); }
    } else staticMode();
  } else staticMode();
  await new Promise(resolve => setTimeout(resolve, Math.max(0, 420 - (performance.now() - started))));
  ready();
}
motion.addEventListener('change', event => {
  site.reducedMotion = event.matches;
  if (event.matches) { flight?.cancel(); staticMode(); }
});
import('./music.js').then(({ createMusic }) => {
  music = createMusic({ motion, phone: matchMedia('(max-width: 899px)'), isLive: () => !!graphics && !readingMode });
}).catch(() => {});
import('./rooms.js').then(({ createRooms }) => {
  rooms = createRooms({ site, screens, dialog, motion, phone, isLive: () => !!graphics && !readingMode });
  rooms.tick(site.scene);
}).catch(() => {});
boot().catch(() => { staticMode(); if (!bootFinished) ready(); });
