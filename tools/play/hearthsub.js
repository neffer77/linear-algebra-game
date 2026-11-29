/* The streak card says it once.
 *
 * The title's streak card said "come back tomorrow" in its line and again in
 * the tip under it. Now the line gives way where the tip says it. These
 * checks reload a real knight on a 320px phone. Nothing new is saved.
 */
'use strict';

const read = (t) => t.ev(() => {
  const el = document.getElementById('streakRow'), sub = document.getElementById('hearthSub');
  return { text: el ? el.innerText.replace(/\s+/g, ' ').trim() : '', sub: sub ? sub.innerText : null,
    right: el && el.firstElementChild ? el.firstElementChild.getBoundingClientRect().right : 0, vw: innerWidth };
});

module.exports = {
  name: 'hearthsub',
  title: 'The streak card says it once · "come back tomorrow" is said in one line, not two',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const set = (d) => t.ev((d) => { Game.s.streak = { days: d, last: dayKey(new Date()) }; Game.save(); }, d);

    await set(3); await t.reload();
    let r = await read(t);
    t.ok('three days in a row', /^3 days in a row/.test(r.text), r.text);
    t.eq('says come back tomorrow once', (r.text.match(/come back tomorrow/gi) || []).length, 1);
    t.eq('in the tip, with the line giving way', r.sub, null);
    t.ok('it fits a 320px phone', r.right <= r.vw, JSON.stringify(r));

    await set(1); await t.reload();
    r = await read(t);
    t.eq('a first day still says a streak begins', r.sub, 'A streak begins.');

    await t.ev(() => { UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
