/* How close it was.
 *
 * A fall said the foe stood over your shield and nothing of how near it had
 * come to falling first. It now says what the foe had left, with its bar, and
 * a quarter or less is said as a near thing, in gold ("So close: Meadow Slime
 * had only ❤️ 12 of 52 left."). These checks fall on a phone. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t, ehp) => {
  await t.ev(ehp => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Battle.ehp = ehp;
    Battle.lose();
  }, ehp);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('fellClose');
    if (!e) return null;
    const words = e.firstElementChild, fill = e.querySelector('.fill.foe');
    return { text: words.textContent.trim(), gold: getComputedStyle(words).color, fill: fill ? fill.style.width : null,
      fits: e.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'closecall',
  title: 'How close it was · a fall says what the foe had left',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const foe = await t.ev(() => ({ nm: REALMS[0].foes[0].nm, hp: REALMS[0].foes[0].hp }));
    const gold = await t.ev(() => { const d = document.createElement('div'); d.style.color = 'var(--gold)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; });

    const near = await fall(t, 12);
    t.eq('a fall with the foe nearly down says so', near && near.text, `So close: ${foe.nm} had only ❤️ 12 of ${foe.hp} left.`);
    t.ok('in gold, with the bar it left, on a phone', near && near.gold === gold && near.fill === Math.round(12 / foe.hp * 100) + '%' && near.fits && near.wide, JSON.stringify(near));

    const far = await fall(t, foe.hp - 4);
    t.eq('a fall far from it says what the foe still had', far && far.text, `${foe.nm} still had ❤️ ${foe.hp - 4} of ${foe.hp}.`);
    t.ok('and is not called close', far && far.gold !== gold && !/So close/.test(far.text), JSON.stringify(far));

    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
