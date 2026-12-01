/* Kind slips, counted.
 *
 * A miss of another kind than the answer counts for the sitting, and the
 * rule drills' What kind of answer? button says how many. These checks miss
 * twice that way in the Training Grounds on a phone, come back to the
 * drills and read the button. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'kindcount',
  title: 'Kind slips, counted · the What kind of answer? drill says how often you picked the wrong kind',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const none = await t.ev(() => {
      for (const k of ['dot', 'vecAdd', 'matMul', 'cross']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Prefs.d.motion = false; Prefs.d.lessons = false; KindUp.slips = 0;
      UI.go('s-map'); UI.go('s-train');
      const b = document.getElementById('trainKind');
      return b ? b.querySelectorAll('.kindSlips').length : -1;
    });
    t.eq('with no kind slip yet the drill says nothing of them', none, 0);
    const n = await t.ev(() => {
      Train.startPool('cross');
      let n = 0;
      for (let i = 0; i < 80 && n < 2; i++) {
        const a = Train.step().a, btns = [...document.querySelectorAll('#tChoices .choice')];
        const b = KindUp.kind(a) === 'vector' && btns.find(x => x.dataset.correct !== '1' && KindUp.kind(x.innerHTML) === 'number');
        if (b) { b.click(); if (document.querySelector('#tExplain .kindSlip')) n++; }
        else (btns.find(x => x.dataset.correct === '1') || btns[0]).click();
        Train.next();
      }
      Train.quit();
      return n;
    });
    t.eq('two kind slips in the yard', n, 2);
    await t.ev(() => { UI.go('s-map'); UI.go('s-train'); });
    await sleep(250);
    const r = await t.ev(() => { const e = document.querySelector('#trainKind .kindSlips'), b = e && e.getBoundingClientRect();
      return { text: e ? e.textContent : null, fits: !!e && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the drill says so', r.text === '🧩 Twice this sitting you picked the wrong kind of answer', JSON.stringify(r));
    t.ok('and fits the phone', r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
