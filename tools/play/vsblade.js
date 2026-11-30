/* A blade against the road.
 *
 * The Smithy said what a blade does beside the one worn. These checks open it
 * on a phone and read, on each blade, how many plain blows it would take to
 * fell the next foe on the road, beside the worn blade's count, then equip a
 * stronger blade and read again. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'vsblade',
  title: 'A blade against the road · a Smithy blade says how many blows it fells the next foe in',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Dara');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      UI.go('s-shop');
      const nx = UI.nextFoe(), worn = Game.weapon();
      const rows = [...document.querySelectorAll('#shopList .item')].filter(el => el.querySelector('.nm') && WEAPONS.some(w => w.nm === el.querySelector('.nm').textContent));
      return { foe: nx.f.nm, hp: nx.f.hp, worn: worn.id, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rows: rows.map(el => { const w = WEAPONS.find(x => x.nm === el.querySelector('.nm').textContent), v = el.querySelector('.vsfoe');
          return { id: w.id, dmg: w.dmg, said: v ? v.textContent : null, fits: el.getBoundingClientRect().right <= innerWidth + 1 }; }) };
    });
    await t.ev(() => { Game.s.gold = 100000; Game.save(); });
    let r = await read();
    const wornDmg = r.rows.find(x => x.id === r.worn).dmg;
    const now = Math.ceil(r.hp / wornDmg);
    t.ok('the Smithy shows several blades', r.rows.length >= 3, JSON.stringify(r));
    let ok = true, said = 0;
    for (const w of r.rows) {
      const then = Math.ceil(r.hp / w.dmg);
      const want = w.id === r.worn || then >= now ? null : `🗡️ ${then} plain ${then === 1 ? 'blow fells' : 'blows fell'} ${r.foe}, next on your road · ${now} now`;
      if (w.said !== want) ok = false;
      if (w.said) said++;
    }
    t.ok('each stronger blade says how many blows it fells the next foe in, beside the worn count', ok && said >= 1, JSON.stringify(r));
    t.ok('the rows fit the phone', r.wide && r.rows.every(x => x.fits), JSON.stringify(r));

    // equip a stronger blade: every count moves to the new one
    const best = await t.ev(() => { const w = WEAPONS.filter(x => !x.forge && x.cost <= Game.s.gold && x.cost > 0)[0]; Shop.buy('w', w.id, w.cost); return w.id; });
    r = await read();
    t.eq('buying a blade wears it', r.worn, best);
    const now2 = Math.ceil(r.hp / r.rows.find(x => x.id === r.worn).dmg);
    t.ok('and the counts are now beside it', r.rows.every(w => { const then = Math.ceil(r.hp / w.dmg);
      return w.said === (w.id === r.worn || then >= now2 ? null : `🗡️ ${then} plain ${then === 1 ? 'blow fells' : 'blows fell'} ${r.foe}, next on your road · ${now2} now`); }), JSON.stringify(r));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
