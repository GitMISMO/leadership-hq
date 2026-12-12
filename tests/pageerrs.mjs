// CN-482 (elect-errs, Dec 12, 2026): an error on someone's screen is saved quietly in data/pageerrs.json, once per kind of error
// (counted again after 6 hours), never shown to the person, and with nothing personal in it.
import { open } from './pretend.mjs';
const { b, p, files } = await open();
let bad = 0; const ok = (n, c, i) => { console.log(c ? 'ok  ' : 'FAIL', n + (c || i === undefined ? '' : ': ' + JSON.stringify(i))); if (!c) bad++; };
const doc = () => (files['/elections-hq/data/pageerrs'] || {}).docs || {};
await p.evaluate(() => { setTimeout(() => { throw new Error('Test error test@example.com'); }, 0); setTimeout(() => { throw new Error('Test error test@example.com'); }, 5); Promise.reject(new Error('Test promise error')); });
for (let i = 0; i < 30 && Object.keys(doc()).length < 2; i++) await p.waitForTimeout(300);
const d = Object.values(doc());
ok('an error and a refused promise are each saved once', d.length === 2 && d.some(x => x.kind === 'error') && d.some(x => x.kind === 'promise'), d);
ok('each says what, where, how often and when', d.every(x => x.msg && x.count === 1 && x.firstAt && x.lastAt && 'page' in x && 'where' in x), d);
ok('the same error twice in one visit is saved once', d.filter(x => x.kind === 'error').length === 1);
const shown = await p.evaluate(() => (document.getElementById('hq-savestate') || {}).textContent || '');
ok('nothing is shown to the person', !/error/i.test(shown), shown);
await p.evaluate(() => { for (let i = 0; i < 12; i++) reportPageError('error', 'many ' + i, '', i); });
await p.waitForTimeout(1500);
ok('no more than 5 new kinds in one visit', Object.keys(doc()).length <= 5, Object.keys(doc()).length);
ok('benign browser noise is ignored', await p.evaluate(() => { const n = Object.keys(S.pageerrs).length; reportPageError('error', 'ResizeObserver loop completed with undelivered notifications.', '', 0); reportPageError('error', 'Script error.', '', 0); return Object.keys(S.pageerrs).length === n; }));
await b.close(); console.log(bad ? bad + ' failed' : 'All page-error tests passed'); process.exit(bad ? 1 : 0);
