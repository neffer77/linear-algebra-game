/* Try a fresh one by the fire.
 *
 * A miss at camp showed the answer and kept the slip for the next camp, and
 * that was all: the working just read could not be tried again until another
 * victory. A miss now offers a fresh question on the same slip, for
 * practice. It counts toward the topic, mends nothing and leaves the slip for
 * the next camp, which still mends; a miss on it offers another. A right
 * answer at camp offers none. These checks win real fights with real answers
 * on a phone. Nothing new is saved.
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

module.exports = {
  name: 'campagain',
  title: 'Try a fresh one by the fire · a miss at camp offers a fresh question on the same slip, for practice',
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
    await t.ev(() => document.getElementById('campGo').click());
    await sleep(300);
    const seen = () => t.ev(() => Game.s.qCount);   // answers counted toward a topic
    let c = await card(t);
    const was = c.hp, s0 = await seen(), q1 = c.q;
    await t.ev(() => document.querySelector('#campChoices .choice:not([data-correct="1"])').click());
    await sleep(300);
    c = await card(t);
    t.ok('a miss at camp offers a fresh try, and it fits a phone', c.again && c.againFits && c.done.includes('It stays for your next camp.'), JSON.stringify(c));
    await t.ev(() => document.getElementById('campAgain').click());
    await sleep(300);
    c = await card(t);
    t.ok('the fresh try asks a new question on the same slip', !!c.q && c.choices === 4 && c.key === slip && !c.done && !c.again, JSON.stringify([q1, c]));
    await t.ev(() => document.querySelector('#campChoices .choice:not([data-correct="1"])').click());
    await sleep(300);
    c = await card(t);
    t.ok('a miss on it shows the answer and offers another', c.done.includes('The answer was') && c.again, JSON.stringify(c));
    await t.ev(() => document.getElementById('campAgain').click());
    await sleep(300);
    await t.ev(() => document.querySelector('#campChoices .choice[data-correct="1"]').click());
    await sleep(300);
    c = await card(t);
    t.ok('a right fresh try says so and offers no more', c.done.includes('Right this time.') && c.done.includes('next camp') && !c.again, JSON.stringify(c));
    t.ok('it mends nothing and the slip still waits', c.hp === was && c.slips.includes(slip), JSON.stringify([was, c]));
    t.ok('and every answer by the fire counted toward the topic', await seen() === s0 + 3, JSON.stringify([s0, await seen()]));
    // the next camp still mends, and a right answer there offers no fresh try
    await win(t, false, 300);
    c = await card(t);
    t.ok('the next wounded victory offers the camp on the same slip', !!c.box && c.key === slip, JSON.stringify(c));
    await t.ev(() => document.getElementById('campGo').click());
    await sleep(300);
    await t.ev(() => document.querySelector('#campChoices .choice[data-correct="1"]').click());
    await sleep(300);
    c = await card(t);
    t.ok('a right answer there mends and offers no fresh try', c.hp > 300 && !c.again && !c.slips.includes(slip), JSON.stringify(c));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
