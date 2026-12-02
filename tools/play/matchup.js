/* Match up
 *
 * A tenth rule drill: three riddles of three different topics and their three
 * answers, shuffled; tap a riddle, then the answer it gives. These checks open
 * it on a phone from the Training Grounds, read the three and three, pair one
 * and undo it, pair all three the wrong way round and read the reveal with
 * each riddle's own answer and the practice button, then tap Next, match all
 * three and read the tally, and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'matchup',
  title: 'Match up · a tenth rule drill: three riddles, three answers, say which is whose',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['dot', 'det2', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const offered = await t.ev(() => { const b = document.getElementById('trainMatch'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainMatch').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = MatchUp.cur;
      return { k: c && c.k, ks: c && c.xs.map(x => x.k), as: c && c.xs.map(x => x.a), order: c && c.order,
        qs: [...document.querySelectorAll('#matchQs .matchQ')].map(b => b.innerHTML), ans: [...document.querySelectorAll('#matchAs .matchA')].map(b => b.dataset.for),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows three riddles of three topics, one met, and their three answers, on a phone',
      ['dot', 'det2', 'mag'].includes(a.k) && a.ks.includes(a.k) && new Set(a.ks).size === 3 && a.qs.length === 3 && new Set(a.as).size === 3
      && a.ans.join() === a.order.join() && a.wide, JSON.stringify(a));
    const tap = (q, j) => t.ev(([q, j]) => { document.querySelector(`#matchQs .matchQ[data-i="${q}"]`).click(); document.querySelector(`#matchAs .matchA[data-j="${j}"]`).click(); }, [q, j]);
    await tap(0, 1);
    const p = await t.ev(() => ({ to: document.querySelector('#matchQs .matchQ[data-i="0"] .matchTo').textContent, faded: document.querySelector('#matchAs .matchA[data-j="1"]').className.includes('faded') }));
    t.ok('a pair is shown on its riddle', p.to === ' → B' && p.faded, JSON.stringify(p));
    await t.ev(() => document.querySelector('#matchQs .matchQ[data-i="0"]').click());
    const u = await t.ev(() => ({ to: document.querySelector('#matchQs .matchQ[data-i="0"] .matchTo').textContent, pair: MatchUp.cur.pair.join() }));
    t.ok('tapping its riddle again undoes it', u.to === '' && u.pair === ',,', JSON.stringify(u));
    const after = () => t.ev(() => ({ say: (document.getElementById('matchSay') || {}).textContent || '', key: (document.getElementById('matchKey') || {}).innerText || '',
      tally: (document.getElementById('matchTally') || {}).textContent || '', qs: [...document.querySelectorAll('#matchQs .matchQ')].map(b => b.className),
      next: !!document.getElementById('matchNext'), drill: !!document.getElementById('matchDrillIt'),
      nms: MatchUp.cur.xs.map(x => TOPIC_LABEL[x.k]), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    for (const i of [0, 1, 2]) await tap(i, a.order.indexOf((i + 1) % 3));
    await sleep(250);
    const m = await after();
    t.ok('all three wrong is a miss, every riddle marked, with practice offered',
      m.say === "Matched 0 of 3. Each riddle's own answer is below." && m.drill && m.next && m.qs.every(c => c.includes('wrong')), JSON.stringify(m));
    t.ok('the reveal names each topic and its own answer, and it fits', m.nms.every((nm, i) => m.key.includes(`${i + 1} · ${nm}`)) && m.wide, JSON.stringify(m));
    t.eq('the tally counts the miss', m.tally, 'Matched 0 of 1 this sitting');
    await t.ev(() => document.getElementById('matchNext').click());
    await sleep(250);
    const b = await read();
    for (const i of [1, 2, 0]) await tap(i, b.order.indexOf(i));
    await sleep(250);
    const r = await after();
    t.ok('all three matched, with no practice offered',
      r.say === '🔗 All three matched.' && !r.drill && r.qs.every(c => c.includes('right')) && r.tally === 'Matched 1 of 2 this sitting', JSON.stringify(r));
    await t.ev(() => document.getElementById('matchBack').click());
    await sleep(250);
    const home = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', home.panel && home.sitting.includes('Matched 1 of 2'), JSON.stringify(home));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
