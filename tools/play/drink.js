/* The vampire's drink.
 *
 * Past the end of a vampiric elite's health a pink stripe shows what the next
 * miss would let it drink back. These checks meet one at half health on a
 * 320px phone, read the stripe, miss for real and watch it heal by about that
 * much, then fill its health and meet a plain foe, where there is none.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'drink',
  title: "The vampire's drink · a vampiric elite's bar shows what a miss lets it drink back",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = 'vampiric'; Battle.begin(0, 0);
      Game.s.maxHp = Math.max(Game.s.maxHp, 400); Game.s.hp = Game.s.maxHp;
      Battle.emax = 2000; Battle.ehp = 1000; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);   // let the bar settle
    const look = () => t.ev(() => {
      const s = document.getElementById('eDrink'), tr = s.parentElement.getBoundingClientRect(), r = s.getBoundingClientRect();
      const fill = document.getElementById('eHp').getBoundingClientRect();
      return { elite: Battle.foe.elite, shown: getComputedStyle(s).display !== 'none',
        left: (r.left - tr.left) / tr.width * 100, width: r.width / tr.width * 100, end: (fill.right - tr.left) / tr.width * 100,
        cost: Blows.cost(Battle), ehp: Battle.ehp, emax: Battle.emax, vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    const close = (x, y) => Math.abs(x - y) < 1.5;
    const a = await look();
    t.ok('a pink stripe sits just past a vampire\'s health', a.elite === 'vampiric' && a.shown && close(a.left, a.end) && close(a.end, 50), JSON.stringify(a));
    t.ok('it is as wide as a miss would take from the knight', a.cost > 0 && close(a.width, a.cost / a.emax * 100), JSON.stringify(a));
    t.ok('the bar fits a 320px phone', a.sw <= a.vw, JSON.stringify(a));
    const healed = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.stance = 'even';
      const was = Battle.ehp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
      if (b) b.click(); else Battle.answer(null, '__wrong__');
      return Battle.ehp - was;
    });
    t.ok('a real miss heals it by about that much', healed >= Math.floor(a.cost * 0.8) && healed <= Math.ceil(a.cost * 1.2) + 1, JSON.stringify({ healed, cost: a.cost }));
    await sleep(1300);
    await t.ev(() => { Game.s.hp = Game.s.maxHp; Battle.updateBars(); });
    await sleep(500);
    const b = await look();
    t.ok('the stripe follows the new end of its health', b.shown && close(b.left, b.end) && b.end > a.end && close(b.end, b.ehp / b.emax * 100), JSON.stringify(b));
    await t.ev(() => { Battle.ehp = Battle.emax; Battle.updateBars(); });
    await sleep(500);
    const full = await look();
    t.ok('a foe already whole has nothing to drink back', !full.shown, JSON.stringify(full));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    const plain = await t.ev(() => {
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Battle.emax = 2000; Battle.ehp = 1000; Battle.updateBars();
      return getComputedStyle(document.getElementById('eDrink')).display;
    });
    t.ok('a plain foe drinks nothing', plain === 'none', plain);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
