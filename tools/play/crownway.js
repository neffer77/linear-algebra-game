/* The crown titles count.
 *
 * Crowned and Paragon ask for S grades across a realm and said nothing until
 * earned. Now Crowned says how near the realm nearest its crown stands and
 * Paragon how many foes of every realm are beaten at S. These checks read the
 * titles page on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const m = {};
  document.querySelectorAll('#s-prefs .medal').forEach(e => {
    const w = e.querySelector('.tway');
    m[e.dataset.title] = { way: w ? w.innerText.trim() : null, got: e.classList.contains('got'), near: e.classList.contains('near') };
  });
  return { m, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'crownway',
  title: 'The crown titles count · Crowned and Paragon say how near they are',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const size = await t.ev(() => ({ n0: REALMS[0].foes.length, n1: REALMS[1].foes.length, all: REALMS.reduce((a, r) => a + r.foes.length, 0) }));
    await t.ev(() => { Game.s.titles = {}; Game.s.cleared = { '0:0': 'S', '0:1': 'A', '1:0': 'S' }; UI.go('s-prefs'); });
    await sleep(300);
    let r = await read(t);
    const near0 = 1 / size.n0 >= 1 / size.n1 ? size.n0 : size.n1;
    t.ok('Crowned counts the realm nearest its crown', r.m.crowned.way === `1/${near0}`, JSON.stringify(r.m.crowned));
    t.ok('Paragon counts every foe at S across every realm', r.m.paragon.way === `2/${size.all}`, JSON.stringify(r.m.paragon));

    // two more S in the second realm: it is now nearest its crown
    await t.ev(() => { Game.s.cleared['1:1'] = 'S'; Game.s.cleared['1:2'] = 'S'; UI.go('s-prefs'); });
    await sleep(200);
    r = await read(t);
    t.ok('Crowned moves to the realm that got nearer', r.m.crowned.way === `3/${size.n1}` && r.m.paragon.way === `4/${size.all}`, JSON.stringify([r.m.crowned, r.m.paragon]));

    // a realm all at S: Crowned is earned and shows no count
    await t.ev(() => { REALMS[0].foes.forEach((f, fi) => { Game.s.cleared['0:' + fi] = 'S'; }); Titles.check(); UI.go('s-prefs'); });
    await sleep(300);
    r = await read(t);
    t.ok('an earned crown shows no count', r.m.crowned.got && r.m.crowned.way === null, JSON.stringify(r.m.crowned));
    t.ok('Paragon still counts', r.m.paragon.way === `${size.n0 + 3}/${size.all}`, JSON.stringify(r.m.paragon));
    t.ok('nothing runs off the side', r.wide, 'the page scrolls sideways');
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
