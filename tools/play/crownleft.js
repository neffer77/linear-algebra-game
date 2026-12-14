/* The crown within reach.
 *
 * A realm is crowned when every foe in it is beaten at S, but a first S said
 * nothing of what was left. These checks win real fights on a phone against
 * the Vale's first foe with the rest of the realm set, and read what the
 * victory card says. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign win on the Vale's first foe, with the realm's other clears set, at hp of 1000 as it falls. */
const win = async (t, hp, others, first) => {
  await t.ev(([hp, others, first]) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    for (let fi = 1; fi < REALMS[0].foes.length; fi++) { const v = others[fi - 1]; if (v === null) delete Game.s.cleared['0:' + fi]; else Game.s.cleared['0:' + fi] = v; }
    if (first === null) delete Game.s.cleared['0:0']; else Game.s.cleared['0:0'] = first;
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
  }, [hp, others, first]);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => {
    const el = document.getElementById('crownLeft'), r = el && el.getBoundingClientRect();
    return { grade: document.getElementById('gradeLet') && document.getElementById('gradeLet').dataset.grade,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, realm: REALMS[0].nm, foes: REALMS[0].foes.map(f => f.nm),
      fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
};

module.exports = {
  name: 'crownleft',
  title: "The crown within reach · a first S says which foes still stand between the realm and its crown",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    const n = await t.ev(() => REALMS[0].foes.length);
    t.ok('the Vale has foes enough to test', n >= 4, String(n));
    const allS = Array(n - 1).fill('S');
    // one foe left without an S: named
    let r = await win(t, 900, ['A', ...allS.slice(1)], 'A');
    t.ok('a first S with one foe left names it', r.grade === 'S' && r.line === `👑 One more S for the crown of ${r.realm}: ${r.foes[1]}.` && r.fits, JSON.stringify(r));
    // two left: both named
    r = await win(t, 900, ['A', null, ...allS.slice(2)], null);
    t.ok('two left are both named', r.grade === 'S' && r.line === `👑 Two more S for the crown of ${r.realm}: ${r.foes[1]} and ${r.foes[2]}.`, JSON.stringify(r));
    // many left: counted
    r = await win(t, 900, Array(n - 1).fill(true), null);
    t.ok('many left are counted', r.grade === 'S' && r.line === `👑 ${n - 1} more foes to beat at S for the crown of ${r.realm}.` && r.fits, JSON.stringify(r));
    // a win short of S, and a win on a foe already at S, say nothing
    r = await win(t, 300, Array(n - 1).fill(true), 'A');
    t.ok('a win at A says nothing of the crown', r.grade === 'A' && r.line === null, JSON.stringify(r));
    r = await win(t, 900, Array(n - 1).fill(true), 'S');
    t.ok('nor does an S on a foe already at S', r.grade === 'S' && r.line === null, JSON.stringify(r));
    // the win that crowns the realm leaves it to the banner
    r = await win(t, 900, allS, 'A');
    t.ok('the win that crowns the realm says nothing here', r.grade === 'S' && r.line === null, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
