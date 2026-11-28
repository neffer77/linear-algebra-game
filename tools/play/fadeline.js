/* Fading, on a phone.
 *
 * The Fading card on the map named three slipped topics, each with what it
 * fell from, then "and 11 more", and on a phone that ran to three lines. The
 * deepest slip still says what it fell from; the two after it say only where
 * they stand now; the tag already counts them all, and the line stops at two.
 * These checks read the card at phone width with many
 * topics fading. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'fadeline',
  title: 'Fading on a phone · the deepest slip says what it fell from, the line stays two lines',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const card = await t.ev(() => {
      window.__fad = Mastery.fading;
      const ks = Object.keys(TOPIC_LABEL).filter(k => TOPIC_LABEL[k].length >= 14).slice(0, 14);
      ks.forEach((k, i) => { Game.s.topicStats[k] = { c: 5, w: 0, m: 0.9 - i * 0.02, seen: 5, last: 0, t: Date.now() - 40 * 864e5 }; });
      Mastery.fading = () => ks;
      UI.go('s-map');
      const n = document.getElementById('fadingNode'), dt = n && n.querySelector('.dt'), tag = n && n.querySelector('.nm .tag');
      const lh = dt ? parseFloat(getComputedStyle(dt).lineHeight) || 16 : 16;
      const out = { tag: tag ? tag.innerText.trim() : null, txt: dt ? dt.innerText : null, h: dt ? Math.round(dt.getBoundingClientRect().height) : 0, lh,
        first: TOPIC_LABEL[ks[0]], second: TOPIC_LABEL[ks[1]], third: TOPIC_LABEL[ks[2]], n: ks.length,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Mastery.fading = window.__fad;
      ks.forEach(k => { delete Game.s.topicStats[k]; });
      UI.go('s-map');
      return out;
    });
    await sleep(100);
    t.ok('the card names the first three', card.txt && card.txt.includes(card.first) && card.txt.includes(card.second)
      && card.txt.includes(card.third) && !/ more$/.test(card.txt.trim()), JSON.stringify(card));
    t.ok('and its tag counts them all', card.tag === `${card.n} topics`, JSON.stringify(card));
    t.ok('only the deepest slip says what it fell from', card.txt && (card.txt.match(/↓ from/g) || []).length === 1
      && card.txt.indexOf('↓ from') < card.txt.indexOf(card.second), JSON.stringify(card));
    t.ok('the line is two lines at most on a phone', card.h > 0 && card.h <= Math.ceil(card.lh * 2) + 2, JSON.stringify(card));
    t.ok('and the map does not scroll sideways', card.wide, 'the page scrolls sideways');
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
