/* The workshop index counts what is solid.
 *
 * The Tome's index of workshops coloured each chip green when every topic it
 * covers was solid, but a knight had to count the greens. Now one line under
 * it says how many are solid of how many, and how many have a topic to work
 * on. These checks run on a phone. Nothing new is saved.
 */
'use strict';

const look = t => t.ev(() => {
  UI.go('s-tome');
  const e = document.getElementById('wsTally'), chips = [...document.querySelectorAll('#wsIndex .wiChip')];
  return { text: e ? e.innerText.trim() : null, n: chips.length, solid: chips.filter(b => b.dataset.state === 'solid').length,
           weak: chips.filter(b => b.dataset.state === 'weak').length, right: e ? e.getBoundingClientRect().right : 0,
           vw: innerWidth, w: document.documentElement.scrollWidth };
});

module.exports = {
  name: 'wstally',
  title: 'The workshop index counts what is solid · one set to finish',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let p = await look(t);
    t.ok('a new knight sees no count', p.text === null && p.n > 10, JSON.stringify(p));
    await t.ev(() => { ['secondDeriv', 'inflection'].forEach(k => { Game.s.topicStats[k] = { c: 9, w: 0, m: 0.95, seen: 5, last: 0, t: Date.now() }; }); });
    p = await look(t);
    t.ok('a workshop made solid is counted', p.solid >= 1 && p.text === `✓ ${p.solid} of ${p.n} solid`, JSON.stringify(p));
    t.ok('it fits a phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { Game.s.topicStats.dot = { c: 1, w: 4, m: 0.3, seen: 5, last: 0, t: Date.now() }; });
    p = await look(t);
    t.ok('one with a weak topic is counted apart', p.weak >= 1 && p.text === `✓ ${p.solid} of ${p.n} solid · ${p.weak} with a topic to work on`, JSON.stringify(p));
    await t.ev(() => { ['secondDeriv', 'inflection', 'dot'].forEach(k => delete Game.s.topicStats[k]); UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
