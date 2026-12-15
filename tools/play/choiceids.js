/* Answers found by place.
 *
 * A play test found that the answer area is drawn again as a turn moves on,
 * so a button found a moment before is a different element after. Each answer
 * in a fight now carries its place as its id, choice1 to choice4, in the
 * order shown, and the same id holds the same answer however often the box is
 * drawn within the turn. These checks fight on a phone. Nothing is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'choiceids',
  title: 'Answers found by place · every answer in a fight is choice1 to choice4, kept as the box is drawn again',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.motion = false; Prefs.d.lessons = false; Elite.force = null; Battle.begin(0, 0); });
    await sleep(500);
    const read = () => t.ev(() => {
      if (Battle.rite) { Battle.rite = null; Battle.renderStep(); }
      const bs = [...document.querySelectorAll('#choices .choice')];
      return { n: bs.length, ids: bs.map(b => b.id), text: bs.map(b => b.innerHTML),
        found: bs.every((b, i) => document.getElementById('choice' + (i + 1)) === b), unique: [...document.querySelectorAll('[id^="choice"]')].filter(e => /^choice\d+$/.test(e.id)).length === bs.length };
    });
    for (let q = 0; q < 6; q++) {
      await t.ev(() => { Battle.over = null; Battle.nextQuestion(); });
      const a = await read();
      t.ok(`question ${q + 1}: each answer is choice1 to choice${a.n}, in the order shown`, a.n >= 2 && a.ids.join() === a.ids.map((_, i) => 'choice' + (i + 1)).join() && a.found && a.unique, JSON.stringify(a));
      await t.ev(() => Battle.renderStep());
      const b = await read();
      t.ok(`and drawn again, the same id holds the same answer`, b.ids.join() === a.ids.join() && b.text.join('|') === a.text.join('|') && b.found, JSON.stringify([a, b]));
    }
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
  }
};
