/* A new bounty, marked.
 *
 * When a bounty is paid, the one that takes its place is marked new on the
 * map until it is first moved. These checks put a board on a phone's map,
 * read no mark, pay one bounty, read the mark on its replacement alone, move
 * that one and read the mark gone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bnew',
  title: 'A new bounty, marked · the one that takes a paid bounty\'s place says ✨ new on the map',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => ({
      rows: [...document.querySelectorAll('.bounty')].map(r => ({ id: r.dataset.bounty, mark: r.querySelector('.bnew') ? r.querySelector('.bnew').textContent.trim() : '' })),
      wide: document.documentElement.scrollWidth <= innerWidth + 1,
    }));
    await t.ev(() => {
      Game.s.bounties = [{ id: 'wins', p: 1, n: 2, gold: 140 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'solve', p: 3, n: 20, gold: 140 }];
      UI.go('s-map');
    });
    await sleep(300);
    const before = await read();
    t.ok('no mark on a board as it stands', before.rows.length === 3 && before.rows.every(r => !r.mark), JSON.stringify(before));
    await t.ev(() => { Bounty.bump('wins', 1); UI.go('s-map'); });
    await sleep(300);
    const after = await read(), marked = after.rows.filter(r => r.mark);
    // the replacement may be another win bounty: it is the one rolled, not its kind, that is new
    const kept = ['crit', 'solve'].map(id => after.rows.find(r => r.id === id));
    t.ok('the paid one is gone and its replacement says new, on a phone', after.rows.length === 3 && kept.every(r => r && !r.mark)
      && marked.length === 1 && marked[0].mark === '✨ new' && after.wide && await t.ev(() => !Game.s.bounties.some(b => b.id === 'wins' && b.p === 1)), JSON.stringify(after));
    await t.ev(() => { Game.s.bounties.find(b => b.p === 0 && Bounty.fresh.has(b)).p = 1; UI.go('s-map'); });
    await sleep(300);
    t.ok('moved once, the mark goes', (await read()).rows.every(r => !r.mark), 'still marked');
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
