/* The weekend fair.
 *
 * On a Saturday and a Sunday every campaign victory pays a fifth more gold,
 * on top of a gold moon, and the victory card says so. From Thursday the
 * map's hero card says how soon the fair opens, and while it is on it says
 * so. The clock is stood in here; these checks fight the first foe with real
 * answers on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const at = (t, y, m, d) => t.ev(([y, m, d]) => { const when = new Date(y, m, d, 15, 0); Fair.now = () => when; }, [y, m, d]);
const hero = (t) => t.ev(() => {
  UI.go('s-map');
  const h = document.getElementById('heroFair');
  return { say: h ? h.innerText : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const fight = (t, sky) => t.ev(sky => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  Sky.sky = { 0: sky, 1: null, 2: null, 3: null, 4: null };
  const e = Elite.CHANCE; Elite.CHANCE = 0;
  WarPath.n = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = e;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
}, sky);
/* The killing blow, right the first time; then the victory card and the gold it paid. */
const finish = async (t) => {
  await t.ev(() => {
    window.__gold0 = Game.s.gold;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1200);
  await t.ev(() => { Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  return t.ev(() => ({ paid: Game.s.gold - window.__gold0, line: document.getElementById('fairLine') ? document.getElementById('fairLine').innerText : null,
    wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }));
};

module.exports = {
  name: 'fair',
  fair: true,
  sky: true,
  title: 'The weekend fair · a Saturday and a Sunday pay every campaign victory a fifth more gold',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, Treasure.won];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; Treasure.won = () => null; Campfire.slips = [];
      Game.s.cleared['0:0'] = 'A';
    });

    await at(t, 2026, 11, 16);   // a Wednesday
    let h = await hero(t);
    t.eq('on a Wednesday the hero card says nothing of the fair', h.say, null);
    await fight(t, null);
    let w = await finish(t);
    const plain = w.paid;
    t.ok('and a victory pays plain gold, with no word of it', plain > 0 && w.line === null, JSON.stringify(w));

    await at(t, 2026, 11, 17);   // a Thursday
    h = await hero(t);
    t.eq('on a Thursday it says the fair opens in 2 days', h.say, '🎪 The weekend fair opens in 2 days: every campaign victory will pay a fifth more gold.');
    await at(t, 2026, 11, 18);   // a Friday
    h = await hero(t);
    t.eq('on a Friday it opens tomorrow', h.say, '🎪 The weekend fair opens tomorrow: every campaign victory will pay a fifth more gold.');
    await fight(t, null);
    w = await finish(t);
    t.ok('and a Friday victory still pays plain gold', w.paid === plain && w.line === null, JSON.stringify({ plain, w }));

    await at(t, 2026, 11, 19);   // a Saturday
    h = await hero(t);
    t.ok('on a Saturday the hero card says the fair is on, on a phone', h.say === '🎪 The weekend fair is on: every campaign victory pays a fifth more gold, until Sunday midnight.' && h.wide, JSON.stringify(h));
    await fight(t, null);
    w = await finish(t);
    t.ok('and a victory pays a fifth more gold, said on the card', Math.abs(w.paid - plain * 1.2) <= 1 && w.line === '🎪 The weekend fair: a fifth more gold.' && w.wide, JSON.stringify({ plain, w }));

    await at(t, 2026, 11, 20);   // a Sunday, under a gold moon
    await fight(t, 'moon');
    w = await finish(t);
    t.ok('on a Sunday under a gold moon the two stack', Math.abs(w.paid - plain * 1.25 * 1.2) <= 1 && w.line !== null, JSON.stringify({ plain, w }));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of, Treasure.won] = window.__keep; Battle.flee(); UI.go('s-title'); });
  }
};
