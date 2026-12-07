/* A hunt for bare wins.
 *
 * The bounty board can ask for fights won with no item spent. These checks
 * put one for two on the board, read its row on a phone's map and where it
 * points, then fight: the fight's bar says no item is spent and what a win
 * makes of the hunt; a draught drunk dims it, and that win leaves the hunt;
 * a bare win moves it and a second pays it; and with no hunt standing the bar
 * says nothing of it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const hunt = t => t.ev(() => { const b = Game.s.bounties.find(x => x.id === 'bare' && x.gold === 140); return b ? b.p : null; });
const chip = t => t.ev(() => { const el = document.querySelector('#powerbar [data-pw="bare"]'); return el ? el.textContent : null; });
// a campaign fight begun at full health, with a draught and an insight carried
const begin = t => t.ev(() => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  window.__odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
  Game.s.items.potion = 1; Game.s.items.insight = 1;
  Battle.begin(0, 0); Elite.CHANCE = window.__odds;
  Battle.beastLeft = 0; Battle.wardUp = false;
  Game.s.maxHp = 400; Game.s.hp = 400; Battle.updateBars(); Battle.renderPowers();
});
// one right answer that ends the fight, its explanation passed, then back to the map
const win = async t => {
  await t.ev(() => {
    const fh = Combat.foeHit; Combat.foeHit = () => 1;
    window.__quarry = Quarry.of; Quarry.of = () => null;
    // a plain riddle, not a ladder's first rung, so one right answer is the last blow
    Battle.lesson = null; Battle.rite = null; Battle.renderStep();
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = 1; Battle.answered = false;
    Battle.answer(null, Battle.step().a);
    Combat.foeHit = fh;
  });
  // the blow lands, then the riddle's explanation waits for its continue button
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => {
    Quarry.of = window.__quarry; Game.s.maxHp = Game.s.hp = 400;
    const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close();
  });
  await sleep(300);
  await t.ev(() => UI.go('s-map'));
  await sleep(150);
};

module.exports = {
  name: 'barehunt',
  title: 'A hunt for bare wins · the board can ask for fights won with no item spent',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Bryn');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true; Game.s.items.potion = 1;
      Game.s.bounties = [{ id: 'bare', n: 2, p: 0, gold: 140 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="bare"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'bare').when(), last: BOUNTY_KINDS[BOUNTY_KINDS.length - 1].id, at: BOUNTY_KINDS.findIndex(k => k.id === 'bare') };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Win 2 fights without spending an item') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a foe is beaten and an item is carried, kept last for the save code', map.rolls === true && map.last === 'bare' && map.at === 14, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says what counts', !!w && w.ic === '✋' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('A win counts when no draught, insight, rune or feather was spent in it'), JSON.stringify(w));

    await t.ev(() => {
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__adj = Mastery.adjustDiff; Mastery.adjustDiff = (k, b) => Math.min(Math.max(b, 1), 3);
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      window.__gild = Gild.roll; Gild.roll = () => false;
    });
    await begin(t);
    const fit = await t.ev(() => { const el = document.querySelector('#powerbar [data-pw="bare"]'); if (!el) return false; const b = el.getBoundingClientRect();
      return b.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    t.ok('the fight\'s bar says no item is spent and what a win makes of the hunt, on a phone', (await chip(t)) === '✋ No item spent · a win makes 1 of 2' && fit, await chip(t));
    await t.ev(() => { Game.s.hp = 300; Battle.usePotion(); });
    t.eq('a draught drunk dims it', await chip(t), '✋ An item spent · this win will not count');
    await win(t);
    t.eq('and that win leaves the hunt', await hunt(t), 0);

    await begin(t);
    t.eq('a new fight starts bare again', await chip(t), '✋ No item spent · a win makes 1 of 2');
    await win(t);
    t.eq('a bare win moves the hunt', await hunt(t), 1);

    await begin(t);
    t.eq('one short, the bar says the next win makes it', await chip(t), '✋ No item spent · a win makes 2 of 2');
    const gold = await t.ev(() => Game.s.gold);
    await win(t);
    const after = await t.ev(() => ({ gold: Game.s.gold, left: Game.s.bounties.filter(b => b.id === 'bare' && b.p > 0).length }));
    t.ok('a second bare win pays the hunt', after.left === 0 && after.gold >= gold + 140, JSON.stringify(after) + ' from ' + gold);

    await t.ev(() => { Game.s.bounties = Game.s.bounties.filter(b => b.id !== 'bare'); });
    await begin(t);
    t.eq('with no hunt standing the bar says nothing of it', await chip(t), null);
    await win(t);
    await t.ev(() => { Mastery.pick = window.__pick; Mastery.adjustDiff = window.__adj; OldRiddle.roll = window.__old; Gild.roll = window.__gild; });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
