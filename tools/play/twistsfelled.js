/* Twists felled this sitting.
 *
 * Each elite twist felled is kept for the sitting. These checks win a swift
 * elite on a phone and read the card's line, win a second swift and read that
 * it says nothing, win a veiled elite and read the count go to two, then open
 * the Bestiary and read the two twists marked and counted. Nothing new is
 * saved.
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
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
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
const line = t => t.ev(() => { const e = document.getElementById('twistLine'), b = e && e.getBoundingClientRect();
  return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });

module.exports = {
  name: 'twistsfelled',
  title: 'Twists felled this sitting · the card says a twist new to the sitting, and the Bestiary marks it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; });
    const n = await t.ev(() => Elite.ORDER.length);   // every twist there is, so a new one moves no count here
    await win(t, 'swift'); await finish(t);
    let r = await line(t);
    t.ok('a first twist felled is said on the card, on a phone', r.text === `⭐ A twist new to this sitting: 💨 Swift, 1 of ${n} felled.` && r.fits && r.wide, JSON.stringify(r));
    await win(t, 'swift'); await finish(t);
    r = await line(t);
    t.ok('the same twist again says nothing', r.text === null, JSON.stringify(r));
    await win(t, 'veiled'); await finish(t);
    r = await line(t);
    t.ok('a second twist counts two', r.text === `⭐ A twist new to this sitting: 🌫️ Veiled, 2 of ${n} felled.`, JSON.stringify(r));
    await t.ev(() => { UI.go('s-map'); UI.go('s-bestiary'); });
    await sleep(150);
    const p = await t.ev(() => {
      const d = document.getElementById('bestEliteList'); if (d) d.open = true;
      const rows = d ? [...d.querySelectorAll('.bestElite')] : [];
      return { summary: d ? d.querySelector('summary').textContent : '', marked: rows.filter(r => r.querySelector('.twistFelled')).map(r => r.dataset.k).sort().join(),
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the Bestiary marks the two and counts them', p.summary.endsWith(' · 2 felled this sitting') && p.marked === 'swift,veiled' && p.wide, JSON.stringify(p));
    await t.ev(() => { [Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
