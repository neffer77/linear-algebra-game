/* Old riddles.
 *
 * Now and then a campaign fight past the first realm asks on a topic of an
 * earlier realm the knight has met and this realm does not ask, said above
 * the question. Remembered, it lands half again as hard, and the victory card
 * counts them. These checks fight in the second realm on a phone with every
 * fresh riddle an old one, answer one right, miss one and read that the
 * riddle asked again is not old, then win and read the card; and read that
 * the first realm has none. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t, ri) => t.ev(ri => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const e = Elite.CHANCE; Elite.CHANCE = 0;
  OldRiddle.CHANCE = 1;
  Battle.begin(ri, 0);
  Elite.CHANCE = e;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
}, ri);
const read = t => t.ev(() => {
  const e = document.getElementById('oldTele'), tg = document.getElementById('telegraph');
  return { old: Battle.old, key: Battle.cur && Battle.cur.key, redo: !!(Battle.cur && Battle.cur.redo),
    told: e && tg.style.display === 'block' ? e.innerText : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
/* One answer that leaves the foe standing; returns what the old riddle's bonus was asked to be. */
const answer = async (t, right) => {
  const got = await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit, ob = OldRiddle.bonus, got = [];
    Combat.strike = () => 1; Combat.foeHit = () => 1;
    OldRiddle.bonus = b => { const v = ob.call(OldRiddle, b); got.push(v); return v; };
    Battle.rite = null; Battle.lesson = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh; OldRiddle.bonus = ob;
    return got;
  }, right);
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return got;
};

module.exports = {
  name: 'oldriddle',
  old: true,
  title: 'Old riddles · now and then a fight past the first realm asks on an earlier realm\'s topic',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {};
      REALMS[0].foes.forEach((f, fi) => { Game.s.cleared['0:' + fi] = true; });
      for (const k of REALMS[0].pool) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
    });
    t.ok('an old riddle comes now and then in a real game', await t.ev(() => OldRiddle.CHANCE > 0 && OldRiddle.CHANCE < 0.5));

    await fight(t, 1);
    const a = await read(t);
    const names = await t.ev(() => ({ here: REALMS[1].pool, there: REALMS[0].pool, nm: REALMS[0].nm }));
    t.ok('a fight in the second realm asks on a first-realm topic this realm does not ask',
      !!a.old && a.key === a.old.key && names.there.includes(a.key) && !names.here.includes(a.key), JSON.stringify(a));
    t.ok('and says so above the question, on a phone',
      a.told === `🕰️ An old riddle from the ${names.nm}: remember it, and it lands half again as hard.` && a.wide, JSON.stringify(a));
    let got = await answer(t, true);
    t.ok('remembered, it lands half again as hard', got.length === 1 && got[0] === 1.5, JSON.stringify(got));
    const b = await read(t);
    t.ok('the next fresh riddle can be old too', !!b.old && b.told !== null, JSON.stringify(b));
    got = await answer(t, false);
    t.eq('a miss strikes no blow', got.length, 0);
    const c = await read(t);
    t.ok('the riddle asked again after a miss is not an old one', c.redo && c.key === b.key && !c.old && c.told === null, JSON.stringify(c));
    got = await answer(t, true);
    t.ok('so a right answer to it lands no harder', got.length === 1 && got[0] === 1, JSON.stringify(got));

    await t.ev(() => {
      const cs = Combat.strike; Combat.strike = () => 1;
      Battle.rite = null; Battle.lesson = null;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.ehp = 1;
      Battle.answer(null, Battle.cur.a);
      Combat.strike = cs;
    });
    await sleep(1400);
    await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(900);
    const r = await t.ev(() => { const l = document.getElementById('oldLine'), h = document.getElementById('haulOpen'); if (h) h.click();
      return { line: l ? l.innerText : null, wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the old riddles remembered', r.line === '🕰️ Old riddles from earlier realms: you remembered 2 of 3.' && r.wide, JSON.stringify(r));
    await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
    await sleep(400);

    await fight(t, 0);
    const d = await read(t);
    t.ok('the first realm has no old riddles', !d.old && d.told === null, JSON.stringify(d));

    await t.ev(() => { Battle.flee(); OldRiddle.CHANCE = 0; [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
