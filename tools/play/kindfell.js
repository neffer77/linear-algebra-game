/* The wrong kind, after a fall.
 *
 * A fall whose misses picked the wrong kind of answer offers the drill that
 * sorts kinds, counting only this fight's slips. These checks fall twice on a
 * phone, once with two kind slips and once with none, and follow the button
 * to the drill. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t) => {
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('drillKind'), b = e && e.getBoundingClientRect();
    return { text: e ? e.textContent.trim() : null, fits: !e || b.right <= innerWidth + 1,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'kindfell',
  title: 'The wrong kind, after a fall · a fall with kind slips offers the drill that sorts kinds',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => {
      for (const k of ['dot', 'vecAdd', 'matMul', 'cross']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Prefs.d.motion = false; Prefs.d.lessons = false;
      KindUp.slips = 5;   // slips from before the fight are not this fight's
      Battle.begin(0, 0);
      KindUp.note('12', '⟨1, 2⟩'); KindUp.note('⟨3, 4⟩', '7');
      Battle.lose();
    });
    const one = await fall(t);
    t.ok('the fall offers the kind drill, counting this fight\'s two', one.text === '🧩 Sort what kind of answer · the wrong kind twice in this fight', JSON.stringify(one));
    t.ok('and fits a phone', one.fits && one.wide, JSON.stringify(one));
    await t.ev(() => document.getElementById('drillKind').click());
    await sleep(300);
    const at = await t.screen();
    t.ok('the button opens the kind drill', at === 's-train' && await t.ev(() => !!document.getElementById('kindDrill')), at);

    await t.ev(() => { KindUp.close(); Battle.begin(0, 0); Battle.lose(); });
    const two = await fall(t);
    t.ok('a fall with no kind slip offers none', two.text === null, JSON.stringify(two));

    await t.ev(() => { Game.s.hp = Game.s.maxHp; KindUp.slips = 0; UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
