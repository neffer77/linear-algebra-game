/* A find beside your gear.
 *
 * A chest's blade or coat says on its card what it adds over the piece worn.
 * One worse in every way is kept in the armoury and the better piece stays
 * on; any other is put on. These checks win real fights on a phone, once with
 * a fine blade and coat worn and once in the trainer's blade and tunic.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
const answer = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    // a first fight may open as a ladder; answer a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
// a clean win whose chest holds gear, then the chest as it opens
const win = async (t) => {
  await fight(t); await answer(t);
  await t.ev(() => {
    window.__rr = Loot.rollRarity; Loot.rollRarity = () => 'rare';
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    // a first fight may open as a ladder; answer a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  return t.ev(() => {
    Loot.rollRarity = window.__rr || Loot.rollRarity;
    const $ = id => document.getElementById(id), p = Chest.pending;
    return { on: $('chest').classList.contains('on'), vs: $('cVs') ? $('cVs').innerText : null, up: !!$('cVs') && $('cVs').classList.contains('up'),
      gear: p && p.gear ? p.gear.id : null, kind: p ? p.kind : null, nm: p ? p.nm : null,
      fits: $('chest').scrollWidth <= innerWidth + 1 && (!$('cVs') || $('cVs').getBoundingClientRect().right <= innerWidth) };
  });
};
const collect = async (t) => { await t.ev(() => document.getElementById('cbtn').click()); await sleep(400);
  return t.ev(() => ({ weapon: Game.s.weapon, armor: Game.s.armor, owned: Object.keys(Game.s.owned).sort().join() })); };

module.exports = {
  name: 'foundgear',
  title: 'A find beside your gear · a chest\'s blade or coat says what it adds, and a lesser one waits in the armoury',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = [Bounty.bump, Bounty.claim, Quarry.of]; Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; });

    // A fine blade and coat worn: the realm's chest can only hold less.
    await t.ev(() => { Object.assign(Game.s.owned, { w5: 1, a5: 1 }); Game.s.weapon = 'w5'; Game.s.armor = 'a5'; });
    let c = await win(t);
    t.ok('a chest of gear opens with a line beside the worn piece', c.on && !!c.gear && !!c.vs, JSON.stringify(c));
    const worn = c.kind === 'w' ? 'Eigenblade' : 'Laplace Bulwark';
    t.ok('a lesser find says it is worse than the piece worn', c.vs.includes('than your ' + worn) && !c.up, c.vs);
    t.ok('and that it is kept in the armoury, the better piece staying', c.vs.includes(`Kept in your armoury: your ${worn} stays ${c.kind === 'w' ? 'in hand' : 'on'}.`), c.vs);
    t.ok('the line fits a 360px phone', c.fits, JSON.stringify(c));
    let after = await collect(t);
    t.ok('collected, the better pieces are still worn', after.weapon === 'w5' && after.armor === 'a5', JSON.stringify(after));
    t.ok('and the find is the knight\'s, to put on from the Smithy', after.owned.split(',').includes(c.gear), JSON.stringify([c.gear, after]));

    // The trainer's blade and tunic: anything found is better, and put on.
    await t.ev(() => { Game.s.owned = { w0: 1, a0: 1 }; Game.s.weapon = 'w0'; Game.s.armor = 'a0'; });
    c = await win(t);
    const was = c.kind === 'w' ? 'Rusted Trainer' : 'Peasant Tunic';
    t.ok('a better find says what it adds over the piece worn', c.on && !!c.vs && c.vs.startsWith('+') && c.vs.includes('over your ' + was) && c.up, JSON.stringify(c));
    t.ok('and that it is put on', c.vs.endsWith('Equipped.'), c.vs);
    t.ok('and fits the phone', c.fits);
    after = await collect(t);
    t.ok('collected, the find is worn', (c.kind === 'w' ? after.weapon : after.armor) === c.gear, JSON.stringify([c, after]));

    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys);
  }
};
