/* Walking out of the Arena says how the run stood.
 *
 * Retiring keeps every wave cleared, yet its toast gave only the wave and the
 * gold, so a knight one wave from a new best walked out without knowing. Now
 * it sets the run against the best it began with: a new best is said, a run
 * level with it is said, and one short says by how many. These checks run on
 * a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'arenaretire',
  title: 'Walking out of the Arena says how the run stood · against the best the run began with',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const out = (arg) => t.ev(([best, w]) => {
      Prefs.d.motion = false;
      document.querySelectorAll('#toasts .toast').forEach(x => x.remove());
      Game.s.arenaBest = best; Arena.start();
      Arena.wave = w; if (w > (Game.s.arenaBest || 0)) Game.s.arenaBest = w;
      Arena.retire();
      const ts = [...document.querySelectorAll('#toasts .toast')].map(x => x.innerText);
      return { toast: ts.find(x => /Retired on wave/.test(x)) || ts.join(' | '), screen: document.querySelector('.screen.on, .screen.active') ? 1 : 0 };
    }, arg);
    let r = await out([5, 7]);
    t.ok('a walk-out past the best says so', r.toast === `🚪 Retired on wave 7 with ${0} gold. 🏅 A new best, past your 5.`, JSON.stringify(r));
    r = await out([5, 5]);
    t.ok('level with it, it says so', /gold\. Level with your best\.$/.test(r.toast), JSON.stringify(r));
    r = await out([5, 3]);
    t.ok('short of it, it says by how many', /gold\. 2 short of your best of 5\.$/.test(r.toast), JSON.stringify(r));
    r = await out([0, 3]);
    t.ok('a first run says only the wave and the gold', /gold\.$/.test(r.toast) && !/best/.test(r.toast), JSON.stringify(r));
    t.eq('and the knight is back on the map', await t.screen(), 's-map');
    await t.ev(() => { Game.s.arenaBest = 0; Game.s.hp = Game.s.maxHp; });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
