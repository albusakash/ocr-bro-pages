const examples = {
  receipt: {
    alt: 'Mill Yard Bakery receipt in a sunlit café',
    text: `Order 0186
MILL YARD BAKERY
Hackney, London E8
------------------------
18/06/26    10:37
------------------------
1 Flat white       £3.60
1 Croissant        £2.90
2 Sourdough toast  £7.00
------------------------
TOTAL             £13.50
------------------------
Thank you for visiting!`
  },
  card: {
    alt: 'Fictional driver license for Nisha Mehra, with her eyes blurred in the photo',
    text: `State of India
DRIVER LICENSE
DL DEMO-042
DOB 04/18/1996
EXP 04/18/2030
HGT 5'11"  EYES BRN
SEX F      CLASS C
ISS 04/18/2025
NISHA MEHRA
18 ORCHARD LANE
CEDAR VALLEY
FICTIONAL
NOT VALID ID`
  },
  slide: {
    alt: 'A speaker presents a research slide about checkout in a lecture hall',
    text: `DESIGN RESEARCH / 08
Why people abandon checkout

We asked shoppers to talk through their last order. Most paused when delivery costs appeared at the final step.

Our next test
Show the full price on the product page, before shoppers add anything to their basket.`
  }
};

if(location.protocol==='file:'){
 const offline=document.createElement('script');
 offline.src=new URL('local.js',document.currentScript.src);
 document.body.append(offline);
}
const $=id=>document.getElementById(id);
const root=document.documentElement;
const gallery=$('gallery');
const motion=matchMedia('(prefers-reduced-motion: reduce)');


if(gallery){
 const dots=Array.from(document.querySelectorAll('[data-slide]'));
 const modes=Array.from(document.querySelectorAll('[data-mode]'));
 const labels={receipt:'Bakery receipt',slide:'Presentation',card:'Fictional ID'};
 const previews={receipt:'Order 0186\nMILL YARD BAKERY\nHackney, London…',slide:'DESIGN RESEARCH\nWhy people abandon\ncheckout…',card:'State of India\nDRIVER LICENSE\nDL DEMO-042…'};
 const dialog=document.querySelector('dialog');
 const duration=8640;
 let still=false, active=0, elapsed=0, frame, previous, paused=motion.matches;
 let opening=!!root.dataset.boot, inView=true, sequence=0;
 const key=()=>dots[active].dataset.slide;
 const bubble=gallery.querySelector('.message');
 const phaseAt=t=>t<620?'input':t<950?'avatar':t<1900?'thinking':t<1900+previews[key()].length*31?'typing':'ready';
 function render(){
   const phase=still||motion.matches?'ready':phaseAt(elapsed);
   if(gallery.dataset.phase!==phase)gallery.dataset.phase=phase;
   const ease=(start,span)=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(elapsed-start)/span)));
   const fixed=still||motion.matches;
   const fade=fixed?1:ease(0,900);
   $('zoom').style.opacity=fade;
   const old=gallery.querySelector('.previous');
   if(old){old.style.opacity=1-fade;if(fade===1)old.remove()}
   const avatar=fixed?1:ease(620,360),reveal=fixed?1:ease(950,410);
   const reply=gallery.querySelector('.reply');
   reply.style.opacity=fixed?1:1-ease(duration-450,450);
   reply.querySelector('.icon').style.cssText='opacity:'+avatar+';transform:translateY('+12*(1-avatar)+'px)';
   bubble.style.opacity=reveal;
   bubble.style.transform='translateY('+9*(1-reveal)+'px) scale('+(0.94+0.06*reveal)+')';
   const text=phase==='ready'?previews[key()]:phase==='typing'?previews[key()].slice(0,1+Math.floor((elapsed-1900)/31)):'';
   if($('preview').textContent!==text)$('preview').textContent=text;
   dots[(active+1)%dots.length].firstElementChild.style.strokeDashoffset=1-elapsed/duration;
 }
 function choose(i){
   gallery.querySelector('.previous')?.remove();
   if(i!==active&&!paused&&!motion.matches){
     const old=document.createElement('div');
     old.className='previous';
     old.dataset.kind=key();
     old.setAttribute('aria-hidden','true');
     const pic=$('zoom').cloneNode(true);
     pic.removeAttribute('id');
     pic.tabIndex=-1;
     pic.firstElementChild.removeAttribute('id');
     pic.style.opacity=1;
     old.append(pic);
     $('zoom').before(old);
   }
   active=i;
   elapsed=0;
   previous=undefined;
   const k=key();
   gallery.dataset.kind=k;
   $('image').src=new URL(k+'.jpg',document.querySelector('link[rel=icon]').href);
   $('image').alt=examples[k].alt;
   $('zoom').setAttribute('aria-label','Enlarge '+labels[k]);
   dots.forEach((b,j)=>{
     b.setAttribute('aria-pressed',i===j);
     b.firstElementChild.style.strokeDashoffset=1;
   });
   $('count').textContent='0'+(i+1)+' / 03';
   if(paused||motion.matches)gallery.dataset.phase='ready';
   still=paused;
   render();
 }
 function tick(now){
   elapsed+=previous===undefined?0:now-previous;
   previous=now;
   if(elapsed>=duration)choose((active+1)%dots.length);
   else render();
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);
   previous=undefined;
   gallery.dataset.paused=paused;
   const label=paused?'Play slideshow':'Pause slideshow';
   $('pause').setAttribute('aria-label',label);
   $('pause').title=label;
   if(!paused && !opening && !document.hidden && inView && !dialog.open)frame=requestAnimationFrame(tick);
 }
 dots.forEach((b,i)=>b.onclick=()=>choose(i));
 $('pause').onclick=()=>{paused=!paused;sync()};
 motion.addEventListener('change',()=>{
   paused=motion.matches;
   if(paused){sequence++;finishIntro()}
   choose(active);sync();
 });
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting;sync();
 }).observe(gallery);
 const sleeper=$('sleeper'),faces=[...sleeper.querySelectorAll('g')];
 const brand=document.querySelector('.brand'),target=brand.querySelector('.icon');
 const word='OCR_Bro';
 let wakeFrame,previousFace=-1;
 function face(n){
   if(previousFace===n)return;
   faces.forEach((el,j)=>el.style.display=n===j?'inline':'none');
   previousFace=n;
 }
 function finishIntro(){
   clearTimeout(window.introGuard);
   cancelAnimationFrame(wakeFrame);
   sequence++;
   delete root.dataset.boot;
   document.body.classList.remove('typing','enter');
   $('word').textContent=word;
   opening=false;
   choose(0);sync();
 }
 function intro(){
   if(motion.matches){finishIntro();return}
   const run=++sequence;
   clearTimeout(window.introGuard);
   window.introGuard=setTimeout(finishIntro,10000);
   opening=true;sync();
   document.body.classList.remove('enter','typing');
   root.dataset.boot='sleep';
   window.scrollTo({top:0,behavior:'instant'});
   $('word').textContent='';
   sleeper.style.transform='translate(-50%,-50%)';face(1);
   const start=performance.now();
   const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
   function wake(now){
     if(run!==sequence)return;
     const t=now-start;
     if(t<4400){
       const z=t%2400<1200?1:0;
       face(t<3100?z:t<3380?2:t<3640?3:t<3830?4:t<3910?5:t<4060?6:t<4220?7:8);
       const dy=5*Math.cos(t*Math.PI/1200)*(1-ease((t-2400)/700));
       sleeper.style.transform='translate(-50%,-50%) translateY('+dy+'px)';
       wakeFrame=requestAnimationFrame(wake);
     }else{
       face(8);
       const r=target.getBoundingClientRect(),area=$('arrival').getBoundingClientRect();
       const x=r.left+r.width/2-area.width/2,y=r.top+r.height/2-area.height/2;
       const factor=r.width/sleeper.offsetWidth;
       const u=Math.min(1,(t-4400)/820),v=u*u*(3-2*u);
       sleeper.style.transform='translate(-50%,-50%) translate('+x*v+'px,'+y*v+'px) scale('+(1+(factor-1)*v)+')';
       if(u<1){wakeFrame=requestAnimationFrame(wake);return}
       choose(0);
       delete root.dataset.boot;
       document.body.classList.add('enter','typing');
       const typingStart=now;
       function type(time){
         if(run!==sequence)return;
         const letters=Math.min(word.length,Math.floor((time-typingStart)/105));
         $('word').textContent=word.slice(0,letters);
         if(letters<word.length){wakeFrame=requestAnimationFrame(type);return}
         clearTimeout(window.introGuard);
         document.body.classList.remove('typing');
         opening=false;sync();
       }
       wakeFrame=requestAnimationFrame(type);
     }
   }
   wakeFrame=requestAnimationFrame(wake);
 }
 $('skipIntro').onclick=finishIntro;
 window.addEventListener('keydown',e=>{if(opening&&e.key==='Escape')finishIntro()});
 window.addEventListener('hashchange',()=>{if(opening)finishIntro()});
 brand.addEventListener('click',e=>{
   if(motion.matches)return;
   e.preventDefault();if(location.hash)history.replaceState(null,'',location.pathname+location.search);
   intro();
 });
 function look(style){
   if(!modes.length)return;
   root.dataset.look=style;
   modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===style));
 }
 function fromHash(){
   const id=location.hash.slice(1).split('-')[0];
   look(['celery','print'].includes(id)?id:'keys');
 }
 modes.forEach(b=>b.onclick=()=>{
   look(b.dataset.mode);
   history.replaceState(null,'','#'+b.dataset.mode);
   choose(0);
 });
 if(modes.length){
   fromHash();
   window.addEventListener('hashchange',()=>{if(/^#(keys|print|celery)/.test(location.hash))fromHash()});
   $('again').onclick=intro;
   $('again').disabled=motion.matches;
 }
 function show(k){
   $('title').textContent=labels[k];
   $('large').src=new URL(k+'.jpg',document.querySelector('link[rel=icon]').href);
   $('large').alt=examples[k].alt;
   $('full').textContent=examples[k].text;
   dialog.showModal();
   dialog.scrollTop=0;
   sync();
 }
 $('zoom').onclick=$('more').onclick=()=>show(key());
 const film=$('film'),toggle=$('filmToggle');
 let wanted=!motion.matches,visible=false;
 film.muted=true;
 function playback(){
   if(!wanted||!visible||dialog.open||document.hidden){film.pause();return}
   film.play().catch(err=>{if(err.name!=='AbortError')toggle.setAttribute('aria-label','Play chat example')});
 }
 film.onplaying=()=>{film.classList.add('ready');toggle.setAttribute('aria-label','Pause chat example')};
 film.onpause=()=>toggle.setAttribute('aria-label','Play chat example');
 film.onerror=()=>{film.classList.remove('ready');toggle.setAttribute('aria-label','Retry chat example')};
 toggle.onclick=()=>{
   wanted=film.paused;
   if(film.error)film.load();
   if(wanted){visible=true}
   playback();
 };
 motion.addEventListener('change',()=>{wanted=!motion.matches;playback()});
 document.addEventListener('visibilitychange',playback);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()},{threshold:0}).observe(film.closest('.device'));
 new MutationObserver(playback).observe(dialog,{attributes:true,attributeFilter:['open']});
 $('dismiss').onclick=()=>dialog.close();
 dialog.onclose=sync;
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left||e.target===dialog&&e.clientX>dialog.getBoundingClientRect().right)dialog.close()};
 async function copy(button,text){
   try{
     await navigator.clipboard.writeText(text);
   }catch{
     const tmp=document.createElement('textarea');
     tmp.value=text;
     (dialog.open?dialog:document.body).append(tmp);
     tmp.select();
     const ok=document.execCommand('copy');
     tmp.remove();
     button.focus({preventScroll:true});
     if(!ok){if(!dialog.open)show(button===$('copyReceipt')?'receipt':key());const r=document.createRange();r.selectNodeContents($('full'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);return}
   }
   button.textContent='Copied';
   $('notice').textContent='Full reply copied';
   clearTimeout(button.reset);
   button.reset=setTimeout(()=>{button.textContent='Copy all';$('notice').textContent=''},1400);
 }
 $('copy').onclick=()=>copy($('copy'),examples[key()].text);
 $('copyFull').onclick=()=>copy($('copyFull'),$('full').textContent);
 for(const k of Object.keys(labels)){
   const image=new Image();
   image.src=new URL(k+'.jpg',document.querySelector('link[rel=icon]').href);
 }
 if(opening&&root.dataset.boot)intro();
 else{opening=false;choose(0);sync()}
}

// Closing LCD. Frame indices follow animations/frames.json.
const closingFace=document.getElementById('closingFace');
if(closingFace){
 const frames=closingFace.querySelectorAll('g');
 let current=12, timer, movement, visible=false;
 function display(index){
   frames[current].style.display='none';
   frames[index].style.display='inline';
   current=index;
 }
 const wake=[900,400,380,340,260,80,190,250,600];
 const blink=[140,100,160,80,240];
 const think=[300,200,80,220,1150,100,350];
 function play(start,durations,done){
   let i=0;
   function next(){
     if(i===durations.length)return done();
     display(start+i);
     timer=setTimeout(next,durations[i++]);
   }
   next();
 }
 function ponder(){
   movement=closingFace.animate([
     [0,0,0],[340,0,0],[520,1.5,0],[640,1.5,.8],
     [800,0,3.7],[1060,0,7],[1940,0,7],[2260,0,0]
   ].map(([ms,y,angle])=>({offset:ms/2260,transform:'translateY('+y+'px) rotate('+angle+'deg)',easing:'ease-in-out'})),2260);
   play(0,think,blinkPair);
 }
 function blinkPair(){
   timer=setTimeout(()=>play(7,blink,()=>{
     timer=setTimeout(()=>play(7,blink,ponder),2150);
   }),1700);
 }
 function resetClosing(){
   clearTimeout(timer);
   movement?.cancel();
   display(motion.matches?20:12);
   if(!visible||document.hidden||motion.matches)return;
   movement=closingFace.animate([{transform:'translateY(0)'},{transform:'translateY(2.5px)',offset:.6},{transform:'translateY(0)'}],{duration:1650,easing:'ease-in-out'});
   play(12,wake,ponder);
 }
 resetClosing();
 new IntersectionObserver(([entry])=>{
   const reached=entry.intersectionRatio>=.55;
   if(visible===reached)return;
   visible=reached;
   resetClosing();
 },{threshold:.55}).observe(closingFace);
 motion.addEventListener('change',resetClosing);
 document.addEventListener('visibilitychange',resetClosing);
}
