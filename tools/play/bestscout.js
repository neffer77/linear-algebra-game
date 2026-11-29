/* Scout a foe from the Bestiary.
 *
 * Scouting a foe's weak point, its rule and one question on it, was offered
 * only on the victory card for the next foe. Now every beaten foe's page in the
 * Bestiary offers it too, so a knight going back for an S can study first and
 * fight prepared. These checks run on a phone. Nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestscout',
  title: 'Scout a foe from the Bestiary · study its weak point, then fight prepared',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => { Object.assign(Game.s.cleared, { '0:0': 'A', '0:1': 'B' }); UI.go('s-map'); });
    await t.tap('btnBest');
    await sleep(100);
    const foe = await t.ev(() => ({ nm: REALMS[0].foes[0].nm, label: TOPIC_LABEL[Weak.OF[REALMS[0].foes[0].nm]] }));
    let p = await t.ev(() => { const b = document.querySelector('#best-0-0 .bestScout'); return b ? b.innerText.trim() : null; });
    t.eq('a beaten foe\'s page offers to scout it', p, '🔍 Scout its weak point');
    await t.ev(() => document.querySelector('#best-0-1 .bestScout').click());
    await sleep(200);
    await t.ev(() => document.querySelector('#best-0-0 .bestScout').click());
    await sleep(200);
    p = await t.ev(() => { const c = document.getElementById('scoutCard');
      return { boxes: document.querySelectorAll('#scoutBox').length, here: !!(c && c.closest('#best-0-0')), text: c ? c.innerText : '',
               choices: document.querySelectorAll('#scoutChoices .choice').length, otherBtn: !!document.querySelector('#best-0-1 .bestScout') && document.querySelector('#best-0-1 .bestScout').style.display !== 'none',
               w: document.documentElement.scrollWidth, vw: innerWidth }; });
    t.ok('scouting opens under that page with its weak point named', p.here && p.text.includes(`Scouting ${foe.nm}`) && p.text.includes(foe.label) && p.choices === 4, JSON.stringify(p));
    t.ok('a second page moves the one card there, and the page it left offers it again', p.boxes === 1 && p.here && p.otherBtn, JSON.stringify(p));
    t.ok('it fits a phone', p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => document.querySelector('#scoutChoices .choice[data-correct="1"]').click());
    await sleep(200);
    p = await t.ev(() => { const r = document.getElementById('scoutReady'); return { ready: r ? r.innerText.trim() : null, at: Scout.ready(0, 0) }; });
    t.ok('a right answer prepares the knight, said on the page', p.at && p.ready && p.ready.includes(`Prepared for ${foe.nm}`), JSON.stringify(p));
    await t.ev(() => { UI.go('s-map'); });
    await t.tap('btnBest');
    await sleep(100);
    p = await t.ev(() => ({ ready: !!document.querySelector('#best-0-0 #scoutReady'), btn: !!document.querySelector('#best-0-0 .bestScout') }));
    t.ok('the page says it is scouted, in place of the offer', p.ready && !p.btn, JSON.stringify(p));
    await t.ev(() => { Elite.force = null; Elite._odds = Elite.CHANCE; Elite.CHANCE = 0; });
    await t.ev(() => document.querySelector('#best-0-0 button').click());
    await sleep(300);
    p = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, nm: Battle.foe.nm, prepared: Battle.prepared, left: Scout.ready(0, 0) }));
    t.ok('fighting again from the page is fought prepared', p.screen === 's-battle' && p.nm === foe.nm && p.prepared === true && !p.left, JSON.stringify(p));
    await t.ev(() => { Elite.CHANCE = Elite._odds; delete Elite._odds; Battle.flee(); });
    await t.ev(() => { ['0:0', '0:1'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
