/* Which is bigger?
 *
 * A fourth rule drill: two riddles of one met topic, and whose answer is
 * bigger. These checks open it on a phone from the Training Grounds, read the
 * pair, call it rightly, read the reveal and the tally, call the next one
 * wrongly, and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'sizeup',
  title: 'Which is bigger? · a fourth rule drill: two riddles of one topic, whose answer is bigger',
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
    const offered = await t.ev(() => { const b = document.getElementById('trainSize'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainSize').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = SizeUp.cur, qs = [...document.querySelectorAll('#sizeDrill .sizeQ')];
      return { k: c && c.k, two: qs.length === 2, va: c && c.a.v, vb: c && c.b.v, big: c && c.big, aa: c && c.a.st.a, ba: c && c.b.st.a,
        opts: [...document.querySelectorAll('#sizeOpts .sizeOpt')].map(b => b.textContent.trim()).join('|'),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('two riddles of one met topic, with different answers, on a phone', a.two && ['dot', 'det2', 'mag'].includes(a.k) && a.va !== a.vb && a.opts === 'A is bigger|B is bigger' && a.wide, JSON.stringify(a));
    t.ok('the bigger one is marked', a.big === (a.va > a.vb ? 0 : 1), JSON.stringify(a));
    await t.ev(i => document.querySelectorAll('#sizeOpts .sizeOpt')[i].click(), a.big);
    await sleep(200);
    const r = await t.ev(() => ({ say: (document.getElementById('sizeSay') || {}).textContent || '', settled: (document.getElementById('sizeSettled') || {}).textContent || '', tally: document.getElementById('sizeTally').textContent,
      why: !!document.getElementById('sizeWhy'), next: !!document.getElementById('sizeNext'), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const w = 'AB'[a.big];
    t.ok('a right call says so, with both answers', r.say.startsWith(`⚖️ Right: ${w} is bigger.`) && r.say.includes('A is ') && r.say.includes(', B is '), JSON.stringify(r));
    const sg = v => v > 0 ? 'positive' : v < 0 ? 'negative' : 'zero';
    t.ok('it says what settled it', sg(a.va) !== sg(a.vb) ? r.settled === `🧭 A is ${sg(a.va)}, B is ${sg(a.vb)}: the sign settled it.` : r.settled.startsWith('🧭 Both '), JSON.stringify(r));
    t.ok('the tally counts it, the working is a tap away, and it fits', r.tally === 'Sized 1 of 1 rightly this sitting' && r.why && r.next && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('sizeNext').click());
    await sleep(250);
    const b = await read();
    await t.ev(i => document.querySelectorAll('#sizeOpts .sizeOpt')[i].click(), 1 - b.big);
    await sleep(200);
    const s = await t.ev(() => ({ say: (document.getElementById('sizeSay') || {}).textContent || '', tally: document.getElementById('sizeTally').textContent, drill: !!document.getElementById('sizeDrillIt') }));
    t.ok('a wrong call says which was bigger, and offers practice', s.say.startsWith(`Not so: ${'AB'[b.big]} is bigger.`) && s.tally === 'Sized 1 of 2 rightly this sitting' && s.drill, JSON.stringify(s));
    await t.ev(() => document.getElementById('sizeBack').click());
    await sleep(250);
    const back = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', back.panel && back.sitting.includes('Sized 1 of 2'), JSON.stringify(back));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
