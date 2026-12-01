/* What a drill did.
 *
 * Leaving the yard went straight back to its list, so a drill ended with no
 * word of what it had done. Leaving now says how many were right and the
 * topic that moved most, as the fight's card counts a move ("🎯 That drill:
 * 6 of 8 right · Dot Product 41% → 58%"). It is said once, and not at all
 * when nothing was answered. These checks drill on a phone. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'drillsum',
  title: 'What a drill did · leaving the yard says how it went',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const label = await t.ev(() => TOPIC_LABEL.dot);
    const last = () => t.ev(() => {
      const e = document.getElementById('trainLast');
      return e ? { text: e.textContent.trim(), first: e === document.getElementById('trainPick').firstElementChild,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 } : null;
    });
    // answer n questions of a drill, right or wrong as asked
    const drill = (marks) => t.ev(async (marks) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false;
      Game.s.topicStats.dot = { c: 2, w: 2, m: 0.41, seen: 4, last: 0, t: Date.now() };
      UI.go('s-train'); Train.startPool('dot');
      for (const ok of marks) {
        const st = Train.step();
        Train.answer(null, ok ? st.a : '__wrong__');
        await wait(30);
        Train.next();
      }
    }, marks);

    await drill([true, true, true, false, true]);
    await t.ev(() => Train.quit());
    const said = await last();
    t.ok('leaving a drill says how many were right and where the topic went', said && new RegExp(`^🎯 That drill: 4 of 5 right · ${label} 41% → \\d+% · 🔥 best run 3(?!\\d)`).test(said.text), said && said.text);
    t.ok('at the top of the yard, on a phone', said && said.first && said.wide, JSON.stringify(said));

    await t.ev(() => { UI.go('s-map'); UI.go('s-train'); });
    t.eq('it is said once', await last(), null);

    await drill([]);
    await t.ev(() => Train.quit());
    t.eq('a drill with nothing answered says nothing', await last(), null);

    await t.ev(() => { delete Game.s.topicStats.dot; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
