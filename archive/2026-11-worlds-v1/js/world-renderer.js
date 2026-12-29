import * as THREE from '../../../assets/vendor/three.module.min.js';

// One scene, one camera and one scroll path. The camera eases toward the scroll position each frame.
// No downloaded models or video textures.
export function createWorld(canvas, context, images) {
  const phone = innerWidth <= 760;
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: !phone, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const world = new THREE.Scene();
  const colors = ['#0b0d0a','#141d0f','#e5e4d8','#14160e','#2c1408','#052b24','#0b1f30','#a3180e'].map(c => new THREE.Color(c));
  world.background = colors[0].clone();
  world.fog = new THREE.Fog(colors[0], 20, 70);
  world.add(new THREE.HemisphereLight(0xf1f3dd, 0x192016, 1.6));
  const camera = new THREE.PerspectiveCamera(phone ? 64 : 55, innerWidth / innerHeight, .12, 90);
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.7,.6,14), new THREE.Vector3(0,1,-16),
    new THREE.Vector3(1.5,1.4,-46), new THREE.Vector3(.8,1.2,-76),
    new THREE.Vector3(0,1,-106), new THREE.Vector3(-1,1,-136),
    new THREE.Vector3(.5,2,-166), new THREE.Vector3(0,1,-196)
  ], false, 'catmullrom', .25);
  const groups = [], galleryScreens = [], flyingScreens = [], flyingMeshes = [], textures = new Map();
  const color = new THREE.Color(), white = new THREE.Color(0xffffff);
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

  // 00 — the campaign portrait, cut from its backdrop and drawn as a halftone field of pixels.
  const hero = group(0); floor(hero,0x0d100b,70);
  const heroGrid = new THREE.GridHelper(80,64,0x8d9477,0x3a4230);
  heroGrid.rotation.x=Math.PI/2; heroGrid.position.set(0,2,-5); hero.add(heroGrid);
  const portrait = texture('../../assets/img/campaign/headshot-cut.webp');
  const portraitAspect = portrait ? portrait.image.width / portrait.image.height : 1;
  const rows = phone ? 92 : 150, columns = Math.round(rows * portraitAspect);
  const portraitHeight = phone ? 7.4 : 10.6, cell = portraitHeight / rows;
  const positions = [], uvs = [], seeds = [];
  for(let j=0;j<rows;j++) for(let i=0;i<columns;i++) {
    positions.push((i-(columns-1)/2)*cell,(j-(rows-1)/2)*cell,0);
    uvs.push((i+.5)/columns,(j+.5)/rows); seeds.push(seed(i+j*columns));
  }
  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  pointsGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  pointsGeometry.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,1));
  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms:{uPortrait:{value:portrait},uTravel:{value:0},uTime:{value:0},uCell:{value:cell},uScale:{value:1}},
    vertexShader:`attribute float seed; uniform sampler2D uPortrait; uniform float uTravel,uTime,uCell,uScale;
      varying float vLight; varying float vAlpha;
      void main(){
        vec4 pixel=texture2D(uPortrait,uv);
        float light=dot(pixel.rgb,vec3(.299,.587,.114));
        light=smoothstep(.02,.8,light); light=pow(light,.7);
        // The shoulders break into loose pixels before they reach the floor.
        float loose=smoothstep(.34,.0,uv.y)*smoothstep(.25,.9,seed);
        float away=clamp(uTravel*1.6-seed*.45,0.0,1.0);
        vec3 p=position;
        p.x+=loose*(seed-.5)*3.2+away*(seed-.3)*16.0;
        p.y+=loose*sin(seed*40.0+uTime*.6)*.5-loose*1.1+away*sin(seed*31.0)*7.0;
        p.z+=loose*(seed-.5)*2.0+away*(4.0+seed*16.0);
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        float shimmer=.92+.08*sin(uTime*1.3+seed*50.0);
        float size=uCell*uScale/-mv.z*(.3+.78*light)*shimmer*(1.0-loose*.35);
        vAlpha=step(.5,pixel.a)*(1.0-away*.9)*(1.0-loose*.45);
        vLight=light;
        gl_PointSize=vAlpha>0.0?max(size,1.0):0.0;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float vLight; varying float vAlpha;
      void main(){ if(vAlpha<=0.0) discard;
        vec3 ink=mix(vec3(.38,.42,.32),vec3(1.0,.99,.93),vLight);
        gl_FragColor=vec4(ink,vAlpha);
        #include <colorspace_fragment>
      }`, transparent:true, depthWrite:false
  });
  const portraitPoints = new THREE.Points(pointsGeometry,portraitMaterial);
  portraitPoints.position.set(phone ? .9 : 5.4,phone ? 2.4 : .1,0); hero.add(portraitPoints);
  portraitPoints.frustumCulled=false;
  light(hero,0xd7e5ab);

  // 01 — a stage for the three portrait screens in the DOM.
  const agents = group(1); floor(agents,0x182110);
  light(agents,0xcde9a1,7,9,6,800);
  for(let i=0;i<9;i++) {
    box(agents,(i-4)*2.7,-.2,-9,.18,12,.4,steel);
    box(agents,(i-4)*2.7,5,-8.7,.035,1.8,.05,glow(0xd8ed92));
  }
  for(let i=0;i<3;i++) box(agents,(i-1)*6,-4.2,-3,4.9,1.6,4,black);

  // 02 — bowed, tilted screens in two lanes beside the camera's route.
  const selected = group(2);
  light(selected,0xffffff,3,12,6,600);
  projectData.forEach(({url,slug},i) => {
    const lane = i%2;
    const x = lane ? 11.5 : 7.4;
    const y = lane ? -2.4+seed(i)*1.2 : 2.5+seed(i+3)*.9;
    const z = 7-i*2.6;
    const item = screen(selected,url,x,y,z,5.4,3.35,lane ? -.75 : -.6,(seed(i+7)-.5)*.16,slug,.07);
    item.frame.userData.rotation = item.frame.rotation.clone();
    item.frame.userData.y = y;
    flyingScreens.push(item.frame); flyingMeshes.push(item.mesh);
  });
  const selectedGrid = new THREE.GridHelper(70,56,0xa9ad98,0xcfd1c1);
  selectedGrid.position.y=-6; selected.add(selectedGrid);
  for(let i=0;i<9;i++) box(selected,14,1,10-i*4,.05,16,.05,new THREE.MeshBasicMaterial({color:0xb9bca8}));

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
  mountPositions.forEach(([x,y,z,ry])=>{
    if(ry===0 && y>0) box(gallery,x,y+1.75,z+.35,3.2,.05,.12,glow(0xfff1c4));
  });
  [-6.5,6.5].forEach(x=>{ box(gallery,x,-4.55,-4,4.4,.5,1.3,black); box(gallery,x,-4.9,-4,3.8,.4,.9,black); });
  for(let i=0;i<5;i++) box(gallery,0,6.8,10-i*5.5,9,.05,.25,glow(0xe9e3b5));
  // Light frame at the opening gives the continuous move into the next world a destination.
  [-2.1,2.1].forEach(x=>box(gallery,x,0,-13.7,.08,10,.08,glow(0xefbb68)));
  box(gallery,0,5,-13.7,4.3,.08,.08,glow(0xefbb68));

  // 04 — the Sunset Strip, stage rails and the real album cover.
  const music = group(4); floor(music,0x332012,44);
  light(music,0xffb253,-6,10,4,1300);
  screen(music,'../../assets/img/strip/strip-west.jpg',-8,1,-7,13,5.5,.45,0,null,.005);
  screen(music,'../../assets/img/strip/strip-east.jpg',8,1,-10,13,5.5,-.45,0,null,.005);
  screen(music,'../../assets/img/album/cover.jpg',5,1,0,5,5,-.2,-.08,null,.01);
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(3,3,.09,64),new THREE.MeshStandardMaterial({color:0x11110e,metalness:.65,roughness:.35}));
  vinyl.rotation.x=Math.PI/2; vinyl.position.set(6.7,1,-.2); music.add(vinyl);
  for(let i=0;i<8;i++) {
    const z=8-i*4;
    box(music,-11,1,z,.22,12,.22,steel); box(music,11,1,z,.22,12,.22,steel);
    box(music,0,7,z,22,.22,.22,steel);
    box(music,10.8,5,z,.08,2,.08,glow(0xffbe6b));
  }

  // 05 — four gates in a row, one per step, inside a hall of racks.
  const how = group(5); floor(how,0x0b332a,46);
  light(how,0x9af6d2,8,9,7,1200);
  const mint = glow(0xa9efda);
  for(let i=0;i<4;i++) {
    const z=9-i*7.5;
    box(how,-3.4,0,z,.3,11,.6,steel); box(how,3.4,0,z,.3,11,.6,steel);
    box(how,0,5.6,z,7.1,.3,.6,steel);
    box(how,-3.2,0,z+.35,.05,10.4,.05,mint); box(how,3.2,0,z+.35,.05,10.4,.05,mint);
    box(how,0,5.4,z+.35,6.4,.05,.05,mint);
  }
  const rackMaterial = new THREE.MeshStandardMaterial({color:0x0c211c,roughness:.5,metalness:.7});
  const rackCount = 4*14, racks = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9,8.6,2.2),rackMaterial,rackCount);
  const ledsPerRack = phone ? 8 : 18;
  const leds = new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.07,.16),glow(0xffffff),rackCount*ledsPerRack);
  const marker = new THREE.Object3D(), ledColor = new THREE.Color();
  let ledIndex = 0;
  for(let r=0;r<rackCount;r++) {
    const row = r%4, slot = Math.floor(r/4);
    const side = row<2 ? -1 : 1, x = side*(row%2 ? 11.2 : 7), z = 14-slot*2.55;
    marker.position.set(x,-.9,z); marker.scale.set(1,1,1); marker.rotation.set(0,0,0); marker.updateMatrix();
    racks.setMatrixAt(r,marker.matrix);
    for(let k=0;k<ledsPerRack;k++) {
      const n = r*31+k;
      marker.position.set(x-side*.97,-4.6+seed(n)*7.4,z-.85+Math.floor(seed(n+5)*6)*.34); marker.updateMatrix();
      leds.setMatrixAt(ledIndex,marker.matrix);
      const pick = seed(n+11);
      leds.setColorAt(ledIndex++,ledColor.set(pick>.9 ? 0xffc46b : pick>.45 ? 0x7dffc9 : 0x2f9f7c));
    }
  }
  how.add(racks,leds);
  [-9.1,9.1].forEach(x=>{ box(how,x,5.2,-1,3.4,.18,32,rackMaterial); box(how,x,5.05,-1,.06,.05,32,mint); });
  for(let i=0;i<10;i++) box(how,0,6.6,13-i*3.2,22,.12,.12,rackMaterial);

  // 06 — a night skyline with lit windows, opening onto a shaft of light.
  const now = group(6); floor(now,0x0d2233,50);
  light(now,0xa5e8ff,5,10,5,1500);
  const windowCanvas = document.createElement('canvas'); windowCanvas.width=64; windowCanvas.height=256;
  const paint = windowCanvas.getContext('2d');
  paint.fillStyle='#000'; paint.fillRect(0,0,64,256);
  for(let r=0;r<32;r++) for(let c=0;c<6;c++) {
    const lit = seed(r*6+c+90);
    if(lit<.55) continue;
    paint.fillStyle = lit>.95 ? '#ffd9a0' : lit>.8 ? '#a9d4ea' : '#1f4258';
    paint.fillRect(5+c*10,3+r*8,6,4);
  }
  const windows = new THREE.CanvasTexture(windowCanvas); windows.colorSpace = THREE.SRGBColorSpace;
  windows.magFilter = THREE.NearestFilter; windows.wrapS = windows.wrapT = THREE.RepeatWrapping; windows.repeat.set(2,2); textures.set('windows',windows);
  const towerMaterial = new THREE.MeshStandardMaterial({color:0x10202c,roughness:.55,metalness:.6,emissive:0xffffff,emissiveMap:windows,emissiveIntensity:.9});
  const towerCount = phone ? 60 : 130;
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),towerMaterial,towerCount);
  const transform = new THREE.Object3D();
  for(let i=0;i<towerCount;i++) {
    const side = i%2 ? 1 : -1, far = seed(i)*seed(i+40);
    const tall = 5+seed(i+12)*22*(.35+far);
    transform.position.set(side*(9.5+far*20),-5.2+tall/2,-13+seed(i+4)*29);
    transform.scale.set(1.6+seed(i+9)*2.6,tall,1.6+seed(i+15)*2.8);
    transform.updateMatrix(); towers.setMatrixAt(i,transform.matrix);
  }
  now.add(towers);
  const shaftCanvas = document.createElement('canvas'); shaftCanvas.width=64; shaftCanvas.height=4;
  const shaftPaint = shaftCanvas.getContext('2d'), fade = shaftPaint.createLinearGradient(0,0,64,0);
  fade.addColorStop(0,'rgba(190,232,255,0)'); fade.addColorStop(.5,'rgba(226,246,255,.95)'); fade.addColorStop(1,'rgba(190,232,255,0)');
  shaftPaint.fillStyle=fade; shaftPaint.fillRect(0,0,64,4);
  const shaftMap = new THREE.CanvasTexture(shaftCanvas); textures.set('shaft',shaftMap);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(9,60),new THREE.MeshBasicMaterial({map:shaftMap,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));
  shaft.position.set(0,12,-12); shaft.material.opacity=.7; now.add(shaft);
  for(let i=0;i<8;i++) { box(now,-4.6,-5.05,12-i*4.5,.08,.05,2.6,glow(0xb7e4ef)); box(now,4.6,-5.05,12-i*4.5,.08,.05,2.6,glow(0xb7e4ef)); }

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

  const lanternMaterial = glow(0xffd08a), lanternCount = 26;
  const lanterns = new THREE.InstancedMesh(new THREE.SphereGeometry(.22,12,8),lanternMaterial,lanternCount);
  const cords = new THREE.InstancedMesh(new THREE.BoxGeometry(.02,1,.02),redSteel,lanternCount);
  for(let i=0;i<lanternCount;i++) {
    const x=(seed(i+200)-.5)*17, y=2.5+seed(i+220)*4.5, z=6-seed(i+240)*46;
    transform.position.set(x,y,z); transform.scale.set(1,1.25,1); transform.updateMatrix(); lanterns.setMatrixAt(i,transform.matrix);
    transform.position.set(x,(y+8.8)/2,z); transform.scale.set(1,8.8-y,1); transform.updateMatrix(); cords.setMatrixAt(i,transform.matrix);
  }
  contact.add(lanterns,cords);

  // Dust hangs in the air through every world; it drifts slowly with time.
  const dustCount = phone ? 500 : 1500, dustPositions = new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++) {
    dustPositions[i*3]=(seed(i+300)-.5)*32; dustPositions[i*3+1]=-5+seed(i+700)*13; dustPositions[i*3+2]=18-seed(i+1100)*236;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));
  const dustMaterial = new THREE.PointsMaterial({color:0xffffff,size:.07,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending});
  const dust = new THREE.Points(dustGeometry,dustMaterial); dust.frustumCulled=false; world.add(dust);

  let target = 0, current = 0, started = false, frame = 0, time = 0;
  let pointerX = 0, pointerY = 0, driftX = 0, driftY = 0;
  function move(event) {
    pointerX = event.clientX / innerWidth * 2 - 1; pointerY = event.clientY / innerHeight * 2 - 1;
  }
  if(!phone) addEventListener('pointermove',move,{passive:true});
  function tick(stamp) {
    time = stamp / 1000;
    current += (target-current) * .085;
    if(Math.abs(target-current) < .0004) current = target;
    driftX += (pointerX-driftX) * .05; driftY += (pointerY-driftY) * .05;
    render(current);
    frame = requestAnimationFrame(tick);
  }
  function draw(value) {
    target = value;
    if(!started) { started = true; current = value; render(current); frame = requestAnimationFrame(tick); }
  }
  function render(value) {
    const nextWidth=canvas.clientWidth || innerWidth, nextHeight=canvas.clientHeight || innerHeight;
    if(width!==nextWidth || height!==nextHeight) {
      width=nextWidth; height=nextHeight;
      renderer.setSize(width,height,false); camera.aspect=width/height; camera.updateProjectionMatrix();
    }
    const progress = THREE.MathUtils.clamp(value,0,7);
    path.getPoint(progress/7,camera.position);
    camera.position.x += driftX*.45; camera.position.y -= driftY*.3;
    camera.lookAt(camera.position.x*.35+driftX*.9,camera.position.y*.2-driftY*.5,camera.position.z-16);
    const i=Math.floor(progress), t=THREE.MathUtils.smoothstep(progress-i,0,1);
    color.copy(colors[i]).lerp(colors[Math.min(i+1,7)],t);
    world.background.copy(color); world.fog.color.copy(color);
    groups.forEach(g=>{
      const depth=camera.position.z-g.position.z;
      // Cull only beyond the fog, so approaching worlds never appear with a hard pop.
      g.visible=depth > -36 && depth < 86;
    });
    portraitMaterial.uniforms.uTravel.value=Math.min(1,progress);
    portraitMaterial.uniforms.uTime.value=time;
    portraitMaterial.uniforms.uScale.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));
    dust.position.y=Math.sin(time*.12)*.4; dust.position.x=Math.cos(time*.09)*.5;
    dustMaterial.color.copy(color).lerp(white,.6);
    flyingScreens.forEach((frame,index)=>{
      const base=frame.userData.rotation;
      frame.rotation.y=base.y+Math.sin(time*.35+index*1.7)*.035;
      frame.rotation.z=base.z+Math.sin(time*.28+index*.9)*.012;
      frame.position.y=frame.userData.y+Math.sin(time*.4+index*1.3)*.12;
    });
    renderer.render(world,camera);
  }
  function pick(x,y) {
    if(innerWidth <= 760) return null;
    const rect=canvas.getBoundingClientRect();
    pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
    ray.setFromCamera(pointer,camera);
    const hit = ray.intersectObjects([...galleryScreens,...flyingMeshes],false)[0];
    return hit && hit.distance < 34 ? hit.object.userData.slug : null;
  }
  function dispose() {
    cancelAnimationFrame(frame); removeEventListener('pointermove',move);
    const geometries=new Set(), materials=new Set();
    world.traverse(obj=>{
      if(obj.geometry) geometries.add(obj.geometry);
      if(obj.material) (Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>materials.add(m));
    });
    geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
    textures.forEach(t=>t.dispose()); renderer.dispose();
  }
  return {draw,pick,dispose};
}
