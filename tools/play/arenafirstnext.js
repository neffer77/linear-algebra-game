/* New ground ahead in the Arena.
 *
 * A wave never cleared before pays gold the first time it falls. These
 * checks clear real waves on a phone against a set best, read what the card
 * says of the next wave, then clear that wave and count the gold it pays.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const clear = (t, [w, best]) => t.ev(([w, best]) => {
  Prefs.d.motion = false;
  Arena.start(); Arena.wave = w; Game.s.arenaBest = best; Game.s.hp = Game.s.maxHp = 5000;
  const odds = R.chance; R.chance = () => false;
  Arena.cleared(Battle.foe); R.chance = odds;
  const e = document.getElementById('arenaFirstNext'), a = Arena.ahead;
  const out = { text: e ? e.innerText.trim() : null, aw: a && a.w, best: Game.s.arenaBest,
    under: !e || !!(document.getElementById('arenaAhead').compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING),
    fits: e ? e.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  // then the next wave falls: the gold it pays on top of its purse
  if (!Arena.pending) {
    Arena.nextWave();
    const g0 = Game.s.gold, foe = Battle.foe, e0 = Arena.earned;
    R.chance = () => false; Arena.cleared(foe); R.chance = odds;
    const f = document.getElementById('arenaFirst');
    out.paid = f ? f.innerText.trim() : null;
  }
  return out;
}, [w, best]);

module.exports = {
  name: 'arenafirstnext',
  title: 'New ground ahead in the Arena · a cleared wave says what the next pays the first time it falls',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let c = await clear(t, [10, 9]);
    t.eq('past the best, the card says what the next wave pays the first time', c.text, '🏅 Wave 11 is new ground: +55 gold the first time it falls');
    t.ok('under the next foe, and it fits a phone', c.under && c.fits && c.wide, JSON.stringify(c));
    t.eq('and clearing it pays exactly that', c.paid, '🏅 First time this deep: +55 gold');
    c = await clear(t, [4, 12]);
    t.ok('short of the best it says nothing, and the next pays nothing extra', c.text === null && c.paid === null && c.aw === 5, JSON.stringify(c));
    c = await clear(t, [11, 12]);
    t.ok('the wave level with the best says nothing either', c.text === null && c.aw === 12, JSON.stringify(c));
    await t.ev(() => { Arena.active = false; Arena.ahead = null; Arena.pending = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp = 100; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
