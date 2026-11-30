/* New ground on the way out.
 *
 * Banking past your best bank pays gold for every new room, but the way out
 * of a cleared room said only the haul. Now, past the best, it says what
 * climbing out adds for new ground, and climbing out pays exactly that. These
 * checks descend on a phone and climb out for real. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const down = (t, [best, n]) => t.ev(([best, n]) => {
  Prefs.d.motion = false;
  Game.s.metRoom = { monster: 1, lock: 1, seam: 1, wager: 1 };
  Game.s.bests = best ? { deep: best } : {};
  Dungeon.descend('deep');
  for (let i = 0; i < n; i++) { Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); if (i < n - 1) Dungeon.nextRoom(); }
  const b = document.getElementById('bankOut');
  return { text: b ? b.innerText.trim() : null, haul: Dungeon.run.unbanked.gold, cargo: Math.floor(Dungeon.run.cargo || 0), gold: Game.s.gold,
    fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, [best, n]);

module.exports = {
  name: 'bankground',
  title: 'New ground on the way out · a cleared room says what climbing out adds past your best bank',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });

    // best bank 2, four rooms cleared: rooms 3 and 4 are new, 4 × (3 + 4) = 28
    const a = await down(t, [2, 4]);
    const m = a.text && a.text.match(/^🚪 Climb out with (\d+) gold \+ 🪙 (\d+) new ground$/);
    t.ok('past the best, the way out says the new ground', !!m && +m[1] === a.haul && +m[2] === 28, JSON.stringify(a));
    t.ok('it fits a 360px phone', a.fits && a.wide, JSON.stringify(a));
    await t.ev(() => document.getElementById('bankOut').click());
    await sleep(300);
    const after = await t.ev(() => ({ gold: Game.s.gold, best: Game.s.bests.deep }));
    t.ok('climbing out pays the haul and exactly that new ground', after.gold === a.gold + a.haul + a.cargo + 28 && after.best === 4, JSON.stringify([a, after]));

    const b = await down(t, [5, 3]);
    t.ok('short of the best, it says only the haul', b.text === `🚪 Climb out with ${b.haul} gold`, JSON.stringify(b));
    const c = await down(t, [3, 3]);
    t.ok('level with the best, it says only the haul', c.text === `🚪 Climb out with ${c.haul} gold`, JSON.stringify(c));
    const d = await down(t, [0, 1]);
    t.ok('a first descent says the first room\'s new ground', d.text === `🚪 Climb out with ${d.haul} gold + 🪙 4 new ground`, JSON.stringify(d));

    await t.ev(() => { Dungeon.active = false; Dungeon.clearRun(); Game.s.bests = {}; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
