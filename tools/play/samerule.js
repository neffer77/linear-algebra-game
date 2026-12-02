/* Same rule?
 *
 * An eleventh rule drill: two riddles, and the call is whether one rule
 * answers both. These checks open it on a phone, call a round rightly and
 * read the reveal and the tally, call the next wrongly and read the rule or
 * rules named and the practice offered, and check the record is untouched.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const say = document.getElementById('sameSay'), key = document.getElementById('sameKey');
  return { say: say ? say.textContent : null, key: key ? key.innerText : null, tally: (document.getElementById('sameTally') || {}).textContent,
    drill: !!document.getElementById('sameDrillIt'), next: !!document.getElementById('sameNext'),
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'samerule',
  title: 'Same rule? · two riddles: say if one rule answers both',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      Game.s.topicStats.dot = { seen: 3, c: 2, w: 1 }; Game.s.topicStats.det2 = { seen: 2, c: 1, w: 1 };
      UI.go('s-train'); Train.renderPick();
    });
    await sleep(200);
    const stats = await t.ev(() => JSON.stringify(Game.s.topicStats));
    t.ok('the drill is offered', await t.ev(() => !!document.getElementById('trainSame')), 'no button');
    await t.ev(() => document.getElementById('trainSame').click());
    await sleep(200);
    const p = await t.ev(() => ({ qs: document.querySelectorAll('#sameQs .sameQ').length, opts: [...document.querySelectorAll('#sameOpts .choice')].map(b => b.textContent).join('|'),
      wide: document.documentElement.scrollWidth <= innerWidth + 1, same: SameRule.cur && SameRule.cur.same }));
    t.ok('two riddles and two calls, on a phone', p.qs === 2 && p.opts === 'One rule answers both|Each needs its own rule' && p.wide, JSON.stringify(p));
    await t.ev(() => document.querySelector('#sameOpts [data-correct="1"]').click());
    await sleep(150);
    let r = await read(t);
    t.ok('a right call says so and offers the next pair', /^🪞 Right: (one rule answers both|each needs its own rule)\.$/.test(r.say) && r.next && !r.drill && r.tally === 'Called 1 of 1 this sitting' && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('sameNext').click());
    await sleep(200);
    const same = await t.ev(() => SameRule.cur.same);
    await t.ev(() => document.querySelector('#sameOpts [data-correct="0"]').click());
    await sleep(150);
    r = await read(t);
    t.ok('a wrong call names the rule or both rules, and offers practice', r.say === (same ? 'Not quite: one rule answers both.' : 'Not quite: each needs its own rule.')
      && (same ? /^Both · /.test(r.key) : /^1 · [\s\S]*\n2 · /.test(r.key)) && r.drill && r.tally === 'Called 1 of 2 this sitting', JSON.stringify(r));
    t.eq('the record is untouched', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => { document.getElementById('sameBack').click(); UI.go('s-title'); });
  }
};
