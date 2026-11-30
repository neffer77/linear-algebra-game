/* Name the rule.
 *
 * A drill in the Training Grounds that asks only which rule solves a
 * question. These checks open it on a phone for a knight who has met a few
 * topics, miss one for real and get one right for real, and watch the tally,
 * the worked example and the next question. No topic's record moves, and
 * nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const q = document.getElementById('ruleQ'), opts = [...document.querySelectorAll('#ruleOpts .ruleOpt')];
  const out = document.getElementById('ruleOut'), tally = document.getElementById('ruleTally');
  return { q: q ? q.textContent.trim() : null, n: opts.length, right: opts.findIndex(b => b.dataset.correct === '1'),
    marked: opts.map(b => b.classList.contains('right') ? 'R' : b.classList.contains('wrong') ? 'W' : b.classList.contains('faded') ? 'f' : '-').join(''),
    out: out ? out.textContent.trim() : '', eg: !!document.getElementById('nameEg'), drill: !!document.getElementById('ruleDrillIt'),
    tally: tally ? tally.textContent.trim() : null, key: NameRule.cur && NameRule.cur.k, label: NameRule.cur && TOPIC_LABEL[NameRule.cur.k],
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'namerule',
  title: 'Name the rule · a drill that asks only which rule solves a question',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const none = await t.ev(() => { UI.go('s-train'); return !!document.getElementById('trainRule'); });
    t.ok('a knight who has met nothing is not offered it', !none);
    const stats = await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
      return JSON.stringify(Game.s.topicStats);
    });
    const offered = await t.ev(() => !!document.getElementById('trainRule'));
    t.ok('a knight who has met topics is offered it', offered);
    await t.ev(() => document.getElementById('trainRule').click());
    await sleep(300);
    const a = await look(t);
    t.ok('it shows a question from a met topic beside four rules, one the right one',
      a.q && a.n === 4 && a.right >= 0 && ['vecAdd', 'dot', 'mag', 'det2', 'matVec'].includes(a.key), JSON.stringify(a));
    t.ok('it fits a 360px phone', a.wide, JSON.stringify(a));
    await t.ev(i => document.querySelectorAll('#ruleOpts .ruleOpt')[i].click(), (a.right + 1) % 4);
    await sleep(300);
    const b = await look(t);
    t.ok('a real miss marks the right rule, names the topic and offers its drill',
      b.marked[a.right] === 'R' && b.marked[(a.right + 1) % 4] === 'W' && b.out.includes(`Not that one. This is ${a.label}`) && b.drill && b.eg && b.tally === 'Named 0 of 1 this sitting', JSON.stringify(b));
    await t.ev(() => document.getElementById('ruleNext').click());
    await sleep(300);
    const c = await look(t);
    t.ok('the next question comes', c.q && c.n === 4 && c.out === '' && c.tally === 'Named 0 of 1 this sitting', JSON.stringify(c));
    await t.ev(i => document.querySelectorAll('#ruleOpts .ruleOpt')[i].click(), c.right);
    await sleep(300);
    const d = await look(t);
    t.ok('a real right answer names it and counts', d.marked[c.right] === 'R' && !d.marked.includes('W') && d.out.startsWith(`📜 Named: this is ${c.label}.`) && !d.drill && d.tally === 'Named 1 of 2 this sitting', JSON.stringify(d));
    t.eq('no topic\'s record moves', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => document.getElementById('ruleBack').click());
    await sleep(200);
    t.ok('the way back shows the other drills', await t.ev(() => !!document.getElementById('trainRule') && !document.getElementById('ruleQ')));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
