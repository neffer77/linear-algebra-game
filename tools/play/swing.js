/* The blow on the foe's bar.
 *
 * The stretch of the foe's health a plain right answer takes is striped in
 * gold at the end of its bar. These checks read it off a real fight on a
 * 320px phone, answer right for real, grow the streak and bring the foe to
 * its last blow. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'swing',
  title: "The blow on the foe's bar · the foe's health shows the stretch one right answer takes",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Battle.ehp = Battle.emax = 400; Battle.combo = 0; Battle.updateBars();
    });
    await sleep(500);   // let the bar settle
    const look = () => t.ev(() => {
      const s = document.getElementById('eSwing'), tr = s.parentElement.getBoundingClientRect(), r = s.getBoundingClientRect();
      const fill = document.getElementById('eHp').getBoundingClientRect();
      return { shown: getComputedStyle(s).display !== 'none', fell: s.classList.contains('fell'),
        left: (r.left - tr.left) / tr.width * 100, width: r.width / tr.width * 100, end: (fill.right - tr.left) / tr.width * 100,
        per: Combat.strike(Battle.wStats().dmg, 1, (Battle.combo || 0) + 1, false, false, 1, 1), ehp: Battle.ehp, emax: Battle.emax,
        vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    const close = (x, y) => Math.abs(x - y) < 1.5;
    const a = await look();
    t.ok('the gold stripe is as wide as a plain right answer\'s blow', a.shown && a.per > 0 && close(a.width, a.per / a.emax * 100), JSON.stringify(a));
    t.ok('it ends where the foe\'s red ends', close(a.left + a.width, a.end) && close(a.end, a.ehp / a.emax * 100) && !a.fell, JSON.stringify(a));
    t.ok('the bar fits a 320px phone', a.sw <= a.vw, JSON.stringify(a));
    const hit = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.stance = 'even';
      const was = Battle.ehp;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct === '1');
      if (b) b.click(); else Battle.answer(null, '__right__');
      return was - Battle.ehp;
    });
    t.ok('a real right answer takes about that much or more', hit >= Math.floor(a.per * 0.9) - 1, JSON.stringify({ hit, per: a.per }));
    await sleep(1300);
    const grown = await t.ev(() => { Battle.combo = 8; Battle.ehp = Battle.emax; Battle.updateBars(); return true; });
    await sleep(500);
    const g = await look();
    t.ok('the stripe grows with the streak', grown && g.width > a.width + 0.5, JSON.stringify({ a: a.width, g: g.width }));
    await t.ev(() => { Battle.ehp = Math.max(1, Math.floor(Combat.strike(Battle.wStats().dmg, 1, Battle.combo + 1, false, false, 1, 1) / 2)); Battle.updateBars(); });
    await sleep(500);
    const e = await look();
    t.ok('when one blow fells the foe the stripe is all that is left, brighter', e.shown && e.fell && e.left < 1 && close(e.width, e.ehp / e.emax * 100), JSON.stringify(e));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
