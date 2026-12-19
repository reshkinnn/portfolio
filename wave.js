(() => {
 "use strict";
 const field=document.querySelector(".tile-wave");
 const stage=field.parentElement, portrait=stage.querySelector(".portrait");
 const hero=stage.querySelector(".hero"), header=stage.querySelector(".head");
 const pause=document.querySelector(".pause");
 const media=matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
 const life=650;
 let grid=null,sources=[],active=new Set(),frame=0,last=null;
 const canMove=()=>media.matches&&!document.hidden&&!pause.hasAttribute("data-paused");
 const tone=(c,r)=>21+((c*19+r*41+c*r*9)%46+46)%46;

 function clear(){
  sources=[];last=null;
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  for(const tile of active)tile.classList.remove("is-raised");
  active.clear();
 }
 function build(){
  clear();
  field.style.width=document.documentElement.clientWidth+"px";
  field.style.height=Math.round(hero.getBoundingClientRect().bottom-stage.getBoundingClientRect().top-1)+"px";
  const box=field.getBoundingClientRect(), face=portrait.getBoundingClientRect();
  if(!box.width||!box.height||!face.width)return;
  const unit=face.width/134, size=34*unit, edge=32*unit;
  const ox=face.left-box.left, oy=face.top-box.top;
  const nodes=document.createDocumentFragment(), cells=[];
  field.style.setProperty("--wave-edge",edge+"px");
  for(let r=Math.floor(-oy/size);oy+r*size<box.height;r++){
   for(let c=Math.floor(-ox/size);ox+c*size<box.width;c++){
    if(c>=0&&c<4&&r>=0&&r<5)continue;
    const x=ox+c*size,y=oy+r*size;
    const tile=document.createElement("span");
    tile.className="wave-plaque";
    tile.style.left=x+"px";tile.style.top=y+"px";
    tile.style.setProperty("--tone",tone(c,r)+"%");
    cells.push({tile,x:x+edge/2,y:y+edge/2});
    nodes.append(tile);
   }
  }
  field.replaceChildren(nodes);
  grid={cells,size,edge,ox,oy};
 }

 function render(now){
  frame=0;
  if(!canMove()){clear();return;}
  sources=sources.filter(s=>now-s.time<life);
  const next=new Set();
  if(sources.length){
   const spread=grid.size*.94;
   for(const {tile,x,y} of grid.cells){
    let amplitude=0;
    for(const source of sources){
     const age=Math.max(0,now-source.time);
     const front=grid.size*age*.0076;
     const dx=x-source.x,dy=y-source.y;
     if(Math.abs(dx)>front+spread||Math.abs(dy)>front+spread)continue;
     const delta=(Math.hypot(dx,dy)-front)/spread;
     if(Math.abs(delta)>=1)continue;
     amplitude=Math.max(amplitude,(.5+.5*Math.cos(Math.PI*delta))*(1-age/life)**1.65);
    }
    if(amplitude<.025)continue;
    tile.style.setProperty("--lift",(grid.edge*.23*amplitude).toFixed(2)+"px");
    tile.style.setProperty("--scale",(1+amplitude*.071).toFixed(3));
    tile.style.setProperty("--heat",(24*amplitude).toFixed(1)+"%");
    if(!active.has(tile))tile.classList.add("is-raised");
    next.add(tile);
   }
  }
  for(const tile of active)if(!next.has(tile))tile.classList.remove("is-raised");
  active=next;
  if(sources.length)frame=requestAnimationFrame(render);
 }

 window.addEventListener("pointermove",e=>{
  if(!grid||!canMove()||e.pointerType!=="mouse"||!stage.contains(e.target))return;
  const box=field.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
  if(x<0||y<0||x>=box.width||y>=box.height){last=null;return;}
  const c=Math.floor((x-grid.ox)/grid.size),r=Math.floor((y-grid.oy)/grid.size);
  if((c+r)%2!==0)return;
  if(x-grid.ox-c*grid.size>=grid.edge||y-grid.oy-r*grid.size>=grid.edge)return;
  const time=performance.now();
  if(last&&((last.c===c&&last.r===r)||time-last.time<55))return;
  last={c,r,x,y,time};sources.push(last);
  if(sources.length>12)sources.shift();
  if(!frame)frame=requestAnimationFrame(render);
 },{passive:true});
 window.addEventListener("resize",build,{passive:true});
 window.addEventListener("blur",clear);
 window.addEventListener("pointercancel",clear);
 document.addEventListener("visibilitychange",clear);
 pause.addEventListener("click",clear);
 media.addEventListener("change",clear);
 const resize=new ResizeObserver(build);
 resize.observe(header);resize.observe(hero);resize.observe(portrait);
 build();
})();
