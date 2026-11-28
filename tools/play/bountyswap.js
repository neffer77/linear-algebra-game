/* Swapping a bounty, on a phone.
 *
 * A bounty the knight does not fancy can be swapped for another kind, for a
 * small share of its purse, as long as no progress has been made on it. The
 * swap is a small button on the row, and tapping it does not also start the
 * fight the row points at. These checks set a known board on a phone, swap
 * one, and try to swap one with progress and one without the gold.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bountyswap',
  title: 'Swapping a bounty · an untouched one, for a share of its purse, without starting a fight',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      Game.s.gold = 500;
      Game.s.bounties = [{ id: 'wins', n: 3, p: 0, gold: 210 }, { id: 'crit', n: 6, p: 2, gold: 192 }, { id: 'solve', n: 20, p: 0, gold: 140 }];
      UI.go('s-map');
      const btn = i => document.querySelector(`#mapList .breroll[data-reroll="${i}"]`);
      const out = { btns: [0, 1, 2].map(i => btn(i) ? btn(i).innerText.trim() : null) };
      const b0 = btn(0).getBoundingClientRect();
      out.tall = Math.round(b0.height);
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      btn(0).click();
      out.screen = document.querySelector('.screen.on').id;
      out.after = { gold: Game.s.gold, first: Game.s.bounties[0].id, kinds: Game.s.bounties.map(b => b.id) };
      out.toast = [...document.querySelectorAll('.toast')].map(x => x.innerText).join(' / ');
      out.touched = Bounty.reroll(1);
      Game.s.gold = 5;
      out.poor = Bounty.reroll(2);
      out.poorKind = Game.s.bounties[2].id;
      return out;
    });
    await sleep(100);
    t.ok('untouched bounties offer a swap with its price, one with progress does not', r.btns[0] === '🎲 30' && r.btns[1] === null && r.btns[2] === '🎲 20', JSON.stringify(r.btns));
    t.ok('the swap button is big enough to tap', r.tall >= 22, JSON.stringify(r));
    t.ok('and the row still fits a phone', r.wide, 'the page scrolls sideways');
    t.ok('tapping it swaps the bounty and stays on the map', r.screen === 's-map' && r.after.first !== 'wins' && new Set(r.after.kinds).size === 3, JSON.stringify(r));
    t.ok('it costs the price shown', r.after.gold === 470, JSON.stringify(r.after));
    t.ok('and says what came instead', /New bounty:/.test(r.toast), r.toast);
    t.ok('a bounty with progress cannot be swapped', r.touched === false, JSON.stringify(r));
    t.ok('nor one without the gold for it', r.poor === false && r.poorKind === 'solve', JSON.stringify(r));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
