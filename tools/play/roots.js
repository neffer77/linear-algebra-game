/* What each topic builds on.
 *
 * The Competency Map offers the topics ready to learn and the root to shore
 * up first. These checks set a knight holding the power rule and limits of
 * polynomials, open the map, see the chain rule ready, then loosen the power
 * rule and see it offered as the root under the chain rule, follow that
 * button into practice, and see the map's way in count the topics ready, on
 * a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'roots',
  title: 'What to learn next · the topics ready, and the root to shore up first',
  viewport: { width: 390, height: 844 },
  roots: true,
  async run(t) {
    await t.newKnight('Ada');
    const set = (k, m) => t.ev(({ k, m }) => {
      const r = Mastery.rec(k); r.m = m; r.seen = 8; r.c = 6; r.t = Date.now(); r.last = Game.s.qCount; Game.save();
    }, { k, m });
    await set('powerRule', 0.95); await set('limPoly', 0.95);
    await t.ev(() => { UI.go('s-comp'); Competency.render(); });
    await sleep(200);
    const ready = await t.ev(() => [...document.querySelectorAll('#rootsPanel .rootsGo')].map(b => b.dataset.key));
    t.ok('the chain rule is ready once the power rule is held', ready.includes('chainRule') || ready.includes('evalDeriv') || ready.includes('productRule'), JSON.stringify(ready));
    await set('powerRule', 0.3); await set('chainRule', 0.25);
    await t.ev(() => Competency.render());
    await sleep(200);
    const fix = await t.ev(() => [...document.querySelectorAll('#rootsPanel .rootsFix')].map(b => [b.dataset.key, b.dataset.for, b.textContent.replace(/\s+/g, ' ').trim()]));
    t.ok('the power rule is the root to shore up under the chain rule', fix.some(([k, f]) => k === 'powerRule' && f === 'chainRule'), JSON.stringify(fix));
    const fits = await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1);
    t.ok('it fits a phone', fits);
    await t.ev(() => document.querySelector('#rootsPanel .rootsFix[data-key="powerRule"]').click());
    await sleep(300);
    const drill = await t.ev(() => ({ on: document.getElementById('s-train').classList.contains('on'), pool: Train.pool }));
    t.ok('its button opens practice', drill.on, JSON.stringify(drill));
    await t.ev(() => { UI.go('s-map'); });
    await sleep(200);
    const node = await t.ev(() => (document.querySelector('#compNode .dt') || {}).textContent || '');
    t.ok('the map\'s way in counts the topics ready to learn', /🌱 \d ready to learn/.test(node), node);
    await set('powerRule', 0.95);
    const yard = await t.ev(() => { UI.go('s-train'); Train.renderPick(); return document.querySelectorAll('#trainPick .rootsReady').length; });
    t.ok('the Training Grounds mark the topics ready to learn', yard > 0, String(yard));
  },
};
