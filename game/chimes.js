"use strict";
let audio, muted=false;
function awaken() {
  if(muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if(audio.state==="suspended") audio.resume().catch(()=>{});
}
function chime(event) {
  if(!audio || muted) return;
  const melody={
    hop:[347], pick:[659,988,1318], wall:[127,90], dig:[196,294,440],
    finish:[523,659,784,1047,988,1319,1568], button:[784,880]
  }[event];
  melody.forEach((hz,i)=>{
    const osc=audio.createOscillator(), gain=audio.createGain();
    const when=audio.currentTime+i*(event==="finish"?.12:.073);
    const duration=event==="hop"?.075:event==="finish"?.48:.16;
    osc.type=event==="wall"?"triangle":"sine";
    osc.frequency.setValueAtTime(hz,when);
    if(event==="hop") osc.frequency.exponentialRampToValueAtTime(610,when+duration);
    gain.gain.setValueAtTime(.001,when);
    gain.gain.exponentialRampToValueAtTime(event==="hop"?.039:.095,when+.008);
    gain.gain.exponentialRampToValueAtTime(.001,when+duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(when);
    osc.stop(when+duration+.02);
  });
}
