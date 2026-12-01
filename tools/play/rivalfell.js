/* A duel lost, a duel owed.
 *
 * Felled by Sir Corvin, a knight's retries used to start the realm's
 * strongest plain foe, a fight already won. Now he gloats on the fall card,
 * both retries duel him again, and his challenge greets the knight as the one
 * who lost, with his count. These checks fall to him on a phone. Nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fall = async (t) => {
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const $ = id => document.getElementById(id);
    return { gloat: $('rivalGloat') ? $('rivalGloat').innerText.trim() : null, try: !!$('tryAgain'), rest: !!$('restAgain'),
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'rivalfell',
  title: 'A duel lost, a duel owed · felled by Sir Corvin, he gloats and the retries duel him again',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const fi = await t.ev(() => Rival.fi(0));
    await t.ev(fi => {
      Battle.flee();
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Rival.lost = {}; Rival.beat = {}; Game.s.gold = 0;
      Battle.begin(0, fi, false, true);
      Battle.lose();
    }, fi);
    const one = await fall(t);
    t.ok('felled by him, he gloats under the fall with the one duel he has won',
      one.gloat && one.gloat.startsWith('🛡️ Sir Corvin: “') && one.gloat.endsWith('He has won the one duel you have fought in this realm.'), JSON.stringify(one));
    t.ok('and the card fits a phone', one.wide && one.try, JSON.stringify(one));

    await t.ev(() => document.getElementById('tryAgain').click());
    await sleep(300);
    t.ok('the retry duels him again', await t.ev(fi => Battle.foe.rival === true && Battle.foe.nm === 'Sir Corvin' && Battle.ri === 0 && Battle.fi === fi, fi), 'the retry was not a duel');

    await t.ev(() => { Game.s.gold = 100000; Battle.lose(); });
    const two = await fall(t);
    t.ok('a second fall counts two', two.gloat && two.gloat.endsWith('He has won all 2 of your duels in this realm.') && two.rest, JSON.stringify(two));
    await t.ev(() => document.getElementById('restAgain').click());
    await sleep(300);
    t.ok('the retry after a rest duels him again too', await t.ev(() => Battle.foe.rival === true && Game.s.hp === Game.s.maxHp), 'the rest did not duel him');

    const offer = await t.ev(fi => {
      Battle.flee(); Game.s.cleared['0:' + fi] = Game.s.cleared['0:' + fi] || 'B';
      return Rival.offer({ mode: 'campaign', ri: 0, foe: REALMS[0].foes[0] });
    }, fi);
    t.ok('his challenge greets the knight as the one who lost, and counts', offer.includes('He has won all 2 of your duels in this realm.'), offer);

    // a duel won back: beaten at last, his yield settles the score
    await t.ev(fi => { Battle.begin(0, fi, false, true); Battle.win(); }, fi);
    for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('rivalWon'))); i++) await sleep(250);
    await sleep(300);
    const back = await t.ev(() => {
      const $ = id => document.getElementById(id);
      return { won: $('rivalWon') ? $('rivalWon').innerText : '', paid: $('rivalPaid') ? $('rivalPaid').innerText : '', lost: Rival.lost[0] || 0,
        wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
    });
    t.ok('beaten at last, he yields and the score is settled', back.won.includes('yields') && back.paid === '⚖️ That settles all 2 duels he won from you in this realm.' && back.lost === 0 && back.wide, JSON.stringify(back));
    const after = await t.ev(fi => { Rival.beat = {}; return Rival.offer({ mode: 'campaign', ri: 0, foe: REALMS[0].foes[0] }); }, fi);
    t.ok('and his next challenge no longer counts the old duels', after.includes('waits on the road') && !after.includes('He has won'), after);
    await t.ev(() => { Rival.beat = {}; Rival.lost = {}; });
    await t.ev(fi => { delete Game.s.cleared['0:' + fi]; Game.s.hp = Game.s.maxHp; UI.go('s-map'); }, fi);
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
