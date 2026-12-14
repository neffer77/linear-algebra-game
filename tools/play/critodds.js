/* The odds of a crit.
 *
 * Every right answer in a streak adds two in a hundred to the chance of a
 * crit, and nothing said so. Now the line under the scene shows the chance
 * the next right answer has. These checks answer for real on a 320px phone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'critodds',
  title: 'The odds of a crit · the line under the scene shows the chance, and it climbs with the streak',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      const el = document.getElementById('comboTxt'), b = el.getBoundingClientRect();
      const m = el.textContent.match(/🎯 (\d+)% crit/);
      return { pct: m ? +m[1] : null, text: el.textContent, combo: Battle.combo, blade: Math.round(Battle.wStats().crit * 100),
        right: b.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    const answer = (right) => t.ev((right) => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0;
      Game.s.hp = Game.s.maxHp = 5000; Battle.ehp = Battle.emax = 100000;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => (x.dataset.correct === '1') === right);
      if (b) b.click(); else Battle.answer(null, right ? Battle.cur.a : '__wrong__');
    }, right);
    const next = async () => {
      await sleep(1300);
      await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
      await sleep(500);
    };
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Battle.ehp = Battle.emax = 100000; Game.s.hp = Game.s.maxHp = 5000;
      Battle.updateBars();
    });
    let p = await read();
    t.ok("a fight starts at the blade's own crit chance, with the first answer's two", p.combo === 0 && p.pct === p.blade + 2 && p.blade > 0, JSON.stringify(p));
    for (let i = 0; i < 3; i++) { await answer(true); await next(); }
    p = await read();
    t.ok('three right in a row add six in a hundred more', p.combo === 3 && p.pct === p.blade + 8, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    await answer(false); await next();
    p = await read();
    t.ok('a miss takes it back to where the fight began', p.combo === 0 && p.pct === p.blade + 2, JSON.stringify(p));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
