/* The wrong kind, named in the yard.
 *
 * A miss in the Training Grounds whose pick is another kind of thing than
 * the answer says so, as a fight's does. These checks drill cross products
 * on a phone, pick a plain number where the answer is a vector and read the
 * line, then pick a wrong vector and see none. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'kindyard',
  title: 'The wrong kind, named in the yard · a miss of another kind than the answer says so',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const r = await t.ev(() => {
      Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = false;
      UI.go('s-train'); Train.startPool('cross');
      const read = () => { const e = document.querySelector('#tExplain .kindSlip'), b = e && e.getBoundingClientRect();
        return { text: e ? e.innerText.replace(/\s+/g, ' ').trim() : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; };
      const out = {};
      for (let i = 0; i < 80 && !(out.num && out.vec); i++) {
        const a = Train.step().a, btns = [...document.querySelectorAll('#tChoices .choice')];
        const want = !out.num ? 'number' : 'vector';
        const b = KindUp.kind(a) === 'vector' && btns.find(x => x.dataset.correct !== '1' && KindUp.kind(x.innerHTML) === want);
        if (b) { b.click(); out[!out.num ? 'num' : 'vec'] = read(); }
        else (btns.find(x => x.dataset.correct === '1') || btns[0]).click();
        Train.next();
      }
      Train.quit(); Prefs.d.lessons = was;
      return out;
    });
    t.ok('a number picked for a cross product says the kind slip', !!r.num && r.num.text === '🧩 You chose a number, but this comes out as a vector: a list of components, one for each direction.', JSON.stringify(r));
    t.ok('and fits a 320px phone', !!r.num && r.num.fits && r.num.wide, JSON.stringify(r));
    t.ok('a wrong vector is the right kind, and says nothing of kinds', !!r.vec && r.vec.text === null, JSON.stringify(r));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
