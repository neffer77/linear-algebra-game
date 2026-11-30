/* The bite counts the slam.
 *
 * On a turn the foe winds up, a miss lets the slam land unbraced after the
 * miss's own blow, and the knight's bar now counts both. These checks bring on
 * a wind-up on a 320px phone, read the bar against the warning above the
 * question, miss for real, then look at a calm turn. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const ask = (t, windup) => t.ev(windup => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = windup;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(REALMS[0].pool[0], 1);
  Battle.renderStep();
  Game.s.hp = Game.s.maxHp; Battle.ehp = Battle.emax; Battle.updateBars();
  const s = document.getElementById('slamStakes'), m = s ? s.innerText.match(/a miss: about −(\d+)/) : null;
  return { warned: m ? +m[1] : null };
}, windup);
// the knight's bar once its stripe has settled
const bar = t => t.ev(() => {
  const note = document.getElementById('pFalls'), b = document.getElementById('pBite');
  const tr = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect();
  return { text: note.textContent, width: r.width / tr.width * 100, max: Game.s.maxHp,
    nr: note.getBoundingClientRect().right, vw: innerWidth, sw: document.documentElement.scrollWidth };
});

module.exports = {
  name: 'biteslam',
  title: "The bite counts the slam · on a wind-up the knight's bar counts the slam a miss lets land",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Game.s.maxHp = Game.s.hp = 2000; Battle.ehp = Battle.emax = 100000;
    });
    const q = Object.assign(await ask(t, true), (await sleep(500), await bar(t)));
    t.ok('a wind-up turn\'s bar says a miss costs what the warning says, with the slam', q.warned > 0 && q.text === `💔 a miss: about −${q.warned} with the slam`, JSON.stringify(q));
    t.ok('the stripe on the knight\'s bar is as wide', Math.abs(q.width - q.warned / q.max * 100) < 1.5, JSON.stringify(q));
    t.ok('the bar fits a 320px phone', q.sw <= q.vw && q.nr <= q.vw + 1, JSON.stringify(q));
    const lost = await t.ev(() => {
      Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
      Battle.beastLeft = 0; Battle.wardUp = false; Battle.steadyUp = false; Battle.stance = 'even';
      const was = Game.s.hp;
      Battle.answer(null, '✗');
      return was - Game.s.hp;
    });
    const atk = await t.ev(() => Battle.foe.atk);
    t.ok('a real miss loses about that much', Math.abs(lost - q.warned) <= Math.ceil(atk * 0.15) + 1, JSON.stringify({ lost, q, atk }));
    await ask(t, false); await sleep(500);
    const calm = await bar(t);
    t.ok('a calm turn says nothing of the slam', /^💔 a miss: about −\d+$/.test(calm.text), JSON.stringify(calm));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
