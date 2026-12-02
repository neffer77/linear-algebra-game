/* The grade, as it stands.
 *
 * In a campaign fight the tag row says the grade the fight would get if the
 * foe fell now, and each of its three marks. These checks start a fight on a
 * phone, read it with no streak, with a streak of five, after a miss and with
 * health under half, and read that a fight that is over says nothing.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const e = document.getElementById('gradeNow'), r = e.getBoundingClientRect();
  return { text: e.textContent.replace(/\s+/g, ' ').trim(), shown: getComputedStyle(e).display !== 'none' && r.height > 0,
    marks: [...e.querySelectorAll('[data-mark]')].map(x => x.dataset.mark + ':' + x.dataset.ok).join(),
    fits: r.right <= innerWidth + 1, oneLine: r.height <= (parseFloat(getComputedStyle(e).lineHeight) || 16) * 1.5, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'gradenow',
  title: 'The grade, as it stands · a campaign fight\'s tag row says its grade so far and each mark',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds;
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Game.s.hp = Game.s.maxHp = 1000; Battle.combo = 3; Battle.runBest = 3; Battle.missed = 0;
      Battle.updateBars();
    });
    const a = await read(t);
    t.ok('a clean fight short of a streak reads A, with the streak counted', a.shown && a.text === 'Grade A so far 🎯✓ 🔥3/5 ❤️✓' && a.marks === 'clean:1,streak:0,hale:1', JSON.stringify(a));
    t.ok('on one line, on a phone', a.fits && a.oneLine && a.wide, JSON.stringify(a));
    await t.ev(() => { Battle.combo = 5; Battle.updateBars(); });
    t.eq('a streak of five makes it S', (await read(t)).text, 'Grade S so far 🎯✓ 🔥✓ ❤️✓');
    await t.ev(() => { Battle.runBest = 5; Battle.combo = 0; Battle.missed = 1; Game.s.hp = 400; Battle.updateBars(); });
    t.eq('a miss and health under half bring it to B, the streak held', (await read(t)).text, 'Grade B so far 🎯○ 🔥✓ ❤️○');
    await t.ev(() => { Battle.over = 'won'; Battle.updateBars(); });
    t.ok('a fight that is over says nothing of a grade', !(await read(t)).shown, 'still shown');
    await t.ev(() => { Battle.over = false; });
    await t.ev(() => { if (!Battle.over) Battle.flee(); UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
