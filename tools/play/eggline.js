/* The egg's next step, on the victory card.
 *
 * The egg's count sat only on the streak line in a fight, so a victory said
 * nothing of how near it was to hatching. The victory card now says how many
 * more right answers hatch it, or, once hatched, grow the familiar, and says
 * nothing once it is grown. These checks win real fights on a phone. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won by one right answer, with the egg at n before it. */
const win = async (t, n, kind) => {
  await t.ev(({ n, kind }) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
    Familiar.n = n; Familiar.kind = kind == null ? null : Familiar.KINDS[kind];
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
  }, { n, kind });
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(600);
  const out = await t.ev(() => {
    const el = document.getElementById('eggLine'), r = el && el.getBoundingClientRect();
    return { screen: document.querySelector('.screen.on').id, n: Familiar.n,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return out;
};

module.exports = {
  name: 'eggline',
  familiar: true,
  title: "The egg's next step · the victory card says how many more right answers hatch the egg, or grow the familiar",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    let r = await win(t, 7, null);
    t.ok('a win with the egg at eight says twelve more hatch it', r.n === 8 && r.line === '🥚 The egg stirs: 12 more right answers in a fight hatch a companion for this sitting.' && r.fits, JSON.stringify(r));
    r = await win(t, 18, null);
    t.ok('one short says so, in the singular', r.n === 19 && r.line === '🥚 The egg stirs: 1 more right answer in a fight hatches a companion for this sitting.', JSON.stringify(r));
    r = await win(t, 30, 0);
    t.ok('a hatched familiar says how far to grown', r.n === 31 && r.line === '🦉 Your owl is growing: 29 more right answers and it mends twice as much.' && r.fits, JSON.stringify(r));
    r = await win(t, 70, 0);
    t.ok('a grown familiar says nothing more', r.n === 71 && r.line === null, JSON.stringify(r));
    await t.ev(() => { Familiar.n = 0; Familiar.kind = null; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
