/* The next letter, on the victory card.
 *
 * A letter from home comes with every tenth victory, a draught tucked
 * inside, and only the Saga page said when. A victory a win or two short of
 * the next one now says so on the victory card, and the victory that brings
 * it shows the letter instead. These checks win real fights on a phone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won by one right answer, with the knight's victories at w before it. */
const win = async (t, w) => {
  await t.ev((w) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
    Game.s.stats.wins = w;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false; Battle.lesson = null; Battle.rite = null;
    WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.step().a);
    Combat.strike = cs;
  }, w);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(600);
  const out = await t.ev(() => {
    const el = document.getElementById('letterSoon'), r = el && el.getBoundingClientRect();
    return { screen: document.querySelector('.screen.on').id, wins: Game.s.stats.wins,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, letter: !!document.getElementById('letterCard'),
      fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return out;
};

module.exports = {
  name: 'lettersoon',
  letters: true,
  title: 'The next letter · a victory a win or two short of a letter from home says so',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    let r = await win(t, 7);
    t.ok('the eighth victory says the letter comes after next', r.screen === 's-result' && r.wins === 8 && r.line === '✉️ A letter from home comes with your victory after next, a draught tucked inside.' && r.fits, JSON.stringify(r));
    r = await win(t, 8);
    t.ok('the ninth says it comes with the next', r.wins === 9 && r.line === '✉️ A letter from home comes with your next victory, a draught tucked inside.' && !r.letter, JSON.stringify(r));
    r = await win(t, 9);
    t.ok('the tenth brings the letter and says nothing of the next', r.wins === 10 && r.letter && r.line === null, JSON.stringify(r));
    r = await win(t, 13);
    t.ok('a victory further off says nothing', r.wins === 14 && r.line === null && !r.letter, JSON.stringify(r));
    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
