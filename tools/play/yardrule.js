/* The rule, in the yard.
 *
 * A miss in a fight restates the topic's rule, and a second miss brings a
 * worked example; a miss in the Training Grounds showed only the working.
 * These checks drill the dot product on a phone, miss it twice, and read the
 * rule under the first miss and the worked example under the second, then
 * start a fresh drill and read that its first miss brings the rule alone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'yardrule',
  title: 'The rule, in the yard · a miss in a drill restates the rule, and the second brings an example',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const miss = () => t.ev(() => {
      const txt = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; };
      Train.lesson = null; Train.answer(null, '__wrong__');
      const r = document.getElementById('yardRule'), eg = document.getElementById('ruleEg'), b = r && r.getBoundingClientRect();
      const out = { key: Train.cur.key, rule: r ? r.textContent : '', eg: eg ? eg.textContent : '', want: txt(Train.cur.codex.rule), wantEg: txt(Train.cur.codex.eg),
        fits: !b || (b.left >= 0 && b.right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Train.next(); return out;
    });
    const right = () => t.ev(() => { Train.lesson = null; const st = Train.step(); Train.answer(null, st.a); const has = !!document.getElementById('yardRule'); Train.next(); return has; });
    const start = () => t.ev(async () => {
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount;
      UI.go('s-train'); Train.startPool('dot'); await new Promise(r => setTimeout(r, 100));
    });

    await start();
    const fold = () => t.ev(() => { const r = document.getElementById('trainRecall'), b = r && r.getBoundingClientRect();
      return r ? { k: r.dataset.k, open: r.open, text: r.textContent, want: Train.cur.codex.rule.replace(/<[^>]+>/g, ''), fits: b.left >= 0 && b.right <= innerWidth + 1 } : null; });
    const f = await fold();
    t.ok('the first question on a topic brought back folds its rule, closed', !!f && f.k === 'dot' && !f.open && f.text.includes('📜 The rule for Dot Product, to bring it back') && f.fits, JSON.stringify(f));
    const a = await miss();
    t.eq('the next question on it folds nothing', await fold(), null);
    t.ok('a miss restates the rule, without the example yet', a.key === 'dot' && a.rule.includes(a.want) && !a.eg && a.fits && a.wide, JSON.stringify(a));
    const b = await miss();
    t.ok('the second miss on it brings the worked example', b.key === 'dot' && b.rule.includes(b.want) && !!b.wantEg && b.eg.includes(b.wantEg), JSON.stringify(b));
    t.ok('a right answer restates nothing', !(await right()));

    await t.ev(() => Train.quit());
    await start();
    t.ok('a fresh drill folds it again', !!(await fold()));
    const c = await miss();
    t.ok('a fresh drill starts the count again', c.rule.includes(c.want) && !c.eg, JSON.stringify(c));

    await t.ev(() => { Train.quit(); UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
