/* Drill it again.
 *
 * Leaving a drill said how it went, but going again meant opening its strand
 * and finding the topic. Now a button under the drill's summary starts the
 * same drill again in one tap. These checks run on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'yardagain',
  title: 'Drill it again · the same drill, one tap from its summary',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.dot);
    const drill = (what, marks) => t.ev(async ([what, marks]) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false;
      Game.s.topicStats.dot = { c: 2, w: 2, m: 0.41, seen: 4, last: 0, t: Date.now() };
      UI.go('s-train'); Train.startPool(what);
      for (const ok of marks) { const st = Train.step(); Train.answer(null, ok ? st.a : '__wrong__'); await wait(30); Train.next(); }
      Train.quit();
      const b = document.getElementById('trainAgain'), l = document.getElementById('trainLast');
      return b ? { text: b.innerText.trim(), after: l && l.nextElementSibling === b, right: b.getBoundingClientRect().right,
                   vw: innerWidth, w: document.documentElement.scrollWidth } : null;
    }, [what, marks]);
    let b = await drill('dot', [true, false, true]);
    t.ok('leaving a drill offers it again by name, under its summary', b && b.text === `⟳ Drill again: ${label}` && b.after, JSON.stringify(b));
    t.ok('it fits a phone', b && b.right <= b.vw && b.w <= b.vw, JSON.stringify(b));
    await t.tap('trainAgain');
    const run = await t.ev(() => ({ shown: document.getElementById('trainRun').style.display !== 'none', pool: Train.pool.join(), c: Train.c, w: Train.w,
                                    score: document.getElementById('tScore').textContent }));
    t.ok('one tap starts the same drill afresh', run.shown && run.pool === 'dot' && run.c === 0 && run.w === 0, JSON.stringify(run));
    await t.ev(() => Train.quit());
    t.ok('a drill left with nothing answered offers nothing', await t.ev(() => !document.getElementById('trainAgain')));
    b = await drill('weak', [true, true]);
    t.ok('a drill of the weakest offers that again', b && b.text === '⟳ Drill again: Weakest topics', JSON.stringify(b));
    await t.ev(() => { delete Game.s.topicStats.dot; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
