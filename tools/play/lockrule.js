/* The rule on the lock.
 *
 * A chest riddle missed shows the topic's rule under the answer, with its
 * worked example; one answered right shows neither. These checks win real
 * fights, open real chests and answer their riddles on a phone. Nothing new
 * is saved.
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
const answer = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    // a first fight may open as a ladder; answer a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
// a clean win on a topic whose rule has a worked example, and its chest open
const win = async (t) => {
  await fight(t); await answer(t);
  await t.ev(() => {
    const k = REALMS[0].pool.find(k => { const q = buildQuestion(k, 1); return q.codex && q.codex.rule && q.codex.eg; });
    if (k) { Battle.cur = buildQuestion(k, 1); Battle.renderStep(); }
    window.__rr = Loot.rollRarity; Loot.rollRarity = () => 'common';
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    // a first fight may open as a ladder; answer a plain question
    Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { Loot.rollRarity = window.__rr || Loot.rollRarity; const b = document.getElementById('criddle'); if (b) b.click(); });
  await sleep(300);
};
const look = (t) => t.ev(() => {
  const $ = id => document.getElementById(id), q = ChestRiddle.q || window.__lockQ, c = q && q.codex;
  return { out: $('criddleOut') ? $('criddleOut').innerText : null, rule: $('lockRule') ? $('lockRule').innerText : null, eg: $('lockEg') ? $('lockEg').innerText : null,
    want: c ? { rule: c.rule, eg: c.eg } : null,
    // the label is drawn in capitals, and innerText reads it as drawn
    under: !!$('lockRule') && $('criddleOut').innerText.toLowerCase().indexOf('the answer was') < $('criddleOut').innerText.toLowerCase().indexOf('the rule'),
    fits: $('chest').scrollWidth <= innerWidth + 1 && (!$('lockRule') || $('lockRule').getBoundingClientRect().right <= innerWidth + 1) };
});
// the riddle's question, kept before it is answered (answering clears it)
const keepQ = (t) => t.ev(() => { window.__lockQ = ChestRiddle.q; const c = ChestRiddle.q && ChestRiddle.q.codex;
  return { asked: !!ChestRiddle.q, rule: !!(c && c.rule), eg: !!(c && c.eg) }; });
const plain = (t, html) => t.ev(h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.innerText.trim().slice(0, 24); }, html);

module.exports = {
  name: 'lockrule',
  title: 'The rule on the lock · a missed chest riddle shows the topic\'s rule and its worked example',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = [Bounty.bump, Bounty.claim, Quarry.of]; Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; });

    // A miss.
    await win(t);
    let q = await keepQ(t);
    t.ok('a chest riddle is asked on a topic with a rule and a worked example', q.asked && q.rule && q.eg, JSON.stringify(q));
    await t.ev(() => document.querySelector('#criddleChoices .choice:not([data-correct="1"])').click());
    await sleep(500);
    let c = await look(t);
    t.ok('a miss shows the lock holding and the answer', !!c.out && c.out.includes('The lock holds') && c.out.includes('The answer was'), JSON.stringify(c));
    t.ok('and the topic\'s rule under it', !!c.rule && c.rule.toLowerCase().includes('the rule') && c.rule.includes(await plain(t, c.want.rule)) && c.under, JSON.stringify(c));
    t.ok('with its worked example', !!c.eg && c.eg.toLowerCase().includes('a worked example') && c.eg.includes(await plain(t, c.want.eg)), JSON.stringify(c));
    t.ok('inside a 360px phone', c.fits, JSON.stringify(c));
    await t.ev(() => document.getElementById('cbtn').click());
    await sleep(400);

    // A right answer.
    await win(t);
    q = await keepQ(t);
    await t.ev(() => document.querySelector('#criddleChoices .choice[data-correct="1"]').click());
    await sleep(500);
    c = await look(t);
    t.ok('a right answer raises the find and shows no rule', q.asked && !!c.out && c.out.includes('The lock gives') && c.rule === null && c.eg === null, JSON.stringify(c));
    await t.ev(() => document.getElementById('cbtn').click());
    await sleep(400);

    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; delete window.__lockQ; });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys);
  }
};
