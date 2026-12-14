/* Call out an elite.
 *
 * A win over an elite, while the sitting still has twists to fell, puts a
 * call on the victory card: the same foe again at once, as an elite with a
 * twist not yet felled. These checks win a swift elite on a phone, read the
 * call, press it, see the fight begin with a fresh twist, and see a plain win
 * offer no call. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = (t, elite) => t.ev(async (elite) => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Game.s.cleared['0:0'] = 'B';
  const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = elite || null;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Battle.lesson = null; Battle.rite = null;
  Game.s.maxHp = Game.s.hp = 1000;
}, elite);
const finish = async (t) => {
  await t.ev(() => {
    Battle.lesson = null; Battle.rite = null;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    if (Battle.foe && Battle.foe.elite === 'twinned') Battle.twinUp = true;   // a called twinned elite: its twin is already in, so this blow wins
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b && document.getElementById('chest').classList.contains('on')) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
};
const call = (t) => t.ev(() => {
  const m = document.getElementById('roadMore'); if (m) m.open = true;
  const e = document.getElementById('eliteCall'), g = document.getElementById('eliteCallGo'), b = g && g.getBoundingClientRect();
  return { here: !!e, text: e ? e.innerText : '', say: Elite.called ? Elite.KINDS[Elite.called.k].say : '', go: g ? g.innerText : '', fits: !!g && b.right <= innerWidth + 1 && b.height >= 40, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'elitecall',
  title: 'Call out an elite · an elite win offers the same foe again with a twist not yet felled',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; });
    await win(t, 'swift');
    t.eq('the fight is a swift elite', await t.ev(() => Battle.foe.elite), 'swift');
    await finish(t);
    const n = await t.ev(() => Elite.ORDER.length);   // every twist there is, so a new one moves no count here
    let r = await call(t);
    t.ok('the victory card offers a call', r.here && r.text.includes(`${n - 1} twists still to fell this sitting`) && /plain blows? fells? it/.test(r.text), JSON.stringify(r));
    t.ok('the call says what its twist does', !!r.say && r.text.includes(r.say), JSON.stringify(r));
    t.ok('the call names a fresh twist and the foe', /Call out a .+ \S+/.test(r.go) && !r.go.includes('Swift'), JSON.stringify(r));
    t.ok('the call fits the phone', r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('eliteCallGo').click());
    await sleep(600);
    const f = await t.ev(() => ({ screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, elite: Battle.foe && Battle.foe.elite, fi: Battle.fi, ri: Battle.ri, twists: Sitting.twists.slice() }));
    t.ok('the call begins the same foe as an elite', f.screen === 's-battle' && f.ri === 0 && f.fi === 0 && !!f.elite, JSON.stringify(f));
    t.ok('with a twist not yet felled', f.elite !== 'swift' && !f.twists.includes(f.elite), JSON.stringify(f));
    await finish(t);
    r = await call(t);
    t.ok('a second elite win calls again with one fewer', r.here && r.text.includes(`${n - 2} twists still to fell this sitting`), JSON.stringify(r));
    await win(t, null); await finish(t);
    r = await call(t);
    t.ok('a plain win offers no call', !r.here, JSON.stringify(r));
    await t.ev(() => { [Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
