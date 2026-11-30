/* The one that slipped most.
 *
 * Leaving a drill said how many were right and which topic moved most, so a
 * drill of several topics left you to work out which one to go back to. These
 * checks drill on a phone, missing one topic every time it comes up, and read
 * what leaving offers. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'drillslip',
  title: 'The one that slipped most · leaving a mixed drill offers the topic it missed most',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    // drill a pool, missing the first topic asked every time it comes up (or nothing, if miss is false)
    const drill = (what, miss) => t.ev(async ([what, miss]) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      for (const k of ['vecAdd', 'dot', 'mag']) { const r = Mastery.rec(k); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; }
      UI.go('s-train'); Train.startPool(what); await wait(100);
      const target = Train.cur.key; let n = 0;
      for (let i = 0; i < 12; i++) {
        Train.lesson = null;
        const st = Train.step(), wrong = miss && Train.cur.key === target;
        if (wrong) n++;
        Train.answer(null, wrong ? '__wrong__' : st.a);
        await wait(30);
        Train.next();
      }
      Train.quit(); await wait(100);
      const b = document.getElementById('trainSlip');
      return { target, label: TOPIC_LABEL[target], n, said: b ? b.innerText.replace(/\s+/g, ' ').trim() : null,
        fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, [what, miss]);

    const a = await drill('strand:0', true);
    t.ok('a mixed drill names the topic it missed most, and how often', a.n >= 1 && a.said === `🎯 Drill the one that slipped most: ${a.label} · missed ${a.n === 1 ? 'once' : a.n + ' times'}`, JSON.stringify(a));
    t.ok('and it fits a phone', a.fits && a.wide, JSON.stringify(a));
    const pool = await t.ev(async () => { document.getElementById('trainSlip').click(); await new Promise(r => setTimeout(r, 100)); const p = Train.pool.slice(); Train.quit(); return p; });
    t.eq('the drill it offers asks only that topic', pool.join(), a.target);

    const b = await drill('dot', true);
    t.ok('a one-topic drill offers nothing more', b.n >= 1 && b.said === null, JSON.stringify(b));
    const c = await drill('strand:0', false);
    t.ok('a drill with nothing missed offers nothing', c.said === null, JSON.stringify(c));

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
