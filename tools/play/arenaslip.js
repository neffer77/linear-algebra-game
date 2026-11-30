/* What ended the run.
 *
 * A fall in a fight keeps the rule for the topic that slipped furthest and
 * offers a drill of what slipped. An Arena run ends the same way, on a wave
 * lost to questions, and now its end card does both too. These checks end
 * runs on a phone and tap the drill. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const end = async (t, learned) => {
  await t.ev(learned => {
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Arena.start(); Arena.wave = 3;
    Battle.learned = learned;
    Battle.lose();
  }, learned);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const b = document.getElementById('arenaDrill'), r = document.getElementById('fellRule');
    return { claims: /The Arena claims you/.test(document.getElementById('resultBody').innerText),
      drill: b ? b.textContent.trim() : null, rule: r ? r.querySelector('summary').textContent.trim() : null,
      fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'arenaslip',
  title: 'What ended the run · an Arena run keeps the rule for what slipped and a drill of it',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => ({ dot: TOPIC_LABEL.dot, vecAdd: TOPIC_LABEL.vecAdd }));

    const one = await end(t, { dot: { from: 0.6, to: 0.42 }, mag: { from: 0.3, to: 0.5 } });
    t.ok('a run that ends with a topic down keeps its rule', one.claims && one.rule === `📜 The rule for ${label.dot}, before you go back in`, JSON.stringify(one));
    t.eq('and offers to drill it, by name', one.drill, `🎯 Drill what slipped · ${label.dot}`);
    t.ok('it fits a phone', one.fits && one.wide, JSON.stringify(one));
    await t.ev(() => document.getElementById('arenaDrill').click());
    await sleep(200);
    const yard = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, pool: Train.pool.join(), mode: Train.mode }));
    t.ok('tapping it drills that topic in the yard', yard.screen === 's-train' && yard.pool === 'dot' && yard.mode === 'fell', JSON.stringify(yard));

    const two = await end(t, { dot: { from: 0.6, to: 0.5 }, vecAdd: { from: 0.7, to: 0.3 } });
    t.ok('two topics down: the rule is the furthest fall\'s, and both are counted', two.rule === `📜 The rule for ${label.vecAdd}, before you go back in` && two.drill === '🎯 Drill what slipped · 2 topics', JSON.stringify(two));
    await t.ev(() => document.getElementById('arenaDrill').click());
    await sleep(200);
    t.eq('and drilled together, the biggest fall first', await t.ev(() => Train.pool.join()), 'vecAdd,dot');

    const none = await end(t, { dot: { from: 0.4, to: 0.6 } });
    t.ok('a run where nothing slipped offers neither', none.claims && none.drill === null && none.rule === null, JSON.stringify(none));

    await t.ev(() => { Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
