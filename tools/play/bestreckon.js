/* The Bestiary reckons.
 *
 * A beaten foe's page in the Bestiary gave its numbers; now it says how a
 * rematch would go for the knight as they stand. These checks clear the first
 * realm, open the Bestiary on a phone, read each foe's count back against its
 * numbers, find none on the shadows, then sharpen the blade and read again.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'bestreckon',
  title: 'The Bestiary reckons · a beaten foe says how a rematch would go',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.motion = false; ['0:0', '0:1', '0:2', '0:3'].forEach(k => { Game.s.cleared[k] = true; }); UI.go('s-map'); });
    const read = async () => { await t.ev(() => UI.go('s-map')); await t.tap('btnBest'); return t.ev(() => {
      const dmg = Math.max(1, Game.weapon().dmg), def = Game.armor().def + Runes.def(), hp = Math.max(1, Math.round(Game.s.hp));
      return { wide: document.documentElement.scrollWidth <= innerWidth + 1,
        shades: document.querySelectorAll('#bestList .bestShade .reckon').length,
        rows: REALMS[0].foes.map((f, fi) => { const el = document.getElementById(`best-0-${fi}`), rk = el && el.querySelector('.reckon');
          return { nm: f.nm, blows: rk ? +rk.dataset.blows : null, falls: rk ? +rk.dataset.falls : null,
            want: [Math.ceil(f.hp / dmg), Math.ceil(hp / Combat.foeHit(f.atk, def, 1))],
            fits: !!rk && rk.getBoundingClientRect().right <= innerWidth + 1 }; }) };
    }); };
    let r = await read();
    t.ok('each beaten foe is reckoned against the knight as they stand', r.rows.every(x => x.blows === x.want[0] && x.falls === x.want[1]), JSON.stringify(r.rows));
    t.eq('a foe still in the dark is not', r.shades, 0);
    t.ok('the counts fit the phone', r.wide && r.rows.every(x => x.fits), JSON.stringify(r));

    // a sharper blade: every blow count falls with it
    const before = r.rows.map(x => x.blows);
    await t.ev(() => { const w = WEAPONS.filter(x => !x.forge && x.cost > 0).sort((a, b) => b.dmg - a.dmg)[0]; Game.s.owned[w.id] = 1; Game.s.weapon = w.id; });
    r = await read();
    t.ok('a sharper blade makes every count fall', r.rows.every((x, i) => x.blows === x.want[0] && x.blows <= before[i]) && r.rows.some((x, i) => x.blows < before[i]), JSON.stringify([before, r.rows]));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
