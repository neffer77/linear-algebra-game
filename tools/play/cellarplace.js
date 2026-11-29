/* The cellar steps aside.
 *
 * A knight who skipped the quartermaster's cellar found it first on the map
 * for good, above the day's work, however far into the campaign. Now a new
 * knight still finds it first, and one who has beaten a foe finds it below the
 * places they have opened. These checks read the map on a 320px phone.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'cellarplace',
  title: 'The cellar steps aside · first for a new knight, below the open places once a foe is beaten',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => { window.__keep = JSON.stringify({ c: Game.s.cleared, f: Game.s.firstRun }); });
    const read = (cleared, walked) => t.ev(([cleared, walked]) => {
      Game.s.firstRun = walked; Game.s.cleared = {};
      for (let i = 0; i < cleared; i++) Game.s.cleared['0:' + i] = 1;
      UI.renderMap();
      const nodes = [...document.querySelectorAll('#mapList .node')];
      const at = n => nodes.findIndex(x => (x.getAttribute('onclick') || '').indexOf(n) >= 0);
      const c = document.getElementById('cellarNode'), r = c && c.getBoundingClientRect();
      return { cellar: at('Quartermaster.open()'), daily: at('Daily.start()'), deep: at('Dungeon.descend()'),
        text: c ? c.querySelector('.dt').innerText : null, right: r ? r.right : 0, vw: innerWidth };
    }, [cleared, walked]);

    let r = await read(0, 0);
    t.ok('a new knight finds the cellar first', r.cellar === 0 && r.daily > 0, JSON.stringify(r));
    t.eq('and is told nothing there can finish them', r.text, 'Three rooms in the cellar: nothing down there can finish you');
    const all = await t.ev(() => REALMS[0].foes.length);
    r = await read(all, 0);
    t.ok('a knight who has beaten foes finds the day first and the cellar below the Deep', r.daily < r.cellar && r.deep >= 0 && r.deep < r.cellar, JSON.stringify(r));
    t.eq('named as the rooms they skipped', r.text, 'The three cellar rooms you skipped · nothing down there can finish you');
    t.ok('it fits a 320px phone', r.right <= r.vw, JSON.stringify(r));
    r = await read(all, 1);
    t.eq('once walked, it is gone', r.cellar, -1);

    await t.ev(() => { const k = JSON.parse(window.__keep); Game.s.cleared = k.c; Game.s.firstRun = k.f; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
