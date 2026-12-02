import * as THREE from '../assets/vendor/three.module.min.js';

/* The album room's red-bass photo as a live particle field. Every point takes its position and colour from the
   photo's own pixels, cropped exactly like the <img> it replaces (object-fit: cover and the same
   object-position), so the picture reads as the photo at rest. It drifts, gives way to the pointer
   and blows apart as the visitor scrolls on to the next room. The <img> stays in the DOM as the fallback. */
const VERTEX = /* glsl */`
  uniform vec2 uSize;
  uniform float uTime, uScatter, uIntro, uDpr, uSpacing, uPointerOn;
  uniform vec2 uPointer;
  attribute vec3 tint;
  attribute vec4 seed;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 home = position.xy;
    vec2 p = home;
    float light = dot(tint, vec3(.299, .587, .114));
    // A slow breath: each point wanders a pixel or two around its home.
    float phase = seed.z * 6.2832;
    p += vec2(sin(uTime * .55 + phase + home.y * .013), cos(uTime * .47 + phase + home.x * .011)) * (.5 + seed.w * 1.1);
    // The pointer pushes points aside; they spring back when it leaves.
    vec2 away = p - uPointer;
    float dist = length(away);
    float push = uPointerOn * smoothstep(130., 0., dist);
    p += (away / max(dist, .001)) * push * (1. - push * .45) * 34.;
    // Scroll scatters the photo: points leave at staggered moments, upward and outward.
    float s = max(uScatter, uIntro);
    float stagger = seed.y * .55 + (1. - home.y / uSize.y) * .2;
    float e = clamp((s * 1.75 - stagger) / .9, 0., 1.);
    e = e * e * (3. - 2. * e);
    float angle = seed.x * 6.2832;
    vec2 centre = uSize * vec2(.58, .45);
    vec2 flight = normalize(normalize(home - centre + .001) * .9 + vec2(cos(angle), sin(angle)) * .75 + vec2(.15, -.55));
    p += flight * e * (180. + seed.w * 820.);
    // Swirl a little as they go, so the field reads as dust rather than a zoom.
    float swirl = e * (seed.x - .5) * 1.4;
    vec2 rel = p - centre;
    p = centre + mat2(cos(swirl), -sin(swirl), sin(swirl), cos(swirl)) * rel;
    vColor = tint;
    vAlpha = (1. - smoothstep(.45, 1., e)) * (1. - uIntro * .9);
    vec2 clip = p / uSize * 2. - 1.;
    gl_Position = vec4(clip.x, -clip.y, 0., 1.);
    gl_PointSize = uSpacing * uDpr * (.72 + light * 1.) * (1. + e * 1.6 + push * .35);
  }`;
const FRAGMENT = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .32, r) * vAlpha;
    if (a < .01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }`;

export function createParticles({ figure, img, section, onState, scatter = [.04, .82] }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'stage-particles';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.particles = '';
  canvas.dataset.src = img.getAttribute('src');
  img.after(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const uniforms = {
    uSize: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uScatter: { value: 0 }, uIntro: { value: .55 },
    uDpr: { value: 1 }, uSpacing: { value: 3 }, uPointer: { value: new THREE.Vector2(-9999, -9999) }, uPointerOn: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  let points = null, frame = 0, visible = true, disposed = false, built = false, count = 0;
  let width = 0, height = 0, introStart = 0, pointerTarget = 0, lastTime = performance.now();
  const pointer = new THREE.Vector2(-9999, -9999);
  const source = new Image();
  source.decoding = 'async';
  source.src = img.currentSrc || img.src;

  function sample() {
    const rect = figure.getBoundingClientRect();
    width = Math.round(rect.width); height = Math.round(rect.height);
    if (width < 50 || height < 50 || !source.naturalWidth) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(width, height, false);
    // About 115k points across the frame: dense enough for his face and the bass to read.
    const spacing = Math.max(2.3, Math.sqrt(width * height / 115000));
    const cols = Math.round(width / spacing), rows = Math.round(height / spacing);
    const probe = document.createElement('canvas'); probe.width = cols; probe.height = rows;
    const g = probe.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    // Mirror object-fit: cover with the img's own object-position.
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const scale = Math.max(width / source.naturalWidth, height / source.naturalHeight);
    const dw = source.naturalWidth * scale, dh = source.naturalHeight * scale;
    const k = cols / width;
    g.drawImage(source, (width - dw) * (isNaN(px) ? .5 : px) * k, (height - dh) * (isNaN(py) ? .5 : py) * k, dw * k, dh * k);
    const data = g.getImageData(0, 0, cols, rows).data;
    const pos = [], tint = [], seed = [];
    let random = 1234567;
    const rand = () => (random = (random * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const r = data[i] / 255, gg = data[i + 1] / 255, b = data[i + 2] / 255;
      const light = .299 * r + .587 * gg + .114 * b;
      const jx = rand(), jy = rand(), s1 = rand(), s2 = rand(), s3 = rand(), s4 = rand();
      // Near-black pixels are the stage; leave them as darkness instead of drawing dots.
      if (light < .045) continue;
      pos.push((x + .5 + (jx - .5) * .5) * spacing, (y + .5 + (jy - .5) * .5) * spacing, 0);
      // A touch of lift so small dots keep the photo's brightness.
      const lift = 1.22;
      tint.push(Math.min(1, r * lift), Math.min(1, gg * lift), Math.min(1, b * lift));
      seed.push(s1, s2, s3, s4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3));
    geometry.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 4));
    if (points) { points.geometry.dispose(); scene.remove(points); }
    points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    count = pos.length / 3;
    uniforms.uSize.value.set(width, height);
    uniforms.uDpr.value = dpr;
    uniforms.uSpacing.value = spacing;
    return true;
  }
  function scatterFromScroll() {
    const span = Math.max(1, section.offsetHeight - innerHeight * .4);
    const t = (scrollY - section.offsetTop) / span;
    return Math.max(0, Math.min(1, (t - scatter[0]) / scatter[1]));
  }
  function render(now) {
    frame = 0;
    if (disposed || !points) return;
    const dt = Math.min(.05, (now - lastTime) / 1000); lastTime = now;
    uniforms.uTime.value += dt;
    const intro = Math.min(1, (now - introStart) / 1600);
    uniforms.uIntro.value = .55 * (1 - intro) ** 3;
    uniforms.uScatter.value += (scatterFromScroll() - uniforms.uScatter.value) * Math.min(1, dt * 7);
    // The photo's own dark ground thins out as its points leave, opening onto the stage behind.
    figure.style.setProperty('--ground', Math.max(0, 1 - uniforms.uScatter.value * 1.6).toFixed(3));
    uniforms.uPointerOn.value += (pointerTarget - uniforms.uPointerOn.value) * Math.min(1, dt * 5);
    uniforms.uPointer.value.lerp(pointer, Math.min(1, dt * 12));
    renderer.render(scene, camera);
    if (visible && !document.hidden) frame = requestAnimationFrame(render);
  }
  function start() { if (!frame && !disposed && built) { lastTime = performance.now(); frame = requestAnimationFrame(render); } }
  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height && event.pointerType !== 'touch';
    pointerTarget = inside ? 1 : 0;
    if (inside) {
      pointer.set(x, y);
      if (uniforms.uPointer.value.x < -1000) uniforms.uPointer.value.set(x, y);
    }
  }
  function onLeave() { pointerTarget = 0; }
  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const rect = figure.getBoundingClientRect();
      if (Math.round(rect.width) !== width || Math.round(rect.height) !== height) { sample(); start(); }
    }, 180);
  }
  const watcher = new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting);
    if (visible) start();
  });
  function visibility() { if (!document.hidden) start(); }
  addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', visibility);

  const ready = (source.decode ? source.decode() : new Promise((res, rej) => { source.onload = res; source.onerror = rej; }))
    .then(() => {
      if (disposed) return false;
      if (!sample()) throw new Error('Opening photo could not be sampled');
      built = true;
      introStart = performance.now();
      renderer.render(scene, camera);
      figure.classList.add('is-particles');
      watcher.observe(section);
      start();
      onState?.({ live: true, count, src: canvas.dataset.src });
      return true;
    });

  function dispose() {
    disposed = true; cancelAnimationFrame(frame); watcher.disconnect();
    removeEventListener('pointermove', onPointer); document.removeEventListener('pointerleave', onLeave);
    removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', visibility);
    figure.classList.remove('is-particles'); figure.style.removeProperty('--ground');
    points?.geometry.dispose(); material.dispose(); renderer.dispose();
    renderer.forceContextLoss?.();
    canvas.remove();
    onState?.({ live: false, count: 0, src: canvas.dataset.src });
  }
  return { ready, dispose };
}
