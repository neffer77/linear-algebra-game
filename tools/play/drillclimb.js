/* What climbed a band.
 *
 * Leaving a drill said how many were right and the one topic that moved most.
 * These checks drill on a phone: right answers that lift a shaky topic past
 * the line are named with the band they reach; misses, or a topic already
 * solid, say nothing of it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'drillclimb',
  title: 'What climbed a band · leaving a drill names each topic that climbed',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const drill = (key, m, right) => t.ev(async ([key, m, right]) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const r = Mastery.rec(key); r.seen = 6; r.c = 3; r.w = 3; r.m = m; r.last = Game.s.qCount; r.t = Date.now();
      const was = Mastery.label(Mastery.eff(key));
      UI.go('s-train'); Train.startPool(key); await wait(100);
      for (let i = 0; i < 12; i++) {
        Train.lesson = null;
        const st = Train.step();
        Train.answer(null, right ? st.a : '__wrong__');
        await wait(30);
        Train.next();
      }
      const now = Mastery.label(Mastery.eff(key));
      Train.quit(); await wait(100);
      const b = document.getElementById('trainClimb');
      return { was, now, label: TOPIC_LABEL[key], said: b ? b.textContent.replace(/\s+/g, ' ').trim() : null,
        fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, [key, m, right]);

    const a = await drill('dot', 0.5, true);
    t.ok('twelve right answers lift a shaky topic past the line', a.was === 'shaky' && a.now !== 'shaky' && a.now !== 'weak', JSON.stringify(a));
    t.eq('and leaving names it and its new band', a.said, `⬆️ Climbed a band: ${a.label} now ${a.now}${a.now === 'solid' ? ' ⭐' : ''}`);
    t.ok('the line fits a phone', a.fits && a.wide, JSON.stringify(a));

    const b = await drill('mag', 0.5, false);
    t.ok('a drill of misses says nothing of a climb', b.said === null, JSON.stringify(b));
    const c = await drill('vecAdd', 0.97, true);
    t.ok('a topic already solid has no band to climb', c.was === 'solid' && c.said === null, JSON.stringify(c));

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
