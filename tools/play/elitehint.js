/* The elite odds, on the map.
 *
 * Under the realm the knight is in, once a foe there is beaten, one line says
 * that a beaten foe comes back as an elite 1 fight in 4, with its first-clear
 * gold again and a sure chest. These checks read the map on a phone with
 * nothing beaten, one foe beaten, and the whole Vale beaten (when the knight
 * has moved on and the line goes with them). Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'elitehint',
  title: 'The elite odds, on the map · a beaten foe comes back as an elite 1 fight in 4, for full gold and a sure chest',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-map'); UI.renderMap();
      const all = [...document.querySelectorAll('.eliteHint')], el = document.getElementById('eliteHint-0');
      if (el && el.closest('details')) el.closest('details').open = true;
      const b = el && el.getBoundingClientRect();
      return { n: all.length, text: el ? el.textContent : null, fits: !!el && b.right <= innerWidth + 1 && b.height > 0,
               wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    let r = await read();
    t.eq('with nothing beaten, the map says nothing of elites', r.n, 0);

    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; });
    r = await read();
    t.ok('one foe beaten, the Vale says the odds and the pay', r.n === 1 && r.text === '⭐ A foe you have beaten comes back as an elite 1 fight in 4: its first-clear gold again and a sure chest.', JSON.stringify(r));
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));

    await t.ev(() => { REALMS[0].foes.forEach((f, fi) => Game.s.cleared['0:' + fi] = 'A'); });
    r = await read();
    t.eq('the Vale all beaten, the knight has moved on and the line with them', r.n, 0);

    await t.ev(() => { UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
