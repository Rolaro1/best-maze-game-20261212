"use strict";
let run, animation, queue=[], nextMove=0, finishAt=0;
const sheet=$("sheet");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const directions={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],
  arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};

function enterGarden(index) {
  if(sheet.open) sheet.close();
  document.activeElement.blur();
  run=new Expedition(index);
  queue=[];
  finishAt=0;
  animation={from:run.cell,start:-1000,bump:-1000,hover:[],bits:[],left:false};
  $("gardenName").textContent=run.garden.name;
  $("stage").textContent="0"+(index+1);
  drawIsland(run.garden);
  updatePanel();
}
function updatePanel(message) {
  surveyMap(run);
  $("steps").textContent=run.steps;
  $("time").textContent=formatTime(run.seconds);
  $("count").textContent="×"+run.pollen;
  $("dig").setAttribute("aria-pressed",String(run.armed));
  $("dig").firstElementChild.textContent=run.armed?"Cancel":"Burrow";
  $("tip").textContent=message || (run.won?"You reached the red gate!":
    run.armed?"Choose a + across a hedge, or press a direction.":
    run.pollen?"Spend one bloom to tunnel through a hedge.":
    "Pick a golden flower to burrow through a hedge.");
}
function toggleDig() {
  if(run.won || sheet.open) return;
  queue=[];
  animation.hover=[];
  if(!run.pollen) {
    chime("wall");
    updatePanel("Hop onto a golden flower to charge Burrow.");
  } else {
    run.armed=!run.armed;
    chime("button");
    updatePanel();
  }
  $("dig").blur();
}
function hop(to) {
  if(sheet.open || run.won) return;
  const from=run.cell, event=run.move(to), now=performance.now();
  chime(event);
  animation.hover=[];
  if(event==="wall"){
    animation.bump=reduced?-1000:now;
    queue=[];
    if(run.armed) updatePanel("Aim at a + across a hedge. Space cancels.");
    return;
  }
  animation.from=from;
  animation.start=reduced?-1000:now;
  if(Math.abs(to-from)===1) animation.left=to<from;
  if(event==="finish"){
    queue=[];
    finishAt=now+(reduced?10:850);
  }
  if(!reduced && event!=="hop") {
    const [x,y]=gridMetrics(run.garden).point(to);
    animation.bits=Array.from({length:run.won?75:22},(_,i)=>({
      x,y,dx:(Math.random()-.5)*(run.won?165:55),dy:-Math.random()*75,
      time:now+Math.random()*150,color:["#ff5c36","#fff398","#ffbe23","#ffffff"][i%4]
    }));
  }
  updatePanel();
}
function gameLoop(now) {
  if(!sheet.open) {
    if(queue.length && now>=nextMove){
      hop(queue.shift());
      nextMove=now+138;
    }
    const time=formatTime(run.seconds);
    if($("time").textContent!==time) $("time").textContent=time;
    drawJourney(run,animation,reduced?1000:now);
    if(finishAt && now>=finishAt) {
      finishAt=0;
      victory();
    }
  }
  requestAnimationFrame(gameLoop);
}

function showSheet(title,body,actions) {
  run.freeze();
  animation.hover=[];
  queue=[];
  sheet.innerHTML="<h1>"+title+"</h1>"+body;
  for(const [name,callback,style=""] of actions) {
    const button=document.createElement("button");
    button.className=style;
    button.innerHTML="<span>"+name+"</span>";
    button.onclick=callback;
    sheet.append(button);
  }
  if(!sheet.open) sheet.showModal();
  sheet.querySelector("button").focus({preventScroll:true});
}
function resume() {
  sheet.close();
  run.resume();
  document.activeElement.blur();
}
function pauseGame() {
  if(run.won || sheet.open) return;
  showSheet("Trail paused","",[
    ["Resume",resume,"action"],["Restart garden",()=>enterGarden(run.garden.index)],
    ["Choose garden",chooseGarden],["How to play",instructions]
  ]);
}
function instructions(){
  showSheet("How to play",'<div class="guide">'+
    '<p>Guide the rabbit to the red EXIT. The clock starts with your first hop.</p>'+
    '<p>Use WASD or the arrow keys. Click along a straight path to hop to a turn.</p>'+
    '<p>Pick a sunbloom. Choose Burrow or press Space, then click a + or move into a hedge. The tunnel stays open.</p>'+
    '<p>The map reveals nearby paths. Beat the garden’s step count for a better grade. Every second counts too.</p></div>',
    [["Back to the trail",resume,"action"]]);
}
function chooseGarden() {
  const options=gardens.map((g,i)=>[g.name,()=>enterGarden(i),"choice"+(i===run.garden.index?" selected":"")]);
  showSheet("Choose a garden","",[...options,["Back",run.won?victory:resume]]);
  sheet.querySelectorAll(".choice").forEach((button,i)=>{
    const g=growHedges(i), cv=document.createElement("canvas");
    cv.width=g.cols*3+1;
    cv.height=g.rows*3+1;
    const c=cv.getContext("2d");
    box(c,["#388043","#22624a","#206466"][i],0,0,cv.width,cv.height);
    g.paths.forEach((near,n)=>{
      box(c,"#ffe096",1+3*(n%g.cols),1+Math.floor(n/g.cols)*3,near.has(n+1)?3:2,2);
      if(near.has(n+g.cols)) box(c,"#ffe096",1+3*(n%g.cols),3+Math.floor(n/g.cols)*3,2,1);
    });
    button.prepend(cv);
    button.insertAdjacentHTML("beforeend","<strong>"+g.level+"<br>"+g.cols+" × "+g.rows+"</strong>");
  });
}
function victory() {
  const g=run.garden,last=g.index===gardens.length-1;
  showSheet(last?"Island complete!":"Exit reached!",
    "<p>"+g.name+" · "+run.percent+"% explored</p>"+
    '<div class="report"><div><span>Time</span><strong>'+formatTime(run.seconds)+'</strong></div>'+
    '<div><span>Steps</span><strong>'+run.steps+'</strong></div>'+
    '<div><span>Grade</span><strong class="rank">'+run.grade+'</strong></div></div>'+
    "<p>Par "+g.par+" steps · Burrows used "+run.burrows.length+"</p>",
    [[last?"Choose a garden":"Next garden",last?chooseGarden:()=>enterGarden(g.index+1),"action"],
      ["Play again",()=>enterGarden(g.index)]]);
}
function targetAt(e){
  const r=$("actors").getBoundingClientRect(), g=run.garden, {left,top}=gridMetrics(g);
  const x=Math.floor(((e.clientX-r.left)*460/r.width-left)/g.size);
  const y=Math.floor(((e.clientY-r.top)*318/r.height-top)/g.size);
  return x<0 || x>=g.cols || y<0 || y>=g.rows ? null : y*g.cols+x;
}
function mouseRoute(e){
  const target=targetAt(e);
  return target===null || run.won ? [] : run.straightRun(target);
}
$("actors").onpointermove=e=>{ animation.hover=mouseRoute(e); };
$("actors").onpointerleave=()=>{ animation.hover=[]; };
$("actors").onpointerdown=e=>{
  if(e.button || run.won) return;
  queue=mouseRoute(e);
  if(!queue.length) {
    if(targetAt(e)!==null) updatePanel(run.armed?"Click a + to open a tunnel.":"Click in a straight line from the rabbit.");
    return;
  }
  nextMove=0;
};
function toggleSound() {
  muted=!muted;
  awaken();
  drawIcons(muted);
  $("sound").setAttribute("aria-pressed",String(!muted));
  if(!muted) chime("button");
  $("sound").blur();
}
$("sound").onclick=toggleSound;
$("pause").onclick=pauseGame;
$("help").onclick=()=>{if(!run.won) instructions();};
$("gardens").onclick=()=>{if(!run.won) chooseGarden();};
$("restart").onclick=()=>enterGarden(run.garden.index);
$("dig").onclick=toggleDig;
document.addEventListener("pointerdown",awaken);
document.addEventListener("keydown",e=>{
  if(e.ctrlKey || e.altKey || e.metaKey) return;
  awaken();
  const key=e.key.toLowerCase();
  if(key==="m" && !e.repeat) toggleSound();
  if(key==="r" && !e.repeat) return enterGarden(run.garden.index);
  if(sheet.open || run.won) return;
  if(key==="escape" && !e.repeat) {
    e.preventDefault();
    return run.armed?toggleDig():pauseGame();
  }
  if(key==="?" || key==="/") return instructions();
  if(key==="g") return chooseGarden();
  if(key===" " && document.activeElement.tagName!=="BUTTON"){
    e.preventDefault();
    if(!e.repeat) toggleDig();
    return;
  }
  if(!Object.hasOwn(directions,key)) return;
  e.preventDefault();
  if(e.repeat && performance.now()-animation.keyAt<110) return;
  document.activeElement.blur();
  animation.keyAt=performance.now();
  queue=[];
  const [dx,dy]=directions[key];
  hop(run.cell+dy*run.garden.cols+dx);
});
sheet.oncancel=e=>{
  e.preventDefault();
  if(run.won) victory();
  else resume();
};
document.onvisibilitychange=()=>{if(document.hidden && run.steps) pauseGame();};
waterGarden();
drawIcons(muted);
enterGarden(0);
requestAnimationFrame(gameLoop);
