/* The title is fresh when you come back to it.
 *
 * The title was drawn when the game opened and when a knight was picked, and
 * not when it was come back to from the map, so its level, gold, next foe and
 * fading drill could be an hour old. It is drawn each time it is shown. These
 * checks play on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'titlefresh',
  title: 'The title is fresh when you come back to it · level, gold and next foe as they are now',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = () => t.ev(() => { UI.go('s-title'); const e = document.getElementById('titleState'); return e ? e.innerText : ''; });
    const was = await t.ev(() => Game.s.gold);
    await t.ev(() => { Game.s.gold = 4321; UI.go('s-map'); });
    let l = await look();
    t.ok('gold earned on the map is on the title when you come back', l.includes('🪙 4321 gold'), l);
    const foe = await t.ev(() => { Game.s.cleared['0:0'] = 1; UI.go('s-map'); return UI.nextFoe().f.nm; });
    l = await look();
    t.ok('and so is the next foe', l.includes(foe), l);
    await t.ev((g) => { Game.s.gold = g; Game.s.cleared = {}; UI.go('s-map'); }, was);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
