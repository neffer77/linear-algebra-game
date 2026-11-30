/* The gate's promise.
 *
 * The first fall of a wave past the best pays gold, but the Arena's entry on
 * the map said only the best wave and how the waves run. These checks open
 * the Arena on a phone with a set best, read its entry, then clear that wave
 * and count what it pays. Nothing new is saved.
 */
'use strict';

const gate = (t, best) => t.ev((best) => {
  const last = (REALMS.length - 1) + ':' + (REALMS[REALMS.length - 1].foes.length - 1);
  Game.s.cleared[last] = 'A'; Game.s.arenaBest = best;
  UI.go('s-shop'); UI.go('s-map');
  const node = [...document.querySelectorAll('.node')].find(n => /Arena\.start\(\)/.test(n.getAttribute('onclick') || ''));
  const dt = node && node.querySelector('.dt');
  return { text: dt ? dt.innerText.replace(/\s+/g, ' ').trim() : null,
    fits: node ? node.getBoundingClientRect().right <= innerWidth + 1 : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, best);

module.exports = {
  name: 'arenagate',
  title: "The gate's promise · the Arena entry on the map says what the first unbeaten wave pays",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await gate(t, 12);
    t.eq('with a best of 12, the gate says what wave 13 pays', a.text, 'Scaling foes · boons every 3 waves · a breather every 5 · 🏅 wave 13 pays +65 gold the first time');
    t.ok('and it fits a phone', a.fits && a.wide, JSON.stringify(a));
    // clearing wave 13 pays exactly that
    const paid = await t.ev(() => {
      Prefs.d.motion = false;
      Arena.start(); Arena.wave = 13; Game.s.arenaBest = 12; Game.s.hp = Game.s.maxHp = 5000;
      const odds = R.chance; R.chance = () => false;
      Arena.cleared(Battle.foe); R.chance = odds;
      const f = document.getElementById('arenaFirst');
      return f ? f.innerText.trim() : null;
    });
    t.eq('and clearing it pays exactly that', paid, '🏅 First time this deep: +65 gold');
    const b = await gate(t, 0);
    t.eq('a first run is promised the first wave', b.text, 'Scaling foes · boons every 3 waves · a breather every 5 · 🏅 wave 1 pays +5 gold the first time');
    await t.ev(() => {
      Arena.active = false; Arena.ahead = null; Arena.pending = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp = 100;
      delete Game.s.cleared[(REALMS.length - 1) + ':' + (REALMS[REALMS.length - 1].foes.length - 1)]; UI.go('s-map');
    });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
