/* The next step of the combo.
 *
 * The line under the scene says the multiplier the next right answer strikes
 * at. These checks answer right and wrong for real on a 320px phone and climb
 * the streak to its cap. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'nextcombo',
  title: 'The next step of the combo · the streak line says what the next right answer strikes at',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Battle.combo = 0; Battle.updateBars();
    });
    const read = () => t.ev(() => {
      const el = document.getElementById('comboTxt'), b = el.getBoundingClientRect();
      const m = el.textContent.match(/Combo ×([\d.]+)(?: → ×([\d.]+))?( max)?/);
      return { text: el.textContent, now: m ? +m[1] : null, next: m && m[2] ? +m[2] : null, max: !!(m && m[3]), combo: Battle.combo,
        want: +Combat.comboMul(Battle.combo + 1).toFixed(2), nowWant: +Combat.comboMul(Battle.combo).toFixed(2), right: b.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    const answer = (right) => t.ev((right) => {
      if (Battle.answered) Battle.nextQuestion();   // the last answer's buttons are spent: ask the next question first
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.diceUp = false;
      Game.s.hp = Game.s.maxHp = 5000; Battle.ehp = Battle.emax = 100000;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => (x.dataset.correct === '1') === right);
      if (b) b.click(); else Battle.answer(null, right ? Battle.cur.a : '__wrong__');
    }, right);
    let p = await read();
    t.ok('a fresh fight says the first right answer strikes at ×1.15', p.now === 1 && p.next === 1.15 && !p.max, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.w <= p.vw && p.right <= p.vw + 1, JSON.stringify(p));
    const seen = [];
    for (let i = 0; i < 3; i++) {
      await answer(true); await sleep(1300);
      p = await read(); seen.push(p);
    }
    t.ok('each right answer moves it up a step, to the very multiplier the next blow is made with',
      seen.every((s, i) => s.combo === i + 1 && s.next === s.want && s.now === s.nowWant), JSON.stringify(seen));
    await t.ev(() => { Battle.combo = 6; Battle.updateBars(); });
    p = await read();
    t.ok('the step that reaches the cap says max', p.next === 2.05 && p.max, JSON.stringify(p));
    await t.ev(() => { Battle.combo = 9; Battle.updateBars(); });
    p = await read();
    t.ok('a capped streak says max alone', p.now === 2.05 && p.next === null && p.max, JSON.stringify(p));
    await answer(false); await sleep(1300);
    p = await read();
    t.ok('a miss starts it over', p.combo === 0 && p.next === 1.15 && !p.max, JSON.stringify(p));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
