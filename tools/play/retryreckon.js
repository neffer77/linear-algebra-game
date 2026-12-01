/* The retry, reckoned.
 *
 * Felled, the knight is offered the fight again at the health the retreat
 * left, or after a paid rest. These checks fall to the Vale's first foe with
 * gold for a rest and without it, and read under the buttons how many of its
 * blows fell the knight each way, against the map's own sum. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t, gold) => {
  await t.ev(gold => {
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0); Elite.CHANCE = odds;
    Battle.lesson = null; Battle.rite = null;
    Game.s.gold = gold;
    Battle.lose();
  }, gold);
  await sleep(1400);
  return t.ev(() => {
    const el = document.getElementById('retryReckon'), f = REALMS[0].foes[0], g = Game.s, r = el && el.getBoundingClientRect();
    const now = Reckon.of(f, g), rest = Reckon.of(f, { hp: g.maxHp });
    return { text: el ? el.textContent : '', now: now.falls, rest: rest.falls, hp: now.hp, restBtn: !!document.getElementById('restAgain'),
      below: !!el && !!(document.getElementById('tryAgain').compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
      fits: !!r && r.left >= 0 && r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
  });
};
const word = n => n === 1 ? 'blow fells' : 'blows fell';

module.exports = {
  name: 'retryreckon',
  title: 'The retry, reckoned · the fall card says how many blows fell you now, and after a rest',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await fall(t, 9999);
    t.ok('with gold for a rest, it reckons both ways', a.restBtn && a.text === `💔 ${a.now} of its ${word(a.now)} you at ❤️ ${a.hp} · ${a.rest} after a rest` && a.rest >= a.now, JSON.stringify(a));
    t.ok('under the buttons, on a phone', a.below && a.fits, JSON.stringify(a));
    await t.ev(() => UI.go('s-map'));
    const b = await fall(t, 0);
    t.ok('without it, only the health the retreat left', !b.restBtn && b.text === `💔 ${b.now} of its ${word(b.now)} you at ❤️ ${b.hp}`, JSON.stringify(b));
    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
