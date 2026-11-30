/* What a peek costs.
 *
 * The rule card said "Peeking costs your combo" whether the streak was nine
 * or none, and even when Second Sight had opened it for free. Now it says
 * what is lost. These checks peek on a 320px phone and check nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'peekcost',
  title: 'What a peek costs · the rule card says the streak a peek takes',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const peek = (combo, sight) => t.ev(([combo, sight]) => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Battle.lesson = null; Battle.rite = null; Battle.answered = false;
      if (!Codex.has(Battle.cur)) Battle.cur.codex = { rule: 'The rule.' };
      const k = Battle.cur.key;
      Game.s.topicStats[k] = { c: 9, w: 0, m: 0.95, seen: 9, last: Game.s.qCount, t: Date.now(), mastered: 1 };
      Battle.combo = combo;
      if (sight) SKILL_ABILITIES.find(a => a.id === 'sight').go(); else Battle.peek();
      const el = document.getElementById('cxcost'), r = el.getBoundingClientRect();
      const text = el.textContent.trim();
      document.getElementById('cxclose').click();
      const out = { text, after: Battle.combo, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
      delete Game.s.topicStats[k];
      return out;
    }, [combo, sight]);
    let p = await peek(6, false);
    t.eq('with a streak of six, the card names it', p.text, 'Peeking costs your streak of 6.');
    t.ok('and the peek takes it; the card fits a phone', p.after === 0 && p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    p = await peek(0, false);
    t.eq('with no streak, it says there is none to lose', p.text, 'Peeking costs your streak, and you have none to lose just now.');
    p = await peek(6, true);
    t.ok('Second Sight says this peek is free, and the streak stays', p.text.includes('this peek is free') && p.after === 6, JSON.stringify(p));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
