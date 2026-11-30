/* Blows from felling it.
 *
 * Under a fall's close call, how many more right answers would have felled
 * the foe, by the count the fight's line under the foe showed. These checks
 * read that line in a real fight, fall for real with a miss, and read the fall
 * screen on a phone, once with the foe one blow from falling. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t, ehp) => {
  const shown = await t.ev(ehp => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    // a whole question, not a ladder or a lesson, so a miss lets the blow land
    Battle.lesson = null; Battle.rite = null;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.ehp = ehp; Battle.combo = 0; Game.s.hp = 1; Battle.winded = true; Battle.updateBars();
    const line = document.getElementById('eBlows').textContent, m = line.match(/about (\d+) blow/);
    // a real miss lets the foe's blow land and fell the knight
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false;
    const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
    if (b) b.click(); else Battle.answer(null, '__wrong__');
    return m ? +m[1] : null;
  }, ehp);
  // the fall comes when the knight reads on past the miss
  await sleep(300);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  const c = await t.ev(() => {
    const e = document.getElementById('fellBlows');
    return { text: e ? e.textContent.trim() : null, over: Battle.over, fits: !e || e.getBoundingClientRect().right <= innerWidth + 1,
      wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
  return Object.assign(c, { shown });
};

module.exports = {
  name: 'fellblows',
  title: 'Blows from felling it · a fall says how many more right answers would have felled the foe',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const foe = await t.ev(() => REALMS[0].foes[0].hp);
    const a = await fall(t, foe - 2);
    t.ok('a real fall says how many more right answers would have felled the foe, as the fight counted them',
      a.over === 'lose' && a.shown > 1 && a.text === `🗡️ About ${a.shown} more right answers would have felled it.`, JSON.stringify(a));
    t.ok('it fits a 360px phone', a.fits && a.wide, JSON.stringify(a));
    const b = await fall(t, 1);
    t.ok('one blow from falling, it says one more right answer', b.over === 'lose' && b.shown === 1 && b.text === '🗡️ One more right answer would have felled it.', JSON.stringify(b));
    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
