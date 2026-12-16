const AREAS = ['Legs', 'Back', 'Biceps', 'Chest', 'Triceps', 'Shoulders', 'Core'];
const MEASURES = [['weight', 'Weight', 'lb'], ['chest', 'Chest', 'in'], ['rarm', 'Right arm', 'in'], ['larm', 'Left arm', 'in'], ['waist', 'Waist', 'in'], ['hips', 'Hips', 'in'], ['rthigh', 'Right thigh', 'in'], ['lthigh', 'Left thigh', 'in']];
const SIZES = [1, 2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 35];
const EFFORTS = ['Easy', 'Good', 'Hard', 'Max'];
const blank = () => ({ v: 1, ready: false, bells: [2, 5, 8, 10, 12], logs: {}, finished: {}, body: [], rewards: [
  { at: 3, text: 'A coffee or treat from your favorite place' }, { at: 6, text: 'A movie night, your pick' }, { at: 12, text: 'A new workout top' },
  { at: 18, text: 'A massage or a long spa bath' }, { at: 24, text: 'Dinner out somewhere nice' }, { at: 30, text: 'New workout shoes' }, { at: 36, text: 'The big one: a day trip or weekend away' }] });

let state = blank(), page = 'workout', view = 0, sel = null, draft = null, metric = 'weight', fresh = null, editing = null;
const $ = (s) => document.querySelector(s), main = $('#main'), dialog = $('#dialog');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const today = () => iso(new Date());
const nice = (s) => fromIso(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const count = () => Object.keys(state.finished).length;
const current = () => { for (let d = 0; d < 36; d++) if (!state.finished[d]) return d; return 35; };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

let toastTimer;
function toast(t) { $('#toast').textContent = t; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3500); }

const CHECK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#14171A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
const INFO = '<svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="9"/><path d="M11 10v5M11 6.8v.2"/></svg>';

function barSvg(day) {
  const n = onDay(day).length, logs = Object.entries(state.logs[day] || {}).sort((a, b) => a[1].at - b[1].at);
  const gap = Math.min(66, 1096 / n), pw = gap - 6;
  const max = Math.max(...state.bells, 1);
  let s = '<rect y="46" width="1120" height="8" rx="2" fill="#7B848C"/><rect y="30" width="14" height="40" rx="3" fill="#7B848C"/>';
  for (let i = logs.length; i < n; i++) s += `<rect x="${24 + i * gap}" y="32" width="${pw}" height="36" rx="4" fill="#14171A" stroke="#5C656D" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  logs.forEach(([id, l], i) => { const h = 36 + 60 * Math.min(1, l.w / max); s += `<rect ${id === fresh ? 'class="fresh"' : ''} x="${24 + i * gap}" y="${50 - h / 2}" width="${pw}" height="${h}" rx="4" fill="#FFD60A"/>`; });
  return `<svg class="bar" viewBox="0 0 1120 100" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Bar with ${logs.length} of ${n} plates loaded">${s}</svg>`;
}

// ---------- workout ----------
const plan = (id) => suggest(byId[id], history(state, id, view), view, state.bells);
function open(id) {
  sel = id;
  const log = state.logs[view]?.[id], p = plan(id).main;
  draft = log ? { w: log.w, reps: [...log.reps], effort: log.effort, target: log.target } : { w: p.w, reps: Array(p.sets).fill(p.reps), effort: null, target: p.reps };
}
function openNext() { const t = onDay(view).find((e) => !state.logs[view]?.[e.id]) || onDay(view)[0]; open(t.id); }
function go(day) { view = day; openNext(); }
function record(id, d) {
  (state.logs[view] ||= {})[id] = { w: d.w, reps: [...d.reps], effort: d.effort, target: d.target, at: state.logs[view]?.[id]?.at || Date.now() };
  fresh = id; return save();
}
function nextReward() { return state.rewards.filter((r) => r.at > count())[0]; }

function workoutPage() {
  const list = onDay(view), logs = state.logs[view] || {}, done = list.filter((e) => logs[e.id]).length, cur = current(), fin = state.finished[view];
  const r = nextReward(), st = streak(state, today()), lastBody = state.body[state.body.length - 1];
  const due = !lastBody || daysBetween(lastBody.date, today()) >= 7, ready = state.rewards.filter((x) => x.at <= count() && !x.claimed);
  const prev = state.rewards.filter((x) => x.at <= count()).pop()?.at || 0;
  return `<div class="stack">
  <div class="row between" style="flex-wrap:wrap"><h1>${dayName(view)}</h1><div class="row">${st ? `<strong>${st}-week streak</strong>` : ''}${due ? '<button class="btn" data-act="page" data-v="body">Weekly check-in is due</button>' : ''}${view !== cur ? '<button class="btn" data-act="today">Go to current workout</button>' : ''}</div></div>
  <div class="plan" role="group" aria-label="12-week plan">${Array.from({ length: 12 }, (_, w) => `<div><span class="w">Week ${w + 1}</span><span class="d">${[0, 1, 2].map((d) => { const n = w * 3 + d; return `<button data-act="day" data-v="${n}" aria-label="${dayName(n)}${state.finished[n] ? ', finished' : ''}" ${n === view ? 'aria-current="true"' : ''} class="${state.finished[n] ? 'fin' : n === cur ? 'next' : ''}">${d + 1}</button>`; }).join('')}</span></div>`).join('')}</div>
  <section class="dark" aria-label="Progress"><div class="row between"><span><span class="num" style="font-size:36px">${done} of ${list.length}</span> plates on the bar</span><span class="mut">${fin ? 'Finished ' + nice(fin) : 'Any order is fine'}</span></div>${barSvg(view)}
  ${ready.length ? `<div class="row between"><strong>Reward earned: ${esc(ready[0].text)}</strong><button class="btn" style="color:var(--ink)" data-act="page" data-v="rewards">Claim it</button></div>` : r ? `<div class="row between" style="margin-bottom:6px"><strong>Next reward: ${esc(r.text)}</strong><span class="mut">${plural(r.at - count(), 'workout')} to go</span></div><div class="meter"><i style="width:${(count() - prev) / (r.at - prev) * 100}%"></i></div>` : ''}</section>
  <div class="work"><div class="stack"><div class="card list">${AREAS.map((a) => { const g = list.filter((e) => e.area === a); if (!g.length) return ''; const k = g.filter((e) => logs[e.id]).length;
    return `<section><div class="area"><h3>${a}</h3><span class="mut">${k === g.length ? 'All done' : k + ' of ' + g.length}</span></div>${g.map(rowHtml).join('')}</section>`; }).join('')}</div>
  ${fin ? '<button class="btn" data-act="unfinish">Mark as not finished</button>' : `<button class="go" data-act="finish" ${done ? '' : 'disabled'}>${done && done < list.length ? `Finish with ${list.length - done} left` : 'Finish workout'}</button>`}</div>
  <div class="card detail">${detailHtml()}</div></div></div>`;
}
function rowHtml(e) {
  const log = state.logs[view]?.[e.id], h = history(state, e.id, view), p = plan(e.id), m = p.main;
  const label = log ? (e.amrap ? total(log) + ' reps' : lb(log.w)) : e.amrap ? 'Max reps' : p.up ? (h[h.length - 1].w || 'None') + ' → ' + lb(m.w) : (h.length ? '' : 'New, ') + (h.length ? lb(m.w) : lb(m.w).toLowerCase());
  return `<div class="ex ${log ? 'done' : ''} ${sel === e.id ? 'sel' : ''}"><button class="tick" data-act="${log ? 'open' : 'quick'}" data-v="${e.id}" aria-label="${log ? 'Open ' + e.name + ', done' : `Log ${e.name} as suggested: ${lb(m.w)}, ${m.sets} sets of ${m.reps}`}" title="${log ? 'Done' : `Log as suggested: ${lb(m.w)}, ${m.sets} × ${m.reps}, good effort`}"><span>${log ? CHECK : ''}</span></button>
  <button class="name" data-act="open" data-v="${e.id}" ${sel === e.id ? 'aria-current="true"' : ''}><b>${e.name}</b><span class="chip ${p.up && !log ? 'up' : ''}">${label}</span></button><button class="i" data-act="info" data-v="${e.id}" aria-label="How to do ${e.name}">${INFO}</button></div>`;
}
function detailHtml() {
  const e = byId[sel], p = plan(sel), log = state.logs[view]?.[sel], h = history(state, sel, view).slice(-4);
  const opt = (o, k) => o ? `<button class="opt" data-act="opt" data-v="${k}" aria-pressed="${draft.w === o.w && draft.reps.length === o.sets && draft.target === o.reps}"><strong class="num">${e.amrap ? `${o.sets} sets, aim for ${o.reps}` : `${lb(o.w)}, ${o.sets} sets of ${o.reps}`}</strong><span>${o.why}</span></button>` : '';
  const weights = [...new Set([0, ...state.bells, draft.w])].sort((a, b) => a - b);
  return `<div class="row between"><div class="row"><h2 style="font-size:34px">${e.name}</h2><span class="tag">${e.area}</span></div><button class="btn row" data-act="info" data-v="${e.id}">${INFO} How to</button></div>
  <div class="two" style="margin-top:10px">${cloud.pics['img/' + e.id + '.png'] ? `<img class="photo" src="${esc(cloud.pics['img/' + e.id + '.png'])}" alt="${e.name}, start and end positions">` : '<div class="nopic"><div>No picture yet.<br><button class="link" data-act="page" data-v="settings">Add pictures in Settings</button></div></div>'}<div><h3>${log ? 'Suggested that day' : 'Suggested today'}</h3>${opt(p.main, 'main')}${opt(p.alt, 'alt')}</div></div>
  ${h.length ? `<div style="margin-top:16px"><h3 style="margin-bottom:6px">Last ${h.length === 1 ? 'time' : h.length + ' times'}</h3><div class="hist">${h.map((l) => `<div><div class="small mut">Wk ${weekOf(l.day)}, D${l.day % 3 + 1}</div><div class="num">${e.amrap ? total(l) + ' reps' : lb(l.w)}</div><div class="small">${l.reps.every((r) => r === l.reps[0]) ? l.reps.length + ' × ' + l.reps[0] : l.reps.join(', ')}</div><div class="small mut">${l.effort}</div></div>`).join('')}</div></div>` : ''}
  <div class="two next-up"><div><h3>Reps${e.side ? ', each side' : ''}</h3>${draft.reps.map((r, i) => `<div class="set"><span>Set ${i + 1}</span><button class="round" data-act="rep" data-v="${i}" data-d="-1" aria-label="One less rep in set ${i + 1}">−</button><input type="number" min="0" max="200" value="${r}" data-rep="${i}" aria-label="Reps in set ${i + 1}"><button class="round" data-act="rep" data-v="${i}" data-d="1" aria-label="One more rep in set ${i + 1}">+</button></div>`).join('')}
  <div class="row" style="margin-top:6px"><button class="link" data-act="addset">Add set</button>${draft.reps.length > 1 ? '<button class="link" data-act="dropset">Remove set</button>' : ''}</div></div>
  <div class="stack">${e.amrap ? '' : `<div><h3>Weight of each dumbbell (lb)</h3><div class="pick">${weights.map((w) => `<button data-act="weight" data-v="${w}" aria-pressed="${w === draft.w}">${w || 'None'}</button>`).join('')}</div></div>`}
  <div><h3>How hard was it?</h3><div class="pick">${EFFORTS.map((x) => `<button data-act="effort" data-v="${x}" aria-pressed="${x === draft.effort}">${x}</button>`).join('')}</div></div></div></div>
  <div class="row between" style="margin-top:16px;gap:20px"><p id="nexttime">${nextTime(e)}</p><div class="row" style="flex:none">${log ? '<button class="link" data-act="unlog">Remove</button>' : ''}<button class="go" data-act="save" ${draft.effort ? '' : 'disabled'}>${log ? 'Update' : 'Save'}</button></div></div>`;
}
function nextTime(e) {
  if (!draft.effort) return '<span class="mut">Pick how hard it was to save.</span>';
  const n = e.days.indexOf('1', view + 1);
  if (n < 0) return '<span class="mut">This is the last time this one is in the plan.</span>';
  const m = suggest(e, [...history(state, e.id, view), { day: view, ...draft }], n, state.bells).main;
  return `<strong>Next time (week ${weekOf(n)}):</strong> ${e.amrap ? 'aim for ' + m.reps + ' reps' : `${lb(m.w).toLowerCase()}, ${m.sets} sets of ${m.reps}`}`;
}

function infoDialog(e) {
  dialog.innerHTML = `<div class="how">${cloud.pics['gif/' + e.id + '.gif'] ? `<img src="${esc(cloud.pics['gif/' + e.id + '.gif'])}" alt="Animation of ${e.name}">` : '<div class="nopic">Add pictures in Settings to see the animation.</div>'}<div><div class="row between"><h2 style="font-size:34px">${e.name}</h2><button class="btn" data-act="close" autofocus>Close</button></div><p class="mut" style="margin:6px 0 16px">Works: ${e.works}</p><h3>Steps</h3><ol>${e.steps.map((s) => `<li>${s}</li>`).join('')}</ol><h3>Tips</h3><ul>${e.tips.map((s) => `<li>${s}</li>`).join('')}</ul><a class="small" href="https://www.ryanandalex.com/12-week-dumbbell-workout-plan/" target="_blank" rel="noopener">Plan and animations from ryanandalex.com</a></div></div>`;
  dialog.showModal();
}
function finish() {
  state.finished[view] = today(); save();
  const list = onDay(view), done = list.filter((e) => state.logs[view]?.[e.id]).length, b = newBests(state, view), n = count(), won = state.rewards.find((r) => r.at === n && !r.claimed), r = nextReward();
  fresh = null;
  dialog.innerHTML = `<div class="finish stack"><div><h1>${n === 36 ? 'You finished the program' : done === list.length ? 'Bar fully loaded' : 'Workout done'}</h1><p class="mut">${dayName(view)}. ${done} of ${list.length} exercises.</p></div>${barSvg(view)}
  ${won ? `<div class="prize"><div>You earned it</div><div class="num">${esc(won.text)}</div></div>` : r ? `<div class="prize"><div>${plural(r.at - n, 'workout')} until</div><div class="num">${esc(r.text)}</div></div>` : ''}
  ${b.length ? `<div><h2 style="margin-bottom:8px">${plural(b.length, 'new best')}</h2><div class="bests">${b.map((x) => `<div><span>${x.name}</span><strong>${x.from} → ${x.to}</strong></div>`).join('')}</div></div>` : ''}
  <div class="row">${won ? '<button class="go" data-act="toRewards">Claim your reward</button>' : ''}<button class="${won ? 'btn' : 'go'}" data-act="close">Done</button></div></div>`;
  dialog.showModal();
}

// ---------- rewards ----------
function rewardsPage() {
  const n = count(), r = nextReward();
  const when = (at) => at === 18 ? 'Halfway, week 6' : 'Week ' + at / 3;
  const b = Object.keys(state.finished).map(Number).sort((a, c) => c - a).flatMap((d) => newBests(state, d).map((x) => ({ ...x, d }))).slice(0, 10);
  return `<div class="stack"><div><h1>Rewards</h1><p class="mut">Real treats for showing up. Change these to things you'd actually look forward to.</p></div>
  <section class="dark row between"><div><span class="num" style="font-size:48px">${n}</span> of 36 workouts done</div><div style="text-align:right">${r ? `<div class="mut">${plural(r.at - n, 'workout')} until</div><strong>${esc(r.text)}</strong>` : '<strong>Every reward earned</strong>'}</div></section>
  <section class="card" style="padding-block:6px"><ul class="ladder">${state.rewards.map((x, i) => { const got = n >= x.at; return `<li class="${got && !x.claimed ? 'ready' : ''}"><span class="dot ${got || x.claimed ? 'on' : ''}">${got || x.claimed ? CHECK : ''}</span><div><strong>${when(x.at)}</strong><div class="small mut">${x.at} workouts</div></div>${x.claimed ? `<strong>${esc(x.text)}</strong><span class="small mut">Enjoyed ${nice(x.claimed)}</span>` : `<input class="field" maxlength="80" data-reward="${i}" value="${esc(x.text)}" aria-label="Reward for ${when(x.at)}">${got ? `<button class="go" style="min-height:44px;font-size:16px;padding:0 12px" data-act="claim" data-v="${i}">I treated myself</button>` : `<span class="small mut">${plural(x.at - n, 'workout')} to go</span>`}`}</li>`; }).join('')}</ul></section>
  ${b.length ? `<section class="card"><h2>New bests</h2><table style="margin-top:6px"><tbody>${b.map((x) => `<tr><td>${x.name}</td><td class="mut">${dayName(x.d)}</td><td><strong>${x.from} → ${x.to}</strong></td></tr>`).join('')}</tbody></table></section>` : ''}</div>`;
}

// ---------- body ----------
const fieldsHtml = (v = {}) => MEASURES.map(([k, l, u]) => `<div class="f"><label for="m-${k}">${l}</label><div class="row" style="gap:0"><input class="field" id="m-${k}" name="${k}" type="number" step="0.1" min="1" max="999" inputmode="decimal" value="${v[k] ?? ''}"><span class="u">${u}</span></div></div>`).join('');
function readFields(form) { const o = {}; MEASURES.forEach(([k]) => { const v = parseFloat(form.elements[k].value); if (v > 0) o[k] = v; }); return o; }
function saveBody(date, vals) {
  if (!Object.keys(vals).length) return false;
  state.body = state.body.filter((b) => b.date !== date && b.date !== editing); state.body.push({ date, ...vals }); state.body.sort((a, b) => a.date < b.date ? -1 : 1);
  editing = null; return save();
}
function bodyPage() {
  const b = state.body, last = b[b.length - 1], ed = b.find((x) => x.date === editing), due = last ? 7 - daysBetween(last.date, today()) : 0;
  const f = (v) => v === undefined ? '–' : v.toFixed(1), diff = (k) => { const v = b.filter((x) => x[k] !== undefined); if (v.length < 2) return '–'; const d = v[v.length - 1][k] - v[0][k]; return (d > 0.04 ? '+' : d < -0.04 ? '−' : '') + Math.abs(d).toFixed(1); };
  return `<div class="stack"><div><h1>Body</h1><p class="mut">${!last ? 'Add your first numbers to get started.' : due <= 0 ? "It's time for your weekly check-in." : 'Next check-in in ' + plural(due, 'day') + '.'}</p></div>
  <div class="body"><form id="bodyform" class="card" novalidate><h2 style="margin-bottom:8px">${ed ? 'Edit ' + nice(editing) : 'Check in'}</h2><div class="f"><label for="m-date">Date</label><input class="field" style="width:160px" id="m-date" type="date" max="${today()}" value="${ed ? editing : today()}" required></div>${fieldsHtml(ed)}<p class="small mut" style="margin:8px 0 14px">Measure in the morning, at the same spot each time. You can leave any blank.</p><button class="go" style="width:100%">Save</button>${ed ? '<div class="row between"><button type="button" class="link" data-act="canceledit">Cancel</button><button type="button" class="link" data-act="delbody">Delete this entry</button></div>' : ''}</form>
  <div class="stack" style="min-width:0"><section class="card"><div class="pick" style="margin:0 0 12px">${MEASURES.map(([k, l]) => `<button data-act="metric" data-v="${k}" aria-pressed="${k === metric}">${l}</button>`).join('')}</div>${chart()}</section>
  ${b.length ? `<section class="card"><h2>All check-ins</h2><div class="scroll"><table><thead><tr><th scope="col">Date</th>${MEASURES.map(([, l]) => `<th scope="col">${l}</th>`).join('')}<th></th></tr></thead><tbody>${[...b].reverse().map((x) => `<tr><td>${nice(x.date)}</td>${MEASURES.map(([k]) => `<td>${f(x[k])}</td>`).join('')}<td><button class="link" style="padding:0" data-act="editbody" data-v="${x.date}" aria-label="Edit ${nice(x.date)}">Edit</button></td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Change</th>${MEASURES.map(([k]) => `<td>${diff(k)}</td>`).join('')}<td></td></tr></tfoot></table></div></section>` : ''}</div></div></div>`;
}
let pts = [];
function chart() {
  const [, label, unit] = MEASURES.find((m) => m[0] === metric), d = state.body.filter((b) => b[metric] !== undefined);
  if (!d.length) return `<p class="mut" style="padding:40px 0;text-align:center">Your ${label.toLowerCase()} will show here after your first check-in.</p>`;
  const W = 760, H = 260, L = 48, R = 24, T = 16, B = 34, v = d.map((x) => x[metric]);
  let lo = Math.min(...v), hi = Math.max(...v); const step = [0.5, 1, 2, 5, 10, 20, 50].find((s) => (hi - lo) / s <= 4) || 100;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step; if (hi - lo < 2 * step) { lo -= step; hi += step; }
  const span = daysBetween(d[0].date, d[d.length - 1].date) || 1, X = (s) => d.length === 1 ? (L + W - R) / 2 : L + 16 + daysBetween(d[0].date, s) / span * (W - R - L - 32), Y = (n) => T + (hi - n) / (hi - lo) * (H - T - B);
  pts = d.map((x) => ({ x: X(x.date), y: Y(x[metric]), v: x[metric], date: x.date }));
  let g = ''; for (let t = lo; t <= hi + 1e-9; t += step) g += `<path d="M${L} ${Y(t)}H${W - R}" stroke="#E3E7EA"/><text x="${L - 10}" y="${Y(t) + 4}" text-anchor="end">${+t.toFixed(1)}</text>`;
  let lx = -99; const xl = pts.map((p) => p.x - lx > 64 ? (lx = p.x, `<text x="${p.x}" y="${H - 8}" text-anchor="middle">${nice(p.date)}</text>`) : '').join('');
  const e = pts[pts.length - 1];
  return `<div class="row between"><div><h3>${label}</h3><span class="num" style="font-size:40px" id="cv">${e.v.toFixed(1)} ${unit}</span></div><span class="mut" id="cd">${nice(e.date)}</span></div><svg class="chart" id="chart" data-unit="${unit}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label} over time, from ${v[0]} to ${e.v} ${unit}. All values are in the table below.">${g}${xl}<path d="M${pts.map((p) => p.x + ' ' + p.y).join('L')}" fill="none" stroke="#14171A" stroke-width="2"/><path id="cross" d="M${e.x} ${T}V${H - B}" stroke="#7B848C" visibility="hidden"/>${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#14171A" stroke="#fff" stroke-width="2"/>`).join('')}<circle id="mark" cx="${e.x}" cy="${e.y}" r="7" fill="#FFD60A" stroke="#14171A" stroke-width="2"/></svg>`;
}
function hover(p, on) { const c = $('#chart'); $('#cv').textContent = p.v.toFixed(1) + ' ' + c.dataset.unit; $('#cd').textContent = nice(p.date); $('#mark').setAttribute('cx', p.x); $('#mark').setAttribute('cy', p.y); $('#cross').setAttribute('transform', `translate(${p.x - pts[pts.length - 1].x})`); $('#cross').setAttribute('visibility', on ? 'visible' : 'hidden'); }
main.addEventListener('pointermove', (ev) => { const c = ev.target.closest?.('#chart'); if (!c) return; const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 760; hover(pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), true); });
main.addEventListener('pointerout', (ev) => { if (ev.target.closest?.('#chart') && !ev.relatedTarget?.closest?.('#chart') && $('#chart')) hover(pts[pts.length - 1], false); });

// ---------- setup and settings ----------
const bellsHtml = () => `<div class="pick">${[...new Set([...SIZES, ...state.bells])].sort((a, b) => a - b).map((n) => `<button type="button" data-act="bell" data-v="${n}" aria-pressed="${state.bells.includes(n)}">${n}</button>`).join('')}</div>`;
function setupPage() {
  return `<form id="setupform" class="stack" style="max-width:860px;margin:0 auto" novalidate><div><h1>Quick setup</h1><p class="mut">Your starting point. You'll update the body numbers once a week.</p></div>
  <div class="two"><section class="card"><h2 style="margin-bottom:8px">Body</h2>${fieldsHtml()}<p class="small mut" style="margin-top:8px">Measure in the morning, at the same spot each time. You can leave any blank.</p></section>
  <div class="stack"><section class="card"><h2>Dumbbells you have (lb)</h2><p class="small mut">Suggestions only use these weights.</p>${bellsHtml()}</section><button class="go">Start week 1</button><p class="small mut">Have a backup? <button type="button" class="link" style="padding:0" data-act="restore">Restore it</button></p></div></div></form>`;
}
function settingsPage() {
  return `<div class="stack" style="max-width:700px"><h1>Settings</h1><section class="card"><h2>Dumbbells you have (lb)</h2><p class="small mut">Suggestions only use these weights.</p>${bellsHtml()}</section>
  <section class="card"><h2>Backup</h2><p style="margin:6px 0 12px">Your data is saved online in your Supabase project. A backup file is an extra copy for you to keep.</p><div class="row"><button class="btn" data-act="backup">Save a backup</button><button class="btn" data-act="restore">Restore a backup</button></div></section>
  <section class="card"><h2>Pictures</h2><p style="margin:6px 0 12px">${picCount()} of ${PIC_PATHS.length} added. ${picCount() === PIC_PATHS.length ? 'Only you can see them.' : 'Choose the dumbbell-tracker folder on your computer. The pictures go to your private storage, and only you can see them.'}</p>${picCount() === PIC_PATHS.length ? '' : `<button class="btn" data-act="pics" ${cloud.uploading ? 'disabled' : ''}>Choose folder</button>`}<p id="upstat" role="status" style="margin-top:8px">${cloud.uploading}</p></section>
  <section class="card"><h2>Account</h2><p style="margin:6px 0 12px">Signed in as ${esc(cloud.user.email)}</p><button class="btn" data-act="signout">Sign out</button></section>
  <section class="card"><h2>Start over</h2><p style="margin:6px 0 12px">Erases your workouts, body numbers and rewards. Your pictures stay.</p><button class="btn" data-act="reset">Erase everything</button></section></div>`;
}

function signinPage() {
  return `<form id="signinform" class="card stack" style="max-width:420px;margin:48px auto"><div><h1>Sign in</h1><p class="mut">You only need to do this once on this computer.</p></div><div><label for="email">Email</label><input class="field" id="email" type="email" autocomplete="username" required></div><div><label for="password">Password</label><input class="field" id="password" type="password" autocomplete="current-password" required></div><p id="signinerror" role="alert"></p><button class="go">Sign in</button></form>`;
}
const errorPage = () => `<div class="card stack" style="max-width:560px;margin:48px auto"><h1>Can't load your data</h1><p>${cloud.error}</p><div class="row"><button class="go" data-act="retry">Try again</button><button class="btn" data-act="signout">Sign out</button></div></div>`;
// Redraw after something arrives in the background, without wiping a form that is being filled in.
function refresh() {
  if (cloud.screen !== 'app' || !state.ready && $('#setupform') || $('#bodyform') && page === 'body' && [...$('#bodyform').querySelectorAll('input[type=number]')].some((i) => i.value) || document.activeElement?.matches?.('[data-reward]')) return;
  if (state.ready && !onDay(view).some((e) => e.id === sel)) openNext();
  render();
}
function render() {
  if (cloud.screen !== 'app') { $('#nav').innerHTML = ''; $('#status').textContent = ''; main.innerHTML = cloud.screen === 'signin' ? signinPage() : cloud.screen === 'error' ? errorPage() : '<p class="mut" style="padding:64px 0;text-align:center">Loading…</p>'; return; }
  $('#status').textContent = state.ready ? cloud.status : '';
  const pages = { workout: workoutPage, rewards: rewardsPage, body: bodyPage, settings: settingsPage };
  $('#nav').innerHTML = state.ready ? [['workout', 'Workout'], ['rewards', 'Rewards'], ['body', 'Body'], ['settings', 'Settings']].map(([k, l]) => `<button data-act="page" data-v="${k}" ${k === page ? 'aria-current="page"' : ''}>${l}</button>`).join('') : '';
  const a = document.activeElement, key = a?.dataset?.act && main.contains(a) ? `[data-act="${a.dataset.act}"]` + (a.dataset.v !== undefined ? `[data-v="${a.dataset.v}"]` : '') + (a.dataset.d ? `[data-d="${a.dataset.d}"]` : '') : null;
  main.innerHTML = state.ready ? pages[page]() : setupPage();
  if (key) main.querySelector(key)?.focus({ preventScroll: true });
  fresh = null;
}

const acts = {
  page: (v) => { page = v; editing = null; if (v === 'workout') go(current()); scrollTo(0, 0); },
  today: () => go(current()), day: (v) => go(+v), open: (v) => open(v),
  quick: (v) => { const m = plan(v).main; if (record(v, { w: m.w, reps: Array(m.sets).fill(m.reps), effort: 'Good', target: m.reps })) { if (sel === v) openNext(); } },
  info: (v) => { infoDialog(byId[v]); return false; },
  opt: (k) => { const o = plan(sel)[k]; draft = { w: o.w, reps: Array(o.sets).fill(o.reps), effort: draft.effort, target: o.reps }; },
  weight: (v) => { draft.w = +v; }, effort: (v) => { draft.effort = v; },
  rep: (v, el) => { draft.reps[+v] = Math.max(0, draft.reps[+v] + +el.dataset.d); },
  addset: () => { if (draft.reps.length < 6) draft.reps.push(draft.reps[draft.reps.length - 1]); }, dropset: () => { draft.reps.pop(); },
  save: () => { const name = byId[sel].name; if (!total(draft)) { toast('Add at least one rep first.'); return false; } if (record(sel, draft)) { toast(name + ' saved.'); openNext(); } },
  unlog: () => { delete state.logs[view][sel]; save(); open(sel); },
  finish: () => finish(), unfinish: () => { delete state.finished[view]; save(); },
  close: () => { dialog.close(); if (state.finished[view] && page === 'workout' && dialog.querySelector('.finish')) go(current()); }, toRewards: () => { dialog.close(); page = 'rewards'; scrollTo(0, 0); },
  claim: (v) => { state.rewards[+v].claimed = today(); save(); toast('Enjoy it. You earned it.'); },
  metric: (v) => { metric = v; }, editbody: (v) => { editing = v; scrollTo(0, 0); }, canceledit: () => { editing = null; },
  delbody: () => { if (!confirm('Delete the check-in from ' + nice(editing) + '?')) return false; state.body = state.body.filter((b) => b.date !== editing); editing = null; save(); },
  bell: (v, el) => { const n = +v, on = state.bells.includes(n); if (on && state.bells.length === 1) { toast('Keep at least one dumbbell.'); return false; } state.bells = on ? state.bells.filter((x) => x !== n) : [...state.bells, n].sort((a, b) => a - b); if (state.ready) save(); el.setAttribute('aria-pressed', !on); return false; },
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' })); a.download = 'dumbbell-tracker-backup-' + today() + '.json'; a.click(); return false; },
  restore: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { restore(JSON.parse(await i.files[0].text())); } catch (e) { toast("That file isn't a backup from this app."); } }; i.click(); return false; },
  retry: () => { enter(cloud.user); return false; }, signout: () => { signOut(); return false; },
  pics: () => { const i = document.createElement('input'); i.type = 'file'; i.webkitdirectory = true; i.multiple = true; i.onchange = async () => { toast(await uploadPics(i.files)); render(); }; i.click(); return false; },
  reset: () => { if (!confirm("Erase everything? This can't be undone unless you saved a backup.")) return false; state = blank(); save(); page = 'workout'; },
};
function restore(d) {
  if (!d || d.v !== 1 || typeof d.logs !== 'object' || !Array.isArray(d.body) || !Array.isArray(d.rewards) || !Array.isArray(d.bells)) throw new Error('bad backup');
  if (state.ready && !confirm('Replace everything here with this backup?')) return;
  state = { ...blank(), ...d }; state.ready = true; save(); page = 'workout'; go(current()); render(); toast('Backup restored.');
}
document.addEventListener('click', (ev) => { const el = ev.target.closest('[data-act]'); if (ev.target === dialog) return acts.close(), render(); if (!el || el.disabled) return; if (acts[el.dataset.act](el.dataset.v, el) !== false) render(); });
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.rep !== undefined) { draft.reps[+t.dataset.rep] = Math.min(200, Math.max(0, parseInt(t.value) || 0)); $('#nexttime').innerHTML = nextTime(byId[sel]); t.value = draft.reps[+t.dataset.rep]; }
  if (t.dataset.reward !== undefined) { const r = state.rewards[+t.dataset.reward]; r.text = t.value.trim() || r.text; t.value = r.text; if (save()) toast('Reward saved.'); }
});
document.addEventListener('submit', async (ev) => {
  ev.preventDefault(); const f = ev.target;
  if (f.id === 'signinform') { const b = f.querySelector('button'); b.disabled = true; $('#signinerror').textContent = ''; const err = await signIn($('#email').value.trim(), $('#password').value); if (err && $('#signinerror')) { $('#signinerror').textContent = err; b.disabled = false; } return; }
  const vals = readFields(f);
  if (f.id === 'setupform') { state.ready = true; if (!saveBody(today(), vals)) save(); page = 'workout'; go(0); scrollTo(0, 0); render(); }
  if (f.id === 'bodyform') { const d = $('#m-date').value; if (!d || d > today()) return toast('Pick a date up to today.'); if (!Object.keys(vals).length) return toast('Enter at least one number.'); if (saveBody(d, vals)) toast('Check-in saved.'); render(); }
});
dialog.addEventListener('cancel', (ev) => { ev.preventDefault(); acts.close(); render(); });
