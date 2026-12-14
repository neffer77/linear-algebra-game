/* The duel, reckoned.
 *
 * Sir Corvin's challenge on the victory card used to give only his taunt and
 * "double gold". These checks beat the Vale's strongest plain foe, win again,
 * and read under his challenge the map's odds of the duel as the knight
 * stands, with his purse on the button; at lower health his blows fell the
 * knight sooner; the duel pays that purse. Nothing new is saved.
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
const read = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), r = $('rivalReckon'), l = r && r.querySelector('.reckon');
  const s = Reckon.of(Rival.make(Battle.ri), Game.s);
  return { line: l ? l.textContent : null, blows: l ? +l.dataset.blows : 0, falls: l ? +l.dataset.falls : 0, want: s,
    go: $('rivalGo') ? $('rivalGo').textContent : null, gold: Rival.make(Battle.ri).gold,
    fits: !!r && r.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'rreckon',
  title: 'The duel, reckoned · Sir Corvin\'s challenge says the odds of the duel as you stand, and his purse',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => UI.go('s-map'));
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, UI.toast];
      // no chest: gear it brings changes the knight's standing after the card is drawn
      window.__loot = Loot.roll; Loot.roll = () => null;
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    const ri = await t.ev(() => Rival.fi(0));
    await t.ev(fi => { Game.s.cleared['0:' + fi] = 'B'; }, ri);
    await fight(t, 0); await finish(t);

    let c = await read(t);
    t.ok('under his challenge, the odds of the duel as the knight stands', !!c.line && /^🗡️ \d+ plain blows? fells? it · 💔 \d+ of its blows? fells? you$/.test(c.line)
      && c.blows === c.want.blows && c.falls === c.want.falls, JSON.stringify(c));
    t.ok('the button names his purse', !!c.go && c.go.includes(`Duel Sir Corvin: 🪙 ${c.gold}, double gold`), JSON.stringify(c));
    t.ok('it fits the phone', c.fits, JSON.stringify(c));

    // hurt, his blows fell the knight sooner
    const low = await t.ev(() => {
      const was = Game.s.hp; Game.s.hp = 20;
      const box = document.createElement('div'); box.innerHTML = Rival.offer(Battle);
      Game.s.hp = was;
      const l = box.querySelector('#rivalReckon .reckon');
      return l ? +l.dataset.falls : -1;
    });
    t.ok('at lower health his blows fell the knight sooner', low >= 1 && low < c.falls, JSON.stringify([low, c.falls]));

    await t.ev(() => document.getElementById('rivalGo').click());
    await sleep(600);
    const s = await t.ev(() => ({ rival: !!Battle.foe.rival, gold: Battle.foe.gold }));
    t.ok('the duel pays the purse the button named', s.rival && s.gold === c.gold, JSON.stringify([s, c.gold]));

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of, UI.toast] = window.__keep; Loot.roll = window.__loot; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
