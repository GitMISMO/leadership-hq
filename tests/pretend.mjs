// Shared by the browser checks that run the real index.html as if on resources.mismo.org: a pretend sign-in and a pretend save
// relay (no real records, nothing leaves the machine). Used by a11y.mjs and pageerrs.mjs (CN-482).
import { chromium } from 'playwright';
import fs from 'node:fs';
export const ORIGIN = 'https://resources.mismo.org';
export const HTML = fs.readFileSync('index.html', 'utf8');
export const RELAY = (HTML.match(/var RELAY_URL = '([^']+)'/) || [])[1];
if (!RELAY) { console.log('FAIL could not find RELAY_URL in index.html'); process.exit(1); }
const SESSION = `window.ResourcesSession = (function(){
  var s = { name: 'Test Person', email: 'test@example.com', token: 'test-token' }, cbs = [];
  return { current: function(){ return s; }, token: function(){ return s.token; }, role: function(){ return 'admin'; },
    canEdit: function(){ return true; }, onChange: function(cb){ cbs.push(cb); },
    requireAccess: function(){ return Promise.resolve(s); }, signIn: function(){ return Promise.resolve(s); } };
})();`;
export async function open() {
  const files = {}; let sha = 1; const errs = [];
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('resources:session', JSON.stringify({ token: 'test-token', expiresAt: new Date(Date.now() + 864e5).toISOString() })); });
  await p.route('**/*', async r => {
    const u = r.request().url(), m = r.request().method(); const H = { 'Access-Control-Allow-Origin': '*' };
    if (u.startsWith(ORIGIN + '/assets/session.js')) return r.fulfill({ contentType: 'application/javascript', body: SESSION });
    if (u.startsWith(ORIGIN + '/leadership-hq/')) return r.fulfill({ contentType: 'text/html', body: HTML });
    if (u.startsWith(RELAY)) {
      const path = decodeURIComponent(u.slice(RELAY.length).split('?')[0]);
      if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: Object.assign({ 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, H) });
      if (m === 'GET') return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify({ data: files[path] || null, sha: files[path] ? 's' + sha : null }) });
      if (m === 'PUT') { const body = JSON.parse(r.request().postData() || '{}'); files[path] = body.content; sha++; return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: JSON.stringify({ sha: 's' + sha }) }); }
      return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: '{}' });
    }
    if (u.startsWith(ORIGIN)) return r.fulfill({ status: 404, body: '' });
    return r.abort();
  });
  await p.goto(ORIGIN + '/leadership-hq/');
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!(window.__hqRelay && Object.keys(window.__hqRelay.files).length > 10 && typeof renderTab === 'function' && LIVE)).catch(() => false)); i++) await p.waitForTimeout(250);
  await p.waitForTimeout(500);
  return { b, p, files, errs };
}
