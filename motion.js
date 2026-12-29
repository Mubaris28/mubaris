const $=selector=>document.querySelector(selector);
const cards=[...document.querySelectorAll('.project')];
const filters=[...document.querySelectorAll('.filters button')];
const preview=$('#preview');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function select(card){
  if(card.classList.contains('active'))return;
  cards.forEach(item=>item.classList.toggle('active',item===card));
  preview.href=card.href;
  for(const tag of ['img','h3','p']){
    const copy=card.querySelector(tag).cloneNode(true);
    if(tag==='img')copy.loading='eager';
    preview.querySelector(tag).replaceWith(copy);
  }
  if(!reduced.matches)preview.querySelector('img').animate([{clipPath:'inset(0 0 85% 0)'},{clipPath:'inset(0)'}],{duration:420,easing:'ease-out'});
}
cards.forEach(card=>{
  card.onmouseenter=card.onfocus=()=>select(card);
});
filters.forEach((button,index)=>button.onclick=()=>{
  filters.forEach(el=>el.setAttribute('aria-pressed',el===button));
  cards.forEach(card=>card.hidden=!!index && +card.dataset.group!==index);
  select(cards.find(card=>!card.hidden));
});
select(cards[0]);
const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Mauritius',hour:'2-digit',minute:'2-digit'});
function clock(){$('time').textContent=localTime.format(new Date())}
clock();
setInterval(clock,10000);
let paused=reduced.matches;
const shelf=$('.shelf');
const inks=['#e6bbc0','#183d46','#d59242','#bd3221','#466b59','#6a2842','#ed592e','#202223','#b0b3ce','#827556','#263554','#e6aa46','#45405d','#b43826','#575c42'];
let current=1;
const cases=cards.map((card,i)=>{
  const item=document.createElement('div');
  item.className='case';
  item.style.setProperty('--case',inks[i]);
  item.style.setProperty('--n',i);
  const title=card.querySelector('h3').firstChild.textContent.trim();
  const number=String(i+1).padStart(2,'0');
  const button=document.createElement('button');
  button.innerHTML='<small>'+number+'</small><span>'+title+'</span><em></em>';
  button.setAttribute('aria-label','Preview '+title);
  button.onclick=()=>openCase(i,true);
  const link=card.cloneNode(false);
  link.className='cover';
  const shot=card.querySelector('img').cloneNode(true);
  shot.loading='eager';
  link.append(shot);
  link.insertAdjacentHTML('beforeend','<div><small>MM / '+number+'</small><strong>'+title+'</strong><span>Visit ↗</span></div>');
  item.append(button,link);
  shelf.append(item);
  return {item,button,link};
});
function openCase(index,focus=false){
  current=(index+cases.length)%cases.length;
  const limit=innerWidth<680?3:innerWidth<1050?8:15;
  const start=Math.min(cases.length-limit,Math.max(0,current-Math.floor(limit/2)));
  cases.forEach(({item,button,link},i)=>{
    item.hidden=i<start||i>=start+limit;
    item.classList.toggle('open',i===current);
    button.inert=i===current;
    link.inert=i!==current;
  });
  $('#count').textContent=String(current+1).padStart(2,'0')+' / 15';
  if(focus)cases[current].link.focus({preventScroll:true});
}
$('#prev').onclick=()=>openCase(current-1);
$('#next').onclick=()=>openCase(current+1);
shelf.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();openCase(current+(e.key==='ArrowRight'?1:-1),true);
  }
};
openCase(current);
addEventListener('resize',()=>openCase(current));
function controls(){
  $('#pause').textContent=paused?'▷':'Ⅱ';
  $('#pause').setAttribute('aria-label',paused?'Play motion':'Pause motion');
  $('.base b').style.animationPlayState=paused?'paused':'running';
}
$('#pause').onclick=()=>{paused=!paused;controls();scrollMotion()};
controls();

const reel=$('#work'),pin=$('.pin');
const slides=[0,1,2,3].map((index,i)=>{
  const card=cards[index], slide=card.cloneNode(false);
  slide.className='slide';
  const copy=document.createElement('div');
  for(const tag of ['small','h3','p'])copy.append(card.querySelector(tag).cloneNode(true));
  copy.querySelector('b').remove();
  copy.insertAdjacentHTML('beforeend','<strong>Visit project ↗</strong>');
  const art=card.querySelector('figure').cloneNode(true);
  art.querySelector('img').loading='eager';
  slide.append(copy,art);
  $('.slides').append(slide);
  const step=document.createElement('button');
  step.textContent='0'+(i+1);
  step.setAttribute('aria-label','Show '+copy.querySelector('h3').textContent.trim());
  step.onclick=()=>window.scrollTo({top:reel.offsetTop+(reel.offsetHeight-pin.offsetHeight)*(i+.5)/4,behavior:'smooth'});
  $('.steps').append(step);
  return {slide,art,copy,step};
});
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>n*n*(3-2*n);
function drawReel(){
  const r=reel.getBoundingClientRect(),height=pin.offsetHeight;
  if(!height||r.bottom<0||r.top>innerHeight)return;
  const raw=4*clamp(-r.top/(r.height-height)); const pos=paused?Math.min(3,Math.floor(raw))+.5:raw;
  
  slides.forEach(({slide,art,copy,step},i)=>{
    const delta=pos-i;
    const enter=i?ease(clamp((delta+.28)/.56)):1;
    const exit=i===3?0:ease(clamp((delta-.72)/.56));
    const active=Math.min(3,Math.floor(pos))===i;
    step.style.setProperty('--fill',clamp(delta));
    step.setAttribute('aria-current',String(active));
    slide.inert=!active;
    slide.style.visibility=enter===0||exit===1?'hidden':'visible';
    if(!enter||exit===1)return;
    slide.style.transform='translateY('+((1-enter-exit)*100)+'%)';
    const offset=1-enter-exit;
    art.style.transform='translateY('+(offset*-14+(0.5-delta)*5)+'%) rotateY('+(-8+delta*6)+'deg) rotateZ('+(offset*9-1.5+delta*2)+'deg) scale('+(1-.16*Math.abs(offset))+')';
    copy.style.transform='translateY('+offset*-45+'px)';
    copy.style.opacity=enter*(1-exit);
  });
}
const targets=[...document.querySelectorAll('section[id] h2,footer h2,article,.project,footer,#about,#experience')];
function scenes(){
  const vh=innerHeight;
  const bounds=targets.map(el=>el.getBoundingClientRect());
  targets.forEach((el,i)=>{
    const rect=bounds[i];
    if(rect.top>vh+150||rect.bottom< -150)return;
    const reveal=paused?1:ease(clamp((vh-rect.top)/(vh*.32)));
    const travel=paused?0:clamp(rect.top/vh);
    if(el.matches('#about,#experience')){
      el.style.clipPath='inset(0 '+(travel**4*6)+'% 0 round '+(travel**4*100)+'px)';
    }else if(el.matches('footer')){
      el.style.setProperty('--spin',(travel*45)+'deg');
    }else if(el.matches('h2')){
      el.style.transform='translateX('+((1-reveal)*-7)+'vw)';el.style.opacity=reveal;
    }else{
      el.style.opacity=.12+.88*reveal;
      el.style.setProperty('--draw',reveal);
      el.style.transform='translateX('+((1-reveal)*(i%2?24:-24))+'px)';
    }
  });
}
let pending=false;
function scrollMotion(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{
    pending=false;
    $('#progress').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')';
    const travel=paused?0:clamp(scrollY/$('.stage').offsetHeight);
    shelf.style.transform='perspective(1300px) rotateX('+travel*22+'deg) scale('+(1-travel*.15)+')';
    $('.name').style.translate='0 '+travel*85+'px';
    drawReel();
    scenes();
  });
}
addEventListener('scroll',scrollMotion,{passive:true});
addEventListener('resize',scrollMotion);
new ResizeObserver(scrollMotion).observe(document.body);
scrollMotion();


