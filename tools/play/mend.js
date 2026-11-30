/* The mend on the bar.
 *
 * Past the end of the knight's health a green stripe shows what the next right
 * answer gives back. These checks hatch a familiar on a 320px phone, read the
 * stripe, answer right for real and watch the knight heal by that much, miss
 * for real and see the redo question's stripe add the blow there is to win
 * back, then fill the knight's health, and drop the familiar, where there is
 * none. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'mend',
  title: "The mend on the bar · the knight's bar shows what a right answer gives back",
  viewport: { width: 320, height: 700 },
  familiar: true,   // other suites fight with the familiar switched off; this one reads its mend
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      // a whole question, not a ladder or a lesson, where the familiar does not mend
      Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Familiar.n = Familiar.HATCH + 1; Familiar.kind = Familiar.KINDS[0];
      Game.s.maxHp = Math.max(Game.s.maxHp, 400); Game.s.hp = Math.round(Game.s.maxHp / 2);
      Battle.emax = Battle.ehp = 99999; Battle.combo = 0; Battle.slamNext = false; Battle.updateBars();
    });
    await sleep(500);   // let the bar settle
    const look = () => t.ev(() => {
      const s = document.getElementById('pMend'), tr = s.parentElement.getBoundingClientRect(), r = s.getBoundingClientRect();
      const fill = document.getElementById('pHp').getBoundingClientRect();
      return { shown: getComputedStyle(s).display !== 'none', left: (r.left - tr.left) / tr.width * 100, width: r.width / tr.width * 100,
        end: (fill.right - tr.left) / tr.width * 100, fam: Familiar.next(Game.s.maxHp), recover: Battle.recover, redo: !!(Battle.cur && Battle.cur.redo),
        hp: Game.s.hp, maxHp: Game.s.maxHp, vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    const close = (x, y) => Math.abs(x - y) < 1.5;
    const a = await look();
    t.ok('a green stripe sits just past the knight\'s health', a.shown && close(a.left, a.end) && close(a.end, 50), JSON.stringify(a));
    t.ok('it is as wide as the familiar\'s mend', a.fam > 0 && close(a.width, a.fam / a.maxHp * 100), JSON.stringify(a));
    t.ok('the bar fits a 320px phone', a.sw <= a.vw, JSON.stringify(a));
    const right = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false;
      const was = Game.s.hp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct === '1');
      if (b) b.click(); else Battle.answer(null, Battle.step().a);
      return Game.s.hp - was;
    });
    t.eq('a real right answer heals by that much', right, a.fam);
    await sleep(1300);
    // a real miss, then the question like it: its stripe adds the blow to win back
    const missed = await t.ev(() => {
      Battle.nextQuestion();
      Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false;
      Game.s.hp = Math.round(Game.s.maxHp * 0.8);
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
      if (b) b.click(); else Battle.answer(null, '__wrong__');
      return { recover: Battle.recover, redo: !!Battle.redo };
    });
    await sleep(1300);
    await t.ev(() => { Battle.nextQuestion(); Battle.lesson = null; Battle.rite = null; Battle.renderStep(); Game.s.hp = Math.round(Game.s.maxHp / 2); Battle.slamNext = false; Battle.updateBars(); });
    await sleep(500);
    const b = await look();
    t.ok('after a real miss the redo question\'s stripe adds the blow to win back',
      missed.recover > 0 && b.redo && b.shown && close(b.width, (b.fam + missed.recover) / b.maxHp * 100), JSON.stringify({ missed, b }));
    await t.ev(() => { Game.s.hp = Game.s.maxHp; Battle.updateBars(); });
    await sleep(500);
    const full = await look();
    t.ok('at full health there is nothing to mend', !full.shown, JSON.stringify(full));
    const none = await t.ev(() => {
      Familiar.n = 0; Familiar.kind = null; Battle.recover = 0;
      Game.s.hp = Math.round(Game.s.maxHp / 2); Battle.updateBars();
      return getComputedStyle(document.getElementById('pMend')).display;
    });
    t.ok('with no familiar and nothing to win back there is none', none === 'none', none);
    await t.ev(() => { Familiar.n = 0; Familiar.kind = null; Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
