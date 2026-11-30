/* Gear for the rematch.
 *
 * A fall with gold to spare names the next blade or coat the purse can buy,
 * with what it adds over the piece worn, and a way to the Smithy. These
 * checks fall for real on a phone, once rich and once poor, and buy the
 * piece named to see it is the one the Smithy sells. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t, gold) => {
  await t.ev(gold => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.gold = gold; Battle.combo = 0; Game.s.hp = 1; Battle.winded = true; Battle.updateBars();
    // a real miss lets the foe's blow land and fell the knight
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false;
    // a first fight may open as a ladder; miss a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct !== '1');
    if (b) b.click(); else Battle.answer(null, '__wrong__');
  }, gold);
  // the fall comes when the knight reads on past the miss
  await sleep(300);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('rematchGear'), x = Bounty.nextUnlock();
    return { text: e ? e.textContent.trim() : null, over: Battle.over, gold: Game.s.gold, next: x && { id: x.id, nm: x.nm, cost: x.cost },
      fits: !e || e.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1,
      btn: !!document.getElementById('rematchShop') };
  });
};

module.exports = {
  name: 'rematch',
  title: 'Gear for the rematch · a fall with gold to spare names the next piece the purse buys',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const rich = await fall(t, 5000);
    t.ok('a rich fall names the next piece the purse buys, its price and what it adds',
      rich.over === 'lose' && rich.next && rich.gold >= rich.next.cost && rich.text && rich.text.startsWith(`⚒️ For the rematch, your purse buys the ${rich.next.nm} for 🪙 ${rich.next.cost}: +`), JSON.stringify(rich));
    t.ok('with a way to the Smithy', rich.btn, JSON.stringify(rich));
    t.ok('it fits a 360px phone', rich.fits && rich.wide, JSON.stringify(rich));
    await t.ev(() => document.getElementById('rematchShop').click());
    await sleep(300);
    t.eq('the way leads to the Smithy', await t.screen(), 's-shop');
    const poor = await fall(t, 0);
    t.ok('a poor fall names nothing', poor.over === 'lose' && poor.text === null && !poor.btn, JSON.stringify(poor));
    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
