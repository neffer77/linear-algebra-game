/* A purse for a run.
 *
 * The first time a run in a rule drill reaches five in a sitting, that drill
 * pays 🪙 20 once. These checks open Check the work on a phone, call four
 * right and read no purse, call the fifth and read it paid and said, call
 * five more and read it not paid again, then read the Rule drills panel's
 * promise. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'runpurse',
  title: 'A purse for a run · five right in a row in a rule drill pays 🪙 20, once a sitting',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      // a board with no rule drills bounty, so only the purse pays here
      Game.s.bounties = [{ id: 'wins', p: 0, n: 2, gold: 140 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'solve', p: 0, n: 20, gold: 140 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    t.ok('the panel promises it', (await t.ev(() => document.getElementById('ruleDrills').textContent)).includes('Five right in a row pays 🪙 20, once a sitting in each.'), 'no promise');
    await t.tap('trainCheck'); await sleep(250);
    const call = () => t.ev(async () => {
      const gold = Game.s.gold;
      document.querySelector('#checkOpts .checkOpt[data-correct="1"]').click();
      await new Promise(r => setTimeout(r, 100));
      const p = document.getElementById('runPurse'), seen = { got: Game.s.gold - gold, purse: p ? p.textContent.trim() : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      document.getElementById('checkNext').click(); await new Promise(r => setTimeout(r, 100));
      return seen;
    });
    const seen = [];
    for (let i = 0; i < 10; i++) seen.push(await call());
    t.ok('no purse before five', seen.slice(0, 4).every(s => s.got === 0 && !s.purse), JSON.stringify(seen.slice(0, 4)));
    t.ok('the fifth pays 🪙 20 and says so, on a phone', seen[4].got === 20 && seen[4].purse === '🔥 Five in a row · 🪙 20, once a sitting for this drill' && seen[4].wide, JSON.stringify(seen[4]));
    t.ok('once a sitting', seen.slice(5).every(s => s.got === 0 && !s.purse), JSON.stringify(seen.slice(5)));
    await t.tap('checkBack'); await sleep(200);
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
