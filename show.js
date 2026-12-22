'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const movie = $('#movie'), start = $('#start'), book = $('#reader');
const header = $('#nav'), menu = $('#menu');
const links = $$('nav a'), sections = links.map(link => $(link.hash));
function navigation() {
  header.classList.toggle('solid', scrollY > 30);
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .43);
  links.forEach((link, i) => {
    link.classList.toggle('active', i === current);
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function showMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}
menu.onclick = () => showMenu(!header.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false) });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) { showMenu(false); menu.focus() }
});
addEventListener('scroll', navigation, {passive:true});
addEventListener('resize', () => { if (innerWidth > 900) showMenu(false); navigation() });
navigation();

// Six complete calendar months, June through November 2026 (KST).
const metrics = {
  users: {label: '월간 웹 활성 사용자 수 (명) · Google Analytics 4', values: [1473,8449,11853,22483,40770,46914]},
  characters: {label: '월별 캐릭터 신규 등록 수 (개) · 젠툰', values: [484,2463,5773,11060,20806,19385]},
  images: {label: '월별 AI 이미지 생성 완료 수 (건) · 젠툰', values: [2734,12216,26209,45563,92458,84307]}
};
const switches = $$('.charts button');
switches.forEach(button => button.onclick = () => {
  const {label, values} = metrics[button.dataset.stat];
  switches.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
  $('.bars').setAttribute('aria-label', label);
  $$('.bars li').forEach((bar, i) => {
    bar.style.setProperty('--h', (100*values[i]/Math.max(...values)) + '%');
    bar.querySelector('b').textContent = values[i].toLocaleString('ko-KR');
  });
  $('.chart-unit').textContent = label;
});
function revealBasis() {
  if (location.hash === '#basis') $('#basis').open = true;
}
$('.numbers a').addEventListener('click', () => $('#basis').open = true);
addEventListener('hashchange', revealBasis);
revealBasis();

let notice;
$('#copy').onclick = async () => {
  const email = $('#copy').textContent.trim();
  clearTimeout(notice);
  try {
    await navigator.clipboard.writeText(email);
    $('#status').textContent = '이메일 주소를 복사했습니다.';
  } catch {
    const selection = getSelection(), range = document.createRange();
    range.selectNodeContents($('#copy'));
    selection.removeAllRanges(); selection.addRange(range);
    $('#status').textContent = '선택한 이메일 주소를 복사해 주세요.';
  }
  notice = setTimeout(() => { $('#status').textContent = '' }, 4000);
};

movie.controls = false;
function playFilm() {
  movie.controls = true;
  start.hidden = true;
  movie.play().catch(() => { if (movie.paused) start.hidden = false });
}
start.onclick = playFilm;
movie.onplaying = () => start.hidden = true;
movie.onended = () => { movie.controls = false; start.hidden = false };
function chooseMovie(mode) {
  const short = mode === 'short';
  $$('[data-version]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.version === mode)));
  movie.pause();
  movie.src = 'media/' + mode + '.mp4';
  movie.setAttribute('aria-label','웹툰 제작 영상 ' + (short ? '요약본' : '전체'));
  movie.querySelectorAll('track').forEach(n => n.remove());
  const track = document.createElement('track');
  track.kind = 'captions'; track.label = '한국어'; track.srclang = 'ko'; track.src = 'media/' + mode + '.vtt';
  movie.append(track);
  movie.load();
  playFilm();
}
$$('[data-version]').forEach(button => button.onclick = () => chooseMovie(button.dataset.version));
$('#watch').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState(null,'','#studio');
  movie.scrollIntoView({block:'center',behavior:'instant'});
  playFilm();
});
new IntersectionObserver(entries => {
  if (!entries.at(-1).isIntersecting && !movie.paused && !document.fullscreenElement && !movie.webkitDisplayingFullscreen) movie.pause();
}).observe(movie);
// Keep the standalone episode intact. Only adapt its two shelf links while presenting.
const openBook=$('#openbook');
function closeReader(seeGoods=false){
  if(!book.open)return;
  book.close();
  book.querySelector('iframe')?.remove();
  if(seeGoods)$('#goods').scrollIntoView({block:'start'});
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
        const label=i?'굿즈 제휴 보기':'소개 페이지로 돌아가기';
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
