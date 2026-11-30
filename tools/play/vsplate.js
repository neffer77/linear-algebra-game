/* A plate against the road.
 *
 * The Smithy said what a plate does beside the one worn. These checks open it
 * on a phone and read, on each plate, how many of the next foe's blows it
 * would take to fell the knight at full health in it, beside the worn plate's
 * count, check the knight still wears the same plate, then buy a stronger one
 * and read again. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'vsplate',
  title: 'A plate against the road · a Smithy plate says how many blows the next foe needs to fell you in it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Dara');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-shop');
      const nx = UI.nextFoe(), worn = Game.armor(), base = 100 + (Game.s.lvl - 1) * 18;
      const falls = a => Math.ceil(Math.max(1, base + a.hp) / Combat.foeHit(nx.f.atk, a.def + Runes.def(), 1));
      const rows = [...document.querySelectorAll('#shopList .item')].filter(el => el.querySelector('.nm') && ARMORS.some(a => a.nm === el.querySelector('.nm').textContent));
      return { foe: nx.f.nm, worn: worn.id, after: Game.s.armor, now: falls(worn), wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rows: rows.map(el => { const a = ARMORS.find(x => x.nm === el.querySelector('.nm').textContent), v = el.querySelector('.vsplate');
          return { id: a.id, then: falls(a), said: v ? v.textContent : null, fits: el.getBoundingClientRect().right <= innerWidth + 1 }; }) };
    });
    const agree = r => r.rows.every(a => a.said === (a.id === r.worn || a.then <= r.now ? null
      : `🛡️ ${r.foe}, next on your road, needs ${a.then} ${a.then === 1 ? 'blow' : 'blows'} to fell you in this · ${r.now} now`));
    await t.ev(() => { Game.s.gold = 100000; Game.save(); });
    let r = await read();
    t.ok('the Smithy shows several plates', r.rows.length >= 3, JSON.stringify(r));
    t.ok('each stronger plate says how many blows the next foe needs, beside the worn count', agree(r) && r.rows.some(a => a.said), JSON.stringify(r));
    t.eq('the knight still wears the same plate', r.after, r.worn);
    t.ok('the rows fit the phone', r.wide && r.rows.every(x => x.fits), JSON.stringify(r));

    // buy a stronger plate: every count moves to the new one
    const best = await t.ev(() => { const a = ARMORS.filter(x => !x.forge && x.cost > 0 && x.cost <= Game.s.gold)[0]; Shop.buy('a', a.id, a.cost); return a.id; });
    r = await read();
    t.eq('buying a plate wears it', r.worn, best);
    t.ok('and the counts are now beside it', agree(r), JSON.stringify(r));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
