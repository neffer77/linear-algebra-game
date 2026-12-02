/* Odd one out
 *
 * A ninth rule drill: four riddles, three of one met topic and one of
 * another with a different rule; tap the one that needs another rule. These
 * checks open it on a phone from the Training Grounds, read the four, tap a
 * wrong one and read the reveal with both rules and the practice button, then
 * tap Next, tap the odd one and read the tally, and come back. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'oddone',
  title: 'Odd one out · a ninth rule drill: four riddles, spot the one that needs another rule',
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
    const offered = await t.ev(() => { const b = document.getElementById('trainOdd'); return b ? b.closest('#ruleDrills') !== null : false; });
    t.ok('the Training Grounds offer it among the rule drills', offered, 'not offered');
    await t.ev(() => document.getElementById('trainOdd').click());
    await sleep(250);
    const read = () => t.ev(() => {
      const c = OddOne.cur, opts = [...document.querySelectorAll('#oddOpts .oddOpt')];
      return { k: c && c.k, j: c && c.j, ks: c && c.qs.map(o => o.k), qs: c && c.qs.map(o => o.q), shown: opts.map(b => b.innerHTML),
        marked: opts.map(b => b.dataset.correct === '1'), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const a = await read();
    t.ok('it shows four riddles, three of a met topic and one of another, on a phone',
      ['dot', 'det2', 'mag'].includes(a.k) && a.shown.length === 4 && a.shown.every(h => h.length > 0)
      && a.ks.filter(k => k === a.k).length === 3 && a.ks.filter(k => k === a.j).length === 1 && a.wide, JSON.stringify(a));
    t.ok('only the odd one is marked right', a.marked.every((m, i) => m === (a.ks[i] === a.j)), JSON.stringify(a));
    const after = () => t.ev(() => ({ say: (document.getElementById('oddSay') || {}).textContent || '', rules: (document.getElementById('oddRules') || {}).innerText || '',
      tally: (document.getElementById('oddTally') || {}).textContent || '', opts: [...document.querySelectorAll('#oddOpts .oddOpt')].map(b => b.className),
      next: !!document.getElementById('oddNext'), drill: !!document.getElementById('oddDrillIt'),
      nm: TOPIC_LABEL[OddOne.cur.k], od: TOPIC_LABEL[OddOne.cur.j], wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    const wrong = a.ks.findIndex(k => k === a.k);
    await t.ev(i => document.querySelector(`#oddOpts .oddOpt[data-i="${i}"]`).click(), wrong);
    await sleep(250);
    const m = await after();
    t.ok('a wrong tap names both topics and offers practice',
      m.say === `Not that one: it is ${m.nm}, like two others. The odd one is ${m.od}, in green.` && m.drill && m.next
      && m.opts[wrong].includes('wrong') && m.opts[a.ks.indexOf(a.j)].includes('right'), JSON.stringify(m));
    t.ok('the reveal shows both rules, and it fits', m.rules.includes(`The three · ${m.nm}`) && m.rules.includes(`The odd one · ${m.od}`) && m.wide, JSON.stringify(m));
    t.eq('the tally counts the miss', m.tally, 'Spotted 0 of 1 this sitting');
    await t.ev(() => document.getElementById('oddNext').click());
    await sleep(250);
    const b = await read();
    await t.ev(i => document.querySelector(`#oddOpts .oddOpt[data-i="${i}"]`).click(), b.ks.indexOf(b.j));
    await sleep(250);
    const r = await after();
    t.ok('the odd one, tapped, is spotted, with no practice offered',
      r.say === `🧩 Spotted: that one is ${r.od}, and the other three are ${r.nm}.` && !r.drill && r.tally === 'Spotted 1 of 2 this sitting', JSON.stringify(r));
    await t.ev(() => document.getElementById('oddBack').click());
    await sleep(250);
    const home = await t.ev(() => ({ panel: !!document.getElementById('ruleDrills'), sitting: (document.getElementById('ruleSitting') || {}).textContent || '' }));
    t.ok('back among the drills, the sitting counts it', home.panel && home.sitting.includes('Spotted 1 of 2'), JSON.stringify(home));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
