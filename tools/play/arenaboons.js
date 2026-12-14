/* Boons that change how a run plays.
 *
 * The Arena's ten boons each moved a number. Two more change what a run does:
 * 🌊 Momentum carries the streak a wave ended on into the next instead of
 * starting it over, and is not offered again once held; 🦇 Leech heals 3% of
 * maximum health on every right answer, never past full. Every cleared wave's
 * card names the boons taken, a repeat counted. These checks run a real Arena
 * on a phone: take both boons, answer right at half health, at one short of
 * full and at full, clear a wave on a streak and start the next on it, and
 * run again without them. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// a right answer with every blow fixed, at the health given; what it healed
const right = async (t, hp, max) => {
  const r = await t.ev(([hp, max]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10; Combat.foeHit = () => 0;
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = max; Game.s.hp = hp; Battle.emax = 3000; Battle.ehp = 2000;
    try { [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct === '1').click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { hp: Game.s.hp, max: Game.s.maxHp };
  }, [hp, max]);
  await sleep(1300);
  await t.ev(() => { const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  await t.ev(() => Battle.nextQuestion && document.querySelectorAll('#choices .choice').length === 0 ? Battle.nextQuestion() : null);
  return r;
};

module.exports = {
  name: 'arenaboons',
  title: 'Boons that change how a run plays · Momentum carries the streak, Leech heals on a right answer',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const took = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      const r = Mastery.rec('dot'); r.m = 0.6; r.seen = 8; r.c = 1; r.w = 1;
      Arena.start();
      const B = n => BOONS.find(b => b.nm === n);
      Arena.pending = [B('Momentum'), B('Whetstone'), B('Fury')]; Arena.take(0);
      Arena.pending = [B('Leech'), B('Whetstone'), B('Fury')]; Arena.take(0);
      Battle.beastLeft = 0; Battle.nextQuestion();
      return { taken: Arena.taken.join(), keep: Arena.mods.keep, leech: Arena.mods.leech, wave: Arena.wave, mode: Battle.mode };
    });
    t.ok('both boons are taken and held for the run', took.taken === 'Momentum,Leech' && took.keep === true && Math.abs(took.leech - .03) < 1e-9 && took.mode === 'arena', JSON.stringify(took));

    let h = await right(t, 100, 200);
    t.ok('a right answer at half health heals 3% of maximum health', h.hp === 106 && h.max === 200, JSON.stringify(h));
    h = await right(t, 199, 200);
    t.ok('one short of full heals only to full', h.hp === 200, JSON.stringify(h));
    h = await right(t, 200, 200);
    t.ok('at full it heals nothing', h.hp === 200, JSON.stringify(h));

    const card = await t.ev(() => {
      Battle.combo = 5; const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {};
      Game.s.hp = Game.s.maxHp; Arena.wave = 3;
      Arena.cleared(Battle.foe); R.chance = odds; Bounty.bump = bump;
      const e = document.getElementById('arenaBoons'), b = e && e.getBoundingClientRect();
      let held = 0; for (let i = 0; i < 40; i++) if (R.shuffle(ArenaBoon.offer(Arena.taken)).slice(0, 3).some(x => x.nm === 'Momentum')) held++;
      return { text: e ? e.innerText.trim() : null, fits: !!e && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        draft: (Arena.pending || []).map(x => x.nm), held, leechOffered: ArenaBoon.offer(Arena.taken).some(x => x.nm === 'Leech') };
    });
    t.ok('the cleared card names the boons taken and the streak Momentum carries, on a phone', card.text === '🎁 Your boons this run: 🌊 Momentum, 🦇 Leech · 🌊 a streak of 5 carries into the next wave' && card.fits && card.wide, JSON.stringify(card));
    t.ok('Momentum is not offered again once held, and Leech is', card.draft.length === 3 && !card.draft.includes('Momentum') && card.held === 0 && card.leechOffered, JSON.stringify(card));
    const next = await t.ev(() => { Arena.pending = null; Arena.nextWave(); return { combo: Battle.combo, wave: Arena.wave }; });
    t.ok('the next wave starts on the streak the last one ended on', next.combo === 5 && next.wave === 4, JSON.stringify(next));

    const plain = await t.ev(() => {
      Arena.start(); Battle.combo = 5; const odds = R.chance; R.chance = () => false;
      const bump = Bounty.bump; Bounty.bump = () => {};
      Arena.cleared(Battle.foe); R.chance = odds; Bounty.bump = bump;
      const said = !!document.getElementById('arenaBoons');
      Arena.nextWave();
      return { said, combo: Battle.combo, hp0: Game.s.hp };
    });
    t.ok('a run with no boons names none and starts each wave on no streak', !plain.said && plain.combo === 0, JSON.stringify(plain));
    h = await right(t, 100, 200);
    t.ok('and a right answer heals nothing without Leech', h.hp === 100, JSON.stringify(h));

    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; Arena.active = false; Arena.ahead = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
