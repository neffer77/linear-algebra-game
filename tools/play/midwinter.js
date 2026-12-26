/* Midwinter.
 *
 * From 20 December to 1 January the map's hero card says the feast is on and
 * that the first victory of each sitting brings a Healing Draught. These
 * checks stand the clock on Christmas Day and on the second of January, and
 * read the card on a phone.
 */
'use strict';

const card = (t) => t.ev(() => {
  UI.go('s-map');
  const h = document.getElementById('heroMidwinter');
  return { say: h ? h.innerText : null, n: document.querySelectorAll('#heroMidwinter').length, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'midwinter',
  title: 'Midwinter · the feast on the map card, and a draught on the first victory of a sitting',
  viewport: { width: 390, height: 844 },
  midwinter: true,
  async run(t) {
    await t.newKnight('Holly');
    await t.ev(() => { Game.s.cleared['0:0'] = 'A'; Game.s.stats.wins = 1; });
    await t.ev(() => { Midwinter.now = () => new Date(2026, 11, 25, 12); });
    let c = await card(t);
    t.ok('on Christmas Day the map card says the feast is on, once, on a phone',
      c.say === '❄️ The midwinter feast is on, until 1 January, 7 days to go: the first victory of each sitting brings a 🧪 Healing Draught.' && c.n === 1 && c.wide, JSON.stringify(c));
    const g = await t.ev(() => { const p0 = Game.s.items.potion || 0; const given = Midwinter.give(Game.s, true); return { given, more: (Game.s.items.potion || 0) - p0 }; });
    t.ok('and the first victory of a sitting puts one draught in the pack', g.given === 1 && g.more === 1, JSON.stringify(g));
    await t.ev(() => { Sitting.wins = 1; });
    c = await card(t);
    t.eq('after the sitting\'s first victory the card says its draught is in the pack', c.say, '❄️ The midwinter feast is on, until 1 January, 7 days to go: this sitting\'s 🧪 Healing Draught is in your pack, and the next sitting brings another.');
    await t.ev(() => { Sitting.wins = 0; });
    // on New Year's Day, the feast's last, the first victory brings two
    await t.ev(() => { Midwinter.now = () => new Date(2027, 0, 1, 12); });
    c = await card(t);
    t.eq('on New Year\'s Day the card says the first victory brings two draughts', c.say, '❄️ The midwinter feast is on, its last day, 1 January: the first victory of each sitting brings two 🧪 Healing Draughts, the last of the feast table.');
    const two = await t.ev(() => { const p0 = Game.s.items.potion || 0; const given = Midwinter.give(Game.s, true); return { given, more: (Game.s.items.potion || 0) - p0, line: Midwinter.line(given) }; });
    t.ok('and the victory puts two in the pack, and says the feast ends tonight', two.given === 2 && two.more === 2 && two.line.includes('The feast ends tonight.'), JSON.stringify(two));
    await t.ev(() => { Midwinter.now = () => new Date(2027, 0, 2, 12); });
    c = await card(t);
    t.eq('on the second of January the feast is over, and the card says nothing of it', c.say, null);
  }
};
