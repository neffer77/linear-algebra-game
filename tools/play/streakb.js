/* A streak bounty, in the fight.
 *
 * While a streak bounty is on the board, the streak counter under the foe
 * says how many more right answers in a row pay it. These checks begin a
 * fight on a phone with "Reach a streak of 8" on the board, read 8 more, answer
 * right twice and read 6 more, miss and read 8 more again. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'streakb',
  title: 'A streak bounty, in the fight · the streak counter says how many more right answers pay it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'streak', p: 0, n: 8, gold: 160 }, { id: 'wins', p: 0, n: 2, gold: 140 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);
    const read = () => t.ev(() => ({ txt: document.getElementById('comboTxt').textContent, combo: Battle.combo, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const answer = right => t.ev(right => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.stance = 'even';
      Battle.ehp = Battle.emax; Game.s.hp = Game.s.maxHp;
      // a fresh question each time: the last one's buttons are spent once answered
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep(); Battle.answered = false;
      const st = Battle.step();
      Battle.answer(null, right ? st.a : '__wrong__');
      return Battle.combo;
    }, right);
    const a = await read();
    t.ok('the counter says the whole streak, on a phone', a.txt.includes('streak 0  ·  📜 8 more pays 🪙 160') && a.wide, JSON.stringify(a));
    await answer(true); await sleep(1300);
    await answer(true); await sleep(1300);
    const b = await read();
    t.ok('two right answers take it to six more', b.combo === 2 && b.txt.includes('streak 2  ·  📜 6 more pays 🪙 160'), JSON.stringify(b));
    await answer(false); await sleep(1300);
    const c = await read();
    t.ok('a miss puts it back to eight', c.combo === 0 && c.txt.includes('streak 0  ·  📜 8 more pays 🪙 160'), JSON.stringify(c));
    await t.ev(() => { Battle.over = true; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
