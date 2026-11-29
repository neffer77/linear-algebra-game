/* A review is a short set.
 *
 * After days away the yard's "Review what's due" could take twenty topics
 * and more in one drill, spread so thin that each was met once, if that. It
 * takes the five that have slipped furthest now, and says so when the queue
 * is longer; once they are brought back, the next five are due. These checks
 * drill on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'duefive',
  title: 'A review is a short set · the due drill takes the five most slipped, and says so',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const make = (n) => t.ev((n) => {
      const ks = Object.keys(TOPIC_LABEL).slice(0, n);
      ks.forEach((k, i) => { Game.s.topicStats[k] = { c: 4, w: 1, m: 0.8, seen: 5, last: 0, t: Date.now() - (10 + i * 3) * 864e5 }; });
      UI.go('s-train'); Train.renderPick();
      const due = Mastery.dueList(), want = due.slice().sort((a, b) => Mastery.retention(Game.s.topicStats[a]) - Mastery.retention(Game.s.topicStats[b])).slice(0, 5);
      const b = document.getElementById('trainDue');
      const said = b ? b.innerText.replace(/\s+/g, ' ').trim() : null;
      Train.startPool('due');
      const pool = Train.pool.slice(); Train.quit();
      ks.forEach(k => { delete Game.s.topicStats[k]; });
      return { n: due.length, want, pool, said, fits: !b || b.getBoundingClientRect().right <= innerWidth + 1 };
    }, n);
    let r = await make(12);
    t.ok('twelve due: the drill takes five', r.n === 12 && r.pool.length === 5, JSON.stringify(r));
    t.ok('the five that have slipped furthest', JSON.stringify(r.pool) === JSON.stringify(r.want), JSON.stringify(r));
    t.ok('and the button says so', r.said === "📅 Review what's due 12 topics ready to come back · the 5 most slipped first" && r.fits, r.said);
    r = await make(3);
    t.ok('three due: the drill takes all three, and says nothing of a set', r.n === 3 && r.pool.length === 3 && r.said === "📅 Review what's due 3 topics ready to come back", JSON.stringify(r));
    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
