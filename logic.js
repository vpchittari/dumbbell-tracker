// Pure rules: no page code here.
const SETS = 2, REPS = 10;
const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const weekOf = (day) => Math.floor(day / 3) + 1;
const dayName = (day) => 'Week ' + weekOf(day) + ', day ' + (day % 3 + 1);
const onDay = (day) => EXERCISES.filter((e) => e.days[day] === '1');
const lb = (w) => w ? w + ' lb' : 'No weight';
const total = (log) => log.reps.reduce((a, b) => a + b, 0);

// Every time an exercise was logged before a given workout, oldest first.
function history(state, id, before) {
  return Object.keys(state.logs).map(Number).filter((d) => d < before && state.logs[d][id]).sort((a, b) => a - b)
    .map((day) => ({ day, ...state.logs[day][id] }));
}

// What to do next. Returns { main, alt, up } where main and alt are { w, sets, reps, why }.
function suggest(ex, hist, day, owned) {
  const last = hist[hist.length - 1];
  const own = [...owned].sort((a, b) => a - b);
  if (ex.amrap) {
    return { up: false, alt: null, main: last
      ? { w: 0, sets: last.reps.length, reps: Math.max(...last.reps) + 1, why: 'Your best set last time was ' + Math.max(...last.reps) + '. Try for one more.' }
      : { w: 0, sets: SETS, reps: 8, why: 'Do as many as you can. 8 is just a starting guess.' } };
  }
  if (!last) {
    const w = ex.start ? own.filter((x) => x <= ex.start).pop() ?? own[0] ?? 0 : 0;
    return { up: false, alt: null, main: { w, sets: SETS, reps: REPS, why: w ? 'First time. The last few reps should feel tough.' : 'First time. Learn the move without weight.' } };
  }
  const w = last.w, n = last.reps.length, goal = last.target || REPS;
  const hit = last.reps.every((r) => r >= goal);
  const heavier = own.find((x) => x > w), lighter = own.filter((x) => x < w).pop();
  const same = (sets, reps, why) => ({ w, sets, reps, why });
  if (last.effort === 'Max') {
    return lighter !== undefined
      ? { up: false, main: { w: lighter, sets: SETS, reps: REPS, why: 'Last time took everything you had. Drop down and rebuild.' }, alt: same(n, goal, 'Feeling strong? Try the same again.') }
      : { up: false, main: same(n, Math.max(5, goal - 2), 'Last time took everything you had. Do fewer reps.'), alt: same(n, goal, 'Feeling strong? Try the same again.') };
  }
  if (!hit) return { up: false, main: same(n, goal, 'Aim to get ' + goal + ' reps in every set this time.'), alt: null };
  if (last.effort === 'Hard') return { up: false, main: same(n, goal, 'Last time was hard. Stay here until it feels easier.'), alt: null };
  // How long have they been at this weight without a break?
  let first = hist.length - 1;
  while (first > 0 && hist[first - 1].w === w) first--;
  const weeks = weekOf(day) - weekOf(hist[first].day), times = hist.length - first;
  const ready = last.effort === 'Easy' || (weeks >= 2 && times >= 2);
  const more = n < 3 ? same(3, 8, 'Keep the weight and do more work.') : null;
  if (!ready) return { up: false, main: same(n, goal, 'Same again. You go up after 2 weeks, or sooner if it feels easy.'), alt: more };
  const why = last.effort === 'Easy' ? 'Last time felt easy.' : 'You have used ' + lb(w).toLowerCase() + ' for ' + weeks + ' weeks.';
  if (heavier !== undefined) return { up: true, main: { w: heavier, sets: SETS, reps: REPS, why: 'Go up. ' + why }, alt: more || same(n, goal, 'Not ready? Repeat last time.') };
  return n < 4
    ? { up: false, main: same(n + 1, goal, why + ' This is your heaviest dumbbell, so add a set.'), alt: null }
    : { up: false, main: same(n, goal + 2, why + ' This is your heaviest dumbbell, so add reps.'), alt: null };
}

// Exercises where this workout beat everything before it.
function newBests(state, day) {
  return Object.entries(state.logs[day] || {}).flatMap(([id, log]) => {
    const hist = history(state, id, day), ex = byId[id];
    if (!hist.length) return [];
    const score = (l) => ex.amrap ? Math.max(...l.reps) : l.w, unit = (v) => ex.amrap ? v + ' reps' : lb(v);
    const old = Math.max(...hist.map(score));
    return score(log) > old ? [{ name: ex.name, from: unit(old), to: unit(score(log)) }] : [];
  });
}

const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
function monday(s) { const d = fromIso(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
// Calendar weeks in a row with 3 workouts. The current week only counts once it is complete.
function streak(state, today) {
  const per = {};
  Object.values(state.finished).forEach((d) => { const m = monday(d); per[m] = (per[m] || 0) + 1; });
  const back = (s) => { const d = fromIso(s); d.setDate(d.getDate() - 7); return iso(d); };
  let m = monday(today), n = 0;
  if ((per[m] || 0) < 3) m = back(m);
  while ((per[m] || 0) >= 3) { n++; m = back(m); }
  return n;
}
