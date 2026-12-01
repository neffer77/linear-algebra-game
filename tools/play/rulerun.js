/* A run in the rule drills.
 *
 * Name the rule, Find the question and Check the work kept a tally but no
 * run. These checks open each on a phone for a knight who has met a few
 * topics, call three right in a row and read the run on the tally, then miss
 * one and read that it ends. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const DRILLS = [
  { btn: 'trainRule', opts: '#ruleOpts .ruleOpt', next: 'ruleNext', tally: 'ruleTally', word: 'Named', back: 'ruleBack' },
  { btn: 'trainFind', opts: '#findOpts .findOpt', next: 'findNext', tally: 'findTally', word: 'Found', back: 'findBack' },
  { btn: 'trainCheck', opts: '#checkOpts .checkOpt', next: 'checkNext', tally: 'checkTally', word: 'Checked', back: 'checkBack' },
];

module.exports = {
  name: 'rulerun',
  title: 'A run in the rule drills · three right calls in a row are said on the tally',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    for (const d of DRILLS) {
      const call = right => t.ev(async ([d, right]) => {
        const opts = [...document.querySelectorAll(d.opts)];
        const b = right ? opts.find(o => o.dataset.correct === '1') : opts.find(o => o.dataset.correct !== '1');
        b.click(); await new Promise(r => setTimeout(r, 100));
        const tally = document.getElementById(d.tally).textContent.trim();
        document.getElementById(d.next).click(); await new Promise(r => setTimeout(r, 100));
        return { tally, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      }, [d, right]);
      await t.ev(id => document.getElementById(id).click(), d.btn);
      await sleep(300);
      const seen = [];
      for (let i = 0; i < 3; i++) seen.push(await call(true));
      const miss = await call(false);
      t.ok(`${d.word}: no run is said before three`, /this sitting$/.test(seen[1].tally), JSON.stringify(seen));
      t.ok(`${d.word}: three right in a row are said, on a phone`, seen[2].tally.endsWith(' · 🔥 3 in a row') && seen[2].wide, JSON.stringify(seen));
      t.ok(`${d.word}: a wrong call ends it`, miss.tally.startsWith(d.word + ' ') && /this sitting$/.test(miss.tally), JSON.stringify(miss));
      await t.ev(id => document.getElementById(id).click(), d.back);
      await sleep(200);
    }
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
