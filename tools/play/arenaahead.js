/* The Arena says what is behind the gate.
 *
 * A cleared wave offered the next one blind. Now its card names the next
 * foe, its health, about what one of its hits costs you (in red when two
 * would fell you) and whether a boon or the crowd's poultice follows it. The
 * foe said is the foe fought. These checks run on a phone. Nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'arenaahead',
  title: 'The Arena says what is behind the gate · the next wave named on the cleared card',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const clear = (arg) => t.ev(([w, hp]) => {
      Prefs.d.motion = false;
      Arena.start(); Arena.wave = w; Game.s.hp = hp;
      const odds = R.chance; R.chance = () => false;
      Arena.cleared(Battle.foe); R.chance = odds;
      const e = document.getElementById('arenaAhead'), a = Arena.ahead;
      const out = { text: e ? e.innerText.trim() : null, red: !!(e && e.querySelector('b[style*="red"]')), nm: a && a.f.nm, hp: a && a.f.hp, aw: a && a.w,
        fits: e ? e.getBoundingClientRect().right <= innerWidth : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      if (!Arena.pending) { Arena.nextWave(); out.fought = Battle.foe.nm; out.foughtHp = Battle.foe.hp; out.wave = Arena.wave; }
      return out;
    }, arg);
    let c = await clear([1, 999]);
    t.ok('a cleared wave names the next foe and its health', c.aw === 2 && c.text && c.text.startsWith(`Next, wave 2: ${c.nm} · ❤️ ${c.hp} · 🗡️ about `) && c.text.includes(' · a hit costs about ') && c.fits && c.wide, JSON.stringify(c));
    t.ok('and the foe said is the foe fought', c.fought === c.nm && c.foughtHp === c.hp && c.wave === 2, JSON.stringify(c));
    t.ok('with plenty of health its hit is not in red', !c.red, JSON.stringify(c));
    c = await clear([2, 5]);
    t.ok('a boon after the next wave is said, and a hit that could fell you in two is red', / · 🎁 a boon after it$/.test(c.text) && c.red, JSON.stringify(c));
    c = await clear([4, 999]);
    t.ok('a champion next is crowned, with its poultice', c.text && c.text.startsWith('Next, wave 5: 👑 ') && / · 🩹 a poultice after it$/.test(c.text), JSON.stringify(c));
    c = await clear([14, 999]);
    t.ok('wave 15 brings both', / · 🩹 a poultice and 🎁 a boon after it$/.test(c.text), JSON.stringify(c));
    await t.ev(() => { Arena.active = false; Arena.ahead = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
