/* The next purse ahead.
 *
 * Every eighth page filled in the Bestiary, the Order pays a purse. Now the
 * Bestiary says under its count how many more pages until the next one and
 * what it pays, and a new page's card says the same when it pays none itself.
 * These checks run on a phone and check nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'folionext',
  title: 'The next purse ahead · how many more Bestiary pages until the Order pays',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = () => t.ev(() => { UI.go('s-bestiary'); const el = document.getElementById('bestOrder'); const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth }; });
    let p = await read();
    t.eq('a new knight is eight pages from the first purse', p.text, '📖 8 more pages and the Order pays 🪙 60');
    t.ok('it fits a phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { for (let fi = 0; fi < 4; fi++) Game.s.cleared['0:' + fi] = 'B'; for (let fi = 0; fi < 3; fi++) Game.s.cleared['1:' + fi] = 'B'; });
    p = await read();
    t.eq('with seven beaten, one more', p.text, '📖 1 more page and the Order pays 🪙 60');
    await t.ev(() => { Game.s.cleared['1:3'] = 'B'; });
    p = await read();
    t.eq('past the first purse, the next', p.text, '📖 8 more pages and the Order pays 🪙 150');
    await t.ev(() => { REALMS.forEach((r, ri) => r.foes.forEach((f, fi) => { Game.s.cleared[ri + ':' + fi] = 'B'; })); });
    p = await read();
    t.eq('a full book points to no purse', p.text, '');
    await t.ev(() => { Game.s.cleared = {}; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
