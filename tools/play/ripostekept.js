'use strict';

/* Ask a question on the topic given, with the foe winding up or not, and read the warning. */
const ask = (t, key, windup) => t.ev(([key, windup]) => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = windup;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(key, 1);
  Battle.renderStep();
  const tg = document.getElementById('telegraph');
  return { shown: tg.style.display !== 'none', text: tg.innerText };
}, [key, windup]);
/* Answer it, right or wrong, with a fixed blow; record the bonus, what was said and the explanation. */
const answer = (t, right) => t.ev(right => {
  const cs = Combat.strike, sl = Combat.slam;
  let bonus = null;
  Combat.strike = (w, sp, c, cr, rg, b) => { bonus = b; return 1; };
  Combat.slam = () => 9;
  Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
  Battle.answer(null, right ? Battle.cur.a : '✗');
  Combat.strike = cs; Combat.slam = sl;
  const line = document.getElementById('riposteLine');
  return { bonus, said: window.__said.slice(), toasts: window.__toasts.slice(), line: line ? line.innerText : null,
           slam: Battle.lastSlam, braced: Battle.lastBraced };
}, right);
module.exports = {
  name: 'ripostekept',
  ripkept: true,
  title: 'Ripostes kept · counted all told and in the fight, the most in one fight, every tenth pays',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const start = () => t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0);
      Elite.CHANCE = odds;
      Game.s.maxHp = Game.s.hp = 99999; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.ehp = Battle.emax = 99999;
      window.__said = []; window.__toasts = [];
      return REALMS[0].pool.find(k => k !== Weak.of(Battle));
    });
    const k = await start();
    await ask(t, k, true);
    let a = await answer(t, true);
    t.ok('a first riposte says no count', /Riposte!/.test(a.line || '') && !/all told/.test(a.line), JSON.stringify(a));
    t.eq('and is kept on the save', await t.ev(() => JSON.stringify(Game.s.ripostes)), '{"n":1,"best":1}');
    await ask(t, k, true);
    a = await answer(t, true);
    t.ok('a second in the fight is counted and is the most in one', (a.line || '').includes('2 ripostes all told, 2 in this fight, your most in one.'), JSON.stringify(a));
    t.ok('and fits a phone', await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await ask(t, k, false);
    a = await answer(t, true);
    t.ok('a right answer with no wind-up keeps none', a.line === null && (await t.ev(() => Game.s.ripostes.n)) === 2, JSON.stringify(a));

    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    await start();
    await ask(t, k, true);
    a = await answer(t, true);
    t.ok('a new fight counts from one again', (a.line || '').includes('3 ripostes all told.') && !/in this fight/.test(a.line), JSON.stringify(a));
    await t.ev(() => { Game.s.ripostes.n = 8; });
    const g0 = await t.ev(() => Game.s.gold);
    await ask(t, k, true); await answer(t, true);
    await ask(t, k, true);
    a = await answer(t, true);
    t.ok('the tenth pays 🪙 10', (a.line || '').includes('10 ripostes all told, 3 in this fight, your most in one. A tenth riposte: 🪙 10.'), JSON.stringify(a));
    t.eq('the best in one fight is kept', await t.ev(() => Game.s.ripostes.best), 3);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
  },
};
