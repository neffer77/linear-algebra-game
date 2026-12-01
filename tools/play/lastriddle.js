/* The last riddle of a riddle bounty.
 *
 * When "Solve 20 riddles" is one short, the riddle that would pay it says so
 * beside its topic. These checks begin a fight on a phone with that bounty
 * one short, read the mark, answer right, and read it gone with the bounty
 * paid. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'lastriddle',
  title: 'The last riddle of a riddle bounty · the riddle that would pay it says so beside its topic',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'solve', p: 19, n: 20, gold: 140 }, { id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp;
    });
    await sleep(400);
    const read = () => t.ev(() => {
      const c = document.getElementById('solveChip');
      return { chip: c ? c.textContent.trim() : null, gold: Game.s.gold,
        open: Game.s.bounties.some(b => b.id === 'solve' && b.p === 19),
        fits: c ? c.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('the riddle that would pay says so, on a phone', a.chip === '📜 last riddle · 🪙 140' && a.fits && a.wide, JSON.stringify(a));
    await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.stance = 'even';
      Battle.answer(null, Battle.step().a);
    });
    await sleep(1300);
    const b = await t.ev(() => {
      // a fresh riddle, read after the answer that paid
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      const c = document.getElementById('solveChip');
      return { chip: c ? c.textContent.trim() : null, open: Game.s.bounties.some(b => b.id === 'solve' && b.p === 19) };
    });
    t.ok('the right answer pays it, and the mark is gone', !b.open && b.chip === null, JSON.stringify(b));
    await t.ev(() => { Battle.over = true; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
