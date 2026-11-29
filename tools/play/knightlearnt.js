/* The knight card counts what is being learnt.
 *
 * The title's knight card said "0 topics solid" to a knight with twenty
 * topics under way, which read as nothing done. Now, until a topic is solid,
 * it counts the topics being learnt ("25 topics learning"), a knight who has
 * met none says so, and once one is solid it counts those. These checks run
 * on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'knightlearnt',
  title: 'The knight card counts what is being learnt · not "0 topics solid"',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const card = (arg) => t.ev(([n, m]) => {
      Game.s.topicStats = {};
      Object.keys(TOPIC_LABEL).slice(0, n).forEach(k => { Game.s.topicStats[k] = { c: 9, w: 0, m, seen: 9, last: 0, t: Date.now() }; });
      UI.go('s-title'); UI.refreshTitle();
      const c = document.getElementById('knightCard'), line = c && c.querySelector('.small');
      return { text: line ? line.innerText.trim() : '', fits: c ? c.getBoundingClientRect().right <= innerWidth : false };
    }, arg);
    let c = await card([0, 0]);
    t.ok('a knight who has met nothing says so', /champions · no topics met yet$/.test(c.text) && c.fits, JSON.stringify(c));
    c = await card([6, 0.5]);
    t.ok('topics under way are counted as learning, not as none solid', /champions · 6 topics learning$/.test(c.text), JSON.stringify(c));
    c = await card([1, 0.5]);
    t.ok('one is one topic', /champions · 1 topic learning$/.test(c.text), JSON.stringify(c));
    c = await card([4, 0.95]);
    t.ok('once a topic is solid, the solid are counted', /champions · 4 topics solid$/.test(c.text) && c.fits, JSON.stringify(c));
    await t.ev(() => { Game.s.topicStats = {}; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
