/* A clean-win bounty, in the fight.
 *
 * While a clean-win bounty is on the board, a fight with no miss yet says
 * what a clean win brings. These checks begin a fight on a phone with "Win 1
 * fight without a single miss" on the board, read the line, answer right and
 * read it still there, miss and read it gone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'flawb',
  title: 'A clean-win bounty, in the fight · a fight with no miss yet says what a clean win brings',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'flaw', p: 0, n: 1, gold: 170 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'solve', p: 0, n: 20, gold: 140 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);
    const read = () => t.ev(() => ({ txt: document.getElementById('comboTxt').textContent, missed: Battle.missed, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const answer = right => t.ev(right => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.stance = 'even';
      Battle.ehp = Battle.emax; Game.s.hp = Game.s.maxHp;
      // a fresh question each time: the last one's buttons are spent once answered
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep(); Battle.answered = false;
      Battle.answer(null, right ? Battle.step().a : '__wrong__');
      return Battle.missed;
    }, right);
    const a = await read();
    t.ok('a fight with no miss says what a clean win brings, on a phone', a.txt.includes('  ·  📜 a clean win pays 🪙 170') && a.wide, JSON.stringify(a));
    await answer(true); await sleep(1300);
    t.ok('a right answer keeps it', (await read()).txt.includes('📜 a clean win pays 🪙 170'), 'gone after a right answer');
    await answer(false); await sleep(1300);
    const c = await read();
    t.ok('the first miss takes it away', c.missed >= 1 && !c.txt.includes('clean win'), JSON.stringify(c));
    await t.ev(() => { Battle.over = true; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
