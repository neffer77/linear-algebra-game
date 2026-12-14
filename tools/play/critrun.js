/* Crit after crit.
 *
 * A right answer that crits now says so in the verdict, with the odds it
 * beat, and crits straight after one another in a streak count the run.
 * These checks answer for real on a 320px phone, with only the crit roll
 * fixed. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'critrun',
  title: 'Crit after crit · the verdict says a crit, with its odds, and counts a run of them',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const answer = async (right, crit) => {
      await t.ev(([right, crit]) => {
        Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0;
        Game.s.hp = Game.s.maxHp = 5000; Battle.ehp = Battle.emax = 100000;
        const rc = R.chance; R.chance = (q) => Math.abs(q - CritOdds.of(Battle)) < 1e-12 ? crit : rc.call(R, q);   // only the crit roll is fixed
        try {
          const b = [...document.querySelectorAll('#choices .choice')].find(x => (x.dataset.correct === '1') === right);
          if (b) b.click(); else Battle.answer(null, right ? Battle.cur.a : '__wrong__');
        } finally { R.chance = rc; }
      }, [right, crit]);
      await sleep(300);
      const r = await t.ev(() => {
        const el = document.getElementById('critLine'), b = el && el.getBoundingClientRect();
        return { text: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, right: b ? b.right : 0, vw: innerWidth, w: document.documentElement.scrollWidth };
      });
      await sleep(1000);
      await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
      await sleep(500);
      return r;
    };
    const odds = () => t.ev(() => Math.round(CritOdds.of(Battle, true) * 100));   // what the line shows before the answer
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Battle.ehp = Battle.emax = 100000; Game.s.hp = Game.s.maxHp = 5000;
    });
    let p = await odds(), r = await answer(true, true);
    t.eq('a right answer that crits says so, with its odds', r.text, `⚡ A crit, at ${p}% odds.`);
    p = await odds(); r = await answer(true, true);
    t.eq('a second straight after counts the run', r.text, `⚡ Crit after crit, 2 in a row, at ${p}% odds.`);
    t.ok('it fits a 320px phone', r.right <= r.vw + 1 && r.w <= r.vw, JSON.stringify(r));
    r = await answer(true, false);
    t.eq('a plain blow says nothing of a crit', r.text, null);
    p = await odds(); r = await answer(true, true);
    t.eq('and the run starts again', r.text, `⚡ A crit, at ${p}% odds.`);
    r = await answer(false, true);
    t.eq('a miss says nothing of a crit', r.text, null);
    p = await odds(); r = await answer(true, true);
    t.eq('and after it the run starts again', r.text, `⚡ A crit, at ${p}% odds.`);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
