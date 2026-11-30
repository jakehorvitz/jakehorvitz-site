import * as THREE from '../assets/vendor/three.module.min.js';

/* Only the instrument and doorway light live in WebGL. The supplied photographs
   and movies remain the environments; no procedural rooms replace them. */
export function createWorld(canvas, context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: innerWidth >= 700 });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 90);
  const anchors = Array.from({ length: 14 }, (_, i) => new THREE.Vector3(Math.sin(i * .8) * .35, .2, -i * 24));
  const path = new THREE.CatmullRomCurve3(anchors, false, 'catmullrom', .2);
  world.add(new THREE.HemisphereLight(0xffead4, 0x302035, 3));
  const key = new THREE.PointLight(0xffbb82, 120, 30);
  const fill = new THREE.PointLight(0x929eff, 80, 28);
  world.add(key, fill);
  const palettes = [0xffb570,0xffb570,0xb3caff,0xffcf8e,0xb3f2cc,0xffba8e,0xd9b7ff,
    0xa8e8ed,0xffc0d9,0xb5d2ff,0xffbd98,0xe5e1d8,0xc7efad,0xffb391];
  const portals = [];
  function cuboid(parent, width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  }
  // A doorway at each boundary gives the continuous camera move a physical edge.
  for (let i = 1; i < 13; i++) {
    const gate = new THREE.Group(); gate.position.z = -i * 24 - 19;
    const material = new THREE.MeshBasicMaterial({ color: palettes[i + 1], transparent: true, opacity: 0, depthWrite: false });
    cuboid(gate, .045, 14, .16, -10, 0, 0, material);
    cuboid(gate, .045, 14, .16, 10, 0, 0, material);
    cuboid(gate, 20, .045, .16, 0, 7, 0, material);
    gate.userData.material = material; gate.userData.index = i;
    world.add(gate); portals.push(gate);
  }

  // A red, four-string bass. Its notes come from the existing local Web Audio
  // instrument in worlds.js; fretting and strumming animate these same strings.
  const bass = new THREE.Group(); bass.position.set(8.6, 0.3, -39);
  bass.rotation.set(-.08, -.2, -.2); world.add(bass);
  const lacquer = new THREE.MeshStandardMaterial({ color: 0xb90820, metalness: .42, roughness: .23 });
  const wood = new THREE.MeshStandardMaterial({ color: 0xc8a36c, roughness: .6 });
  const rosewood = new THREE.MeshStandardMaterial({ color: 0x24130f, roughness: .65 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd4d0c6, metalness: .9, roughness: .23 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xffebbd, roughness: .45 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141115, roughness: .45 });
  const outline = new THREE.Shape();
  outline.moveTo(0, -2.5);
  outline.bezierCurveTo(-1.5, -2.5, -1.6, -1.1, -.8, -.5);
  outline.bezierCurveTo(-.45, -.1, -.95, .45, -.65, 1.15);
  outline.bezierCurveTo(-.45, 1.7, -.3, 1.6, -.25, .4);
  outline.lineTo(.25, .4);
  outline.bezierCurveTo(.35, 1.25, .5, 1.4, .7, .9);
  outline.bezierCurveTo(.95, .3, .6, -.1, .9, -.5);
  outline.bezierCurveTo(1.7, -1.1, 1.5, -2.5, 0, -2.5);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: .22, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .09, bevelThickness: .07 }), lacquer);
  bass.add(body);
  cuboid(bass, .38, 4.25, .14, 0, 1.7, .16, wood);
  cuboid(bass, .32, 4.05, .045, 0, 1.62, .26, rosewood);
  const headstock = cuboid(bass, .56, 1.05, .16, .06, 4.25, .17, wood);
  headstock.rotation.z = -.12;
  cuboid(bass, .6, .16, .1, -.05, -1.75, .36, chrome);
  cuboid(bass, .74, .17, .1, -.04, -.7, .36, cream);
  cuboid(bass, .67, .17, .1, .04, -.25, .36, black);
  const fretPositions = [];
  for (let i = 0; i <= 12; i++) {
    const y = 3.62 - (1 - 2 ** (-i / 12)) * 6.8;
    fretPositions.push(y);
    cuboid(bass, .33, .016, .02, 0, y, .3, chrome);
  }
  for (let i = 0; i < 4; i++) {
    const tuner = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), chrome);
    tuner.scale.set(1.6, 1, .65); tuner.position.set(-.34, 3.95 + i * .19, .22); bass.add(tuner);
  }
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .1, 16), chrome);
    knob.rotation.x = Math.PI / 2; knob.position.set(.54 + i * .1, -1.05 - i * .29, .37); bass.add(knob);
  }
  const strings = [], strikes = [0,0,0,0];
  const stringMaterial = new THREE.MeshStandardMaterial({ color: 0xffe6bd, metalness: .8, roughness: .25 });
  for (let i = 0; i < 4; i++) {
    const string = new THREE.Mesh(new THREE.CylinderGeometry(.009 - i * .0012, .009 - i * .0012, 5.55, 6), stringMaterial);
    string.position.set(-.115 + i * .077, .98, .4); string.userData.string = i;
    bass.add(string); strings.push(string);
  }
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  let target = 1, current = 1, frame = 0, width = 0, height = 0, disposed = false;
  let ringUntil = 0;
  function render(stamp) {
    frame = 0;
    if (disposed) return;
    current += (target - current) * .12;
    if (Math.abs(target - current) < .0004) current = target;
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w !== width || h !== height) {
      width = w; height = h; renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const value = THREE.MathUtils.clamp(current, 0, 13);
    const index = Math.floor(value), fraction = value - index;
    const travel = Math.min(13, index + THREE.MathUtils.smoothstep(fraction, .6, 1));
    path.getPoint(travel / 13, camera.position);
    camera.lookAt(camera.position.x * .2, .1, camera.position.z - 16);
    key.position.set(camera.position.x + 5, 6, camera.position.z - 7);
    fill.position.set(-3, 1, camera.position.z - 9);
    key.color.set(palettes[index]);
    bass.visible = innerWidth >= 900 && value >= .7 && value < 1.73;
    bass.scale.setScalar(.78 * (1 - THREE.MathUtils.smoothstep(fraction, .55, .73) * .9));
    strings.forEach((string, i) => {
      const elapsed = Math.max(0, (stamp - strikes[i]) / 1000);
      string.position.x = -.115 + i * .077 + Math.sin(elapsed * 85) * .035 * Math.exp(-elapsed * 5);
    });
    portals.forEach(gate => {
      const distance = value - gate.userData.index;
      // The doorway only shows while the camera passes through it, never over a composed room.
      gate.visible = innerWidth >= 900 && distance > .74 && distance < 1.02;
      gate.userData.material.opacity = gate.visible ? Math.sin((distance - .74) / .28 * Math.PI) * .16 : 0;
    });
    renderer.render(world, camera);
    if (current !== target || stamp < ringUntil) frame = requestAnimationFrame(render);
  }
  function draw(value) {
    target = value;
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }
  function pluck(string, fret) {
    strikes[string] = performance.now(); ringUntil = strikes[string] + 1400;
    const f = THREE.MathUtils.clamp(fret, 0, 12);
    strings[string].material = stringMaterial;
    strings[string].userData.fret = fretPositions[f];
    draw(target);
  }
  function pickBass(x, y) {
    if (!bass.visible) return null;
    const rect = canvas.getBoundingClientRect();
    pointer.set((x - rect.left) / rect.width * 2 - 1, -(y - rect.top) / rect.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(strings, false)[0];
    return hit ? hit.object.userData.string : null;
  }
  function dispose() {
    disposed = true; cancelAnimationFrame(frame);
    const geometries = new Set(), materials = new Set();
    world.traverse(obj => {
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) materials.add(obj.material);
    });
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); renderer.dispose();
  }
  return { draw, pluck, pickBass, dispose };
}
