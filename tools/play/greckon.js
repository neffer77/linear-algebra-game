/* The gauntlet, reckoned.
 *
 * A realm all beaten offers a gauntlet on the map. These checks beat the Vale
 * on a phone and read the line under it: the plain blows that fell every foe
 * and the health taken in, then the same two fights into a run. Nothing new
 * is saved.
 */
'use strict';

module.exports = {
  name: 'greckon',
  title: 'The gauntlet, reckoned · the map says a gauntlet in plain blows and the health taken in',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('gReckon-0');
      if (el && el.closest('details')) el.closest('details').open = true;
      const b = el && el.getBoundingClientRect(), blow = Reckon.blow(), from = Gauntlet.run ? Gauntlet.run.i : 0;
      const want = REALMS[0].foes.slice(from).reduce((a, f) => a + Math.ceil(f.hp / blow), 0);
      return { blows: el ? +el.dataset.blows : null, want, text: el ? el.textContent : '', max: Game.maxHp(), hp: Math.round(Game.s.hp),
               fits: !!el && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    await t.ev(() => { Gauntlet.run = null; Gauntlet.paid = {}; });
    t.eq('a realm not all beaten reckons no gauntlet', (await read()).blows, null);

    await t.ev(() => { REALMS[0].foes.forEach((f, fi) => Game.s.cleared['0:' + fi] = 'A'); Game.s.hp = Game.maxHp(); });
    let r = await read();
    t.ok('the Vale all beaten reckons its gauntlet in plain blows, all four foes', r.blows === r.want && r.text === `🗡️ ${r.want} plain blows fell all 4 · you start at ❤️ ${r.max} of ${r.max}`, JSON.stringify(r));
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));
    const all = r.blows;

    await t.ev(() => { Gauntlet.run = { ri: 0, i: 2 }; Game.s.hp = 50; });
    r = await read();
    t.ok('two fights in, it counts the two left and the health carried', r.blows === r.want && r.blows < all && r.text === `🗡️ ${r.want} plain blows fell the 2 left · you carry ❤️ 50 of ${r.max}`, JSON.stringify(r));

    await t.ev(() => { Gauntlet.run = null; Game.s.hp = Game.maxHp(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
