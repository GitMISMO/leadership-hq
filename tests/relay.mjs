// GitHub's hourly limit (CN-014 / CN-117, Nov 29, 2026). Runs the real index.html as if on resources.mismo.org,
// with a pretend sign-in and a pretend save relay (no real records, nothing leaves the machine), on a fake clock:
//   - busy files are re-read every 2 minutes (3 when the tab is idle), everything else every 15 minutes
//   - nothing is read while the tab is hidden, and one catch-up read happens when it shows again
//   - a forced 429 (RATE_LIMITED, with a reset time) keeps the change on the page, says it will save shortly,
//     pauses every relay read until the reset, and then saves the change; nothing is taken back
//   - GitHub's own 'API rate limit exceeded' message pauses everything for 5 minutes
//   - CN-120 (Nov 30, 2026): the pop-ups never name GitHub, the relay, a flow, a job or a feed; what went wrong
//     behind the scenes shows on System Health (what, since, the fix), and its menu count shows only for Jonna
import { chromium } from 'playwright';
import fs from 'node:fs';
const ORIGIN = 'https://resources.mismo.org';
const HTML = fs.readFileSync('index.html', 'utf8');
const RELAY = (HTML.match(/var RELAY_URL = '([^']+)'/) || [])[1];
if (!RELAY) { console.log('FAIL could not find RELAY_URL in index.html'); process.exit(1); }

const SESSION = `window.ResourcesSession = (function(){
  var s = { name: 'Test Person', email: 'test@example.com', token: 'test-token' }, cbs = [];
  return { current: function(){ return s; }, token: function(){ return s.token; }, role: function(){ return 'admin'; },
    canEdit: function(){ return true; }, onChange: function(cb){ cbs.push(cb); },
    requireAccess: function(){ return Promise.resolve(s); }, signIn: function(){ return Promise.resolve(s); } };
})();`;

/* the pretend relay: one JSON file per collection, in memory */
const files = {}; let sha = 1; const log = []; let mode = 'ok';
const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('resources:session', JSON.stringify({ token: 'test-token', expiresAt: new Date(Date.now() + 864e5).toISOString() })); });
// CN-286 (Dec 6, 2026): TEST_NOW chooses the fake clock's start, to prove the tests pass at a month-end or on Dec 31
await p.clock.install({ time: new Date(process.env.TEST_NOW || '2026-11-30T15:00:00Z') });
await p.route('**/*', async r => {
  const u = r.request().url(), m = r.request().method();
  if (u.startsWith(ORIGIN + '/assets/session.js')) return r.fulfill({ contentType: 'application/javascript', body: SESSION });
  if (u.startsWith(ORIGIN + '/leadership-hq/')) return r.fulfill({ contentType: 'text/html', body: HTML });
  if (u.startsWith(RELAY)) {
    const path = decodeURIComponent(u.slice(RELAY.length).split('?')[0]);
    const nowMs = await p.evaluate(() => Date.now()).catch(() => 0);
    log.push({ m, path, at: nowMs });
    const H = { 'Access-Control-Allow-Origin': '*' };
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: Object.assign({ 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, H) });
    if (mode === '429' && m === 'PUT') return r.fulfill({ status: 429, headers: H, contentType: 'application/json', body: JSON.stringify({ error: 'RATE_LIMITED', message: 'GitHub rate limit', reset: Math.floor(nowMs / 1000) + 600 }) });
    if (mode === 'token' && m === 'PUT') return r.fulfill({ status: 502, headers: H, contentType: 'application/json', body: JSON.stringify({ error: 'TOKEN', message: 'Bad credentials' }) });
    if (mode === 'gh' ) return r.fulfill({ status: 502, headers: H, contentType: 'application/json', body: JSON.stringify({ error: 'GITHUB', status: 403, message: 'API rate limit exceeded for user ID 1.' }) });
    const name = path.split('/').pop();
    if (m === 'GET') return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify({ data: files[path] || null, sha: files[path] ? 's' + sha : null }) });
    if (m === 'PUT') { const body = JSON.parse(r.request().postData() || '{}'); files[path] = body.content; sha++; return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify({ ok: true, sha: 's' + sha, name }) }); }
    return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: '{}' });
  }
  if (u.startsWith(ORIGIN)) return r.fulfill({ status: 404, body: '' });
  return r.abort();
});

let bad = 0; const ok = (name, cond, info) => { console.log(cond ? 'ok  ' : 'FAIL', name + (cond || info === undefined ? '' : ': ' + JSON.stringify(info))); if (!cond) bad++; };
const step = async ms => { const n = Math.ceil(ms / 5000); for (let i = 0; i < n; i++) { await p.clock.runFor(5000); await p.waitForTimeout(15); } await p.waitForTimeout(200); };
const gets = () => log.filter(x => x.m === 'GET' && x.path.startsWith('/elections-hq/data/'));
const since = (arr, i) => arr.slice(i).map(x => x.path.split('/').pop());
const touch = () => p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })));

await p.goto(ORIGIN + '/leadership-hq/');
for (let i = 0; i < 40 && !(await p.evaluate(() => !!(window.__hqRelay && Object.keys(window.__hqRelay.files).length > 10)).catch(() => false)); i++) await step(1000);
await step(10000);
const cfg = await p.evaluate(() => window.__hqRelay.config);
const busy = cfg.BUSY;
ok('read timings: busy files every 2 minutes, 3 when idle, everything else every 15', cfg.POLL_MS === 120000 && cfg.IDLE_POLL_MS === 180000 && cfg.COOL_POLL_MS === 900000, cfg);
const opened = gets().length;
ok('Leadership HQ opened and read its files once each', opened >= 20, opened);

/* an active tab for 15 minutes */
let g0 = gets().length;
for (let t = 0; t < 15; t++) { await touch(); await step(60000); }
let read = since(gets(), g0), per = {};
read.forEach(n => { per[n] = (per[n] || 0) + 1; });
const busyMax = Math.max(...busy.map(n => per[n] || 0)), coolMax = Math.max(0, ...Object.keys(per).filter(n => busy.indexOf(n) < 0).map(n => per[n]));
ok('in 15 busy minutes each busy file is read at most 7 times (every 2 minutes or more)', busyMax >= 5 && busyMax <= 7, per);
ok('in 15 minutes every other file is read at most once (every 15 minutes or more)', coolMax <= 1, per);
const perHour = Math.round(read.length * 4);
console.log('     reads per tab per hour while busy: about ' + perHour + ' (was about ' + opened * 60 + ' at every file every minute)');

/* idle tab (nobody has touched it for 10 minutes): every 3 minutes */
await step(10 * 60000); g0 = gets().length; await step(12 * 60000);
read = since(gets(), g0); per = {}; read.forEach(n => { per[n] = (per[n] || 0) + 1; });
ok('an idle tab reads busy files every 3 minutes (at most 4 in 12 minutes)', Math.max(...busy.map(n => per[n] || 0)) <= 4, per);

/* hidden tab: nothing, then one catch-up when it shows */
await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
g0 = gets().length; await step(20 * 60000);
ok('a hidden tab reads nothing (20 minutes)', gets().length === g0, since(gets(), g0));
await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
await p.waitForTimeout(500);
read = since(gets(), g0);
ok('showing the tab again makes one catch-up read of each file', read.length >= busy.length && new Set(read).size === read.length, read);

/* a forced 429 on a save */
await touch();
mode = '429';
const l0 = log.length;
await p.evaluate(async () => { const db = await window.claude.use('db'); db.collection('tasks').doc('ratelimit-test').set({ title: 'Kept through the limit' }).then(() => { window.__savedOk = true; }, e => { window.__savedErr = e.message; }); });
await step(5000);
const st = await p.evaluate(() => ({ pending: window.__hqRelay.pending(), paused: window.__hqRelay.paused(), toast: (document.getElementById('hq-savestate') || {}).textContent || '', err: window.__savedErr || '', view: JSON.stringify(window.__hqRelay.files.tasks && window.__hqRelay.files.tasks.pending.length) }));
ok('a save that gets 429 RATE_LIMITED is kept on the page', st.pending && !st.err, st);
ok('it says, quietly, that it will save shortly (and not that it was taken back)', /will save shortly/.test(st.toast) && !/taken back/.test(st.toast), st.toast);
const TECH = /github|relay|flow|job|feed|power automate/i;
ok('CN-120: the pop-up never names GitHub, the relay, a flow, a job or a feed', !TECH.test(st.toast), st.toast);
const h1 = await p.evaluate(() => { renderHealth(); return { txt: document.getElementById('page-health').textContent, issue: window.__hqRelay.issue() }; });
ok('CN-120: System Health says saving is paused for the hourly limit, since when, and what fixes it', h1.issue && h1.issue.level === 'warn' && /Saving behind the scenes/.test(h1.txt) && /hourly limit/.test(h1.txt) && /Since /.test(h1.txt) && /Nothing to do/.test(h1.txt), h1);
ok('relay calls pause until the reset time it gave (10 minutes)', st.paused > 0 && Math.abs(st.paused - (await p.evaluate(() => Date.now())) - 595000) < 15000, st.paused);
mode = 'ok';
const lp = log.length; await step(8 * 60000);
ok('nothing is read or saved during the pause', log.length === lp, log.slice(lp));
await step(4 * 60000);
const after = await p.evaluate(() => ({ pending: window.__hqRelay.pending(), saved: !!window.__savedOk, err: window.__savedErr || '', toast: (document.getElementById('hq-savestate') || {}).textContent || '' }));
const doc = files['/elections-hq/data/tasks'] && files['/elections-hq/data/tasks'].docs && files['/elections-hq/data/tasks'].docs['tasks/ratelimit-test'];
ok('after the reset the change saves by itself', after.saved && !after.pending && doc && doc.title === 'Kept through the limit', { after, doc });
ok('and says All changes saved', /All changes saved/.test(after.toast), after.toast);
ok('only one save was tried during the limit (no hammering)', log.slice(l0, lp).filter(x => x.m === 'PUT').length === 1, log.slice(l0, lp));

/* GitHub's own message through the relay: pause 5 minutes */
mode = 'gh'; await touch();
await p.evaluate(async () => { const db = await window.claude.use('db'); db.collection('tasks').doc('ratelimit-test-2').set({ title: 'Second' }).catch(e => { window.__savedErr2 = e.message; }); });
await step(5000);
const p2 = await p.evaluate(() => ({ paused: window.__hqRelay.paused() - Date.now(), pending: window.__hqRelay.pending(), err: window.__savedErr2 || '' }));
ok("GitHub's 'API rate limit exceeded' pauses everything for 5 minutes and keeps the change", p2.paused > 280000 && p2.paused <= 300000 && p2.pending && !p2.err, p2);
mode = 'ok'; await step(6 * 60000);
const doc2 = files['/elections-hq/data/tasks'].docs['tasks/ratelimit-test-2'];
ok('and it saves once the 5 minutes are up', !!doc2 && !(await p.evaluate(() => window.__hqRelay.pending())), doc2);

/* CN-120: a change that can't be saved (the relay's GitHub key refused): calm words on the page, the reason on System Health */
mode = 'token'; await touch();
await p.evaluate(async () => { const db = await window.claude.use('db'); db.collection('tasks').doc('lost-test').set({ title: 'Lost' }).catch(e => { window.__savedErr3 = e.message; }); });
await step(5000);
const lost = await p.evaluate(() => { renderHealth(); badges(); const nb = document.getElementById('nb-health'); return { toast: (document.getElementById('hq-savestate') || {}).textContent || '', err: window.__savedErr3 || '', txt: document.getElementById('page-health').textContent, badgeHidden: !nb || nb.hidden }; });
ok('CN-120: a refused save says calmly that it was taken back, naming nothing behind the scenes', /taken back/.test(lost.toast) && !TECH.test(lost.toast) && lost.err, lost.toast);
ok('CN-120: System Health has it as a Problem with the reason and the fix', /Needs Fixing/.test(lost.txt) && /taken back/.test(lost.txt) && /GitHub key/.test(lost.txt) && /Since /.test(lost.txt), lost.txt.slice(0, 600));
ok('CN-120: the System Health count in the menu is hidden for staff other than Jonna', lost.badgeHidden, lost);
const jon = await p.evaluate(() => { const s = window.ResourcesSession.current(); s.email = 'jcritchley@mba.org'; badges(); const nb = document.getElementById('nb-health'); const r = { shown: !!nb && !nb.hidden, n: nb && nb.textContent }; s.email = 'test@example.com'; badges(); return r; });
ok('CN-120: Jonna sees the System Health count', jon.shown && +jon.n >= 1, jon);
mode = 'ok';

if (errs.length) { console.log('FAIL page errors: ' + errs.join(' | ')); bad++; }
await b.close(); console.log(bad ? bad + ' failed' : 'All hourly-limit and quiet-problem tests passed'); process.exit(bad ? 1 : 0);
