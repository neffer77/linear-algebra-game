/* A knight is named in the page.
 *
 * Making or renaming a knight opened the browser's own prompt box, which a
 * phone drew over the hall and nothing driving the page could read. The name
 * is now typed into a field at the top of the hall. These checks make a
 * knight, rename one, cancel a rename and refuse a blank name on a 320px
 * phone, with no dialog ever opened.
 */
'use strict';

module.exports = {
  name: 'kname',
  title: 'A knight is named in the page · a field at the top of the hall, no browser prompt',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    let dialogs = 0;
    t.page.on('dialog', d => { dialogs++; d.dismiss().catch(() => {}); });
    await t.ev(() => Knights.open());
    t.eq('the hall opens with no name field', await t.ev(() => !!document.getElementById('kName')), false);
    await t.ev(() => document.querySelector('.kdoor.new').click());
    let f = await t.ev(() => { const i = document.getElementById('kNameIn'), r = i && i.getBoundingClientRect();
      return i && { v: i.value, focus: document.activeElement === i, right: r.right, vw: innerWidth, lab: document.querySelector('label[for=kNameIn]').textContent }; });
    t.ok('the new door opens a field filled with a suggested name, focused, inside the screen',
      f && f.v.length > 0 && f.focus && f.right <= f.vw && f.lab === 'Name your knight', JSON.stringify(f));
    await t.page.fill('#kNameIn', 'Brienne');
    await t.page.press('#kNameIn', 'Enter');
    let r = await t.ev(() => ({ nm: Profiles.active().nm, n: Profiles.list().length, screen: document.querySelector('.screen.on').id }));
    t.ok('Enter makes the knight, plays as it and goes to the title', r.nm === 'Brienne' && r.n === 2 && r.screen === 's-title', JSON.stringify(r));

    await t.ev(() => Knights.open());
    const id = await t.ev(() => Profiles.r.active);
    await t.ev((id) => Knights.rename(id), id);
    f = await t.ev(() => ({ v: document.getElementById('kNameIn').value, lab: document.querySelector('label[for=kNameIn]').textContent }));
    t.ok('rename opens the field with the knight\'s own name', f.v === 'Brienne' && f.lab === 'Rename this knight', JSON.stringify(f));
    await t.page.fill('#kNameIn', 'Brienne of the Vale');
    await t.tap('kNameGo');
    r = await t.ev(() => ({ nm: Profiles.active().nm, open: !!document.getElementById('kName') }));
    t.ok('the button renames it, kept to eighteen letters, and closes the field', r.nm === 'Brienne of the Val' && !r.open, JSON.stringify(r));

    await t.ev((id) => Knights.rename(id), id);
    await t.page.fill('#kNameIn', 'Someone else');
    await t.tap('kNameCancel');
    r = await t.ev(() => ({ nm: Profiles.active().nm, open: !!document.getElementById('kName') }));
    t.ok('Cancel leaves the name as it was and closes the field', r.nm === 'Brienne of the Val' && !r.open, JSON.stringify(r));

    await t.ev((id) => Knights.rename(id), id);
    await t.page.fill('#kNameIn', '   ');
    await t.tap('kNameGo');
    t.eq('a blank rename keeps the name', await t.ev(() => Profiles.active().nm), 'Brienne of the Val');
    await t.ev((id) => Knights.rename(id), id);
    await t.ev(() => Knights.open());
    t.eq('opening the hall afresh closes a field left open', await t.ev(() => !!document.getElementById('kName')), false);
    t.eq('no browser prompt opened at any point', dialogs, 0);
  }
};
