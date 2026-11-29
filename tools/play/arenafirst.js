/* A wave reached for the first time pays.
 *
 * The Arena paid each wave its foe's purse and nothing for going further than
 * ever before. Now a wave past the deepest you have ever cleared pays once,
 * on top: 5 gold for every wave of its number, said on the cleared card
 * ("🏅 First time this deep: +20 gold"). A wave already cleared once pays
 * nothing extra, so it rewards going deeper and cannot be farmed. These
 * checks run on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'arenafirst',
  title: 'A wave reached for the first time pays · once, 5 gold for every wave of its number',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const clear = (arg) => t.ev(([best, w]) => {
      Prefs.d.motion = false;
      Game.s.arenaBest = best; Arena.start();
      Arena.wave = w; const odds = R.chance; R.chance = () => false;
      const foe = Battle.foe, before = Game.s.gold, purse = Math.round(foe.gold * Arena.mods.gold);
      // a win can also finish one of the knight's random bounties, which pays its own purse
      const bump = Bounty.bump; Bounty.bump = () => {};
      Arena.cleared(foe); R.chance = odds; Bounty.bump = bump;
      const f = document.getElementById('arenaFirst');
      return { text: f ? f.innerText.trim() : null, extra: Game.s.gold - before - purse, earned: Arena.earned - purse, best: Game.s.arenaBest,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    let c = await clear([3, 4]);
    t.ok('a wave past the deepest ever cleared pays 5 × its number, and says so', c.text === '🏅 First time this deep: +20 gold' && c.extra === 20 && c.earned === 20 && c.wide, JSON.stringify(c));
    t.eq('and becomes the best', c.best, 4);
    c = await clear([4, 4]);
    t.ok('the same wave again pays nothing extra and says nothing', c.text === null && c.extra === 0, JSON.stringify(c));
    c = await clear([9, 2]);
    t.ok('nor does a shallower one', c.text === null && c.extra === 0 && c.best === 9, JSON.stringify(c));
    c = await clear([0, 1]);
    t.ok('a first ever wave pays its 5', c.text === '🏅 First time this deep: +5 gold' && c.extra === 5, JSON.stringify(c));
    await t.ev(() => { Arena.active = false; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
