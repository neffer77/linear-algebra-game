/* The wayfarer's question, named.
 *
 * A wayfarer offered a prize for an answer and kept the question hidden until
 * the knight agreed. The meeting now says the topic and the knight's mastery
 * of it above the button. These checks read each kind of meeting on a phone.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'waytopic',
  title: 'The wayfarer\'s question, named · a meeting says the topic and your mastery before you answer',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const key = await t.ev(() => REALMS[0].pool.find(k => GEN[k]));
    for (let i = 0; i < 4; i++) {
      const got = await t.ev(({ i, key }) => {
        UI.go('s-result');
        const w = { kind: Wayfarer.KINDS[i], ri: 0, key };
        document.getElementById('resultBody').innerHTML = Wayfarer.html(w);
        const el = document.getElementById('wayTopic'), go = document.getElementById('wayGo'), r = el.getBoundingClientRect();
        return { text: el.innerText.trim(), pct: Math.round(Mastery.eff(key) * 100), nm: TOPIC_LABEL[key] || key,
          above: !!(el.compareDocumentPosition(go) & Node.DOCUMENT_POSITION_FOLLOWING),
          fits: r.left >= 0 && r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      }, { i, key });
      t.ok(`meeting ${i + 1} names the topic and your mastery above the button`, got.text === `📖 The question is on ${got.nm}: you are at ${got.pct}%` && got.above, JSON.stringify(got));
      t.ok(`and it fits a phone`, got.fits && got.wide, JSON.stringify(got));
    }
    await t.ev(() => document.getElementById('wayGo').click());
    await sleep(200);
    t.ok('the question asked is on the topic named', await t.ev(key => !!Wayfarer.q && Wayfarer.q.key === key && !!document.getElementById('wayQ'), key), 'another topic was asked');
    await t.ev(() => { Wayfarer.cur = null; Wayfarer.q = null; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
