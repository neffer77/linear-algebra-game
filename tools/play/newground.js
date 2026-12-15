/* New ground pays.
 *
 * A bank past your best in a setting proved new ground and paid only its
 * haul. Now it pays once more, 4 gold for every room past the old best
 * (banking at depth 4 with a best of 2 pays for rooms 3 and 4: 28 gold), and
 * the bank's toast says so. A shallower bank and a fall pay nothing extra, so
 * each room pays once in a knight's life. These checks run on a phone.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'newground',
  title: 'New ground pays · a new best bank pays 4 gold for every room past the old best',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const bank = (arg) => t.ev(([best, n]) => {
      Prefs.d.motion = false;
      document.querySelectorAll('#toasts .toast').forEach(x => x.remove());
      Game.s.metRoom = { monster: 1, lock: 1, seam: 1, wager: 1 };
      Game.s.bests = best ? { deep: best } : {};
      Dungeon.descend('deep');
      for (let i = 0; i < n; i++) { Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); if (i < n - 1) Dungeon.nextRoom(); }
      const before = Game.s.gold, haul = Dungeon.run.unbanked.gold + Math.floor(Dungeon.run.cargo || 0);
      Dungeon.leave();
      const ts = [...document.querySelectorAll('#toasts .toast')].map(x => x.innerText);
      return { extra: Game.s.gold - before - haul, toast: ts.find(x => /gold/.test(x)) || ts.join(' | '), bests: JSON.stringify(Game.s.bests) };
    }, arg);
    let b = await bank([2, 4]);
    t.ok('a bank at depth 4 past a best of 2 pays 28 for rooms 3 and 4, and says so', b.extra === 28 && /past 2: \+28 gold for new ground\.(?= 🏆 Richest room|$)/.test(b.toast) && b.bests === '{"deep":4}', JSON.stringify(b));
    b = await bank([4, 4]);
    t.ok('the same depth again pays nothing extra', b.extra === 0 && !/new ground/.test(b.toast), JSON.stringify(b));
    b = await bank([6, 3]);
    t.ok('nor does a shallower bank', b.extra === 0 && b.bests === '{"deep":6}', JSON.stringify(b));
    b = await bank([0, 2]);
    t.ok('a first bank pays for every room it proved', b.extra === 12 && /: \+12 gold for new ground\.(?= 🏆 Richest room|$)/.test(b.toast), JSON.stringify(b));
    await t.ev(() => { Game.s.bests = {}; Game.s.run = null; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
