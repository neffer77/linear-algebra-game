/* A hunt for comebacks.
 *
 * The bounty board can ask for campaign fights won from a quarter of the
 * knight's health or less. These checks put one for two on the board, read its
 * row on a phone's map and where it points, then fight: the line under the
 * scene says nothing of it while the knight is well, and says what a win is
 * worth to it once the comeback is earned; a comeback won moves it, a win in
 * good health leaves it, and a second comeback pays it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const hunt = t => t.ev(() => { const b = Game.s.bounties.find(x => x.id === 'back' && x.gold === 300); return b ? b.p : null; });
const line = t => t.ev(() => document.getElementById('comboTxt').textContent);
// a campaign fight begun, at full health or brought low
const begin = (t, low) => t.ev(low => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  window.__odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
  Battle.begin(0, 0); Elite.CHANCE = window.__odds;
  Battle.beastLeft = 0; Battle.wardUp = false;
  Game.s.maxHp = 400; Game.s.hp = low ? 90 : 400; Comeback.note(Battle); Battle.updateBars();
}, low);
// one right answer that ends the fight, then back to the map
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
  name: 'comebackhunt',
  title: 'A hunt for comebacks · the board can ask for fights won from a quarter of your health or less',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      Game.s.bounties = [{ id: 'back', n: 2, p: 0, gold: 300 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="back"]');
      return { row: el ? el.textContent.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        rolls: BOUNTY_KINDS.find(k => k.id === 'back').when(), last: BOUNTY_KINDS[BOUNTY_KINDS.length - 1].id, at: BOUNTY_KINDS.findIndex(k => k.id === 'back') };
    });
    t.ok('the board names the hunt, on a phone', !!map.row && map.row.includes('Win 2 fights from a quarter of your health or less') && map.wide, JSON.stringify(map));
    t.ok('and it can be rolled once a foe is beaten, kept last for the save code', map.rolls === true && map.last === 'back' && map.at === 13, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says what a comeback is', !!w && w.ic === '💪' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('A win counts once the fight has brought your health to a quarter or less'), JSON.stringify(w));

    await t.ev(() => {
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__adj = Mastery.adjustDiff; Mastery.adjustDiff = (k, b) => Math.min(Math.max(b, 1), 3);
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      window.__gild = Gild.roll; Gild.roll = () => false;
    });
    await begin(t, false);
    t.ok('in good health the line under the scene says nothing of the hunt', !(await line(t)).includes('📜 a win here'), await line(t));
    await t.ev(() => { Game.s.hp = 90; Comeback.note(Battle); Battle.updateBars(); });
    const fit = await t.ev(() => { const el = document.getElementById('comboTxt'), b = el.getBoundingClientRect();
      return b.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    t.ok('brought to a quarter, it says what a win is worth to the hunt, beside the comeback, on a phone',
      (await line(t)).includes('💪 comeback +25%  ·  📜 a win here makes 1 of 2') && fit, await line(t));
    await win(t);
    t.eq('a comeback won moves the hunt', await hunt(t), 1);

    await begin(t, false);
    await win(t);
    t.eq('a win in good health leaves it', await hunt(t), 1);

    await begin(t, true);
    t.ok('one short, the line says the win pays it', (await line(t)).includes('💪 comeback +25%  ·  📜 a win here pays 🪙 300'), await line(t));
    const gold = await t.ev(() => Game.s.gold);
    await win(t);
    const after = await t.ev(() => ({ gold: Game.s.gold, left: Game.s.bounties.filter(b => b.id === 'back' && b.p > 0).length }));
    t.ok('a second comeback pays the hunt', after.left === 0 && after.gold >= gold + 300, JSON.stringify(after) + ' from ' + gold);
    await t.ev(() => { Mastery.pick = window.__pick; Mastery.adjustDiff = window.__adj; OldRiddle.roll = window.__old; Gild.roll = window.__gild; });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
