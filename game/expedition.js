"use strict";
class Expedition {
  constructor(index) {
    this.garden = growHedges(index);
    this.cell = this.garden.start;
    this.history = [this.cell];
    this.survey = new Set();
    this.burrows = [];
    this.pollen = 0;
    this.armed = false;
    this.started = null;
    this.elapsed = 0;
    this.reveal();
  }

  get steps() { return this.history.length-1; }
  get won() { return this.cell === this.garden.exit; }
  get percent() { return Math.round(100*this.survey.size / this.garden.paths.length); }
  get grade() {
    const effort = (this.steps + this.seconds * .24) / this.garden.par;
    return effort <= 1 ? "S" : effort <= 1.32 ? "A" : effort <= 1.75 ? "B" : "C";
  }
  get seconds() {
    return Math.floor((this.elapsed + (this.started === null ? 0 : performance.now()-this.started))/1000);
  }
  freeze() {
    if (this.started !== null) this.elapsed += performance.now()-this.started;
    this.started = null;
  }
  resume() {
    if (!this.won && this.steps && this.started === null) this.started = performance.now();
  }
  reveal() {
    this.survey.add(this.cell);
    for (const n of this.garden.neighbors[this.cell]) this.survey.add(n);
  }
  canDig(to) {
    return this.pollen > 0 && this.garden.neighbors[this.cell].includes(to)
      && !this.garden.paths[this.cell].has(to);
  }
  move(to) {
    if (this.won) return;
    const {paths, flowers} = this.garden;
    let effect = "hop";
    if (this.armed) {
      if (!this.canDig(to)) return "wall";
      paths[this.cell].add(to);
      paths[to].add(this.cell);
      this.burrows.push([this.cell,to]);
      this.pollen--;
      this.armed = false;
      effect = "dig";
    } else if (!paths[this.cell].has(to)) return "wall";
    this.cell = to;
    this.history.push(to);
    this.reveal();
    if (flowers.delete(to)) {
      this.pollen++;
      effect = "pick";
    }
    if (this.won) {
      this.freeze();
      return "finish";
    }
    this.resume();
    return effect;
  }
  // Clicking selects a straight run. Bends remain the player's decision.
  straightRun(target) {
    const {cols, paths} = this.garden;
    const dx = target%cols-this.cell%cols;
    const dy = Math.floor(target/cols)-Math.floor(this.cell/cols);
    if ((dx && dy) || (!dx && !dy)) return [];
    const delta = Math.sign(dx) || Math.sign(dy)*cols;
    if (this.armed) return this.canDig(this.cell+delta) ? [this.cell+delta] : [];
    const run = [];
    for (let i=this.cell; i!==target && paths[i].has(i+delta); i+=delta) run.push(i+delta);
    return run;
  }
}

function formatTime(seconds) {
  const two = n => String(n).padStart(2,"0");
  return two(Math.floor(seconds/60)) + ":" + two(seconds%60);
}
