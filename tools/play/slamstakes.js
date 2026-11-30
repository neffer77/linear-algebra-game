/* The slam, counted.
 *
 * A foe winding up says what its slam will cost: braced by a right answer, and
 * on a miss, where the miss's own blow lands first. These checks fight on a
 * 320px phone, bring on a wind-up, read the warning, then answer right and
 * wrong for real and weigh what the knight loses. Nothing new is saved.
 */
'use strict';

const ask = (t, windup) => t.ev(windup => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = windup;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(REALMS[0].pool[0], 1);
  Battle.renderStep();
  const tg = document.getElementById('telegraph'), s = document.getElementById('slamStakes');
  const m = s ? s.innerText.match(/Braced: about −(\d+)\s+·\s+a miss: about −(\d+)/) : null;
  // what a player can see: a warning left in a hidden telegraph is not said
  const seen = s && tg.style.display !== 'none';
  return { shown: tg.style.display !== 'none', text: seen ? s.innerText : null, right: m ? +m[1] : null, wrong: m ? +m[2] : null,
    sr: s ? s.getBoundingClientRect().right : 0, vw: innerWidth, sw: document.documentElement.scrollWidth };
}, windup);
const answer = (t, right) => t.ev(right => {
  Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.stance = 'even';
  const was = Game.s.hp;
  Battle.answer(null, right ? Battle.cur.a : '✗');
  return was - Game.s.hp;
}, right);

module.exports = {
  name: 'slamstakes',
  title: 'The slam, counted · a wind-up says what the slam costs braced and on a miss',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Game.s.maxHp = Game.s.hp = 99999; Battle.ehp = Battle.emax = 99999;
    });
    const q = await ask(t, true);
    t.ok('a wind-up says what the slam costs braced and on a miss', q.shown && q.right > 0 && q.wrong > q.right, JSON.stringify(q));
    t.ok('the warning fits a 320px phone', q.sw <= q.vw && q.sr <= q.vw + 0.5, JSON.stringify(q));
    const lostRight = await answer(t, true);
    t.ok('a real right answer loses the braced slam', lostRight === q.right, JSON.stringify({ lostRight, q }));
    const q2 = await ask(t, true);
    const lostWrong = await answer(t, false), atk = await t.ev(() => Battle.foe.atk);
    // the miss's own blow rolls within 15% of the foe's attack either way
    t.ok('a real miss loses about the other figure', q2.wrong > 0 && Math.abs(lostWrong - q2.wrong) <= Math.ceil(atk * 0.15) + 1 && lostWrong > q2.right, JSON.stringify({ lostWrong, q2, atk }));
    const calm = await ask(t, false);
    t.ok('a turn with no wind-up says nothing of a slam', calm.text === null, JSON.stringify(calm));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
