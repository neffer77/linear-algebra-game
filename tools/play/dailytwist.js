/* The day's twist.
 *
 * Two days in three the Daily Skirmish wears a twist read from the date:
 * veiled, its riddles without their names, or hooded, its answers hooded
 * until asked for. These checks set each day's twist in turn, read the map
 * card on a phone, start a run and play a riddle through its buttons, and
 * read the result. Nothing new is saved.
 */
'use strict';

const day = (t, k) => t.ev(async k => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Daily.twist = () => k;
  UI.go('s-shop'); UI.go('s-map');
  const c = document.getElementById('dailyTwist');
  const out = { card: c ? c.innerText.replace(/\s+/g, ' ').trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  document.querySelectorAll('.toast').forEach(d => d.remove());
  Daily.start(); await wait(300);
  out.elite = Battle.foe.elite;
  out.toast = [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | ');
  out.topic = document.getElementById('qtopic').textContent.trim();   // as written, not as the header's capitals show it
  const box = document.getElementById('choices'), hb = document.getElementById('hoodShow');
  out.hood = !!hb && box.classList.contains('hooded');
  out.shownBefore = [...box.querySelectorAll('.choice')].filter(b => b.offsetParent !== null).length;
  if (hb) hb.click();
  out.shownAfter = [...box.querySelectorAll('.choice')].filter(b => b.offsetParent !== null).length;
  const s0 = Daily.score;
  box.querySelector('.choice[data-correct="1"]').click(); await wait(100);
  out.pts = Daily.score - s0;
  Battle.flee(); R.unseed();
  Daily.score = 500; Daily.missed = []; Daily.finish(); await wait(200);
  const l = document.getElementById('dTwist');
  out.line = l ? l.innerText.trim() : null;
  const nx = document.getElementById('dNext'); out.next = nx ? nx.innerText.trim() : null;
  out.wideResult = document.documentElement.scrollWidth <= innerWidth + 1;
  return out;
}, k);

module.exports = {
  name: 'dailytwist',
  title: "The day's twist · two days in three the daily is veiled or hooded",
  viewport: { width: 360, height: 780 },
  hooded: true,
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { window.__tw = Daily.twist; window.__daily = JSON.stringify(Game.s.daily || null); UI.go('s-map'); return Object.keys(Game.s).sort().join(); });

    const h = await day(t, 'hooded');
    t.eq('a hooded day says so on the map card, with what it does and pays', h.card,
      '🙈 Hooded today: the answers stay hooded until you ask, so work each one out first. Each right answer scores a tenth more.');
    t.ok('and fits a phone', h.wide, 'the map scrolls sideways');
    t.eq('the straw knight wears the twist', h.elite, 'hooded');
    t.ok('without being announced as an elite', !/Elite!/.test(h.toast), h.toast);
    t.ok("the riddle's answers come hooded under one button", h.hood && h.shownBefore === 0, JSON.stringify(h));
    t.ok('which shows them', h.shownAfter >= 2, JSON.stringify(h));
    t.ok('a right answer scores', h.pts > 0, String(h.pts));
    t.eq('the result says it was a hooded day', h.line, '🙈 A hooded day: each right answer scored a tenth more.');
    t.eq('and what tomorrow brings', h.next, 'Tomorrow is hooded: the answers stay hooded until you ask, so work each one out first.');
    t.ok('and fits a phone', h.wideResult, 'the result scrolls sideways');

    const v = await day(t, 'veiled');
    t.eq('a veiled day says so on the map card', v.card,
      '🌫️ Veiled today: the riddles come without their names, so name each rule yourself. Each right answer scores a tenth more.');
    t.ok("the riddle keeps its topic's name to itself", v.topic.startsWith('🌫️ Veiled: name its rule yourself') && v.elite === 'veiled', v.topic);
    t.ok('and its answers are on show', !v.hood && v.shownBefore >= 2, JSON.stringify(v));
    t.eq('the result says it was a veiled day', v.line, '🌫️ A veiled day: each right answer scored a tenth more.');

    const p = await day(t, null);
    t.ok('a plain day names no twist on the map card', p.card === null, String(p.card));
    t.ok('nor in the fight', !p.elite && !/Veiled/.test(p.topic) && !p.hood && p.shownBefore >= 2, JSON.stringify(p));
    t.ok('nor on the result', p.line === null, String(p.line));
    t.eq('and a plain tomorrow is said as one', p.next, 'Tomorrow is a plain day, with no twist.');

    await t.ev(() => { Daily.twist = window.__tw; const d = JSON.parse(window.__daily); if (d) Game.s.daily = d; else delete Game.s.daily; Game.save(); UI.go('s-map'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    t.ok('nor the twist in the day', await t.ev(() => !/"tw"|twist/i.test(JSON.stringify(Game.s.daily || {}))));
  },
};
