(() => {
 "use strict";
 const root=document.documentElement;
 const enabled=matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
 let frame=0,goal=0,position=0,lastPaint=0,previousTime=0;
 const max=()=>Math.max(0,document.scrollingElement.scrollHeight-root.clientHeight);
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const stop=()=>{
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  root.classList.remove("wheel-easing");
 };
 const eligibleTarget=target=>!target?.closest?.("[data-native-scroll],textarea,select,[contenteditable=true]");
 function tick(time){
  const limit=max();
  goal=clamp(goal,0,limit);
  if(Math.abs(window.scrollY-lastPaint)>2){stop();return;}
  const dt=clamp(time-previousTime,1,50);
  previousTime=time;
  position+=(goal-position)*(1-Math.exp(-dt/76));
  const settled=Math.abs(goal-position)<.65;
  window.scrollTo({top:settled?goal:position,behavior:"instant"});
  lastPaint=window.scrollY;
  if(settled){stop();return;}
  frame=requestAnimationFrame(tick);
 }
 window.addEventListener("wheel",e=>{
  if(!enabled.matches||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.shiftKey||
     !e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||!eligibleTarget(e.target))return;
  const limit=max();
  if(!limit)return;
  const live=window.scrollY;
  const scale=e.deltaMode===1?16:e.deltaMode===2?root.clientHeight:1;
  const delta=e.deltaY*scale;
  if(!frame||Math.abs(live-lastPaint)>2||Math.sign(goal-live)!==Math.sign(delta)){
   stop();goal=position=lastPaint=live;
  }
  const next=clamp(goal+delta,Math.max(0,live-850),Math.min(limit,live+850));
  if(!frame&&next===live)return;
  e.preventDefault();
  goal=next;
  if(!frame){
   root.classList.add("wheel-easing");
   previousTime=performance.now();
   frame=requestAnimationFrame(tick);
  }
 },{passive:false});
 for(const event of ["pointerdown","touchstart","keydown","hashchange","blur","pagehide"]){
  window.addEventListener(event,stop,{passive:true});
 }
 enabled.addEventListener("change",stop);
})();
