export const actions = String.raw`;(()=>{const q=s=>document.querySelector(s);function check(){document.body.classList.toggle('midway',q('#hero').getBoundingClientRect().bottom<80&&q('#company').getBoundingClientRect().top>innerHeight-64);document.body.classList.toggle('inForm',q('#cta').getBoundingClientRect().top<innerHeight&&q('#cta').getBoundingClientRect().bottom>0)}addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();})();
;(()=>{
const box=document.querySelector('#process .gcards'), rows=[...box.querySelectorAll('article')], rail=document.createElement('div');
rail.className='rail';rail.setAttribute('aria-hidden','true');rail.innerHTML='<i></i>';box.append(rail);
const mobile=matchMedia('(max-width:768px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let tick=0;
function update(){
 tick=0;
 const base=box.getBoundingClientRect().top;
 const points=rows.map(r=>{const b=r.getBoundingClientRect();return b.top-base+(mobile.matches?36:b.height/2)});
 const start=points[0],len=points.at(-1)-start,limit=innerHeight*(mobile.matches?.68:.65)-base;
 rail.style.top=start+'px';rail.style.height=len+'px';
 rail.style.setProperty('--fill',reduce.matches?1:Math.max(0,Math.min(1,(limit-start)/len)));
 rows.forEach((r,i)=>{r.classList.toggle('lit',reduce.matches||points[i]<=limit);if(reduce.matches||points[i]+base<=innerHeight*.88)r.classList.add('shown')});
 box.classList.add('ready')
}
function queue(){if(!tick)tick=requestAnimationFrame(update)}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);reduce.addEventListener('change',queue);new ResizeObserver(queue).observe(box);update()
})();

;(()=>{
 const btn=document.getElementById('expandWork'),list=document.getElementById('worklist'),mobile=matchMedia('(max-width:767px)');
 function sync(){
   const open=list.classList.contains('all'), n=list.children.length-(mobile.matches?3:6);
   btn.hidden=n<=0;
   btn.textContent=open?'프로젝트 접기 −':'프로젝트 '+n+'개 더 보기 ＋';
   btn.setAttribute('aria-expanded',String(open))
 }
 btn.onclick=()=>{const open=list.classList.toggle('all');sync();if(open)list.children[mobile.matches?3:6]?.focus({preventScroll:true});else btn.scrollIntoView({block:'center'})};
 mobile.addEventListener('change',sync);sync();

const picks=[...document.querySelectorAll('.goals input')];
picks.forEach((x,i)=>x.addEventListener('change',()=>{if(x.checked){if(i===3)picks.slice(0,3).forEach(y=>y.checked=false);else picks[3].checked=false}}));

 // The existing contact handler reads the description synchronously before awaiting the request.
 const form=document.getElementById('contactForm'), desc=form.querySelector('#project');
 form.addEventListener('submit',()=>{
   const choices=picks.filter(el=>el.checked).map(el=>el.value);
   if(!choices.length)return;
   const original=desc.value;
   desc.value='[상담 관심사] '+choices.join(', ')+'\n'+original;
   queueMicrotask(()=>{desc.value=original});
 });
})();`;
