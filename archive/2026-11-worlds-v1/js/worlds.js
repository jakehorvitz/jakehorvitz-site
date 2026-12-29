/* Static HTML is the source of truth. Graphics and dialogs progressively enhance it. */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const root = document.documentElement;
const site = window.__site;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const sections = $$('#journey > [data-scene]');
const loader = $('[data-loader]');
const sources = new Map($$('.project-source').map(el => [el.id.slice(2), el]));
const dialog = $('[data-project-detail]');
let graphics = null, activeSource = null, opener = null, pendingFrame = 0;
let offsets = [], progress = 0;

function measure() {
  offsets = sections.map(el => el.offsetTop);
  update();
}
function update() {
  pendingFrame = 0;
  const y = Math.max(0, window.scrollY);
  let index = 0;
  while (index < offsets.length - 1 && y >= offsets[index + 1]) index++;
  const span = (offsets[index + 1] ?? document.documentElement.scrollHeight) - offsets[index];
  const fraction = Math.max(0, Math.min(1, (y - offsets[index]) / Math.max(1, span)));
  progress = Math.min(sections.length - 1, index + fraction);
  // At the bottom the finale is current even if the viewport is taller than its text.
  site.scene = y + innerHeight >= root.scrollHeight - 3 ? sections.length - 1 : index;
  root.dataset.at = site.scene;
  $('.scene-readout').textContent = `${String(site.scene).padStart(2, '0')} / 07`;
  $('.journey-progress span').style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - innerHeight)})`;
  const navID = ['top','agents','projects','projects','album','how','now','contact'][site.scene];
  $$('.nav-links a').forEach(a => {
    if (a.hash === '#' + navID) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  graphics?.draw(progress);
}
function schedule() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(update);
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', measure, { passive: true });
new ResizeObserver(measure).observe($('#journey'));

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
function openProject(slug, trigger) {
  const source = sources.get(slug);
  if (!source || dialog.open) return;
  activeSource = source;
  opener = trigger || $(`[data-project="${slug}"]`);
  const article = $('.proj', source);
  initCarousel(article);
  const heading = $('h3', article);
  heading.id = 'project-dialog-title';
  $('.detail-content', dialog).append(article);
  root.style.overflow = 'hidden';
  dialog.showModal();
  dialog.scrollTop = 0;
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
  if (activeSource) {
    const article = $('.proj', dialog);
    $('h3', article)?.removeAttribute('id');
    activeSource.append(article);
  }
  activeSource = null;
  root.style.overflow = '';
  opener?.focus({ preventScroll: true });
  opener = null;
  measure();
});
$$('[data-project], [data-open-project]').forEach(control => {
  control.addEventListener('click', event => {
    event.preventDefault();
    openProject(control.dataset.project || control.dataset.openProject, control);
  });
});
// The native details remain the complete no-JavaScript reading path.
$('.project-library').hidden = true;
function openHash() {
  const slug = location.hash.startsWith('#p-') ? location.hash.slice(3) : null;
  if (slug && sources.has(slug)) {
    $('#gallery').scrollIntoView();
    openProject(slug);
  }
}
addEventListener('hashchange', openHash);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.dataset.project || link.dataset.openProject || event.defaultPrevented) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (!target.hasAttribute('tabindex')) {
    target.tabIndex = -1;
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
  history.pushState(null, '', link.hash);
});

// Preserve the old bass break as a real, entirely local instrument. Sound is opt-in.
function initBass() {
  const notes = [28, 33, 38, 43];
  const names = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  let context, volume, sound = false;
  const toggle = $('.bass-sound');
  toggle.disabled = !(window.AudioContext || window.webkitAudioContext);
  if (toggle.disabled) toggle.setAttribute('aria-label', 'Sound unavailable in this browser');
  $('.bass-read').removeAttribute('aria-hidden');
  $('.bass-read').setAttribute('role', 'status');
  const voices = new Map();
  const frets = [0, 0, 0, 0];
  function audio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context ??= new Audio();
    if (!volume) { volume = context.createGain(); volume.gain.value = .16; volume.connect(context.destination); }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }
  function strike(string, fret = 0) {
    const midi = notes[string] + fret;
    const frequency = 440 * 2 ** ((midi - 69) / 12);
    $('.bass-read [data-note]').textContent = names[midi % 12] + (Math.floor(midi / 12) - 1);
    $('.bass-read [data-hz]').textContent = `${frequency.toFixed(2)} Hz`;
    const line = $(`[data-fret-string="${string}"]`);
    line.classList.remove('is-plucked');
    if (!motion.matches) { void line.offsetWidth; line.classList.add('is-plucked'); }
    if (!sound || !context) return;
    const old = voices.get(string);
    if (old) { old.gain.gain.setTargetAtTime(0, context.currentTime, .02); old.osc.stop(context.currentTime + .1); }
    const osc = context.createOscillator(), gain = context.createGain();
    osc.type = 'triangle'; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(1, context.currentTime + .008);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + 1.5);
    osc.connect(gain); gain.connect(volume); osc.start(); osc.stop(context.currentTime + 1.6);
    const voice = { osc, gain }; voices.set(string, voice);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); if (voices.get(string) === voice) voices.delete(string); };
  }
  toggle.addEventListener('click', () => {
    try { sound = !sound && audio(); }
    catch { sound = false; }
    toggle.setAttribute('aria-pressed', String(sound));
    toggle.textContent = sound ? 'Sound on' : 'Sound off';
    if (sound) strike(0);
    else voices.forEach(({ gain }) => gain.gain.setTargetAtTime(0, context.currentTime, .02));
  });
  $$('[data-string]').forEach(button => button.addEventListener('click', () => strike(Number(button.dataset.string))));
  $$('[data-fret-string]').forEach(button => {
    const string = Number(button.dataset.fretString);
    button.addEventListener('click', event => {
      // Keyboard produces an open note; a pointer chooses a position on the neck.
      const rect = button.getBoundingClientRect();
      const fret = event.detail === 0 ? frets[string] : Math.max(0, Math.min(12, Math.floor((event.clientX - rect.left) / rect.width * 13)));
      frets[string] = fret;
      strike(string, fret);
    });
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home'].includes(event.key)) return;
      event.preventDefault();
      frets[string] = event.key === 'Home' ? 0 : Math.max(0, Math.min(12, frets[string] + (event.key === 'ArrowRight' ? 1 : -1)));
      strike(string, frets[string]);
    });
    button.addEventListener('pointerenter', event => { if (event.buttons && event.pointerType === 'mouse') strike(string, frets[string]); });
  });
}
initBass();
$$('img').forEach(img => {
  function unavailable() {
    if (img.nextElementSibling?.classList.contains('image-unavailable')) return;
    const message = document.createElement('p'); message.className = 'image-unavailable';
    message.textContent = `Image unavailable. ${img.alt}`;
    img.after(message); img.hidden = true;
    $('[data-image-status]').textContent = 'An image could not load. All project descriptions remain available.';
  }
  img.addEventListener('error', unavailable);
  if (img.complete && img.currentSrc && !img.naturalWidth) unavailable();
});

function staticMode() {
  graphics?.dispose(); graphics = null;
  root.classList.remove('has-world'); root.classList.add('static-mode');
  site.webgl = false;
  measure();
}
addEventListener('world-timeout', staticMode);
function ready() {
  clearTimeout(window.__worldSafety);
  site.ready = true;
  loader.hidden = true;
  measure();
  openHash();
}
function loadImages(urls) {
  let complete = 0;
  return Promise.all(urls.map(url => new Promise(resolve => {
    const img = new Image();
    img.onload = () => settle(img); img.onerror = () => settle(null);
    function settle(value) {
      complete++;
      const percentage = Math.round(complete / urls.length * 100);
      $('[data-load-bar]').style.width = `${percentage}%`;
      $('[data-load-value]').textContent = `${percentage}%`;
      $('.loader-track').setAttribute('aria-valuenow', String(percentage));
      resolve([url, value]);
    }
    img.src = url;
  }))).then(entries => new Map(entries));
}
async function boot() {
  measure();
  const start = performance.now();
  const previews = $$('[data-project] > img').map(img => img.getAttribute('src'));
  const urls = [...new Set(['../../assets/img/campaign/headshot-cut.webp', ...$$('.agent-face img').map(img => img.getAttribute('src')), ...previews,
    '../../assets/img/strip/strip-west.jpg','../../assets/img/strip/strip-east.jpg','../../assets/img/album/cover.jpg'])];
  const images = await loadImages(urls);
  if (!motion.matches && !root.classList.contains('static-mode')) {
    const canvas = $('#world');
    let context;
    try { context = canvas.getContext('webgl2', { antialias: innerWidth > 760, alpha: false, powerPreference: 'high-performance' }); }
    catch { context = null; }
    if (context) {
      try {
        const { createWorld } = await import('./world-renderer.js');
        if (!root.classList.contains('static-mode')) {
          graphics = createWorld(canvas, context, images);
          site.webgl = true;
          root.classList.add('has-world');
          canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); staticMode(); });
        }
      } catch { staticMode(); }
    } else staticMode();
  } else staticMode();
  // Keep actual asset progress observable through the first document paint, including warm-cache visits.
  if (document.readyState !== 'complete') await new Promise(resolve => addEventListener('load', resolve, { once: true }));
  await new Promise(resolve => setTimeout(resolve, Math.max(100, 360 - (performance.now() - start))));
  ready();
}
motion.addEventListener('change', event => {
  site.reducedMotion = event.matches;
  if (event.matches) staticMode();
  // Keeping the static reading mode after a preference change avoids moving the reader.
});
document.addEventListener('click', event => {
  if ((site.scene !== 2 && site.scene !== 3) || dialog.open || event.target.closest('a,button,summary,dialog')) return;
  const slug = graphics?.pick(event.clientX, event.clientY);
  if (slug) openProject(slug);
});
document.addEventListener('pointermove', event => {
  if ((site.scene !== 2 && site.scene !== 3) || dialog.open || event.target.closest('a,button,summary,dialog')) { document.body.style.cursor = ''; return; }
  document.body.style.cursor = graphics?.pick(event.clientX, event.clientY) ? 'pointer' : '';
}, { passive: true });
boot().catch(() => { staticMode(); ready(); });
