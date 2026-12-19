(() => {
 "use strict";
 const door=document.querySelector(".contact-door");
 if(!door||!("IntersectionObserver" in window))return;
 const shutter=door.querySelector(".contact-shutter");
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 const pause=document.querySelector(".pause");
 const enabled=()=>!motion.matches&&!pause?.hasAttribute("data-paused");
 const repeatDelay=10000;
 let visible=false,timer=0;
 function stop(){
  clearTimeout(timer);
  timer=0;
  door.removeAttribute("data-play");
 }
 function play(){
  if(visible&&!document.hidden&&enabled())door.setAttribute("data-play","");
 }
 const observer=new IntersectionObserver(entries=>{
  const wasVisible=visible;
  visible=entries.at(-1).intersectionRatio>=.88;
  if(!visible)stop();
  else if(!wasVisible)play();
 },{threshold:.88,rootMargin:"0px 0px -24px"});
 shutter.addEventListener("animationend",event=>{
  if(event.animationName!=="contact-peek")return;
  stop();
  if(visible&&!document.hidden&&enabled())timer=setTimeout(()=>{
   timer=0;
   play();
  },repeatDelay);
 });
 function sync(){
  stop();
  visible=false;
  observer.disconnect();
  const animate=enabled();
  door.toggleAttribute("data-ready",animate);
  if(animate&&!document.hidden)observer.observe(door);
 }
 motion.addEventListener("change",sync);
 pause?.addEventListener("click",sync);
 document.addEventListener("visibilitychange",sync);
 sync();
})();
