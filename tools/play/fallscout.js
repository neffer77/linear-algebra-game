/* Scout the foe that felled you.
 *
 * A fall offered a rest and a retry against the same foe, and the one way to
 * meet a foe prepared came only on a victory card. Now a campaign fall offers
 * to scout it too, under the retry, and the retry is fought prepared. These
 * checks fall and scout on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'fallscout',
  title: 'Scout the foe that felled you · a fall offers its weak point, and the retry is fought prepared',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const nm = await t.ev(() => REALMS[0].foes[0].nm);
    await t.ev(() => {
      Battle.flee();
      Prefs.d.motion = false; Prefs.d.lessons = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Scout.at = null;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Battle.lose();
    });
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(400);
    const offer = await t.ev(() => {
      const b = document.getElementById('scoutGo'), tr = document.getElementById('tryAgain');
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { text: b.textContent.trim(), under: !!(tr && (tr.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)),
        fits: r.left >= 0 && r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('a fall offers to scout the foe that felled you, under the retry', offer && offer.text === `🔍 Scout ${nm}: study its weak point first` && offer.under, JSON.stringify(offer));
    t.ok('and it fits a phone', offer && offer.fits && offer.wide, JSON.stringify(offer));

    await t.ev(() => document.getElementById('scoutGo').click());
    await sleep(200);
    const card = await t.ev(() => ({ card: !!document.getElementById('scoutCard'), rule: !!document.querySelector('#scoutCard .cxrule') }));
    t.ok('tapping it opens the rule and a question', card.card && card.rule, JSON.stringify(card));
    await t.ev(() => document.querySelector('#scoutChoices .choice[data-correct="1"]').click());
    await sleep(200);
    t.ok('a right answer prepares the knight', await t.ev(() => Scout.ready(0, 0) && !!document.getElementById('scoutReady')), 'not prepared');

    await t.ev(() => document.getElementById('tryAgain').click());
    await sleep(300);
    t.ok('the retry is fought prepared', await t.ev(() => Battle.prepared === true && Battle.ri === 0 && Battle.fi === 0 && !Scout.ready(0, 0)), 'the retry was not prepared');

    await t.ev(() => { Battle.flee(); Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
