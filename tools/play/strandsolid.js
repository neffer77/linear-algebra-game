/* Each strand is a set to finish.
 *
 * A strand in the yard with nothing needing work said only how many topics
 * it held. Now it counts how much of it is solid ("3 of 11 solid"), and once
 * every topic is, says "✓ all solid" in green. Weak work still comes first,
 * and a topic that slips comes off the count. These checks run on a phone.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'strandsolid',
  title: 'Each strand is a set to finish · the yard counts what is solid',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const badge = (arg) => t.ev(([n, m]) => {
      const ks = STRANDS[0][1];
      Game.s.topicStats = {};
      ks.forEach((k, i) => { if (i < n) Game.s.topicStats[k] = { c: 9, w: 0, m, seen: 9, last: 0, t: Date.now() }; });
      UI.go('s-train'); Train.renderPick();
      const b = document.querySelector('#trainPick details.strand .sbadge'), r = b.getBoundingClientRect();
      return { text: b.innerText.trim(), done: b.classList.contains('done'), warn: b.classList.contains('warn'), n: ks.length,
        fits: r.right <= innerWidth, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    let b = await badge([0, 0]);
    t.ok('a strand never met says how many topics it holds', b.text === `${b.n} topics` && !b.done && !b.warn, JSON.stringify(b));
    b = await badge([3, 0.95]);
    t.ok('three solid are counted', b.text === `3 of ${b.n} solid` && !b.done && b.fits && b.wide, JSON.stringify(b));
    b = await badge([99, 0.95]);
    t.ok('a whole strand solid says so in green', b.text === '✓ all solid' && b.done, JSON.stringify(b));
    b = await badge([99, 0.3]);
    t.ok('weak work still comes first', b.warn && /need work$/.test(b.text), JSON.stringify(b));
    await t.ev(() => { Game.s.topicStats = {}; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
