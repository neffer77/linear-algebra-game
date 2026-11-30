/* A rune against the road.
 *
 * The Rune Bench said a rune's plus three defence but not what it is worth.
 * These checks open it on a phone and read, on each rune, how many of the next
 * foe's blows it would take to fell the knight at full health with it on,
 * beside the count now, check reading wears nothing, then buy the rune and
 * read again. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'vsrune',
  title: 'A rune against the road · a rune says how many blows the next foe needs to fell you with it on',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Dara');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      Rooms.open('runes');
      const nx = UI.nextFoe(), hp = Game.maxHp(), d = Game.armor().def;
      const falls = extra => Math.ceil(Math.max(1, hp) / Combat.foeHit(nx.f.atk, d + Runes.def() + extra, 1));
      const rows = [...document.querySelectorAll('#roomBody .item')].filter(el => el.querySelector('.nm') && RUNES.some(r => r.nm === el.querySelector('.nm').textContent));
      return { foe: nx.f.nm, now: falls(0), worn: JSON.stringify(Game.s.runes), wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rows: rows.map(el => { const r = RUNES.find(x => x.nm === el.querySelector('.nm').textContent), v = el.querySelector('.vsrune');
          return { id: r.id, on: Runes.worn(r.id), then: falls(r.id === 'r_hide' && !Runes.worn(r.id) ? 3 : 0), said: v ? v.textContent : null, fits: el.getBoundingClientRect().right <= innerWidth + 1 }; }) };
    });
    const agree = r => r.rows.every(a => a.said === (a.on || a.then <= r.now ? null
      : `🛡️ ${r.foe}, next on your road, needs ${a.then} ${a.then === 1 ? 'blow' : 'blows'} to fell you with this · ${r.now} now`));
    await t.ev(() => { Game.s.mats.essence = 100; Game.save(); });
    const worn0 = await t.ev(() => JSON.stringify(Game.s.runes));
    let r = await read();
    t.ok('the Rune Bench shows every rune', r.rows.length === 3, JSON.stringify(r));
    t.ok('the Rune of the Hide says how many blows the next foe needs, beside now', agree(r) && !!r.rows.find(a => a.id === 'r_hide').said, JSON.stringify(r));
    t.ok('the runes that sharpen or deepen say nothing', r.rows.filter(a => a.id !== 'r_hide').every(a => a.said === null), JSON.stringify(r));
    t.eq('reading wears nothing', r.worn, worn0);
    t.ok('the rows fit the phone', r.wide && r.rows.every(x => x.fits), JSON.stringify(r));

    // buy the rune: it is worn and the line goes
    await t.ev(() => Runes.buy('r_hide'));
    r = await read();
    t.ok('the rune is worn and says nothing more', r.rows.find(a => a.id === 'r_hide').on && agree(r) && r.rows.every(a => a.said === null), JSON.stringify(r));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
