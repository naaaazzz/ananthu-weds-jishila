'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const canAnimate = typeof window.gsap !== 'undefined';
const gate = $('#gate'), main = $('#invitation'), openButton = $('#openInvite');
const hasScrollTrigger = canAnimate && !!window.ScrollTrigger;
if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);
let opening = false, scrollReady = false, gateTimeline;

function setupScroll() {
  if (!hasScrollTrigger || reduced.matches || scrollReady) return;
  scrollReady = true;
  // Large independent layers make the scroll feel like a moving camera.
  const heroTimeline = gsap.timeline({scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .9}});
  heroTimeline.to('.hero-image', {yPercent: 22, scale:1.15,ease:'none'},0)
    .to('.hero-content',{yPercent:-32,ease:'none'},0)
    .to('.hero-shade',{opacity:.72,ease:'none'},0)
    .to('.scroll-cue',{opacity:0,y:35,ease:'none',duration:.25},0);
  if ($('.venue-image')) gsap.fromTo('.venue-image', {yPercent:-6,scale:1.08}, {yPercent:6,scale:1,ease:'none',scrollTrigger:{trigger:'.venue',start:'top bottom',end:'bottom top',scrub:.8}});
  $$('.flower-corner').forEach((flower, i) => {
    gsap.fromTo(flower,{y:i%2?100:-125,scale:.8,rotation:i%2?180:-10},{y:i%2?-110:125,scale:1.15,rotation:i%2?204:22,ease:'none',scrollTrigger:{trigger:flower.parentElement,start:'top bottom',end:'bottom top',scrub:1.1}});
  });
  $$('.reveal').forEach(element => {
    gsap.from(element,{opacity:0,y:48,duration:.95,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 91%',once:true}});
  });
  // Wide screens: pin the story while a framed portrait expands to the edge.
  const mm=gsap.matchMedia();
  mm.add('(min-width: 851px) and (min-height: 620px)',()=>{
    const section=$('.portrait-section');
    section.classList.add('cinematic-ready');
    const story=gsap.timeline({scrollTrigger:{trigger:section,start:'top top',end:()=>'+='+Math.round(window.innerHeight*1.25),pin:true,scrub:.9,anticipatePin:1,invalidateOnRefresh:true}});
    story.fromTo('.portrait-photo',{clipPath:'inset(10% 12% 10% 12% round 220px 220px 6px 6px)'},{clipPath:'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',ease:'power1.inOut',duration:.8},0)
      .fromTo('.portrait-image',{scale:1.24,yPercent:-6},{scale:1,yPercent:6,ease:'none',duration:1},0)
      .fromTo('.portrait-border',{opacity:0},{opacity:1,duration:.5},.3)
      .fromTo('.portrait-copy .eyebrow',{opacity:0,y:28},{opacity:1,y:0,duration:.3},.05)
      .fromTo('.story-line>span,.story-line>i',{yPercent:110},{yPercent:0,stagger:.09,duration:.47,ease:'power2.out'},.12)
      .fromTo('.portrait-copy>p:not(.eyebrow),.signature',{opacity:0,y:35},{opacity:1,y:0,stagger:.12,duration:.43},.38)
      .fromTo('.portrait-flowers',{xPercent:23,yPercent:27,rotation:-32,scale:.7},{xPercent:-18,yPercent:-18,rotation:-8,scale:1.12,duration:1,ease:'none'},0);
    return ()=>section.classList.remove('cinematic-ready');
  });
  mm.add('(max-width: 850px), (max-height: 619px)',()=>{
    gsap.fromTo('.portrait-photo',{clipPath:'inset(6% 8% 6% 8% round 110px 110px 3px 3px)'},{clipPath:'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',scrollTrigger:{trigger:'.portrait-photo',start:'top 93%',end:'top 24%',scrub:.75}});
    gsap.fromTo('.portrait-image',{scale:1.2,yPercent:-6},{scale:1,yPercent:5,ease:'none',scrollTrigger:{trigger:'.portrait-photo',start:'top bottom',end:'bottom top',scrub:.85}});
    gsap.from('.portrait-copy>p,.portrait-copy h2,.signature',{opacity:0,y:45,stagger:.12,duration:.9,scrollTrigger:{trigger:'.portrait-copy',start:'top 88%',once:true}});
  });
  // Vertical scrolling drives the horizontal photo reel, including on phones.
  mm.add('(min-height: 600px) and (min-width: 320px)',()=>{
    const gallery=$('.gallery-section'), stage=$('.gallery-stage'), track=$('.gallery-track');
    gallery.classList.add('is-scroll-gallery');
    const travel=()=>Math.max(0,track.scrollWidth-$('.gallery-viewport').clientWidth);
    const reel=gsap.to(track,{x:()=>-travel(),ease:'none',scrollTrigger:{trigger:stage,start:'top top',end:()=>'+='+Math.max(650,Math.round(travel()*1.08)),pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true,onUpdate:self=>gsap.set('.gallery-progress>span',{scaleX:self.progress})}});
    // Reveal a keyboard-focused photo rather than leaving it off screen.
    const focusCard=(event)=>{
      const card=event.target.closest('.gallery-card');
      if(!card || !card.matches(':focus-visible') || !reel.scrollTrigger) return;
      const t=reel.scrollTrigger;
      const center=card.offsetLeft+card.offsetWidth/2;
      const current=-Number(gsap.getProperty(track,'x'));
      const visibleWidth=$('.gallery-viewport').clientWidth;
      if(card.offsetLeft>=current && card.offsetLeft+card.offsetWidth<=current+visibleWidth) return;
      let ratio=gsap.utils.clamp(0,1,(center-visibleWidth/2)/Math.max(1,travel()));
      window.scrollTo({top:t.start+ratio*(t.end-t.start),behavior:'instant'});
    };
    track.addEventListener('focusin',focusCard);
    return ()=>{track.removeEventListener('focusin',focusCard);gallery.classList.remove('is-scroll-gallery');};
  });
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
}
function moveToTop() {
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0,0);
  document.documentElement.style.removeProperty('scroll-behavior');
}
const gateAnimated = '.gate-card,.gate-top,.gate-hint,.door,.door-scene,.door-stage,.gate-shadow,.gate-vignette';
const introAnimated = '.hero-image img,.hero-content > *,.navbar,.scroll-cue';
function finishOpening() {
  gate.classList.add('opened');
  gate.classList.remove('is-opening');
  gate.setAttribute('aria-hidden','true');
  document.body.classList.remove('at-gate');
  main.inert = false;
  openButton.disabled = false;
  opening = false;
  if (canAnimate) gsap.set(introAnimated,{clearProps:'transform,opacity,visibility'});
  setupScroll();
  if (hasScrollTrigger && scrollReady) ScrollTrigger.refresh();
  $('.monogram').focus({preventScroll:true});
}
function openInvitation() {
  if (opening || gate.classList.contains('opened')) return;
  opening = true; openButton.disabled = true;
  if (!musicManuallySet) playWeddingMusic();
  moveToTop();
  if (!canAnimate || reduced.matches) { finishOpening(); return; }
  // The hero waits behind the real door aperture; its text enters only after the camera passes through.
  gsap.set('.hero-image img',{scale:1.22,transformOrigin:'50% 52%'});
  gsap.set('.hero-content > *',{autoAlpha:0,y:34});
  gsap.set('.navbar',{autoAlpha:0,y:-18});
  gsap.set('.scroll-cue',{autoAlpha:0,y:10});
  gateTimeline = gsap.timeline({onComplete:finishOpening});
  gateTimeline.to('.gate-card,.gate-top,.gate-hint',{autoAlpha:0,y:18,duration:.34,ease:'power2.in'},0)
    .add(()=>gate.classList.add('is-opening'),.32)
    .to('.gate-vignette,.gate-shadow',{opacity:0,duration:.65},.32)
    .to('.door-left',{rotationY:89,duration:1.2,ease:'power3.inOut'},.32)
    .to('.door-right',{rotationY:-89,duration:1.2,ease:'power3.inOut'},.32)
    .to('.door-scene',{scale:3.1,duration:1.32,ease:'power2.inOut'},.97)
    .to('.door-stage',{opacity:0,duration:.38,ease:'power1.inOut'},1.8)
    .to('.hero-image img',{scale:1,duration:1.8,ease:'power2.out'},.85)
    .to('.navbar',{autoAlpha:1,y:0,duration:.65,ease:'power2.out'},1.95)
    .to('.hero-content > *',{autoAlpha:1,y:0,stagger:.14,duration:.88,ease:'power3.out'},2.03)
    .to('.scroll-cue',{autoAlpha:1,y:0,duration:.55,ease:'power2.out'},2.72)
    .add(()=>confettiBurst(25),2.12);
}
openButton.addEventListener('click',openInvitation);
$('#replay').addEventListener('click',()=>{
  if (opening) return;
  if (gateTimeline) gateTimeline.kill();
  moveToTop();
  if(canAnimate) {
    gsap.set(gateAnimated,{clearProps:'all'});
    gsap.set(introAnimated,{clearProps:'transform,opacity,visibility'});
  }
  document.body.classList.add('at-gate');
  main.inert = true;
  gate.classList.remove('opened','is-opening');
  gate.removeAttribute('aria-hidden');
  openButton.focus({preventScroll:true});
});
window.addEventListener('pageshow', () => {
  if (hasScrollTrigger && scrollReady) ScrollTrigger.refresh();
});
document.fonts?.ready.then(() => {if (hasScrollTrigger && scrollReady) ScrollTrigger.refresh()});

// Decorative petal shower.
const petalField=$('#petal-field');
function createFloatingPetals() {
  if (reduced.matches) return;
  for(let i=0;i<18;i++){
    const petal=document.createElement('i');
    petal.className='floating-petal'+(i%4===0?' flower-bloom':'');
    petal.style.setProperty('--x',Math.random()*100+'%');
    petal.style.setProperty('--wind',(Math.random()*160-80)+'px');
    petal.style.setProperty('--d',(10+Math.random()*13)+'s');
    petal.style.setProperty('--delay',(-Math.random()*20)+'s');
    petal.style.setProperty('--rot',Math.random()*360+'deg');
    const size=12+Math.random()*14;
    petal.style.width=size+'px';petal.style.height=(size*1.45)+'px';
    petalField.appendChild(petal);
  }
}
function confettiBurst(count=15) {
  if(!canAnimate || reduced.matches) return;
  for(let i=0;i<count;i++){
    const el=document.createElement('i');el.className='cursor-petal'+(i%3===0?' flower-bloom':'');
    const size=12+Math.random()*15;
    el.style.width=size+'px';el.style.height=(size*1.5)+'px';el.style.left=(window.innerWidth/2)+'px';el.style.top=(window.innerHeight*.55)+'px';
    petalField.appendChild(el);
    gsap.to(el,{x:(Math.random()-.5)*window.innerWidth*.9,y:Math.random()*window.innerHeight*.5-120,rotation:(Math.random()-.5)*450,opacity:0,duration:1.35+Math.random(),ease:'power1.out',onComplete:()=>el.remove()});
  }
}
createFloatingPetals();

// Flower cursor + light petal trail only on pointer-capable devices.
const flower=$('#cursor');
let lastPetal=0, lastX=0,lastY=0;
const finePointer=window.matchMedia('(pointer:fine)');
window.addEventListener('pointermove',(e)=>{
  if(!finePointer.matches || e.pointerType==='touch' || reduced.matches) return;
  if(e.target.closest('input:not([type=radio]),textarea,.gallery-dialog')) {
    document.body.classList.remove('flower-active');
    return;
  }
  document.body.classList.add('flower-active');
  flower.style.transform='translate('+(e.clientX-21)+'px,'+(e.clientY-21)+'px)';
  const now=performance.now();
  if(!canAnimate || now-lastPetal<85 || Math.hypot(e.clientX-lastX,e.clientY-lastY)<22) return;
  lastPetal=now;lastX=e.clientX;lastY=e.clientY;
  const el=document.createElement('i');el.className='cursor-petal'+(Math.random()>.63?' flower-bloom':'');
  el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';el.style.width='14px';el.style.height='20px';
  document.body.appendChild(el);
  gsap.to(el,{x:(Math.random()-.5)*55,y:25+Math.random()*35,rotation:120+Math.random()*170,opacity:0,duration:.85,ease:'power1.out',onComplete:()=>el.remove()});
},{passive:true});
document.addEventListener('pointerleave',()=>document.body.classList.remove('flower-active'));
window.addEventListener('blur',()=>document.body.classList.remove('flower-active'));

// The demo wedding takes place at 11:30am IST.
const weddingDate = new Date('2027-01-10T10:50:00+05:30').getTime();
function tick(){
  const diff=Math.max(0,weddingDate-Date.now());
  const values=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
  ['days','hours','minutes','seconds'].forEach((id,i)=>{document.getElementById(id).textContent=String(values[i]).padStart(2,'0')});
}
tick();setInterval(tick,1000);

// Demo RSVP: deliberately local-only, so no personal details are transmitted.
const form=$('#rsvpForm'), success=$('#rsvpSuccess'), guestCount=$('#guestCount');
const storageKey='ananthu-jishila-demo-rsvp-v1';
let lastResponse=null,lastResponsePersisted=true;
function updateAttending(){
  const isAttending=form.querySelector('input[name="attendance"]:checked')?.value==='yes';
  guestCount.hidden=!isAttending;
  $('#guests').disabled=!isAttending;
}
form.querySelectorAll('input[name="attendance"]').forEach(el=>el.addEventListener('change',updateAttending));
updateAttending();
function showResponse(response,persisted=true,focus=true){
  lastResponse=response;lastResponsePersisted=persisted;
  form.hidden=true;
  success.hidden=false;
  refreshResponseText();
  if(focus) success.focus({preventScroll:true});
}
form.addEventListener('submit',(event)=>{
  event.preventDefault();
  if(!form.reportValidity()) return;
  const data=new FormData(form);
  const response={name:String(data.get('name')).trim(),attendance:String(data.get('attendance')),guests:data.get('attendance')==='yes'?Number(data.get('guests')):0,message:String(data.get('message')||'').trim()};
  if(!response.name){
    $('#guestName').setCustomValidity(document.documentElement.lang==='ml'?'ദയവായി നിങ്ങളുടെ പേര് നൽകുക.':'Please enter your name.');
    $('#guestName').reportValidity();return;
  }
  let persisted=true;
  try{localStorage.setItem(storageKey,JSON.stringify(response))}catch{persisted=false}
  showResponse(response,persisted);
  confettiBurst(16);
});
$('#guestName').addEventListener('input',()=>$('#guestName').setCustomValidity(''));
$('#editRsvp').addEventListener('click',()=>{
  if(lastResponse){
    $('#guestName').value=lastResponse.name;
    form.querySelectorAll('input[name="attendance"]').forEach(el=>{el.checked=el.value===lastResponse.attendance});
    $('#guests').value=String(lastResponse.guests||1);
    $('#message').value=lastResponse.message||'';
  }
  success.hidden=true;form.hidden=false;updateAttending();$('#guestName').focus();
});
try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved && typeof saved.name==='string' && ['yes','no'].includes(saved.attendance)) showResponse(saved,true,false);
}catch{}

// A native modal gallery supports enlarged photos, next/previous and keyboard navigation.
const galleryCards=$$('.gallery-card');
const galleryDialog=$('#galleryDialog');
let photoIndex=0,lastGalleryCard=null;
function selectPhoto(index){
  photoIndex=(index+galleryCards.length)%galleryCards.length;
  const card=galleryCards[photoIndex],thumb=card.querySelector('img');
  $('#lightboxImage').src=thumb.getAttribute('src');
  $('#lightboxImage').alt=thumb.alt;
  $('#lightboxCaption').textContent=card.querySelector('.caption-text').textContent;
  $('#lightboxCount').textContent=(photoIndex+1)+' / '+galleryCards.length;
}
galleryCards.forEach((card,index)=>card.addEventListener('click',()=>{
  lastGalleryCard=card;
  selectPhoto(index);
  galleryDialog.showModal();
  document.body.classList.remove('flower-active');
  document.body.classList.add('lightbox-open');
  $('#lightboxClose').focus({preventScroll:true});
}));
$('#lightboxPrev').addEventListener('click',()=>selectPhoto(photoIndex-1));
$('#lightboxNext').addEventListener('click',()=>selectPhoto(photoIndex+1));
$('#lightboxClose').addEventListener('click',()=>galleryDialog.close());
galleryDialog.addEventListener('click',event=>{if(event.target===galleryDialog) galleryDialog.close()});
galleryDialog.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'){event.preventDefault();selectPhoto(photoIndex-1)}
  if(event.key==='ArrowRight'){event.preventDefault();selectPhoto(photoIndex+1)}
});
galleryDialog.addEventListener('close',()=>{
  document.body.classList.remove('lightbox-open');
  lastGalleryCard?.focus({preventScroll:true});
});

// Bilingual invitation: every visible text node and input placeholder switches in-place.
function refreshResponseText(){
  if(!lastResponse) return;
  const ml=document.documentElement.lang==='ml';
  const r=lastResponse;
  let decision=ml?(r.attendance==='yes'?'നിങ്ങളുടെ '+r.guests+' അതിഥികളുടെ സാന്നിധ്യം രേഖപ്പെടുത്തി.':'പങ്കെടുക്കാൻ കഴിയില്ലെന്ന മറുപടി രേഖപ്പെടുത്തി.'):
    (r.attendance==='yes'?'You have accepted for '+r.guests+' guest'+(r.guests===1?'':'s')+'.':'Your regrets have been noted.');
  const suffix=ml?(lastResponsePersisted?' ഡെമോ മറുപടി ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു.':' ഡെമോ മറുപടി ഈ സന്ദർശനത്തിൽ മാത്രം ലഭ്യമാണ്.')+' സംഘാടകരിലേക്ക് അയച്ചിട്ടില്ല.':
    ' '+(lastResponsePersisted?'Your demo RSVP is saved in this browser.':'Your demo RSVP is held only for this visit.')+' No response has been sent to a host.';
  $('#confirmationText').textContent=decision+suffix;
}
const languageKey='ananthu-jishila-language';
const translatable=$$('[data-ml]');
translatable.forEach(el=>el.dataset.en=el.textContent);
const placeholderFields=$$('[data-ml-placeholder]');
placeholderFields.forEach(el=>el.dataset.enPlaceholder=el.placeholder);
function setLanguage(lang){
  const ml=lang==='ml';
  document.documentElement.lang=ml?'ml':'en';
  translatable.forEach(el=>{el.textContent=ml?el.dataset.ml:el.dataset.en});
  placeholderFields.forEach(el=>{el.placeholder=ml?el.dataset.mlPlaceholder:el.dataset.enPlaceholder});
  const langLabel=ml?'ഇംഗ്ലീഷിലേക്ക് മാറുക':'Switch to Malayalam';
  $('#langToggle').setAttribute('aria-label',langLabel);
  $('#langToggle').title=langLabel;
  $('#languageLetter').textContent=ml?'E':'മ';
  document.title=ml?'അനന്തു & ജിഷില | വിവാഹ ക്ഷണക്കത്ത്':'Ananthu & Jishila | Wedding Invitation';
  try{localStorage.setItem(languageKey,lang)}catch{}
  refreshResponseText();
  refreshMusicLabel();
  if(galleryDialog.open)selectPhoto(photoIndex);
  if(hasScrollTrigger && scrollReady){requestAnimationFrame(()=>ScrollTrigger.refresh());document.fonts?.ready.then(()=>ScrollTrigger.refresh())}
}
$('#langToggle').addEventListener('click',()=>setLanguage(document.documentElement.lang==='ml'?'en':'ml'));

// The browser starts music only after a user interaction. Explicit mute stays respected.
const music=$('#weddingMusic');
let musicManuallySet=false;
music.volume=.36;
function refreshMusicLabel(){
  const ml=document.documentElement.lang==='ml';
  const playing=!music.paused && !music.ended;
  const musicLabel=ml?(playing?'സംഗീതം നിർത്തുക':'സംഗീതം കേൾക്കുക'):(playing?'Pause music':'Play music');
  $('#musicToggle').setAttribute('aria-pressed',String(playing));
  $('#musicToggle').setAttribute('aria-label',musicLabel);
  $('#musicToggle').title=musicLabel;
}
function playWeddingMusic(){music.play().catch(()=>refreshMusicLabel())}
function toggleMusic(){
  musicManuallySet=true;
  if(music.paused) playWeddingMusic();else music.pause();
  refreshMusicLabel();
}
$('#musicToggle').addEventListener('click',toggleMusic);
['play','pause','ended','error'].forEach(e=>music.addEventListener(e,refreshMusicLabel));
let initialLang='en';try{if(localStorage.getItem(languageKey)==='ml')initialLang='ml'}catch{}
setLanguage(initialLang);

// Genuine floral scratch card: erase the painted canvas with mouse, pen or touch.
const dateReveal=$('#dateReveal'),dateButton=$('#dateOpen'),scratchCanvas=$('#scratchCanvas');
const scratchFlower=$('.scratch-flower'),scratchPrompt=$('.scratch-prompt'),scratchProgress=$('#scratchProgress');
const scratchHint=$('#scratchHint'),scratchSuccess=$('#scratchSuccess');
const scratchCtx=scratchCanvas.getContext('2d');
const bouquet=new Image(),singleLily=new Image();
let dateRevealed=false,activePointer=null,lastScratch=null,points=[],scratchSize={w:0,h:0,dpr:1},paintedCells=new Set();
const gridSize=24,brushFactor=.106,revealThreshold=.31;
function drawBotanical(image,x,y,w,flip=false){
  if(!image.complete||!image.naturalWidth)return;
  const h=w*image.naturalHeight/image.naturalWidth;
  scratchCtx.save();
  if(flip){scratchCtx.translate(x+w,y);scratchCtx.scale(-1,1);scratchCtx.drawImage(image,0,0,w,h);}
  else scratchCtx.drawImage(image,x,y,w,h);
  scratchCtx.restore();
}
function erasePoint(point){
  const {w,h}=scratchSize;
  scratchCtx.save();scratchCtx.globalCompositeOperation='destination-out';
  scratchCtx.beginPath();scratchCtx.arc(point.x*w,point.y*h,Math.min(w,h)*brushFactor,0,Math.PI*2);scratchCtx.fill();
  scratchCtx.restore();
}
function drawScratchCoating(){
  if(dateRevealed||!scratchCtx)return;
  const box=dateReveal.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const w=box.width,h=box.height,dpr=Math.min(2,window.devicePixelRatio||1);
  scratchSize={w,h,dpr};scratchCanvas.width=Math.round(w*dpr);scratchCanvas.height=Math.round(h*dpr);
  scratchCtx.setTransform(dpr,0,0,dpr,0,0);
  const gradient=scratchCtx.createLinearGradient(0,0,w,h);
  gradient.addColorStop(0,'#eef3e6');gradient.addColorStop(.48,'#c8d9c1');gradient.addColorStop(1,'#a5bda2');
  scratchCtx.fillStyle=gradient;scratchCtx.fillRect(0,0,w,h);
  const light=scratchCtx.createRadialGradient(w*.47,h*.38,0,w*.47,h*.38,w*.75);
  light.addColorStop(0,'rgba(255,255,245,.84)');light.addColorStop(1,'rgba(255,255,245,0)');
  scratchCtx.fillStyle=light;scratchCtx.fillRect(0,0,w,h);
  scratchCtx.strokeStyle='rgba(255,255,246,.65)';scratchCtx.lineWidth=1.1;
  scratchCtx.beginPath();if(typeof scratchCtx.roundRect==='function')scratchCtx.roundRect(10,10,w-20,h-20,[Math.min(140,w*.28),Math.min(140,w*.28),20,20]);else scratchCtx.rect(10,10,w-20,h-20);scratchCtx.stroke();
  const floralWidth=Math.min(w*.55,h*.67);
  drawBotanical(bouquet,-floralWidth*.15,h*.2,floralWidth);
  drawBotanical(bouquet,w-floralWidth*.85,h*.25,floralWidth,true);
  if(singleLily.complete&&singleLily.naturalWidth){
    scratchCtx.save();scratchCtx.globalAlpha=.18;drawBotanical(singleLily,w*.36,h*.16,w*.28);scratchCtx.restore();
  }
  points.forEach(erasePoint);
  scratchCanvas.classList.add('is-ready');
}
function trackCoverage(point){
  const {w,h}=scratchSize,r=Math.min(w,h)*brushFactor;
  for(let y=0;y<gridSize;y++)for(let x=0;x<gridSize;x++){
    if(Math.hypot((x+.5)*w/gridSize-point.x*w,(y+.5)*h/gridSize-point.y*h)<=r)paintedCells.add(y*gridSize+x);
  }
}
function moveScratchFlower(point){
  scratchFlower.style.left=(point.x*100)+'%';scratchFlower.style.top=(point.y*100)+'%';
}
function scratchAt(event){
  if(dateRevealed||!scratchCtx||!scratchSize.w)return;
  const rect=scratchCanvas.getBoundingClientRect();
  const point={x:Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width)),y:Math.min(1,Math.max(0,(event.clientY-rect.top)/rect.height))};
  const previous=lastScratch||point;
  const distance=Math.hypot((point.x-previous.x)*scratchSize.w,(point.y-previous.y)*scratchSize.h);
  const steps=Math.max(1,Math.ceil(distance/(Math.min(scratchSize.w,scratchSize.h)*brushFactor*.45)));
  for(let i=1;i<=steps;i++){
    const sample={x:previous.x+(point.x-previous.x)*i/steps,y:previous.y+(point.y-previous.y)*i/steps};
    points.push(sample);erasePoint(sample);trackCoverage(sample);
  }
  lastScratch=point;moveScratchFlower(point);
  dateReveal.classList.add('is-scratching');
  const coverage=paintedCells.size/(gridSize*gridSize);
  scratchProgress.style.width=Math.min(100,coverage/revealThreshold*100)+'%';
  if(coverage>=revealThreshold)revealWeddingDate(false);
}
function finishDateReveal(focusDate){
  dateReveal.classList.add('is-revealed');
  scratchHint.hidden=true;dateButton.hidden=true;scratchSuccess.hidden=false;
  if(focusDate)$('#dateContent').focus({preventScroll:true});
}
function revealWeddingDate(focusDate=false){
  if(dateRevealed)return;
  dateRevealed=true;activePointer=null;document.body.classList.remove('scratch-dragging');dateButton.setAttribute('aria-expanded','true');
  scratchProgress.style.width='100%';dateReveal.classList.add('revealing');
  if(!canAnimate||reduced.matches){finishDateReveal(focusDate);return}
  gsap.timeline({onComplete:()=>finishDateReveal(focusDate)})
    .to(scratchPrompt,{autoAlpha:0,duration:.25},0)
    .to(scratchCanvas,{autoAlpha:0,scale:1.025,duration:.75,ease:'power2.out'},0)
    .to(scratchFlower,{left:'88%',top:'20%',rotation:30,scale:.68,autoAlpha:0,duration:.8,ease:'power2.inOut'},0)
    .fromTo('.date-botanical-left',{xPercent:23,rotation:8},{xPercent:0,rotation:0,duration:1.05,ease:'power3.out'},.22)
    .fromTo('.date-botanical-right',{xPercent:-23,rotation:184},{xPercent:0,rotation:180,duration:1.05,ease:'power3.out'},.22)
    .fromTo('.date-number',{scale:.87,opacity:.3},{scale:1,opacity:1,duration:.65,ease:'power2.out'},.35);
  confettiBurst(16);
}
function stopScratch(event){
  if(event.pointerId!==activePointer)return;
  activePointer=null;lastScratch=null;document.body.classList.remove('scratch-dragging');
}
scratchCanvas.addEventListener('pointerdown',event=>{
  if(dateRevealed||!scratchCtx||activePointer!==null)return;
  if(event.pointerType==='mouse'&&event.button!==0)return;
  event.preventDefault();activePointer=event.pointerId;lastScratch=null;document.body.classList.add('scratch-dragging');
  scratchCanvas.setPointerCapture(event.pointerId);scratchAt(event);
});
scratchCanvas.addEventListener('pointermove',event=>{
  if(event.pointerId!==activePointer)return;
  event.preventDefault();scratchAt(event);
});
['pointerup','pointercancel','lostpointercapture'].forEach(type=>scratchCanvas.addEventListener(type,stopScratch));
dateButton.addEventListener('click',()=>revealWeddingDate(true));
if(scratchCtx){
  bouquet.addEventListener('load',drawScratchCoating);singleLily.addEventListener('load',drawScratchCoating);
  bouquet.src='assets/flowers.webp';singleLily.src='assets/lily.webp';
  drawScratchCoating();
  if('ResizeObserver' in window)new ResizeObserver(drawScratchCoating).observe(dateReveal);
  else window.addEventListener('resize',drawScratchCoating);
}else{revealWeddingDate(false)}
