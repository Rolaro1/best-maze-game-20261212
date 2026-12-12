"use strict";
const $ = id => document.getElementById(id);
const ctx = id => $(id).getContext("2d");
function box(c,color,x,y,w,h) {
  c.fillStyle = color;
  c.fillRect(Math.round(x),Math.round(y),w,h);
}
function oval(c,color,x,y,a,b) {
  for (let j=-b;j<=b;j++) {
    const r = Math.round(a*Math.sqrt(1-j*j/((b+.2)*(b+.2))));
    box(c,color,x-r,y+j,2*r+1,1);
  }
}
function stamp(c,rows,x,y,colors,flip=false) {
  rows.forEach((row,j) => {
    for (let i=0;i<row.length;i++) if (colors[row[i]])
      box(c,colors[row[i]],x+(flip ? row.length-1-i : i),y+j,1,1);
  });
}

const ink = "#183f3a";
const fur = {x:"#493333",w:"#fffef1",p:"#ff8d85",s:"#e6c6a5",r:"#e83737",o:"#ff852c",y:"#ffea67"};
const rabbit = [
  "....xxx.....xxx....",
  "...xwwwx...xwwwx...",
  "...xwpwx...xwpwx...",
  "...xwpwx...xwpwx...",
  "...xwpwx...xwpwx...",
  "...xwpwxxxxxwpwx...",
  "...xwwwwwwwwwwwx...",
  "..xwwwwwwwwwwwwwx..",
  "..xwwwwwwwwwwwwwx..",
  ".xwwwwxxwwwwwxxwwx.",
  ".xwwwwxxwwwwwxxwwx.",
  ".xwwwwxxwwwwwxxwwx.",
  ".xwwppwwwxxwwwppwx.",
  ".xswwwwwwwwwwwwwsx.",
  "..xsswwwwwwwwwssx..",
  ".xxxsssssssssssx...",
  "xorrxxxxxxxxxxxx...",
  "xrrxroooooooyyrx...",
  ".xxwxrrrrrrrrrx....",
  "xwwxwwxwwwwxwwx....",
  "xssxwsxwwwwxwsx....",
  ".xxxswwsssswwsx....",
  "...xwwxxxxxxwwx....",
  "...xxx......xxx...."
];
const sunflower = [
  "........xxx........",
  "....xx.xyyyx.xx....",
  "...xyyxyywyxyyyx...",
  "...xyyyyyyyyyyyx...",
  "..xwyyyoooooyyywx..",
  ".xwwyyoxxxxxoyywwx.",
  ".xyyyoxbbbbbxoyyyx.",
  "..xyyoxbyybbxoyyx..",
  ".xyyyoxbbbbbxoyyyx.",
  ".xyyyyoxxxxxoyyyyx.",
  "..xoyyyoooooyyyox..",
  "...xyyyyyyyyyyyx...",
  "...xooxyyyyyxoox...",
  ".gg.xx.xooox.xx.gg.",
  ".glgg...xxx...gglg.",
  "..gllgg.gsg.ggllg..",
  "...gssgggsgggssg...",
  "....gggsgsssggg....",
  ".......ggsgg......."
];
function drawBloom(c,x,y) {
  stamp(c,sunflower,x-9,y-10,{x:"#9e4816",b:"#bc5222",o:"#ff9615",y:"#ffdc22",
    w:"#fff997",l:"#c4f151",s:"#6dc83c",g:"#265c36"});
}
function drawGate(c,x,y) {
  const oak="#703834";
  box(c,oak,x-12,y-17,25,20);
  box(c,"#4a2d36",x-7,y-10,15,14);
  for (const i of [-11,8]) {
    box(c,"#e57535",x+i,y-11,4,14);
    box(c,"#ffb14b",x+i,y-10,2,12);
    box(c,oak,x+i-1,y+1,6,4);
    box(c,"#efb679",x+i,y+1,4,3);
  }
  for (let n=0;n<3;n++) box(c,["#994039","#e58950","#ffe698"][n],x-8-n*2,y+2+n*2,17+n*4,2);
  for(let j=0;j<11;j++){
    const w = 6+j;
    box(c,oak,x-w-1,y-23+j,2*w+3,3);
    box(c,j<2?"#ffbc50":j%3?"#fb5539":"#bb3430",x-w,y-23+j,2*w+1,1);
  }
  box(c,"#ffcf54",x-15,y-12,31,1);
  for(let i=-9;i<=9;i+=18) box(c,"#ffef71",x+i-1,y-8,3,4);
  sparkle(c,x,y-4,"#ffed7b",3);
}
function sparkle(c,x,y,color,r=2) {
  box(c,color,x-r,y,r*2+1,1);
  box(c,color,x,y-r,1,r*2+1);
}

// Lettering drawn on a nine-row grid with one shared outline.
function drawWordmark() {
  const c=ctx("logo");
  const glyphs={
    B:[30,31,27,27,30,27,27,31,30],l:[6,6,6,6,6,6,6,7,3],
    o:[0,0,14,31,27,27,27,31,14],m:[0,0,108,254,219,219,219,219,219],
    t:[0,6,15,15,6,6,6,7,3],r:[0,0,13,15,14,12,12,12,12],
    a:[0,0,14,31,3,15,27,31,15],i:[3,0,3,3,3,3,3,3,3]
  };
  const dots=[];
  let x=34;
  for(const letter of "Bloomtrail"){
    const rows=glyphs[letter], width=Math.max(...rows).toString(2).length;
    rows.forEach((row,y) => {
      for(let i=0;i<width;i++) if(row & 1<<(width-1-i)) dots.push([x+i*2,10+y*2]);
    });
    x+=2*(width+1);
  }
  for(const [pad,dy,col] of [[3,3,"#11494a"],[2,0,"#11494a"],[0,2,"#cc7840"],[0,0,""]]){
    for(const [u,v] of dots) box(c,col || (v<22?"#fffce1":"#ffda69"),u-pad,v+dy-pad,2+pad*2,2+pad*2);
  }
  c.save();
  c.scale(1.5,1.5);
  drawBloom(c,10,14);
  c.restore();
}
function drawIcons(muted) {
  drawWordmark();
  drawBloom(ctx("bloom"),12,13);
  const t=ctx("clock");
  box(t,ink,8,0,6,4);
  oval(t,ink,11,12,9,9);
  oval(t,"#ffb437",11,12,7,7);
  oval(t,"#fff8d1",11,12,6,6);
  box(t,ink,10,6,2,7);
  box(t,ink,11,12,5,2);
  const f=ctx("feet");
  for (const [x,y] of [[5,9],[16,4]]) {
    oval(f,ink,x,y,3,4);
    box(f,ink,x-2,y+6,5,3);
    for(let i=-1;i<=1;i++) box(f,ink,x+3*i-1,y-6+Math.abs(i),2,2);
  }
  const a=ctx("compass");
  oval(a,ink,10,10,9,9);
  oval(a,"#eab463",10,10,7,7);
  oval(a,"#fff4bc",10,10,6,6);
  for(let j=-5;j<=5;j++){
    const w=Math.floor((6-Math.abs(j))/2);
    box(a,j<0?"#ed5340":ink,10-j-w,10+j,w*2+1,1);
  }
  const s=$("sound").firstElementChild.getContext("2d");
  s.clearRect(0,0,18,18);
  box(s,ink,1,6,4,6);
  for(let j=0;j<5;j++) box(s,ink,4+j,6-j,1,6+j*2);
  for(let j=-3;j<=3;j++) {
    if(muted){
      for(const k of [-1,1]) box(s,"#b74532",13+k*j,9+j,2,2);
    } else {
      box(s,ink,12-Math.floor(Math.abs(j)/2),9+j,2,1);
      box(s,ink,16-Math.floor(Math.abs(j)/2),8+2*j,2,2);
    }
  }
  const p=$("pause").firstElementChild.getContext("2d");
  for (const x of [3,11]) box(p,ink,x,2,4,14);
  const m=ctx("mouse");
  oval(m,ink,7,9,6,8);
  oval(m,"#fff3cb",7,9,4,6);
  box(m,"#ed673b",4,4,3,5);
  box(m,ink,6,2,2,7);
  box(m,ink,1,8,11,1);
}
