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
const canvas=$('canvas'),ctx=canvas.getContext('2d');
let w,h,ink,t=0,x=0,y=0,tx=0,ty=0,last=0,paused=reduced.matches,frame;
const {sin,cos,PI}=Math;
function size(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  const ratio=Math.min(devicePixelRatio,1.5);
  canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.scale(ratio,ratio);
  ink=ctx.createLinearGradient(0,h,w,0);
  ['#ffa080','#f6afde','#9881ff','#4856dd','#6954c4','#a6a2ff','#ffc0ad','#fa7159'].forEach((color,i)=>ink.addColorStop(i/7,color));
  draw();
}
// Each strand follows a different section through the twisting surface.
function draw(){
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=ink;
  const a=t+x*.75,scroll=scrollY/h;
  const narrow=w<800;
  for(let j=0;j<340;j++){
    const v=j/339-.5;
    ctx.beginPath();
    ctx.lineWidth=j%7===0?1.25:.72;
    ctx.globalAlpha=(.17+.28*Math.pow(cos(v*10+a),2))*(j%7===0?1.55:1);
    for(let k=0;k<=125;k++){
      const u=k/125;
      const phase=u*PI*2;
      const twist=phase*1.47+a*.8+v*1.7;
      const center=.89-.79*u+.125*sin(phase*1.55+a*.44-1.4)+.055*sin(phase*2.2-a*.73)+y*.14+scroll*.18;
      const py=center+v*(.22+.23*cos(twist))+.078*sin(twist+v*3)+.06*sin(v*6+phase+a)*cos(phase);
      const px=u+sin(phase*.5)*v*.19*cos(twist);
      ctx.lineTo(px*w,(narrow?(py-.5)*1.12+.5:py)*h);
    }
    ctx.stroke();
  }
}
function loop(now){
  if(!paused && scrollY<h && now-last>32){
    t+=Math.min(now-last,60)*.00045;
    last=now;x+=(tx-x)*.08;y+=(ty-y)*.08;
    draw();
  }
  frame=requestAnimationFrame(loop);
}
$('.stage').onpointermove=e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5};
function controls(){
  $('#pause').textContent=paused?'▷':'Ⅱ';
  $('#pause').setAttribute('aria-label',paused?'Play motion':'Pause motion');
  $('.base b').style.animationPlayState=paused?'paused':'running';
}
$('#pause').onclick=()=>{paused=!paused;controls();scrollMotion()};
controls();
size();
addEventListener('resize',size);
frame=requestAnimationFrame(loop);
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
const targets=[...document.querySelectorAll('section[id] h2,footer h2,article,.photo,.project,footer,#about,#experience')];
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
    }else if(el.matches('.photo')){
      el.style.clipPath='inset(0 0 '+(1-reveal)*100+'% 0)';
      el.style.rotate=(-travel*5)+'deg';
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
    $('.name').style.transform='translate(-50%, -50%) translateY('+(paused?0:Math.min(h,scrollY)*.23)+'px) scale('+(paused?1:1-.22*clamp(scrollY/h))+')';
    drawReel();
    scenes();
  });
}
addEventListener('scroll',scrollMotion,{passive:true});
addEventListener('resize',scrollMotion);
new ResizeObserver(scrollMotion).observe(document.body);
scrollMotion();


