/* The album room's one control, and the contact room's moving photo.
   "Play No Promises" (in the opening and in the album room) starts the real 30-second preview on a
   loop over the band in the opening, which is always playing silently; the album picture listens to the audio through a WebAudio analyser. Audio never starts on its own. */
const $ = (selector, parent = document) => parent.querySelector(selector);

export function createMusic({ motion, phone, isLive = () => true }) {
  const room = $('#album');
  const audio = $('[data-preview]');
  const buttons = [...document.querySelectorAll('[data-play]')];
  if (!room || !audio || !buttons.length) return { still() {} };
  const stage = $('[data-stage-photo]');
  audio.loop = true;
  const time = $('[data-play-time]');
  const row = $('[data-track="no-promises"]');
  const frame = $('.band-frame');
  const poster = $('[data-band-poster]');
  const meter = $('[data-band-meter]');
  const light = $('.band-light');
  const g = meter?.getContext('2d');
  let video = null, stageSeen = true, context = null, analyser = null, bins = null, wave = null, frameId = 0, playing = false;
  const videoAllowed = () => !phone.matches && !motion.matches && isLive();
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const duration = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30);

  function showTime() {
    time.firstChild.textContent = `${clock(audio.currentTime)} `;
    time.lastElementChild.textContent = `/ ${clock(Math.round(duration()))}`;
  }
  // The band in the opening plays on a silent loop whenever it is on screen; Play adds the music.
  function ensureVideo() {
    if (video || !stage || !videoAllowed()) return video;
    video = document.createElement('video');
    video.className = 'stage-video';
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
    video.preload = 'auto';
    video.poster = $('img', stage).getAttribute('src');
    video.src = 'assets/img/album/band.mp4';
    // If the loop cannot play, the still picture stays: the music still plays over it.
    video.addEventListener('error', () => { video?.remove(); video = null; stage.classList.remove('is-moving'); });
    video.addEventListener('playing', () => stage.classList.add('is-moving'));
    $('img', stage).after(video);
    return video;
  }
  function syncVideo() {
    if (stageSeen && videoAllowed()) ensureVideo()?.play().catch(() => {});
    else video?.pause();
  }
  function ensureAnalyser() {
    if (analyser) return true;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    try {
      context = new Context();
      const source = context.createMediaElementSource(audio);
      analyser = context.createAnalyser();
      analyser.fftSize = 2048; analyser.smoothingTimeConstant = .78;
      source.connect(analyser); analyser.connect(context.destination);
      bins = new Uint8Array(analyser.frequencyBinCount);
      wave = new Uint8Array(analyser.fftSize);
      return true;
    } catch { analyser = null; return false; }
  }
  function sizeMeter() {
    if (!meter) return;
    const r = meter.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    meter.width = Math.max(1, Math.round(r.width * dpr)); meter.height = Math.max(1, Math.round(r.height * dpr));
  }
  // A spectrum along the stage edge: 72 log-spaced bands from 40 Hz to 12 kHz as hairlines.
  function drawMeter(active) {
    if (!g) return;
    const w = meter.width, h = meter.height, dpr = w / Math.max(1, meter.clientWidth);
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,226,214,.32)';
    g.fillRect(0, h - dpr, w, dpr);
    if (!active || !analyser) { light?.style.setProperty('--level', '0'); return; }
    analyser.getByteFrequencyData(bins);
    analyser.getByteTimeDomainData(wave);
    const bands = 72, nyquist = context.sampleRate / 2, lo = Math.log(40), hi = Math.log(12000);
    const step = w / bands, line = Math.max(1, Math.round(dpr));
    g.fillStyle = 'rgba(255,233,222,.82)';
    for (let i = 0; i < bands; i++) {
      const f0 = Math.exp(lo + (hi - lo) * i / bands), f1 = Math.exp(lo + (hi - lo) * (i + 1) / bands);
      const a = Math.floor(f0 / nyquist * bins.length), b = Math.max(a + 1, Math.ceil(f1 / nyquist * bins.length));
      let peak = 0; for (let k = a; k < b && k < bins.length; k++) peak = Math.max(peak, bins[k]);
      const v = peak / 255, bar = Math.max(line, v * v * (h - dpr * 2));
      g.fillRect(Math.round(i * step + step / 2), h - dpr - bar, line, bar);
    }
    // The stage light follows the signal's RMS level.
    let sum = 0; for (let k = 0; k < wave.length; k++) { const s = (wave[k] - 128) / 128; sum += s * s; }
    const rms = Math.sqrt(sum / wave.length);
    light?.style.setProperty('--level', Math.min(1, rms * 3.2).toFixed(3));
  }
  function loop() {
    frameId = 0;
    showTime();
    drawMeter(playing && !motion.matches);
    if (playing) frameId = requestAnimationFrame(loop);
  }
  function setState(on) {
    playing = on;
    for (const b of buttons) {
      b.setAttribute('aria-pressed', String(on));
      $('[data-play-label]', b).textContent = on ? 'Pause No Promises' : 'Play No Promises';
    }
    syncVideo();
    row?.classList.toggle('is-playing', on || audio.currentTime > 0);
    room.classList.toggle('is-playing', on);
    if (on && !frameId) frameId = requestAnimationFrame(loop);
    if (!on) loop();
  }
  async function play() {
    if (ensureAnalyser() && context.state === 'suspended') context.resume().catch(() => {});
    sizeMeter();
    if (audio.ended || audio.currentTime >= duration() - .05) audio.currentTime = 0;
    try { await audio.play(); }
    catch { setState(false); return; }
  }
  function pause() { audio.pause(); }
  for (const b of buttons) b.addEventListener('click', () => (audio.paused ? play() : pause()));
  audio.addEventListener('playing', () => {
    setState(true);
  });
  audio.addEventListener('pause', () => {
    if (audio.ended) return;
    setState(false);
  });
  audio.addEventListener('loadedmetadata', showTime);
  // The music belongs to the opening and the album room: away from both, it pauses.
  const near = new Map();
  const rooms = new IntersectionObserver(entries => {
    for (const e of entries) near.set(e.target, e.isIntersecting);
    stageSeen = near.get(stage?.closest('section')) !== false;
    if (![...near.values()].some(Boolean) && !audio.paused) pause(); else syncVideo();
  });
  for (const el of [room, stage?.closest('section')]) if (el) rooms.observe(el);
  document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) pause(); });
  addEventListener('resize', () => { sizeMeter(); drawMeter(false); }, { passive: true });
  poster?.addEventListener('error', () => frame.classList.add('is-missing'));
  sizeMeter(); drawMeter(false);

  /* ---------- contact: the upright-bass photo, brought to life in its tall frame ---------- */
  const upright = $('[data-upright]');
  const uprightPoster = $('[data-upright-poster]');
  let uprightVideo = null;
  function uprightNear(on) {
    if (!upright) return;
    if (on && videoAllowed()) {
      if (!uprightVideo) {
        uprightVideo = document.createElement('video');
        uprightVideo.muted = true; uprightVideo.defaultMuted = true; uprightVideo.loop = true; uprightVideo.playsInline = true;
        uprightVideo.setAttribute('muted', ''); uprightVideo.setAttribute('playsinline', ''); uprightVideo.setAttribute('aria-hidden', 'true');
        uprightVideo.preload = 'auto'; uprightVideo.poster = uprightPoster.getAttribute('src');
        uprightVideo.src = 'assets/img/music/upright-loop.mp4';
        uprightVideo.addEventListener('error', () => { uprightVideo?.remove(); uprightVideo = null; });
        uprightPoster.after(uprightVideo);
      }
      if (uprightVideo.paused) uprightVideo.play().catch(() => {});
    } else uprightVideo?.pause();
  }
  if (upright) new IntersectionObserver(entries => uprightNear(entries.some(e => e.isIntersecting)), { threshold: .15 }).observe(upright);

  syncVideo();
  return {
    sync: syncVideo,
    still() {
      // Reading mode: keep the music available, but no moving pictures.
      uprightVideo?.pause(); uprightVideo?.remove(); uprightVideo = null;
      if (video) { video.pause(); video.remove(); video = null; stage.classList.remove('is-moving'); }
    },
  };
}
