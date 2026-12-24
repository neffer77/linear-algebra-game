/* A forger at the roadside.
 *
 * On the second victory of a sitting, and the seventh, a forger waits on the
 * victory card with a scroll of working on a topic the fight met, worked in
 * four lines with one slip in it by that topic's own workshop. Name the slip
 * on the first try and he pays half the win's gold; a later find is thanked
 * and not paid. The first and third victories meet no one. These checks win
 * real fights with real answers on a phone. Nothing new is saved.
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
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return card(t);
};
const card = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), go = $('forgerGo'), done = $('forgerDone');
  return { soon: $('forgerSoon') ? $('forgerSoon').innerText : null, says: $('forgerSays') ? $('forgerSays').innerText : null, go: go ? go.innerText : null,
    lines: [...document.querySelectorAll('#forgerAsk button')].filter(b => /^Forger\.pick\(\d\)$/.test(b.getAttribute('onclick') || '')).length,
    from: $('fgFrom') ? $('fgFrom').innerText : null, done: done ? done.innerText : null, first: done ? done.dataset.first : null,
    pay: Forger.cur ? Forger.cur.pay : null, purse: +($('rGold') || {}).textContent || 0, wins: Sitting.wins, tally: Sitting.gold, gold: Game.s.gold,
    screen: document.querySelector('.screen.on') ? document.querySelector('.screen.on').id : null,
    ids: [...$('forgerAsk') ? $('forgerAsk').querySelectorAll('[id]') : []].every(e => /^fg/.test(e.id) || e.id === 'forgerDone'),
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});
/* the slip's line, or a line that holds */
const pickIt = (t, slip) => t.ev(s => {
  const P = Forger.mod(), at = P.at(P.round.S.slip), i = s ? at : (at + 1) % 4;
  document.querySelector(`#forgerAsk button[onclick="Forger.pick(${i})"]`).click();
  return i + 1;
}, slip);

module.exports = {
  name: 'forger',
  title: 'A forger · the second victory of a sitting offers gold for finding the slip in his scroll',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Sitting.wins = 0; Sitting.gold = 0; Forger.played = 0; Campfire.slips = [];
      Game.s.cleared['0:0'] = 'A';
    });

    let c = await win(t);
    t.ok('the first victory meets no forger', c.wins === 1 && c.says === null && c.go === null, JSON.stringify(c));
    t.eq('and says one waits after the next', c.soon, '🖋️ After your next victory, a forger waits at the roadside with a scroll that has one false line in it, and pays half that victory\'s gold to the knight who finds it.');
    c = await win(t);
    t.ok('the second meets a forger, paying half the purse the card counts for a first-try find',
      c.wins === 2 && c.soon === null && /unrolls a scroll of working on .+\. “One line of it is false/.test(c.says || '') && c.pay === Math.max(10, Math.round(c.purse / 2))
      && (c.says || '').includes(`I pay 🪙 ${c.pay} for the scroll.`) && c.go === '🖋️ Read the scroll', JSON.stringify(c));
    t.ok('on a phone', c.wide);
    const before = c;
    await t.ev(() => document.getElementById('forgerGo').click());
    c = await card(t);
    t.ok('reading it shows four lines that point at him, from a named workshop, on the victory card', c.go === null && c.lines === 4 && /^The scroll, in the hand of the .+/.test(c.from || '') && c.ids && c.screen === 's-result', JSON.stringify(c));
    t.ok('and still fits a phone', c.wide);
    const line = await pickIt(t, true);
    c = await card(t);
    t.ok('a first-try find is paid', c.first === '1' && c.gold === before.gold + before.pay && c.tally === before.tally + before.pay
      && (c.done || '').startsWith(`🖋️ Line ${line} it is. The forger pays up with a scowl: +🪙 ${before.pay}.`) && !/Here is/.test(c.done || '') && c.screen === 's-result', JSON.stringify([before, c]));
    t.eq('one payment to a meeting', await t.ev(() => { const g = Game.s.gold; Forger.pick(0); Forger.pick(1); Forger.pick(2); Forger.pick(3); return Game.s.gold - g; }), 0);

    c = await win(t);
    t.ok('the third meets no forger', c.wins === 3 && c.says === null, JSON.stringify(c));
    await t.ev(() => { Sitting.wins = 6; });
    c = await win(t);
    t.ok('the seventh meets him again', c.wins === 7 && c.go === '🖋️ Read the scroll', JSON.stringify(c));
    const b7 = c;
    await t.ev(() => document.getElementById('forgerGo').click());
    await pickIt(t, false);
    c = await card(t);
    t.ok('a line that holds is shut, with the scroll still open', c.done === null && c.lines === 4 && c.gold === b7.gold, JSON.stringify(c));
    const l7 = await pickIt(t, true);
    c = await card(t);
    t.ok('a later find is thanked and not paid', c.first === '0' && c.gold === b7.gold && c.tally === b7.tally
      && (c.done || '').startsWith(`🖋️ Line ${l7} it is, though not on your first try. The forger tips his hat and keeps his coin.`), JSON.stringify([b7, c]));

    t.ok('a scroll missed on the first try offers a drill that opens training on its topic', await t.ev(() => { const b = document.getElementById('fgDrill'); if (!b) return false; const k = (b.getAttribute('onclick').match(/startPool\('([^']+)'\)/) || [])[1]; b.click();
      return document.querySelector('.screen.on').id === 's-train' && Train.mode === k; }));
    await t.ev(() => UI.go('s-result'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; Battle.flee(); UI.go('s-title'); });
  }
};
