/* A rung climbed.
 *
 * The pips beside a topic's name filled in silently, so the answer that moved
 * it up the lesson ladder went by unseen. Now the verdict says so. These
 * checks answer on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'climb',
  title: 'A rung climbed · the verdict says when a topic moves up the ladder',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const answer = (m) => t.ev(async (m) => {
      Battle.flee(); Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = true;
      Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0);
      const k = Battle.cur.key, keep = Game.s.topicStats[k];
      Game.s.topicStats[k] = { c: 8, w: 2, m, seen: 10, last: Game.s.qCount, t: Date.now(), mastered: 0 };
      Battle.rite = null; Battle.lesson = Lesson.plan(Battle.cur, false, '');
      Battle.renderStep();
      const from = Battle.lesson && Battle.lesson.stage;
      Battle.beastLeft = 0; Battle.wardUp = false;
      Boon.open = false; Boon.held = null;
      Battle.ehp = Battle.emax = 9999; Battle.answered = false;
      Battle.answer(null, Battle.step().a);
      await new Promise(r => setTimeout(r, 300));
      const el = document.getElementById('climbLine');
      const out = el ? { from, text: el.innerText.trim(), right: el.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth, label: TOPIC_LABEL[k] }
                     : { from, text: '' };
      if (keep) Game.s.topicStats[k] = keep; else delete Game.s.topicStats[k];
      Prefs.d.lessons = was;
      return out;
    }, m);
    let p = await answer(0.34);
    t.ok('a right answer that lifts the topic from true or false says it climbs to choose', p.from === 'tf' && p.text === `🪜 ${p.label} climbs to 🎯 choose: next, you pick the answer from four.`, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    p = await answer(0.45);
    t.ok('a right answer that leaves the topic on its rung says nothing of it', p.from === 'choose' && p.text === '', JSON.stringify(p));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
