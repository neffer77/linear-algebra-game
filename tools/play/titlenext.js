/* The title says what is next.
 *
 * Continue as a knight said nothing of where it led. Now the panel under the
 * level names the next foe on the road and its realm (a champion crowned
 * with 👑), and once every foe has fallen it says so in gold. An unfinished
 * descent keeps its own panel. These checks run on a phone. Nothing new is
 * saved.
 */
'use strict';

module.exports = {
  name: 'titlenext',
  title: 'The title says what is next · the next foe on the road and its realm',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = () => t.ev(() => { UI.go('s-title'); const e = document.getElementById('titleNext'); return e ? { text: e.innerText, colour: e.style.color, fits: e.getBoundingClientRect().right <= innerWidth } : null; });
    let l = await look();
    const first = await t.ev(() => { const n = UI.nextFoe(); return `Next on the road: ${n.f.boss ? '👑 ' : ''}${n.f.nm} in ${n.r.nm}`; });
    t.ok('a new knight is told the first foe and its realm', l && l.text === first && l.fits, JSON.stringify(l));
    const boss = await t.ev(() => {
      const r = REALMS[0], bi = r.foes.findIndex(f => f.boss);
      Game.s.cleared = {}; for (let i = 0; i < bi; i++) Game.s.cleared['0:' + i] = 1;
      return r.foes[bi].nm;
    });
    l = await look();
    t.ok('a champion next is crowned', l && l.text.startsWith('Next on the road: 👑 ' + boss), JSON.stringify(l));
    await t.ev(() => { Game.s.cleared = {}; REALMS.forEach((r, ri) => r.foes.forEach((f, fi) => { Game.s.cleared[ri + ':' + fi] = 1; })); });
    l = await look();
    t.ok('a finished road is said in gold', l && l.text === '👑 Every foe on the road has fallen.' && /gold/.test(l.colour), JSON.stringify(l));
    await t.ev(() => { Game.s.cleared = {}; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
