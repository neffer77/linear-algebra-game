/* Find the question.
 *
 * A drill in the Training Grounds that shows a rule and asks which of four
 * questions it solves. These checks open it on a phone for a knight who has
 * met a few topics, miss one for real and get one right for real, and watch
 * the tally, the topic named and the next rule. No topic's record moves, and
 * nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const r = document.getElementById('findRule'), opts = [...document.querySelectorAll('#findOpts .findOpt')];
  const out = document.getElementById('findOut'), tally = document.getElementById('findTally'), mix = document.getElementById('findMix');
  return { rule: r ? r.textContent.trim() : null, n: opts.length, right: opts.findIndex(b => b.dataset.correct === '1'),
    marked: opts.map(b => b.classList.contains('right') ? 'R' : b.classList.contains('wrong') ? 'W' : b.classList.contains('faded') ? 'f' : '-').join(''),
    out: out ? out.textContent.trim() : '', mix: mix ? mix.textContent.trim() : null, drill: !!document.getElementById('findDrillIt'),
    tally: tally ? tally.textContent.trim() : null, key: FindQ.cur && FindQ.cur.k, label: FindQ.cur && TOPIC_LABEL[FindQ.cur.k],
    picked: FindQ.cur && FindQ.cur.qs.map(o => TOPIC_LABEL[o.k]),
    fits: opts.every(b => b.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'findq',
  title: 'Find the question · a drill that shows a rule and asks which question it solves',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const none = await t.ev(() => { UI.go('s-train'); return !!document.getElementById('trainFind'); });
    t.ok('a knight who has met nothing is not offered it', !none);
    const stats = await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
      return JSON.stringify(Game.s.topicStats);
    });
    t.ok('a knight who has met topics is offered it', await t.ev(() => !!document.getElementById('trainFind')));
    await t.ev(() => document.getElementById('trainFind').click());
    await sleep(300);
    const a = await look(t);
    t.ok('it shows a met topic\'s rule beside four questions, one the right one',
      a.rule && a.n === 4 && a.right >= 0 && ['vecAdd', 'dot', 'mag', 'det2', 'matVec'].includes(a.key), JSON.stringify(a));
    t.ok('it fits a 360px phone', a.fits && a.wide, JSON.stringify(a));
    const w = (a.right + 1) % 4;
    await t.ev(i => document.querySelectorAll('#findOpts .findOpt')[i].click(), w);
    await sleep(300);
    const b = await look(t);
    t.ok('a real miss marks the right question, names both topics and offers the drill',
      b.marked[a.right] === 'R' && b.marked[w] === 'W' && b.out.includes(`Not that one. The rule is for ${a.label}`)
      && b.mix === `The question you picked is ${a.picked[w]}.` && b.drill && b.tally === 'Found 0 of 1 this sitting', JSON.stringify(b));
    await t.ev(() => document.getElementById('findNext').click());
    await sleep(300);
    const c = await look(t);
    t.ok('the next rule comes', c.rule && c.n === 4 && c.out === '' && c.tally === 'Found 0 of 1 this sitting', JSON.stringify(c));
    await t.ev(i => document.querySelectorAll('#findOpts .findOpt')[i].click(), c.right);
    await sleep(300);
    const d = await look(t);
    t.ok('a real right answer names it and counts', d.marked[c.right] === 'R' && !d.marked.includes('W') && d.out.startsWith(`🔎 Found: the rule for ${c.label}.`) && !d.drill && !d.mix && d.tally === 'Found 1 of 2 this sitting', JSON.stringify(d));
    t.eq('no topic\'s record moves', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => document.getElementById('findBack').click());
    await sleep(200);
    t.ok('the way back shows the other drills', await t.ev(() => !!document.getElementById('trainFind') && !document.getElementById('findRule')));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
