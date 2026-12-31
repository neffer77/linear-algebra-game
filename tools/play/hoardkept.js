/* The hunt, kept.
 *
 * The treasure map's scraps and its mark are kept on the save, so a new
 * sitting finds a map half found; every hoard dug is counted all told and
 * said with its number. These checks start a knight with two scraps kept,
 * win real fights on a phone to make the map whole and dig the hoard.
 */
'use strict';

const { sleep } = require('./harness');

const prep = (t) => t.ev(() => {
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
const answer = async (t, last) => {
  await t.ev(last => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = last ? 1 : 1e6;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, last).catch(() => {});
  await sleep(1200);
  await t.ev(() => { Game.s.maxHp = Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const finish = async (t) => {
  await answer(t, false); await answer(t, true);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
};
const fight = async (t, fi) => {
  await t.ev(fi => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    window.__toasts = [];
    Battle.begin(0, fi);
    Elite.CHANCE = odds;
  }, fi);
  await prep(t);
};
module.exports = {
  name: 'hoardkept',
  title: 'The hunt, kept · a map half found waits for the next sitting, and the hoards are counted',
  viewport: { width: 390, height: 844 },
  hoardkept: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Game.s.cleared['0:0'] = 'A'; Game.s.treasure = { n: 2, at: null }; Game.save();
      Treasure.n = 0; Treasure.at = null; Treasure.loaded = false;   // as a new sitting finds it
    });
    await fight(t, 0); await finish(t);
    const w = await t.ev(() => ({ whole: (document.getElementById('treasureWhole') || {}).textContent || '', kept: Game.s.treasure }));
    t.ok('the two scraps kept and one more make the map whole', /The map is whole! X marks/.test(w.whole), JSON.stringify(w));
    t.ok('and the mark is kept on the save', w.kept && w.kept.n === 3 && w.kept.at === 0, JSON.stringify(w.kept));
    await fight(t, 0); await finish(t);
    const d = await t.ev(() => ({ won: (document.getElementById('treasureWon') || {}).textContent || '', hoards: Game.s.hoards, kept: Game.s.treasure, wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }));
    t.ok('the hoard dug is counted all told', /you dig up the hoard of .*Hoard 1 all told\./.test(d.won) && d.hoards === 1, JSON.stringify(d));
    t.ok('and the map starts again on the save', d.kept && d.kept.n === 0 && d.kept.at === null, JSON.stringify(d.kept));
    t.ok('it fits a phone', d.wide);
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
  },
};
