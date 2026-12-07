/* Order the working.
 *
 * A twelfth rule drill: a riddle's working with its steps shuffled, tapped in
 * the order they go. These checks open it on a phone, lay a working out in
 * order and read the reveal and the tally, tap a step out of turn on the next
 * and read which step it was, the working in order and the practice offered,
 * and check the record is untouched.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const say = document.getElementById('orderSay'), key = document.getElementById('orderKey');
  return { say: say ? say.textContent : null, key: key ? key.innerText : null, tally: (document.getElementById('orderTally') || {}).textContent,
    hint: (document.getElementById('orderHint') || {}).textContent,
    drill: !!document.getElementById('orderDrillIt'), next: !!document.getElementById('orderNext'),
    right: document.querySelectorAll('#orderOpts .orderStep.right').length, wrong: document.querySelectorAll('#orderOpts .orderStep.wrong').length,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const tap = (t, i) => t.ev(j => document.querySelector(`#orderOpts .orderStep[data-i="${j}"]`).click(), i);

module.exports = {
  name: 'orderwork',
  title: 'Order the working · a riddle\'s steps, shuffled: tap them in the order they go',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      Game.s.topicStats.det3 = { seen: 3, c: 2, w: 1 };
      UI.go('s-train'); Train.renderPick();
    });
    await sleep(200);
    const stats = await t.ev(() => JSON.stringify(Game.s.topicStats));
    t.ok('the drill is offered among the rule drills', await t.ev(() => !!document.querySelector('#ruleDrills #trainOrder')), 'no button');
    await t.ev(() => document.getElementById('trainOrder').click());
    await sleep(200);
    const p = await t.ev(() => ({ n: document.querySelectorAll('#orderOpts .orderStep').length, of: OrderWork.cur && OrderWork.cur.xs.length,
      q: !!document.getElementById('orderQ'), hint: document.getElementById('orderHint').textContent,
      wide: document.documentElement.scrollWidth <= innerWidth + 1,
      fit: [...document.querySelectorAll('#orderOpts .orderStep')].every(b => b.getBoundingClientRect().right <= innerWidth + 1 && b.getBoundingClientRect().height >= 40) }));
    t.ok('a riddle and its steps, each one tappable, on a phone', p.q && p.n >= 3 && p.n === p.of && p.hint === `Which step comes first? ${p.n} to lay.` && p.wide && p.fit, JSON.stringify(p));
    await tap(t, 0);
    await sleep(100);
    const one = await t.ev(() => ({ no: document.querySelector('#orderOpts .orderStep[data-i="0"] .orderNo').textContent, hint: document.getElementById('orderHint').textContent }));
    t.ok('a step laid takes its number', one.no === '1. ' && one.hint === `1 of ${p.n} laid. Which comes next?`, JSON.stringify(one));
    for (let i = 1; i < p.n; i++) await tap(t, i);
    await sleep(150);
    let r = await read(t);
    t.ok('the working laid out in order says so and offers the next', r.say === `🧱 Laid out: all ${p.n} steps in order.` && r.right === p.n && r.next && !r.drill && r.tally === 'Laid out 1 of 1 this sitting' && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('orderNext').click());
    await sleep(200);
    await tap(t, 1);
    await sleep(150);
    r = await read(t);
    t.ok('a step out of turn names it, shows the working in order, and offers practice', r.say === 'Not yet: that is step 2, and step 1 comes before it.'
      && /^1\. [\s\S]*\n2\. [\s\S]*\n3\. /.test(r.key) && r.wrong === 1 && r.drill && r.tally === 'Laid out 1 of 2 this sitting' && r.hint === '', JSON.stringify(r));
    t.eq('the record is untouched', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => { document.getElementById('orderBack').click(); UI.go('s-title'); });
  }
};
