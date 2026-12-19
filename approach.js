(() => {
 "use strict";
 const section=document.querySelector(".approach");
 const project=document.querySelector(".in-progress");
 if(!section||!project)return;
 const stack=section.parentElement;
 const hero=document.querySelector(".hero-cover");
 const product=document.querySelector(".product-cases");
 const footer=document.querySelector(".contact-panel");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const layers=()=>{
  document.documentElement.style.setProperty("--layer-width",document.documentElement.clientWidth+"px");
  section.style.setProperty("--approach-bleed","var(--layer-width)");
  if(hero)hero.style.setProperty("--hero-cover-height",hero.offsetHeight+"px");
  section.style.setProperty("--approach-height",section.offsetHeight+"px");
  stack.style.setProperty("--project-height",project.offsetHeight+"px");
  stack.toggleAttribute("data-layered",!reduced.matches);
 };
 const layerObserver=new ResizeObserver(layers);
 for(const layer of [project,section,hero])if(layer)layerObserver.observe(layer);
 window.addEventListener("resize",layers,{passive:true});
 reduced.addEventListener("change",layers);
 layers();

 const entries=[...section.querySelectorAll("[data-reveal]")].map(node=>({
  node, phase:node.matches(".phase-row")?[...node.parentElement.children].indexOf(node):-1,
  settled:false, last:-1
 }));
 const unit=n=>Math.max(0,Math.min(1,n));
 let frame=0;
 function paint(){
  frame=0;
  if(reduced.matches)return;
  const vh=document.documentElement.clientHeight;
  const box=section.getBoundingClientRect();
  const top=box.top;
  // Finish all three phases before the contact panel starts covering the approach.
  const left=Math.max(0,box.bottom-vh);
  const positions=entries.map(({node})=>node.getBoundingClientRect().top);
  // Sequence the timeline separately from the foreground section's arrival.
  // Reserve distinct windows after the project has gone, including on tall displays.
  const afterCover=Math.min(vh*.42,Math.max(1,left-top));
  const stage=[
   unit((vh*.39-top)/(vh*.28)),
   unit(-top/(afterCover*.54)),
   unit((-top-afterCover*.60)/(afterCover*.40))
  ];
  section.style.setProperty("--approach-shadow",String(.18*unit((vh-top)/(vh*.55))));
  for(const [cover,under] of [[product,hero],[footer,section]]){
   if(!cover||!under)continue;
   const edge=cover.getBoundingClientRect().top;
   const layer=under.getBoundingClientRect();
   const overlap=Math.min(vh,layer.bottom)-Math.max(0,edge,layer.top);
   cover.style.setProperty("--cover-shadow",String(.22*unit(overlap/110)));
  }
  entries.forEach((entry,index)=>{
   const y=positions[index];
   const gate=entry.phase<0?1:stage[entry.phase];
   if(y>=vh+12||gate===0)entry.settled=false;
   const start=vh*.96;
   // The approach is the last section: complete the last reveal before the scroll limit.
   const end=Math.min(start-32,Math.max(vh*.54,y-left+10));
   const inView=entry.settled||left<=1?1:unit((start-y)/(start-end));
   const progress=Math.min(gate,inView);
   entry.settled=progress===1;
   if(entry.last===progress)return;
   entry.last=progress;
   const smooth=progress*progress*(3-2*progress);
   if(entry.phase>=0){
    // Let the stage come into view before its marker lights up.
    const light=unit((progress-.22)/.68);
    entry.node.style.setProperty("--phase-glow",(light*light*(3-2*light)).toFixed(3));
   }
   const shift=entry.node.classList.contains("phase-row")?48:26;
   entry.node.style.setProperty("--reveal-opacity",smooth.toFixed(3));
   entry.node.style.setProperty("--reveal-offset",(shift*(1-smooth)).toFixed(2)+"px");
  });
 }
 function queue(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(paint);}
 window.addEventListener("scroll",queue,{passive:true});
 window.addEventListener("resize",queue,{passive:true});
 new ResizeObserver(queue).observe(section);
 reduced.addEventListener("change",()=>{
  if(!reduced.matches){
   for(const entry of entries){entry.settled=false;entry.last=-1;}
   paint();
  }
 });
 paint();

 for(const step of section.querySelectorAll(".phase-step")){
  const summary=step.querySelector("summary"), body=step.querySelector(".step-expand");
  let pinned=false,skipHover=false,closeTimer=0,fx=null;
  let expanded=step.open;
  step.setAttribute("data-enhanced","");
  step.toggleAttribute("data-expanded",expanded);
  function show(open){
   if(open===expanded)return;
   expanded=open;
   const start=step.open?body.getBoundingClientRect().height:0;
   const opacity=fx?Number(getComputedStyle(body).opacity):(step.open?1:0);
   if(fx){fx.cancel();fx=null;}
   step.toggleAttribute("data-expanded",open);
   if(reduced.matches||!body.animate){step.open=open;return;}
   if(!step.open)step.open=true;
   const end=open?body.scrollHeight:0;
   const animation=body.animate(
    [{height:start+"px",opacity},{height:end+"px",opacity:open?1:0}],
    {duration:open?390:290,easing:"cubic-bezier(.24,.7,.25,1)",fill:"both"}
   );
   fx=animation;
   animation.onfinish=()=>{
    if(fx!==animation)return;
    step.open=open;
    animation.cancel();
    fx=null;
   };
  }
  reduced.addEventListener("change",()=>{
   if(!reduced.matches||!fx)return;
   step.open=expanded;
   fx.cancel();
   fx=null;
  });
  summary.addEventListener("pointerenter",event=>{
   if(event.pointerType!=="mouse"||skipHover)return;
   clearTimeout(closeTimer);
   show(true);
  });
  step.addEventListener("pointerenter",()=>clearTimeout(closeTimer));
  step.addEventListener("pointerleave",event=>{
   if(event.pointerType!=="mouse")return;
   skipHover=false;
   if(!pinned)closeTimer=setTimeout(()=>show(false),80);
  });
  summary.addEventListener("click",event=>{
   event.preventDefault();
   clearTimeout(closeTimer);
   pinned=!pinned;
   if(!pinned)skipHover=true;
   show(pinned);
  });
  step.addEventListener("keydown",event=>{
   if(event.key!=="Escape"||!step.open)return;
   pinned=false;skipHover=true;clearTimeout(closeTimer);
   show(false);
  });
 }
})();
