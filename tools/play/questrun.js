/* Days in a row.
 *
 * Each day the board of three is claimed is kept on the save, with the run
 * of days in a row: the board says the run and asks to keep it today, and a
 * claim on a run pays 🪙 5 more a day. These checks give a new knight a run
 * of two days, meet the board and claim it on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'questrun',
  title: 'Days in a row · the board of three kept day to day, its run paid',
  viewport: { width: 390, height: 844 },
  quest: true,
  ruleday: true,
  questkept: true,
  async run(t) {
    await t.newKnight('Ada');
    const before = await t.ev(async () => {
      for (const k of ['vecAdd', 'dot', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };   // topics met, so the day has a rule and a board
      Game.s.questDays = { run: 2, last: Quest.dayOf(-1), n: 2, best: 2 }; Game.save();
      window.__keepDone = Quest.done; Quest.done = () => true; Quest.paid = false;
      UI.go('s-title'); if (UI.refreshTitle) UI.refreshTitle();
      await new Promise(r => setTimeout(r, 300));
      return { sum: ((document.querySelector('#titleQuest summary') || {}).textContent || ''), gold: Game.s.gold, pay: Quest.pay(), claim: !!document.getElementById('questClaim'), rule: RuleDay.key() };
    });
    t.ok('the board says the run and asks to keep it today', /🔥 2 days in a row, keep it today/.test(before.sum), JSON.stringify(before));
    if (!before.claim) return;
    const r = await t.ev(async () => {
      document.getElementById('questClaim').click();
      await new Promise(r => setTimeout(r, 300));
      const out = { done: ((document.getElementById('titleQuestDone') || {}).textContent || ''), gold: Game.s.gold, days: Game.s.questDays, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Quest.done = window.__keepDone;
      return out;
    });
    t.ok('the claim keeps the day and the run', r.days.run === 3 && r.days.n === 3 && r.days.best === 3, JSON.stringify(r.days));
    t.eq('and pays 🪙 5 more a day of the run', r.gold - before.gold, before.pay + 10);
    t.ok('the folded board says the run', /claimed, 🪙 \d+ · 🔥 3 days in a row/.test(r.done), r.done);
    t.ok('it fits a phone', r.wide);
  },
};
