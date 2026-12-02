/* The slip, by hand.
 *
 * Leaving a mixed drill offered the topic it missed most again. These checks
 * drill on a phone, missing one topic every time it comes up, read the
 * workshop that leaving now offers for it, open it, and come back. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'byhand',
  title: 'The slip, by hand · leaving a drill offers the workshop for the topic it missed most',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      for (const k of ['vecAdd', 'dot', 'mag']) { const r = Mastery.rec(k); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; }
      UI.go('s-train'); Train.startPool('strand:0'); await wait(100);
      const target = Train.cur.key; let n = 0;
      for (let i = 0; i < 12; i++) {
        Train.lesson = null;
        const st = Train.step(), wrong = Train.cur.key === target;
        if (wrong) n++;
        Train.answer(null, wrong ? '__wrong__' : st.a);
        await wait(30);
        Train.next();
      }
      Train.quit(); await wait(100);
      const b = document.getElementById('trainByHand'), w = WORKSHOP_FOR[target], rl = document.getElementById('trainSlipRule');
      window.__rule = { k: rl ? rl.dataset.k : null, sum: rl ? rl.querySelector('summary').textContent : '', open: !!rl && rl.open, has: !!FellRule.of(target),
        fits: !rl || rl.getBoundingClientRect().right <= innerWidth + 1 };
      return { target, n, label: TOPIC_LABEL[target], want: w ? w.mod : null, name: w ? w.name : null,
        ws: b ? b.dataset.ws : null, said: b ? b.textContent.replace(/\s+/g, ' ').trim() : null,
        fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('leaving a mixed drill offers the workshop for the topic it missed most', a.n >= 1 && a.want && a.ws === a.want && a.said === `🛠 See ${a.label} work by hand · ${a.name}`, JSON.stringify(a));
    t.ok('and it fits a phone', a.fits && a.wide, JSON.stringify(a));
    const rl = await t.ev(() => window.__rule);
    t.ok('and folds the rule for that topic, closed until tapped', rl.has ? rl.k === a.target && rl.sum === `📜 The rule for ${a.label}, before you drill it again` && !rl.open && rl.fits : rl.k === null, JSON.stringify(rl));
    const b = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      document.getElementById('trainByHand').click(); await wait(200);
      const open = document.querySelector('.screen.on').id;
      UI.back(); await wait(200);
      return { open, back: document.querySelector('.screen.on').id };
    });
    t.ok('it opens the workshop, and back comes to the yard', b.open !== 's-train' && b.back === 's-train', JSON.stringify(b));
    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
