"use strict";
const portrait=document.querySelector(".portrait");
const pause=document.querySelector(".pause");
const printed=[...document.querySelectorAll(".printed")];
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const title=document.querySelector("#headline");
const reserve=[...title.querySelectorAll(".reserve")];
const titles=[
 ["Дизайн продуктов","и сайтов."],
 ["Проектирование","интерфейсов, запуск под ключ."],
 ["Улучшение","пользовательского пути."]
];
let run=0,stopped=motion.matches,current=0;
const pieces=Array.from({length:20},(_,i)=>{
 const slot=document.createElement("i"), tile=document.createElement("span");
 slot.className="piece";slot.style.setProperty("--col",String(i%4));slot.style.setProperty("--row",String(Math.floor(i/4)));slot.setAttribute("aria-hidden","true");slot.append(tile);
 const light=[.18,.34,.12,.27,.25,.12,.31,.16,.28,.13,.22,.33,.15,.25,.12,.24,.31,.19,.28,.12][i];
 tile.style.setProperty("--plate-glint",String(light));
 tile.style.setProperty(i%3===0?"--plate-cool":"--plate-warm",i%3===0?"6%":"4%");
 tile.style.backgroundPosition=((i%4)/3*100)+"% "+Math.floor(i/4)*25+"%";
 return {slot,tile,angle:0};
});
portrait.replaceChildren(...pieces.map(p=>p.slot));portrait.classList.add("ready");
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function show(i,n){
 const row=titles[current][i], p=printed[i], str=row.slice(0,n);
 p.textContent=str;
 if(n===row.length&&row.endsWith(".")){
  p.textContent=str.slice(0,-1);
  const dot=document.createElement("span");
  dot.className="dot";dot.textContent=".";p.append(dot);
 }
}
function selectTitle(index,full=false){
 current=index;
 title.dataset.title=String(index);
 printed.forEach((p,i)=>{
  reserve[i].textContent=titles[index][i];
  p.classList.remove("caret");show(i,full?titles[index][i].length:0);
 });
}
async function type(k){
 for(let i=0;i<printed.length;i++){
  if(!go(k))return false;
  const row=titles[current][i], p=printed[i];p.classList.add("caret");
  for(let n=1;n<=row.length;n++){
   if(!go(k))return false;
   show(i,n);await wait(row[n-1]===" "?40:49);
  }
  p.classList.remove("caret");
 }
 return go(k);
}
async function titleCycle(k,startFull){
 if(!startFull){selectTitle(current);await wait(180);if(!await type(k))return;}
 while(go(k)){
  await wait(3400);if(!go(k))return;
  for(let i=printed.length-1;i>=0;i--){
   const p=printed[i];p.classList.add("caret");
   for(let n=titles[current][i].length-1;n>=0;n--){
    if(!go(k))return;
    show(i,n);await wait(28);
   }
   p.classList.remove("caret");
  }
  selectTitle((current+1)%titles.length);
  await wait(160);if(!await type(k))return;
 }
}
function assemble(){for(const p of pieces){p.slot.style.zIndex="";p.tile.getAnimations().forEach(a=>a.cancel());p.tile.style.transform="";p.angle=0}portrait.dataset.phase="assembled"}
const transform=(deg,lift)=>"translateY("+(-lift)+"px) rotate("+deg+"deg)";
async function turn(p,to,delay,k,fast=false){
 await wait(delay);if(k!==run||document.hidden)return;
 p.slot.style.zIndex="1";
 const from=p.angle;p.angle=to;
 const effect=p.tile.animate([
   {transform:transform(from,0),boxShadow:"0 0 0 #0000",offset:0},
   {transform:transform(from,5),boxShadow:"0 4px 8px #1a1b1933",offset:.19},
   {transform:transform(to,5),boxShadow:"0 4px 8px #1a1b1933",offset:.81},
   {transform:transform(to,0),boxShadow:"0 0 0 #0000",offset:1}
 ],{duration:fast?460:620,easing:"cubic-bezier(.36,.04,.22,1)",fill:"both"});
 try{await effect.finished}catch{return}
 p.tile.style.transform=transform(to%360,0);p.angle=to%360;p.slot.style.zIndex="";effect.cancel();
}
// Choreograph several different portraits before resolving the grid.
const opening=[1,1,2,-1, 0,1,-1,2, -1,2,1,0, 2,-1,0,1, 1,0,2,-1];
const shift=[
 [6,1],[9,1],[10,2],[5,1],
 [2,1],[7,2],[8,1],[11,-1],[14,2],[18,1]
];
const echo=[
 [0,-1],[4,2],[12,1],
 [3,4],[13,1],[15,-1],
 [16,1],[17,-1],[19,2]
];
const go=k=>k===run&&!document.hidden;
function batch(cues,k,fast=false){
 return Promise.all(cues.map(([i,quarters,delay])=>{
  const p=pieces[i];
  return turn(p,p.angle+quarters*90,delay,k,fast);
 }));
}
async function cycle(k){
 while(go(k)){
  await wait(2600);if(!go(k))return;
  portrait.dataset.phase="unfolding";
  await batch(opening.flatMap((q,i)=>q?[[i,q,(i%4)*110+Math.floor(i/4)*205+(i%3)*36]]:[]),k);
  if(!go(k))return;
  portrait.dataset.phase="scrambled";
  await wait(1500);if(!go(k))return;
  portrait.dataset.phase="shifting";
  await batch(shift.map(([i,q],n)=>[i,q,n*109+(n%2)*50]),k);
  if(!go(k))return;
  await wait(1700);if(!go(k))return;
  portrait.dataset.phase="echo";
  await batch(echo.map(([i,q],n)=>[i,q,Math.floor(n/3)*412+(n%3)*142]),k);
  if(!go(k))return;
  await wait(2100);if(!go(k))return;
  portrait.dataset.phase="assembling";
  // Resolve from the centre out, carrying the spin forward rather than rewinding.
  await batch(pieces.flatMap((p,i)=>{
   const q=((p.angle/90%4)+4)%4;
   if(!q)return [];
   const ring=Math.abs(i%4-1.5)+Math.abs(Math.floor(i/4)-2);
   return [[i,4-q,Math.round(ring*185)+(i%4)*32]];
  }),k,true);
  if(!go(k))return;
  assemble();
 }
}
function setPaused(value,intro=false){
 const k=++run;stopped=value;assemble();
 selectTitle(motion.matches?0:current,true);
 pause.hidden=motion.matches;
 pause.toggleAttribute("data-paused",value);
 const label=value?"Возобновить анимацию":"Пауза анимации";
 pause.setAttribute("aria-label",label);
 pause.title=label;
 if(!value&&!document.hidden){titleCycle(k,!intro);cycle(k)}
}
pause.addEventListener("click",()=>setPaused(!stopped));
motion.addEventListener("change",()=>setPaused(motion.matches));
document.addEventListener("visibilitychange",()=>setPaused(stopped));
setPaused(stopped,true);
