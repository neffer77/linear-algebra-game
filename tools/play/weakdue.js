/* A foe's weak point always comes up.
 *
 * The Bestiary names each campaign foe's weak point, but the draw is weighted
 * by what the knight knows, so a fight could pass without it ever being asked.
 * Now the second riddle of a campaign fight is the weak point if the first was
 * not. These checks hold the draw on another topic and fight the first foe.
 */
'use strict';

module.exports = {
  name: 'weakdue',
  title: "Weak points · a campaign foe's weak point comes up by the second riddle",
  viewport: { width: 390, height: 844 },
  weakdue: true,
  async run(t) {
    await t.newKnight('Wren');
    const r = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      const pick = Mastery.pick, weak = Weak.OF[REALMS[0].foes[0].nm], other = REALMS[0].pool.find(k => k !== weak);
      Mastery.pick = () => other;
      Battle.begin(0, 0);
      Elite.CHANCE = odds;
      const first = Battle.cur.key;
      Battle.over = null; Battle.nextQuestion();
      const second = Battle.cur.key;
      Battle.over = null; Battle.nextQuestion();
      const third = Battle.cur.key;
      Mastery.pick = pick;
      return { weak, other, first, second, third };
    });
    t.eq('the first riddle is drawn as ever', r.first, r.other);
    t.eq("the second is the foe's weak point", r.second, r.weak);
    t.eq('and after that the draw goes on as before', r.third, r.other);
    // a clean read: the weak point right every time it came up pays a purse, a miss on it forfeits it
    const read = await t.ev(() => {
      const g = { gold: 0 }, k = Weak.of(Battle);
      Battle.weakHits = 2; Battle.weakMissed = false;
      const paid = Weak.purse(Battle, g), line = Weak.tally(Battle, paid);
      Battle.cur = { key: k }; Weak.missed(Battle, false);
      return { paid, gold: g.gold, line, after: Weak.purse(Battle, { gold: 0 }) };
    });
    t.ok('a weak point right every time it came up pays a clean read, said on the card; a miss on it forfeits it', read.paid === 15 && read.gold === 15 && read.line.includes('a clean read: 🪙 +15.') && read.after === 0, JSON.stringify(read));
  }
};
