(() => {
  'use strict';
  if (!document.currentScript?.hasAttribute('data-wdp-moa-development') || document.getElementById('wdp-moa-local')) return;
  const path = new URL('.',document.currentScript.src);
  const params = new URLSearchParams(location.search);
  const fast = params.get('moa-timer') === 'short';
  const fastTrick=params.get('moa-roll')==='1'||params.get('moa-idle')==='preview';
  const TRICK_TIME=44/24*1000, SIDE_TIME=3000, TRICK_GAP=fastTrick?3000:28500;
  const poses=['somersault','side-roll'];
  const SIZE=104, HALF=SIZE/2, MEDIA=SIZE-10, FRAME_SCALE=MEDIA/(580*.8);
  const INVITE_COPY='어떤 프로젝트를 구상하고 계신가요?';
  const FIRST_REPLY='아직 생각이 정리되지 않았어도 괜찮아요.';
  const WAIT = fast ? 2400 : 90_000, DWELL = fast ? 3500 : 60_000;
  const host = document.createElement('div');
  host.id='wdp-moa-local';
  host.dataset.state='idle';
  host.innerHTML='<button class="moa-grip" type="button" aria-label="모아 상담 열기" aria-describedby="moa-local-keys"><img alt=""><video aria-hidden="true" muted loop playsinline preload="none" hidden disablepictureinpicture></video><canvas width="208" height="208" aria-hidden="true" hidden></canvas></button><button class="moa-tip" type="button" hidden></button><span id="moa-local-keys" class="moa-sr">마우스로 끌거나 방향키로 위치를 바꿀 수 있어요.</span><span class="moa-sr" role="status"></span>';
  document.body.append(host);
  const grip=host.querySelector('.moa-grip'), tip=host.querySelector('.moa-tip');
  tip.textContent=INVITE_COPY;
  const sr=host.querySelector('[role=status]'), poster=host.querySelector('img'), idle=host.querySelector('video'), display=host.querySelector('canvas');
  const edgeFilter=document.createElementNS('http://www.w3.org/2000/svg','svg');
  edgeFilter.setAttribute('aria-hidden','true');
  edgeFilter.setAttribute('class','moa-filters');
  edgeFilter.innerHTML='<defs><filter id="moa-idle-soft-edge" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation=".46" result="alpha"/><feComponentTransfer in="alpha" result="edge"><feFuncA type="linear" slope="3" intercept="-1.55"/></feComponentTransfer><feComposite in="SourceGraphic" in2="edge" operator="in"/></filter></defs>';
  host.append(edgeFilter);
  poster.classList.add('moa-idle-art');idle.classList.add('moa-idle-art');
  const stuntVideo=document.createElement('video');
  stuntVideo.hidden=true;stuntVideo.muted=true;stuntVideo.defaultMuted=true;stuntVideo.playsInline=true;stuntVideo.disablePictureInPicture=true;
  stuntVideo.preload='auto';stuntVideo.setAttribute('aria-hidden','true');grip.append(stuntVideo);
  const stuntStill=document.createElement('img');
  stuntStill.alt='';stuntStill.hidden=true;grip.append(stuntStill);
  const ROLL_PAD=14,ROLL_RES=(SIZE+ROLL_PAD*2)*2;
  const idleFallback=document.createElement('img');
  idleFallback.alt='';idleFallback.hidden=true;idleFallback.className='moa-idle-art';grip.append(idleFallback);
  const rollCanvas=document.createElement('canvas');
  rollCanvas.width=rollCanvas.height=ROLL_RES;rollCanvas.hidden=true;
  rollCanvas.setAttribute('aria-hidden','true');rollCanvas.className='moa-idle-art moa-roll-art';grip.append(rollCanvas);
  const rollOut=rollCanvas.getContext('2d');
  const rollLayer=document.createElement('canvas');rollLayer.width=rollLayer.height=ROLL_RES;
  const rollInk=rollLayer.getContext('2d');
  const rollArt=new Image();rollArt.src=new URL('idle-poster.webp',path).href;
  let rollGeometry=null;
  const output=display.getContext('2d');
  const paint=document.createElement('canvas');paint.width=paint.height=SIZE*2;
  const c=paint.getContext('2d');
  const warp=document.createElement('canvas'), MARGIN=26, RES=SIZE*2;
  warp.width=warp.height=RES+MARGIN*2;
  const flexCtx=warp.getContext('2d',{willReadFrequently:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const image=name=>{const i=new Image();i.src=new URL(name,path);return i;};
  const bodies=Array.from({length:9},(_,i)=>image('body'+i+'.webp'));
  const bodyBounds=new WeakMap();
  function silhouette(img){
    if(bodyBounds.has(img))return bodyBounds.get(img);
    const scratch=document.createElement('canvas');scratch.width=img.width;scratch.height=img.height;
    const g=scratch.getContext('2d');g.drawImage(img,0,0);
    const bytes=g.getImageData(0,0,img.width,img.height).data;
    let left=img.width,right=0,top=img.height,bottom=0;
    for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++)if(bytes[(y*img.width+x)*4+3]>=64){
      if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
    }
    const r={left,top,width:right-left+1,height:bottom-top+1};
    bodyBounds.set(img,r);return r;
  }
  const eyes=['left','right'].map(s=>image('drag-led-'+s+'-v3.png'));
  const stillUrl=new URL('idle-poster.webp',path).href, animationUrl=new URL('idle.webp',path).href;
  poster.src=stillUrl;
  idle.muted=true;idle.defaultMuted=true;
  // Alpha-capable WebM when available; otherwise still use our rendered poster and canvas states.
  const safari=/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
  if(!safari&&idle.canPlayType('video/webm; codecs="vp9"'))idle.src=new URL('idle.webm',path);
  const updateIdleFrame=()=>{if(state()==='idle')syncMedia();};
  idle.addEventListener('playing',updateIdleFrame);
  idle.addEventListener('seeked',updateIdleFrame);
  idle.addEventListener('error',updateIdleFrame);
  idleFallback.addEventListener('load',updateIdleFrame);
  const clk=()=>performance.now(), clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
  let preparedPose='', hiddenAt=document.hidden?clk():null, trick=null, trickIndex=0, nextTrick=clk()+(fastTrick?1450:TRICK_GAP);
  const stuntWebm=!!idle.getAttribute('src');
  const lerp=(a,b,t)=>a+(b-a)*t;
  const fit=(x,y)=>{const v=window.visualViewport,bx=v?.offsetLeft??0,by=v?.offsetTop??0,w=v?.width??document.documentElement.clientWidth,h=v?.height??innerHeight;
    return {x:clamp(x,bx+8,bx+Math.max(8,w-SIZE-8)),y:clamp(y,by+8,by+Math.max(8,h-SIZE-8)),bx,by,w,h};};
  let position=fit(1e5,1e5), moved=false;
  position=fit(position.x-12,position.y-(innerWidth<601?23:16));
  let gesture=null, vy=0,vx=0,last=0,ex=0,ey=0,press=0,settleUntil=0,dizzyUntil=0,dizzyAt=0,activateUntil=0,noticeAt=clk()+WAIT,noticeUntil=0,greetingUntil=0,suppressUntil=0,lastPointer=0;
  let shake=[null,null],wasTip=false,flexX=0,flexY=0,flexVX=0,flexVY=0,kickX=0,kickY=0;
  let hoverOver=false,hoverAt=0,hoverLeave=0,hoverShown=false;
  const state=()=>host.dataset.state;
  function hoverEnter(e){
    if(e.pointerType!=='mouse'||gesture||host.hasAttribute('data-chat-open'))return;
    hoverOver=true;hoverLeave=0;hoverAt=clk()+(e.currentTarget===tip?0:140);
  }
  function hoverExit(e){
    if(e.pointerType!=='mouse')return;
    hoverOver=false;hoverLeave=clk()+230;
  }
  for(const target of [grip,tip]){
    target.addEventListener('pointerenter',hoverEnter);
    target.addEventListener('pointerleave',hoverExit);
  }
  function updateHover(t){
    if(host.hasAttribute('data-chat-open')||gesture||greetingUntil||trick||t<settleUntil)return;
    if(hoverOver&&t>=hoverAt){
      if(tip.hidden&&!noticeUntil){tip.hidden=false;hoverShown=true;present();}
    }else if(hoverShown&&!hoverOver&&t>=hoverLeave&&!noticeUntil){
      if(document.activeElement===tip)return;
      hoverShown=false;tip.hidden=true;
    }
  }
  function setState(s){if(state()===s)return;
    host.dataset.state=s;
    if(s==='idle')host.dataset.idleMotion='look';
    else if(s!=='trick')delete host.dataset.idleMotion;
    syncMedia();
  }
  function syncMedia(){
    if(trick&&state()==='trick'){
      if(!idle.paused)idle.pause();
      idle.hidden=display.hidden=true;
      poster.hidden=idleFallback.hidden=true;
      const procedural=trick.pose==='side-roll';
      rollCanvas.hidden=!procedural;
      stuntVideo.hidden=procedural||trick.fallback;stuntStill.hidden=procedural||!trick.fallback;
      return;
    }
    stuntVideo.hidden=stuntStill.hidden=rollCanvas.hidden=true;
    const isIdle=state()==='idle', frameReady=bodies[4].complete&&!!bodies[4].naturalWidth&&eyes.every(i=>i.complete&&i.naturalWidth);
    const animate=isIdle&&!reduced.matches&&!document.hidden;
    const movie=animate&&!!idle.getAttribute('src')&&!idle.error;
    if(movie){if(idle.paused)idle.play().catch(()=>{});}
    else if(!idle.paused)idle.pause();
    if(animate&&!movie&&!idleFallback.getAttribute('src'))idleFallback.src=animationUrl;
    const media=movie&&idle.readyState>=2&&!idle.paused&&!idle.seeking?idle:
      animate&&!movie&&idleFallback.complete&&idleFallback.naturalWidth?idleFallback:
      !isIdle&&frameReady?display:poster;
    // Persistent sources keep a decoded frame on screen while another layer is preparing.
    media.hidden=false;
    for(const art of [poster,idle,idleFallback,display])if(art!==media)art.hidden=true;
  }
  function present(){
    grip.style.setProperty('--x',position.x+'px');grip.style.setProperty('--y',position.y+'px');
    if(host.hasAttribute('data-chat-open'))host.dispatchEvent(new Event('wdp:moa-position'));
    if(tip.hidden)return;
    const {bx,by,w,h}=position, rect=tip.getBoundingClientRect(), center=position.x+HALF;
    const left=clamp(center-rect.width/2,bx+10,bx+Math.max(10,w-rect.width-10));
    const below=position.y<by+rect.height+18;
    const top=below?Math.min(position.y+SIZE-2,by+h-rect.height-8):position.y-rect.height-3;
    tip.dataset.side=below?'below':'above';
    tip.style.setProperty('--tx',left+'px');tip.style.setProperty('--ty',top+'px');
    tip.style.setProperty('--arrow',clamp(center-left,13,rect.width-13)+'px');
  }
  function prepareTrick(){
    const pose=poses[trickIndex%poses.length];
    if(preparedPose===pose||reduced.matches)return;
    preparedPose=pose;
    if(pose==='side-roll')return;
    if(stuntWebm)stuntVideo.src=new URL(pose+'.webm',path).href;
    else image(pose+'.webp');
  }
  function stopTrick(t=clk(),keepPosition=false){
    nextTrick=t+TRICK_GAP;
    if(!trick)return;
    const a=trick;trick=null;
    if(a.callback!=null)stuntVideo.cancelVideoFrameCallback?.(a.callback);
    stuntVideo.pause();stuntVideo.hidden=stuntStill.hidden=rollCanvas.hidden=true;
    if(keepPosition){moved=true;position=fit(position.x,position.y);}else position=fit(a.x,a.y);
    delete host.dataset.rollPress;delete host.dataset.rollPhase;delete host.dataset.rollMass;delete host.dataset.rollLean;present();prepareTrick();
  }
  function showTrick(a,fallback){
    if(trick!==a||a.playing||document.hidden)return;
    a.playing=true;a.fallback=fallback;a.start=clk();
    a.landing=a.pose==='side-roll';
    host.dataset.idleMotion=a.pose;
    setState('trick');
    // Seek the paused idle movie behind the roll so the return frame is ready.
    if(idle.readyState>0&&idle.currentTime>.025)idle.currentTime=0;
  }
  function fallbackTrick(a){
    if(trick!==a||a.playing||a.loadingFallback)return;
    a.loadingFallback=true;
    if(a.callback!=null)stuntVideo.cancelVideoFrameCallback?.(a.callback);
    stuntVideo.pause();
    stuntStill.src=new URL(a.pose+'.webp',path).href;
    stuntStill.decode().then(()=>showTrick(a,true)).catch(()=>{if(trick===a)stopTrick();});
  }
  function startTrick(t){
    prepareTrick();
    const pose=poses[trickIndex++%poses.length],p=position;
    const left=p.x-p.bx-8,right=p.bx+p.w-SIZE-8-p.x;
    const inward=left>=right?-1:1;
    const a={pose,x:p.x,y:p.y,start:t,fallBackAfter:t+520,fallback:false,inward,travel:Math.min(205,Math.max(0,left,right)),duration:pose==='side-roll'?SIDE_TIME:TRICK_TIME,playing:false};
    trick=a;
    if(pose==='side-roll'){
      const play=()=>{
        if(trick!==a)return;
        if(!rollGeometry)rollGeometry=measureRoundBody();
        if(!rollGeometry){stopTrick();return;}
        paintRoundRoll(0,0,0);showTrick(a,false);
      };
      if(rollArt.complete&&rollArt.naturalWidth)play();
      else rollArt.decode().then(play).catch(()=>{if(trick===a)stopTrick();});
      return;
    }
    if(!stuntWebm||stuntVideo.error){fallbackTrick(a);return;}
    if(stuntVideo.readyState>0&&(stuntVideo.ended||stuntVideo.currentTime>.05))stuntVideo.currentTime=0;
    if(stuntVideo.requestVideoFrameCallback)a.callback=stuntVideo.requestVideoFrameCallback(()=>showTrick(a,false));
    stuntVideo.play().then(()=>{
      if(!stuntVideo.requestVideoFrameCallback)showTrick(a,false);
    }).catch(()=>fallbackTrick(a));
  }
  function finishIdleMotion(t){
    const a=trick;if(!a)return false;
    a.returnAt??=t;
    if(stuntWebm&&!idle.error&&!reduced.matches&&(idle.readyState<2||idle.seeking)&&t-a.returnAt<140)return true;
    stopTrick(t);setState('idle');return false;
  }
  stuntVideo.addEventListener('ended',()=>{if(trick?.pose==='somersault'&&trick.playing&&!trick.fallback)finishIdleMotion(clk());});
  function measureRoundBody(){
    const w=rollArt.naturalWidth,h=rollArt.naturalHeight;
    if(!w||!h)return null;
    const scratch=document.createElement('canvas');scratch.width=w;scratch.height=h;
    const ctx=scratch.getContext('2d');ctx.drawImage(rollArt,0,0);
    const alpha=ctx.getImageData(0,0,w,h).data;
    const bounds=silhouette(rollArt), cx=bounds.left+(bounds.width-1)/2, cy=bounds.top+(bounds.height-1)/2;
    const scale=2*MEDIA/w, support=[];
    for(let y=bounds.top;y<bounds.top+bounds.height;y++){
      let left=-1,right=-1;
      for(let x=bounds.left;x<bounds.left+bounds.width;x++){
        if(alpha[(y*w+x)*4+3]<64)continue;
        if(left<0)left=x;right=x;
      }
      if(left>=0)support.push([(left-cx)*scale,(y-cy)*scale],[(right-cx)*scale,(y-cy)*scale]);
    }
    return {w,h,cx,cy,scale,support,restGround:10+(bounds.top+bounds.height-1)*scale};
  }
  function tickBody(a,t,load,speed){
    const dt=clamp((t-(a.bodyAt??t))/1000,0,.05)/3;
    a.bodyAt=t;a.mass??=0;a.massV??=0;a.sway??=0;a.swayV??=0;
    for(let i=0;i<3;i++){
      a.massV+=(174*(load-a.mass)-16*a.massV)*dt;
      a.swayV+=(122*(speed-a.sway)-12*a.swayV)*dt;
      a.mass+=a.massV*dt;a.sway+=a.swayV*dt;
    }
  }
  function paintRoundRoll(angle,drop,pressure,rolling=false,mass=0,sway=0){
    const a=rollGeometry;
    if(!a)return;
    const cs=Math.cos(angle),sn=Math.sin(angle),ground=a.restGround+drop*2+ROLL_PAD*2;
    let support=-Infinity,upper=Infinity;
    for(const [x,y] of a.support){const v=x*sn+y*cs;support=Math.max(support,v);upper=Math.min(upper,v);}
    const bodyDepth=support-upper;
    rollInk.setTransform(1,0,0,1,0,0);rollInk.clearRect(0,0,ROLL_RES,ROLL_RES);
    rollInk.translate(10+a.cx*a.scale+ROLL_PAD*2,ground-support);rollInk.rotate(angle);
    rollInk.drawImage(rollArt,-a.cx*a.scale,-a.cy*a.scale,a.w*a.scale,a.h*a.scale);
    rollOut.clearRect(0,0,ROLL_RES,ROLL_RES);
    if(pressure<.012&&Math.abs(mass)<.012&&Math.abs(sway)<.012){
      rollOut.drawImage(rollLayer,0,0);return;
    }
    const band=rolling?60:39,bend=rolling?.82:.67,flare=rolling?.23:.17,power=rolling?1.35:2;
    const start=Math.max(0,Math.floor(ground-bodyDepth-4));
    const end=Math.min(ROLL_RES,Math.ceil(ground+3));
    const map=y=>{
      const d=ground-y,u=clamp(1-d/band,0,1),lower=Math.pow(u,power);
      // A smaller, delayed volume change runs through the whole body. The ground remains fixed.
      return d<0?y:ground-d*(1-bend*pressure*lower-.085*mass*(1-.72*lower));
    };
    for(let y=start;y<end;){
      const dy=Math.min(y<ground-band?2:1,end-y);
      const d=ground-(y+dy*.5),u=clamp(1-d/band,0,1),v=clamp(d/bodyDepth,0,1);
      const belly=Math.pow(Math.sin(Math.PI*v),1.4);
      const widen=1+flare*pressure*Math.pow(u,rolling?1.45:2)+.10*mass*belly;
      const shift=17*sway*v*v + 5*sway*belly*v;
      const width=ROLL_RES*widen,top=map(y),bottom=map(y+dy);
      rollOut.drawImage(rollLayer,0,y,ROLL_RES,dy,(ROLL_RES-width)/2+shift,top,width,Math.max(.22,bottom-top+.24));
      y+=dy;
    }
  }
  function tickTrick(t){
    if(!trick)return false;
    const a=trick;
    if(reduced.matches||(!a.playing&&t-a.start>1500)){
      stopTrick(t);setState('idle');return false;
    }
    if(a.returnAt!=null||a.pose==='somersault'&&a.playing&&t-a.start>a.duration+(a.fallback?16:420))return finishIdleMotion(t);
    if(a.pose==='side-roll'){
      if(!a.playing)return false;
      const elapsed=t-a.start;
      if(elapsed<280){
        const phase=clamp(elapsed/280,0,1),fall=7*Math.pow(Math.min(1,phase/.57),2);
        const impact=Math.sin(Math.PI*clamp((phase-.57)/.43,0,1));
        host.dataset.rollPhase='landing';host.dataset.rollPress=impact.toFixed(3);
        tickBody(a,t,impact*.79,0);
        paintRoundRoll(0,fall,impact,false,clamp(a.mass,-.1,.94),0);
        return true;
      }
      const cycle=clamp((elapsed-280)/(a.duration-280),0,1);
      const travel=(1-Math.cos(2*Math.PI*cycle))/2;
      const phase=(cycle*2)%1;
      const edge=clamp(Math.min(cycle,1-cycle)/.083,0,1);
      const engagement=edge*edge*(3-2*edge);
      const load=engagement*(.36+.64*Math.pow(Math.sin(Math.PI*phase),.72)*(.72+.28*Math.cos(2*Math.PI*phase)**2));
      const rise=clamp((cycle-.90)/.10,0,1);
      const drop=7*(1-rise*rise*(3-2*rise));
      const angle=a.inward*2*Math.PI*travel;
      host.dataset.rollPhase='rolling';host.dataset.rollPress=load.toFixed(3);
      position=fit(a.x+a.inward*a.travel*travel,a.y);
      tickBody(a,t,.94*load,-a.inward*Math.sin(2*Math.PI*cycle));
      const settle=1-rise*rise*(3-2*rise);
      const mass=clamp(a.mass,-.12,1.12)*settle,sway=clamp(a.sway,-1.07,1.07)*settle;
      host.dataset.rollMass=mass.toFixed(3);host.dataset.rollLean=sway.toFixed(3);
      paintRoundRoll(angle,drop,load,true,mass,sway);present();
      if(cycle>=1)return finishIdleMotion(t);
      return true;
    }
    if(!a.playing&&t>=a.fallBackAfter)fallbackTrick(a);
    return a.playing;
  }
  function hideTip(t=clk()){
    tip.hidden=true;wasTip=false;noticeUntil=0;noticeAt=t+WAIT;hoverOver=false;hoverShown=false;hoverLeave=0;
    if(greetingUntil){greetingUntil=0;tip.disabled=false;tip.removeAttribute('aria-hidden');tip.textContent=INVITE_COPY;sr.textContent='';}
  }
  function resize(){
    if(trick){stopTrick();setState('idle');}
    if(!moved){const p=fit(1e5,1e5);position=fit(p.x-12,p.y-(innerWidth<601?23:16));}
    else position=fit(position.x,position.y);
    present();
  }
  addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);window.visualViewport?.addEventListener('scroll',resize);
  function observeShake(x,y,t){
    [x,y].forEach((v,i)=>{
      let a=shake[i];if(!a||t-a.sample>230){shake[i]={start:v,tip:v,startAt:t,tipAt:t,dir:0,reversal:0,sample:t};return;}
      a.sample=t;if(!a.dir){const d=v-a.start;if(Math.abs(d)>=8){a.dir=Math.sign(d);a.tip=v;a.tipAt=t;}return;}
      if((v-a.tip)*a.dir>=0){if(v!==a.tip){a.tip=v;a.tipAt=t;}return;}
      if((a.tip-v)*a.dir<16)return;
      const stroke=Math.abs(a.tip-a.start),span=a.tipAt-a.startAt;
      const quick=stroke>=22&&span<=235&&stroke*1000/Math.max(span,16)>=240&&t-a.tipAt<=125;
      if(quick&&a.reversal&&t-a.reversal<=310){if(t>=dizzyUntil)dizzyAt=t;dizzyUntil=t+660;}
      a.reversal=quick?t:0;a.start=a.tip;a.startAt=a.tipAt;a.tip=v;a.tipAt=t;a.dir*=-1;
    });
  }
  function activation(){
    const t=clk();stopTrick(t,true);hideTip(t);activateUntil=t+900;
    greetingUntil=t+5000;
    tip.textContent=FIRST_REPLY;tip.disabled=true;tip.setAttribute('aria-hidden','true');tip.hidden=false;
    sr.textContent=FIRST_REPLY;present();
    host.dispatchEvent(new CustomEvent('wdp:moa-open',{bubbles:true}));
  }
  grip.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||gesture)return;
    if(document.activeElement===tip)grip.focus({preventScroll:true});
    const t=clk();stopTrick(t,true);hideTip(t);shake=[null,null];dizzyAt=dizzyUntil=activateUntil=0;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,ox:position.x,oy:position.y,lx:e.clientX,ly:e.clientY,time:t,drag:false};
    if(e.pointerType==='mouse')host.dataset.grabbed='';
    lastPointer=t;grip.setPointerCapture(e.pointerId);setState('grab');
  });
  grip.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId)return;
    const a=gesture,t=clk(),dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(Math.hypot(dx,dy)>=6)a.drag=true;
    if(!a.drag)return;
    const dt=Math.max(8,t-a.time)/1000;
    const oldVX=vx,oldVY=vy;
    vx=lerp(vx,clamp((e.clientX-a.lx)/dt,-1700,1700),.68);
    vy=lerp(vy,clamp((e.clientY-a.ly)/dt,-1700,1700),.68);
    kickX=clamp(kickX*.42+(vx-oldVX)*.003,-1,1);
    kickY=clamp(kickY*.42+(vy-oldVY)*.003,-1,1);
    [a.lx,a.ly,a.time]=[e.clientX,e.clientY,t];lastPointer=t;
    observeShake(e.clientX,e.clientY,t);
    moved=true;position=fit(a.ox+dx,a.oy+dy);present();
  });
  function release(e,cancel=false){
    if(!gesture||(e&&gesture.id!==e.pointerId))return;
    const a=gesture,t=clk();gesture=null;delete host.dataset.grabbed;
    if(grip.hasPointerCapture(a.id))grip.releasePointerCapture(a.id);
    suppressUntil=t+400;settleUntil=t+545;hideTip(t);
    if(!a.drag&&!cancel)activation();
  }
  grip.addEventListener('pointerup',e=>release(e));
  grip.addEventListener('pointercancel',e=>release(e,true));
  grip.addEventListener('lostpointercapture',e=>release(e,true));
  addEventListener('blur',()=>{release(null,true);if(hoverShown&&!noticeUntil){hoverShown=false;hoverOver=false;tip.hidden=true;}});
  grip.addEventListener('click',e=>{if(e.detail===0||clk()>=suppressUntil)activation();});
  tip.addEventListener('click',()=>{grip.focus({preventScroll:true});activation();});
  grip.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;
    e.preventDefault();if(trick){stopTrick();setState('idle');}moved=true;position=fit(position.x+d[0]*16,position.y+d[1]*16);hideTip();present();
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.activeElement===tip)grip.focus({preventScroll:true});hideTip();if(trick){stopTrick();setState('idle');}release(null,true);}});
  document.addEventListener('visibilitychange',()=>{
    const t=clk();
    if(document.hidden){
      if(trick){stopTrick(t);setState('idle');}
      release(null,true);hiddenAt=t;idle.pause();
      return;
    }
    if(hiddenAt!=null){
      const away=t-hiddenAt;
      noticeAt+=away;nextTrick+=away;
      if(noticeUntil)noticeUntil+=away;
      if(greetingUntil)greetingUntil+=away;
      hiddenAt=null;
    }
    syncMedia();
  });
  reduced.addEventListener('change',()=>{if(reduced.matches&&trick){stopTrick();setState('idle');}syncMedia();});
  const glyphs=[
   ['001111100','011000110','110000011','100111001','101001101','101001101','101101101','100111110','110000000','011000010','001111100'],
   ['000010000','000010000','010010010','001010100','000111000','111111111','000111000','001010100','010010010','000010000','000010000'],
   ['000000000','001111100','011000110','110000011','000000110','000001100','000011000','000110000','000000000','000110000','000110000'],
   ['000000000','011000110','011000110','001101100','000111000','000010000','000111000','001101100','011000110','011000110','000000000'],
   ['001100110','001100110','001100110','111111111','111111111','001100110','111111111','111111111','001100110','001100110','000000000'],
   ['000000000','000000000','000000000','000110000','001111001','011001110','110000100','000000000','000000000','000000000','000000000']
  ];
  const sigils=glyphs.map(grid=>{
   const c=document.createElement('canvas');c.width=72;c.height=80;
   const g=c.getContext('2d');g.fillStyle='#90f3ff';g.shadowColor='#38caff';g.shadowBlur=4;
   grid.forEach((row,y)=>[...row].forEach((on,x)=>{if(on==='1'){
     g.beginPath();g.arc(12+x*6,10+y*6,2.17,0,Math.PI*2);g.fill();
   }}));return c;
  });
  const rolls=[[0,2,3,5,4,1],[1,4,5,0,2,3]];
  function dot(x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  function noticeHop(age){
    let lift=0,press=0;
    if(reduced.matches)return {lift,press};
    const bumps=[[148,246,10],[420,215,7],[660,193,4.5]];
    for(const [start,flight,height] of bumps){
      const u=(age-start)/flight;
      if(u>0&&u<1)lift=4*height*u*(1-u);
      const load=(age-(start+flight-7))/71;
      if(load>0&&load<1)press=Math.max(press,Math.sin(Math.PI*load)**1.2*height/10);
    }
    const ready=(age-81)/67;
    if(ready>0&&ready<1)press=Math.max(press,.46*Math.sin(Math.PI*ready));
    return {lift,press};
  }
  function composite(t,dt,hop){
    const moving=gesture?.drag&&t-lastPointer<110&&!reduced.matches;
    const decay=Math.exp(-dt*10);
    kickX*=decay;kickY*=decay;
    const goalX=moving?clamp(vx/590+kickX*.56,-1,1):0;
    const goalY=moving?clamp(vy/555+kickY*.56,-1,1):0;
    if(reduced.matches){flexX=flexY=flexVX=flexVY=0;}
    else for(let j=0;j<3;j++){
      const d=dt/3;
      flexVX+=(192*(goalX-flexX)-14.5*flexVX)*d;
      flexVY+=(192*(goalY-flexY)-14.5*flexVY)*d;
      flexX+=flexVX*d;flexY+=flexVY*d;
    }
    output.clearRect(0,0,RES,RES);
    const offset=-2*hop.lift;
    const strength=Math.min(1,Math.hypot(flexX,flexY));
    display.dataset.hop=hop.lift.toFixed(2);
    display.dataset.flex=strength.toFixed(3);
    if(strength<.02&&hop.press<.02){display.dataset.stretch='1,1';output.drawImage(paint,0,offset);return;}
    // Warp separate horizontal slices: the clay itself leans and bulges,
    // then its silhouette is fit back into the same envelope as the idle body.
    const fx=clamp(flexX,-1,1), fy=clamp(flexY,-1,1);
    flexCtx.clearRect(0,0,warp.width,warp.height);
    const vyAt=y=>MARGIN+y+fy*25*Math.sin(Math.PI*y/RES)*(1+0.42*Math.sin(2*Math.PI*y/RES))-hop.press*14*Math.exp(-Math.pow((y/RES-.81)/.14,2));
    for(let y=0;y<RES;y+=2){
      const u=(y+1)/RES;
      const weight=Math.exp(-Math.pow((u-(.50+fy*.13))/.23,2));
      const contact=Math.exp(-Math.pow((u-.76)/.15,2));
      const widen=1+.185*strength*(weight-.38)+.15*hop.press*contact;
      const lean=fx*42*(.55-u)*Math.sin(Math.PI*u)+fx*6.5*Math.sin(2*Math.PI*u);
      const top=vyAt(y),bottom=vyAt(y+2);
      flexCtx.drawImage(paint,0,y,RES,2,MARGIN+RES*(1-widen)/2+lean,top,RES*widen,bottom-top+.75);
    }
    const px=flexCtx.getImageData(0,0,warp.width,warp.height).data;
    let left=warp.width,right=-1,top=warp.height,bottom=-1;
    for(let y=0;y<warp.height;y++)for(let x=0;x<warp.width;x++)if(px[(y*warp.width+x)*4+3]>=64){
      if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
    }
    if(right<=left||bottom<=top){output.drawImage(paint,0,offset);return;}
    const f=silhouette(bodies[4]), pad=3, baseW=f.width*FRAME_SCALE*2,baseH=f.height*FRAME_SCALE*2;
    // Permit a real stretch with the same resting outline; do not stretch the button or pointer target.
    const drawW=Math.min(RES-10,baseW*(1+.17*Math.abs(fx)-.071*Math.abs(fy)+.046*hop.press));
    const drawH=Math.min(RES-10,baseH*(1+.16*Math.abs(fy)-.10*Math.abs(fx)-.072*hop.press));
    const sx=drawW/(right-left+1),sy=drawH/(bottom-top+1);
    const x0=(HALF+(f.left-288)*FRAME_SCALE)*2+(baseW-drawW)/2;
    const y0=(HALF+(f.top-286.4)*FRAME_SCALE)*2+(baseH-drawH)*(hop.press>.01?1:.5);
    display.dataset.stretch=(drawW/baseW).toFixed(3)+','+(drawH/baseH).toFixed(3);
    output.drawImage(warp,left-pad,top-pad,right-left+1+2*pad,bottom-top+1+2*pad,x0-pad*sx,y0-pad*sy+offset,(right-left+1+2*pad)*sx,(bottom-top+1+2*pad)*sy);
  }
  function draw(t,s,dt){
    if(display.hidden)return;
    const reduce=reduced.matches, active=!!gesture;
    press=lerp(press,active?1:0,reduce?1:1-Math.exp(-dt*17));
    if(!active||t-lastPointer>55){vx*=Math.exp(-dt*16);vy*=Math.exp(-dt*16);}
    ex=lerp(ex,reduce?0:clamp(-vx*.105,-33,33),1-Math.exp(-dt*17));
    ey=lerp(ey,reduce?0:clamp(-vy*.10,-27,27),1-Math.exp(-dt*17));
    const attention=s==='notice',age=t-(noticeUntil-DWELL), discover=attention?clamp(age/155,0,1):0, smile=s==='open';
    const wow=attention?(reduce?.18:discover*(.14+.18*Math.exp(-Math.max(0,age-155)/270))):0;
    const yaw=reduce?0:clamp(vx*.013,-8,8), ix=Math.round((yaw+8)/2);
    const body=bodies[ix].naturalWidth?bodies[ix]:bodies[4];
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,SIZE,SIZE);
    c.translate(HALF,HALF);
    // Keep the interactive renderer in the same framing as the idle clip crop.
    c.scale(FRAME_SCALE,FRAME_SCALE);c.translate(-288,-286.4);
    if(body===bodies[4])c.drawImage(body,0,0);
    else{
      // A yaw pose can look narrower even at 1×. Map its visible outline to
      // the same envelope, and keep the eye layer independent of the body.
      const b=silhouette(body), f=silhouette(bodies[4]);
      const sx=f.width/b.width, sy=f.height/b.height;
      c.drawImage(body,f.left-b.left*sx,f.top-b.top*sy,body.width*sx,body.height*sy);
    }
    for(let i=0;i<2;i++){
      const eye=eyes[i],x=260+56*i+ex+yaw*.35,y=293.5+ey-24*discover;
      if(s==='dizzy'){
        const phase=Math.max(0,Math.min(t-dizzyAt,t-dizzyAt-(660-(dizzyUntil-t))*.25)), j=reduce?0:Math.floor((phase+i*47)/104)%6;
        const wobble=reduce?0:Math.sin((t-dizzyAt)/36+i)*5*clamp((dizzyUntil-t)/660,0,1);
        c.drawImage(sigils[rolls[i][j]],x+wobble-33,y-35,66,70);continue;
      }
      if(smile){c.fillStyle='#8ff1ff';for(let j=-2;j<=2;j++)dot(x+j*7,y+Math.abs(j)*3-6,2.6);continue;}
      const w=eye.width*(1+.12*press+wow*.82),h=eye.height*(1+.23*press+wow);
      c.drawImage(eye,x-w/2,y-h/2,w,h);
    }
    composite(t,dt,attention?noticeHop(age):{lift:0,press:0});
  }
  function frame(t){
    const dt=Math.min(.035,(t-(last||t-16))/1000);last=t;
    if(!document.hidden){
      if(tickTrick(t)){requestAnimationFrame(frame);return;}
      const boundary=!stuntWebm||!idle.readyState||idle.currentTime<.17;
      if(!host.hasAttribute('data-chat-open')&&!trick&&t>=nextTrick&&!gesture&&state()==='idle'&&!greetingUntil&&!noticeUntil&&t+SIDE_TIME+500<noticeAt&&
          !reduced.matches&&!grip.matches(':hover')&&!document.querySelector('.home-contact-dialog[open]')&&(fastTrick||boundary)){
        startTrick(t);requestAnimationFrame(frame);return;
      }
      if(greetingUntil&&t>=greetingUntil)hideTip(t);
      if(noticeUntil&&t>=noticeUntil){
        if(document.activeElement===tip)grip.focus({preventScroll:true});hideTip(t);
      }
      if(!host.hasAttribute('data-chat-open')&&!gesture&&t>=settleUntil&&t>=activateUntil&&t>=dizzyUntil&&!noticeUntil&&!greetingUntil&&t>=noticeAt)noticeUntil=t+DWELL;
      if(noticeUntil&&!wasTip&&t>=noticeUntil-DWELL+(reduced.matches?0:150)){
        wasTip=true;tip.hidden=false;present();
      }
      updateHover(t);
      const s=t<dizzyUntil?'dizzy':gesture?(gesture.drag?'drag':'grab'):t<activateUntil?'open':t<settleUntil?'release':noticeUntil?'notice':'idle';
      setState(s);if(s!=='idle')draw(t,s,dt);
    }
    requestAnimationFrame(frame);
  }
  for(const i of [bodies[4],...eyes])i.addEventListener('load',syncMedia);
  host.dataset.idleMotion='look';resize();syncMedia();prepareTrick();requestAnimationFrame(frame);
  const chatStyle=document.createElement('link');chatStyle.rel='stylesheet';chatStyle.href=new URL('conversation.css',path);document.head.append(chatStyle);
  const chatScript=document.createElement('script');chatScript.src=new URL('conversation.js',path);document.head.append(chatScript);
})();
