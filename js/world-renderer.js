import * as THREE from '../assets/vendor/three.module.min.js';

/* Only the doorway light lives in this canvas. The supplied photographs and movies remain the
   environments; no procedural rooms replace them. The opening's particle field has its own canvas. */
export function createWorld(canvas, context, last = 10) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: innerWidth >= 700 });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 90);
  const anchors = Array.from({ length: last + 1 }, (_, i) => new THREE.Vector3(Math.sin(i * .8) * .35, .2, -i * 24));
  const path = new THREE.CatmullRomCurve3(anchors, false, 'catmullrom', .2);
  world.add(new THREE.HemisphereLight(0xffead4, 0x302035, 3));
  const key = new THREE.PointLight(0xffbb82, 120, 30);
  const fill = new THREE.PointLight(0x929eff, 80, 28);
  world.add(key, fill);
  // One key-light colour per scene: loader, stage, agents, wall, academic, pipeline, songsheet, vfx, claudex, album, contact.
  const palettes = [0xffb570,0xffb570,0xb3caff,0xffcf8e,0xb3f2cc,0xb5d2ff,0xffc0d9,
    0xd9b7ff,0xa8e8ed,0xffbd98,0xb9c7d6];
  const portals = [];
  function cuboid(parent, width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  }
  // A doorway at each boundary gives the continuous camera move a physical edge.
  for (let i = 1; i < last; i++) {
    const gate = new THREE.Group(); gate.position.z = -i * 24 - 19;
    const material = new THREE.MeshBasicMaterial({ color: palettes[i + 1] ?? 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    cuboid(gate, .045, 14, .16, -10, 0, 0, material);
    cuboid(gate, .045, 14, .16, 10, 0, 0, material);
    cuboid(gate, 20, .045, .16, 0, 7, 0, material);
    gate.userData.material = material; gate.userData.index = i;
    world.add(gate); portals.push(gate);
  }

  let target = 1, current = 1, frame = 0, width = 0, height = 0, disposed = false;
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
    const value = THREE.MathUtils.clamp(current, 0, last);
    const index = Math.floor(value), fraction = value - index;
    const travel = Math.min(last, index + THREE.MathUtils.smoothstep(fraction, .6, 1));
    path.getPoint(travel / last, camera.position);
    camera.lookAt(camera.position.x * .2, .1, camera.position.z - 16);
    key.position.set(camera.position.x + 5, 6, camera.position.z - 7);
    fill.position.set(-3, 1, camera.position.z - 9);
    key.color.set(palettes[index] ?? 0xffffff);
    portals.forEach(gate => {
      const distance = value - gate.userData.index;
      // The doorway only shows while the camera passes through it, never over a composed room.
      gate.visible = innerWidth >= 900 && distance > .74 && distance < 1.02;
      gate.userData.material.opacity = gate.visible ? Math.sin((distance - .74) / .28 * Math.PI) * .16 : 0;
    });
    renderer.render(world, camera);
    if (current !== target) frame = requestAnimationFrame(render);
  }
  function draw(value) {
    target = value;
    if (!frame && !disposed) frame = requestAnimationFrame(render);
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
  return { draw, dispose };
}
