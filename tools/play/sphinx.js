/* A sphinx at the roadside.
 *
 * On the first victory of a sitting, and the sixth, a sphinx waits on the
 * victory card with a riddle turned round on a topic the fight met, asked as
 * that topic's own workshop asks its which-one question. Answer on the first
 * try and she gives the ware the pack holds fewest of, and offers a second
 * riddle on the knight's shakiest topic for one more; a later answer is
 * thanked and gives nothing, and earns no second riddle. The second victory meets no one, and the fifth,
 * a milestone, says she waits after the next. These checks win real fights
 * with real answers on a phone. Nothing new is saved.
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
  const $ = id => document.getElementById(id), go = $('sphinxGo'), done = $('sphinxDone');
  return { soon: $('sphinxSoon') ? $('sphinxSoon').innerText : null, says: $('sphinxSays') ? $('sphinxSays').innerText : null, go: go ? go.innerText : null,
    answers: [...document.querySelectorAll('#sphinxAsk button')].filter(b => /^Sphinx\.pick\(\d\)$/.test(b.getAttribute('onclick') || '')).length,
    from: $('sxFrom') ? $('sxFrom').innerText : null, done: done ? done.innerText : null, first: done ? done.dataset.first : null,
    id: Sphinx.cur ? Sphinx.cur.id : null, items: Object.assign({}, Game.s.items), wins: Sitting.wins,
    screen: document.querySelector('.screen.on') ? document.querySelector('.screen.on').id : null,
    ids: [...$('sphinxAsk') ? $('sphinxAsk').querySelectorAll('[id]') : []].every(e => /^sx/.test(e.id) || e.id === 'sphinxDone'),
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});
/* the right answer, or a wrong one */
const pickIt = (t, right) => t.ev(r => {
  const P = Sphinx.mod(), at = P.round.opts.findIndex(o => o.k === 'right'), i = r ? at : (at + 1) % 4;
  document.querySelector(`#sphinxAsk button[onclick="Sphinx.pick(${i})"]`).click();
  return i;
}, right);

module.exports = {
  name: 'sphinx',
  title: 'A sphinx · the first victory of a sitting offers a ware for a riddle turned round',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Sitting.wins = 0; Sitting.gold = 0; Sphinx.played = 0; Campfire.slips = [];
      Game.s.cleared['0:0'] = 'A';
      Game.s.items = Object.assign({ potion: 2, insight: 0, rage: 1 }, {});
    });

    let c = await win(t);
    t.ok('the first victory meets a sphinx, offering the ware the pack holds fewest of', c.wins === 1 && c.id === 'insight'
      && /^🦁 A sphinx lies across the road\. “A riddle on .+, turned round\. Answer it on your first try and take .+ from my hoard\.”$/.test(c.says || '') && c.go === '🦁 Hear the riddle', JSON.stringify(c));
    t.ok('on a phone', c.wide);
    const before = c;
    await t.ev(() => document.getElementById('sphinxGo').click());
    c = await card(t);
    t.ok('hearing it shows four answers that point at her, from a named workshop, on the victory card', c.go === null && c.answers === 4 && /^The riddle, as the .+ asks it$/.test(c.from || '') && c.ids && c.screen === 's-result', JSON.stringify(c));
    t.ok('and still fits a phone', c.wide);
    // a shaky topic met elsewhere, for her second riddle
    const shaky = await t.ev(() => {
      const k = Object.keys(WORKSHOP_FOR).find(k => k !== Sphinx.cur.key && !Game.s.topicStats[k] && MixPick.LIST.some(r => r[1] === WORKSHOP_FOR[k].mod));
      Game.s.topicStats[k] = { c: 1, w: 2, m: 0.01, seen: 3, last: Game.s.qCount, t: Date.now() };
      return { k, nm: TOPIC_LABEL[k] || k };
    });
    await pickIt(t, true);
    c = await card(t);
    t.ok('a first-try answer gives the ware', c.first === '1' && c.items.insight === before.items.insight + 1 && c.items.potion === before.items.potion && c.items.rage === before.items.rage
      && (c.done || '').startsWith('🦁 The sphinx stirs and pushes ') && (c.done || '').includes(`across the road: ×${before.items.insight + 1} in your pack.`) && /That was it/.test(c.done || '') && !/Here is/.test(c.done || '') && c.screen === 's-result', JSON.stringify([before, c]));
    t.eq('one gift to a meeting', await t.ev(() => { const n = Game.s.items.insight; Sphinx.pick(0); Sphinx.pick(1); Sphinx.pick(2); Sphinx.pick(3); Sphinx.ask(); return Game.s.items.insight - n; }), 0);
    // the first-try answer earns the offer of a second riddle, on the shakiest topic, for the ware the pack now holds fewest of
    let more = await t.ev(() => { const s = document.getElementById('sphinxMoreSays'), b = document.getElementById('sphinxMore'); return { says: s ? s.innerText : null, btn: b ? b.innerText : null, id: Sphinx.more && Sphinx.more.id, items: Object.assign({}, Game.s.items) }; });
    t.ok('a first try earns the offer of a second riddle on the shakiest topic', more.btn === '🦁 Hear the second riddle' && (more.says || '').startsWith(`🦁 “Another, then, on your shakiest topic: ${shaky.nm}. Answer it on your first try and take `)
      && more.items[more.id] === Math.min(...Object.values(more.items)), JSON.stringify([shaky, more]));
    await t.tap('sphinxMore');
    c = await card(t);
    t.ok('hearing it asks a fresh riddle from that topic’s workshop', c.done === null && c.answers === 4 && /^The second riddle, as the .+ asks it$/.test(c.from || '') && c.ids && c.wide, JSON.stringify(c));
    await pickIt(t, true);
    c = await card(t);
    t.ok('a first-try answer to it gives a second ware', c.first === '1' && c.items[more.id] === more.items[more.id] + 1 && (c.done || '').startsWith('🦁 The sphinx stirs and pushes '), JSON.stringify([more, c]));
    t.ok('and no third riddle is offered', await t.ev(() => !document.getElementById('sphinxMore') && !Sphinx.more));
    await t.ev(k => { delete Game.s.topicStats[k]; }, shaky.k);

    c = await win(t);
    t.ok('the second victory meets no sphinx', c.wins === 2 && c.says === null && c.soon === null, JSON.stringify(c));
    await t.ev(() => { Sitting.wins = 4; });
    c = await win(t);
    t.ok('the fifth meets no sphinx', c.wins === 5 && c.says === null, JSON.stringify(c));
    t.ok('and says one waits after the next, with the ware she will offer', /^🦁 After your next victory, a sphinx waits at the roadside with a riddle turned round, for \S+ .+\.$/.test(c.soon || ''), String(c.soon));
    c = await win(t);
    t.ok('the sixth meets her again', c.wins === 6 && c.go === '🦁 Hear the riddle', JSON.stringify(c));
    const b6 = c;
    await t.ev(() => document.getElementById('sphinxGo').click());
    await pickIt(t, false);
    c = await card(t);
    t.ok('a wrong answer is shut, with the riddle still open', c.done === null && c.answers === 4 && JSON.stringify(c.items) === JSON.stringify(b6.items), JSON.stringify(c));
    await pickIt(t, true);
    c = await card(t);
    t.ok('a later answer is thanked and gives nothing', c.first === '0' && JSON.stringify(c.items) === JSON.stringify(b6.items)
      && (c.done || '').startsWith('🦁 Right, though not on your first try. The sphinx keeps her hoard.'), JSON.stringify([b6, c]));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; Battle.flee(); UI.go('s-title'); });
  }
};
