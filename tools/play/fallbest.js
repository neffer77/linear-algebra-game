/* A descent keeps score against your best bank.
 *
 * Only a bank proves ground, so a fall said how deep it went and nothing about
 * whether that mattered, and a bank that went further than ever before passed
 * with the same toast as a shallow one. Now a fall says whether it went past
 * the furthest you have banked from in that setting (and that it does not
 * count), or how far short it fell; a bank that sets a new best says so. The
 * stack of buttons under a fall is a row shorter on a phone, the shop and the
 * map sharing one. These checks run on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'fallbest',
  title: 'A descent keeps score against your best bank · a fall says how it compares, a new best bank says so',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    // fall in the Deep after clearing `n` rooms, with the best bank there set first
    const fall = (arg) => t.ev(([best, n]) => {
      Prefs.d.motion = false;
      Game.s.metRoom = { monster: 1, lock: 1, seam: 1, wager: 1 };
      Game.s.bests = best ? { deep: best } : {};
      Dungeon.descend('deep');
      for (let i = 0; i < n; i++) { Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); Dungeon.nextRoom(); }
      Dungeon.died({ status: 'failed' });
      const b = document.getElementById('fallBest'), r = document.getElementById('fallWays');
      const btn = r ? [...r.querySelectorAll('button')].map(x => x.getBoundingClientRect()) : [];
      return { text: b ? b.innerText.trim() : null, n: document.querySelectorAll('#fallBest').length, gold: b ? /gold/.test(b.getAttribute('style') || '') : false,
        bests: JSON.stringify(Game.s.bests), row: btn.length === 2 && Math.abs(btn[0].top - btn[1].top) < 1,
        fits: btn.every(x => x.right <= innerWidth + 1 && x.left >= -1) && document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    let f = await fall([0, 3]);
    t.ok('a fall further than any bank says so, and that it does not count', f.text === '🧭 Depth 3 is further than you have ever banked here, but only a bank counts.' && f.gold && f.n === 1, JSON.stringify(f));
    t.eq('and the fall records no best', f.bests, '{}');
    f = await fall([2, 4]);
    t.ok('past a best, it names the best', f.text === '🧭 Depth 4 is further than you have ever banked here (your best is 2), but only a bank counts.', JSON.stringify(f));
    t.eq('which a fall leaves as it was', f.bests, '{"deep":2}');
    f = await fall([6, 2]);
    t.ok('short of a best, it says how far', f.text === 'Your best bank here: Depth 6 · 4 short of it' && !f.gold, JSON.stringify(f));
    f = await fall([3, 3]);
    t.ok('level with it, it says so', f.text === 'Your best bank here: Depth 3 · level with it', JSON.stringify(f));
    f = await fall([0, 0]);
    t.ok('a first fall in the first room is told nothing', f.text === null && f.n === 0, JSON.stringify(f));
    t.ok('the shop and the map share one row under a fall, and fit a phone', f.row && f.fits, JSON.stringify(f));
    // a bank: a new best is said, a shallower one is not
    const bank = (arg) => t.ev(([best, n]) => {
      document.querySelectorAll('#toasts .toast').forEach(x => x.remove());
      Game.s.bests = best ? { deep: best } : {};
      Dungeon.descend('deep');
      for (let i = 0; i < n; i++) { Dungeon.resolve({ status: 'cleared', quality: 1, topics: [], yield: { gold: 10, xp: 2 } }); if (i < n - 1) Dungeon.nextRoom(); }
      Dungeon.leave();
      const ts = [...document.querySelectorAll('#toasts .toast')].map(x => x.innerText);
      return { toast: ts.find(x => /gold\./.test(x)) || ts.join(' | '), bests: JSON.stringify(Game.s.bests) };
    }, arg);
    let b = await bank([2, 4]);
    t.ok('a bank past the best says so, naming the old one', /🏅 Your best bank here, past 2: \+\d+ gold for new ground\.(?= 🏆 Richest room|$)/.test(b.toast) && b.bests === '{"deep":4}', JSON.stringify(b));
    b = await bank([0, 2]);
    t.ok('a first bank is a best with nothing to pass', /🏅 Your best bank here: \+\d+ gold for new ground\.(?= 🏆 Richest room|$)/.test(b.toast), JSON.stringify(b));
    b = await bank([5, 2]);
    t.ok('a shallower bank says nothing of bests', !/best/.test(b.toast) && b.bests === '{"deep":5}', JSON.stringify(b));
    await t.ev(() => { Game.s.bests = {}; Game.s.run = null; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
