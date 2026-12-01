/* What kind of answer?
 *
 * A sixth rule drill: one riddle of a met topic, and whether its answer is a
 * number, a vector, a matrix or a formula. These checks open it on a phone from the
 * Training Grounds, read the riddle, call it rightly, read the reveal and the
 * tally, call the next one wrongly, and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'kindup',
  title: 'What kind of answer? · a sixth rule drill: call a riddle\'s answer a number, a vector, a matrix or a formula',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['dot', 'vecAdd', 'matMul', 'powerRule']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const offered = await t.ev(() => { const b = document.getElementById('trainKind'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainKind').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = KindUp.cur, opts = [...document.querySelectorAll('#kindOpts .kindOpt')];
      return { k: c && c.k, a: c && c.st.a, kind: c && c.kind, q: (document.querySelector('#kindDrill .kindQ') || {}).innerHTML || '',
        qWant: c && (() => { const d = document.createElement('div'); d.innerHTML = String(c.st.q); return d.innerHTML; })(), opts: opts.map(b => b.textContent.trim()), right: opts.filter(b => b.dataset.correct === '1').map(b => b.dataset.s),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows one riddle of a met topic, four calls and the right one marked, on a phone',
      ['dot', 'vecAdd', 'matMul', 'powerRule'].includes(a.k) && a.q === a.qWant && a.opts.join() === 'A number,A vector,A matrix,A formula' && a.right.join() === a.kind && a.wide, JSON.stringify(a));
    const after = () => t.ev(() => ({ say: (document.getElementById('kindSay') || {}).textContent || '', tally: (document.getElementById('kindTally') || {}).textContent || '',
      why: !!document.getElementById('kindWhy'), next: !!document.getElementById('kindNext'), drill: !!document.getElementById('kindDrillIt'),
      wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    await t.ev(s => document.querySelector(`#kindOpts .kindOpt[data-s="${s}"]`).click(), a.kind);
    await sleep(200);
    const r = await after();
    t.ok('a right call says so, with the answer', r.say.startsWith(`🧩 Right: ${a.kind === 'number' ? 'a number' : a.kind === 'vector' ? 'a vector' : a.kind === 'matrix' ? 'a matrix' : 'a formula'}.`) && r.say.includes(`The answer is`) && !r.drill, JSON.stringify(r));
    t.ok('the tally counts it, the working is a tap away, and it fits', r.tally === 'Sorted 1 of 1 rightly this sitting' && r.why && r.next && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('kindNext').click());
    await sleep(200);
    const b = await read();
    const wrong = ['number', 'vector', 'matrix', 'formula'].find(s => s !== b.kind);
    await t.ev(s => document.querySelector(`#kindOpts .kindOpt[data-s="${s}"]`).click(), wrong);
    await sleep(200);
    const s = await after();
    t.ok('a wrong call says the kind, and offers practice', s.say.startsWith(`Not so: ${b.kind === 'number' ? 'a number' : b.kind === 'vector' ? 'a vector' : b.kind === 'matrix' ? 'a matrix' : 'a formula'}.`) && s.tally === 'Sorted 1 of 2 rightly this sitting' && s.drill, JSON.stringify(s));
    await t.ev(() => document.getElementById('kindBack').click());
    await sleep(250);
    const back = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', back.panel && back.sitting.includes('Sorted 1 of 2'), JSON.stringify(back));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
