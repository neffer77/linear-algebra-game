/* Traps walked past, kept.
 *
 * Every old trap walked past is kept on the save by topic, with the traps
 * walked past all told; from the second, the verdict says how many, and on
 * the topic. These checks miss and walk past for real in the Training
 * Grounds on a 320px phone.
 */
'use strict';

module.exports = {
  name: 'dodgekept',
  dodgekept: true,
  title: 'Traps walked past, kept · counted by topic, said in the verdict from the second',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const round = () => t.ev(() => {
      Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = false;
      UI.go('s-train'); Train.startPool('dot');
      let sig = null, passed = null;
      for (let i = 0; i < 60 && !sig; i++) {
        const why = Train.step().why || {}, btns = [...document.querySelectorAll('#tChoices .choice')];
        const b = btns.find(x => x.dataset.correct !== '1' && why[x.innerHTML]);
        if (b) sig = Slips.sig(why[b.innerHTML]);
        (b || btns.find(x => x.dataset.correct === '1') || btns[0]).click(); Train.next();
      }
      for (let i = 0; i < 80 && passed === null; i++) {
        const why = Train.step().why || {}, btns = [...document.querySelectorAll('#tChoices .choice')];
        const offered = btns.some(x => why[x.innerHTML] && Slips.sig(why[x.innerHTML]) === sig);
        (btns.find(x => x.dataset.correct === '1') || btns[0]).click();
        const d = document.querySelector('#tExplain .miss.dodge');
        if (offered) passed = d ? d.innerText.replace(/\s+/g, ' ').trim() : '(none)';
        Train.next();
      }
      const w = document.documentElement.scrollWidth <= innerWidth;
      Train.quit(); Prefs.d.lessons = was;
      return { passed, w, by: Game.s.dodgeBy || null, n: Game.s.dodgeN || 0 };
    });
    let r = await round();
    t.ok('a first trap walked past says no count', !!r.passed && r.passed.endsWith('You walked past it.'), JSON.stringify(r));
    t.ok('and is kept by topic', r.n >= 1 && r.by && r.by.dot >= 1, JSON.stringify(r));
    const n1 = r.n;
    r = await round();
    t.ok('the next says the traps walked past all told, and on the topic', !!r.passed && r.passed.includes(`${r.n} old traps walked past all told, ${r.by.dot} on Dot Product.`), JSON.stringify(r));
    t.ok('counted on from the last', r.n > n1, JSON.stringify([n1, r]));
    t.ok('and fits a 320px phone', r.w);
    await t.ev(() => UI.go('s-title'));
  }
};
