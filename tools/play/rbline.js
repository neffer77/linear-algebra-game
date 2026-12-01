/* The rule bounty, counted in the drill.
 *
 * A right call that moves the rule drills' bounty says how far it has come,
 * under the call. These checks open Check the work on a phone with that
 * bounty on the board, read nothing under a wrong call, read the count under
 * a right one, read "1 to go" with one left, and nothing under the call that
 * pays it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rbline',
  title: 'The rule bounty, counted in the drill · a right call says how far the bounty has come',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'rules', p: 0, n: 8, gold: 96 }, { id: 'wins', p: 0, n: 2, gold: 140 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    await t.tap('trainCheck'); await sleep(250);
    const call = right => t.ev(async right => {
      document.querySelector(right ? '#checkOpts .checkOpt[data-correct="1"]' : '#checkOpts .checkOpt:not([data-correct])').click();
      await new Promise(r => setTimeout(r, 100));
      const l = document.getElementById('ruleBounty'), seen = { line: l ? l.textContent.trim() : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      document.getElementById('checkNext').click(); await new Promise(r => setTimeout(r, 100));
      return seen;
    }, right);
    const wrong = await call(false);
    t.eq('nothing under a wrong call', wrong.line, '');
    const first = await call(true);
    t.ok('a right call says the count, on a phone', first.line === '📜 Bounty: 1 of 8 right calls' && first.wide, JSON.stringify(first));
    await t.ev(() => { Game.s.bounties.find(b => b.id === 'rules').p = 6; });
    t.eq('one left says so', (await call(true)).line, '📜 Bounty: 7 of 8 right calls · 1 to go');
    t.eq('the call that pays it says nothing here', (await call(true)).line, '');
    await t.tap('checkBack'); await sleep(200);
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
