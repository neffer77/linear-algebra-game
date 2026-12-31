/* Sure and right, in a row.
 *
 * Five sure calls right in a row in a sitting pay 🪙 5 more, and once a
 * knight has made ten sure calls the map's way in says how often they have
 * been right. These checks make five sure calls right on a phone, read the
 * line on the fifth, and read the map's way in.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'surerun',
  title: 'Sure and right, in a row · five pay more, and the map says how often sure is right',
  viewport: { width: 360, height: 780 },
  sure: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      Sure.tally = null; Game.s.sureN = 15; Game.s.sureRight = 12;
      const set = () => { const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; };
      set(); UI.go('s-train'); Train.startPool('dot'); await wait(100);
      const out = { says: [] };
      for (let i = 0; i < 5; i++) {
        Train.lesson = null; Train.showGuess();
        const b = document.getElementById('tSure'); if (b && !b.hidden) b.click(); await wait(20);
        set(); const st = Train.step(); Train.answer(null, st.a); await wait(30);
        const say = document.getElementById('tSureSay'); out.says.push(say ? say.textContent : '');
        Train.next(); await wait(30);
      }
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      out.n = Game.s.sureN; out.right = Game.s.sureRight;
      out.node = typeof Sure !== 'undefined' ? Sure.nodeLine() : '';
      return out;
    });
    t.ok('the fifth sure call right in a row pays more and says so', /5 sure and right in a row · 🪙 \+5/.test(r.says[4] || ''), JSON.stringify(r));
    t.ok('every sure call is counted all told', r.n === 20 && r.right === 17, JSON.stringify(r));
    t.ok('the sitting line says how often sure has been right all told', /all told, right 85% of 20/.test(r.says[4] || ''), r.says[4]);
    t.ok('the map\'s way in says it too', /sure and right 85%/.test(r.node), r.node);
    t.ok('it fits a phone', r.wide);
  },
};
