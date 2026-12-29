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
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('reveal');
    observer.unobserve(entry.target);
  }
});
document.querySelectorAll('h2,article,.photo').forEach(el=>observer.observe(el));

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
$('#pause').onclick=()=>{paused=!paused;controls()};
controls();
size();
addEventListener('resize',size);
frame=requestAnimationFrame(loop);
function scrollMotion(){
  $('#progress').style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')';
  $('.name').style.marginTop=paused?'0':Math.min(h,scrollY)*.25+'px';
}
addEventListener('scroll',scrollMotion,{passive:true});
scrollMotion();
