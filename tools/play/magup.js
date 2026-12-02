/* How big?
 *
 * A seventh rule drill: one riddle of a met topic, and about how big its
 * answer is, sign aside: under 1, 1 up to 10, 10 up to 100, or 100 or more.
 * These checks open it on a phone from the Training Grounds, read the riddle,
 * call it rightly, read the reveal and the tally, call the next one wrongly,
 * and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'magup',
  title: 'How big? · a seventh rule drill: call about how big a riddle\'s answer is, sign aside',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['dot', 'det2', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const offered = await t.ev(() => { const b = document.getElementById('trainMag'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainMag').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = MagUp.cur, opts = [...document.querySelectorAll('#magOpts .magOpt')];
      return { k: c && c.k, a: c && c.a.st.a, band: c && c.band, q: (document.querySelector('#magDrill .magQ') || {}).innerHTML || '',
        qWant: c && String(c.a.st.q), opts: opts.map(b => b.textContent.trim()), right: opts.filter(b => b.dataset.correct === '1').map(b => b.dataset.b),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows one riddle of a met topic, four calls and the right one marked, on a phone',
      ['dot', 'det2', 'mag'].includes(a.k) && a.q === a.qWant && a.opts.join() === 'Under 1,1 up to 10,10 up to 100,100 or more' && a.right.join() === a.band && a.wide, JSON.stringify(a));
    const after = () => t.ev(() => ({ say: (document.getElementById('magSay') || {}).textContent || '', tally: (document.getElementById('magTally') || {}).textContent || '',
      why: !!document.getElementById('magWhy'), next: !!document.getElementById('magNext'), drill: !!document.getElementById('magDrillIt'),
      wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    await t.ev(s => document.querySelector(`#magOpts .magOpt[data-b="${s}"]`).click(), a.band);
    await sleep(200);
    const r = await after();
    t.ok('a right call says so, with the answer', r.say.startsWith(`🔢 Right: ${a.opts[['under1','units','tens','hundreds'].indexOf(a.band)]}.`) && r.say.includes(`The answer is`) && !r.drill, JSON.stringify(r));
    t.ok('the tally counts it, the working is a tap away, and it fits', r.tally === 'Gauged 1 of 1 rightly this sitting' && r.why && r.next && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('magNext').click());
    await sleep(200);
    const b = await read();
    const wrong = ['under1', 'units', 'tens', 'hundreds'].find(s => s !== b.band);
    await t.ev(s => document.querySelector(`#magOpts .magOpt[data-b="${s}"]`).click(), wrong);
    await sleep(200);
    const s = await after();
    t.ok('a wrong call says the band, and offers practice', s.say.startsWith(`Not so: ${b.opts[['under1','units','tens','hundreds'].indexOf(b.band)]}.`) && s.tally === 'Gauged 1 of 2 rightly this sitting' && s.drill, JSON.stringify(s));
    await t.ev(() => document.getElementById('magBack').click());
    await sleep(250);
    const back = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', back.panel && back.sitting.includes('Gauged 1 of 2'), JSON.stringify(back));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
