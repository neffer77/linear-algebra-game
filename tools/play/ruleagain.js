/* The rule, then an example.
 *
 * A wrong answer restates the topic's rule; the second wrong answer on the
 * same topic in a fight brings its worked example under the rule. These checks
 * miss for real on a 320px phone: twice on one topic, once on another, then
 * again on the first in a new fight. Nothing new is saved.
 */
'use strict';

const miss = (t, key) => t.ev(key => {
  Battle.answered = false; Battle.shownWork = false;
  Battle.charge = 0; Battle.slamNext = false;
  Battle.nextQuestion();
  Battle.lesson = null; Battle.rite = null;
  Battle.cur = buildQuestion(key, 1);
  Battle.renderStep();
  Game.s.hp = Game.s.maxHp;
  Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.diceUp = false; Battle.nudged = false;
  Battle.answer(null, '✗');
  const e = document.getElementById('explain'), r = e.querySelector('.cxinline'), eg = document.getElementById('ruleEg');
  return { rule: r ? r.innerText : null, eg: eg ? eg.innerText : null, inRule: !!(eg && eg.closest('.cxinline')),
    right: e.getBoundingClientRect().right, vw: innerWidth, sw: document.documentElement.scrollWidth };
}, key);
const start = t => t.ev(() => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0); Elite.CHANCE = o;
  Game.s.maxHp = Game.s.hp = 99999; Battle.ehp = Battle.emax = 99999;
  return true;
});

module.exports = {
  name: 'ruleagain',
  title: 'The rule, then an example · a second miss on a topic brings a worked example under the rule',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const [k1, k2] = await t.ev(() => REALMS[0].pool.filter(k => { const q = buildQuestion(k, 1); return q.codex && q.codex.eg; }).slice(0, 2));
    await start(t);
    const a = await miss(t, k1);
    t.ok('a first wrong answer on a topic shows its rule alone', a.rule && /The rule/i.test(a.rule) && a.eg === null, JSON.stringify(a));
    const b = await miss(t, k1);
    t.ok('a second on the same topic brings its worked example under the rule', b.eg !== null && /worked example/i.test(b.eg) && b.eg.length > 40 && b.inRule, JSON.stringify(b));
    t.ok('the explanation fits a 320px phone', b.sw <= b.vw && b.right <= b.vw + 0.5, JSON.stringify(b));
    const c = await miss(t, k2);
    t.ok('a first miss on another topic shows its rule alone', k2 && c.rule && c.eg === null, JSON.stringify({ k2, c }));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    await start(t);
    const d = await miss(t, k1);
    t.ok('a new fight starts the first topic over', d.rule && d.eg === null, JSON.stringify(d));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
