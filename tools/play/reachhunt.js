/* A hunt for reaches.
 *
 * The bounty board can ask for riddles reached a step higher and answered
 * right. These checks put one for two on the board, read its row on a phone's
 * map and where it points, then fight: the reach button says how far the hunt
 * has come, a reach answered right moves it, a reach missed and a plain riddle
 * answered right leave it where it was, and a second reach answered right pays
 * it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const chip = t => t.ev(() => { const c = document.getElementById('reachChip'); return c ? c.textContent : null; });
const hunt = t => t.ev(() => { const b = Game.s.bounties.find(x => x.id === 'reach' && x.gold === 160); return b ? b.p : null; });
// one answer, right or not, that leaves both standing unless it is the win
const answer = async (t, right, win) => {
  await t.ev(([right, win]) => {
    const fh = Combat.foeHit; Combat.foeHit = () => 1;
    if (win) { window.__quarry = Quarry.of; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = win ? 1 : 1e6;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.foeHit = fh;
  }, [right, win]);
  await sleep(win ? 1400 : 900);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const reach = async t => { await t.ev(() => document.getElementById('reachGo').click()); await sleep(300); };

module.exports = {
  name: 'reachhunt',
  title: 'A hunt for reaches · the board can ask for riddles reached a step higher and answered right',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      Game.s.bounties = [{ id: 'reach', n: 2, p: 0, gold: 160 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="reach"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'reach').when(), at: BOUNTY_KINDS.findIndex(k => k.id === 'reach') };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Reach a step higher and answer 2 right') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a foe is beaten, kept thirteenth for the save code', map.rolls === true && map.at === 12, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says what a reach is', !!w && w.ic === '⬆️' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('A campaign riddle below the hardest can be swapped for one a step harder'), JSON.stringify(w));

    await t.ev(() => {
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__adj = Mastery.adjustDiff; Mastery.adjustDiff = (k, b) => Math.min(Math.max(b, 1), 3);
      window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      window.__gild = Gild.roll; Gild.roll = () => false;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const fit = await t.ev(() => { const c = document.getElementById('reachChip'), b = c && c.getBoundingClientRect();
      return !!c && b.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    t.ok('the reach button says how far the hunt has come, on a phone', await chip(t) === '🎯 0 of 2 for a bounty' && fit, String(await chip(t)));
    await reach(t);
    t.ok('and the reached riddle says it too', await chip(t) === '🎯 0 of 2 for a bounty' && await t.ev(() => !!document.querySelector('#reachNote #reachChip')));
    await answer(t, true);
    t.eq('a reach answered right moves the hunt', await hunt(t), 1);
    t.eq('and the next riddle\'s button says so', await chip(t), '🎯 1 of 2 for a bounty');
    await reach(t);
    await answer(t, false);
    t.eq('a reach missed leaves it', await hunt(t), 1);
    await answer(t, true);
    t.eq('and so does a plain riddle answered right', await hunt(t), 1);
    const gold = await t.ev(() => Game.s.gold);
    await reach(t);
    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(1800);
    const after = await t.ev(() => ({ gold: Game.s.gold, left: Game.s.bounties.filter(b => b.id === 'reach' && b.p > 0).length }));
    t.ok('a second reach answered right pays the hunt', after.left === 0 && after.gold >= gold + 160, JSON.stringify(after) + ' from ' + gold);
    await t.ev(() => { Mastery.pick = window.__pick; Mastery.adjustDiff = window.__adj; OldRiddle.roll = window.__old; Gild.roll = window.__gild; Quarry.of = window.__quarry; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
