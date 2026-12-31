/* Three of a kind.
 *
 * A third trophy of a kind earns a lasting perk. These checks give a new
 * knight two pack trophies, beat off a third whole pack, and read the perk
 * at work and on the Bestiary's wall, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'trophyperk',
  title: 'Three of a kind · a third trophy of a kind earns a lasting perk',
  viewport: { width: 360, height: 780 },
  trophy: true,
  ambush: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(() => {
      Game.s.cleared['0:0'] = 'B'; Game.s.cleared['0:1'] = 'B';
      Game.s.trophyBy = { pack: 2 }; Game.s.trophies = [{ k: 'pack', nm: 'Bat' }, { k: 'pack', nm: 'Bat' }]; Game.s.trophyN = 2;
      const before = Ambush.every();
      Ambush.win({ mode: 'campaign', ri: 0, fi: 1, foe: Ambush.make(REALMS[0].foes[1], 2), missed: 0 }, Game.s);
      Game.save();
      return { before, after: Ambush.every(), by: Game.s.trophyBy.pack };
    });
    t.ok('the third pack trophy earns Brush-sense: ambushes one win in five', r.before === 6 && r.after === 5 && r.by === 3, JSON.stringify(r));
    await t.ev(() => UI.go('s-bestiary'));
    await sleep(300);
    const wall = await t.ev(() => ({ perk: ((document.querySelector('#trophyPerks .trophyPerk[data-kind="pack"]') || {}).textContent || ''), near: ((document.querySelector('#trophyPerks .trophyNear[data-kind="nemesis"]') || {}).textContent || ''), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the wall names the perk earned, and how near the others are', /Brush-sense/.test(wall.perk) && /0\/3 to Nemesis-bane/.test(wall.near), JSON.stringify(wall));
    t.ok('it fits a phone', wall.wide);
  },
};
