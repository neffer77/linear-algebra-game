/* Elites, in the sitting's tally.
 *
 * The map's tally of this sitting counts the elites felled, once there is one,
 * and beside them how many of the thirty-eight twists have fallen.
 * These checks win a plain rematch and then an elite on a phone, and read the
 * tally after each. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = (t, elite) => t.ev(async (elite) => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Game.s.cleared['0:0'] = 'B';
  const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = elite || null;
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
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b && document.getElementById('chest').classList.contains('on')) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
};
const tally = (t) => t.ev(() => { UI.go('s-map'); UI.renderMap(); const e = document.getElementById('sittingTally'), b = e && e.getBoundingClientRect();
  return { text: e ? e.innerText : '', fits: !!e && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });

module.exports = {
  name: 'sittingelite',
  title: 'Elites, in the sitting\'s tally · the map counts the elites felled this sitting',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; });
    await win(t, null); await finish(t);
    let r = await tally(t);
    t.ok('a plain rematch counts no elite', r.text.includes('1 victory') && !r.text.includes('⭐'), JSON.stringify(r));
    await win(t, 'swift');
    t.eq('the next fight is an elite', await t.ev(() => Battle.foe.elite), 'swift');
    await finish(t);
    r = await tally(t);
    t.ok('an elite felled is counted', r.text.includes('2 victories') && r.text.includes('⭐ 1 elite, 1 of 38 twists ·'), JSON.stringify(r));
    t.ok('the tally fits the phone', r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => { [Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
