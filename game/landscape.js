"use strict";
function gridMetrics(g) {
  const w=g.size*g.cols, h=g.size*g.rows, left=Math.floor((460-w)/2), top=Math.floor((318-h)/2);
  const point = n => [left+Math.floor((n%g.cols+.5)*g.size),top+Math.floor((Math.floor(n/g.cols)+.5)*g.size)];
  return {w,h,left,top,point};
}
function waterGarden() {
  const c=ctx("pond"), r=seeded(806);
  const water=c.createLinearGradient(0,0,0,400);
  water.addColorStop(0,"#8be8d9");
  water.addColorStop(.54,"#51c9cb");
  water.addColorStop(1,"#3eb4ba");
  box(c,water,0,0,640,400);
  for(let i=0;i<1150;i++){
    const x=r()*640,y=r()*400;
    box(c,["#cefff394","#209cab4d","#39b9b867","#eafff8ba"][i%4],x,y,2+Math.floor(14*r()),1);
    if(i%3===1) box(c,"#9ef2df9c",x+4,y+2,6,1);
    if(i%17===1) sparkle(c,x,y,"#eeffff");
  }
  for(const [x,y,sz] of [[9,64,13],[24,55,7],[602,379,16],[629,362,9],[616,395,8],[464,224,9],[6,275,9],[18,373,16],[42,395,12],[9,398,8],[620,46,13],[638,54,8],[314,13,8],[203,355,7],[454,84,12],[628,213,9],[292,391,11]]) {
    oval(c,"#258c89",x,y+3,sz,Math.ceil(sz*.7));
    oval(c,"#408f58",x,y+1,sz,Math.ceil(sz*.7));
    oval(c,"#cbeb66",x,y-1,sz,Math.ceil(sz*.7));
    oval(c,"#86c84f",x,y,sz-1,Math.ceil(sz*.7)-1);
    for(let j=0;j<sz;j++) box(c,"#49bdbc",x+j,y+Math.floor(j/3),1,Math.ceil(j/3));
    if(sz>=12) daisy(c,x-2,y-4,"#ff9eae",3);
  }
}
function daisy(c,x,y,color,s=1) {
  for (const [a,b] of [[0,1],[-1,0],[1,0],[0,-1]]) oval(c,color,x+a*s*1.5,y+b*s,s,s);
  box(c,"#ed831f",x-s,y-s+1,2*s,2*s);
  box(c,"#ffe558",x-s,y-s,2*s,s);
}

function drawIsland(g) {
  const {left,top,w,h,point}=gridMetrics(g);
  const c=ctx("island"), r=seeded(g.seed+32);
  c.clearRect(0,0,460,318);
  // Narrow bands of turf, exposed earth and reflected light at the waterline.
  for(let x=-17;x<w+18;x++){
    const edge=Math.max(0,Math.abs(x-w/2)-w/2);
    const notch=edge>11 ? Math.floor(Math.pow(edge-11,1.55)) : 0;
    const rough=Math.round(1.5*Math.sin(x/4)+r()*1.3);
    const y=top-15+notch+rough, depth=h+30-notch*2-rough+Math.round(1.5*Math.sin(x/6));
    for(const [dy,color] of [[11,"#8be8d5"],[9,"#267c79"],[7,"#624839"],[5,"#b96532"],[3,"#ec9746"],[1,"#38763c"],[-2,"#aadd4e"]]){
      box(c,color,x+left,y+dy,1,depth);
    }
    if(r()<.2) box(c,"#91432c",left+x,y+depth+3,2,3);
  }
  for(let n=0;n<3400;n++){
    const x=left-15+r()*(w+30), y=top-14+r()*(h+23);
    box(c,n%2?"#78bb3b":"#dfed67",x,y,2,1);
  }
  box(c,"#ffdfa0",left,top,w,h);
  for(let i=0;i<2100;i++){
    const x=left+3+r()*(w-6),y=top+3+r()*(h-6);
    box(c,["#efbf79","#ffedb4","#ffe6a4"][i%3],x,y,i%5===0?3:1,1);
    if(i%9===0) box(c,"#fff0be",x+2,y-1,2,1);
  }
  const lines=[];
  for(let y=0;y<=g.rows;y++) for(let x=0;x<=g.cols;x++){
    const n=y*g.cols+x, a=left+x*g.size,b=top+y*g.size;
    if(x<g.cols && (!y || y===g.rows || !g.paths[n].has(n-g.cols))) lines.push([a,b,g.size,0]);
    if(y<g.rows && (!x || x===g.cols || !g.paths[n].has(n-1))) lines.push([a,b,0,g.size]);
  }
  const palettes=[
    ["#1a533c","#237043","#2f9141","#55ae3b","#85d340","#c5eb56"],
    ["#184b40","#226b4a","#26844b","#3ca94f","#74ca41","#b3e95a"],
    ["#174355","#1d6461","#238467","#35aa69","#67ca65","#aeea65"]
  ];
  const p=palettes[g.index], b=g.index===2?3:4;
  const layers = [
    [4,b+2,"#dca560"], [3,b+1,p[0]], [1,b+1,p[0]], [1,b,p[1]],
    [-1,b,p[2]], [-3,b,p[0]], [-3,b-1,p[4]], [-2,b-1,p[3]]
  ];
  for(const [offset,radius,color] of layers){
    for(const [x,y,u,v] of lines){
      box(c,color,x-radius,y+offset-radius,u+2*radius+1,v+2*radius+1);
    }
  }
  for(const [x,y,u,v] of lines) {
    for(let n=0;n<g.size;n+=2) {
      const a=x+(u?n:0), d=y+(v?n:0);
      const dx=u?0:Math.round((r()-.5)*(b*2-2)),dy=u?Math.round((r()-.5)*(b*2-2)):0;
      const i=r();
      box(c,i<.3?p[2]:p[4],a+dx-1,d+dy-4,2+Math.floor(r()*2),2);
      box(c,i<.35?p[3]:p[5],a+dx,d+dy-5,2,1);
      if(u && r()<.6) box(c,p[2],a,d+2,2,2);
    }
    if(r()<.23) {
      const nx=x+u*.5,ny=y+v*.5;
      daisy(c,nx,ny-3,r()<.5?"#fff9d5":g.hue);
      box(c,"#fff7c4",nx+3,ny,1,1);
    }
  }
  // Flowering borders grow outside the navigable grid.
  for(let n=0;n<180;n++){
    let x=left-11+r()*(w+22), y=top-12+r()*(h+23);
    if(n%3) y=top+(n%2?h+9:-12)+r()*3;
    else x=left+(n%2?w+11:-13)+r()*3;
    oval(c,p[2],x,y,3,2);
    oval(c,p[4],x-1,y-2,2,2);
    if(r()<.67) daisy(c,x,y-3,["#fffce9","#ff8270",g.hue,"#ffcf47"][n%4],n%5===0?2:1);
  }
  const [ex,ey]=point(g.exit);
  drawGate(c,ex,ey);
  $("exit").style.left=ex/4.6+"%";
  $("exit").style.top=(ey-24)/3.18+"%";
}

function drawJourney(run, animation, now) {
  const c=ctx("actors"), g=run.garden, {point}=gridMetrics(g);
  const t=now/1000;
  c.clearRect(0,0,460,318);
  for(const [a,b] of run.burrows) {
    const [x,y]=point(a),[u,v]=point(b);
    oval(c,"#99502e",(x+u)/2,(y+v)/2,5,4);
    oval(c,"#ffb724",(x+u)/2,(y+v)/2-1,4,3);
  }
  c.beginPath();
  run.history.forEach((n,i) => {
    const [x,y]=point(n);
    if(!i) c.moveTo(x,y);
    else c.lineTo(x,y);
  });
  c.lineWidth=6;
  c.strokeStyle="#ffb44e";
  c.lineJoin="round";
  c.stroke();
  c.lineWidth=3;
  c.strokeStyle="#e66932";
  c.setLineDash([4,3]);
  c.stroke();
  c.setLineDash([]);
  if(run.steps){
    const [x,y]=point(g.start);
    oval(c,"#9c4828",x,y,5,5);
    oval(c,"#ff7737",x,y,4,4);
    oval(c,"#ffed98",x,y,2,2);
  }
  for(const flower of g.flowers) {
    const [a,b]=point(flower);
    oval(c,"#c28b4e",a,b+7,7,2);
    drawBloom(c,a,b-1+Math.round(Math.sin(t*3+flower)));
    sparkle(c,a+9,b-9,"#fffce7",Math.round(1+Math.sin(t*4)));
  }
  if(run.armed) for(const target of g.neighbors[run.cell]) {
    if (!run.canDig(target)) continue;
    const [x,y]=point(target);
    oval(c,"#174d3a",x,y,7,7);
    oval(c,"#fff39f",x,y,6,6);
    sparkle(c,x,y,"#287340",4);
  }
  for (const n of animation.hover) {
    const [x,y]=point(n);
    oval(c,"#fffbea",x,y,4,4);
    oval(c,"#318079",x,y,3,3);
  }
  const [x,y]=point(run.cell), [u,v]=point(animation.from);
  const ease=Math.min(1,(now-animation.start)/120);
  const px=Math.round(u+(x-u)*ease), py=Math.round(v+(y-v)*ease);
  const hop=Math.round(Math.sin(ease*Math.PI)*5);
  const knock=Math.max(0,1-(now-animation.bump)/185);
  oval(c,"#bd8252",px,py+7,10,3);
  stamp(c,rabbit,px-9+Math.round(knock*Math.sin(now/14)*3),py-16-hop,fur,animation.left);
  if(!run.won) {
    const top=py-26-hop+Math.round(1.4*Math.sin(5*t));
    for(let i=0;i<7;i++) box(c,"#813223",px-6+i,top+i,13-i*2,2);
    for(let i=0;i<5;i++) box(c,i?"#ff542b":"#ffb741",px-4+i,top+i+1,9-i*2,1);
  }
  for(const particle of animation.bits){
    const age=(now-particle.time)/750;
    if(age>=0 && age<1) {
      box(c,particle.color,particle.x+particle.dx*age,particle.y+particle.dy*age+45*age*age,3,3);
    }
  }
}
