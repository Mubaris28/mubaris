const buttons = [...document.querySelectorAll('.filters button')];
const cards = [...document.querySelectorAll('.project')];
const more = document.querySelector('#more');
function filter(group) {
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===group));
  cards.forEach((card,i)=>{
    card.hidden = group===0 ? i>=6 : group!==3 && Number(card.dataset.group)!==group;
  });
  more.hidden = group!==0;
}
buttons.forEach((button,i)=>button.onclick=()=>filter(i));
more.onclick=()=>{filter(3);cards[6].focus()};
filter(0);
const localTime = new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Mauritius',hour:'2-digit',minute:'2-digit'});
function updateClock(){document.querySelector('time').textContent=localTime.format(new Date())}
updateClock();
setInterval(updateClock,10000);
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('reveal');
    observer.unobserve(entry.target);
  }
});
document.querySelectorAll('h2,article,.project,footer').forEach(el=>observer.observe(el));
const progress=document.querySelector('#progress');
const portrait=document.querySelector('.crop');
function scrollMotion(){
  progress.style.transform='scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')';
  portrait.style.setProperty('--shift',Math.min(scrollY*.06,portrait.clientHeight*.055)+'px');
}
addEventListener('scroll',scrollMotion,{passive:true});
new ResizeObserver(scrollMotion).observe(document.body);
scrollMotion();
