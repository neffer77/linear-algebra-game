/* What an S here still pays.
 *
 * A win short of S said which mark the next grade wanted and nothing of what
 * the top grade paid. Now the grade card says what the foe's first S still
 * pays, until it is won. These checks win real fights on a phone. Nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won by one right answer, with the knight at hp of 1000 as it falls. */
const win = async (t, hp) => {
  await t.ev((hp) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = 1000; Game.s.hp = hp;
    Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false; Battle.lesson = null; Battle.rite = null;
    WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = 1;
    Battle.runBest = 6; Battle.missed = 0;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answer(null, Battle.step().a);
    Combat.strike = cs;
  }, hp);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => {
    const el = document.getElementById('gradeSPay'), r = el && el.getBoundingClientRect();
    return { grade: document.getElementById('gradeLet') && document.getElementById('gradeLet').dataset.grade,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, gold: REALMS[0].foes[0].gold,
      fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
};

module.exports = {
  name: 'gradespay',
  title: 'What an S here still pays · a win short of S says what the foe\'s first S pays',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    let r = await win(t, 300);
    t.ok('a win short of S says what the first S still pays', r.grade === 'A' && r.line === `⭐ Your first S on this foe still pays 🪙 ${r.gold}.` && r.fits, JSON.stringify(r));
    r = await win(t, 900);
    t.ok('a win at S says nothing of it', r.grade === 'S' && r.line === null, JSON.stringify(r));
    r = await win(t, 300);
    t.ok('nor does a win on a foe already at S', r.grade === 'A' && r.line === null, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
