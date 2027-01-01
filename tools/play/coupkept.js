'use strict';

/* Ask a question with the foe at the health given, winding up or not, and read the warning. */
const ask = (t, key, ehp, windup) => t.ev(([key, ehp, windup]) => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = windup;
  Battle.ehp = ehp;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(key, 1);
  Battle.renderStep();
  const tg = document.getElementById('telegraph');
  return { shown: tg.style.display !== 'none', text: tg.innerText, coup: Battle.coup };
}, [key, ehp, windup]);
/* Answer it, right or wrong, with a blow of 1; record what was said and the health left. */
const answer = (t, right) => t.ev(right => {
  const cs = Combat.strike, sl = Combat.slam, fh = Combat.foeHit;
  Combat.strike = () => 1;
  Combat.slam = () => 1; Combat.foeHit = () => 1;
  Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
  Battle.answer(null, right ? Battle.cur.a : '✗');
  Combat.strike = cs; Combat.slam = sl; Combat.foeHit = fh;
  return { ehp: Battle.ehp, said: window.__said.slice(), coup: Battle.lastCoup };
}, right);

const { sleep } = require('./harness');
const card = async (t) => {
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1200);
  const r = await t.ev(() => { const l = document.getElementById('coupWon'); return { line: l ? l.innerText : null, wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }; });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return r;
};

module.exports = {
  name: 'coupkept',
  coupkept: true,
  title: 'Coups kept · the victory card says the fight was finished with a coup de grâce, and how many all told',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__keep = [Bounty.bump, Bounty.claim, Quarry.of]; Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; });
    const start = () => t.ev(() => {
      Battle.flee();
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0);
      Elite.CHANCE = odds;
      Game.s.maxHp = Game.s.hp = 99999; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 1000; Battle.ehp = 1000;
      window.__said = [];
      return REALMS[0].pool.find(k => k !== Weak.of(Battle));
    });
    let k = await start();
    await ask(t, k, 100, false);
    let a = await answer(t, true);
    t.ok('a right answer on its last legs is a coup', a.coup && a.ehp <= 0, JSON.stringify(a));
    let c = await card(t);
    t.ok('the victory card says it was finished with a coup de grâce', c.line === '💀 Finished with a coup de grâce.', JSON.stringify(c));
    t.ok('and fits a phone', c.wide);
    t.eq('it is kept on the save', await t.ev(() => JSON.stringify(Game.s.coups)), '{"n":1,"boss":0}');

    k = await start();
    await ask(t, k, 100, false); await answer(t, true);
    c = await card(t);
    t.ok('the second says how many all told', c.line === '💀 Finished with a coup de grâce: 2 all told.', JSON.stringify(c));

    k = await start();
    await ask(t, k, 1, false);
    await t.ev(() => { Battle.coup = false; });
    a = await answer(t, true);
    c = await card(t);
    t.ok('a win by a plain blow says no coup', !a.coup && c.line === null && (await t.ev(() => Game.s.coups.n)) === 2, JSON.stringify([a, c]));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
  },
};
