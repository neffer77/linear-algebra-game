/* The rule of a daily miss.
 *
 * The Daily Skirmish named the topics a run missed and offered a drill. Now
 * the first topic missed keeps its rule under the list, folded, as a fall
 * does. These checks finish runs on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const finish = async (t, missed) => {
  await t.ev(missed => {
    Prefs.d.motion = false;
    Daily.score = 600; Daily.n = Daily.LEN; Daily.missed = missed;
    Daily.finish();
  }, missed);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(300);
  return t.ev(() => {
    const d = document.getElementById('fellRule');
    return d ? { sum: d.querySelector('summary').textContent.trim(), under: !!d.closest('#dMissed'), open: d.open } : null;
  });
};

module.exports = {
  name: 'dailyrule',
  title: 'The rule of a daily miss · the first topic missed keeps its rule under the list',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { Daily.state(); Game.save(); UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.vecAdd);

    const r = await finish(t, ['vecAdd', 'dot']);
    t.ok('a run with misses folds the rule of the first one under the list', r && r.under && !r.open && r.sum === `📜 The rule for ${label}, before you go back in`, JSON.stringify(r));
    const opened = await t.ev(() => {
      const d = document.getElementById('fellRule'); d.querySelector('summary').click();
      const b = d.getBoundingClientRect(), rule = d.querySelector('.cxrule');
      return { open: d.open, rule: rule && rule.textContent.trim().length, fits: b.left >= 0 && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('opened, it shows the rule and fits a phone', opened.open && opened.rule > 10 && opened.fits && opened.wide, JSON.stringify(opened));

    t.eq('a clean run shows no rule', await finish(t, []), null);

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
