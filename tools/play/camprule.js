/* The rule by the fire.
 *
 * A miss at camp now shows the topic's rule under the answer, with its worked
 * example, ahead of the fresh try. These checks win a real fight with a real
 * miss on a phone, miss at camp, miss the fresh try, then get one right.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
  // a topic whose rule has a worked example, so the miss has both to show
  const k = REALMS[0].pool.find(k => { const q = buildQuestion(k, 1); return q.codex && q.codex.rule && q.codex.eg; });
  if (k) { Battle.cur = buildQuestion(k, 1); Battle.renderStep(); }
});
/* One answer, right or wrong, struck softly unless it is the last. */
const answer = async (t, right, last, hp) => {
  const key = await t.ev(([right, last]) => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = last ? 1 : 1e6;
    const k = Battle.cur.key;
    Battle.answer(null, right ? Battle.cur.a : Battle.cur.choices.find(c => c !== Battle.cur.a));
    Combat.strike = cs;
    return k;
  }, [right, last]).catch(() => null);
  await sleep(1200);
  await t.ev(hp => { Game.s.maxHp = 1000; Game.s.hp = hp; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); }, hp);
  await sleep(400);
  return key;
};
/* A fight won, with a miss first if asked, ending wounded or whole. */
const win = async (t, miss, hp) => {
  await fight(t);
  let key = null;
  if (miss) key = await answer(t, false, false, 1000);
  await answer(t, true, false, 1000);
  await t.ev(hp => { Game.s.hp = hp; }, hp);
  await answer(t, true, true, hp);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  // gear from the chest can change the knight's health; the card was drawn before it
  await t.ev(hp => { Game.s.maxHp = 1000; Game.s.hp = hp; }, hp);
  return key;
};
const card = (t) => t.ev(() => {
  const $ = id => document.getElementById(id);
  return { box: $('camp') ? $('camp').innerText : null, go: !!$('campGo'), q: $('campQ') ? $('campQ').innerText : null,
    choices: document.querySelectorAll('#campChoices .choice').length, done: $('campDone') ? $('campDone').innerText : null,
    key: Campfire.cur ? Campfire.cur.key : null, slips: Campfire.slips.map(s => s.key), hp: Game.s.hp, max: Game.s.maxHp,
    again: !!$('campAgain'), againFits: !$('campAgain') || $('campAgain').getBoundingClientRect().right <= innerWidth + 1,
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});

const rule = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), r = $('campRule'), eg = $('campEg'), ag = $('campAgain'), done = $('campDone');
  const q = Campfire.q, c = q && q.codex;
  return { rule: r ? r.innerText : null, eg: eg ? eg.innerText : null, inRule: !!(eg && eg.closest('#campRule')),
    wantRule: c ? c.rule.replace(/<[^>]+>/g, '').slice(0, 12) : null, hasEg: !!(c && c.eg),
    above: !!(r && ag && (r.compareDocumentPosition(ag) & Node.DOCUMENT_POSITION_FOLLOWING)), inDone: !!(r && done && done.contains(r)),
    right: r ? r.getBoundingClientRect().right : 0, vw: innerWidth, wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'camprule',
  title: "The rule by the fire · a miss at camp shows the topic's rule and its worked example",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
      Campfire.slips = [];
    });
    const slip = await win(t, true, 400);
    const c0 = await card(t);
    t.ok('a wounded victory after a miss offers the camp', !!c0.box && c0.key === slip, JSON.stringify(c0));
    await t.ev(() => document.getElementById('campGo').click());
    await sleep(300);
    await t.ev(() => document.querySelector('#campChoices .choice:not([data-correct="1"])').click());
    await sleep(300);
    let r = await rule(t);
    t.ok('a miss at camp shows the topic\'s rule under the answer', r.wantRule && r.rule && /the rule/i.test(r.rule) && r.inDone, JSON.stringify(r));
    t.ok('with its worked example', r.hasEg && r.eg && /worked example/i.test(r.eg) && r.inRule, JSON.stringify(r));
    t.ok('ahead of the fresh try, inside a 360px phone', r.above && r.right <= r.vw + 1 && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('campAgain').click());
    await sleep(300);
    r = await rule(t);
    t.ok('the fresh try hides it until it is answered', r.rule === null, JSON.stringify(r));
    await t.ev(() => document.querySelector('#campChoices .choice:not([data-correct="1"])').click());
    await sleep(300);
    r = await rule(t);
    t.ok('a miss on the fresh try shows it again', r.rule && /the rule/i.test(r.rule) && r.above, JSON.stringify(r));
    await t.ev(() => document.getElementById('campAgain').click());
    await sleep(300);
    await t.ev(() => document.querySelector('#campChoices .choice[data-correct="1"]').click());
    await sleep(300);
    r = await rule(t);
    t.ok('a right answer shows none', r.rule === null, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
