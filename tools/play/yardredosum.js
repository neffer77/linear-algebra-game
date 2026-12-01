/* The second goes, counted.
 *
 * A miss in a drill brings one like it; leaving the drill said nothing of how
 * those second goes went. These checks drill on a phone, land one second go
 * and miss another, and read the drill's summary as it is left. Nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'yardredosum',
  title: 'The second goes, counted · leaving a drill says how many second goes landed',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const drill = marks => t.ev(async marks => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount;
      UI.go('s-train'); Train.startPool('dot'); await wait(100);
      const asked = [];
      for (const ok of marks) {
        Train.lesson = null; asked.push(!!Train.cur.redo);
        const st = Train.step(); Train.answer(null, ok ? st.a : '__wrong__');
        await wait(30); Train.next();
      }
      Train.quit(); await wait(100);
      const s = document.getElementById('trainRedos'), l = document.getElementById('trainLast');
      return { asked, said: s ? s.textContent : null, last: l ? l.textContent.replace(/\s+/g, ' ').trim() : '',
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, marks);

    const a = await drill([false, true, false, false, true]);
    t.ok('the second goes were the ones after each miss', a.asked.join() === 'false,true,false,true,false', JSON.stringify(a));
    t.ok('leaving says how many of them landed', a.said === '↺ 1 of 2 second goes landed' && a.last.includes('· ↺ 1 of 2 second goes landed') && a.wide, JSON.stringify(a));
    const b = await drill([false, true, true]);
    t.ok('a single second go is said plainly', b.said === '↺ the second go landed', JSON.stringify(b));
    const c = await drill([true, true, true]);
    t.ok('a drill without a miss says nothing of second goes', c.said === null, JSON.stringify(c));

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
