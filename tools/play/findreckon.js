/* A find, reckoned.
 *
 * A plate from the victory chest is worn at once, but the victory card's sums
 * were reckoned before it. These checks draw the next fight's reckoning on the
 * victory card, open a chest holding the best plate, close it, and read the
 * line again: reckoned with the plate worn, saying what it was before, and
 * fitting a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'findreckon',
  title: 'A find, reckoned · closing the victory chest reckons the card\'s sums again with the find worn',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const before = await t.ev(() => {
      Prefs.d.motion = false;
      Game.s.armor = 'a0'; Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp;
      UI.go('s-result');
      const f = { nm: 'Test foe', hp: 60, atk: 30 };
      document.getElementById('resultBody').innerHTML = `<div id="tLine">${Reckon.line(f, Game.s)}</div>`;
      const el = document.querySelector('#tLine .reckon');
      return { blows: +el.dataset.blows, falls: +el.dataset.falls, of: Reckon.of(f, Game.s) };
    });
    t.ok('the card reckons the fight before the find', before.falls === before.of.falls && before.blows === before.of.blows, JSON.stringify(before));
    const plate = await t.ev(() => {
      const a = ARMORS[ARMORS.length - 1];
      Chest.open({ rar: 'epic', ic: a.ic, nm: a.nm, ds: a.ds, apply() { Game.s.armor = a.id; Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp; } });
      return a.nm;
    });
    await sleep(600);
    await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
    await sleep(200);
    const after = await t.ev(() => {
      const el = document.querySelector('#tLine .reckon'), w = el && el.querySelector('.was'), r = el && el.getBoundingClientRect();
      const of = Reckon.of({ hp: 60, atk: 30 }, Game.s);
      return { falls: el && +el.dataset.falls, blows: el && +el.dataset.blows, of, was: w ? w.textContent : '', cls: el ? el.className : '',
        fits: !!r && r.left >= 0 && r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('closing the chest reckons the line with the plate worn', after.falls === after.of.falls && after.blows === after.of.blows && after.falls > before.falls, JSON.stringify(after));
    t.ok('and says what it was before the find', after.was === `(before the ${plate}: 💔 ${before.falls})` && /reckonNew/.test(after.cls), JSON.stringify(after));
    t.ok('and it fits a phone', after.fits && after.wide, JSON.stringify(after));
    // a plate that lifts the knight past half takes the low-health warning away
    const low = await t.ev(() => {
      Game.s.armor = 'a0'; Game.s.maxHp = Game.maxHp(); Game.s.hp = Math.floor(Game.s.maxHp / 4); Game.s.gold = 9999;
      UI.go('s-result');
      document.getElementById('resultBody').innerHTML = NextFight.html(UI.nextFoe());
      const a = ARMORS[ARMORS.length - 1];
      const had = { low: !!document.getElementById('nextLow'), rest: !!document.getElementById('nextRest') };
      Chest.open({ rar: 'epic', ic: a.ic, nm: a.nm, ds: a.ds, apply() { Game.s.armor = a.id; Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp; } });
      return had;
    });
    await sleep(600);
    await t.ev(() => { if (Chest.pending) Chest.close(); });
    await sleep(200);
    const healed = await t.ev(() => ({ low: !!document.getElementById('nextLow'), rest: !!document.getElementById('nextRest'), go: !!document.getElementById('nextGo'), hp: Game.s.hp, max: Game.s.maxHp }));
    t.ok('a plate that heals past half takes the low warning and its rest away', low.low && low.rest && !healed.low && !healed.rest && healed.go, JSON.stringify([low, healed]));
    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
