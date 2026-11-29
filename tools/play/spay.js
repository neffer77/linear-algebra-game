/* What an S still pays.
 *
 * A foe's first S pays its gold again, but the map said so nowhere: a won
 * fight's row showed its best grade and its gold. Now a foe beaten below S
 * says under its gold what its first S pays ("⭐ S +52"), and once it is
 * beaten at S the line goes. These checks run on a phone. Nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'spay',
  title: 'What an S still pays · a won fight below S says its first S pays its gold again',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const rows = await t.ev(() => {
      Game.s.cleared = { '0:0': 'S', '0:1': 'A', '0:2': true };
      UI.go('s-map');
      const det = document.getElementById('realm-0'); if (det) det.open = true;
      return [...document.querySelectorAll('#realm-0 .node.slim')].map(n => {
        const p = n.querySelector('.sPay'), r = n.getBoundingClientRect();
        return { pay: p ? p.innerText.trim() : null, gold: n.querySelector('.sgold').innerText.split('\n')[0].trim(), fits: r.right <= innerWidth + 1 };
      });
    });
    const golds = await t.ev(() => REALMS[0].foes.map(f => f.gold));
    t.ok('three won fights take short rows that fit on a phone', rows.length === 3 && rows.every(r => r.fits), JSON.stringify(rows));
    t.ok('a foe at S promises nothing more', rows[0] && rows[0].pay === null && rows[0].gold === `🪙 ${golds[0]}`, JSON.stringify(rows[0]));
    t.ok('a foe at A says its first S pays its gold again', rows[1] && rows[1].pay === `⭐ S +${golds[1]}`, JSON.stringify(rows[1]));
    t.ok('and so does one beaten before grades were kept', rows[2] && rows[2].pay === `⭐ S +${golds[2]}`, JSON.stringify(rows[2]));
    // the promise is kept: a win at S on the A foe pays that much more than the same win at A did
    const paid = await t.ev(() => Grade.sBonus('A', 'S', REALMS[0].foes[1]));
    t.eq('a win at S pays what the row said', paid, golds[1]);
    await t.ev(() => { Game.s.cleared = {}; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
