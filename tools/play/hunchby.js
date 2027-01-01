/* Hunches by kind.
 *
 * Each hunch called is kept on the save by its kind, with how many were
 * right; from five of a kind the line after a hunch says how often that kind
 * has been right and that a weak kind comes up more, and a hunch off gives
 * the rule of thumb for its kind. These checks judge a sign hunch off on a
 * phone, for a knight whose sign hunches have been weak.
 */
'use strict';

module.exports = {
  name: 'hunchby',
  title: 'Hunches by kind · each kind kept, the weak kind asked more, a rule of thumb when off',
  viewport: { width: 390, height: 844 },
  hunch: true,
  hunchby: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(() => {
      Game.s.hunchBy = { sign: { n: 4, r: 1 } };
      const row = document.createElement('div'); row.id = 'hunchRow'; row.className = 'small'; document.body.appendChild(row);
      const B = { mode: 'campaign', cur: { a: '-6' } };
      B.hunch = { for: B.cur, live: true, kind: 'sign', sign: 'negative', s: 'positive' };
      Hunch.fight(B, true);
      const out = { text: row.textContent, by: Game.s.hunchBy, weak: Hunch.weak(), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      row.remove();
      return out;
    });
    t.ok('the hunch is kept by its kind', r.by.sign.n === 5 && r.by.sign.r === 1, JSON.stringify(r.by));
    t.ok('from five, the line says how often that kind is right, and that it comes up more', /Your sign hunches: 1 of 5 right, so they come up more\./.test(r.text), r.text);
    t.ok('a hunch off gives the rule of thumb for its kind', /💡 Count the minus signs before you work/.test(r.text), r.text);
    t.eq('the weak kind is the sign', r.weak, 'sign');
    t.ok('it fits a phone', r.wide);
  },
};
