/* Drill what slipped.
 *
 * A fall said "Study the Tome" and showed what the fight taught, but the way
 * to practise the topics it knocked down was to find each one in the yard.
 * The fall screen now offers one button that drills exactly those, biggest
 * fall first, and names the topic when there is one. It is offered only when
 * something slipped. These checks fight and fall on a phone. Nothing new is
 * saved.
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
    const b = document.getElementById('drillFell');
    return b ? { text: b.textContent.trim(), fits: b.getBoundingClientRect().right <= innerWidth + 1,
      wide: document.documentElement.scrollWidth <= innerWidth + 1,
      beforeTome: !!(b.nextElementSibling && b.nextElementSibling.id === 'fellWays' && /📖 The Tome/.test(b.nextElementSibling.firstElementChild.textContent)) } : null;
  });
};

module.exports = {
  name: 'drillfell',
  title: 'Drill what slipped · a fall offers a drill of the topics it knocked down',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.dot);

    const one = await fall(t, { dot: { from: 0.6, to: 0.42 }, mag: { from: 0.3, to: 0.5 } });
    t.eq('a fall with one topic down offers to drill it, by name', one && one.text, `🎯 Drill what slipped · ${label}`);
    t.ok('beside the Tome, and it fits a phone', one && one.beforeTome && one.fits && one.wide, JSON.stringify(one));

    await t.ev(() => document.getElementById('drillFell').click());
    await sleep(200);
    const yard = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, pool: Train.pool.join(), key: Train.cur && Train.cur.key, mode: Train.mode }));
    t.ok('tapping it drills that topic and no other in the yard', yard.screen === 's-train' && yard.pool === 'dot' && yard.key === 'dot' && yard.mode === 'fell', JSON.stringify(yard));

    const two = await fall(t, { dot: { from: 0.6, to: 0.5 }, vecAdd: { from: 0.7, to: 0.3 } });
    t.eq('two topics down are counted', two && two.text, '🎯 Drill what slipped · 2 topics');
    await t.ev(() => document.getElementById('drillFell').click());
    await sleep(200);
    t.eq('and drilled together, the biggest fall first', await t.ev(() => Train.pool.join()), 'vecAdd,dot');

    const none = await fall(t, { dot: { from: 0.4, to: 0.6 } });
    t.eq('a fall where nothing slipped offers no drill', none, null);

    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
