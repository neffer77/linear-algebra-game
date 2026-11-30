/* The rule you picked.
 *
 * A miss in Name the rule also says which topic the rule picked by mistake is
 * for. These checks open the drill on a phone, miss for real and read the
 * line against the picked rule's topic, then get one right and see no line.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const opts = [...document.querySelectorAll('#ruleOpts .ruleOpt')], mix = document.getElementById('nameMix');
  return { n: opts.length, right: opts.findIndex(b => b.dataset.correct === '1'), mix: mix ? mix.textContent.trim() : null,
    opts: NameRule.cur ? NameRule.cur.opts.map(o => TOPIC_LABEL[o.k]) : [], wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'namemix',
  title: 'The rule you picked · a miss in Name the rule says which topic that rule is for',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
      document.getElementById('trainRule').click();
    });
    await sleep(300);
    const a = await look(t);
    t.ok('the drill shows four rules, one the right one', a.n === 4 && a.right >= 0, JSON.stringify(a));
    const wrong = (a.right + 1) % 4;
    await t.ev(i => document.querySelectorAll('#ruleOpts .ruleOpt')[i].click(), wrong);
    await sleep(300);
    const b = await look(t);
    t.eq('a real miss says which topic the picked rule is for', b.mix, `The rule you picked is for ${a.opts[wrong]}.`);
    t.ok('it fits a 360px phone', b.wide, JSON.stringify(b));
    await t.ev(() => document.getElementById('ruleNext').click());
    await sleep(300);
    const c = await look(t);
    t.ok('the next question has no line yet', c.n === 4 && c.mix === null, JSON.stringify(c));
    await t.ev(i => document.querySelectorAll('#ruleOpts .ruleOpt')[i].click(), c.right);
    await sleep(300);
    t.eq('a real right pick says nothing more', (await look(t)).mix, null);
    await t.ev(() => { document.getElementById('ruleBack').click(); UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
