'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const movie=$('#movie'),start=$('#start'),book=$('#reader'),view=$('.viewport'),pages=$('#pages');
const navlinks=$$('nav a'),chapters=navlinks.map(a=>$(a.hash));
function progress(){
  $('#nav').classList.toggle('solid',window.scrollY>45);
  $('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
  const pos=chapters.map(c=>c.getBoundingClientRect().top<=innerHeight*.42).lastIndexOf(true);
  navlinks.forEach((a,i)=>a.classList.toggle('active',i===pos))
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
const expand=$('#expand');
if(!document.fullscreenEnabled)expand.remove();
else expand.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>{expand.title=document.fullscreenElement?'전체 화면 닫기':'전체 화면으로 보기';expand.setAttribute('aria-label',expand.title)});
function playFilm(){start.hidden=true;movie.play().catch(()=>{if(movie.paused)start.hidden=false})}
start.onclick=playFilm;
movie.onplaying=()=>start.hidden=true;
movie.onended=()=>start.hidden=false;
const selectMovie=mode=>{
  const short=mode==='short';
  $$('.picks button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.version===mode)));
  movie.pause();movie.src='media/'+mode+'.mp4';movie.setAttribute('aria-label','웹툰 제작 영상 '+(short?'요약본':'전체'));
  movie.querySelectorAll('track').forEach(n=>n.remove());
  const t=document.createElement('track');t.kind='captions';t.label='한국어';t.srclang='ko';t.src='media/'+mode+'.vtt';movie.append(t);
  movie.load();start.hidden=false
};
$$('.picks button').forEach(b=>b.onclick=()=>{selectMovie(b.dataset.version);playFilm()});
new IntersectionObserver(es=>{if(!es[0].isIntersecting&&!movie.paused&&!document.fullscreenElement)movie.pause()},{threshold:0}).observe(movie);
const intro='젠툰 김중휘 대표님을 소개합니다. 젠툰은 AI 펫과 함께 웹툰을 만드는 스튜디오를 개발하고 있고, 웹소설을 웹툰으로 연재하고 작품 속 캐릭터를 굿즈로 선보이려 합니다. 웹소설 판권과 상품화 계약을 다뤄 본 변호사나 IP 사업 담당자, 또는 레드프린팅·위블링의 주문 연동 담당자를 찾고 계십니다. 관련 경험을 나눠 주시거나 담당자를 연결해 주실 수 있을까요?\n\n영상과 웹툰 체험  https://kimsteve473947.github.io/gentoon-next-us/';
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(intro);$('#copied').textContent='소개 문구와 페이지 주소를 복사했습니다.'}
  catch{const t=$('#message');t.hidden=false;t.value=intro;t.focus();t.select();$('#copied').textContent='아래 문구를 복사해 주세요.'}
};
let ac,ambient,on=false,stage=0,sounded=new Set(),observer;
function tone(hz,duration,vol,delay=0,end=hz){
  if(!on||!ac)return;
  const osc=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
  osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(g).connect(ac.destination);osc.start(at);osc.stop(at+duration+.01)
}
function ring(){for(let i=0;i<7;i++){tone(820,.19,.05,i*.097);tone(1175,.19,.026,i*.097)}}
function hush(){on=false;if(ac){ac.close().catch(()=>{});ac=null}$('#sound').textContent='소리 켜기';$('#sound').setAttribute('aria-pressed','false')}
$('#sound').onclick=async()=>{
  if(on){hush();return}
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
    on=true;$('#sound').textContent='소리 끄기';$('#sound').setAttribute('aria-pressed','true');
    const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),out=buf.getChannelData(0);
    for(let k=0;k<out.length;k++)out[k]=(Math.random()*2-1)*.065;
    ambient=ac.createBufferSource();ambient.buffer=buf;ambient.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1750;ambient.connect(f).connect(ac.destination);ambient.start();
    if(stage===3)ring();else tone(345,.29,.042,0,293)
  }catch{hush();$('#sound').textContent='소리 재시도'}
};
const impact=new Audio('media/impact.mp3');impact.volume=.29;
function cue(n){
  if(!on||sounded.has(n))return;sounded.add(n);
  if(n===3){ring();setTimeout(()=>{if(on&&stage===3)ring()},1650)}
  if(n===7||n===9||n===10){tone(88,1.2,.15,0,32);tone(80,.42,.11,.29,42)}
  if(n===10)impact.play().catch(()=>{})
}
function layer(parent,kind,box,src,txt){
 const el=document.createElement(src?'img':'div');el.className='layer '+kind;
 if(src){el.src=src;el.alt=''}else if(txt)el.textContent=txt;
 const [x,y,w,h]=box;el.style.cssText='left:'+x/2.3+'%;top:'+y/2.3+'cqw;width:'+w/2.3+'%;height:'+h/2.3+'cqw';parent.append(el);return el
}
function cut(n){
 const c=SCENES[n-1],panel=document.createElement('section');panel.className='cut '+c.motion;panel.dataset.cut=n;
 panel.style.height=c.height/2.3+'cqw';panel.style.setProperty('--entry',n===2?'-7%':'7%');
 panel.setAttribute('aria-label',n+'컷');
 if(n===1){let title=document.createElement('p');title.className='readerTitle';title.innerHTML='비 오는<br>밤의 전화';panel.append(title)}
 const fx=e=>layer(panel,'effect',e.box,e.src);
 c.effects.filter(e=>e.src.includes('flash-hole')).forEach(fx);
 const holder=layer(panel,'artwork',c.art),image=new Image();image.alt=c.desc;image.src=c.src;holder.append(image);
 c.effects.filter(e=>!e.src.includes('flash-hole')).forEach(fx);
 const dialog=document.createElement('div');dialog.className='speech';panel.append(dialog);
 dialog.style.setProperty('--pivot',(c.bubble[0]+c.bubble[2]/2)/2.3+'% '+(c.bubble[1]+c.bubble[3]/2)/2.3+'cqw');
 layer(dialog,'balloon',c.bubble,c.shape);
 const text=layer(dialog,'words',c.letter,null,c.text);text.style.fontSize=c.size/2.3+'cqw';
 (c.sound||[]).forEach(s=>{const t=layer(panel,'words bang',s.box,null,s.text);t.style.fontSize=s.size/2.3+'cqw';t.style.transform='rotate('+s.angle+'deg)'});
 pages.append(panel);observer.observe(panel);return panel
}
function updateRead(){
 $('#reading').style.transform='scaleX('+Math.min(1,view.scrollTop/Math.max(1,view.scrollHeight-view.clientHeight))+')';
 const list=$$('.cut');let current=list[0];
 list.forEach(item=>{if(item.getBoundingClientRect().top<innerHeight*.49)current=item});
 if(current)$('#num').textContent=current.dataset.cut.padStart(2,'0')
}
view.addEventListener('scroll',updateRead,{passive:true});
function batch(from,to){
 stage=to;
 let first;for(let i=from;i<=to;i++){const p=cut(i);if(!first)first=p}
 const gate=document.createElement('div');gate.className='gate';pages.append(gate);
 if(to<10){
   const go=document.createElement('button');go.innerHTML='<i class="pulse"></i>'+(to===3?'전화 받기':'뒤돌아보기');gate.append(go);
   go.onclick=()=>{
     if(to===3){tone(226,.12,.07,0,92);tone(410,.08,.04,.08,134)}else tone(78,1,.16,0,36);
     gate.remove();const next=to===3?batch(4,9):batch(10,10);next.tabIndex=-1;next.focus({preventScroll:true});
     view.scrollTo({top:view.scrollTop+next.getBoundingClientRect().top-view.getBoundingClientRect().top,behavior:reduced?'instant':'smooth'});
   }
 }else{
   gate.classList.add('last');gate.innerHTML='<button>발표로 돌아가기</button><button>처음부터 다시 읽기</button>';
   gate.firstElementChild.onclick=()=>{book.close();document.querySelector('#plan').scrollIntoView()};
   gate.lastElementChild.onclick=reset
 }
 updateRead();return first
}
function reset(){
 sounded.clear();if(observer)observer.disconnect();pages.replaceChildren();view.scrollTop=0;
 observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('lit');cue(Number(e.target.dataset.cut));observer.unobserve(e.target)}
 }),{root:view,rootMargin:'0px 0px -18% 0px',threshold:0});
 batch(1,3);view.focus({preventScroll:true})
}
$('#openbook').onclick=()=>{movie.pause();book.showModal();reset()};
$('#closebook').onclick=()=>book.close();
book.onclose=()=>{hush();observer?.disconnect();impact.pause();pages.replaceChildren()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on)hush();movie.pause()}});
movie.addEventListener('play',()=>{
 if(!document.fullscreenElement&&!movie.webkitDisplayingFullscreen){
  const r=movie.getBoundingClientRect();
  if(r.bottom>innerHeight||r.top<70)window.scrollBy({top:r.top+(r.height-innerHeight-70)/2,behavior:reduced?'instant':'smooth'})
 }
});
