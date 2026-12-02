/* Hooded practice.
 *
 * One button under a drill in the Training Grounds hoods its answers for the
 * sitting, as a hooded elite does in a fight. These checks open a drill on a
 * phone, turn the hood on and read that the answers are hidden under one
 * button, lift it and answer, read that the next question is hooded again,
 * turn it off and read that the answers show. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const box = document.getElementById('tChoices'), hb = box.querySelector('.hoodBtn'), tb = document.getElementById('tHood'), r = hb && hb.getBoundingClientRect();
  return { hooded: box.classList.contains('hooded'), btn: hb ? hb.textContent : null, fits: !hb || (r.width > 200 && r.right <= innerWidth + 1),
    shown: [...box.querySelectorAll('.choice')].filter(b => b.offsetParent !== null).length, label: tb ? tb.textContent : null,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'trainhood',
  title: 'Hooded practice · one button hoods a drill\'s answers for the sitting',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Prefs.d.lessons = false; Game.s.topicStats.dot = { seen: 6, c: 5, w: 1 }; UI.go('s-train'); Train.startPool('dot'); });
    await sleep(200);
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    let r = await look(t);
    t.ok('a drill starts with its answers on show and the hood off', !r.hooded && r.shown > 0 && r.label === '🙈 Hood the answers: off', JSON.stringify(r));
    await t.page.click('#tHood');
    await sleep(150);
    r = await look(t);
    t.ok('the button hoods the answers under one button, on a phone', r.hooded && r.shown === 0 && r.btn === '🙈 Worked it out? Show the answers' && r.fits && r.wide && r.label === '🙈 Hood the answers: on', JSON.stringify(r));
    await t.page.click('#tChoices .hoodBtn');
    await sleep(150);
    r = await look(t);
    t.ok('asking for them shows them', !r.hooded && r.shown > 0, JSON.stringify(r));
    await t.ev(() => { const b = document.querySelector('#tChoices [data-correct="1"]') || document.querySelector('#tChoices .choice'); b.click(); });
    await sleep(200);
    await t.ev(() => Train.next());
    await sleep(150);
    r = await look(t);
    t.ok('the next question comes hooded', r.hooded && r.shown === 0 && r.btn === '🙈 Worked it out? Show the answers', JSON.stringify(r));
    await t.page.click('#tHood');
    await sleep(150);
    r = await look(t);
    t.ok('turned off, the answers show', !r.hooded && r.btn === null && r.label === '🙈 Hood the answers: off', JSON.stringify(r));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Train.hood = false; Train.quit(); UI.go('s-title'); });
  }
};
