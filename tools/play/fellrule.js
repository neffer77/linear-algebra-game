/* The rule, after a fall.
 *
 * A fall offered a drill of what slipped and the Tome, and the rule itself
 * waited a workshop away. The topic that fell furthest now keeps its rule and
 * one worked instance on the fall screen, folded under one line that names
 * it. These checks fight and fall on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t, learned) => {
  await t.ev(learned => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Battle.learned = learned;
    Battle.lose();
  }, learned);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const d = document.getElementById('fellRule');
    return d ? { sum: d.querySelector('summary').textContent.trim(), open: d.open } : null;
  });
};

module.exports = {
  name: 'fellrule',
  title: 'The rule, after a fall · the topic that fell furthest keeps its rule on the fall screen',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.dot);

    const one = await fall(t, { dot: { from: 0.6, to: 0.3 }, vecAdd: { from: 0.7, to: 0.6 } });
    t.ok('a fall folds the rule of what fell furthest under one line naming it', one && !one.open && one.sum === `📜 The rule for ${label}, before you go back in`, JSON.stringify(one));

    const opened = await t.ev(() => {
      const d = document.getElementById('fellRule'); d.querySelector('summary').click();
      const r = d.getBoundingClientRect(), rule = d.querySelector('.cxrule'), eg = d.querySelector('.cxeg');
      return { open: d.open, rule: rule && rule.textContent.trim().length, eg: !!eg,
        fits: r.left >= 0 && r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('opened, it shows the rule and a worked instance, and fits a phone', opened.open && opened.rule > 10 && opened.eg && opened.fits && opened.wide, JSON.stringify(opened));

    const none = await fall(t, { dot: { from: 0.4, to: 0.6 } });
    t.eq('a fall where nothing slipped shows no rule', none, null);

    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
