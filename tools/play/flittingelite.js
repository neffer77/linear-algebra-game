/* Flitting elites.
 *
 * A thirty-third twist a beaten foe can come back with: it flits from topic
 * to topic, so a right answer on a topic other than the last riddle's lands
 * half again as hard. These checks fight a flitting foe on a phone with every
 * blow fixed and the topics chosen: it comes back said on its bar; its first
 * riddle has nowhere to flit from and lands as usual; a riddle on the same
 * topic says so and lands as usual; a riddle on another topic says it has
 * flitted, and a right answer on it lands half again as hard and is counted;
 * a miss on a riddle that flitted lands its blow as usual and is counted with
 * no right answer; the riddle asked again keeps its topic; the victory card
 * counts both. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteFlitTele'), b = e && e.getBoundingClientRect();
  return { seen: Battle.ftSeen, hits: Battle.ftHits, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; choose the
// topic the next riddle is drawn on; on to the next riddle. It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last, next) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.flit(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp, key: Battle.cur.key };
  }, [right, last]);
  await sleep(1400);
  await t.ev(next => { if (next) window.__topic = next; Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, next || '');
  await sleep(400);
  return r;
};

module.exports = {
  name: 'flittingelite',
  title: 'Flitting elites · a thirty-third twist: a right answer on a topic other than the last riddle’s lands half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Perceval');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__topic = 'dot';
      window.__pick = Mastery.pick; Mastery.pick = () => window.__topic;
      for (const k of ['dot', 'mag']) { const r = Mastery.rec(k); r.m = 0.5; r.seen = 8; }
      Elite.force = 'flitting'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, key: Battle.cur.key }));
    t.ok('the foe comes back flitting, said on its bar', s.elite === 'flitting' && s.name.includes('⭐ Flitting') && s.key === 'dot', JSON.stringify(s));
    let r = await read(t);
    t.ok('its first riddle has nowhere to flit from, said on a phone', r.said === '🦋 Flitting: this is its first riddle, so it has nowhere to flit from: a right answer lands as usual.' && r.fits && r.wide && !r.seen && !r.hits, JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual and is not counted', first.foe > 0 && !r.seen && !r.hits, JSON.stringify([first, r]));
    t.ok('a riddle on the same topic says so, on a phone', r.said === '🦋 Flitting: this riddle is on the same topic as the last one: a right answer lands as usual.' && r.fits && r.wide, JSON.stringify(r));

    const same = await answer(t, true, false, 'mag');
    r = await read(t);
    t.ok('and a right answer on it lands as usual too', same.foe === first.foe && !r.seen && !r.hits, JSON.stringify([first, same, r]));
    t.ok('a riddle on another topic says it has flitted, on a phone', r.said === '🦋 Flitting: this riddle has flitted to a topic other than the last one’s: a right answer lands half again as hard.' && r.fits && r.wide, JSON.stringify(r));

    const flit = await answer(t, true, false, 'dot');
    r = await read(t);
    t.ok('a right answer on it lands half again as hard and is counted', flit.key === 'mag' && Math.abs(flit.foe * 2 - same.foe * 3) <= 2 && r.seen === 1 && r.hits === 1, JSON.stringify([same, flit, r]));
    t.ok('and the riddle back on the first topic has flitted again', /has flitted to a topic other than the last one’s/.test(r.said), JSON.stringify(r));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss on a riddle that flitted lands its blow as usual and is counted with no right answer', miss.key === 'dot' && miss.knight > 0 && miss.foe <= 0 && r.seen === 2 && r.hits === 1, JSON.stringify([miss, r]));
    t.ok('and the riddle asked after it keeps its topic, so it has not flitted', r.said === '🦋 Flitting: this riddle is on the same topic as the last one: a right answer lands as usual.', JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteFlitLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the riddles that flitted and the right answers on them, on a phone', c.text === '🦋 It flitted to a new topic 2 times, and one right answer there landed half again as hard.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
