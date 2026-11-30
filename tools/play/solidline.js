/* Solid, and when it comes back.
 *
 * The answer that made a topic solid flashed a banner and was gone. Now the
 * verdict says the topic is solid and when it returns. These checks answer on
 * a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'solidline',
  title: 'Solid, and when it comes back · the verdict says a topic is solid and when it returns',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const answer = (m) => t.ev(async (m) => {
      Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false; Elite.CHANCE = 0; Elite.force = null;
      Battle.begin(0, 0);
      Battle.beastLeft = 0; Battle.wardUp = false; Battle.lesson = null; Battle.rite = null;
      Boon.open = false; Boon.held = null;
      Battle.ehp = Battle.emax = 9999; Battle.answered = false;
      const st = Battle.step(), k = Battle.cur.key;
      Game.s.topicStats[k] = { c: 5, w: 1, m, seen: 6, last: Game.s.qCount, t: Date.now(), mastered: 0 };
      Battle.answer(null, st.a);
      await new Promise(r => setTimeout(r, 300));
      const el = document.getElementById('solidLine');
      const out = el ? { text: el.innerText.trim(), right: el.getBoundingClientRect().right, vw: innerWidth, w: document.documentElement.scrollWidth, label: TOPIC_LABEL[k], key: k }
                     : { text: '', key: k };
      delete Game.s.topicStats[k];
      return out;
    }, m);
    let p = await answer(0.84);
    t.ok('the answer that makes the topic solid says so', p.text.startsWith(`⭐ ${p.label} is solid now.`) && /comes back after \d+ riddles? or within \d+ days?, whichever comes first\./.test(p.text), JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    p = await answer(0.3);
    t.eq('a right answer that leaves the topic short of solid says nothing of it', p.text, '');
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
