(() => {
'use strict';
const host=document.getElementById('wdp-moa-local');
if(!host)return;
const grip=host.querySelector('.moa-grip'), tip=host.querySelector('.moa-tip'), base=new URL('.',document.currentScript.src);
const products=[
 {label:'웹사이트나 웹 서비스',question:'누가 방문해서 어떤 일을 할 수 있으면 좋겠어요? 이미 운영 중이라면 바꾸고 싶은 점을 알려주세요.',sample:'예: 고객이 웹사이트에서 수업을 예약할 수 있으면 좋겠어요.',heading:'웹사이트 또는 웹 서비스'},
 {label:'모바일 앱',question:'앱을 쓰는 사람이 휴대폰에서 어떤 일을 할 수 있으면 좋겠어요? 기존 앱에서 바꾸고 싶은 점도 좋아요.',sample:'예: 현장 직원이 앱에서 작업 사진을 찍고 바로 올릴 수 있으면 좋겠어요.',heading:'모바일 앱'},
 {label:'사내 업무 시스템',question:'팀에서 어떤 일을 더 쉽게 하고 싶으세요? 지금 쓰는 시스템에서 불편한 점을 알려주셔도 좋아요.',sample:'예: 카톡으로 받은 주문을 엑셀에 다시 옮기지 않아도 되면 좋겠어요.',heading:'사내 업무 시스템'},
 {label:'원하는 걸 직접 설명할게요',question:'누가 쓰는 제품이고, 그 제품으로 어떤 일을 할 수 있으면 좋을까요?',sample:'예) 의료 소모품을 수/발주 할 수 있는 앱을 만들고 싶어요.',heading:'만들고 싶은 프로덕트'},
 {label:'아직 어떤 형태가 좋을지 모르겠어요',question:'괜찮아요. 만들고 싶은 형태 대신, 누가 어떤 일을 더 쉽게 할 수 있으면 좋을지 알려주세요.',sample:'예: 고객이 전화하지 않아도 주문 진행 상황을 확인할 수 있으면 좋겠어요.',heading:'해결하고 싶은 문제'}
];
const panel=document.createElement('section');
panel.className='moa-conversation';panel.id='moa-conversation';panel.hidden=true;
panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','moa-chat-title');
panel.innerHTML='<header class="mc-head"><h2 class="mc-sr" id="moa-chat-title">모아에게 이야기하기</h2><div class="mc-character"><div class="mc-mascot" aria-hidden="true"><img alt=""><span class="mc-dots"><i></i><i></i><i></i></span></div><span class="mc-character-state" role="status"></span></div><button class="mc-close" type="button" aria-label="상담창 닫기"><img src="/moa-development/wds-close.svg" alt=""></button></header><div class="mc-scroll"><div class="mc-log" aria-label="모아와 나눈 이야기"></div><div class="mc-choice"></div><div class="mc-actions"></div></div><footer class="mc-footer"></footer>';
host.append(panel);
grip.setAttribute('aria-controls',panel.id);grip.setAttribute('aria-expanded','false');
const q=s=>panel.querySelector(s),log=q('.mc-log'),choices=q('.mc-choice'),actions=q('.mc-actions'),footer=q('.mc-footer'),scroll=q('.mc-scroll'),closeBtn=q('.mc-close'),mascot=q('.mc-mascot');
q('.mc-mascot img').src=new URL('moa-header.png',base).href;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const original=document.getElementById('contactForm');
let pending=-1,branch=-1,step=1,draft='',answer='',summary='',busy=false,consumed=false,editing=false;
let previousSeed = '';
const animatedLines=new Set();
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
function reveal(el,label,key){
 if(animatedLines.has(key)||reduced.matches||(panel.hidden&&animatedLines.size)){
  animatedLines.add(key);el.textContent=label;return;
 }
 animatedLines.add(key);
 const tokens=segmenter?Array.from(segmenter.segment(label),x=>x.segment):Array.from(label);
 const count=tokens.filter(x=>!/^\s+$/.test(x)).length;
 if(!count){el.textContent=label;return;}
 const interval=Math.min(26,1050/Math.max(1,count-1));
 const accessible=document.createElement('span');accessible.className='mc-sr mc-reveal-source';accessible.textContent=label;
 const visual=document.createElement('span');visual.className='mc-reveal-visual';visual.setAttribute('aria-hidden','true');
 let i=0,last=null;
 for(const token of tokens){
  if(/^\s+$/.test(token)){visual.append(token);continue;}
  const char=document.createElement('span');char.className='mc-reveal-char';char.textContent=token;
  char.style.setProperty('--mc-delay',Math.round(i++*interval)+'ms');visual.append(char);last=char;
 }
 el.append(accessible,visual);
 last?.addEventListener('animationend',()=>{el.textContent=label;},{once:true});
}
const line=(label,cls)=>{
 const p=document.createElement('p');p.className='mc-bubble '+cls;
 if(cls==='moa')reveal(p,label,'moa:'+label);else p.textContent=label;
 log.append(p);
};
const button=(label,cb,where=actions,kind='plain')=>{const b=document.createElement('button');b.type='button';b.className='mc-button '+kind;b.textContent=label;b.addEventListener('click',cb);where.append(b);return b;};
function field(label,value,placeholder,update,where,multiline=false){
 const l=document.createElement('label');l.className='mc-label';l.textContent=label;
 const el=document.createElement(multiline?'textarea':'input');
 if(multiline)el.rows=3;else el.type='text';
 el.value=value;el.placeholder=placeholder;el.maxLength=700;if(update)el.addEventListener('input',()=>update(el.value));
 l.append(el);where.append(l);return el;
}
const answerLimit=300;
function sizeAnswer(input){
 if(!input||!input.offsetWidth)return;
 input.style.height='0px';
 input.style.height=input.scrollHeight+'px';
}
function answerField(update){
 const wrap=document.createElement('div');wrap.className='mc-answer';
 const input=field('프로젝트 설명',draft,products[branch].sample,null,wrap,true);
 const onInput=(event)=>{
   if(event.isComposing)return;
   if(input.value.length>answerLimit)input.value=input.value.slice(0,answerLimit).replace(/[\uD800-\uDBFF]$/, '');
   draft=input.value;
   count.textContent=draft.length+' / '+answerLimit;
   sizeAnswer(input);
   update(draft);
 };
 input.addEventListener('input',onInput);
 input.addEventListener('compositionend',onInput);
 input.className='mc-response';input.rows=2;input.maxLength=answerLimit;
 const note=document.createElement('div');note.className='mc-answer-support';
 const count=document.createElement('span');count.id='moa-answer-count';count.textContent=draft.length+' / '+answerLimit;
 input.setAttribute('aria-describedby',count.id);
 note.append(count);wrap.append(note);choices.append(wrap);
 return input;
}
function draw({end=false}={}){
 const prev=scroll.scrollTop;
 log.replaceChildren();choices.replaceChildren();actions.replaceChildren();footer.replaceChildren();
 panel.dataset.step=String(step);panel.dataset.phase=step===2?'result':branch<0?'choose':busy?'busy':'describe';
 q('.mc-character-state').textContent=busy?'내용을 정리하고 있어요':step===2?'내용을 확인해 주세요':branch<0?'첫 번째 질문에 답변해 주세요':'구상 중인 프로젝트를 설명해 주세요';
 mascot.dataset.mood=busy?'thinking':step===1?'waiting':step===2?'ready':'idle';
 if(step<3){
  line('아직 생각이 정리되지 않았어도 괜찮아요.\n어떤 프로젝트를 구상하고 계신가요?','moa');
  if(branch>=0){line(products[branch].label,'you');line(products[branch].question,'moa');}
  if(answer)line(answer,'you');
 }
 if(step===1&&!busy)button('바로 상담 신청',startIntake,footer,'plain');
 if(step===1&&branch<0){
   const group=document.createElement('fieldset');group.className='mc-radio-list';
   const legend=document.createElement('legend');legend.className='mc-sr';legend.textContent='어떤 프로젝트를 구상하고 계신가요?';group.append(legend);
   const next=button('다음',()=>{if(pending>=0){branch=pending;draw({end:true});q('.mc-response')?.focus({preventScroll:true});}},actions,'primary');next.hidden=pending<0;
   products.forEach((item,i)=>{
     const row=document.createElement('label');row.className='mc-radio';
     const option=document.createElement('input');option.type='radio';option.name='moa-project';option.value=String(i);option.checked=i===pending;
     const mark=document.createElement('span');mark.className='mc-radio-mark';mark.setAttribute('aria-hidden','true');
     row.append(option,mark,document.createTextNode(item.label));group.append(row);
     option.addEventListener('change',()=>{pending=i;next.hidden=false;});
   });choices.append(group);
 }else if(step===1&&!busy){
   const input=answerField(v=>{next.disabled=!v.trim();});
   const goBack=(reset)=>{if(reset)pending=-1;branch=-1;draw();(q('.mc-radio input:checked')||q('.mc-radio input'))?.focus({preventScroll:true});};
   button('이전',()=>goBack(false),actions,'back');
   button('다시 선택하기',()=>goBack(true),actions,'outline');
   const next=button('내용 정리하기',arrange,actions,'primary');next.disabled=!input.value.trim();
 }else if(busy){
   line('말씀해 주신 내용을 정리하고 있어요.','moa');
 }else if(step===2){
   line('이렇게 이해했어요. 상담 전에 원하는 대로 고칠 수 있어요.','moa');
   if(editing)field('프로젝트 설명',summary,'',v=>{summary=v;},choices,true);
   else {const card=document.createElement('div');card.className='mc-summary';reveal(card,summary,'summary');choices.append(card);}
   button(editing?'수정 완료':'내용 수정',()=>{editing=!editing;draw({end:true});if(editing)q('textarea')?.focus({preventScroll:true});},actions,'outline');
   button('상담 신청 계속하기',startIntake,actions,'primary');
 }
 place();sizeAnswer(q('.mc-response'));scroll.scrollTop=end?scroll.scrollHeight:prev;
}
function arrange(){
 if(busy||consumed||!draft.trim())return;
 consumed=true;busy=true;answer=draft.trim();draw({end:true});
 setTimeout(()=>{
  summary=products[branch].heading+'\n'+answer;busy=false;step=2;draw({end:true});
  if(!panel.hidden)q('.primary')?.focus({preventScroll:true});
 },700);
}
function startIntake() {
  if (busy || !original) return;
  const project = original.querySelector('#project');
  const seed = (step === 2 ? summary : draft).trim();
  if (seed && (!project.value.trim() || project.value === previousSeed)) {
    project.value = seed;
    previousSeed = seed;
    project.dispatchEvent(new Event('input', { bubbles: true }));
  }
  hide(false);
  original.querySelector('#company').focus({ preventScroll: true });
  document.getElementById('cta').scrollIntoView({ block: 'start' });
}
let placement='', placeFrame=0;
function schedulePlace(){
 if(panel.hidden||placeFrame)return;
 placeFrame=requestAnimationFrame(()=>{placeFrame=0;place();});
}
function place(){
 if(panel.hidden)return;
 const v=window.visualViewport,g=grip.getBoundingClientRect();
 const bx=v?.offsetLeft??0,by=v?.offsetTop??0,w=v?.width??innerWidth,h=v?.height??innerHeight;
 const margin=w<600?12:16, gap=5, pw=Math.max(1,Math.min(420,w-2*margin));
 const l=bx+margin,r=bx+w-margin,t=by+margin,b=by+h-margin;
 const leftRoom=g.left-gap-l,rightRoom=r-g.right-gap;
 const aboveRoom=g.top-gap-t,belowRoom=b-g.bottom-gap;
 const canLeft=w>=600&&leftRoom>=pw,canRight=w>=600&&rightRoom>=pw;
 if(canLeft||canRight){
  placement=placement==='left'&&canLeft||placement==='right'&&canRight?placement:canLeft?'left':'right';
 }else{
  const enough=Math.min(690,Math.max(1,b-t));
  if(aboveRoom>=enough||belowRoom>=enough)placement=aboveRoom>=enough?'above':'below';
  else if(placement!=='above'&&placement!=='below'||(placement==='above'?belowRoom-aboveRoom:aboveRoom-belowRoom)>24)
   placement=aboveRoom>=belowRoom?'above':'below';
 }
 const side=placement==='left'||placement==='right';
 const room=side?b-t:placement==='above'?aboveRoom:belowRoom;
 const maxH=Math.max(1,Math.min(690,b-t,Math.max(Math.min(220,b-t),room)));
 panel.toggleAttribute('data-short',maxH<505);
 panel.style.setProperty('--mc-w',pw+'px');panel.style.setProperty('--mc-h',maxH+'px');
 const ph=panel.offsetHeight;
 const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
 const left=placement==='left'?g.left-gap-pw:placement==='right'?g.right+gap:((g.left+g.right-pw)/2);
 const top=side?g.bottom-ph:placement==='above'?g.top-gap-ph:g.bottom+gap;
 panel.style.setProperty('--mc-x',clamp(left,l,r-pw)+'px');
 panel.style.setProperty('--mc-y',clamp(top,t,b-ph)+'px');
}
function show(){
 placement='';panel.hidden=false;host.dataset.chatOpen='';grip.setAttribute('aria-expanded','true');
 tip.hidden=true;place();sizeAnswer(q('.mc-response'));closeBtn.focus({preventScroll:true});
}
function hide(focus){
 if(panel.hidden)return;
 panel.querySelectorAll('.mc-reveal-source').forEach(node=>{if(node.parentElement)node.parentElement.textContent=node.textContent;});
 panel.hidden=true;delete host.dataset.chatOpen;grip.setAttribute('aria-expanded','false');
 if(focus)grip.focus({preventScroll:true});
}
draw();closeBtn.addEventListener('click',()=>hide(true));
host.addEventListener('wdp:moa-open',()=>{tip.hidden=true;if(panel.hidden)show();else hide(true);});
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!grip.contains(e.target)&&!tip.contains(e.target))hide(false);},true);
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();hide(true);}});
host.addEventListener('wdp:moa-position',schedulePlace);
window.addEventListener('resize',()=>{sizeAnswer(q('.mc-response'));schedulePlace();});window.visualViewport?.addEventListener('resize',schedulePlace);window.visualViewport?.addEventListener('scroll',schedulePlace);
if(typeof ResizeObserver==='function')new ResizeObserver(schedulePlace).observe(panel);
})();
