/* The road ahead.
 *
 * The map's hero card names who waits at the roadside after the next victory
 * of the sitting: a sphinx after the first, a forger after the second, a
 * peddler, a dicer, then a juggler with the milestone's sure chest. These
 * checks stand the sitting's count at each step and read the card on a phone.
 */
'use strict';

const card = (t) => t.ev(() => {
  UI.go('s-map');
  const h = document.getElementById('heroRoad');
  return { say: h ? h.innerText : null, n: document.querySelectorAll('#heroRoad').length, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'roadahead',
  title: 'The road ahead · the map card names who waits after the next victory',
  viewport: { width: 390, height: 844 },
  letters: true,
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Game.s.cleared['0:0'] = 'A'; Game.s.stats.wins = 1; Game.s.items = { potion: 2, insight: 0, rage: 1 };
      for (const k of REALMS[0].pool) if (GEN[k]) Game.s.topicStats[k] = { c: 2, w: 0, m: 0.5, seen: 2, last: 0, t: Date.now() };
    });
    const said = [
      [0, 'After your next victory: 🦁 a sphinx, with a riddle turned round, for 🔮 Sage\'s Insight'],
      [1, 'After your next victory: 🖋️ a forger, with one false line in a scroll, paying half that victory\'s gold'],
      [2, 'After your next victory: 🧳 a peddler, with 🔮 Sage\'s Insight at half price, 🪙 28'],
      [3, 'After your next victory: 🎲 a dicer: double or nothing on the purse']
    ];
    for (const [w, line] of said) {
      await t.ev(w => { Sitting.wins = w; }, w);
      const c = await card(t);
      t.ok(`with ${w} ${w === 1 ? 'victory' : 'victories'} this sitting the card names the next stranger, once, on a phone`, c.say === line && c.n === 1 && c.wide, JSON.stringify(c));
    }
    await t.ev(() => { Sitting.wins = 4; });
    const j = await t.ev(() => Juggler.keys({ realm: REALMS[0] }).length > 0);
    let c = await card(t);
    t.ok('before a milestone it names the juggler where the realm has sums for him, and the sure chest', c.say === (j ? 'After your next victory: 🤹 a juggler, with five cards: higher or lower · 🎖️ a sure chest' : 'After your next victory: 🎖️ a sure chest'), JSON.stringify(c));
    // the ninth victory of all: the next brings a letter from home, named after the stranger
    await t.ev(() => { Sitting.wins = 3; Game.s.stats.wins = 9; });
    c = await card(t);
    t.eq('a victory before a letter, the card says the letter comes with it', c.say, 'After your next victory: 🎲 a dicer: double or nothing on the purse · ✉️ a letter from home, a draught tucked inside');
    await t.ev(() => { Game.s.stats.wins = 1; });
    // a realm with nothing seen yet: the sphinx has no riddle to ask, so she goes unnamed
    await t.ev(() => { Sitting.wins = 0; Game.s.topicStats = {}; });
    c = await card(t);
    t.eq('the sphinx is named only where she has a riddle to ask', c.say, null);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Sitting.wins = 0; UI.go('s-title'); });
  }
};
