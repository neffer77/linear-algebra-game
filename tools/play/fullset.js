/* The full set.
 *
 * With all but one of the twists felled this sitting, these checks win an
 * elite with the last on a phone and read the card's line and the find,
 * which is epic at the least; then win the last again and read that the
 * card says nothing and the find is not raised by the set. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = (t, elite) => t.ev(async (elite) => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Game.s.cleared['0:0'] = 'B';
  const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = elite || null;
  window.__rolls = [];
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Battle.lesson = null; Battle.rite = null;
  Game.s.maxHp = Game.s.hp = 1000;
}, elite);
const finish = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  const r = await t.ev(() => { const e = document.getElementById('twistLine'), b = e && e.getBoundingClientRect();
    return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1, rolls: window.__rolls }; });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b && document.getElementById('chest').classList.contains('on')) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return r;
};

module.exports = {
  name: 'fullset',
  title: 'The full set · the last of the thirty-eight twists felled this sitting drops an epic find at the least',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.claim, Quarry.of, Loot.roll]; Bounty.claim = () => {}; Quarry.of = () => null;
      const roll = Loot.roll;
      Loot.roll = function (ctx) { const d = roll.apply(this, arguments); window.__rolls.push({ fullset: !!ctx.fullset, rar: d.rar }); return d; };
      Sitting.twists = Elite.ORDER.filter(k => k !== 'cunning');
    });
    await win(t, 'cunning');
    let r = await finish(t);
    t.ok('the last twist says the full set on the card, on a phone', r.text === '⭐ Every twist felled this sitting, all 38: the last was 🎭 Cunning. The full set: an epic find at the least.' && r.fits && r.wide, JSON.stringify(r));
    t.ok('and drops an epic find at the least', r.rolls.length === 1 && r.rolls[0].fullset && ['epic', 'legendary'].includes(r.rolls[0].rar), JSON.stringify(r.rolls));
    await win(t, 'cunning');
    r = await finish(t);
    t.ok('the same twist again finishes nothing', r.text === null && r.rolls.length === 1 && !r.rolls[0].fullset, JSON.stringify(r));
    await t.ev(() => { [Bounty.claim, Quarry.of, Loot.roll] = window.__keep; Sitting.twists = []; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
