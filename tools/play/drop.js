/* A rung lost.
 *
 * A miss can drop a topic down the lesson ladder, and the next question on it
 * then came in an easier form with nothing to say why. Now the verdict says
 * it. These checks miss on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'drop',
  title: 'A rung lost · the verdict says when a miss drops a topic down the ladder',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const miss = (m) => t.ev(async (m) => {
      Battle.flee(); Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = true;
      Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0);
      const k = Battle.cur.key, keep = Game.s.topicStats[k];
      Game.s.topicStats[k] = { c: 8, w: 2, m, seen: 10, last: Game.s.qCount, t: Date.now(), mastered: 0 };
      Battle.rite = null; Battle.lesson = Lesson.plan(Battle.cur, false, '');
      Battle.renderStep();
      const from = Battle.lesson && Battle.lesson.stage;
      Battle.beastLeft = 0; Battle.wardUp = false; Battle.slamNext = false;
      Boon.open = false; Boon.held = null;
      Game.s.maxHp = Game.s.hp = 5000;
      Battle.ehp = Battle.emax = 9999; Battle.answered = false;
      const wrong = [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct !== '1');
      wrong.click();
      await new Promise(r => setTimeout(r, 300));
      const el = document.getElementById('dropLine');
      const out = el ? { from, text: el.innerText.trim(), right: el.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth, label: TOPIC_LABEL[k] }
                     : { from, text: '' };
      if (keep) Game.s.topicStats[k] = keep; else delete Game.s.topicStats[k];
      Prefs.d.lessons = was;
      return out;
    }, m);
    let p = await miss(0.36);
    t.ok('a miss that drops the topic from choose says it steps back to true or false', p.from === 'choose' && p.text === `↘️ ${p.label} steps back to ⚖️ true or false: next, an easier form: a claim to judge true or false.`, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    p = await miss(0.55);
    t.ok('a miss that leaves the topic on its rung says nothing of it', p.from === 'choose' && p.text === '', JSON.stringify(p));
    await t.ev(() => { Battle.flee(); Game.s.maxHp = Game.s.hp = 100; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
