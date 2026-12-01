/* What sign?
 *
 * A fifth rule drill: one riddle of a met topic, and whether its answer is
 * positive, negative or zero. These checks open it on a phone from the
 * Training Grounds, read the riddle, call it rightly, read the reveal and the
 * tally, call the next one wrongly, and come back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'signup',
  title: 'What sign? · a fifth rule drill: call a riddle\'s answer positive, negative or zero',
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
    const offered = await t.ev(() => { const b = document.getElementById('trainSign'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainSign').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = SignUp.cur, opts = [...document.querySelectorAll('#signOpts .signOpt')];
      return { k: c && c.k, a: c && c.a.st.a, sign: c && c.sign, q: (document.querySelector('#signDrill .signQ') || {}).innerHTML || '',
        qWant: c && String(c.a.st.q), opts: opts.map(b => b.textContent.trim()), right: opts.filter(b => b.dataset.correct === '1').map(b => b.dataset.s),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows one riddle of a met topic, three calls and the right one marked, on a phone',
      ['dot', 'det2', 'mag'].includes(a.k) && a.q === a.qWant && a.opts.join() === 'Positive,Negative,Zero' && a.right.join() === a.sign && a.wide, JSON.stringify(a));
    const after = () => t.ev(() => ({ say: (document.getElementById('signSay') || {}).textContent || '', tally: (document.getElementById('signTally') || {}).textContent || '',
      why: !!document.getElementById('signWhy'), next: !!document.getElementById('signNext'), drill: !!document.getElementById('signDrillIt'),
      wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    await t.ev(s => document.querySelector(`#signOpts .signOpt[data-s="${s}"]`).click(), a.sign);
    await sleep(200);
    const r = await after();
    t.ok('a right call says so, with the answer', r.say.startsWith(`➕ Right: it is ${a.sign}.`) && r.say.includes(`The answer is`) && !r.drill, JSON.stringify(r));
    t.ok('the tally counts it, the working is a tap away, and it fits', r.tally === 'Signed 1 of 1 rightly this sitting' && r.why && r.next && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('signNext').click());
    await sleep(200);
    const b = await read();
    const wrong = ['positive', 'negative', 'zero'].find(s => s !== b.sign);
    await t.ev(s => document.querySelector(`#signOpts .signOpt[data-s="${s}"]`).click(), wrong);
    await sleep(200);
    const s = await after();
    t.ok('a wrong call says the sign, and offers practice', s.say.startsWith(`Not so: it is ${b.sign}.`) && s.tally === 'Signed 1 of 2 rightly this sitting' && s.drill, JSON.stringify(s));
    await t.ev(() => document.getElementById('signBack').click());
    await sleep(250);
    const back = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', back.panel && back.sitting.includes('Signed 1 of 2'), JSON.stringify(back));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
