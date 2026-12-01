/* A crit bounty, in the fight.
 *
 * While a crit bounty is on the board, the line under the foe says how many
 * more crits pay it. These checks begin a fight on a phone with "Land 6
 * critical strikes" at 4 of 6, read two more, count a crit and read one more,
 * count the last and read the line fall quiet. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'critb',
  title: 'A crit bounty, in the fight · the line under the foe says how many more crits pay it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'crit', p: 4, n: 6, gold: 192 }, { id: 'wins', p: 0, n: 2, gold: 140 }, { id: 'solve', p: 0, n: 20, gold: 140 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);
    const read = () => t.ev(() => ({ txt: document.getElementById('comboTxt').textContent, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const crit = () => t.ev(() => { Bounty.bump('crit', 1); Battle.updateBars(); });
    const a = await read();
    t.ok('the line says two more, on a phone', a.txt.includes('  ·  📜 2 more crits pay 🪙 192') && a.wide, JSON.stringify(a));
    await crit();
    t.ok('a crit takes it to one', (await read()).txt.includes('  ·  📜 1 more crit pays 🪙 192'), 'not one more');
    await crit(); await sleep(300);
    const c = await read();
    // a fresh crit bounty may replace the paid one; it starts at 0 of at least 4, so the line never says 2 or fewer
    t.ok('paid, the line falls quiet', !/📜 [0-2] more crits? pays?/.test(c.txt) && !(await t.ev(() => Game.s.bounties.some(b => b.id === 'crit' && b.p === 6))), JSON.stringify(c));
    await t.ev(() => { Battle.over = true; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
