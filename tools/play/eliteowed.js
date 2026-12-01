/* The elite owed.
 *
 * Felled by an elite, the fall card offers it again, twist and all, beside
 * the plain retry. These checks fall to a swift elite on a phone, read the
 * button and press it, then fall to the same foe plain and see none. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t) => {
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('eliteAgain'), b = e && e.getBoundingClientRect();
    return { text: e ? e.textContent.trim() : null, fits: !e || b.right <= innerWidth + 1,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1, retry: !!document.getElementById('tryAgain') };
  });
};

module.exports = {
  name: 'eliteowed',
  title: 'The elite owed · felled by an elite, the fall card offers it again, twist and all',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const nm = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:1'] = 'B';
      Elite.force = 'swift'; Battle.begin(0, 1);
      const nm = Battle.foe.elite === 'swift' ? Battle.foe.nm : null;
      Battle.lose();
      return nm;
    });
    t.ok('the fight is a swift elite', !!nm, String(nm));
    const one = await fall(t);
    t.ok('the fall card offers it again', one.text === `⭐ Face the swift ${nm} again · its full reward and a sure chest` && one.retry, JSON.stringify(one));
    t.ok('and fits a phone', one.fits && one.wide, JSON.stringify(one));

    await t.ev(() => document.getElementById('eliteAgain').click());
    await sleep(300);
    t.ok('the button brings it back swift', await t.ev(() => Battle.foe.elite === 'swift' && Battle.ri === 0 && Battle.fi === 1 && Elite.force === null),
      await t.ev(() => JSON.stringify({ e: Battle.foe.elite, ri: Battle.ri, fi: Battle.fi })));

    // the same foe fought plain: its fall offers no elite
    const plain = await t.ev(() => {
      Battle.flee(); const was = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 1); const e = Battle.foe.elite || null; Elite.CHANCE = was;
      Battle.lose(); return e;
    });
    t.eq('a plain rematch is plain', plain, null);
    const two = await fall(t);
    t.ok('and its fall offers no elite', two.text === null && two.retry, JSON.stringify(two));

    await t.ev(() => { delete Game.s.cleared['0:1']; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
