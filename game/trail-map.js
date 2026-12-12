"use strict";
function surveyMap(run) {
  const c=ctx("map"),{cols,rows,paths,exit}=run.garden;
  const s=Math.floor(Math.min(252/cols,164/rows)),a=Math.floor((256-s*cols)/2),b=Math.floor((168-s*rows)/2);
  const xy=n=>[a+n%cols*s,b+Math.floor(n/cols)*s];
  box(c,"#23564e",0,0,256,168);
  for (let n=0;n<paths.length;n++) {
    const [x,y]=xy(n);
    if(!run.survey.has(n)) {
      box(c,"#377165",x+1,y+1,s-1,s-1);
      box(c,"#528b77",x+s/2,y+s/2,2,2);
      continue;
    }
    box(c,"#bfdf8b",x+2,y+2,s-3,s-3);
    if(paths[n].has(n+1) && run.survey.has(n+1)) box(c,"#bfdf8b",x+s-1,y+2,3,s-3);
    if(paths[n].has(n+cols) && run.survey.has(n+cols)) box(c,"#bfdf8b",x+2,y+s-1,s-3,3);
  }
  c.beginPath();
  for(const n of run.history) {
    const [x,y]=xy(n);
    c.lineTo(x+s/2,y+s/2);
  }
  c.lineWidth=5;
  c.strokeStyle="#fff4ae";
  c.stroke();
  c.lineWidth=3;
  c.strokeStyle="#ea6431";
  c.stroke();
  const [x,y]=xy(exit);
  box(c,"#fff5ce",x+2,y+1,2,14);
  box(c,"#ff6346",x+4,y+1,10,8);
  const [px,py]=xy(run.cell);
  oval(c,"#853636",px+s/2,py+s/2,7,7);
  oval(c,"#ff673b",px+s/2,py+s/2,6,6);
  oval(c,"#fff9db",px+s/2,py+s/2,3,3);
  $("percent").textContent=run.percent+"%";
  $("fill").style.width=run.percent+"%";
}
