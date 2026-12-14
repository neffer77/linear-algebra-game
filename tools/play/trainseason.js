/* Seasoned in the yard.
 *
 * The Tome names the learned skill nearest to seasoned with a button to
 * practise its topic. These checks follow that button on a phone: a knight
 * whose power rule is struck true three times taps Practise, lands in the
 * Training Grounds on a power rule riddle, answers it right, and the note
 * under the answer says the skill is seasoned. The Tome then marks it ⚡ and
 * names no skill nearest. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'trainseason',
  title: 'Seasoned in the yard · the Tome\'s practise button leads to the answer that seasons a skill, said under it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Lyra');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.lessons = false; Game.s.topicStats = { powerRule: { c: 3, w: 0, m: 0.6, seen: 4 } }; SkillBook.open = true; UI.go('s-tome'); });
    await sleep(300);
    const nx = await t.ev(() => ({ text: (document.getElementById('skNext') || {}).innerText || '', go: !!document.getElementById('skNextGo') }));
    t.ok('the Tome names the power rule nearest to seasoned, one strike away', /one more true strike on Power Rule\./.test(nx.text) && nx.go, JSON.stringify(nx));
    await t.ev(() => document.getElementById('skNextGo').click());
    await sleep(600);
    const tr = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, key: Train.cur && Train.cur.key, n: document.querySelectorAll('#tChoices .choice').length }));
    t.ok('the button opens the Training Grounds on a power rule riddle', tr.screen === 's-train' && tr.key === 'powerRule' && tr.n > 0, JSON.stringify(tr));
    await t.ev(() => document.querySelector('#tChoices .choice[data-correct="1"]').click());
    await sleep(400);
    const n = await t.ev(() => { const e = document.getElementById('tSeasoned'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, c: Game.s.topicStats.powerRule.c, fits: !!b && b.right <= innerWidth + 1 && b.height > 0, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the right answer says the skill is seasoned, under it, on a phone', /^⚡ Skill seasoned: .*Exponent Strike.*\. In a fight it now opens on the final blow\.$/.test(n.text || '') && n.c > 3 && n.fits && n.wide, JSON.stringify(n));
    await t.ev(() => { Train.quit && Train.quit(); UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    const after = await t.ev(() => ({ next: !!document.getElementById('skNext'), mark: ((document.querySelector('#skillBook button[data-k="powerRule"] b') || {}).innerText || '') }));
    t.ok('back in the Tome the skill is marked ⚡ and none is named nearest', !after.next && /⚡$/.test(after.mark), JSON.stringify(after));
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
