// CN-482 (elect-a11y, Dec 12, 2026): every page of Leadership HQ is scanned with axe-core for accessibility problems (labels,
// names on buttons, contrast, landmarks, keyboard use) and the check fails if it finds one. Needs axe-core
// (npm install --no-save axe-core; AXE_PATH can point at axe.min.js). Pages are scanned empty and with a made-up election.
import { open } from './pretend.mjs';
import fs from 'node:fs'; import { createRequire } from 'node:module';
const axePath = process.env.AXE_PATH || createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const AXE = fs.readFileSync(axePath, 'utf8');
const { b, p } = await open();
await p.addScriptTag({ content: AXE });
let bad = 0;
const scan = async label => {
  const r = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, ex: v.nodes.slice(0, 2).map(n => n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n')[1]) })));
  if (r.length) { bad++; console.log('FAIL', label); r.forEach(v => console.log('     ', v.id, '(' + v.impact + ',', v.n, 'places):', v.help, '\n        ', v.ex.join('\n         '))); } else console.log('ok  ', label);
};
const tabs = await p.evaluate(() => TABS.concat(['wg', 'health', 'past', 'records']).filter(t => document.getElementById('page-' + t)));
for (const t of tabs) { await p.evaluate(t => { go(t); }, t); await p.waitForTimeout(400); await scan('page ' + t); }
await p.evaluate(() => { go('overview'); });
await b.close(); console.log(bad ? bad + ' page(s) with accessibility problems' : 'All pages passed the accessibility scan'); process.exit(bad ? 1 : 0);
