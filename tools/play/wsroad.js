/* Workshops for the road ahead.
 *
 * The Tome's index lists every workshop, but not which ones the next fight
 * needs. These checks open the Tome on a phone and read the workshops it
 * names for the next foe, then make one of that foe's topics weak and read
 * its workshop come first. A chip opens its workshop. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'wsroad',
  title: 'Workshops for the road ahead · the Tome names the workshops that teach what the next foe asks',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-tome');
      const p = document.getElementById('wsRoad'), nx = UI.nextFoe();
      const mods = p ? [...p.querySelectorAll('.wiChip')].map(b => b.dataset.ws) : [];
      const pool = nx.r.pool, teaches = m => Object.keys(WORKSHOP_FOR).some(k => WORKSHOP_FOR[k].mod === m && pool.includes(k));
      return { mods, all: mods.every(teaches), head: p ? p.querySelector('.small').textContent : '', foe: nx.f.nm, n: p ? +p.dataset.n : 0,
               fits: !!p && p.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
    });

    let r = await read();
    t.ok('the Tome names workshops for the next foe, each teaching a topic its realm asks', r.mods.length >= 1 && r.mods.length <= 4 && r.all && r.head.startsWith(`⚔️ ${r.foe} asks what `), JSON.stringify(r));
    t.ok('it fits the phone', r.fits, JSON.stringify(r));

    // make every topic of the realm solid but one, and its workshop leads
    const last = r.mods[r.mods.length - 1];
    await t.ev(last => {
      const nx = UI.nextFoe(), g = Game.s;
      for (const k of nx.r.pool) { const weak = WORKSHOP_FOR[k] && WORKSHOP_FOR[k].mod === last;
        g.topicStats[k] = Object.assign(g.topicStats[k] || { c: 0, w: 0, last: 0 }, { m: weak ? 0.2 : 0.95, seen: 20, t: Date.now() }); }
    }, last);
    r = await read();
    t.eq('a weak topic brings its workshop first', r.mods[0], last);

    const opened = await t.ev(m => { document.querySelector(`#wsRoad .wiChip[data-ws="${m}"]`).click(); return document.querySelector('.screen.on').id; }, last);
    t.ok('a chip opens its workshop', opened && opened !== 's-tome', opened);

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
