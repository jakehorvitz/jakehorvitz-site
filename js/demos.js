import { tabs } from './blackbird.js';

function choices(parent, labels, select) {
  const buttons=labels.map((text,index)=>{
    const b=document.createElement('button');
    b.textContent=text;
    b.onclick=()=>choose(index);
    parent.append(b);
    return b;
  });
  function choose(index) {
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    select(index);
  }
  choose(0);
  return choose;
}

function song(root,motion) {
  root.innerHTML = '<div class="demo-head"><b>Blackbird</b><small>Guitar · 93 BPM</small></div>'+
    '<div class="tabs"></div><div class="score" role="img" aria-label="Guitar tab with a moving playhead"></div>'+
    '<div class="transport"><button class="play-tab">▶ Play</button><button class="sound">Unmute</button><output>0:00</output></div>'+
    '<small>SongSheet arrangement · Lennon / McCartney · Synthesized playback</small>';
  const score=root.querySelector('.score'), play=root.querySelector('.play-tab'), sound=root.querySelector('.sound');
  const audio=document.createElement('audio');
  audio.preload='none';audio.muted=true;root.append(audio);
  let part=0, page=-1, frame, previewStart=0, interacted=false;
  function preview(now){
    if(!previewStart || interacted || motion.matches) return;
    paint(((now-previewStart)/1000) % (96*15/93));
    frame=requestAnimationFrame(preview);
  }
  function paint(time=audio.currentTime){
    const unit=time*93/15;
    const first=Math.min(72,Math.floor(unit/24)*24);
    if(first!==page){
      page=first;
      let svg='<svg viewBox="0 0 650 206" aria-hidden="true">';
      ['e','B','G','D','A','E'].forEach((s,i)=>{
        const y=32+i*28;
        svg+='<text x="12" y="'+(y+5)+'">'+s+'</text><path d="M32 '+y+'h610" stroke="#a0aca4"/>';
      });
      tabs[part].filter(([t])=>t>=page&&t<page+24).forEach(([t,string,fret,melody])=>{
        svg+='<text x="'+(44+(t-page)*25)+'" y="'+(37+(string-1)*28)+'" text-anchor="middle" stroke="#faf9f4" stroke-width="6" paint-order="stroke" fill="'+(melody?'#ac4803':'#162823')+'">'+fret+'</text>';
      });
      score.innerHTML=svg+'<rect width="23" height="173" y="15" fill="#00a16b" opacity=".24"/></svg>';
    }
    score.querySelector('rect').setAttribute('x',32+(unit-page)*25);
    root.querySelector('output').value='0:'+String(Math.floor(audio.currentTime)).padStart(2,'0');
    if(!audio.paused)frame=requestAnimationFrame(()=>paint());
  }
  function start(){interacted=true;cancelAnimationFrame(frame);audio.play().catch(e=>{if(e.name!=='AbortError')play.textContent='Retry playback';});}
  choices(root.querySelector('.tabs'),['Original guitar','Chord melody'],i=>{
    const running=!audio.paused;
    part=i;page=-1;audio.src='../assets/audio/blackbird-'+(i?'chord-melody':'original')+'.m4a';
    cancelAnimationFrame(frame);paint();
    if(running)start();
  });
  play.onclick=()=>audio.paused?start():audio.pause();
  sound.onclick=()=>{audio.muted=!audio.muted;sound.textContent=audio.muted?'Unmute':'Mute';if(!audio.muted&&audio.paused)start();};
  audio.onplaying=()=>{play.textContent='Ⅱ Pause';cancelAnimationFrame(frame);paint();};
  audio.onpause=()=>{if(audio.paused){play.textContent='▶ Play';cancelAnimationFrame(frame);}};
  audio.onended=()=>{play.textContent='↻ Replay';};
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){previewStart=0;audio.pause();cancelAnimationFrame(frame);}
    else if(!interacted && !motion.matches){
      previewStart=performance.now();frame=requestAnimationFrame(preview);
    }
  }).observe(root);
  root.querySelector('.tabs').addEventListener('click',()=>{
    if(previewStart && !interacted && !motion.matches){
      cancelAnimationFrame(frame);previewStart=performance.now();frame=requestAnimationFrame(preview);
    }
  });
}
function courses(root){
  const apps=[
    ['COMM 89','comm89-study','Persuasion · Course overview'],
    ['EARTH 10 · Midterm','earth10-midterm-study','Antarctica · Map practice'],
    ['EARTH 10 · Final','earth10-final-study','Antarctica · Learn key terms'],
    ['CH ST 1A · Midterm','ch1a-midterm-study','Chicana and Chicano Studies · Learn'],
    ['CH ST 1A · Final','ch1a-final-study','Chicana and Chicano Studies · Final guide']
  ];
  root.innerHTML='<div class="sources">'+['Canvas','Drive','Notion'].map((name,i)=>'<span><img alt="" src="../assets/img/study/'+name.toLowerCase()+(i===1?'.png':'.ico')+'">'+name+'</span>').join('')+'</div><div class="tabs"></div><img class="study-view" alt=""><small aria-live="polite"></small>';
  const img=root.querySelector('.study-view');
  choices(root.querySelector('.tabs'),apps.map(a=>a[0]),i=>{
    root.style.setProperty('--tint',['#a3f2cb','#abdfff','#abdfff','#ffc39a','#ffc39a'][i]);
    img.src='../assets/img/study/'+apps[i][1]+'.jpg';
    img.alt=apps[i][2];root.querySelector('small').textContent=img.alt;
  });
}
function factory(root,motion){
  const steps=['Write the spec','Pin the test','Approve scope','Build in Archon','Verify independently','Approve release'];
  const actions=['Define the behavior and who needs it.','Save the command that proves the change works.','I sign off on the scope and test.','A coding agent works in an isolated checkout.','A second agent reruns the test and reviews the changes.','I review the evidence and decide whether to publish.'];
  root.innerHTML='<div class="demo-head"><b>Horvitz Pipeline</b><button>Pause</button></div><div class="gates"></div><p></p>';
  let running=!motion.matches,current=0,near=false;
  const control=root.querySelector('button');
  const label=()=>control.textContent=running?'Ⅱ Pause':'▶ Play';
  label();
  control.onclick=()=>{running=!running;label();};
  const next=choices(root.querySelector('.gates'),steps.map((s,i)=>'0'+(i+1)+'  '+s),i=>{
    current=i;root.querySelector('p').textContent=actions[i];
  });
  root.querySelector('.gates').addEventListener('click',()=>{running=false;label();});
  new IntersectionObserver(([entry])=>near=entry.isIntersecting).observe(root);
  motion.addEventListener('change',()=>{if(motion.matches){running=false;label();}});
  setInterval(()=>{if(running&&near&&!document.hidden)next((current+1)%steps.length);},3400);
}
function desk(root){
  const sessions=[
    ['Setlist timer','Codex','Build a rehearsal timer with a break after the third tune.','12:00','Soundcheck','timer.test · 4 passed','Added a break after tune 3'],
    ['Poster copy','Claude','Write a short headline for the campus jazz night.','After hours','Live jazz · Friday at 8','poster.txt · saved','Revised the headline'],
    ['Stage lights','Gemini','Preview a warm wash for the last song.','Encore','Amber wash · 72%','scene 04 · rendered','Updated the lighting cue']
  ];
  root.innerHTML='<div class="demo-head"><b>🐄　T3 Code</b><small>Fictional sessions</small></div><div class="desk"><div class="sessions"></div><div class="thread"><small></small><p></p><div class="preview"><b></b><span></span></div></div></div><div class="tabs"></div><output></output>';
  let current=0,pane=0;
  const update=()=>root.querySelector('output').textContent=sessions[current][pane+5];
  choices(root.querySelector('.sessions'),sessions.map(s=>s[0]),i=>{
    current=i;
    const [,model,prompt,title,sub]=sessions[i];
    root.querySelector('.thread small').textContent='Auto → '+model+'　 /　 Preview';
    root.querySelector('.thread p').textContent=prompt;
    root.querySelector('.preview b').textContent=title;
    root.querySelector('.preview span').textContent=sub;
    root.querySelector('.preview').style.background=['#16463e','#56273f','#75421d'][i];update();
  });
  choices(root.querySelector('.tabs'),['Terminal','Ledger'],i=>{pane=i;update();});
}
function studio(root,motion){
  root.innerHTML='<div class="tabs"></div><div class="compare"><img src="../assets/img/campaign/bass.jpg" alt="Original stage photo"><video muted loop playsinline controls preload="none"></video></div><small>Original stage photo and rendered effect · Select a filter to preview it.</small>';
  const video=root.querySelector('video');
  video.muted=true;
  const effects=['thermal','ascii','chromatic-fringe','cyanotype','halftone-dots'];
  let active=false,choice=0;
  function load(){
    const src='../assets/img/vfx/loops/'+effects[choice];
    video.poster=src+'.jpg';video.src=src+'.mp4';
    if(active&&!motion.matches)video.play().catch(()=>{});
  }
  choices(root.querySelector('.tabs'),['Thermal','ASCII','Prism','Cyanotype','Halftone'],i=>{choice=i;load();});
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if(active)load();else video.pause();
  }).observe(root);
}
export function setupDemos(motion){
  const demos={academic:courses,songsheet:song,pipeline:factory,claudex:desk,vfx:studio};
  document.querySelectorAll('[data-demo]').forEach(el=>demos[el.dataset.demo](el,motion));
  document.addEventListener('play',e=>{
    if(e.target.tagName==='AUDIO')document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause();});
  },true);
}
