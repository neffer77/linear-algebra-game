/* The win that pays, in the fight.
 *
 * When "Win 2 battles" is one win short, a campaign fight says so under the
 * foe. These checks begin a fight on a phone with that bounty one short, read
 * the line, then read it absent with the bounty two short, and with none.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'winb',
  title: 'The win that pays, in the fight · a fight one win short of a wins bounty says this win pays it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'wins', p: 1, n: 2, gold: 140 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'solve', p: 0, n: 20, gold: 140 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);
    const read = () => t.ev(() => ({ txt: document.getElementById('comboTxt').textContent, mode: Battle.mode, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const a = await read();
    t.ok('a fight one win short says this win pays, on a phone', a.mode === 'campaign' && a.txt.includes('  ·  📜 this win pays 🪙 140') && a.wide, JSON.stringify(a));
    await t.ev(() => { Game.s.bounties[0].p = 0; Battle.updateBars(); });
    const b = await read();
    t.ok('two wins short, it says nothing', !b.txt.includes('this win pays'), JSON.stringify(b));
    await t.ev(() => { Game.s.bounties = [{ id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'solve', p: 0, n: 20, gold: 140 }, { id: 'streak', p: 0, n: 16, gold: 320 }]; Battle.updateBars(); });
    const c = await read();
    t.ok('with no wins bounty, it says nothing', !c.txt.includes('this win pays'), JSON.stringify(c));
    await t.ev(() => { Battle.over = true; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
