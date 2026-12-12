"use strict";
const gardens = [
  { name: "Daisy Bend", level: "Easy", cols: 14, rows: 9, size: 29, seed: 1639, buds: 3, hue: "#ffbc47" },
  { name: "Rose Hollow", level: "Medium", cols: 17, rows: 11, size: 24, seed: 1430, buds: 3, hue: "#fc6970" },
  { name: "Iris Isle", level: "Hard", cols: 20, rows: 13, size: 20, seed: 2210, buds: 2, hue: "#b49bff" }
];

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A tree grown from a mixture of the newest shoot and older junctions.
// The later gardens favor deeper winding branches.
function growHedges(index) {
  const g = gardens[index], {cols, rows} = g;
  const random = seeded(g.seed);
  const start = cols * (rows-1), exit = cols-1;
  const paths = Array.from({length: cols*rows}, () => new Set());
  const neighbors = paths.map((_,i) => [
    i >= cols && i-cols, i%cols < cols-1 && i+1,
    i < start && i+cols, i%cols > 0 && i-1
  ].filter(Number.isInteger));
  const live = [start], seen = new Set(live);
  while (live.length) {
    const k = random() < [0.56,0.79,0.9][index] ? live.length-1 : Math.floor(random()*live.length);
    const a = live[k], options = neighbors[a].filter(b => !seen.has(b));
    if (!options.length) {
      live.splice(k,1);
      continue;
    }
    const b = options[Math.floor(random()*options.length)];
    paths[a].add(b);
    paths[b].add(a);
    live.push(b);
    seen.add(b);
  }
  const route = pathBetween(paths,start,exit);
  const flowers = new Set([route[Math.floor(route.length * .22)]]);
  // Put optional blooms just off the main trail: a detour may skip a whole bend.
  for (let n=1; n<g.buds; n++) {
    const spot = Math.floor(route.length * (.24 + .26*n));
    const candidates = route.slice(spot-3,spot+4).flatMap(i => [...paths[i]]);
    flowers.add(candidates.find(i => !route.includes(i)) ?? route[spot]);
  }
  return {...g, paths, neighbors, start, exit, flowers, par:route.length-1, index};
}

function pathBetween(paths, from, to) {
  const queue = [from], prev = new Map([[from, null]]);
  for (const id of queue) {
    if (id === to) break;
    for (const next of paths[id]) if (!prev.has(next)) {
      prev.set(next,id);
      queue.push(next);
    }
  }
  const result = [];
  for (let at=to; at!=null; at=prev.get(at)) result.unshift(at);
  return result;
}
