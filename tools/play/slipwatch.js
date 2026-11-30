/* The slip to watch for.
 *
 * A slip made twice on a topic was named after the second miss and then
 * forgotten by the next question. Now, until the player walks past that trap,
 * the next question on the topic names it above the choices. These checks
 * miss for real in the Training Grounds on a 320px phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'slipwatch',
  title: 'The slip to watch for · a slip made twice is named above the next question on its topic',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const r = await t.ev(() => {
      Prefs.d.motion = false; const was = Prefs.d.lessons; Prefs.d.lessons = false;
      UI.go('s-train'); Train.startPool('dot');
      let sig = null, n = 0, before = 0, at = null;
      for (let i = 0; i < 60 && n < 2; i++) {
        const why = Train.step().why || {}, btns = [...document.querySelectorAll('#tChoices .choice')];
        if (document.querySelector('#tCard .watch')) before++;
        let b = null;
        if (!sig) { b = btns.find(x => x.dataset.correct !== '1' && why[x.innerHTML]); if (b) sig = Slips.sig(why[b.innerHTML]); }
        else b = btns.find(x => x.dataset.correct !== '1' && why[x.innerHTML] && Slips.sig(why[x.innerHTML]) === sig);
        if (b) n++;
        else b = btns.find(x => x.dataset.correct === '1') || btns[0];
        b.click(); Train.next();
      }
      const el = document.querySelector('#tCard .watch'), box = el && el.getBoundingClientRect();
      at = { n, before, text: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, right: box ? box.right : 0, vw: innerWidth, w: document.documentElement.scrollWidth };
      // then walk past that trap with the right answer: the verdict names it
      for (let i = 0; i < 60 && !at.passed; i++) {
        const why = Train.step().why || {}, btns = [...document.querySelectorAll('#tChoices .choice')];
        const offered = btns.some(x => why[x.innerHTML] && Slips.sig(why[x.innerHTML]) === sig);
        (btns.find(x => x.dataset.correct === '1') || btns[0]).click();
        const d = document.querySelector('#tExplain .miss.dodge');
        if (offered) at.passed = d ? d.innerText.replace(/\s+/g, ' ').trim() : '(none)';
        Train.next();
      }
      at.after = !!document.querySelector('#tCard .watch');
      Train.quit();
      UI.go('s-train'); Train.startPool('cross');
      at.other = !!document.querySelector('#tCard .watch');
      Train.quit(); Prefs.d.lessons = was;
      return at;
    });
    t.ok('the first miss names no slip to watch', r.n === 2 && r.before === 0, JSON.stringify(r));
    t.ok('after the same slip twice, the next question names it', !!r.text && r.text.startsWith('🔁 Your slip here, 2 times:') && r.text.endsWith('Check for it before you pick.'), JSON.stringify(r));
    t.ok('it fits a 320px phone', r.right <= r.vw + 1 && r.w <= r.vw, JSON.stringify(r));
    t.ok('another topic names none', r.other === false, JSON.stringify(r));
    t.ok('walking past the trap names it in the verdict', !!r.passed && r.passed.startsWith('🎯 Not caught this time. The trap that got you before was right there: ') && r.passed.endsWith('You walked past it.'), JSON.stringify(r));
    t.ok('and the next question no longer names it', r.after === false, JSON.stringify(r));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
