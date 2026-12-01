/* What the rule drills came to.
 *
 * Back from a rule drill, the Rule drills panel says what this sitting came
 * to under its buttons, only for the drills played. These checks open the
 * grounds on a phone, read no line before any drill, call one right and one
 * wrong in Name the rule, come back and read "Named 1 of 2", then one right
 * call in Check the work and read both. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rulesitting',
  title: 'What the rule drills came to · this sitting said under the Rule drills panel',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const line = () => t.ev(() => { const e = document.getElementById('ruleSitting'); return e ? e.textContent.trim() : ''; });
    t.eq('no line before any drill', await line(), '');
    const call = (opts, next, right) => t.ev(async ([opts, next, right]) => {
      const o = [...document.querySelectorAll(opts)];
      (right ? o.find(b => b.dataset.correct === '1') : o.find(b => b.dataset.correct !== '1')).click();
      await new Promise(r => setTimeout(r, 100));
      document.getElementById(next).click(); await new Promise(r => setTimeout(r, 100));
    }, [opts, next, right]);
    await t.tap('trainRule'); await sleep(250);
    await call('#ruleOpts .ruleOpt', 'ruleNext', true);
    await call('#ruleOpts .ruleOpt', 'ruleNext', false);
    await t.tap('ruleBack'); await sleep(250);
    t.eq('Name the rule is said once back', await line(), 'This sitting: Named 1 of 2');
    await t.tap('trainCheck'); await sleep(250);
    await call('#checkOpts .checkOpt', 'checkNext', true);
    await t.tap('checkBack'); await sleep(250);
    t.eq('Check the work joins it', await line(), 'This sitting: Named 1 of 2 · Checked 1 of 1');
    t.ok('it fits a phone', await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), 'wide');
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
