import * as THREE from '../assets/vendor/three.module.min.js';

// One scene, one camera and one scroll path. No timers, downloaded models, or video textures.
export function createWorld(canvas, context, images) {
  const phone = innerWidth <= 760;
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: !phone, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const world = new THREE.Scene();
  const colors = ['#10130f','#172211','#e5e4d8','#171910','#381a0b','#073b31','#122e40','#b91f13'].map(c => new THREE.Color(c));
  world.background = colors[0].clone();
  world.fog = new THREE.Fog(colors[0], 22, 64);
  world.add(new THREE.HemisphereLight(0xf1f3dd, 0x192016, 1.6));
  const camera = new THREE.PerspectiveCamera(phone ? 64 : 55, innerWidth / innerHeight, .12, 90);
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.7,.6,14), new THREE.Vector3(0,1,-16),
    new THREE.Vector3(1.5,1.4,-46), new THREE.Vector3(.8,1.2,-76),
    new THREE.Vector3(0,1,-106), new THREE.Vector3(-1,1,-136),
    new THREE.Vector3(.5,2,-166), new THREE.Vector3(0,1,-196)
  ], false, 'catmullrom', .25);
  const groups = [], galleryScreens = [], flyingScreens = [], textures = new Map();
  const color = new THREE.Color();
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  let width = 0, height = 0;
  const black = new THREE.MeshStandardMaterial({ color: 0x11160d, roughness: .75, metalness: .35 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x62704b, roughness: .45, metalness: .65 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xdadcc9, roughness: .7 });
  const seed = i => { const value = Math.sin(i * 127.1 + 12.7) * 43758.5453; return value - Math.floor(value); };
  function texture(url) {
    if (textures.has(url)) return textures.get(url);
    const image = images.get(url);
    if (!image) return null;
    const map = new THREE.Texture(image); map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    map.needsUpdate = true; textures.set(url, map); return map;
  }
  function group(index) {
    const g = new THREE.Group(); g.position.z = -30 * index;
    world.add(g); groups.push(g); return g;
  }
  function box(g, x,y,z, w,h,d, material = black) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); g.add(mesh); return mesh;
  }
  function glow(hex) { return new THREE.MeshBasicMaterial({ color:hex, toneMapped:false }); }
  function light(g, hex, x=5,y=9,z=8, intensity=550) {
    const lamp = new THREE.SpotLight(hex, intensity, 60, Math.PI / 3, .7, 1.4);
    lamp.position.set(x,y,z); lamp.target.position.set(0,-2,-8);
    g.add(lamp, lamp.target);
  }
  function floor(g, hex, size=34) {
    const material = new THREE.MeshStandardMaterial({ color:hex, roughness:.6, metalness:.3 });
    box(g,0,-5.2,-1,size,.18,32,material);
    const grid = new THREE.GridHelper(size, size, 0x67734d, 0x313c27);
    grid.position.set(0,-5.08,-1); g.add(grid);
  }
  function curvedGeometry(w,h,curve=.04) {
    const geo = new THREE.PlaneGeometry(w,h,phone ? 12 : 30,6);
    const pos = geo.attributes.position;
    for(let i=0;i<pos.count;i++) pos.setZ(i, -(pos.getX(i) ** 2) * curve);
    pos.needsUpdate = true; geo.computeVertexNormals(); return geo;
  }
  function screen(g, url, x,y,z,w,h,ry=0,rz=0,slug=null,curve=.04) {
    const frame = new THREE.Group(); frame.position.set(x,y,z); frame.rotation.set(0,ry,rz); g.add(frame);
    const back = new THREE.Mesh(curvedGeometry(w+.16,h+.16,curve), black); back.position.z=-.04; frame.add(back);
    const map = url ? texture(url) : null;
    const material = new THREE.MeshBasicMaterial({ map, color:map ? 0xffffff : 0x20291b, side:THREE.DoubleSide, toneMapped:false });
    const mesh = new THREE.Mesh(curvedGeometry(w,h,curve),material); frame.add(mesh);
    mesh.userData.slug = slug;
    // The two projects with no screenshots keep abstract diagrams, as on the original page.
    if (!map) {
      const count = slug === 'horvitz-pipeline' ? 10 : 5;
      for(let i=0;i<count;i++) {
        const xx = -w*.42 + i / Math.max(1,count-1) * w*.84;
        box(frame,xx,0,.08,.04,h*.5,.025,glow(i%3 ? 0x87986c : 0xe5ba61));
        box(frame,xx,h*.25,.08,w/count*.65,.04,.025,glow(0xc8d59c));
      }
    }
    return { frame, mesh };
  }
  const projectData = [...document.querySelectorAll('[data-project]')].map(control => ({
    slug:control.dataset.project, url:control.querySelector(':scope > img')?.getAttribute('src') ?? null
  }));

  // 00 — the actual campaign portrait, sampled as an open field of pixels.
  const hero = group(0); floor(hero,0x151a10,60);
  const heroGrid = new THREE.GridHelper(46,70,0x63704c,0x29301e);
  heroGrid.rotation.x=Math.PI/2; heroGrid.position.set(3,0,-3); hero.add(heroGrid);
  const portrait = texture('assets/img/campaign/headshot.jpg');
  const columns = phone ? 100 : 190, rows = phone ? 66 : 126;
  const positions = [], uvs = [], seeds = [];
  for(let j=0;j<rows;j++) for(let i=0;i<columns;i++) {
    positions.push((i/(columns-1)-.5)*12,(j/(rows-1)-.5)*8,0);
    uvs.push(i/(columns-1),j/(rows-1)); seeds.push(seed(i+j*columns));
  }
  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  pointsGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  pointsGeometry.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,1));
  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms:{uPortrait:{value:portrait},uTravel:{value:0},uDpr:{value:renderer.getPixelRatio()}},
    vertexShader:`attribute float seed; uniform float uTravel; uniform float uDpr; varying vec2 vUv; varying float vAlpha;
      void main(){vUv=uv; vec3 p=position; float edge=smoothstep(.25,.95,uv.x); float travel=uTravel*edge;
      p.x+=travel*(2.0+seed*9.0); p.y+=sin(seed*30.0)*travel*3.0; p.z+=travel*seed*7.0;
      vec4 mv=modelViewMatrix*vec4(p,1.0); gl_PointSize=clamp(62.0/-mv.z,1.0,8.0)*uDpr;
      vAlpha=1.0-travel*.65; gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uPortrait; varying vec2 vUv; varying float vAlpha;
      void main(){vec4 pixel=texture2D(uPortrait,vUv); float grey=dot(pixel.rgb,vec3(.299,.587,.114));
      vec3 ink=mix(vec3(grey*.8),pixel.rgb,.58); float edge=smoothstep(0.0,.1,vUv.x)*smoothstep(1.0,.85,vUv.x);
      float square=1.0-smoothstep(.4,.5,max(abs(gl_PointCoord.x-.5),abs(gl_PointCoord.y-.5)));
      gl_FragColor=vec4(ink*1.3,edge*square*vAlpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`, transparent:true, depthWrite:false
  });
  const portraitPoints = new THREE.Points(pointsGeometry,portraitMaterial);
  portraitPoints.position.set(phone ? .7 : 4.3,phone ? 3.2 : 1,0); hero.add(portraitPoints);
  light(hero,0xd7e5ab);
  for(let i=0;i<6;i++) box(hero,9+i*.7,-1,-2-i*1.4,.025,12,.025,glow(0x64714e));

  // 01 — a stage for the three portrait screens in the DOM.
  const agents = group(1); floor(agents,0x182110);
  light(agents,0xcde9a1,7,9,6,800);
  for(let i=0;i<9;i++) {
    box(agents,(i-4)*2.7,-.2,-9,.18,12,.4,steel);
    box(agents,(i-4)*2.7,5,-8.7,.035,1.8,.05,glow(0xd8ed92));
  }
  for(let i=0;i<3;i++) box(agents,(i-1)*6,-4.2,-3,4.9,1.6,4,black);

  // 02 — bowed, tilted screens arranged along the camera's actual route.
  const selected = group(2);
  light(selected,0xffffff,3,12,6,600);
  projectData.forEach(({url,slug},i) => {
    const x = i%2 ? 6.3 : 1.2;
    const y = i%2 ? -1.4 : 2.5;
    const z = 8-i*2.6;
    const item = screen(selected,url,x,y,z,7.1,4.3,i%2 ? -.18 : .2,(i%3-1)*.065,slug,.055);
    item.frame.userData.rotation = item.frame.rotation.clone();
    flyingScreens.push(item.frame);
  });
  const selectedGrid = new THREE.GridHelper(55,40,0xb1b5a0,0xd0d2c2);
  selectedGrid.position.y=-6; selected.add(selectedGrid);

  // 03 — a traversable gallery with a central doorway and lit wall-mounted work.
  const gallery = group(3); floor(gallery,0x24261b,32);
  light(gallery,0xf1e6aa,8,8,9,1100);
  box(gallery,-16,1,-1,.3,13,32,black); box(gallery,16,1,-1,.3,13,32,black);
  box(gallery,0,7,-1,32,.25,32,black);
  box(gallery,-9,1,-14,14,13,.35,black); box(gallery,9,1,-14,14,13,.35,black);
  box(gallery,0,6,-14,4,3,.35,black);
  [-14,14].forEach(x=>box(gallery,x,6,-1,.06,.06,30,glow(0xd1d9a1)));
  for(let i=0;i<12;i++) box(gallery,(i-5.5)*2.4,-5,-1,.025,.02,32,glow(0x555e3d));
  const mountPositions = [
    [-10,3,-13,0],[-4.8,3,-13,0],[4.8,3,-13,0],[10,3,-13,0],
    [-10,-1,-13,0],[-4.8,-1,-13,0],[4.8,-1,-13,0],[10,-1,-13,0],
    [-15.7,1,-5,Math.PI/2],[15.7,2,-5,-Math.PI/2],[15.7,-2,2,-Math.PI/2]
  ];
  projectData.forEach(({url,slug},i)=>{
    const [x,y,z,ry]=mountPositions[i];
    const {mesh}=screen(gallery,url,x,y,z,4.5,2.8,ry,0,slug,.005);
    galleryScreens.push(mesh);
  });
  // Light frame at the opening gives the continuous move into the next world a destination.
  [-2.1,2.1].forEach(x=>box(gallery,x,0,-13.7,.08,10,.08,glow(0xefbb68)));
  box(gallery,0,5,-13.7,4.3,.08,.08,glow(0xefbb68));

  // 04 — the Sunset Strip, stage rails and the real album cover.
  const music = group(4); floor(music,0x332012,44);
  light(music,0xffb253,-6,10,4,1300);
  screen(music,'assets/img/strip/strip-west.jpg',-8,1,-7,13,5.5,.45,0,null,.005);
  screen(music,'assets/img/strip/strip-east.jpg',8,1,-10,13,5.5,-.45,0,null,.005);
  screen(music,'assets/img/album/cover.jpg',5,1,0,5,5,-.2,-.08,null,.01);
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(3,3,.09,64),new THREE.MeshStandardMaterial({color:0x11110e,metalness:.65,roughness:.35}));
  vinyl.rotation.x=Math.PI/2; vinyl.position.set(6.7,1,-.2); music.add(vinyl);
  for(let i=0;i<8;i++) {
    const z=8-i*4;
    box(music,-11,1,z,.22,12,.22,steel); box(music,11,1,z,.22,12,.22,steel);
    box(music,0,7,z,22,.22,.22,steel);
    box(music,10.8,5,z,.08,2,.08,glow(0xffbe6b));
  }

  // 05 — four physical gates, like the ledger behind the process.
  const how = group(5); floor(how,0x103d31,42);
  light(how,0x9af6d2,8,9,7,1200);
  for(let i=0;i<4;i++) {
    const x=-6+i*4, z=-i*4;
    box(how,x-2.4,0,z,.25,11,.5,steel); box(how,x+2.4,0,z,.25,11,.5,steel);
    box(how,x,5.5,z,5,.25,.5,steel);
    box(how,x-2.25,0,z+.3,.04,10,.04,glow(0xa9efda));
    box(how,x+2.25,0,z+.3,.04,10,.04,glow(0xa9efda));
    box(how,x,5.35,z+.3,4.5,.04,.04,glow(0xa9efda));
  }
  for(let i=0;i<22;i++) box(how,8,-4+i*.42,-12,4,.035,.04,glow(i%4 ? 0x2c7b63 : 0xb4efd4));

  // 06 — a blue-lit structure, with a clear mono text block beside it.
  const now = group(6); floor(now,0x163443,44);
  light(now,0xa5e8ff,5,10,5,1500);
  const towerGeometry = new THREE.BoxGeometry(1,1,1);
  const towers = new THREE.InstancedMesh(towerGeometry,steel,60);
  const transform = new THREE.Object3D();
  for(let i=0;i<60;i++) {
    const side = i%2 ? 1 : -1;
    transform.position.set(side*(6+seed(i)*10),-1.5,-18+seed(i+4)*28);
    transform.scale.set(.4+seed(i+9)*1.2,3+seed(i+12)*18,.8+seed(i+15)*1.5);
    transform.updateMatrix(); towers.setMatrixAt(i,transform.matrix);
  }
  now.add(towers);
  for(let i=0;i<9;i++) box(now,5,0,-i*2.5,.08,13,.08,glow(0xb7e4ef));

  // 07 — a saturated red stage. Repeated ribs reveal the final depth of the journey.
  const contact = group(7);
  const redSteel = new THREE.MeshStandardMaterial({color:0x9e210e,metalness:.5,roughness:.4});
  const redLight = glow(0xff6e32);
  floor(contact,0x7d170d,48);
  light(contact,0xffb184,8,12,9,1700);
  for(let i=0;i<16;i++) {
    const z=8-i*3.5, spread=10+i*.15;
    box(contact,-spread,0,z,.4,18,.45,redSteel); box(contact,spread,0,z,.4,18,.45,redSteel);
    box(contact,0,9,z,spread*2,.4,.45,redSteel);
    box(contact,-spread+.25,0,z+.3,.045,17,.045,redLight);
    box(contact,spread-.25,0,z+.3,.045,17,.045,redLight);
    box(contact,0,8.75,z+.3,spread*2,.045,.045,redLight);
  }

  function draw(value) {
    const nextWidth=canvas.clientWidth || innerWidth, nextHeight=canvas.clientHeight || innerHeight;
    if(width!==nextWidth || height!==nextHeight) {
      width=nextWidth; height=nextHeight;
      renderer.setSize(width,height,false); camera.aspect=width/height; camera.updateProjectionMatrix();
    }
    const progress = THREE.MathUtils.clamp(value,0,7);
    path.getPoint(progress/7,camera.position);
    camera.lookAt(camera.position.x*.35,camera.position.y*.2,camera.position.z-16);
    const i=Math.floor(progress), t=THREE.MathUtils.smoothstep(progress-i,0,1);
    color.copy(colors[i]).lerp(colors[Math.min(i+1,7)],t);
    world.background.copy(color); world.fog.color.copy(color);
    groups.forEach(g=>{
      const depth=camera.position.z-g.position.z;
      // Cull only beyond the fog, so approaching worlds never appear with a hard pop.
      g.visible=depth > -36 && depth < 86;
    });
    portraitMaterial.uniforms.uTravel.value=Math.min(1,progress);
    flyingScreens.forEach((frame,index)=>{
      const base=frame.userData.rotation;
      frame.rotation.y=base.y+Math.sin((progress-2)*1.4+index*.3)*.1;
      frame.rotation.z=base.z+Math.sin((progress-2)*.8+index*.4)*.025;
    });
    renderer.render(world,camera);
  }
  function pick(x,y) {
    if(innerWidth <= 760 || !gallery.visible) return null;
    const rect=canvas.getBoundingClientRect();
    pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
    ray.setFromCamera(pointer,camera);
    return ray.intersectObjects(galleryScreens,false)[0]?.object.userData.slug ?? null;
  }
  function dispose() {
    const geometries=new Set(), materials=new Set();
    world.traverse(obj=>{
      if(obj.geometry) geometries.add(obj.geometry);
      if(obj.material) (Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));
    });
    geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
    textures.forEach(t=>t.dispose()); renderer.dispose();
  }
  draw(0);
  return {draw,pick,dispose};
}
