/* The armour, counted.
 *
 * An armoured elite's badge says how many right answers in a row are still to
 * land before its armour cracks. These checks meet one on a 320px phone,
 * answer right and wrong for real, and watch the count go 3, 2, back to 3 on
 * a miss, then down to the crack, where the badge goes. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'armourcount',
  title: "The armour, counted · an armoured elite's badge counts the answers that crack it",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = 'armoured'; Battle.begin(0, 0);
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);
    const badge = () => t.ev(() => {
      const b = document.getElementById('eArmour'), n = document.getElementById('foeName').getBoundingClientRect();
      return { text: b ? b.textContent : null, armour: Battle.armour, combo: Battle.combo, elite: Battle.foe.elite,
        right: n.right, vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    const answer = (right) => t.ev((right) => {
      // a fresh question each time, as the fight would draw one, so the click lands on live choices
      Battle.over = null; Battle.nextQuestion();
      if (Battle.rite) { Battle.rite = null; Battle.renderStep(); }
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.stance = 'even';
      Battle.ehp = Battle.emax; Game.s.hp = Game.s.maxHp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => (x.dataset.correct === '1') === right);
      if (b) b.click(); else Battle.answer(null, right ? '__right__' : '__wrong__');
      return true;
    }, right);
    const a = await badge();
    t.ok('an armoured elite\'s badge says three right answers in a row crack it', a.elite === 'armoured' && a.armour && a.text === '🛡️ 3 to crack', JSON.stringify(a));
    t.ok('the nameplate fits a 320px phone', a.sw <= a.vw && a.right <= a.vw + 0.5, JSON.stringify(a));
    await answer(true); await sleep(1300);
    const b = await badge();
    t.ok('a real right answer takes it to two', b.armour && b.combo === 1 && b.text === '🛡️ 2 to crack', JSON.stringify(b));
    await answer(false); await sleep(1300);
    const c = await badge();
    t.ok('a real miss puts it back to three', c.armour && c.combo === 0 && c.text === '🛡️ 3 to crack', JSON.stringify(c));
    const seen = [];
    for (let i = 0; i < 3; i++) { await answer(true); await sleep(1300); seen.push(await badge()); }
    t.ok('three real right answers in a row count it down and crack it', seen[0].text === '🛡️ 2 to crack' && seen[1].text === '🛡️ 1 to crack'
      && seen[2].armour === 0 && seen[2].text === null, JSON.stringify(seen));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
