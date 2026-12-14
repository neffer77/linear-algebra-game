/* Sir Corvin waits on the road.
 *
 * The rival's offer was a panel of its own under the victory card's way on,
 * apart from the scout, the wayfarer, the campfire, the peddler and the dicer
 * that share the road, so on a phone it sat below them all, past any that
 * were folded away. He now waits on the road with the rest, first among
 * them and never folded, still below the way on. These checks win real
 * fights on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign victory in the first realm, wounded, with a slip waiting and a wayfarer on the road. */
const win = async (t) => {
  await t.ev(() => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = 1000; Game.s.hp = 400; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false;
    Satchel.n = 0; Boon.open = false; Boon.held = null;
    Campfire.slips = [{ key: Battle.cur.key, diff: 1 }];
    window.__odds = Wayfarer.CHANCE; Wayfarer.CHANCE = 1;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1200);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { Wayfarer.CHANCE = window.__odds; if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
};
const road = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), r = $('rival');
  const before = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
  const others = ['scoutBox', 'wayfarer', 'camp', 'peddler', 'dicer'].map($).filter(Boolean);
  return { rival: !!r, folded: !!(r && r.closest('details')), afterWayOn: before($('nextGo'), r),
    first: others.length > 0 && others.every(o => before(r, o)), others: others.map(o => o.id),
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'rivalroad',
  title: 'Sir Corvin waits on the road · the duel is offered first among the meetings on the road, below the way on',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Game.s.cleared['0:' + Rival.fi(0)] = 'B';
    });
    await win(t);
    const r = await road(t);
    t.ok('the duel waits on the road with the others', r.rival && r.others.length >= 1, JSON.stringify(r));
    t.ok('first among them, never folded away', r.first && !r.folded, JSON.stringify(r));
    t.ok('below the way on, and it fits a phone', r.afterWayOn && r.wide, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); Campfire.slips = []; [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
