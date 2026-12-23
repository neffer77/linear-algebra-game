/* A juggler at the roadside.
 *
 * On every milestone victory of a sitting, the fifth and the tenth here, a
 * juggler waits on the victory card with five cards of sums on topics the
 * realm has met. One card is in the air with its sum worked; the knight
 * calls whether the next comes out higher or lower. Every right call doubles
 * the pot from a tenth of the win's gold, cashing in pays it, and a wrong
 * call drops it with the missed card shown worked. The fourth victory says
 * he waits after the next, and the sixth meets no one. A wrong call offers a
 * drill of the missed card's topic. These checks win real
 * fights with real answers on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A fight won with right answers; then what the victory card shows. */
const win = async (t) => {
  await t.ev(() => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const e = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = e;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false;
    Satchel.n = 0; Boon.open = false; Boon.held = null;
  });
  for (let i = 0; i < 5 && await t.screen() !== 's-result'; i++) {
    await t.ev(() => {
      if (!Battle.cur) return;
      const cs = Combat.strike; Combat.strike = () => 1;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.ehp = 1;
      Battle.answer(null, Battle.cur.a);
      Combat.strike = cs;
    }).catch(() => null);
    await sleep(1200);
    await t.ev(() => { Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    for (let j = 0; j < 12 && await t.screen() !== 's-result'; j++) await sleep(250);
  }
  await sleep(1800);
  for (let k = 0; k < 3; k++) {
    await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
    await sleep(400);
  }
  return card(t);
};
const card = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), tx = id => $(id) ? $(id).innerText : null, done = $('jgDone');
  return { soon: tx('jugglerSoon'), says: tx('jugglerSays'), go: tx('jugglerGo'),
    air: tx('jgAir'), next: tx('jgNext'), hi: tx('jgHi'), lo: tx('jgLo'), cash: tx('jgCash'), pot: tx('jgPot'), right: tx('jgRight'),
    done: done ? done.innerText : null, n: done ? done.dataset.n : null, missed: tx('jgMissed'), work: tx('jgWork'), drill: tx('jgDrill'),
    base: Juggler.cur ? Juggler.cur.base : null, purse: +($('rGold') || {}).textContent || 0, wins: Sitting.wins, tally: Sitting.gold, gold: Game.s.gold,
    screen: document.querySelector('.screen.on') ? document.querySelector('.screen.on').id : null,
    ids: [...$('jugglerAsk') ? $('jugglerAsk').querySelectorAll('[id]') : []].every(e => /^jg/.test(e.id)),
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});
/* the right call, or the wrong one */
const callIt = (t, right) => t.ev(r => {
  const c = Juggler.cur, up = c.next.v > c.air.v;
  document.getElementById((up === r) ? 'jgHi' : 'jgLo').click();
  return up === r;
}, right);
/* the realm's sums met, so the juggler has a deck */
const meet = (t) => t.ev(() => {
  const g = Game.s;
  for (const k of ['dot', 'mag']) if (!(g.topicStats[k] && g.topicStats[k].seen > 0)) g.topicStats[k] = { c: 3, w: 0, m: 0.6, seen: 3, last: g.qCount || 0, t: Date.now() };
});

module.exports = {
  name: 'juggler',
  title: 'A juggler · every milestone victory of a sitting offers higher or lower for a doubling pot',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Sitting.wins = 3; Sitting.gold = 0; Juggler.played = 0; Campfire.slips = []; Road.open = true;
      Game.s.cleared['0:0'] = 'A';
    });
    await meet(t);

    let c = await win(t);
    t.ok('the fourth victory meets no juggler', c.wins === 4 && c.says === null && c.go === null, JSON.stringify(c));
    t.eq('and says one waits after the next', c.soon, '🤹 After your next victory, a juggler waits at the roadside with five cards: higher or lower.');
    await meet(t);
    c = await win(t);
    t.ok('the fifth, a milestone, meets a juggler, his pot starting at a tenth of the purse the card counts',
      c.wins === 5 && c.soon === null && /^🤹 A juggler tosses five cards of sums on .+\. “Call whether the next comes out higher or lower than the one in the air\./.test(c.says || '')
      && c.base === Math.max(5, Math.round(c.purse / 10)) && (c.says || '').includes(`doubles the pot, from 🪙 ${c.base}.`) && c.go === '🤹 Toss the first card', JSON.stringify(c));
    t.ok('on a phone', c.wide);
    const before = c;
    await t.ev(() => document.getElementById('jugglerGo').click());
    c = await card(t);
    t.ok('tossing shows a card in the air worked and the next as a sum, to call higher or lower, on the victory card',
      c.go === null && /= −?\d+$/.test(c.air || '') && c.next && !/= −?\d+$/.test(c.next) && c.hi === '⬆️ Higher' && c.lo === '⬇️ Lower' && c.cash === null
      && c.pot === `🪙 Pot 0 · call 1 of 5` && c.ids && c.screen === 's-result', JSON.stringify(c));
    t.ok('and still fits a phone', c.wide);
    await callIt(t, true);
    c = await card(t);
    t.ok('a right call doubles the pot and offers to cash in', /^✓ (⬆️ Higher|⬇️ Lower): it came out −?\d+, against −?\d+\.$/.test(c.right || '') && c.cash === `🪙 Cash in ${before.base}`
      && (c.pot || '').startsWith(`🪙 Pot ${before.base} · call 2 of 5 · the next right call makes it ${before.base * 2}`) && c.gold === before.gold, JSON.stringify(c));
    await callIt(t, true);
    c = await card(t);
    t.eq('a second right call doubles it again', c.cash, `🪙 Cash in ${before.base * 2}`);
    await t.ev(() => document.getElementById('jgCash').click());
    c = await card(t);
    t.ok('cashing in pays the pot, counted in the sitting', c.n === '2' && c.gold === before.gold + before.base * 2 && c.tally === before.tally + before.base * 2
      && (c.done || '').includes(`🤹 2 right calls, cashed in: +🪙 ${before.base * 2}.`) && c.hi === null && c.screen === 's-result', JSON.stringify([before, c]));
    t.ok('and the map\'s tally of the sitting keeps it as the best pot', await t.ev(b => { const h = document.createElement('div'); h.innerHTML = Sitting.html(); return h.textContent.includes(`🤹 best pot 🪙 ${b}`); }, before.base * 2));
    t.eq('one payment to a meeting', await t.ev(() => { const g = Game.s.gold; Juggler.call(true); Juggler.call(false); Juggler.cash(); Juggler.start(); return Game.s.gold - g; }), 0);

    await meet(t);
    c = await win(t);
    t.ok('the sixth meets no juggler', c.wins === 6 && c.says === null, JSON.stringify(c));
    await t.ev(() => { Sitting.wins = 9; });
    await meet(t);
    c = await win(t);
    t.ok('the tenth meets him again', c.wins === 10 && c.go === '🤹 Toss the first card', JSON.stringify(c));
    const b10 = c;
    await t.ev(() => document.getElementById('jugglerGo').click());
    await callIt(t, false);
    c = await card(t);
    t.ok('a wrong call drops the pot and shows the card it missed, worked', c.n === '0' && c.gold === b10.gold && c.tally === b10.tally
      && /^✗ (⬆️ Higher|⬇️ Lower): it came out −?\d+, against −?\d+\./.test(c.done || '') && /= −?\d+$/.test(c.missed || '') && (c.work || '').length > 10
      && (c.done || '').includes('🤹 The cards scatter.') && c.hi === null && c.cash === null && /^🎯 Practise .+/.test(c.drill || ''), JSON.stringify(c));

    t.ok('pressing the drill opens training on the topic of the missed card', await t.ev(() => { const b = document.getElementById('jgDrill'); if (!b) return false; const k = (b.getAttribute('onclick').match(/startPool\('([^']+)'\)/) || [])[1]; b.click();
      return document.querySelector('.screen.on').id === 's-train' && Train.mode === k; }));
    await t.ev(() => UI.go('s-result'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; Road.open = false; Battle.flee(); UI.go('s-title'); });
  }
};
