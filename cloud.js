// Signing in, saving to Supabase, and loading the private pictures.
// Every change is kept in this browser first, then sent online, so a dropped connection never loses a workout.
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: { fetch: (url, opt = {}) => fetch(url, { ...opt, signal: opt.signal || AbortSignal.timeout(String(url).includes('/storage/v1/object/media/') ? 180000 : 15000) }) },
});
const cloud = { user: null, rev: 0, dirty: false, status: '', screen: 'loading', error: '', pics: {}, uploading: '' };
let pushing = false, again = false, retryTimer;

const cacheKey = () => 'dumbbell-cache-' + cloud.user.id, picsKey = () => 'dumbbell-pics-' + cloud.user.id;
const readJson = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('Could not keep a local copy', e); } };
const writeCache = () => writeJson(cacheKey(), { state, rev: cloud.rev, dirty: cloud.dirty });
const sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v;
const sameData = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
function setStatus(t) { cloud.status = t; const el = document.querySelector('#status'); if (el) el.textContent = t; }

async function fetchRow() {
  const { data, error } = await sb.from('tracker').select('data, rev').eq('user_id', cloud.user.id).maybeSingle();
  if (error) throw error;
  return data;
}
function adopt(row) { state = { ...blank(), ...row.data }; cloud.rev = row.rev; cloud.dirty = false; writeCache(); setStatus('Saved'); }

function save() { cloud.dirty = true; writeCache(); push(); return true; }

async function push() {
  if (pushing) { again = true; return; }
  if (!cloud.user || !cloud.dirty) return;
  pushing = true; clearTimeout(retryTimer); setStatus('Saving…');
  const id = cloud.user.id;
  try {
    do {
      again = false;
      const data = JSON.parse(JSON.stringify(state)), next = cloud.rev + 1;
      let ok;
      if (!cloud.rev) {
        const { error } = await sb.from('tracker').insert({ data, rev: next });
        if (error && error.code !== '23505') throw error;
        ok = !error;
      } else {
        const { data: rows, error } = await sb.from('tracker').update({ data, rev: next, updated_at: new Date().toISOString() }).eq('user_id', id).eq('rev', cloud.rev).select('rev');
        if (error) throw error;
        ok = rows.length === 1;
      }
      if (cloud.user?.id !== id) return;
      if (ok) cloud.rev = next;
      else {
        const row = await fetchRow();
        if (!row) { cloud.rev = 0; again = true; }
        else if (sameData(row.data, data)) cloud.rev = row.rev;
        else if (confirm('Your data was also changed in another window or computer.\n\nOK: keep what you see here.\nCancel: use the other version.')) { cloud.rev = row.rev; again = true; }
        else { again = false; adopt(row); refresh(); }
      }
      if (!again) cloud.dirty = false;
      writeCache();
    } while (again);
    setStatus('Saved');
  } catch (e) {
    console.warn('Save failed, will retry', e);
    if (cloud.user?.id === id) { setStatus('Not saved online yet. Retrying.'); retryTimer = setTimeout(push, 15000); }
  } finally { pushing = false; }
}

// Pick up changes made somewhere else.
async function pull() {
  if (cloud.screen !== 'app' || cloud.dirty || pushing) return;
  try { const row = await fetchRow(); if (row && row.rev > cloud.rev && !cloud.dirty && !pushing) { adopt(row); refresh(); } } catch (e) { /* offline: keep what we have */ }
}

async function enter(user) {
  cloud.user = { id: user.id, email: user.email }; cloud.screen = 'loading'; render();
  const cache = readJson(cacheKey());
  try {
    const row = await fetchRow();
    if (cache?.dirty) { state = { ...blank(), ...cache.state }; cloud.rev = cache.rev; cloud.dirty = true; push(); }
    else if (row) adopt(row);
    else { state = blank(); cloud.rev = 0; cloud.dirty = false; setStatus(''); }
  } catch (e) {
    console.warn(e);
    if (!cache) {
      cloud.screen = 'error';
      cloud.error = e.code === 'PGRST205' || e.code === '42P01' ? "The Supabase setup script hasn't been run yet. Run setup.sql in the SQL Editor, then try again." : "Can't reach Supabase. Check your internet. If you've been away a while, your project may be paused: open it in Supabase to restart it.";
      return render();
    }
    state = { ...blank(), ...cache.state }; cloud.rev = cache.rev; cloud.dirty = cache.dirty;
    setStatus('Offline. Using the copy on this computer.'); if (cloud.dirty) retryTimer = setTimeout(push, 15000);
  }
  cloud.screen = 'app'; page = 'workout'; go(current()); render(); loadPics();
}

async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return error.message === 'Invalid login credentials' ? "That email and password don't match." : error.code === 'email_not_confirmed' ? 'This account still needs to be confirmed in Supabase.' : "Couldn't sign in: " + error.message;
  await enter(data.user);
  return '';
}
function leave() { clearTimeout(retryTimer); cloud.user = null; cloud.dirty = false; cloud.rev = 0; cloud.pics = {}; cloud.status = ''; cloud.screen = 'signin'; state = blank(); render(); }
async function signOut() {
  if (cloud.dirty && !confirm("Your latest changes aren't saved online yet and will be lost. Sign out anyway?")) return;
  localStorage.removeItem(cacheKey()); localStorage.removeItem(picsKey());
  leave(); await sb.auth.signOut({ scope: 'local' });
}

// ---------- pictures ----------
const PIC_PATHS = EXERCISES.flatMap((e) => ['img/' + e.id + '.png', 'gif/' + e.id + '.gif']);
const WEEK = 7 * 864e5;
const picCount = () => Object.keys(cloud.pics).length;
// Private links last a week and are reused, so pictures aren't downloaded again every visit.
async function loadPics(force) {
  const id = cloud.user.id, kept = readJson(picsKey());
  if (!force && kept && kept.until > Date.now() + 864e5) { cloud.pics = kept.urls; return refresh(); }
  try {
    const { data, error } = await sb.storage.from('media').createSignedUrls(PIC_PATHS.map((p) => id + '/' + p), WEEK / 1000);
    if (error) throw error;
    if (cloud.user?.id !== id) return;
    cloud.pics = Object.fromEntries(data.filter((d) => d.signedUrl && !d.error).map((d) => [d.path.slice(id.length + 1), d.signedUrl]));
    if (picCount() === PIC_PATHS.length) writeJson(picsKey(), { until: Date.now() + WEEK, urls: cloud.pics }); else localStorage.removeItem(picsKey());
  } catch (e) { console.warn('Pictures not loaded', e); if (kept) cloud.pics = kept.urls; }
  refresh();
}
async function uploadPics(files) {
  const id = cloud.user.id, todo = [];
  for (const f of files) { const m = (f.webkitRelativePath || f.name).match(/(?:^|\/)((?:img|gif)\/[a-z-]+\.(?:png|gif))$/); if (m && PIC_PATHS.includes(m[1]) && !cloud.pics[m[1]]) todo.push([m[1], f]); }
  if (!todo.length) return picCount() === PIC_PATHS.length ? 'All your pictures are already there.' : "No exercise pictures found in that folder. Pick the dumbbell-tracker folder on your computer.";
  let done = 0, failed = 0; const total = todo.length;
  const say = () => { cloud.uploading = `Adding pictures: ${done} of ${total}. Keep this page open.`; const el = document.querySelector('#upstat'); if (el) el.textContent = cloud.uploading; };
  say();
  await Promise.all([1, 2, 3, 4].map(async () => {
    while (todo.length) {
      const [path, f] = todo.shift();
      try { const file = new Blob([f], { type: path.endsWith('png') ? 'image/png' : 'image/gif' }), { error } = await sb.storage.from('media').upload(id + '/' + path, file, { upsert: true, cacheControl: '31536000' }); if (error) throw error; done++; }
      catch (e) { console.warn(path, e); failed++; }
      say();
    }
  }));
  cloud.uploading = '';
  await loadPics(true);
  return failed ? `${failed} pictures didn't upload. Pick the folder again to add just those.` : 'All pictures added.';
}

addEventListener('online', () => { if (cloud.dirty) push(); else pull(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (cloud.dirty) push(); else pull(); } });
sb.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT' && cloud.user) setTimeout(leave); });
async function boot() {
  render();
  const { data } = await sb.auth.getSession().catch(() => ({ data: {} }));
  if (data?.session) await enter(data.session.user); else { cloud.screen = 'signin'; render(); }
}
