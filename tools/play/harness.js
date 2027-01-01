/* Shared machinery for the playthrough suites.
 *
 * These tests drive the real index.html in a real browser, because that is the
 * only place the game actually exists — there is no build step to hook into and
 * no module boundary to import across. Everything the suites need to talk to
 * the page lives here, so a suite is a list of claims rather than a pile of
 * Playwright boilerplate.
 */
'use strict';

const path = require('path');

const INDEX = path.join(__dirname, '..', '..', 'index.html');
const URL = 'file://' + INDEX;

/* Playwright is a devDependency, but this repo has no node_modules in the
 * common case — it is a single HTML file with a couple of scripts beside it.
 * So resolve generously and say something useful when it is missing, rather
 * than failing with a bare MODULE_NOT_FOUND. */
function loadPlaywright() {
  const tries = ['playwright', 'playwright-core'];
  for (const name of tries) {
    try { return require(name); } catch (e) { /* keep looking */ }
  }
  // A globally installed copy is common on CI images and dev boxes.
  const globals = (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean);
  for (const root of globals) {
    for (const name of tries) {
      try { return require(path.join(root, name)); } catch (e) { /* keep looking */ }
    }
  }
  console.error(
    'The playthrough suites need Playwright, which is not installed.\n' +
    '  npm install            # installs it as a devDependency\n' +
    '  npx playwright install chromium\n' +
    'Then re-run: npm run test:play');
  process.exit(2);
}

/* PLAYWRIGHT_CHROMIUM is an escape hatch for images that ship a browser
 * outside Playwright's own cache; normally Playwright finds its own. */
function launchOptions() {
  const o = { headless: process.env.PLAY_HEADED !== '1' };
  if (process.env.PLAYWRIGHT_CHROMIUM) o.executablePath = process.env.PLAYWRIGHT_CHROMIUM;
  return o;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* One suite's view of the game. Wraps a fresh browser context so suites cannot
 * leak saved knights into each other, and collects page errors — an uncaught
 * exception on the page is a failure even if every claim passes. */
class Play {
  constructor(page, errors) { this.page = page; this.errors = errors; this.checks = []; }

  /* Record a claim. Kept as data rather than throwing, so one broken claim does
   * not hide the twenty after it — a failing suite should say everything it
   * knows in one run. */
  ok(name, cond, detail) {
    this.checks.push({ name, pass: !!cond, detail: cond ? null : detail });
  }
  eq(name, got, want) {
    this.ok(name, Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want),
      `expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  }

  // --- talking to the page ---
  ev(fn, arg) { return this.page.evaluate(fn, arg); }
  screen() { return this.ev(() => document.querySelector('.screen.on').id); }
  text() { return this.ev(() => document.querySelector('.screen.on').innerText); }
  reload() { return this.page.reload().then(() => this.ready()); }

  /* A mastered topic is now and then asked as "find the slip" instead of with
   * its four answers, on a roll of the dice. Suites that pin down the plain
   * question would fail one run in five on that roll, so it is off here unless
   * a suite turns it on (`slips: true`); the find-the-slip suite does. */
  async ready() {
    await this.page.waitForFunction(
      () => typeof Game !== 'undefined' && typeof Dungeon !== 'undefined'
         && typeof Mastery !== 'undefined' && typeof Profiles !== 'undefined');
    if (!this.slips) await this.ev(() => { Lesson.SLIP = 0; });
  }
  /* The game opens on the title screen with nobody playing. Most suites want a
   * knight in hand; the front-door suite deliberately does not call this. */
  newKnight(nm) {
    return this.ev(n => { if (!Game.s) { Profiles.create(n); Game.load(); } }, nm || 'Tester');
  }
  // Open the Deep without playing the campaign that unlocks it.
  unlockDeep() {
    return this.ev(() => REALMS[0].foes.forEach((f, fi) => Game.s.cleared['0:' + fi] = 1));
  }

  /* Click by id, but through the DOM rather than Playwright's actionability
   * checks: several of these buttons live on screens that are swapped by class,
   * and a stale hidden twin elsewhere in the document makes a plain click hang.
   * Returns false when the button is not on the ACTIVE screen. */
  async tap(id) {
    const hit = await this.ev(sel => {
      const on = document.querySelector('.screen.on');
      const el = on && on.querySelector('#' + sel);
      if (!el) return false;
      el.click(); return true;
    }, id);
    if (hit) await sleep(120);
    return hit;
  }
  // Is this button showing on the screen the player is actually looking at?
  showing(id) {
    return this.ev(sel => {
      const on = document.querySelector('.screen.on');
      return !!(on && on.querySelector('#' + sel));
    }, id);
  }
  // Click the first button on the active screen whose label matches.
  async tapText(re) {
    const hit = await this.ev(src => {
      const on = document.querySelector('.screen.on');
      const b = [...on.querySelectorAll('button')].find(x => new RegExp(src).test(x.textContent));
      if (!b) return false;
      b.click(); return true;
    }, re.source || String(re));
    if (hit) await sleep(200);
    return hit;
  }

  /* Answer a fight correctly until it ends. The correct choice is marked in the
   * DOM by the game itself (it needs the marker to colour the buttons), so this
   * plays a perfect game without reimplementing any mathematics. */
  async winFight(limit) {
    for (let i = 0; i < (limit || 40); i++) {
      if (await this.screen() !== 's-battle') return true;
      const clicked = await this.ev(() => {
        const b = document.querySelector('#choices .choice[data-correct="1"]');
        if (b) { b.click(); return true; }
        /* No answers on offer means the answer is being built: a keypad for a
           whole number, slots and tiles for a vector or a matrix. Built the way
           a player builds it — through the buttons — from the answer the game
           is holding. */
        const st = Battle.step && Battle.step();
        if (!st || Battle.answered) return false;
        const pad = k => document.querySelector(`#pad button[data-k="${k}"]`);
        if (pad('ok')) {
          const a = String(st.a);
          for (const ch of a.replace('−', '')) pad(ch).click();
          if (a.startsWith('−')) pad('−').click();
          pad('ok').click(); return true;
        }
        const go = document.querySelector('#pstrike #bgo');
        if (!go) return false;
        (String(st.a).match(/−?\d+/g) || []).forEach((n, i) => {
          document.querySelector(`#pstrike .bslot[data-i="${i}"]`).click();
          document.querySelector(`#pstrike .btile[data-v="${n}"]`).click();
        });
        document.querySelector('#pstrike #bgo').click(); return true;
      });
      if (!clicked) { await sleep(250); continue; }
      await sleep(1400);                       // the strike animation must settle
      await this.ev(() => {                    // step past the explanation, if shown
        const ex = document.getElementById('explain');
        if (ex && ex.style.display !== 'none') {
          // Continue by its own button: a strike panel above it has buttons of its own
          const b = document.getElementById('contBtn') || ex.querySelector('button'); if (b) b.click();
        }
      });
      await sleep(500);
    }
    return false;
  }
  // Step past a room-kind introduction if one is up.
  async passIntro() {
    if (await this.showing('introGo')) { await this.tap('introGo'); await sleep(300); return true; }
    return false;
  }
}

/* Run one suite in its own context, so storage never carries between them. */
async function runSuite(browser, suite) {
  const ctx = await browser.newContext(suite.viewport ? { viewport: suite.viewport } : {});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const t = new Play(page, errors);
  t.slips = !!suite.slips;
  // A gilded question pays gold mid-fight, and a greedy foe pays three times
  // the gold and flees after six questions, and a wayfarer stops the knight
  // after a victory, all at random, and twenty right answers hatch a familiar
  // that mends health, and a realm's sky may hold an omen, and a day streak
  // adds gold to a sitting's first victory, and every tenth victory brings a
  // letter with a draught in it, and a riddle may come from an earlier realm, and
  // a hooded elite hides its answers until asked. Suites that count
  // a fight's gold or health or run long fights fight without them; their own
  // suites ask for them.
  await page.addInitScript(opts => addEventListener('DOMContentLoaded', () => {
    if (!opts.gild && typeof Gild !== 'undefined') Gild.CHANCE = 0;
    if (!opts.greedy && typeof Greedy !== 'undefined') Greedy.CHANCE = 0;
    if (!opts.wayfarer && typeof Wayfarer !== 'undefined') Wayfarer.CHANCE = 0;
    if (!opts.familiar && typeof Familiar !== 'undefined') Familiar.can = () => false;
    if (!opts.sky && typeof Sky !== 'undefined') Sky.CHANCE = 0;
    if (!opts.fair && typeof Fair !== 'undefined') Fair.DAYS = [];
    if (!opts.midwinter && typeof Midwinter !== 'undefined') Midwinter.FROM = null;
    // a campaign foe's weak point is put in as the second riddle; suites that set their own riddles keep the draw
    if (!opts.weakdue && typeof Weak !== 'undefined' && Weak.due) { Weak.due = (B, k) => k; Weak.purse = () => 0; }   // and pays no clean read into a suite's sums
    // a fading topic brought back in a fight pays gold; suites that count gold keep their sums
    if (!opts.rekindlefight && typeof Rekindle !== 'undefined' && Rekindle.fight) Rekindle.fight = () => 0;
    // every third old trap walked past pays gold; suites that count gold keep their sums
    if (!opts.trapwise && typeof Slips !== 'undefined') { Slips.WISE = 0; Slips.WISE_HIT = 1; }   // and an old trap walked past strikes no harder
    // a deeper riddle at depth 3 is said with a toast and pays gold; suites that count gold or toasts keep theirs
    if (!opts.deeper && typeof Deeper !== 'undefined') { Deeper.note = () => ''; Deeper.fight = () => 0; Deeper.first = () => 0; Deeper.daily = () => 0; Deeper.miss = () => {}; }
    if (!opts.newyear && typeof NewYear !== 'undefined') { NewYear.first = () => 0; NewYear.check = () => 0; NewYear.ahead = () => ''; NewYear.grape = () => 0; NewYear.grapeLine = () => ''; }   // the new year's purse and resolution stay out of suites run in January   // a first descent, in a fight or the yard, saves a key
    if (!opts.old && typeof OldRiddle !== 'undefined') OldRiddle.CHANCE = 0;
    if (!opts.hearth && typeof Hearth !== 'undefined') Hearth.STEP = 0;
    if (!opts.letters && typeof Letters !== 'undefined') Letters.EVERY = Infinity;
    if (!opts.hooded && typeof Elite !== 'undefined') Elite.HOOD = false;
    // the road's log of strangers met says a line, chimes and pays a full road; suites that count lines or gold keep theirs
    if (!opts.roadlog && typeof RoadLog !== 'undefined') RoadLog.on = false;
    // what the sitting has grown is said on the title, the Tome and the tally; suites that read those keep theirs
    if (!opts.grown && typeof Grown !== 'undefined') Grown.on = false;
    if (!opts.hunch && typeof Hunch !== 'undefined') Hunch.on = false;
    if (!opts.ledger && typeof WeekLedger !== 'undefined') WeekLedger.on = false;
    if (!opts.missbook && typeof MissBook !== 'undefined') MissBook.on = false;
    if (!opts.exam && typeof Exam !== 'undefined') Exam.on = false;
    if (!opts.kit && typeof Kit !== 'undefined') Kit.on = false;
    if (!opts.bane && typeof Bane !== 'undefined') Bane.on = false;
    if (!opts.swift && typeof Swift !== 'undefined') Swift.on = false;
    if (!opts.roots && typeof Roots !== 'undefined') Roots.on = false;
    if (!opts.ambush && typeof Ambush !== 'undefined') Ambush.on = false;
    if (!opts.sure && typeof Sure !== 'undefined') Sure.on = false;
    if (!opts.wanted && typeof Wanted !== 'undefined') Wanted.on = false;
    if (!opts.spaced && typeof Spaced !== 'undefined') Spaced.on = false;
    if (!opts.nemesis && typeof Nemesis !== 'undefined') Nemesis.on = false;
    if (!opts.plan && typeof Plan !== 'undefined') Plan.on = false;
    if (!opts.trophy && typeof Trophy !== 'undefined') Trophy.on = false;
    if (!opts.rest && typeof Rest !== 'undefined') Rest.on = false;
    if (!opts.yearturn && typeof YearTurn !== 'undefined') YearTurn.on = false;
    if (!opts.corvinlong && typeof Rival !== 'undefined') Rival.long = false;
    if (!opts.gauntkept && typeof Gauntlet !== 'undefined') Gauntlet.kept = false;
    if (!opts.hoardkept && typeof Treasure !== 'undefined') Treasure.kept = false;
    if (!opts.famkept && typeof Familiar !== 'undefined') Familiar.kept = false;
    if (!opts.questkept && typeof Quest !== 'undefined') Quest.kept = false;
    if (!opts.dailykept && typeof Daily !== 'undefined') Daily.kept = false;
    if (!opts.stamps && typeof WorkshopIndex !== 'undefined') WorkshopIndex.stamps = false;
    if (!opts.oaths && typeof Oath !== 'undefined') Oath.kept_on = false;
    if (!opts.hunchby && typeof Hunch !== 'undefined') Hunch.byKind = false;
    if (!opts.scholarkept && typeof Scholar !== 'undefined') Scholar.kept = false;
    if (!opts.backkept && typeof Comeback !== 'undefined') Comeback.kept = false;
    if (!opts.herokept && typeof Heroic !== 'undefined') Heroic.kept = false;
    if (!opts.revkept && typeof Revenge !== 'undefined') Revenge.kept = false;
    if (!opts.eglanded && typeof RuleAgain !== 'undefined') RuleAgain.kept = false;
    if (!opts.ripkept && typeof Riposte !== 'undefined') Riposte.kept = false;
    if (!opts.rekkept && typeof Rekindle !== 'undefined') Rekindle.kept = false;
    if (!opts.coupkept && typeof Coup !== 'undefined') Coup.kept = false;
    if (!opts.parrykept && typeof Parry !== 'undefined') Parry.kept = false;
    if (!opts.dodgekept && typeof Slips !== 'undefined') Slips.kept = false;
    if (!opts.sweepkept && typeof Sweep !== 'undefined') Sweep.kept = false;
    if (!opts.checkkept && typeof CheckWork !== 'undefined') CheckWork.kept = false;
    if (!opts.overkept && typeof Overkill !== 'undefined') Overkill.kept = false;
    // the Smithy's sale of the day takes a fifth off one ware; suites that count prices keep theirs
    if (!opts.sale && typeof Sale !== 'undefined') Sale.on = false;
    // the title and the Tome hold the rule of the day; suites that read either keep theirs
    if (!opts.ruleday && typeof RuleDay !== 'undefined') RuleDay.on = false;
    if (!opts.quest && typeof Quest !== 'undefined') Quest.on = false;
    if (!opts.workday && typeof WorkDay !== 'undefined') WorkDay.on = false;
    if (!opts.foeday && typeof FoeDay !== 'undefined') FoeDay.on = false;
    if (!opts.today && typeof Today !== 'undefined') Today.on = false;
  }), { roadlog: !!suite.roadlog, grown: !!suite.grown, sale: !!suite.sale, ruleday: !!suite.ruleday, quest: !!suite.quest, workday: !!suite.workday, foeday: !!suite.foeday, today: !!suite.today, hooded: !!suite.hooded, gild: !!suite.gild, greedy: !!suite.greedy, wayfarer: !!suite.wayfarer, familiar: !!suite.familiar, sky: !!suite.sky, fair: !!suite.fair, midwinter: !!suite.midwinter, weakdue: !!suite.weakdue, rekindlefight: !!suite.rekindlefight, trapwise: !!suite.trapwise, old: !!suite.old, hearth: !!suite.hearth, letters: !!suite.letters, deeper: !!suite.deeper, hunch: !!suite.hunch, ledger: !!suite.ledger, missbook: !!suite.missbook, exam: !!suite.exam, kit: !!suite.kit, bane: !!suite.bane, swift: !!suite.swift, roots: !!suite.roots, ambush: !!suite.ambush, sure: !!suite.sure, wanted: !!suite.wanted, spaced: !!suite.spaced, nemesis: !!suite.nemesis, plan: !!suite.plan, trophy: !!suite.trophy, rest: !!suite.rest, yearturn: !!suite.yearturn, corvinlong: !!suite.corvinlong, gauntkept: !!suite.gauntkept, hoardkept: !!suite.hoardkept, famkept: !!suite.famkept, questkept: !!suite.questkept, dailykept: !!suite.dailykept, stamps: !!suite.stamps, oaths: !!suite.oaths, hunchby: !!suite.hunchby, scholarkept: !!suite.scholarkept, backkept: !!suite.backkept, herokept: !!suite.herokept, revkept: !!suite.revkept, eglanded: !!suite.eglanded, ripkept: !!suite.ripkept, rekkept: !!suite.rekkept, coupkept: !!suite.coupkept, parrykept: !!suite.parrykept, dodgekept: !!suite.dodgekept, sweepkept: !!suite.sweepkept, checkkept: !!suite.checkkept, overkept: !!suite.overkept });
  let crash = null;
  try {
    await page.goto(URL);
    await t.ready();
    await suite.run(t);
  } catch (e) {
    // The stack, not just the message: a suite that throws is usually throwing
    // in ITS own code rather than the game's, and the line number says which.
    crash = (e.stack || e.message).split('\n').slice(0, 4).join('\n');
  }
  // An uncaught page exception fails the suite even if every claim passed.
  t.ok('the page raised no errors', errors.length === 0, errors.join(' | '));
  if (crash) t.ok('the suite ran to completion', false, crash);
  await ctx.close();
  return t.checks;
}

module.exports = { loadPlaywright, launchOptions, runSuite, sleep, URL, Play };
