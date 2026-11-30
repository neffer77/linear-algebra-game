/* The bite on the bar.
 *
 * The stretch of the knight's health the next miss takes is striped at the end
 * of the green. These checks read it off a real fight on a 320px phone, miss for
 * real, and bring the knight to the edge with the second wind to come and spent. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bite',
  title: "The bite on the bar · the knight's health shows the stretch one miss would take",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Game.s.maxHp = 400; Game.s.hp = 300; Battle.ehp = Battle.emax = 100000; Battle.updateBars();
    });
    await sleep(500);   // let the bar settle
    const look = () => t.ev(() => {
      const tr = document.getElementById('pBite').parentElement.getBoundingClientRect();
      const b = document.getElementById('pBite'), r = b.getBoundingClientRect(), hp = document.getElementById('pHp').getBoundingClientRect();
      return { shown: getComputedStyle(b).display !== 'none', fatal: b.classList.contains('fatal'), held: b.classList.contains('held'),
        left: (r.left - tr.left) / tr.width * 100, width: r.width / tr.width * 100, end: (hp.right - tr.left) / tr.width * 100,
        cost: Blows.cost(Battle), hp: Game.s.hp, max: Game.s.maxHp, vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    const a = await look();
    const close = (x, y) => Math.abs(x - y) < 1.5;
    t.ok('the stripe is as wide as one miss costs', a.shown && a.cost > 0 && close(a.width, a.cost / a.max * 100), JSON.stringify(a));
    t.ok('it ends where the green ends', close(a.left + a.width, a.end) && close(a.end, a.hp / a.max * 100), JSON.stringify(a));
    t.ok('it is not the deep red of a fall', !a.fatal, JSON.stringify(a));
    t.ok('the bar fits a 320px phone', a.sw <= a.vw, JSON.stringify(a));
    const lost = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.steadyUp = false; Battle.diceUp = false; Battle.wardUp = false;
      const hp = Game.s.hp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
      if (b) b.click(); else Battle.answer(null, '__wrong__');
      return hp - Game.s.hp;
    });
    const lo = Math.floor(a.cost * 0.8), hi = Math.ceil(a.cost * 1.2) + 1;
    t.ok('a real miss takes about the stripe', lost >= lo && lost <= hi, JSON.stringify({ lost, cost: a.cost }));
    await sleep(1300);
    const edge = await t.ev(() => { Game.s.hp = Math.max(3, Math.floor(Blows.cost(Battle) / 2)); Battle.updateBars(); return Game.s.hp; });
    await sleep(500);
    const h = await look();
    t.ok('with the second wind to come a felling miss leaves a sliver, edged in gold', h.shown && !h.fatal && h.held && close(h.left, 1 / h.max * 100) && close(h.width, (edge - 1) / h.max * 100), JSON.stringify(h));
    await t.ev(() => { Battle.winded = true; Battle.updateBars(); });
    await sleep(500);
    const e = await look();
    t.ok('once it is spent the stripe is all that is left, deepened', e.shown && e.fatal && !e.held && e.left < 1 && close(e.width, edge / e.max * 100), JSON.stringify(e));
    const meet = await t.ev(() => {
      Battle.lesson = { format: 'meet' }; Battle.updateBars();
      const s = getComputedStyle(document.getElementById('pBite')).display; Battle.lesson = null; Battle.updateBars(); return s;
    });
    t.eq('a first meeting shows no bite', meet, 'none');
    await t.ev(() => { Game.s.hp = Game.s.maxHp; Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
