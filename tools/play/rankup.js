/* Smallest first
 *
 * An eighth rule drill: three riddles of a met topic, put in order of their
 * answers, smallest first. These checks open it on a phone from the Training
 * Grounds, read the three riddles, tap a riddle and take it back, tap the
 * right order, read the reveal and the tally, tap a wrong order and read the
 * swapped pair, and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rankup',
  title: 'Smallest first · an eighth rule drill: put three riddles in order of their answers',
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
    const offered = await t.ev(() => { const b = document.getElementById('trainRank'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainRank').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = RankUp.cur, opts = [...document.querySelectorAll('#rankOpts .rankOpt')];
      return { k: c && c.k, order: c && c.order.slice(), vs: c && c.xs.map(x => x.v),
        cards: [...document.querySelectorAll('#rankDrill .rankQ')].map(d => d.innerHTML), qs: c && c.xs.map((x, i) => `<b style="color:var(--gold)">${'ABC'[i]}</b> · ${x.st.q}`),
        opts: opts.map(b => b.textContent.trim()), at: opts.map(b => +b.dataset.at), hint: (document.getElementById('rankHint') || {}).textContent || '',
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows three riddles of a met topic, lettered, with three buttons, on a phone',
      ['dot', 'det2', 'mag'].includes(a.k) && a.cards.length === 3 && a.cards.join() === a.qs.join() && a.opts.join() === 'A,B,C' && a.hint.startsWith('Tap the riddle with the smallest') && a.wide, JSON.stringify(a));
    t.ok('the three answers differ, and each button knows its rightful place',
      a.vs[a.order[0]] < a.vs[a.order[1]] && a.vs[a.order[1]] < a.vs[a.order[2]] && a.order.every((i, n) => a.at[i] === n), JSON.stringify(a));
    const tap = i => t.ev(j => document.querySelector(`#rankOpts .rankOpt[data-i="${j}"]`).click(), i);
    await tap(a.order[1]);
    await sleep(100);
    const one = await read();
    await tap(a.order[1]);
    await sleep(100);
    const back = await read();
    t.ok('a tap is marked 1st, and a second tap on it takes it back',
      one.opts[a.order[1]] === `1st · ${'ABC'[a.order[1]]}` && one.hint.startsWith('Now the next smallest') && back.opts.join() === 'A,B,C' && back.hint.startsWith('Tap the riddle'), JSON.stringify([one.opts, back.opts]));
    const after = () => t.ev(() => ({ say: (document.getElementById('rankSay') || {}).textContent || '', slip: (document.getElementById('rankSlip') || {}).textContent || '',
      tally: (document.getElementById('rankTally') || {}).textContent || '', opts: [...document.querySelectorAll('#rankOpts .rankOpt')].map(b => b.className),
      why: !!document.getElementById('rankWhy'), next: !!document.getElementById('rankNext'), drill: !!document.getElementById('rankDrillIt'),
      wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    await tap(a.order[0]);
    await sleep(100);
    await tap(a.order[1]);
    await sleep(250);
    const r = await after();
    const w = a.order.map(i => 'ABC'[i]).join(', ');
    t.ok('two right taps place the third and say so, with every answer', r.say.startsWith(`🪜 Right: ${w}.`) && r.say.includes('A is ') && r.say.includes('C is ') && !r.slip && !r.drill && r.opts.every(c => c.includes('right')), JSON.stringify(r));
    t.ok('the tally counts it, the working is a tap away, and it fits', r.tally === 'Ordered 1 of 1 rightly this sitting' && r.why && r.next && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('rankNext').click());
    await sleep(200);
    const b = await read();
    await tap(b.order[2]);
    await sleep(100);
    await tap(b.order[0]);
    await sleep(250);
    const s = await after();
    const L = 'ABC';
    t.ok('a wrong order says the right one, names the swapped pair, and offers practice',
      s.say.startsWith(`Not so: smallest first is ${b.order.map(i => L[i]).join(', ')}.`) && s.slip.startsWith(`🧭 ${L[b.order[2]]} went before ${L[b.order[0]]}, but`) && s.slip.endsWith(`${L[b.order[0]]} is smaller.`)
      && s.tally === 'Ordered 1 of 2 rightly this sitting' && s.drill && s.opts.some(c => c.includes('wrong')), JSON.stringify(s));
    await t.ev(() => document.getElementById('rankBack').click());
    await sleep(250);
    const home = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', home.panel && home.sitting.includes('Ordered 1 of 2'), JSON.stringify(home));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
