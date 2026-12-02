/* Veiled elites.
 *
 * A seventh twist: a veiled elite's riddles say only that they are veiled
 * where a fight names the topic. These checks fight a beaten foe as a veiled
 * elite on a phone and read the heading, then fight it plain and read the
 * topic's name back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t, twist) => t.ev(twist => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = twist; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
  Battle.lesson = null; Battle.rite = null;
  Game.s.hp = Game.s.maxHp = 1000;
  Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
  const h = document.getElementById('qtopic'), r = h.getBoundingClientRect();
  return { elite: Battle.foe.elite || null, head: h.textContent.replace(/\s+/g, ' ').trim(), topic: Battle.cur.topic,
    name: document.getElementById('foeName').textContent, fits: r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, twist);

module.exports = {
  name: 'veiled',
  title: 'Veiled elites · a seventh twist whose riddles keep their topic\'s name to themselves',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Game.s.cleared['0:0'] = true; });
    const v = await fight(t, 'veiled');
    t.ok('the foe comes back veiled, said on its bar', v.elite === 'veiled' && v.name.includes('🌫️ Veiled'), JSON.stringify(v));
    t.ok('its riddle says only that it is veiled, on a phone', v.head.startsWith('🌫️ Veiled: name its rule yourself') && !v.head.toUpperCase().includes(String(v.topic).toUpperCase()) && v.fits && v.wide, JSON.stringify(v));
    await t.ev(() => { if (!Battle.over) Battle.flee(); UI.go('s-map'); });
    await sleep(150);
    const p = await fight(t, null);
    t.ok('a plain foe names the riddle\'s topic again', !p.elite && p.head.toUpperCase().startsWith(String(p.topic).toUpperCase()), JSON.stringify(p));
    await t.ev(() => { if (!Battle.over) Battle.flee(); UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
