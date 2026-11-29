/* A bounty paid in the middle of a fight.
 *
 * The banner that pays a bounty said only "+35 gold", and the callout queue
 * dropped the oldest when three were waiting, so a purse paid on a perfect
 * strike, between other callouts, could pass without being seen at all. The
 * banner now names the bounty, and is kept while stale callouts go first.
 * These checks crowd the queue around a claim in a real fight and watch what
 * is shown. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bountybanner',
  title: 'A bounty paid mid-fight · its banner names it, and is not crowded out',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const before = await t.ev(() => {
      Battle.begin(0, 0);
      window.__seen = [];
      const el = document.getElementById('bigBanner');
      window.__mo = new MutationObserver(() => { const b = el.querySelector('.bt'), s = el.querySelector('.bs'); if (b) window.__seen.push(b.innerText + ' | ' + (s ? s.innerText : '')); });
      window.__mo.observe(el, { childList: true, subtree: true });
      Game.s.bounties = [{ id: 'solve', n: 5, p: 4, gold: 35 }];
      const gold = Game.s.gold;
      Celebrate.banner('ONE', 'a'); Celebrate.banner('TWO', 'b');
      Bounty.bump('solve', 1);
      Celebrate.banner('THREE', 'c'); Celebrate.banner('FOUR', 'd'); Celebrate.banner('FIVE', 'e');
      return { gold };
    });
    await sleep(6000);
    const r = await t.ev(() => { window.__mo.disconnect(); const out = { seen: window.__seen.slice(), gold: Game.s.gold, left: Game.s.bounties.filter(b => b.id === 'solve' && b.p > 0).length }; Battle.flee(); return out; });
    /* A claimed bounty leaves the board and a fresh one is rolled in its
       place, which can be another riddle bounty; that one starts untouched,
       so only a riddle bounty with progress on it would be the old one. */
    const shown = [...new Set(r.seen)];
    t.ok('the bounty\'s banner is shown, though five callouts crowd it', shown.some(x => x.startsWith('BOUNTY CLAIMED')), JSON.stringify(shown));
    t.ok('and it names what was done', shown.includes('BOUNTY CLAIMED | Solve 5 riddles · +35 gold'), JSON.stringify(shown));
    t.ok('the newest callout still shows', shown.some(x => x.startsWith('FIVE')), JSON.stringify(shown));
    t.ok('the purse is paid once', r.gold === before.gold + 35 && r.left === 0, JSON.stringify({ before, r }));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
