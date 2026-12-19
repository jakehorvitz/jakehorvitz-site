// The gallery keeps the same camera position while a visitor reads a project.
export function gallery(open, dialog, motion) {
  const root = document.querySelector('.exhibit');
  const get = selector => root.querySelector(selector);
  const rail = get('#rail'), pieces = Array.from(rail.children);
  const index = get('#art-index'), menu = get('#all-work'), pause = get('#pause');
  const size = pieces.length;
  let position = 0, target = null, drag = null, moved = false;
  let paused = motion.matches, hover = false, focused = false, visible = false, last = 0;
  const wrap = x => ((x % size) + size) % size;
  const distance = () => rail.clientWidth * (rail.clientWidth <= 650 ? .81 : .344);
  function draw() {
    const width = rail.clientWidth, gap = distance(), frame = pieces[0].offsetWidth;
    get('#wall').style.setProperty('--travel', -position * gap + 'px');
    pieces.forEach((piece, i) => {
      const d = wrap(i - position + size / 2) - size / 2;
      piece.style.transform = 'translate3d(' + ((width-frame)/2 + gap*d) + 'px,0,' +
        (-Math.abs(d)*55) + 'px) rotateY(' + (-d*9) + 'deg)';
      piece.style.visibility = Math.abs(d) > (width <= 650 ? 1.55 : 2.45) ? 'hidden' : 'visible';
      piece.tabIndex = wrap(Math.round(position)) === i ? 0 : -1;
    });
    get('.line i').style.marginLeft = (wrap(position) * 10.94) + '%';
  }
  function tick(now) {
    if (!visible) return;
    const dt = Math.min(60, now - last);
    last = now;
    if (index.hidden && !dialog.open && !drag) {
      if (target !== null) {
        position += (target-position) * (paused ? 1 : 1-Math.exp(-dt/155));
        if (Math.abs(target-position)<.001) { position=target; target=null; }
        draw();
      } else if (!paused && !hover && !focused) {
        position += dt/10500;
        draw();
      }
    }
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible=entry.isIntersecting;
    if (visible) { last=performance.now(); requestAnimationFrame(tick); }
  }).observe(root);
  new ResizeObserver(draw).observe(rail);
  function label() { pause.textContent = paused ? '▶  Resume pan' : 'Ⅱ  Pause pan'; }
  label();
  motion.addEventListener('change', () => { paused=motion.matches; label(); });
  pause.onclick = () => { paused=!paused; hover=false; label(); };
  function step(n) { target=Math.round(target ?? position)+n; }
  root.querySelectorAll('.arrow').forEach((button,i) => button.onclick=()=>step(i?1:-1));
  rail.onpointerdown=e=>{ moved=false; drag=[e.clientX,position]; target=null; };
  rail.onpointermove=e=>{
    if (!drag) return;
    const dx=e.clientX-drag[0];
    if (Math.abs(dx)>6) {
      moved=true; rail.setPointerCapture(e.pointerId);
      position=drag[1]-dx/distance(); draw();
    }
  };
  rail.onpointerup=rail.onpointercancel=()=>{
    if(moved) target=Math.round(position);
    drag=null;
    setTimeout(()=>moved=false,50);
  };
  rail.onpointerover=e=>{ if(e.pointerType==='mouse' && e.target.closest('.piece')) hover=true; };
  rail.onpointerout=e=>{ if(!e.relatedTarget?.closest?.('.piece')) hover=false; };
  rail.onfocusin=e=>{ focused=e.target.matches(':focus-visible'); };
  rail.onfocusout=()=>focused=false;
  pieces.forEach(piece=>piece.onclick=()=>{if(!moved)open(piece.dataset.piece,piece);});
  get('.tour').onclick=e=>open('songsheet',e.currentTarget);
  function toggle(){
    index.hidden=!index.hidden;
    menu.setAttribute('aria-expanded',String(!index.hidden));
    menu.textContent=index.hidden?'☰　All projects':'×　Close index';
    rail.inert=get('.heading').inert=!index.hidden;
    if(!index.hidden) index.querySelector('a').focus({preventScroll:true});
    else menu.focus({preventScroll:true});
  }
  menu.onclick=toggle;
  root.onkeydown=e=>{
    if(e.key==='Escape'&&!index.hidden)toggle();
    if(!index.hidden||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const dir=e.key==='ArrowLeft'?-1:1;
    if(rail.contains(e.target)){
      position=Math.round(position)+dir;target=null;draw();
      pieces[wrap(position)].focus({preventScroll:true});
    }else step(dir);
  };
}
