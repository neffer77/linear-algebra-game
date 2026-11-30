/* The ladder in the yard.
 *
 * A fight's verdict says when an answer lifts a topic a rung or drops it one;
 * the Training Grounds said only the percent. It says the same lines now.
 * These checks drill on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'yardladder',
  title: "The ladder in the yard · the Training Grounds' verdict says a rung climbed or lost",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const drill = (m, right) => t.ev(([m, right]) => {
      Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = true;
      const keep = Game.s.topicStats.dot;
      Game.s.topicStats.dot = { c: 8, w: 2, m, seen: 10, last: Game.s.qCount, t: Date.now(), mastered: 0 };
      UI.go('s-train'); Train.startPool('dot');
      const from = Train.lesson && Train.lesson.stage;
      const b = [...document.querySelectorAll('#tChoices .choice')].find(x => (x.dataset.correct === '1') === right);
      b.click();
      const up = document.getElementById('climbLine'), down = document.getElementById('dropLine'), el = up || down;
      const out = { from, up: up ? up.innerText.trim() : '', down: down ? down.innerText.trim() : '',
        right: el ? el.getBoundingClientRect().right : 0, vw: innerWidth, w: document.documentElement.scrollWidth };
      if (keep) Game.s.topicStats.dot = keep; else delete Game.s.topicStats.dot;
      Train.quit(); Prefs.d.lessons = was;
      return out;
    }, [m, right]);
    let p = await drill(0.34, true);
    t.ok('a right answer in the yard that lifts the topic says it climbs', p.from === 'tf' && p.up === '🪜 Dot Product climbs to 🎯 choose: next, you pick the answer from four.' && !p.down, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    p = await drill(0.36, false);
    t.ok('a miss in the yard that drops the topic says it steps back', p.from === 'choose' && p.down.startsWith('↘️ Dot Product steps back to ⚖️ true or false:') && !p.up, JSON.stringify(p));
    p = await drill(0.45, true);
    t.ok('an answer that keeps the topic on its rung says neither', p.from === 'choose' && !p.up && !p.down, JSON.stringify(p));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
