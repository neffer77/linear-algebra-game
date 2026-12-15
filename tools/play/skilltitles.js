/* Skill titles.
 *
 * Three titles come from the knight skills the Tome keeps: Armsmaster for 25
 * learned, Seasoned Blade for 10 seasoned, Master of Arms for every one, and
 * Strand Warden for one strand of the Tome all seasoned. These
 * checks read the titles page on a phone as the skills come in: the counts,
 * then the first two earned with a banner, then the last. Only the titles
 * record the save already keeps gains them.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const m = {};
  for (const id of ['arms25', 'season10', 'arms', 'warden']) {
    const e = document.querySelector(`#s-prefs .medal[data-title="${id}"]`), w = e && e.querySelector('.tway');
    m[id] = { here: !!e, got: !!e && e.classList.contains('got'), way: w ? w.innerText.trim() : null };
  }
  return { m, titles: Object.keys(Game.s.titles || {}).filter(k => ['arms25', 'season10', 'arms'].includes(k)).sort().join(), tally: SkillBook.tally(),
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'skilltitles',
  title: 'Skill titles · Armsmaster, Seasoned Blade and Master of Arms come from the knight skills learned',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Game.s.topicStats = { powerRule: { c: 5, w: 0, seen: 3 }, vecAdd: { c: 1, w: 0, seen: 1 } }; Titles.check(); UI.go('s-prefs'); });
    await sleep(300);
    let r = await read(t);
    t.ok('Strand Warden counts the strand nearest all seasoned, by name', r.m.warden.here && !r.m.warden.got && /^1\/\d+ · Limits & Derivatives$/.test(r.m.warden.way || ''), JSON.stringify(r.m.warden));
    t.ok('the titles page lists the three skill titles, each counting', r.m.arms25.here && r.m.season10.here && r.m.arms.here && !r.titles &&
      r.m.arms25.way === `${r.tally.got}/25` && r.m.season10.way === `${r.tally.sea}/10` && r.m.arms.way === `${r.tally.got}/${r.tally.all}` && r.wide, JSON.stringify(r));

    // 25 skills learned and 10 seasoned: two titles, and a banner for them
    await t.ev(() => {
      const ks = Object.keys(GEN); Game.s.topicStats = {};
      for (const k of ks) { Game.s.topicStats[k] = { c: 5, w: 0, seen: 2 }; const s = SkillBook.tally(); if (s.got >= 25 && s.sea >= 10) break; }
      Titles.check();
    });
    await sleep(150);
    const ban = await t.ev(() => (document.getElementById('bigBanner') || {}).innerText || '');
    await t.ev(() => UI.go('s-prefs'));
    await sleep(300);
    r = await read(t);
    t.ok('25 skills learned and 10 seasoned earn Armsmaster and Seasoned Blade', r.titles === 'arms25,season10' && r.m.arms25.got && r.m.season10.got && !r.m.arms.got && r.m.arms25.way === null, JSON.stringify(r));
    t.ok('and a banner names one of them', /Armsmaster|Seasoned Blade/.test(ban), ban);
    t.ok('Master of Arms still counts what is left', r.m.arms.way === `${r.tally.got}/${r.tally.all}` && r.tally.got < r.tally.all, JSON.stringify(r.m.arms));

    // every topic met: every skill learned, Master of Arms earned
    await t.ev(() => { for (const k of Object.keys(GEN)) Game.s.topicStats[k] = Game.s.topicStats[k] || { c: 1, w: 0, seen: 1 }; Titles.check(); UI.go('s-prefs'); });
    await sleep(300);
    r = await read(t);
    t.ok('every knight skill learned earns Master of Arms', r.titles === 'arms,arms25,season10' && r.m.arms.got && r.tally.got === r.tally.all, JSON.stringify(r));

    // every skill seasoned: Strand Warden earned too
    await t.ev(() => { for (const k of Object.keys(GEN)) Game.s.topicStats[k] = { c: 5, w: 0, seen: 2 }; Titles.check(); UI.go('s-prefs'); });
    await sleep(300);
    r = await read(t);
    await t.ev(() => UI.go('s-tome'));
    await sleep(300);
    const tr = await t.ev(() => [...document.querySelectorAll('#skillBook .skBookStrand .skStrandN')].map(e => e.textContent.trim()));
    const sm = await t.ev(() => document.querySelector('#skillBook > summary').innerText.trim());
    t.ok('and in the Tome every strand wears the trident, counted on its line', tr.length > 3 && tr.every(x => x.endsWith('🔱') && !x.includes('✓')) && sm.endsWith(`, ${tr.length} strands whole 🔱`), JSON.stringify([sm, tr]));
    await t.ev(() => UI.go('s-prefs'));
    await sleep(200);
    t.ok('a strand all seasoned earns Strand Warden', r.m.warden.got && r.m.warden.way === null && !!(await t.ev(() => Game.s.titles.warden)), JSON.stringify(r.m.warden));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
