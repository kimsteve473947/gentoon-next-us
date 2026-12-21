'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const movie=$('#movie'),start=$('#start'),book=$('#reader');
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
// Keep the standalone episode intact. Only adapt its two shelf links while presenting.
const openBook=$('#openbook');
function closeReader(continueTalk=false){
  if(!book.open)return;
  book.close();
  book.querySelector('iframe')?.remove();
  if(continueTalk)$('#plan').scrollIntoView({block:'start'});
}
$('#closebook').onclick=()=>closeReader();
book.addEventListener('cancel',e=>{e.preventDefault();closeReader()});
openBook.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(book.open)return;
  movie.pause();
  const frame=document.createElement('iframe');
  frame.title='세 번이면 나야 · 젠툰 심리 공포 단편';
  frame.allow='autoplay';
  book.classList.add('busy');
  book.showModal();
  frame.addEventListener('load',()=>{
    const doc=frame.contentDocument;
    if(!doc||!book.open)return;
    const prepare=()=>{
      const links=doc.querySelectorAll('a[href$="#horror"]');
      if(links.length!==2||!doc.querySelector('main figure'))return false;
      links.forEach((link,i)=>{
        const label=i?'발표 이어보기':'발표로 돌아가기';
        link.setAttribute('aria-label',label);
        link.setAttribute('title',label);
        if(i)link.textContent=label;
        link.addEventListener('click',event=>{event.preventDefault();closeReader(i===1)});
      });
      doc.addEventListener('keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();closeReader()}
      });
      book.classList.remove('busy');
      frame.focus({preventScroll:true});
      return true;
    };
    if(!prepare()){
      const ready=new MutationObserver(()=>{if(prepare())ready.disconnect()});
      ready.observe(doc.body,{childList:true,subtree:true});
    }
  });
  frame.src=openBook.href;
  book.appendChild(frame);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()});

movie.addEventListener('play',()=>{
 if(!document.fullscreenElement&&!movie.webkitDisplayingFullscreen){
  const r=movie.getBoundingClientRect();
  if(r.bottom>innerHeight||r.top<70)window.scrollBy({top:r.top+(r.height-innerHeight-70)/2,behavior:reduced?'instant':'smooth'})
 }
});
