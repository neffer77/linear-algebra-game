/* Haunted elites.
 *
 * A thirtieth twist a beaten foe can come back with: every miss leaves a
 * ghost of its topic behind, and the next right answer on that topic lands
 * double and lays the ghost to rest. These checks fight a haunted foe on a
 * phone with every blow fixed: it comes back said on its bar; a riddle says
 * no ghost of its topic haunts it; a right answer lands as usual and raises
 * nothing; a miss lands its blow as usual and raises a ghost; the riddle
 * then says a ghost of its topic haunts it; the next right answer on it
 * lands double and lays the ghost; the riddle says no ghost haunts it
 * again; the victory card says how many ghosts were raised and laid.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteHauntTele'), b = e && e.getBoundingClientRect();
  return { ghosts: (Battle.hnGhosts || []).join(), raised: Battle.hnRaised, laid: Battle.hnLaid, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.lay(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'hauntedelite',
  title: 'Haunted elites · a thirtieth twist: every miss leaves a ghost of its topic, and the next right answer on that topic lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Isolde');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'haunted'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back haunted, said on its bar', s.elite === 'haunted' && s.name.includes('⭐ Haunted'), JSON.stringify(s));
    const clear = '👻 Haunted: no ghost of this topic haunts it, so a right answer on it lands as usual, and a miss on it leaves a ghost behind.';
    let r = await read(t);
    t.ok('a riddle says no ghost of its topic haunts it, on a phone', r.said === clear && r.fits && r.wide && !r.ghosts && !r.raised, JSON.stringify(r));

    const plain = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer with no ghost lands as usual and raises nothing', plain.foe > 0 && !r.ghosts && !r.raised && !r.laid, JSON.stringify([plain, r]));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lands its blow as usual and raises a ghost of its topic', miss.knight > 0 && r.ghosts === 'dot' && r.raised === 1 && !r.laid, JSON.stringify([miss, r]));
    t.ok('and the riddle then says a ghost of its topic haunts it, on a phone',
      r.said === '👻 Haunted: a ghost of this topic haunts it, so a right answer on it now lands double and lays the ghost to rest.' && r.fits && r.wide, JSON.stringify(r));

    const lay = await answer(t, true, false);
    r = await read(t);
    t.ok('the next right answer on it lands double and lays the ghost', Math.abs(lay.foe - plain.foe * 2) <= 1 && !r.ghosts && r.laid === 1 && r.raised === 1, JSON.stringify([plain, lay, r]));
    t.ok('and the riddle says no ghost haunts it again, on a phone', r.said === clear && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteHauntLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how many ghosts were raised and laid, on a phone', c.text === '👻 Your misses left a ghost behind, and one right answer on a haunted topic landed double and laid its ghost to rest.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
