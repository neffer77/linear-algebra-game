/* Slip Hunt, mixed. The Tome's mix of every workshop's find-the-slip mode.
 *
 * These checks open the hunt from the Tome and play it through its buttons:
 * a slip from a named workshop with that workshop's rule first and four
 * named lines; a line that holds is shut and told why there; the slip, found,
 * is named and put right with the next workshop one tap away, which is a
 * different workshop; a first try is counted apart; a skip deals from
 * another workshop; then every workshop in the hunt is played once through,
 * each slip found with its workshop never redrawn; every button is named,
 * the page fits a phone, leaving and coming back keeps the slip, and nothing
 * is saved.
 */
'use strict';

const from = t => t.ev(() => document.getElementById('shFrom').innerText.trim());
const score = t => t.ev(() => document.getElementById('shScore').innerText.trim());
const slipAt = t => t.ev(() => { const P = MixSlip.mod(); return P.at(P.round.S.slip); });
const btns = t => t.ev(() => [...document.querySelectorAll('#shBox button[onclick^="MixSlip.pick"]')].map(b => ({ l: b.getAttribute('aria-label'), d: b.disabled })));
const line = (t, i) => t.ev(i => document.querySelectorAll('#shBox button[onclick^="MixSlip.pick"]')[i].click(), i);
const box = t => t.ev(() => document.getElementById('shBox').innerText.replace(/\s+/g, ' ').trim());

module.exports = {
  name: 'mixslip',
  title: 'Slip Hunt, mixed · find the slip from a different workshop each time',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => UI.go('s-tome'));
    const n = await t.ev(() => MixSlip.LIST.length);
    t.ok('the Tome offers the hunt, with how many workshops are in it', await t.ev(n =>
      document.getElementById('s-tome').innerText.includes(`${n} workshops each work a problem in four lines with one slip in it`), n));
    await t.ev(() => R.seed(6161));
    await t.tap('tomeSlipMix');
    t.eq('the hunt opens', await t.screen(), 's-mixslip');
    t.ok('more than fifty workshops are in it', n > 50, String(n));

    let f = await from(t);
    const title = await t.ev(() => MixSlip.LIST[MixSlip.cur][2]);
    t.eq('the slip says which workshop it is from, by its name in the Tome', f, `From the ${title}`);
    t.ok('its rule is stated before anything is asked', await t.ev(() =>
      document.getElementById('shBox').innerText.indexOf(MixSlip.mod().RULE.slice(0, 30)) >= 0));
    let b = await btns(t);
    t.eq('four lines are offered', b.length, 4);
    t.ok('each is named by its number', b.every((x, i) => (x.l || '').startsWith(`Line ${i + 1}: `)), b.map(x => x.l).join(' | '));
    t.eq('nothing is found yet', await score(t), `0 found this visit, 0 on the first try, from 0 of ${n} workshops.`);
    t.ok('the workshop’s own count line is left out', !/found this visit/.test(await box(t)));
    t.ok('a skip is offered', await t.ev(() => !!document.getElementById('shSkip')));

    // --- a line that holds, shut and told why ---
    let at = await slipAt(t);
    const w = (at + 1) % 4;
    await line(t, w);
    b = await btns(t);
    t.ok('the line that holds is shut', b[w].d, b[w].l);
    t.ok('and told why, as the workshop tells it', (await box(t)).includes(`Line ${w + 1} holds`), (await box(t)).slice(-300));
    t.ok('a line that holds is not a find', (await score(t)).startsWith('0 found'));

    // --- the slip ---
    const host = await t.ev(() => MixSlip.LIST[MixSlip.cur][1]);
    await t.ev(h => { window.__shRedraws = 0; window.__shToasts = 0; const H = MixSlip.refs()[h], real = H.render, toast = UI.toast;
      H.render = function () { window.__shRedraws++; return real.apply(this, arguments); };
      UI.toast = function () { window.__shToasts++; return toast.apply(this, arguments); }; window.__shReal = [h, real, toast]; }, host);
    await line(t, at);
    t.ok('the workshop behind the slip is not redrawn, and raises no toast', await t.ev(() => window.__shRedraws === 0 && window.__shToasts === 0));
    await t.ev(() => { const [h, real, toast] = window.__shReal; MixSlip.refs()[h].render = real; UI.toast = toast; });
    let r = await box(t);
    t.ok('the slip is marked found, not on the first try', r.startsWith(`From the ${title} ✓ Line ${at + 1} was the slip.`), r.slice(0, 200));
    t.ok('and named, put right, with no new one dealt in its place', new RegExp(`Line ${at + 1} is the slip`).test(r) && !/Here is (a new \w+|another)\./.test(r), r.slice(0, 400));
    t.eq('and counted', await score(t), `1 found this visit, 0 on the first try, from 1 of ${n} workshops.`);
    t.ok('the next workshop is one tap away', await t.ev(() => !!document.getElementById('shNext') && !document.getElementById('shSkip')));

    // --- next, straight to the slip ---
    const seen = [await t.ev(() => MixSlip.cur)];
    await t.tap('shNext');
    seen.push(await t.ev(() => MixSlip.cur));
    t.ok('the next slip is from another workshop', seen[1] !== seen[0]);
    at = await slipAt(t);
    await line(t, at);
    t.ok('a first try is marked', (await box(t)).includes(`✓ Line ${at + 1} was the slip, found on the first try.`));
    t.eq('and counted as one', await score(t), `2 found this visit, 1 on the first try, from 2 of ${n} workshops.`);
    t.eq('and starts a first-try run', await t.ev(() => document.getElementById('shRun').textContent), '🎯 First-try run 1.');

    // --- a skip ---
    await t.tap('shNext');
    const before3 = await t.ev(() => MixSlip.cur);
    t.ok('the skip says it ends the run', await t.ev(() => document.getElementById('shSkip').innerText.includes('ending your run of 1')));
    await t.tap('shSkip');
    const after3 = await t.ev(() => MixSlip.cur);
    t.ok('a skip deals from another workshop', after3 !== before3 && !seen.includes(after3));
    t.ok('and a skip is not counted', (await score(t)).startsWith('2 found'));
    t.eq('and it ends the run, keeping the best', await t.ev(() => document.getElementById('shRun').textContent), '🎯 First-try run 0, best this visit 1.');

    // --- every workshop once through, each slip found, none redrawn; ten found brings a banner ---
    const sweep = await t.ev(() => {
      const out = { banners: [], bad: [], redraws: 0 }, real = Celebrate.banner;
      Celebrate.banner = (title, sub) => out.banners.push(title + ' / ' + sub);
      MixSlip.seen.clear();
      for (let g = 0; g < MixSlip.LIST.length; g++) {
        // a slip not found last time leaves no next button: it is reported, and the sweep goes on
        const nx = document.getElementById('shNext');
        if (g && nx) nx.click(); else MixSlip.next();
        const [name, hostName] = MixSlip.LIST[MixSlip.cur], P = MixSlip.mod(), H = MixSlip.refs()[hostName], hr = H.render;
        H.render = () => { out.redraws++; };
        const bs = document.querySelectorAll('#shBox button[onclick^="MixSlip.pick"]');
        const i = P.at(P.round.S.slip);
        // most slips are worked in four lines; the trig integral and Taylor slips in three
        if (bs.length < 3 || bs.length > 4) out.bad.push(name + ': ' + bs.length + ' lines');
        else bs[i].click();
        H.render = hr;
        const txt = document.getElementById('shBox').innerText;
        if (!document.getElementById('shNext') || !txt.includes(`✓ Line ${i + 1} was the slip`) || /Here is (a new \w+|another)\./.test(txt)) out.bad.push(name + ': ' + txt.slice(0, 120));
      }
      Celebrate.banner = real; return out;
    });
    t.eq('every workshop’s slip is found through the hunt', sweep.bad.join(' | '), '');
    t.eq('with no workshop redrawn behind it', sweep.redraws, 0);
    t.ok('the tenth find brings a banner', sweep.banners.includes('SLIP HUNTER / 10 slips found, mixed'), sweep.banners.join());
    t.ok('five, ten and twenty in a row on the first try bring EAGLE EYE', ['5', '10', '20'].every(k => sweep.banners.includes(`EAGLE EYE / ${k} slips in a row found on the first try`)), sweep.banners.join());
    t.ok('every workshop has been hunted', (await score(t)).endsWith(`from ${n} of ${n} workshops.`), await score(t));

    // --- named, fits, keeps its place, saves nothing ---
    await t.tap('shNext');
    const unnamed = await t.ev(() => [...document.querySelectorAll('#s-mixslip button')].filter(b => !(b.getAttribute('aria-label') || b.innerText || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    f = await from(t);
    await t.ev(() => UI.back());
    await t.tap('tomeSlipMix');
    t.eq('coming back keeps the same slip', await from(t), f);
    // --- found after a miss: its own workshop to practise that kind in, and back to a new one ---
    const prac = await t.ev(() => { const P=MixSlip.mod(), i=P.at(P.round.S.slip), n=document.querySelectorAll('#shBox button[onclick^="MixSlip.pick"]').length; MixSlip.pick((i+1)%n); MixSlip.pick(i); const b=document.getElementById('shPractise'); return { t:MixSlip.LIST[MixSlip.cur][2], label:b ? b.innerText : '' }; });
    t.eq('after a miss, its own workshop is offered to practise in', prac.label, 'Practise this kind in the ' + prac.t);
    f = await from(t);
    await t.tap('shPractise');
    t.ok('the button opens that workshop', !['s-mixslip', 's-mixpick', 's-title'].includes(await t.screen()), await t.screen());
    await t.ev(() => UI.back());
    t.eq('back from it lands in the mix again', await t.screen(), 's-mixslip');
    t.ok('with a new one from another workshop', (await from(t)) !== f, await from(t));
    t.ok('the hunt changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); UI.go('s-title'); });
  }
};
