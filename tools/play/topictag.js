/* A topic's tag in its strand.
 *
 * In the Training Grounds a strand's topics said their band, and nothing for a
 * topic never met or one that had slipped. These checks seed a knight with one
 * topic fresh, one faded and one never met, open the Vectors strand on a phone
 * and read each tag. Nothing new is saved.
 */
'use strict';

const DAY = 864e5;

module.exports = {
  name: 'topictag',
  title: "A topic's tag in its strand · new when never met, ↓ when it has slipped",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Cato');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(DAY => {
      const seed = { vecAdd: { m: 0.95, seen: 10, ago: 0 }, cross: { m: 0.95, seen: 10, ago: 20 } };
      for (const [k, v] of Object.entries(seed)) {
        const r = Mastery.rec(k);
        Object.assign(r, { m: v.m, seen: v.seen, c: Math.round(v.seen * v.m), w: v.seen - Math.round(v.seen * v.m), last: Game.s.qCount, t: Date.now() - v.ago * DAY });
      }
      Game.save();
    }, DAY);
    const r = await t.ev(() => {
      UI.go('s-train');
      const d = [...document.querySelectorAll('#trainPick details.strand')].find(x => x.querySelector('.sname').textContent === 'Vectors');
      d.open = true;
      const tag = k => { const e = d.querySelector(`.strandBody button[onclick="Train.startPool('${k}')"] .mtag`); return e ? e.textContent : null; };
      const rect = d.getBoundingClientRect();
      return { fresh: tag('vecAdd'), faded: tag('cross'), unmet: tag('mag'), crossLabel: Mastery.label(Mastery.eff('cross')),
               drop: Mastery.drop('cross'), fits: rect.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.eq('a fresh topic says its band', r.fresh, 'solid');
    t.ok('a topic that has slipped while away is seeded as one', r.drop >= 0.08, JSON.stringify(r));
    t.eq('and says its band now, with an arrow', r.faded, `${r.crossLabel} ↓`);
    t.eq('a topic never met says new', r.unmet, 'new');
    t.ok('the strand fits the phone', r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
