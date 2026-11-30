/* What a miss costs.
 *
 * Until the knight is close to falling, the line under their health says
 * what one wrong answer takes. These checks miss for real on a 320px phone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'misscost',
  title: "What a miss costs · the knight's bar says the price of a wrong answer before it is given",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Game.s.maxHp = Game.s.hp = 2000; Battle.ehp = Battle.emax = 100000; Battle.updateBars();
    });
    const p = await t.ev(() => {
      const el = document.getElementById('pFalls'), b = el.getBoundingClientRect();
      const atk = Phase.atk(Battle, Battle.foe.atk), def = Battle.defStat();
      const as = j => Stance.take(Battle, Sky.take(Battle, Combat.foeHit(atk, def, j)));   // as a miss lands it
      return { text: el.textContent, lo: as(0.85), mid: as(1), hi: as(1.15),
        right: b.right, vw: innerWidth, w: document.documentElement.scrollWidth, sw: el.scrollWidth, cw: el.clientWidth };
    });
    t.eq('at full health the bar says what a miss costs', p.text, `💔 a miss: about −${p.mid}`);
    t.ok('it fits a 320px phone, uncut', p.right <= p.vw + 1 && p.w <= p.vw && p.sw <= p.cw + 1, JSON.stringify(p));
    const lost = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.steadyUp = false; Battle.diceUp = false; Battle.wardUp = false;
      const hp = Game.s.hp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
      if (b) b.click(); else Battle.answer(null, '__wrong__');
      return hp - Game.s.hp;
    });
    t.ok('a real miss lands within the blow\'s spread', lost >= p.lo && lost <= p.hi, JSON.stringify({ lost, p }));
    await sleep(1300);
    const meet = await t.ev(() => {
      Battle.lesson = { format: 'meet' }; Battle.updateBars();
      const s = document.getElementById('pFalls').textContent; Battle.lesson = null; return s;
    });
    t.eq('a first meeting says a miss costs no health', meet, '🌱 a miss costs nothing');
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
