(() => {
 "use strict";
 const links=[...document.querySelectorAll(".reel-work")];
 const panels=[...document.querySelectorAll(".reel-panel")];
 if(!links.length||links.length!==panels.length)return;
 let active=0;
 function select(index){
  if(index===active)return;
  links[active].removeAttribute("data-selected");
  panels[active].removeAttribute("data-current");
  panels[active].setAttribute("aria-hidden","true");
  links[index].setAttribute("data-selected","");
  panels[index].setAttribute("data-current","");
  panels[index].removeAttribute("aria-hidden");
  active=index;
 }
 links.forEach((link,index)=>{
  link.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")select(index);});
  link.addEventListener("focus",()=>{if(link.matches(":focus-visible"))select(index);});
  link.addEventListener("keydown",event=>{
   if(event.key!=="ArrowUp"&&event.key!=="ArrowDown")return;
   event.preventDefault();
   const next=(index+(event.key==="ArrowUp"?-1:1)+links.length)%links.length;
   select(next);links[next].focus();
  });
 });
})();
