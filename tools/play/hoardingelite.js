/* Hoarding elites.
 *
 * A thirty-fourth twist a beaten foe can come back with: it hoards a trophy
 * for every topic in the fight, and the first right answer on each topic wins
 * its trophy and lands double. These checks fight a hoarding foe on a phone
 * with every blow fixed and the topics chosen: it comes back said on its bar;
 * a riddle on a new topic says its trophy is up for grabs; a right answer wins
 * it and lands double, and the topic then says its trophy is won; a right
 * answer on it lands as usual; a miss on a new topic lands its blow as usual;
 * the riddle asked again straight after says the trophy waits, and a right
 * answer on it lands as usual; when the topic comes back a right answer wins
 * its trophy and lands double; the victory card counts the trophies. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteHoardTele'), b = e && e.getBoundingClientRect();
  return { won: (Battle.hdWon || []).join(), said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; choose the
// topic the next riddle is drawn on; on to the next riddle. It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last, next) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.hoard(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp, key: Battle.cur.key, redo: !!Battle.cur.redo };
  }, [right, last]);
  await sleep(1400);
  await t.ev(next => { if (next) window.__topic = next; Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, next || '');
  await sleep(400);
  return r;
};

module.exports = {
  name: 'hoardingelite',
  title: 'Hoarding elites · a thirty-fourth twist: the first right answer on each topic in the fight lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__topic = 'dot';
      window.__pick = Mastery.pick; Mastery.pick = () => window.__topic;
      for (const k of ['dot', 'mag']) { const r = Mastery.rec(k); r.m = 0.5; r.seen = 8; }
      Elite.force = 'hoarding'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, key: Battle.cur.key }));
    t.ok('the foe comes back hoarding, said on its bar', s.elite === 'hoarding' && s.name.includes('⭐ Hoarding') && s.key === 'dot', JSON.stringify(s));
    const OPEN = '🏆 Hoarding: this topic’s trophy is still up for grabs: a right answer wins it and lands double.';
    const WON = '🏆 Hoarding: you have won this topic’s trophy already: a right answer lands as usual.';
    const WAIT = '🏆 Hoarding: it is asking again straight after your miss: a right answer lands as usual, and the trophy waits for the topic to come back.';
    let r = await read(t);
    t.ok('a riddle on a new topic says its trophy is up for grabs, on a phone', r.said === OPEN && r.fits && r.wide && r.won === '', JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer wins its trophy', first.key === 'dot' && first.foe > 0 && r.won === 'dot', JSON.stringify([first, r]));
    t.ok('and the topic then says its trophy is won, on a phone', r.said === WON && r.fits && r.wide, JSON.stringify(r));

    const again = await answer(t, true, false, 'mag');
    r = await read(t);
    t.ok('the first one landed double, and a right answer on a won topic lands as usual', again.key === 'dot' && Math.abs(first.foe - again.foe * 2) <= 2 && r.won === 'dot', JSON.stringify([first, again, r]));
    t.ok('a riddle on the next new topic says its trophy is up for grabs', r.said === OPEN, JSON.stringify(r));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss on a new topic lands its blow as usual and wins nothing', miss.key === 'mag' && miss.knight > 0 && miss.foe <= 0 && r.won === 'dot', JSON.stringify([miss, r]));
    t.ok('the riddle asked again straight after says the trophy waits', r.said === WAIT, JSON.stringify(r));

    const redo = await answer(t, true, false, 'mag');
    r = await read(t);
    t.ok('and a right answer on it lands as usual and wins nothing', redo.key === 'mag' && redo.redo && Math.abs(redo.foe - again.foe) <= 1 && r.won === 'dot', JSON.stringify([again, redo, r]));
    t.ok('when the topic comes back its trophy is up for grabs again', r.said === OPEN, JSON.stringify(r));

    const back = await answer(t, true, false);
    r = await read(t);
    t.ok('and a right answer on it wins the trophy and lands double', back.key === 'mag' && !back.redo && Math.abs(back.foe - again.foe * 2) <= 2 && r.won === 'dot,mag', JSON.stringify([again, back, r]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteHoardLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the trophies won, on a phone', c.text === '🏆 You won 2 trophies from its hoard, each a first right answer on a topic, landing double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
