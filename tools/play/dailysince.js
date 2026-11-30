/* The daily's mark on the map.
 *
 * After the day's first Daily Skirmish the map card said only "12 riddles,
 * the same for everyone", leaving no mark for another run. These checks set
 * the day's runs and bests and read the card on a phone. Nothing new is saved.
 */
'use strict';

const card = (t, [runs, today, ever]) => t.ev(([runs, today, ever]) => {
  const st = Daily.state(); st.runs = runs; st.best = today; st.allTimeBest = ever;
  UI.go('s-shop'); UI.go('s-map');
  const e = document.getElementById('dailyLine');
  return { line: e ? e.innerText.replace(/\s+/g, ' ').trim() : null, fits: e ? e.getBoundingClientRect().right <= innerWidth + 1 : false,
    wide: document.documentElement.scrollWidth <= innerWidth + 1, len: Daily.LEN };
}, [runs, today, ever]);

module.exports = {
  name: 'dailysince',
  title: "The daily's mark on the map · after today's run the card says how far today's best is from the best ever",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await card(t, [1, 700, 1020]);
    t.eq('short of the best ever says how far', a.line, `${a.len} riddles, the same for everyone · 320 short of your best ever of 1020`);
    t.ok('and it fits a phone', a.fits && a.wide, JSON.stringify(a));
    const b = await card(t, [2, 1020, 1020]);
    t.eq('level with it says so', b.line, `${b.len} riddles, the same for everyone · today's best is your best ever`);
    const c = await card(t, [0, 0, 1020]);
    t.ok('before the first run it promises gold instead', /today's first run pays/.test(c.line) && !/short of|is your best ever/.test(c.line), c.line);
    const d = await card(t, [0, 0, 0]);
    t.ok('a knight with no best says nothing of one', !/best ever/.test(d.line), d.line);
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
