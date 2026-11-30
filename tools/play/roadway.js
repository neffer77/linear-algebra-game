/* The road titles count.
 *
 * Dragonslayer and Ascendant said nothing until earned. Now each counts the
 * foes beaten in the realm it ends in, one shy until the last foe falls. These
 * checks read the titles page on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const m = {};
  document.querySelectorAll('#s-prefs .medal').forEach(e => {
    const w = e.querySelector('.tway');
    m[e.dataset.title] = { way: w ? w.innerText.trim() : null, got: e.classList.contains('got') };
  });
  return { m, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'roadway',
  title: 'The road titles count · Dragonslayer and Ascendant say how far along you are',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const z = await t.ev(() => { const c = REALMS.findIndex(r => r.bg.key === 'citadel'), l = REALMS.length - 1; return { c, nc: REALMS[c].foes.length, l, nl: REALMS[l].foes.length }; });
    t.ok('the Citadel has foes before its Dragon', z.c >= 0 && z.nc >= 3, JSON.stringify(z));
    await t.ev(() => { Game.s.titles = {}; Game.s.cleared = {}; UI.go('s-prefs'); });
    await sleep(300);
    let r = await read(t);
    t.ok('from nothing, both read nought', r.m.dragon.way === `0/${z.nc}` && r.m.ascend.way === `0/${z.nl}`, JSON.stringify([r.m.dragon, r.m.ascend]));

    // every Citadel foe but the Dragon: one shy
    await t.ev(z => { for (let fi = 0; fi < z.nc - 1; fi++) Game.s.cleared[z.c + ':' + fi] = 'A'; UI.go('s-prefs'); }, z);
    await sleep(200);
    r = await read(t);
    t.ok('every foe but the Dragon reads one shy', r.m.dragon.way === `${z.nc - 1}/${z.nc}` && !r.m.dragon.got, JSON.stringify(r.m.dragon));

    // the Dragon falls: earned, and no count
    await t.ev(z => { Game.s.cleared[z.c + ':' + (z.nc - 1)] = 'B'; Titles.check(); UI.go('s-prefs'); }, z);
    await sleep(300);
    r = await read(t);
    t.ok('the Dragon fallen, the title is earned and shows no count', r.m.dragon.got && r.m.dragon.way === null, JSON.stringify(r.m.dragon));
    if (z.l !== z.c) t.ok('Ascendant counts its own realm', r.m.ascend.way === `0/${z.nl}`, JSON.stringify(r.m.ascend));
    t.ok('nothing runs off the side', r.wide, 'the page scrolls sideways');
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
