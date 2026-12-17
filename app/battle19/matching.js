// Count optimal continuations so the tie-break draws uniformly among all optimal assignments.
export function matchHotels(ids, preferences, firstBatch, previousNight, random) {
  const n = ids.length, base = n + 1, full = (1 << n) - 1;
  const weights = ids.map(id => ids.map(target => {
    const pref = preferences[id] || [];
    return (firstBatch[id] === target ? -(base ** 3) : 0)
      + (pref[0] === target ? base ** 2 : 0)
      + (pref[1] === target ? base : 0)
      + (previousNight[id] === target ? 0 : 1);
  }));
  const memo = new Map([[full, {score:0,count:1}]]);
  function options(row, mask) {
    const choices = [];
    for (let col = 0; col < n; col++) {
      if (row === col || (mask & (1 << col))) continue;
      const nextMask = mask | (1 << col);
      const tail = solve(row + 1, nextMask);
      if (tail.count) choices.push({col,nextMask,score:weights[row][col] + tail.score,count:tail.count});
    }
    return choices;
  }
  function solve(row, mask) {
    if (memo.has(mask)) return memo.get(mask);
    const choices = options(row,mask), score = Math.max(...choices.map(c => c.score));
    const best = {score,count:choices.reduce((sum,c) => sum + (c.score === score ? c.count : 0),0)};
    memo.set(mask,best);
    return best;
  }
  const assignment = {};
  let mask = 0;
  for (let row=0; row<n; row++) {
    const best = solve(row,mask);
    let ticket = random(best.count);
    const pick = options(row,mask).find(c => c.score === best.score && (ticket -= c.count) < 0);
    assignment[ids[row]] = ids[pick.col];
    mask = pick.nextMask;
  }
  return assignment;
}
