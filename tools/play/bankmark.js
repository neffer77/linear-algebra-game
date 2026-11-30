/* The mark to beat, deep.
 *
 * The Arena says after every wave how many more beat your best. A descent now
 * says on each cleared room short of the best bank how far short it stands,
 * and that the next room banked is new ground when it is level. These checks
 * descend on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const down = (t, [best, n]) => t.ev(([best, n]) => {
  Prefs.d.motion = false;
  Game.s.metRoom = { monster: 1, lock: 1, seam: 1, wager: 1 };
  Game.s.bests = best ? { deep: best } : {};
  Dungeon.descend('deep');
  for (let i = 0; i < n; i++) { Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); if (i < n - 1) Dungeon.nextRoom(); }
  const m = document.getElementById('bankMark'), b = document.getElementById('bankOut');
  return { mark: m ? m.innerText.trim() : null, out: b ? b.innerText.trim() : null,
    fits: m ? m.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, [best, n]);

module.exports = {
  name: 'bankmark',
  title: 'The mark to beat, deep · a cleared room says how far short of the best bank it stands',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await down(t, [6, 4]);
    t.eq('short of the best bank, it says how far', a.mark, '🧭 Your best bank here: Depth 6 · 2 short of it');
    t.ok('it fits a 360px phone, and the way out says no new ground', a.fits && a.wide && !/new ground/.test(a.out), JSON.stringify(a));
    const b = await down(t, [3, 3]);
    t.eq('level with it, the next room banked is new ground', b.mark, '🧭 Level with your best bank: one more room banked is new ground.');
    const c = await down(t, [2, 3]);
    t.ok('past it, the mark is quiet and the way out speaks', c.mark === null && /new ground$/.test(c.out), JSON.stringify(c));
    const d = await down(t, [0, 2]);
    t.eq('with no bank yet, nothing is said', d.mark, null);
    await t.ev(() => { Dungeon.active = false; Dungeon.clearRun(); Game.s.bests = {}; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
