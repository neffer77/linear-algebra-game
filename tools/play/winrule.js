/* The rule, after a slip.
 *
 * On a phone: a won fight where a topic fell folds that topic's rule under
 * what the fight taught, closed until tapped, and it fits the screen; a clean
 * win where nothing fell folds none. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, fell) => {
  await t.ev(fell => {
    if (typeof Chest !== 'undefined' && Chest.pending) Chest.close();
    document.getElementById('resultBody').innerHTML = '';
    Battle.begin(0, 0);
    Battle.lesson = null; Battle.rite = null;
    Game.s.hp = Game.s.maxHp = 1000;
    const pool = REALMS[0].pool, k = pool.find(x => x !== pool[0] && FellRule.of(x)) || pool[0];
    window.__slipK = k;
    if (fell) Battle.learned[k] = { from: .6, to: .45 };
    Battle.cur = buildQuestion(pool[0], 1); Battle.renderStep();
    Battle.missed = fell ? 1 : 0; Battle.combo = 4; Battle.runBest = 4;
    Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a);
  }, fell);
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('gradeLet'))); i++) await sleep(250);
  await sleep(300);
  return t.ev(() => {
    if (typeof Chest !== 'undefined' && Chest.pending) Chest.close();
    const e = document.getElementById('winRule'), r = e && e.getBoundingClientRect();
    return { k: e ? e.dataset.k : null, want: window.__slipK, label: TOPIC_LABEL[window.__slipK] || window.__slipK,
      sum: e ? e.querySelector('summary').textContent : '', open: !!e && e.open, rule: !!e && !!e.querySelector('.cxrule'),
      inLearned: !!e && !!e.closest('#learned'), fits: !e || r.right <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'winrule',
  title: 'The rule, after a slip · a won fight with a slip folds the rule for the topic that fell',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
    });
    const a = await win(t, true);
    t.ok('a win with a slip folds the rule for the topic that fell, under what the fight taught', a.k === a.want && a.sum === `📜 The rule for ${a.label}, while the slip is fresh` && a.rule && a.inLearned, JSON.stringify(a));
    t.ok('closed until tapped, and fits the phone', !a.open && a.fits, JSON.stringify(a));
    const b = await win(t, false);
    t.ok('a clean win where nothing fell folds no rule', b.k === null, JSON.stringify(b));
    await t.ev(() => { Elite.CHANCE = window.__eliteChance; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
