/* When the next review comes.
 *
 * With nothing due the training yard's review button was simply gone. Now
 * the yard names the topic that comes back soonest and when, by riddles
 * answered anywhere or by days. These checks run on a 320px phone and check
 * nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'nextdue',
  title: 'When the next review comes · the yard says what comes back soonest',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify({ ts: Game.s.topicStats, q: Game.s.qCount }));
    const pick = () => t.ev(() => {
      UI.go('s-train'); Train.renderPick();
      const el = document.getElementById('trainNextDue'), due = !!document.getElementById('trainDue');
      if (!el) return { text: '', due };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), due, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    let p = await pick();
    t.eq('a new knight is told nothing of a review', p.text, '');
    const ks = await t.ev(() => {
      const ks = Object.keys(TOPIC_LABEL).slice(0, 2), now = Date.now();
      Game.s.qCount = 100;
      // m 0.5: due after 3 + round(0.25*22) = 9 riddles, or 1 + round(0.25*6) = 3 days
      Game.s.topicStats[ks[0]] = { c: 3, w: 0, m: 0.5, seen: 3, last: 98, t: now - 0.5 * 864e5 };
      // m 0.9: due after 3 + round(0.81*22) = 21 riddles
      Game.s.topicStats[ks[1]] = { c: 3, w: 0, m: 0.9, seen: 3, last: 100, t: now };
      return ks.map(k => TOPIC_LABEL[k]);
    });
    p = await pick();
    t.eq('the topic that comes back soonest is named, with its riddles and days', p.text, `📅 Nothing is due yet. ${ks[0]} comes back after 7 more riddles or within 3 days, whichever comes first.`);
    t.ok('there is no review button while nothing is due', !p.due, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { Game.s.qCount = 107; });
    p = await pick();
    t.ok('once those riddles are answered it is due, and the line gives way to the button', p.due && p.text === '', JSON.stringify(p));
    await t.ev(k => { const o = JSON.parse(k); Game.s.topicStats = o.ts; Game.s.qCount = o.q; UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
