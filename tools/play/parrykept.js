'use strict';

const { sleep } = require('./harness');

const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
});
/* One answer that leaves the foe standing, with the foe's blow a set size; then what the fight shows. */
const answer = async (t, right) => {
  const r = await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 30;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    Battle.steadyUp = false; Battle.diceUp = false; Battle.beastLeft = 0; Battle.wardUp = false;
    const hp = Game.s.hp;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
    return { lost: hp - Game.s.hp };
  }, right);
  await sleep(700);
  const seen = await t.ev(() => {
    const l = document.getElementById('parryLine');
    return { line: l ? l.innerText : null, streak: document.getElementById('comboTxt').textContent };
  });
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return Object.assign(r, seen, await t.ev(() => ({ combo: Battle.combo, after: document.getElementById('comboTxt').textContent })));
};

module.exports = {
  name: 'parrykept',
  parrykept: true,
  title: 'Parries kept · counted all told with the health they saved',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await fight(t);
    let a;
    for (let i = 0; i < 5; i++) a = await answer(t, true);
    a = await answer(t, false);
    t.ok('a first parry says no count', a.lost === 0 && (a.line || '').includes('Parried') && !/all told/.test(a.line), JSON.stringify(a));
    const p = await t.ev(() => Game.s.parries);
    t.ok('and is kept with the health it saved', p && p.n === 1 && p.saved > 0 && p.big === p.saved, JSON.stringify(p));
    for (let i = 0; i < 5; i++) a = await answer(t, true);
    a = await answer(t, false);
    t.ok('the second says parries all told and the health saved', a.lost === 0 && new RegExp(`2 parries all told, ${p.saved * 2} health saved\\.`).test(a.line || ''), JSON.stringify([a, p]));
    t.ok('and fits a phone', await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
    a = await answer(t, false);
    t.ok('a miss with no parry keeps none', a.lost > 0 && a.line === null && (await t.ev(() => Game.s.parries.n)) === 2, JSON.stringify(a));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
  },
};
