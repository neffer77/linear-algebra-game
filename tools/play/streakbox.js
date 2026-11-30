/* The streak card belongs to the knight shown.
 *
 * The title's streak card was drawn once, as the game opened, so a knight
 * picked from the hall wore the last knight's streak, and the panel above it
 * said the streak again ("🔥 2 day streak" over "2 days in a row"). The card
 * is drawn with the title now, for the knight shown, and is the one place on
 * the title that counts the days. These checks reload a real knight and pick
 * another on a 320px phone. Nothing new is saved.
 */
'use strict';

const read = (t) => t.ev(() => {
  const el = document.getElementById('streakRow'), st = document.getElementById('titleState');
  return { card: el ? el.innerText.replace(/\s+/g, ' ').trim() : '', state: st ? st.innerText.replace(/\s+/g, ' ').trim() : '',
    right: el && el.firstElementChild ? el.firstElementChild.getBoundingClientRect().right : 0, vw: innerWidth };
});

module.exports = {
  name: 'streakbox',
  title: 'The streak card belongs to the knight shown · drawn with the title, and said once',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Game.s.streak = { days: 4, last: dayKey(new Date()) }; Game.save(); });
    await t.reload();
    let r = await read(t);
    t.ok('the card counts four days', /^4 days in a row/.test(r.card) && r.right <= r.vw, JSON.stringify(r));
    t.ok('and the panel above it does not say the streak again', !/day streak|🔥/.test(r.state) && /Level \d+ · 🪙 \d+ gold/.test(r.state), r.state);

    const ids = await t.ev(() => { const ada = Profiles.r.active, bea = Profiles.create('Bea'); Knights.pick(bea.id); return { ada, bea: bea.id }; });
    r = await read(t);
    t.ok('a new knight picked from the hall has no streak card', r.card === '', JSON.stringify(r));
    await t.ev((id) => Knights.pick(id), ids.ada);
    r = await read(t);
    t.ok('and picking the first knight again brings its four days back', /^4 days in a row/.test(r.card), JSON.stringify(r));
    await t.ev((ids) => { Profiles.remove(ids.bea); Knights.pick(ids.ada); }, ids);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
