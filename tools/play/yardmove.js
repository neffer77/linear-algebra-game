/* Each yard answer says what it did.
 *
 * The yard said whether an answer was right and why, and nothing of what it
 * had done to the topic, so a drill felt like the same question asked again.
 * Now each answer says the topic's mastery before and after, under the
 * verdict ("📈 Dot Product 41% → 47%"), in green when it rose and red when it
 * fell, and "holds at" when the move is too small to show. A topic brought
 * back from fading already says where it stands, so it is not said twice.
 * These checks answer on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'yardmove',
  title: 'Each yard answer says what it did · the topic before and after, under the verdict',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.dot);
    const answer = (ok) => t.ev((ok) => {
      Prefs.d.lessons = false;
      Game.s.topicStats.dot = { c: 2, w: 2, m: 0.41, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-train'); Train.startPool('dot');
      const was = Math.round(Mastery.eff('dot') * 100);
      const st = Train.step();
      Train.answer(null, ok ? st.a : '__wrong__');
      const now = Math.round(Mastery.eff('dot') * 100);
      const m = document.getElementById('tMove'), e = document.getElementById('tExplain');
      return { was, now, text: m ? m.innerText.trim() : null, n: e.querySelectorAll('#tMove').length,
        color: m ? m.getAttribute('style') : '', first: e.innerText.trim().split('\n')[0], afterVerdict: m ? m.previousElementSibling === e.firstElementChild : false,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, ok);
    let r = await answer(true);
    t.ok('a right answer says the topic before and after, in green', r.now > r.was && r.text === `📈 ${label} ${r.was}% → ${r.now}%` && /--green/.test(r.color) && r.n === 1, JSON.stringify(r));
    t.ok('under the verdict, on a phone', r.afterVerdict && /^Correct/.test(r.first) && r.wide, JSON.stringify(r));
    r = await answer(false);
    t.ok('a wrong one says where it fell, in red', r.now < r.was && r.text === `📉 ${label} ${r.was}% → ${r.now}%` && /--red/.test(r.color), JSON.stringify(r));
    await t.ev(() => { delete Game.s.topicStats.dot; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
