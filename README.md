# ⚔️ Knights of the Eigenrealm

A turn-based knight battler where the combat system *is* linear algebra and calculus.
Solve a riddle, your knight strikes. Miss it, and the blow lands on you — along with an
explanation of what you should have done.

Pure vanilla JavaScript in a single file. No build step, no dependencies, no network.
Runs in any browser and as an offline iOS **Scriptable** script.

---

## Play it

### In a browser
Play it live at **https://neffer77.github.io/linear-algebra-game/** — or open `index.html`
locally. That's the whole thing.

To play from your phone's browser over your network:

```bash
npx http-server . -p 8080     # then visit http://<your-ip>:8080
```

### On iPhone, as an app

Add it to your Home Screen from Safari (Share → **Add to Home Screen**) and it runs full
screen and offline. Or install the native app with a free Apple ID. That version adds real
haptics, which Safari on iPhone cannot do, and keeps its saves as app data. CI builds it as
an [`.ipa`](https://github.com/neffer77/linear-algebra-game/releases/download/ios-app/Eigenrealm.ipa)
on every change, for [SideStore](https://sidestore.io) to install and renew weekly on the
phone itself. You can also build it from [`ios/`](ios/README.md) with Xcode. Step-by-step
instructions for both are in [ios/README.md](ios/README.md).

### On iOS (Scriptable)

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) from the App Store.
2. Copy the entire contents of `scriptable/KnightsOfTheEigenrealm.js`.
3. In Scriptable, tap **+**, paste, and name it *Knights of the Eigenrealm*.
4. Tap **▶** to play.

The game is embedded inside that file, so it runs fully offline. Progress — every knight on
the device — is written to Scriptable's local storage when you close the view, so it
survives app restarts.

**One-tap launch from the home screen:** open the Shortcuts app → new shortcut → add the
*Run Script* action → pick this script → then *Add to Home Screen*.

If you edit `index.html`, regenerate the iOS file with:

```bash
node build-scriptable.js
```

---

## How the game works

Everything is clicking. The only typing anywhere is naming your knight, and even that comes
prefilled — tap through it and you need never touch a keyboard again.

**Combat.** Each turn presents one problem with four tappable answers.

| Outcome | Effect |
|---|---|
| Correct | Your knight lunges and strikes. Damage = weapon × speed × combo × crit. |
| Wrong | The foe strikes you, and the correct method is explained before you continue. |

- **Speed bonus** — the window scales with difficulty (8s / 12s / 16s for ×1.5), so working
  a hard problem through carefully still earns it. There is no penalty for being slow, and
  nothing on screen counts down while a question is unanswered — the moment that needs
  concentration is the one moment nothing is moving.
- **Combo** — each consecutive correct answer adds +15% damage, up to ×2.05. One mistake
  resets it.
- **Crit** — scales with your weapon and grows as your streak builds.
- **Wind-up** — the foe also fights on its own clock. A meter beside its name fills each
  turn, and when it flashes ⚡ the next blow lands *regardless of your answer*. Answering
  correctly braces it down to about a third; armour subtracts from what's left. This is
  why gear, draughts and gold matter even to a player who never misses. An answer that
  beats the foe beats its wind-up too: nothing lands after its last words.
- **Foes talk.** A fight is a duel, and a duel is better with someone on the other side.
  Each foe says a line as the fight opens, gloats now and then when its blow lands, cries
  out at a crit, worries when your streak reaches five, begs once when nearly beaten, and
  has last words on the killing blow. On a phone the page glides down to the verdict and
  takes the bubble with it, so the verdict repeats what the foe just said. Slimes blorp,
  golems speak in capitals, and the eight realm bosses talk about their own mathematics:
  the Determinant Golem's is not zero, so it can undo anything, until it is. A foe gloats about the blow, never about
  you. It is all decoration: the bubble is hidden from screen readers, the daily's straw
  knight keeps silent, it never touches the seeded draw that makes the daily the same
  for everyone, and nothing of it is saved.
- **Elite rematches.** A foe you have already beaten comes back, one fight in four, as a
  gold-ringed elite with one twist, named on its health bar and said aloud as the fight
  opens. **Armoured** shrugs off half of every blow until three answers in a row crack it.
  **Vampiric** heals by the blow it lands each time you miss. **Swift** winds up its slam a
  turn sooner, so bracing matters more. **Frenzied** hits half again as hard on a quarter
  less health. **Cunning** asks its riddles two steps harder, as hard as you are ready for,
  and every right answer against it lands half again as hard. **Scholarly** asks every riddle on
  the topic you know least of the ones the fight draws on. Each twist rewards a habit the game is teaching: a streak, accuracy, or
  answering when it counts. An elite has a quarter more health than the foe it was, and
  felling one pays the first clear's gold and experience again with a sure chest, where
  a plain rematch pays under half and drops loot only sometimes. So replaying old ground
  is worth something, and the twist is rolled as the fight begins and gone when it ends:
  nothing is saved.
- **A boss's second phase.** Every realm boss rallies once in the campaign, when a blow
  leaves it at half its health or below: a PHASE TWO banner, a line of its own, a red glow
  and 🔥 Phase II on its bar. From then on it winds up its slam a turn sooner and hits a
  fifth harder. The answer is a streak: three right answers in a row stagger it, breaking
  off its wind-up and landing the next right answer for half again as much. Get through the
  whole second phase without a miss and the boss pays a quarter more gold. Nothing is saved.
- **👹 The Bestiary.** A page off the map with every campaign foe, realm by realm, and a
  count of how many you have beaten. A beaten foe steps out of the shadow in its own
  colours, drawn by the battle's own sprites, with a tale of its own, its health, blow and
  gold, a boss's opening line, and the topics its realm tests, plus a button to fight it
  again, where one time in four it comes back as an elite. A foe not yet beaten is a dark
  shape with no name. It reads only which foes are cleared, so nothing new is saved.
- **🎯 Weak points.** Every campaign foe has one topic from its own realm that it cannot
  stand, picked to fit its tale: the slime that is the same length whichever way it is
  pushed cannot stand Vector Length. When a question on that topic comes up, a green
  🎯 weak point ×1.5 chip says so, and a right answer lands half again as hard, with WEAK
  POINT on the scene and the foe reeling. The first one in a fight names the topic. Once a
  foe is beaten, the Bestiary lists its weak point. Arena, dungeon and daily foes have
  none, and nothing is saved.
- **📜 The Saga.** The opening says why mathematics hurts a dragon; the Saga says what
  happens next, a chapter for each realm. Beat a realm's boss for the first time and its
  chapter is told on the victory screen, beside the boss in its own colours: three
  sentences on what the boss was in its own mathematics, how the blow that beat it worked
  (the Determinant Golem falls because a matrix sent to zero cannot be undone), and what
  waits in the next realm. It comes at the one moment the fighting has stopped anyway, and
  never in front of a question. A page off the map, and a button in the Tome, keep the
  opening and every chapter read so far; the rest show only where to read them. It reads
  only which bosses are beaten, so nothing new is saved.

**⛓️ Rites.** A topic that is genuinely complex does not arrive as one hard question. It
arrives as a ladder of five-second steps — *pick u · find du · rewrite · integrate* — each
its own tap with its own small hit and rising tone, ending in one scaled finisher. Four
fast wins read better than one hard question, and they happen to be how procedure is
actually learnt. A clean ladder deals **5.8× weapon damage** against **3.6×** for a single
correct answer, so taking the long way is rewarded rather than taxed. The foe still acts
once per ladder, on the finisher. A trail above the ladder keeps each rung taken and its
answer, with its mathematics still drawn: a matrix stays a matrix and a power stays raised,
where it used to be read off column by column as a flat run of numbers.

**Scaffolding fades into damage.** Clear a topic's ladder three times at high mastery and
the game stops offering the ladder and hands you the whole problem instead — marked
*unassisted ×2*. The support disappears because you chose the bigger reward, not because a
difficulty setting moved. Ladder steps move mastery by a *fraction* of a full answer, so
being walked through something never convinces the scheduler you have mastered it.

**📖 The Codex.** Every complex topic carries a card: the rule in a sentence and a worked
scrap. A `?` sits beside the topic name — free to peek while a topic is still new to you,
and after that it costs your combo. Get one wrong and the rule appears in the explanation
alongside the diagnosis.

**🧮 Scratch pad.** A calculator sits one tap away during any fight, with `x²`, `√`,
brackets and a live result. It costs nothing and no combo, because the game is testing
whether you know that ‖v‖ is √(a² + b²) — not whether you can square 24 in your head. The
Codex charges combo because it hands you the *method*; this hands you a sum. Turn it off in
Settings if you would rather do it all in your head.

**⚔ Perfect Strike.** Where an answer is a plain number you can decline the four choices and
build it on a keypad instead, for **×3 damage**, with a miss costing the combo. Generation
rather than recognition, offered as a risk you may take rather than a friction everyone
pays.

**Misconception feedback.** The four choices are not padding — each wrong one is built
from a specific, common error. Pick the entrywise product on a matrix multiplication and
the game says so by name, then explains the row-times-column rule. Roughly 87% of wrong
answers carry a diagnosis of the exact mistake behind them.

**It adapts to you.** The game keeps a mastery score per topic and uses it to decide what
to ask next, so weak and overdue topics come back more often and solid ones step aside. In
a measured run, the topic a player kept missing drew **3.8× the airtime** of a mastered
one. Difficulty follows the same signal: a topic you are failing is asked at the easiest
tier, one you have mastered at the hardest. When a weak topic is deliberately brought back
it is marked ⟳ review, so the targeting is visible rather than mysterious.

**What fades comes back.** Mastery fades while you are away, and a topic that has slipped
past its review point is named on the map, right under the daily skirmish, with what it has
fallen to and from — *Dot Product 35% ↓ from 95%*. One tap starts a review round of just
those topics. Each right answer brings one back and takes it off the list; a wrong one
keeps it in to come round again; and when the last is back the round says nothing is
fading now and ends, rather than asking more. It pays no gold, and nothing new is saved:
the list is read off the same two fields the fade already uses.

**The whole curriculum on one screen.** The 🧭 Competency Map shows all ninety-one topics in
their seven strands, laid out as the curriculum runs: a linear algebra track (vectors,
matrices, then eigenvalues and subspaces) and a calculus track (limits and derivatives,
then integrals and applications) that meet in multivariable calculus. Each strand says
what it builds on and how much of it you hold, with a topic you have never met counting
as nothing, and each track marks *you are here* at its first strand you do not yet hold.
Every topic shows the rung it is on, the same ladder the lessons climb (📖 first meeting,
⚖️ true or false, 🎯 choose, 🧩 build, then ✦ fluent), read off what you know today, so a
topic that has faded drops a rung and is marked ↓. One tap on a topic starts practising
it. The map node shows how many topics are fluent, and the Ledger links there too.
Nothing is stored: it is all read off the mastery records the save already has.

**Progression.** Beating a foe earns gold and XP, and often loot. Levelling raises your
maximum health and heals you fully. Clearing a realm's boss unlocks the next realm.

**Loot** rolls a rarity — common through legendary — and opens as a chest that shakes,
bursts in the rarity's colour and sweeps a card in. Rare tiers and above hand over
*gear*, which until now could only ever be bought, so the Smithy is no longer the only
source of upgrades. A boss never drops common.

**Bounties.** Three rotating goals sit on the map — solve twenty riddles, land six crits,
win a fight without a single miss — each paying gold and rolling a replacement the moment
it completes. A bounty for one topic only names a topic you have met or one from a realm
you have reached, and an untouched one that names anything further is rolled again. A new
roll is saved the moment it is made, so reloading the page never rerolls the board. Beside them, the next unlock you are saving toward and how close you are:
the cheapest blade or plate on sale that beats the best of its kind you own, so a knight
with a forged edge is never pointed back at a weaker sword. Once you can pay for it, the
bar becomes a way to the Smithy that says what it does against what you wear, such as
*hits for 14 against your Rusted Trainer's 9*.

**🗡️ Daily Skirmish.** Twelve riddles drawn from a seed derived from the date, so the run
is *identical on every device that day* — it deliberately ignores your mastery model,
which would otherwise personalise the questions and make the score meaningless. No health,
no death; the only thing at stake is the number. Best of the day and all-time are kept.
The counter over the riddle names the one on screen, from 1/12 to 12/12, with the points
so far beside it.
Two days in three the run wears a twist read from the date, the same for everyone: veiled
(no topic names over the riddles) or hooded (the answers wait under one button until asked
for). The map card names the day's twist, and each right answer on a twisted day scores a
tenth more.
The straw knight cannot fall, so its bar is the mark to beat instead: today's best once
there is one, else your best ever, else a par of 900. Each right answer drains it by the
points it scored, a toast says when you pass it and how many riddles are left, and a run
that falls short is told by how much. The mark is worked out as the run starts and never
saved. The result screen also names every topic the run missed, each once, with what the
run moved in your mastery (headed "What this run taught"), and leads with a drill on just those topics in the Training
Grounds; a clean run says so and leads with running it again. The misses live only until
the next run.

**Near death.** Below a third health a red vignette pulses at heartbeat tempo and a low
thump plays on each new question. Below a sixth, it quickens.

**Gear** — 10 weapons and 9 armour sets, bought at the Smithy and equipped from the Gear
screen. Armour adds both flat damage reduction and maximum health.

**Relics** (usable mid-fight, one tap):

| Relic | Effect |
|---|---|
| 🧪 Healing Draught | Restores 45% of max health |
| 🔮 Sage's Insight | Burns away two wrong answers |
| 🔥 Berserker Rune | Next correct strike deals 2.5× damage |
| 🪶 Phoenix Feather | Automatically revives you once at half health |

**🛡️ Knights (save profiles).** Several people can share one browser — a family iPad, a
classroom laptop, a phone passed around — and each keeps their own knight with their own
save. A name is suggested for you, so the only screen that asks for typing doesn't insist
on it. The big gold button asks before starting over, because on a shared device it is the
easiest way to wipe somebody else's afternoon.

**Saves are written twice.** Browsers treat local storage as disposable — Safari clears a
site's storage after roughly a week without a visit, and any engine will drop it under
pressure. So every save also goes to IndexedDB, which is evicted later and less eagerly. If
local storage ever comes back empty the game restores from that copy and says so, rather
than presenting a fresh start as if nothing happened.

**Install it and the question mostly goes away.** Added to the home screen, the game is a
standalone web app and is not subject to that sweep — which is the real reason to install,
ahead of the full-screen chrome and offline play that come with it. The game offers the
hint once you have won a fight, drops it after three refusals, and never shows it if you
have already installed. It sits at the foot of the screen, which in a fight is where the
answers are, so a fight that starts puts it away for now without counting it as a refusal;
the bar offering a new version is left where it is.

Saves live in this browser's local storage and nothing is sent anywhere; the game has no
server and no accounts. That also means one person's progress does not follow them between
devices on its own — **📤 Move** produces a code you copy into the game on the other device,
which brings a snapshot of that knight across. Anyone who was already playing before knights
existed keeps their progress: the old save is adopted as the first knight, and the original
is left in place as a backup rather than moved.

**Losing** costs 15% of your gold and nothing else. You keep every item, level, and piece
of gear. Death is a speed bump, not a wall. A fall leaves you at two-fifths health, so when
you can pay for it the first button rests you and puts you straight back in, and the plain
retry says what health it starts at.

**Game feel.** A landed blow is four things arriving together and decaying at different
rates, which is what reads as force: a slash crescent sweeping through the point of
contact, a shockwave ring, sparks that streak along their own velocity and cool from white
through gold to ember, and star glints that pop late so the moment keeps sparkling after
the bang. A crit adds radiating rays; a killing blow adds slow-motion and a shower of
coins. Colour says whose blow it was before the numbers land — gold when you strike, red
when you are struck. All of it sits behind a freeze-frame, a camera punch and a screen
flash. Health bars leave a white trail
showing the wound you just took. The tone that plays on a correct answer climbs a semitone
per consecutive hit, so a hot streak literally rises in pitch, and streaks of 3 / 5 / 8 /
12 / 16 / 25 fire escalating callouts. Rewards roll up rather than appearing. Every one of
these can be turned off — see Settings.

**🏟️ The Arena** opens once the final realm falls. Endless waves drawn from every topic you
have actually met — with ninety-one in the game, drawing from all of them would build a run
out of material you had never been taught — scaling until they kill you. There is no free
healing between waves — only a poultice after each fifth-wave champion — so a run is a war of attrition. Every third wave
you draft one of three run-scoped boons (more health, damage, defence, crit, supplies, a
slower enemy wind-up, richer purses, or one of two that change how a run plays: 🌊 Momentum carries your streak from wave to wave instead of starting it over, and is not offered again once held, and 🦇 Leech heals 3% of your maximum health on every right answer, never past full; and one trade, 💎 Glass Edge, half again the blade for a fifth of your maximum health). Once a run, a draft that misses what the run needs can be set aside for three others with 🎲 Draw three others. One draft in four gilds one of its boons: a ✨ Golden boon is the same boon taken twice over at once, and counts twice wherever the run's boons are named (never Momentum or Second Wind, where twice over would be no more). A boon that moves one of the run's numbers says on its button where the number goes from where it stands ("⚔️ Whetstone · blade ×1.50 → ×1.75"). Five pairs of boons work together, once a run: ⚔️ Whetstone and 🔥 Fury make 🗡️ Keen Edge (+8% critical chance), 🛡️ Bulwark and 🩸 Vigour make 🏰 Bastion (+5 defence), 🦇 Leech and 🌊 Momentum make 🌙 Bloodtide (Leech heals 2% more), 💰 Avarice and ⏳ Tempo make 🪙 Patient Purse (+30% gold), and 📖 Lore and 🔮 Foresight make 🦉 Deep Lore (Lore strikes triple). Under every draft a folded book lists every boon, the held ones counted, and every pair, the made ones ticked. The boon that completes a pair says so on its button, and the pairs made are named on every cleared card and on the run's end card. A run's end card says what the boons came to ("📒 What the boons did: 🦇 Leech healed 120 · 📖 Lore struck double 4 times · 🎓 Tuition paid 48 gold"), and names the boons it held and its longest streak, across waves where Momentum carried it ("🔥 Longest streak this run: 14 right in a row"). A wave cleared with a slip in it folds the rule for the topic that fell furthest, closed until tapped, the same rule a won fight gives. The breather after each champion folds the rule for your weakest topic met, so the rule comes before the next five waves. The end card names the four topics the run moved most, where each stood when the run met it and where it ends ("📚 This run moved: Dot Product 40% → 62%"). It also says how close the wave that ended the run came to falling, as a fall in the campaign does ("So close: … had only ❤️ 20 of 400 left"), with about how many blows it was from going down. Beside the drill on what the last wave knocked down, the end card offers 📉 Drill what the run lost: the topics the whole run left lower than it found them, worst first, when they are more than the last wave's. Its ↻ Enter again button names the wave to beat ("↻ Enter again · 🏅 clear wave 13 for a new best"). 🎓 Tuition pays 8 gold for each right answer on a topic you hold under half, so a run pays for working on what needs it. 📖 Lore, taken once, opens each wave on your weakest topic met, and the first right answer on it strikes double. The riddle it doubles says "📖 Lore ×2" as it is asked. In a draft, Lore's button names the topic it would open each wave on, and Tuition's how many of this Arena's topics you hold under half ("🎓 2 of this Arena's 6 topics are under half for you"). Momentum's button names the streak it would carry ("🌊 your streak of 6 would carry into wave 5"). A wave cleared without a single miss says so on its card with how many in a row ("🎯 3 clean waves in a row · 2 more for 🎯 Unbroken"), and five in a row earn the 🎯 Unbroken title; a wave with a miss starts the count over. In a fight, the line under the scene shows the boons held by their marks ("🎁 ⚔️×2 🦇"). Between waves you may also take the next wave down the topic you know least now ("🧭 Take wave 4 down your weakest topic, Dot Product · +50% gold"): two riddles in three come from it, and the wave pays half again the gold. And you may stake some of the run's winnings, five gold a wave and never gold you brought in, on the next wave falling clean ("🎲 Stake 20 gold on a clean wave 4 · pays 40"): a clean wave pays it back twice, a miss or a fall keeps it, and retiring first gives it back. Every cleared wave's card names the boons taken this run, a repeat counted ("🎁 Your boons this run: ⚔️ Whetstone ×2, 🌊 Momentum · 🌊 a streak of 6 carries into the next wave"). You keep every coin you earn whether you retire on
your own terms or are carried out, and your deepest wave is recorded.

Because your damage is roughly fixed and the foes' is not, how deep you get is mostly a
measure of your accuracy rather than your gear:

| Run | Median wave reached |
|---|---|
| Campaign gear, 75% accuracy | 8 |
| Campaign gear, 90% accuracy | 12 |
| Campaign gear, 100% accuracy | 20 |
| Best gear, 100% accuracy | 25 |

---

## The eight realms

Each realm draws its problems from its own topic pool, and difficulty scales with how deep
into the realm you are. Bosses occasionally reach back into earlier realms, so nothing
stays forgotten.

| Realm | What it teaches |
|---|---|
| 🟢 **Vale of Vectors** | Vector addition, scalar multiplication, linear combinations, dot product, magnitude, orthogonality |
| 🔵 **Matrix Marches** | Matrix × vector, 2×2 determinants, transpose, matrix multiplication, trace, linear systems |
| 🟡 **Cliffs of Change** | Limits by substitution, 0/0 limits, limits at infinity, power rule, derivatives at a point, trig derivatives, tangent lines, product rule |
| 🟣 **Integral Abyss** | Indefinite and definite integrals, u-substitution, integrating trig and eˣ, area under curves, chain rule, quotient rule |
| 🔴 **Eigen Citadel** | Matrix inverses, 3×3 determinants, cross products, linear independence, eigenvalues, projections, second derivatives, critical points, partial derivatives, Cramer's rule, determinant rules |
| 🩵 **Spectral Reach** | Characteristic polynomials, eigenvectors, diagonalisability, matrix powers, null space, rank–nullity, column space, Gram–Schmidt, vector projection, unit vectors, angles between vectors, transformation matrices, least squares, quadratic forms, change of basis |
| 🔷 **Infinite Expanse** | L'Hôpital's rule, implicit differentiation, related rates, optimisation, inflection points, inverse-trig derivatives, logarithmic differentiation, integration by parts, partial fractions, improper integrals, average value, volumes of revolution, Riemann sums, Euler's method, exponential growth, the mean value theorem, linear approximation, arc length, logistic growth, the trapezoid rule, Newton's method, Simpson's rule, parametric derivatives, linear differential equations, separable equations |
| 🟠 **Gradient Summit** | Gradient vectors, directional derivatives, the multivariable chain rule, tangent planes, double integrals, geometric series, Taylor polynomials, radius of convergence, Lagrange multipliers — the capstone, where the two subjects finally meet |

**89 problem generators** in total, each producing randomised problems at three difficulty
levels — so you cannot memorise your way through. Every realm's difficulty curve is
simulated rather than guessed: see *Correctness* below.

**Euler's method** is where calculus starts to compute. A differential
equation y′ = px + qy and a starting value are given, with a step h of 1 or 1/2, and the
question is what Euler's method estimates two or three steps on. Every step is worked in
exact fractions, and the working shows each one: the slope read where the step starts,
then h along and h × slope up. The wrong answers are the slips people make: stopping a
step short, keeping the first slope for every step, reading each slope at the far end of
its step, and adding the whole slope without multiplying by h. It joins the Applications
strand and the Infinite Expanse. Knight codes now tolerate a topic added at the end of
the list, so a code made before it arrived still carries every topic's history.

**Exponential growth** is what y′ = ky means in practice. y(0) and y(T) are
given, and the question is y at another time: two or three stretches of T on, half of one,
or one and a half. The working rests on one fact, that equal stretches of time multiply y
by equal factors, so the factor every T is y(T) ÷ y(0), and half a stretch multiplies by
the number that twice over makes it. Growth and decay come up equally, and so do whole
and fractional answers. The wrong answers are the slips people make: adding the same
amount every T as a straight line would, multiplying the factor by the number of
stretches instead of raising it to that power, counting the stretches on from y(T),
dividing by the factor instead of multiplying, and raising y(T) itself to the power. It
joins the Applications strand and the Infinite Expanse.

**The mean value theorem** asks where a curve's tangent runs parallel to its
chord. f and an interval [a, b] are given, and the question is the c strictly between a
and b where f′(c) equals the chord's slope, (f(b) − f(a))/(b − a). A parabola at the first
depth, where c always falls half way; x³ + px + q at the second, where c² comes out and
its other root lands on an end of the interval, which the theorem does not count; and n/x
at the third, where c is √(ab). Whole and fractional answers come up about equally. The
wrong answers are the slips people make: giving the chord's slope instead of the point,
taking the middle of the interval where f is not a parabola, forgetting the 2 that x²
brings down, stopping at c² or at the end of the interval, giving where the tangent is
flat, and giving a height, f(c) or the average of f(a) and f(b), instead of c. It joins
the Applications strand and the Infinite Expanse.

**Linear approximation** estimates a value from the tangent line: near a,
f(x) ≈ f(a) + f′(a)(x − a). √x near a perfect square at the first depth, x² or x³ a
small step from a whole number at the second, and ∛x near a perfect cube at the third,
with whole and fractional answers about equally often. The wrong answers are the slips
people make: giving the step alone with f(a) left off, multiplying the slope by x
instead of by x − a, adding x − a with no slope, stepping the wrong way, a slope missing
its ½, its ⅓ or its power, and, for x² and x³, the exact value of f(x), which is not
what the tangent line gives. It joins the Applications strand and the Infinite Expanse.

**Arc length** measures a curve: the length of y = f(x) from a to b is
∫ √(1 + f′(x)²) dx, since each tiny step runs dx and rises f′ dx. A straight line with
a Pythagorean slope at the first depth, y = (2/3)x√x at the second, where the root is
√(1 + x), and y = x³/(3c) + c/(4x) at the third, where 1 + f′² is a perfect square.
Whole and fractional answers come up about equally at the first two depths. The wrong
answers are the slips people make: the run alone, the rise alone, rise and run added
instead of put through Pythagoras, the square root forgotten, and at the second depth
the antiderivative's 2/3 dropped or turned upside down, or its lower end left off. It
joins the Applications strand and the Infinite Expanse.

**Logistic growth** is growth with a ceiling: dP/dt = rP(1 − P/K) grows like
rP while P is small and slows to nothing as P nears K. The first depth asks how fast it
grows at a given P, the second how fast at its fastest, rK/4 at P = K/2, and the third
where P stands once e^(rt) reaches a given number, from P(t) = K/(1 + A·e^(−rt)) with
A = (K − P(0))/P(0). Whole and fractional answers come up about equally. The wrong answers
are the slips people make: rP with no ceiling, the share filled P/K where the room left
1 − P/K belongs, the P or the r or the ÷ K dropped, the population K/2 given for the
rate, A turned upside down or taken as K/P(0), and e^(rt) where the solution has e^(−rt).
It joins the Applications strand and the Infinite Expanse.

**The trapezoid rule** estimates an integral by cutting [a, b] into n strips of
width h and joining the curve's heights with straight lines: T = h/2 × (f(x₀) + 2f(x₁) + … +
f(xₙ)), the end heights once and the inside ones twice. The first depth asks for the estimate
with two strips, the second with four, and the third how far it overshoots the true integral,
which for a quadratic or a cubic is h²/12 × (f′(b) − f′(a)). Whole and fractional answers come
up about equally. The wrong answers are the slips people make: the inside heights not doubled,
the left, right or midpoint sum, the whole interval as one trapezoid, the exact integral given
for the estimate, and for the gap the estimate or the integral itself, h left unsquared, f used
where the slopes belong, or one strip's gap for all of them. The left and right sums never
stand together, since the estimate is their average. It joins the Integrals strand and the
Infinite Expanse.

**Newton's method** finds a root by following the tangent: from a guess x₀ the
next is x₁ = x₀ − f(x₀)/f′(x₀), where the tangent at x₀ meets the axis. The first depth takes
one step on x² − k, the second on x³ − k, and the third on x³ + px − k, whose slope has two
terms; x₀ is always a whole number either side of the root, so the step heads toward it.
Whole and fractional answers come up about equally. The wrong answers are the slips people
make: the step added instead of taken away, the step given for the new guess, the step
turned upside down, f(x₀) taken away with no slope under it, and the slope worked wrong, with
its coefficient dropped, its power not lowered, or the px left out. It joins the Applications
strand and the Infinite Expanse, and a fight that shows it up points to the 🔎 Newton's Method
Workshop.

**Least squares** fits a line y = mx + c to three or four points so that the
squared misses in y add up to the least: m = (nΣxy − ΣxΣy)/(nΣx² − (Σx)²), and the line passes
through the middle point (x̄, ȳ), so c = ȳ − m·x̄. The first depth asks for the slope through
three points, the second through four, and the third where the line crosses the y-axis. Whole
and fractional answers come up about equally. The wrong answers are the slips people make: the
line through the two end points, or the first two or the last two, the line forced through the
origin, ȳ/x̄, and the fit turned round, x on y; for c, m·x̄ added instead of taken away, the slope
given for c, ȳ alone, x̄ and ȳ swapped, and the end points' line's c. Its check finds the best
line by sliding m and c to the bottom of the squared misses, never from the formula. It joins
the Eigen & Subspaces strand and the Spectral Reach, and a fight that shows it up points to the
📏 Best Fit Workshop.

**Simpson's rule** estimates an integral from a table of heights by fitting a
parabola through each pair of strips: with n even and h = (b − a)/n,
S = h/3 × (f(x₀) + 4f(x₁) + 2f(x₂) + … + 4f(xₙ₋₁) + f(xₙ)). The heights are given as a table,
as measured ones would be. The first depth has two strips, the second four, and the third four
or six with h of 1/2, 2 or 3. Whole and fractional answers come up about equally. The wrong
answers are the slips people make: the trapezoid rule, the 4s and 2s swapped, the 1/3 left out,
h/2 taken for h/3, every height counted once, one parabola across the whole interval, and the
left-hand sum. Its check fits each parabola by solving for its three coefficients and takes its
area from the antiderivative, never from the rule. It joins the Integrals strand and the
Infinite Expanse, and a fight that shows it up points to the 🌈 Simpson Workshop.

**Quadratic forms** read Q(x) = ½ xᵀAx for a symmetric A and a vector x. Written
out, xᵀAx adds aᵢᵢ xᵢ² for each diagonal entry and aᵢⱼ xᵢxⱼ for every other entry, so each
pair off the diagonal counts twice. The first depth uses a 2×2 A with small positive entries and
x, the second lets the signs go, and the third is 3×3. Whole and fractional answers come up about
equally. The wrong answers are the slips people make: the ½ left off, each pair counted once,
the pairs left out, the pairs' sign turned, the diagonal terms not squared, and the entries of Ax
added up instead of dotted with x. Its check works xᵀ(Ax) out row by row and checks every term of
the working. It joins the Matrices strand and the Spectral Reach, and a fight that shows it up
points to the 🛠 Matrix Workshop.

**Cramer's rule** solves a square system with det A ≠ 0 one unknown at a time:
each is det Aᵢ / det A, where Aᵢ is A with that unknown's column swapped for the right-hand side.
The first depth asks for x in a 2×2 system with positive numbers, the second for x or y with
signs, and the third for one unknown of a 3×3. Whole and fractional answers come up about
equally. The wrong answers are the slips people make: the ratio upside down, the right-hand
side in the wrong column, a row replaced instead of a column, det A left out, det A's sign
turned, and on a 2×2 the two products added. Its check solves the system again by elimination,
never by determinants. It joins the Matrices strand and the Eigen Citadel, and a fight that
shows it up points to the ⚖️ Elimination Workshop.

**Determinant rules** never writes a matrix down. Told det A and det B for two
n×n matrices, the player finds the determinant of an expression in them, like det(2A⁻¹Bᵀ),
using det(kM) = kⁿ det M, det(MN) = det M × det N, det Mᵀ = det M and det M⁻¹ = 1/det M. The
first depth is 2×2 with a positive scalar and two factors; the second brings in 3×3, a negative
scalar, a squared factor and always an inverse; the third is 3×3 with up to three factors.
Whole and fractional answers come up about equally. The wrong answers are the slips people
make: k taken out once instead of n times, k times n, det M⁻¹ read as −det M, the inverse
dropped, a sign turned for a transpose, a power multiplied instead of raised, and the
determinants added. Its check builds an actual A and B with those determinants and works the
expression out in exact fractions. It joins the Matrices strand and the Eigen Citadel, and a
fight that shows it up points to the ♟️ Cofactor Workshop.

**Radius of convergence** asks how far x can stray from the centre of a power
series Σ nᵖ·bⁿ(x − a)ᵐⁿ/cⁿ before it stops converging. The ratio test leaves (b/c)|x − a|ᵐ,
which is under 1 when |x − a|ᵐ < c/b. The first depth has no power of n; the second adds one,
which changes nothing, since (n + 1)ᵖ/nᵖ tends to 1; the third puts (x − a)²ⁿ, so the radius
is a square root. Whole and fractional answers come up about equally. The wrong answers are the
slips people make: the ratio's limit taken for R, the width of the interval, its two ends, and
on the third depth the square root forgotten. Its check finds R again by the root test, never
the ratio test. It joins the Multivariable & Series strand and the Gradient Summit, and a fight
that shows it up points to the 🧮 Geometric Series Workshop.

**Parametric derivatives** give a curve as x(t) and y(t) and ask for its slope dy/dx
at one value of t. The chain rule gives dy/dt = (dy/dx)(dx/dt), so dy/dx = (dy/dt)/(dx/dt). The
first depth moves x along a line and makes y a quadratic; the second makes x a quadratic and y a
cubic; the third adds every lower term and lets t go negative. Whole and fractional answers come
up about equally. The wrong answers are the slips people make: the ratio turned upside down, dy/dt
taken for dy/dx, y over x instead of their rates, the power rule's factor forgotten in both rates,
and the two rates multiplied. Its check finds the slope again by a central difference on the curve
itself, never by differentiating. It joins the Limits & Derivatives strand and the Infinite
Expanse, and a fight that shows it up points to the ⛓️ Chain Rule Workshop.

**Change of basis** gives a basis b₁, b₂ of the plane and a vector v, and asks for one
of v's coordinates in that basis: the weight c₁ or c₂ in v = c₁b₁ + c₂b₂. With b₁ and b₂ the
columns of P, (c₁, c₂) = P⁻¹v, worked as two equations and a 2×2 determinant. The first depth keeps
every entry above 0; the second lets signs and zeros in; the third widens the entries to 6. Whole
and fractional answers come up about equally. The wrong answers are the slips people make: the
other coordinate, the determinant taken the wrong way round, the division by it left out, v
multiplied by P instead of P⁻¹, the basis put in the rows instead of the columns, and v's own
coordinate in the standard basis. Its check solves the system again by elimination and puts the
weights back to get v. It joins the Eigen & Subspaces strand and the Spectral Reach, and a fight
that shows it up points to the 🧭 Span Workshop.

**Linear differential equations** give y′ + py = q with a starting value y(0), and ask
where y settles or for the C in its solution y = A + Ce^(−kt). Setting y′ = 0 gives the steady value
q/p, every solution heads for it as Ce^(−kt) dies away, and t = 0 gives C = y(0) − q/p. The first
depth keeps every number above 0; the second lets q and y(0) be negative; the third puts a number in
front of y′, which drops out at the steady value. Whole and fractional answers come up about equally.
The wrong answers are the slips people make: q/p upside down or with its sign turned, the division
left out or done by the number in front of y′, y(0) for the steady value, the steady value and C
mixed up, C taken the wrong way round, and C read off as y(0). Its check steps the equation itself
with Runge–Kutta, far on for the steady value and to t = 1 for C. It joins the Applications strand
and the Infinite Expanse, and a fight that shows it up points to the 👣 Euler Step Workshop.

**Lagrange multipliers** ask for the lowest point of f = ax² + by² on a line
px + qy = s: x at that point, the multiplier λ, or the smallest value f takes there. Setting
∇f = λ∇g gives 2ax = λp and 2by = λq, so x and y are each a multiple of λ, and putting them into
the line fixes λ. The first depth is plain x² + y² with every number above 0; the second puts
numbers up to 4 in front of x² and y² and lets signs in; the third widens those to 6 and the line's
numbers to 5. Whole and fractional answers come up about equally. The wrong answers are the slips
people make: the 2 in ∇f left out, λ with its sign turned, the numbers in front of x² and y² left
out or multiplied instead of divided, y given for x, λ given for x or for f, f read as λ/2 or λs
instead of λs/2, and the point where the line crosses an axis. Its check never uses the multiplier:
it walks the line, reads f along it as a parabola, takes its vertex, and only then reads λ back from
2ax = λp. It joins the Multivariable & Series strand and the Gradient Summit, and a fight that shows
it up points to the 🗺️ Hillwalker Workshop, where 🚧 Walk the fence finds the same point by walking.

**Separable equations**, the newest, give y′ = kxᵐy² with a starting value y(0) and ask for y
at a given x. Dividing by y² splits the variables, dy/y² = kxᵐ dx, and integrating gives
−1/y = kxᵐ⁺¹/(m + 1) + c; x = 0 fixes c = −1/y(0), so 1/y = 1/y(0) − kxᵐ⁺¹/(m + 1), and y is
that turned over. The asked x always comes before the solution runs off to infinity. y(0) is
sometimes a fraction, since with a whole y(0) a whole y is rare. The first depth keeps y(0) and x
above 0 with m = 0 or 1; the second lets signs in and m reach 2; the third has m from 1 to 3 and k
up to 6. Whole and fractional answers come up about equally. The wrong answers are the slips
people make: the minus from ∫y⁻² dy lost, xᵐ integrated without dividing by m + 1 or
differentiated instead, y(0) put in for the constant where 1/y(0) belongs, 1/y given for y, y held
at y(0) for one Euler-like step, and y(0) itself. Its check steps the equation itself with
Runge–Kutta from 0 to the asked x. It joins the Applications strand and the Infinite Expanse, and a
fight that shows it up points to the 👣 Euler Step Workshop. Adding it pushed the heaviest knight's
code one QR version past what a phone can scan, so knight codes moved to KE9-, which keeps mastery
in eight bits rather than ten; KE8- codes still import with their history.

---

## The eight settings

The campaign above is one half of the game. The other is the **descent loop**, and it is
where the twenty skills live.

A descent is a run of rooms with a fork after each one: **press on, or bank what you are
carrying and leave.** Gold, experience and materials ride unbanked until you walk out, and
in the places that can kill you a fall costs most of it. That fork is the whole game —
everything a skill does is either information to decide it with, or something that changes
what the next room costs.

| Setting | Shape | What makes it different |
|---|---|---|
| ⛏️ **The Deep** | endless, descended | The baseline: the foe curve simply climbs. Seams give ore, chests give essence |
| 🕯️ **The cellar** | 3 rooms, cannot kill you | The first run. It has to finish, or it has taught nothing |
| 🔮 **The Sanctum** | 6 rooms, fixed | Pays **essence** per room rather than gold — where Scrying is practised |
| 🍺 **The Tavern** | 5 rooms, cannot kill you | You buy in at the door and every table plays for the pot. The only place that can send you home poorer |
| 🧗 **The Summit** | endless, climbed | Its danger is not its foes. Every room above the first takes a slice off the health you can hold |
| 🥾 **The Wilds** | endless, walked | A herd circles it, so danger rises and falls on a period of nine rooms rather than climbing |
| ⛵ **The Sea** | endless, sailed | A third of leagues run rough on a roll and hit half again as hard — the one pressure you cannot deduce |
| 📚 **The Library** | endless, read | The pressure is the *questions*: every three shelves the material is asked a tier older |

Each place keeps its own words — the Deep is descended and counts *depth*, the Wilds is
walked and counts *rooms*, the Sea is sailed and counts *leagues* — so a fork never offers
to "climb out" of open country.

**Five kinds of pressure, not one curve at five speeds.** The Deep ramps. The Summit ramps
*and* shrinks you. The Wilds circles. The Sea draws. The Library ages the questions and
ignores your health entirely. Each is swept by the balance harness, which plays thousands
of runs at five accuracy levels and fails the build if the depth worth banking at stops
rising with skill:

| Setting | Break-even depth at 40 / 55 / 70 / 85 / 95% accuracy |
|---|---|
| The Deep | 3 · 4 · 7 · 9 · 13 |
| The Summit | 11 · 12 · 16 · 19 · 23 |
| The Wilds | 10 · 12 · 18 · 20 · 27 |
| The Sea | 10 · 14 · 17 · 22 · 28 |
| The Library | 13 · 16 · 21 · 24 · 27 |

Nine kinds of room can appear: a **fight**, a **chest** to pick, a **seam** to cut, a
**ward-stone** to inscribe, a **thicket** to gather, a **scriptorium** to copy, a **hold**
to stow cargo in, and the Tavern's **wagers** and **rumours**. Which kinds a setting grows
is part of what the setting *is*.

---

## The twenty skills

A skill is a body of mathematics, not a purchase. **Charges come from mastery and nothing
else** — know the strand a skill draws on and you carry more uses of it; let that strand go
cold and you carry fewer. Nothing in the game sells them.

They pay through one of four channels:

| Channel | What it gives | Skills |
|---|---|---|
| **Material** | something you carry out, spend, or convert | Lockpicking, Delving, Smithing, Enchanting, Scrying, Herbalism, Cargo, Scribing, Alchemy |
| **Combat** | something you press in a fight | Spellcraft, Dice, Cards |
| **Foresight** | something you know before you go | Farsight, Rumours, Sighting, Tracking, Weather-reading |
| **Passage** | a route, or permanent growth that travels | Climbing, Dead reckoning, Beast taming, Loremaster |

Ten are loadout abilities — you carry three at a time. Four are **Passage** skills, which
are never carried and cannot be pressed: they are simply true of you everywhere once the
mathematics is there, and stop being true if you let it go cold.

The five foresights are deliberately different *questions* rather than one answer at five
strengths. **Farsight** reads the next room exactly. **Rumours** totals the next three and
says nothing about their order. **Sighting** gives two distances and no detail.
**Tracking** reads a shape — the period the danger moves on and where in it you stand.
**Weather-reading** is the only one that reads something *drawn* rather than derived.

One rule holds all of them: **no ability may reduce the number of questions in a fight.**
They make the same practice more survivable or more informed, never shorter — and the
suite fires each one mid-fight and asserts the foe's health does not move.

---

## Materials and the Keep's rooms

Four materials, each given up by a different place and spent at the Keep. The Keep is a
hub off the map (🏰): one door a craft, and each door says what can be done behind it with
what you are carrying — *2 can be brewed*, *13 more ore for Deepsteel Edge*, *Cold — clear
a room to relight it*. Every room is its own screen, with the bench in it and a small drawn
scene that shows one true thing about the knight standing there: the Deepsteel on the
Forge's rack is dark until it is forged, a rune's place on the table is lit once it is
worn, and the Crucible's two vessels stand as full as the piles it is pointed between. The
Smithy keeps what gold buys.

| Material | Comes from | Spent at |
|---|---|---|
| 🪨 ore | seams in the Deep | **the Forge** — lockpicks, and Deepsteel gear no coin buys |
| 🜄 essence | chests, and the Sanctum | **the Rune Bench** — three permanent runes |
| 🌿 herbs | thickets in the Wilds | **the Apothecary** — draughts, and a satchel gold cannot buy |
| 📄 pages | passages in the Library | **the Scriptorium** — binds a topic's *recency*, never its mastery |

That last line is a rule rather than a detail: **a currency may buy convenience and may
never buy mastery.** A bench that could sell you knowing the mathematics would make every
other room optional, so both benches that come near it are checked field by field.

The fifth bench is **the Crucible**, where Alchemy converts one material into another. Its
rate is a diffusion — flux runs down a gradient, and the flow flattens the gradient that
drives it — so pouring a deep pile into an empty one pays well, pouring between two level
piles barely pays, and every unit poured makes the next worth less. No rate ever reaches
1:1, so a round trip strictly loses and there is no cycle to farm. It takes **one pour per
descent**, which is what makes *how much* a commitment rather than arithmetic.

**The Forge is struck, not pressed.** Choosing something to forge sets it on the anvil;
three strikes make it, and the ore is spent on the last one. Putting the work down before
then costs nothing.

**Your quarters** are the one room that sells nothing. The banner is the knight's crest in
their colour, the figure wears what they wear into a fight, and the shelf holds one trophy
for every realm whose champion has been put down, with the next place marked. Colours and
crest are free to change, are worn in battle (plume as chosen, cape a shade darker), and
travel in a knight code as they always did. The room itself has four styles, and none is
bought: each is opened by somewhere the knight has been — a champion beaten, a walk in the
Wilds, a climb banked from height ten.

**The Apothecary asks for a mix before it makes anything.** A potion is so many parts of
each herb, added up — a linear combination — so a recipe calls for a strength such as
⟨10, 14⟩, each herb on the bench carries its own, and the cauldron takes the mix when the
parts add up to exactly what was called for. The running total stays on screen, strength
by strength, with how far short or over each one is: it is solved by looking, not by
remembering. Every recipe can be mixed, in exactly one way, using every herb, because the
target is built from a hidden choice of parts and the herbs are always linearly
independent. It costs and gives precisely what brewing always did, walking away spends
nothing, and it tells the mastery model **nothing** — a puzzle with a live total can be
solved by nudging, so it is practice and not evidence.

Materials never gate anything. A knight with nothing can still descend, and a chest met
without a pick is a dead end rather than a dead run.

---

## The teaching parts

The game is built so that losing teaches you as much as winning.

- **⚔️ The Exponent Strike.** A power rule answer is no longer a paragraph to read: it plays as
  moving symbols under the verdict, one tap a beat. For d/dx(6x² + 3x) the terms line up with a
  bare x's hidden power of 1 drawn faint; the 2 draws back, arcs up and slams into the 6 with sparks and a
  jolt, 12 pops out with a squash and stretch, and the power is notched down to 1; the faint 1
  strikes the 3 and the x drifts off as embers, since x⁰ is 1; a lone number is banished; then
  12x + 3 rallies, glows and flies at the foe as the blow. A miss plays the same beats, and the
  foe turns the blow back on the knight. Each beat has a caption of a few words, shown as the
  symbols move ("Bring the 2 down: 2 × 6 = 12."), and a Why? button with the sentence behind it;
  the last Why? is the whole working. A tap during a beat finishes it, the last beat offers
  Again, and Continue is never held up. With reduced motion the beats are drawn as still frames
  with every caption and why open. The beats are built from the riddle's own numbers, so every
  random riddle plays its own. Nothing is saved.
- **⚡ Seasoned strikes.** Once a topic has been struck true more than three times, its strike
  opens on the final blow instead of the first beat: the answer flies at the foe at once, the
  counter reads ⚡ final blow, and one tap on Watch it all ↺ plays the whole strike from the top.
  A miss always plays every beat. Holding the step button down rushes the rest of any strike
  through at four times the speed, ending on the blow, and letting go steps nothing. The count is
  the topic's own right answers, so nothing new is saved.
- **⚔️ Knight skills, kept.** The Tome of Lore keeps every knight skill in one folded line that
  counts the skills learned, "12 of 86 learned". Inside, strand by strand, each topic shows the
  skill its riddles end in. A topic met in a fight unlocks its skill, and a tap plays it again on a
  fresh riddle right under the row; one not yet met shows a lock and the topic that teaches it. A
  skill two topics share counts once, and the count is read off each topic's own record, so
  nothing new is saved. Replayed in the Tome, the final blow lands on the stage instead of flying
  at a foe who isn't there.
- **⚡ Seasoned skills.** Strike a topic true four times and its skill is seasoned: the Tome's
  row gains a ⚡ and the line counts them, "12 of 86 learned, 3 seasoned ⚡". It is the same count
  that has the strike open on its final blow in a fight, read off the topic's record.
- **●○○○ Seasoning dots.** Under each learned skill that is not seasoned yet, four small dots
  show how near it is: one lit for each true strike, a part strike counted up, so ●●○○ means two
  more right answers on its topic will season it. They go once the ⚡ comes.
- **Strand counts.** Each strand's heading in the Tome counts its own skills, "3 of 9 · 1 ⚡",
  and ticks a strand whose skills are all learned.
- **⚡ Nearest to seasoned.** Above the list, the Tome names the learned skill with the most true
  strikes that is not seasoned yet, how many more it needs, and a button to practise its topic:
  "⚡ Nearest to seasoned: Paired Duels, one more true strike on Dot Products."
- **⚡ Skill seasoned.** The right answer that seasons a skill floats "SKILL SEASONED ⚡" over the
  fight, and the victory card names it: "⚡ Seasoned: Paired Duels. It now opens on the final
  blow." A skill seasoned already through another topic is not named again.
- **⚡ Seasoned in the yard.** The Training Grounds say it too: the right answer that seasons a
  skill shows "⚡ Skill seasoned: Exponent Strike. In a fight it now opens on the final blow." under it.
- **⚡ Seasoned find.** A campaign fight that seasons a knight skill drops a sure chest, rare at
  the least, and the victory card says why: "⚡ A knight skill seasoned in this fight: a sure chest,
  rare at the least." The milestone of learning pays like the milestones of play.
- **⚡ Drill the nearly seasoned.** Under the nearest skill, the Tome offers one mixed drill of every
  topic whose skill stands one or two true strikes from seasoned, nearest first, six at most
  ("⚡ Drill the nearly seasoned · 3 topics, mixed"), so a few minutes in the Training Grounds
  season several skills at once.
- **⚡ One true strike from seasoned.** A fight that learns and seasons nothing new, but leaves a
  topic's skill one true strike short, says so on the victory card: "⚡ One true strike from
  seasoned: ⚔️ Paired Duels, on Dot Product." with a Practise button for that topic, so the near miss
  becomes the next goal. A skill already seasoned through another topic is left out.
- **⚔️ New knight skill.** A fight that meets a topic for the first time teaches its skill, and
  the victory card (or the fall) says so by name: "New knight skill: 🚩 March", with the new count
  and a tap that opens the Tome on its list of skills to replay it. A skill already held through
  another topic is not new. It is read off the fight's own record of what moved, so nothing new
  is saved.
- **🎯 Call the moves.** A knight skill replayed in the Tome can be played as a quiz: before
  each beat you call which move comes next, from three, and the beat plays once you call it
  right. The wrong choices are the strike's own other moves where it has them, so the order is
  what is asked. The end counts the moves called first try.
- **⚔️ Practise it.** Under a knight skill replayed in the Tome, a Practise button opens
  training on that topic, so watching a strike leads straight to striking it yourself.
- **🏆 Skill Trial.** Once three topics are met, the Tome's list of knight skills offers a
  trial: five learned skills, picked at random with none twice, each played as Call the moves
  one after another, and the moves called first try summed at the end ("🏆 Skill Trial: 21 of
  24 moves called first try, across 5 skills"). It plays while strikes run as motion. Nothing
  is kept.
- **🗡️ Skill titles.** Three titles for the knight skills: *Armsmaster* for 25 learned,
  *Seasoned Blade* for 10 seasoned ⚡, and *Master of Arms* for every skill in the game. They
  read the Tome's own count, show how far off they are on the titles page, and sit at the end
  of the list so a save code reads its older titles where they were.
- **🔱 Strand Warden.** A fourth skill title, for one strand of the Tome with every skill in it
  seasoned ⚡. Locked, it counts the strand nearest whole by name ("7/12 · Vectors"), so the
  knight knows which strand to finish. It sits after the others for the same save-code reason. In
  the Tome, a strand all seasoned wears the trident 🔱 in place of its tick, and the Tome's own
  line counts the strands whole ("…, 31 seasoned ⚡, one strand whole 🔱").
- **🏆 Flawless Trial.** A fifth skill title, for a Skill Trial of five skills with every move
  called first try. The trial keeps no record; the title, once earned, is kept with the others.
- **🎭 Strike and Disguise.** A slope at a point plays the same way. For f(x) = 3x³ − 5x² − 8x − 2
  and f′(−2), the strikes first turn f into 9x² − 10x − 8; then x is cloaked as the number, each x
  squashing into "·(−2)" with a shimmer, so 9·(−2)² − 10·(−2) − 8 sits on the stage; the terms fuse
  into 36 + 20 − 8; and the sum, 48, flies at the foe. Each beat's caption says what moved, its why
  says why (the fuse lists each term worked out), and with motion off the beats are still frames.
- **⛓️ Chain Links.** A chain rule answer plays as two links and a clasp. For d/dx (3x + 2)⁴ the
  inside glows as a link; the outer link is struck first, the 4 dropping from the power to the front
  while the power is notched to 3 and the inside sits untouched; then the inside is struck where it
  sits, flaring, and its slope · 3 is clasped on at the end; the 3 lunges into the 4 and 12 pops out;
  and 12(3x + 2)³ flies at the foe. The inner link is its own beat, so the slip the riddle warns of,
  forgetting the inside's slope, is the step the eye sees.
- **🗡️ Twin Blades.** A product rule answer plays as two turns. For d/dx (2x + 1)(3x − 4), f glows
  teal and g amber; the product splits into two copies joined by +; blade one strikes f where it
  sits, 2x + 1 flaring into its slope 2 while g waits whole; blade two strikes g in the second copy,
  3x − 4 into 3 while f waits; each blow is spread out, 6x − 8 + 6x + 3; and the like terms rally
  into 12x − 5 and fly at the foe. The + between the turns stays on the stage the whole time, so
  the rule is seen as adding two blows, never multiplying the two slopes.
- **🛡️ The Shield.** A quotient rule answer plays as a fraction on the stage, the top over the
  shield below. For d/dx x/(x + 3), blade one strikes the x on top to 1 and copies the shield's
  x + 3 up beside it; the minus drops in red, because the order matters, and blade two strikes the
  shield, its slope 1 joining the x on top; the shield doubles into its square; the top spreads to
  x + 3 − x; the x's cancel, leaving 3; and 3/(x + 3)² flies at the foe.
- **☸️ Wheel Turn.** A trig slope plays as a dial. For d/dx cos(4x) the inside glows; the wheel
  turns a quarter, cos spinning over into sin as a minus drops in red (sin turns to cos with no
  minus); the inside 4x is struck to 4 and clasped on, then lunges to the front; and −4sin(4x) flies
  at the foe. The first beat's why names the whole wheel: sin, cos, −sin, −cos and back.
- **🪞 Mirror Ward.** The slopes of e and ln play their own way. For d/dx e³ˣ the whole symbol
  meets a mirror, flips and flashes, and comes back unchanged, since eᵘ is its own slope; then the
  power 3x is struck to 3 (not brought down as a power would be, the riddle's classic slip) and the
  3 is clasped in front: 3e³ˣ. For d/dx ln(4x), ln unwraps into a fraction, 1 over the inside;
  the inside is struck and its 4 lands on top; and the 4s cancel, leaving 1/x.
- **⚔️ Crossed Blades.** A 2×2 determinant plays as two slashes across the matrix. For
  det[3, 2; 1, 4] a gold blade cuts down the main diagonal, 3 × 4 = 12; a red blade cuts up the
  other, 2 × 1 = 2, with its minus in red since it is taken away; the cleave cuts 12 − 2 to 10;
  and 10 flies at the foe. A negative product keeps its brackets, so 5 − (−3) is never misread,
  and a zero determinant's why says the square was flattened. The slope of a tangent line now
  plays as Strike and Disguise too.
- **🐎 Cavalry Charge.** A matrix times a vector plays as a charge, row by row, which is where the
  usual slip lives (dotting with columns instead of rows). For [2, 1; 3, 4](5, 6) the top row
  glows and the vector gallops across it, 5 into the 2 and 6 into the 1, leaving 2·5 + 1·6 in the
  answer's top slot; the pairs clash and 16 lands; the bottom row rides the same way and 39
  lands; and the column (16, 39) flies at the foe.
  A matrix times a matrix charges one cell per tap: row 1 of the left rides down column 1 of the
  right and the top left lands after its clash, then each later cell lights its own row and column
  and lands in one stroke, and the finished matrix flies.
- **🔨 The Forge.** An indefinite integral plays as the Exponent Strike run backwards, so the same
  symbols visibly undo the derivative. For ∫ 6x² dx the hammer strikes off the ∫ and dx and lifts
  the power to 3; the quench sets that 3 below as the divisor; the cleave divides it into the 6,
  leaving 2x³; and the + C shield settles on the end before 2x³ + C flies at the foe. A bare x's
  hidden power of 1 is drawn faint until the hammer lifts it.
- **🏰 Forge and Siege.** A definite integral is forged, then besieged. For ∫₀³ (8x − 2) dx every
  power rings under the hammer and the bracket [4x² − 2x]₀³ is forged; the top bound fires into
  it like a bolt at the gate and 30 lands; the bottom bound fires and 0 is taken away in red; the
  cleave leaves 30, which flies at the foe. Its why says why no + C is needed: it would cancel.
- **🎭 Disguise and Forge.** A u-substitution plays in four moves. For ∫ 2x(x² + 3)² dx the inside
  glows; a cloak drops over it and it becomes u; the 2x and the dx are ticked off together and fuse
  into du, leaving ∫ u² du; the Forge lifts u² to u³ over 3; the cloak falls and u is x² + 3 again;
  and the + C settles on after the fraction.
- **☸️ Wheel Turn and 🪞 Mirror Ward, backwards.** Integrating sin, cos and eˣ runs the slope
  strikes the other way. For ∫ sin(2x) dx the ∫ and the dx are struck off as the wheel turns back,
  sin to −cos with the minus in red; the inside's 2, which a strike would clasp in front, is
  quenched below as a divisor; and the + C settles on. ∫ e³ˣ dx meets the mirror and comes back as
  itself before its 3 goes below.
- **🔥 Torch Line and ⚔️ Paired Duels.** A trace lights the main diagonal torch by torch, the two
  off-diagonal entries faint, and the torches rally into their sum. A dot product pairs the vectors
  slot by slot: the first slots charge each other and leave their product, then the second, and the
  two products rally into one number.
- **🚩 March, 🚩 Banner Stretch and 🛡️ Squared Shields.** A vector sum marches slot by slot, the
  second vector's slot charging onto the first's and the answer filling in one slot at a time; a
  number times a vector strikes each slot in turn, saying so when a negative flips the arrow; and a
  length raises a shield on each slot, the squares rallying under a root that leaves the length.
- **🪞 Mirror Ward and 🛡️ Shield Wall.** A transpose keeps its main diagonal lit as the mirror
  while the two entries off it swing across into each other's places, and says so when they are
  equal and the matrix is symmetric. Asking whether two arrows are perpendicular plays the Paired
  Duels, then the shields lock square on a dot product of 0, or the sum is marked ≠ 0 in red with
  a word on which way the arrows lean.
- **🔥 Temper and 🛡️ Fallen Guard.** A unit vector first measures the blade, its slots squared
  under a root, then tempers it: the whole vector set over its length so it comes out length 1.
  A 3×3 determinant stands three guards on the top row; each falls in turn, its row and column
  fading, the 2×2 left standing lit as its minor, and the terms cleave together with the middle
  one taken away in red.
- **☀️ Sun Shadow and ⚔️ Crossed Blades, in three.** A vector projection measures how far u
  reaches along v, lays v's own ground under it as v · v, and the ratio says how many copies of v
  the shadow is before it is cast. A cross product fills its answer one slot at a time: each slot
  leaves its own entries dim and crosses the other two, gold down and red up.
- **☀️ Sun Shadow, its length, and 🚩 Banner March.** A scalar projection reaches along v, then
  shares the reach out over v's own length, cutting the fraction down when it can. A linear
  combination stretches each banner by its number first, then marches them together slot by
  slot with the second taken away.
- **⚔️ Double Strike and 🏰 Siege, by Disguise.** A second derivative plays the Exponent Strike
  through f, lets f′ stand, then strikes every term again, so the term that kept its number the
  first time is banished the second. A polynomial's limit lays siege to the gate, then the cloak
  swaps x for the value, each term fuses into a number and they rally into the limit.
- **🏰 Siege of the 0/0 Gate and 🚩 Endless March.** A 0/0 limit plugs in first and the gate
  cracks to 0/0 in red, then the top splits into its two factors, the shared x − a is slashed
  through, and the cloak swaps x for the value. A limit at infinity marches on: the small terms
  fall behind, the leaders face off, and their powers cancel to a ratio or leave an x below that
  crushes the march to 0.
- **⚔️ Twin Strike and 💰 Muster.** L'Hôpital's rule cracks the gate to 0/0, then the top and
  the bottom each take their own strike at the same moment, a second wave when 1 − cos still
  holds, and the cloak plugs in 0. A geometric series musters its terms into a chest one by one,
  the chest's sum shown after each, until it fills toward a/(1 − r) or bursts when r is 2 or more.
- **⚔️ Arc Slash and ⏳ Level the Sand.** The angle between two vectors duels the slots into a
  dot product, stands the two lengths below it, fuses and cuts the roots down to a cosine you
  know, and sweeps the arc to the angle. An average value forges the sand under x², or x³, weighs
  it, and pours it flat over the width, so one b cancels and the level is left.
- **🐎 Repeat Charge and 👣 Scout Steps.** A matrix power copies A beside itself and charges it
  in row by column, cell by cell, and a cube sends the answer so far riding into A once more.
  Euler's method sends a scout out from y(0): it reads the slope where it stands, steps h along
  and h × slope up, and reads again, until it reaches the x the riddle asks about.
- **🎭 Cramer's Disguise and ⚔️ Notch and Crossed Blades.** Cramer's rule fells the guard of A
  with the crossed blades, then the unknown's column puts on the right-hand side as a disguise
  and falls in turn, and the two guards stack one over the other. A characteristic polynomial
  notches λ off each diagonal entry, the gold blade multiplies the notched diagonal and spreads
  it out, and the red product is cleaved off the end, leaving λ² − (trace)λ + det.
- **🧭 Steadfast and 🐎 Lance on the Curve.** An eigenvector notches λ off A's diagonal, turns
  the top row of A − λI a quarter to find the arrow it sends to zero, and lets A charge that
  arrow: it holds its line and only stretches by λ. A linear approximation plants the lance
  where f is easy, aims it along the slope there, and rides it out to x, rising slope × step.
- **🌀 Banish and ⚖️ Balance Scale.** A null space shows the bottom row echoing the top, so
  one row is enough, and turns that row a quarter to the arrow A banishes, checked by A sending
  it to zero. Rank–nullity weighs the columns: the rank's columns carry the image and the rest
  balance into the null space, while the rows never weigh in.
- **🐎 Parallel Lance.** The mean value theorem stretches the chord from end to end, measures
  its slope, and lays the lance where f′(c) matches it: half way for a parabola, and for a
  cubic or n/x through c², keeping the root that lies strictly inside the interval.
- **⭕ Ward Circle.** A radius of convergence takes each term over the one before, lets an n
  factor settle to 1, wards the ratio under 1, and reads the circle's radius off, taking the
  root first when the power is 2n.
- **🗡️ Hone.** Gram–Schmidt measures how far u₂ leans along u₁, casts that shadow, then grinds
  it off in red to leave a blade square to u₁, with the zero dot product shown as the proof.
- **🧭 Compass.** A gradient takes the slope in x holding y still and plugs the point in, then
  does the same in y, and the two numbers stack into the arrow that points uphill.
- **🧭 Compass Duel.** A directional derivative reads the compass at the point, measures the
  path, lets the two duel slot by slot, and tempers the blow by the path's length.
- **🛤️ Turning Bend.** An inflection point strikes the cubic twice to bring down the bend f″,
  levels it at 0, and solves the straight line for where the curve turns.
- **🏔️ Summit Flag.** An optimisation writes the area or product in one variable, spreads and
  strikes it, finds where the slope is level, and plants the flag at the largest value.
- **⚙️ Linked Gears.** A related rate strikes the relation in time first, puts the instant in
  only afterwards, and lets the known rate turn the other gear, for a ladder or a ripple.
- **🛡️ Rising Army.** Exponential growth reads the factor over one stretch of time, counts the
  stretches to the time asked, half ones included, and raises the factor to rally the army.
- **🏰 Castle Wall.** Logistic growth reads how much of the wall K is filled, finds the room left,
  and lets that room slow the rise; at its fastest it climbs half way, and its solution shrinks the gap.
- **⚔️ Exchange of Arms.** Integration by parts strikes x down to 1, forges the exponential into v,
  trades the two as uv and hands back the leftover integral to be forged in its turn.
- **🛡️ Split Shield.** Partial fractions split one shield into two banners: the factor is covered up,
  x is set to its root so the other banner falls away, and what is left is A.
- **🔥 Endless Road.** An improper integral is forged up to a far post b, both bounds fire, and b
  marches off to ∞: the tail dies against a wall for x⁻ᵖ with p > 1, and ln b climbs for ever for 1/x.
- **🎏 Spinning Banner.** A volume of revolution spins the curve round the axis: each slice leaves a
  disc of area πy², the discs are forged into an integral and both bounds fire.
- **🧱 Shield Tiles.** A Riemann sum is read tile by tile: 1/n is the width dx, i/n is the place x
  sweeping 0 to 1, the height is f(x), and the tiles melt into an integral.
- **🌾 Two Sweeps.** A double integral sweeps across y with x held still, then stacks the strips
  along x; over a rectangle the two sweeps multiply.
- **🖼️ Portrait.** A Maclaurin polynomial is painted stroke by stroke: the value at 0, the slope,
  then the bend divided by 2!, until the portrait hugs the curve.
- **🏹 Tangent Arrow.** One step of Newton's method is an arrow loosed down the tangent: the height
  at x₀, the slope there, then the step f(x₀)/f′(x₀) taken away to land on x₁.
- **🎭 Masked Rider.** Implicit differentiation unmasks y: the x² is struck by the power rule, the y²
  drops its mask as 2y·dy/dx by the chain rule, and dy/dx is solved for.
- **⛺ Pavilions.** The trapezoid rule roofs the field: the strip width h, the heights of the posts, then
  h/2 times the ends once and the inside posts twice; on the overshoot riddle the true area is taken away.
- **🌉 Stone Arches.** Simpson's rule lays an arch over each pair of strips: the width h, the weights
  (keystones 4, shared joints 2, ends 1), the weighted heights, then h/3.
- **⚔️ Parted Ranks.** A separable equation parts its camps: dy/y² on one side and the x's on the
  other, each integrated, y(0) fixing the constant, then the march to x.
- **⛓️ Unchained Power.** Logarithmic differentiation frees x from the exponent: ln brings it down,
  both sides are differentiated, and y is multiplied back in.
- **👑 Royal Decree.** Determinant rules read out one factor at a time: the scalar leaves once per row
  as kⁿ, each inverse gives 1/det, each power (det)ᵖ, each transpose its own det, and all multiply.
- **🌙 Crescent Arc.** Inverse trig derivatives draw the inner u = kx out, name the arc's own rule
  (arcsin over a root, arccos the same with a minus, arctan over 1 + u²), and square u into place.
- **🐎 Twin Reins.** Parametric derivatives pull each rein in turn: dx/dt and dy/dt are read at the
  instant t, and the slope dy/dx is the y rate divided by the x rate.
- **🛡️ Shield on the Hill.** Tangent planes lay a shield on the surface: it rests at the height f(a, b),
  tilts along x by f_x and along y by f_y, then lies flat as z = f + f_x(x − a) + f_y(y − b).
- **🛤️ Two Roads.** The multivariable chain rule rides each road from t to z: (∂z/∂x)(dx/dt) through x,
  (∂z/∂y)(dy/dt) through y, and the two shares are added into dz/dt.
- **🏹 The Volley.** Quadratic forms loose A's archers at x: the diagonal at each square aᵢᵢxᵢ², each
  pair twice at aᵢⱼxᵢxⱼ since A is symmetric, and Q keeps half of xᵀAx.
- **🐴 Settling Steed.** Linear differential equations come to rest where y′ = 0, every path fades to
  that rest as Ce^(−pt), and y(0) fixes C, how far from rest the steed set out.
- **🎏 Aligned Banners.** Lagrange multipliers fly f's banner and the line's the same way, ∇f = λ∇g:
  x and y are read in λ, the line fixes λ, and the lowest point and value follow.
- **🏳️ New Colours.** Change of basis dresses v in B's colours: one equation per row, det P checks the
  colours hold, and Cramer's rule swaps v into the column whose weight is asked.
- **📏 The Fair Line** (least squares): the five sums are tallied, the slope is weighed
  from them, and for c the line is hung through the middle point (x̄, ȳ).
- **🗝️ Two Keys** (diagonalisability): trace and determinant give the discriminant, a
  repeated root is tested on A − λI, and the matrix opens only with two eigenvector keys.
- **🧭 True Directions** (column space): the rows are ridden one by one, a row built from
  the others adds no direction, and the count of true directions is the dimension.
- **📯 Two Heralds** (transformation matrices): î and ĵ ride out to where the move sends
  them, and the two posts they reach stand side by side as the columns.
- **🥾 The Long Walk** (arc length): the slope is struck, each step is found to be
  √(1 + f′²) times its run, and the steps are forged together from a to b.
- **⚔️ Matched Ranks** (2×2 systems): the equations are scaled until their x ranks match,
  they clash and x falls away, y stands alone, and y is carried back to find x.
- **🐎 Two Riders** (linear independence): the columns ride out, the blades cross to weigh
  the parallelogram they span, and a flat one shows col 2 riding behind col 1.
- **⛳ Level Ground** (critical points): the 3 out front never falls, and each bracket of
  f′ falls at its own x, where the ground lies level.
- **🌾 The Third Field** (area under a curve): x² climbs to x³/3, the far edge is weighed
  against the near, and the field is a cube shared out in thirds.
- **🔁 Sound the Retreat** (2×2 inverse): weigh the matrix, swap its diagonal, flip the other
  two, and divide by the weight, so every march A makes is walked back.
- **⚓ Diagonal Watch** (eigenvalues of a triangular matrix): λ comes off each diagonal guard,
  the entry above meets a 0 and falls, and each guard stands at its own λ.
- **🧊 The Frozen Rider** (partial derivative): y is frozen into a number, the 2 strikes x²
  into 2x, and the lone x falls to 1 while the frozen y rides through.
- **🏅 Battle grade.** Every victory over a realm's foe is graded on three marks the
  fight itself holds: no answer missed, a streak of five, and over half your health left
  as the foe falls. Three marks is an S, two an A, one a B and none a C, with each mark
  ticked or left open under the letter and one line naming the first open mark (Win with
  no answer missed as well for an S). An S that comes without a level-up gets its own
  banner. The grade is that fight's own, so a rematch is a fresh try; the best one each foe
  has earned is kept on the map (see Best grades). The line under it now counts the longest streak of that battle, where it used to
  show the best streak of the whole save.
- **👑 Best grades.** Each foe keeps the best grade it was ever beaten at, tagged on the map
  beside "cleared". A worse win never lowers it and the victory card says the best still stands;
  a better one is a new best ("⬆️ A new best on this foe, up from B."). A realm whose every foe is
  at S wears a crown on the map, with a banner the moment it is earned. The best grade lives in
  the map's own clear, so nothing new is saved; a foe cleared before grades were kept shows none
  until its next win, and a save moved by QR code keeps its clears but not their grades.
- **⭐ First S.** The first time a foe is beaten at S it pays its gold once more, said on the
  victory card ("⭐ Your first S on this foe: +52 bonus gold.") and counted into the gold shown.
  A second S, or any lower grade, pays nothing extra. It gives a reason to go back to a foe you
  have already beaten and land it cleanly. It reads the best grade already kept on the map, so
  nothing new is saved, and a foe cleared before grades were kept earns it on its first S.
- **💥 Overkill.** The part of a killing blow past the foe's last health pays gold: its share of
  the foe's whole health, of up to half the foe's gold, in the campaign. The blow floats
  "OVERKILL +18" on the scene and the victory card says what it paid ("💥 Overkill: 18 past its
  last health, +6 gold."), counted into the gold shown. A big crit or a staked strike to finish a
  fight is now worth something; a blow that only just fells the foe pays nothing. Nothing new is saved.
- **🎯 Today's quarry.** Each day one foe you have already beaten, never a boss, is marked on the
  map, at the head of the campaign and on its own place, and a win over it today pays its full gold, as the first
  win did, where another beaten foe pays a little under half. The card at the head of the map puts the
  two side by side ("🪙 46 for a win today, not the usual 21"), and the victory card says so. It is a
  reason to go back to an old foe, and a different one each day. Nothing is saved: the day and
  the foes beaten decide it, and beating a new foe moves the quarry only onto that foe.
- **🔥 War path.** Campaign victories in a row, this sitting, pay more: each one after
  the first pays a tenth more gold, up to half again from the sixth on, which gets its
  own banner. The victory screen says how long the path runs and what the next win pays
  (War path: 3 victories in a row, +20% gold. Win the next for +30%.). A fall ends it and
  says what it cost, and so does fleeing a live fight; leaving a fight already won ends
  nothing. It pays gold alone, which buys convenience, and it is never saved, so a fresh
  sitting starts a fresh path.
- **❤️ Win it back.** A miss lets the foe's blow land, and the next question is one like it,
  asked while the explanation is still up. Land that one and half the blow, rounded up, comes
  back: the miss says "Land it to win back 20 of that blow.", and the second go says what it won
  back. A second miss, or being shown the working, lets it go, it never heals past full health,
  and it never pays more than the miss cost, so missing on purpose only loses. Nothing is saved.
- **🤺 Riposte.** A foe that winds up says so a turn ahead, and the warning now says what a right
  answer earns: it braces the slam and ripostes, so that strike lands half again as hard, with
  RIPOSTE on the scene and a line in the explanation. The first riposte in a fight is told in a
  toast. A miss on that turn ripostes nothing, the slam still lands either way, and it stacks
  with a weak point. Nothing is saved.
- **💀 Coup de grâce.** A foe down to its last 15% of health is on its last legs, and the
  question says so as it is asked ("Meadow Slime is down to its last 7 health. Answer correctly
  to finish it!"). A right answer to it finishes the foe, however small the blow, with COUP DE
  GRÂCE on the scene. It spares a tail of chip damage on a foe beaten in all but name and lets
  the knight see the last question coming. A miss costs what it always did, a rite keeps its own
  pace, the daily is left alone, and nothing is saved.
- **⚔️ Straight on.** A campaign victory's first button is the next fight on the road, named
  with its health and blow ("Next on the road: Bramble Goblin · ❤️ 78 · ⚔️ 12."), so one more is a
  single tap. While a war path runs it says what that win would pay, and a knight walking on
  below half health is told so, with a rest by the fire offered first, as the map does. Fighting
  the same foe again and going back to the map are still there. Nothing is saved.
- **🛡️ Parry.** Five right answers in a row earn a parry, shown beside the streak ("streak 5 ·
  🛡️ parry ready"). The next blow a miss would land is turned away and costs no health, and the
  explanation says so. The miss still breaks the streak, so the next parry is earned from nothing;
  one is held at a time, and it comes again at ten, fifteen and on. A wind-up's blow is its own and
  is not parried, and the daily and the rites keep their own rules. Nothing is saved.
- **✨ Clean sweep.** A campaign fight won without one miss always drops a chest, and never a
  plain one: its find is drawn with more luck, the way a boss's is, so rare purses, feathers and
  gear turn up more often. The victory card says so ("✨ Clean sweep: not one miss, so a sure chest
  with richer odds."). A win with a miss in it drops a chest only by chance, as ever. Nothing is saved.
- **⚔️ Revenge.** A campaign foe that fells you holds the gold lost in the retreat. The defeat says
  so ("⚔️ Goblin holds your 150 gold. Beat it and you win it back."), the map marks that foe with
  what it holds, and beating it pays the gold back on top of the win's own, said on the victory card
  and counted into the gold shown. Falls to one foe add up, and each foe holds its own. It turns a
  loss into a score to settle. It lasts the sitting: nothing is saved.
- **🎒 Satchel.** Every right answer in a campaign fight drops a spoil in the satchel, fight after
  fight, shown beside the streak ("streak 4 · 🎒 17/25"). A miss takes nothing out. At twenty-five
  it is full, SATCHEL FULL shows on the scene, and the next victory opens it: a sure chest with a
  rare find at the least, said on the victory card. Then it starts again from nothing. Steady
  practice always pays off, even across fights that go badly. It lasts the sitting: nothing is saved.
- **✨ Boon.** A campaign win that lifts the knight a level offers a choice on the victory card:
  a fat purse, which pays half again the next campaign win's gold, or a lucky find, which drops a
  sure chest on it. The pick shows as held, the next campaign win spends it and says so, and an
  offer not yet taken waits on the next card. It pays only gold or a chest and never touches a
  question. It lasts the sitting: nothing is saved.
- **🥾 Realm march.** Beat every foe of one realm in a sitting, in any order, with no fall and no
  flight from a live fight between, and the last of them drops a sure chest with an epic find at the
  least, said on the victory card. The map counts the march on the realm's heading ("🥾 3/5 in a
  row"). A fall or a flight sets it back to nothing, and each realm pays its march once a sitting.
  It lasts the sitting: nothing is saved.
- **💪 Comeback.** A campaign fight won after the knight's health fell to a quarter or less pays a
  quarter more gold, said on the victory card and counted into the gold shown. Health that low is
  when quitting is most tempting, and this is a reason to stay and answer. It is the fight's alone:
  the next fight starts without it, and nothing is saved.
- **🗺️ The sitting's tally.** The map keeps a tally of this sitting's campaign above the road:
  the victories won, the gold they paid with every bonus counted in, and the longest streak of
  right answers in any one fight ("This sitting: 7 victories · 🪙 912 gold · best streak 14"). It
  shows once there is a victory to count. Nothing is saved: a new sitting starts it again.
- **🎖️ A sitting's milestones.** Every fifth campaign victory of a sitting is a milestone: it
  drops a sure chest, a rare find at the least, and the victory card says which it was ("🎖️ Your
  10th victory this sitting: a sure chest"). The map's tally names the next one ("a sure chest at
  15"). Nothing is saved: a new sitting counts from the start.
- **🌅 Welcome back.** The first campaign victory of a sitting pays its experience twice, said on the
  victory card ("🌅 Your first victory this sitting: double experience, +40.") and counted into the
  experience it shows. A short sitting still moves the knight on. Nothing is saved.
- **🪙 Gilded questions.** Now and then (about one in eight) a campaign question comes gilded, said
  above it before you answer ("🪙 A gilded question: answer it right for 9 gold."). A right answer
  pays a fifth of the foe's gold on the spot with a shower of coins; a miss costs only the gilding,
  and the question asked again after it is never gilded. The victory card says what the fight's
  gilded questions paid. The play suites fight without them unless a suite asks for them.
- **🗡️ An oath.** Before the first answer of a campaign fight, the power bar offers an oath: swear
  to win this fight with no miss. Kept, the victory pays half again the gold and a sure chest, an
  epic find at the least. Broken by a miss ("OATH BROKEN"), it costs a quarter of the fight's gold
  at the victory. It is a wager on knowing the work, taken when you feel ready. Nothing is saved.
- **💰 A greedy foe.** Now and then, about one fight in ten, a foe you have already beaten comes back greedy,
  its purse three times as fat. The scene says so as it arrives, its name carries a 💰, and each question is counted
  above it. Fell it within six questions and the victory card says the purse is yours; let it stand through the sixth
  and it slips away to the map, costing you nothing: no fall, no broken war path, no gold or health lost. An elite or
  a boss is never greedy, and nothing is saved.
- **🗝️ A chest riddle.** A campaign chest whose find could be finer offers a riddle on the lock: one question
  on the topic you just fought. Answer it right and the find rises a rarity (an uncommon draught becomes a rare
  purse or a new blade), on the chest and on the victory card; miss and the find stays as it was, with the right
  answer and its working shown. It is offered once a chest, a legendary find offers none, the answer counts toward
  the topic like any other, and Collect is always there to take the find as it is. Nothing new is saved.
- **⚔️ A heroic rematch.** Every campaign victory card offers a heroic rematch beside the plain one. The same
  foe comes back with its riddles asked at the hardest you are ready for and its blows a quarter harder, and it
  pays twice the gold and half again the experience of a plain rematch. The scene says so as it arrives, its name
  carries a ⚔️, and the card says what the heroic victory paid. Only a foe already beaten can be fought heroic, never
  as an elite or greedy foe as well, and nothing is saved.
- **🔍 Scouting.** The victory card offers to scout the next foe on the road. Scouting shows the rule of the
  topic that foe cannot stand, then asks one question on it; a miss shows the answer and offers another, and a
  right answer prepares you. In your next fight against that foe, every right answer on its weak point lands twice
  as hard instead of half again, said as the fight starts and on each such question. That fight spends it. It is
  study before the fight, so it costs nothing, the answers count toward the topic, and nothing is saved.
- **🧭 Wayfarers.** Now and then, about one campaign victory in six, someone on the road stops the
  knight: a scholar, a hermit, a smith or a bard. The victory card tells the meeting and names the prize, a
  Healing Draught, a Sage's Insight, a purse that grows with the realm, or a Berserker Rune. Answering is the
  knight's choice: one question on a topic of the realm already met, never new material. A right answer wins
  the prize; a miss shows the answer and costs nothing. Answers count toward the topic. Nothing new is saved.
- **🥚 A familiar.** Twenty right answers in campaign fights in one sitting hatch an egg, counted on the
  streak line, and a familiar joins the knight: an owl, a fox kit, a drakeling or a wisp. From then on each
  right answer mends a little health (3% of full, 6% once it is grown at sixty), never past full. It never
  strikes the foe, so every question is still asked. Nothing is saved: a new sitting finds a new egg.
- **🛡️ A rival.** Sir Corvin, a knight of the same order, means to prove himself the better scholar. Once
  the strongest plain foe of a realm is beaten, every campaign victory there finds him waiting, and the card
  offers a duel. He fights like that foe, a tenth harder, for twice its gold and half again its experience.
  Beaten, he yields with a word and leaves that realm be for the sitting; lost to, he waits to be asked again.
  Nothing is saved.
- **🔥 A campfire.** A campaign miss is a slip to go over later. When the knight is wounded and has a slip
  waiting, the victory card offers to make camp and go over the latest one by the fire: one fresh question on
  that topic at the difficulty it was missed at. A right answer mends half the knight's wounds and puts the
  slip behind them; a miss shows the answer and keeps the slip for the next camp. It never costs gold.
  Answers count toward the topic. Nothing is saved.
- **🗺️ A treasure map.** A campaign victory graded A or better turns up a scrap of a treasure map, said on
  the victory card. Three scraps make the map whole, and X marks one of the realms you have opened and fought
  in, an old one rather than the one just won where there is a choice, shown on that realm's heading on the map.
  The next campaign victory there, over any of its foes, digs up a hoard worth that realm's boss's gold, and
  the scraps begin again. It pays for fighting well and sends you back to old ground to keep its topics fresh.
  Nothing is saved.
- **⚔️ The gauntlet.** A realm whose every foe is beaten offers its gauntlet on the map: every one of its
  foes again, first to last, with your health carried from each fight to the next. The victory card says how
  far the run has come and leads on to the next foe; the map keeps its place. A fall, a flight from a live
  fight or any other fight begun breaks it off, and a greedy foe that gets away counts as passed. Beating the
  last foe pays every first-clear purse of the realm at once, with a banner, once a realm a sitting.
  Nothing is saved.
- **💫 A flourish.** A streak adds to the blow up to seven in a row and no further, so from the eighth the
  power bar of a campaign fight offers a flourish: spend the streak, and the next right answer lands three
  times as hard. The streak starts again from nothing, so it is a real choice between a run kept for its
  steady multiplier and the parries it feeds, and one great blow now. A miss before the blow loses it, and a
  new fight starts without one. Nothing is saved.
- **🔥 A stance.** Before the first answer of a campaign fight the power bar shows the knight's stance, even
  to begin with, and a tap turns it round three: bold, every blow landing a third harder but the foe's half
  again as hard; guarded, the foe's blows halved but your own a fifth lighter; and back to even. It is a read
  of the fight ahead: go in bold against a topic you know cold, guarded against one you are shaky on. Once
  anything is answered it is set for the fight. Nothing is saved.
- **🧳 A peddler.** On the third victory of a sitting, and every fifth after it, midway between the
  sitting's milestones, a peddler waits on the victory card with one thing at half the shop's price: whichever
  of a draught, an insight or a rune you carry fewest of. One sale to a meeting, if your purse will stand it.
  It sells only what the shop sells, so it helps with a fight and never skips a lesson.
- **🎲 A dicer.** On the fourth victory of a sitting, and every fifth after it, a dicer at the roadside
  offers double or nothing on the fight's purse: one question on the topic the fight ended on. Answer it right
  and he pays the purse again; miss, and he keeps it and you see the answer with its working. It is your
  choice to throw, once a meeting, and it wagers only gold, so knowing the mathematics is the way to win.
- **🖋️ A forger at the roadside.** On the second victory of a sitting, and every fifth after it, a forger
  unrolls a scroll of working on a topic the fight met: four lines from that topic's own workshop, one of them
  false. Name the false line on your first try and he pays half the win's gold for the scroll (ten at least).
  A line that holds is shut and told why, as in the workshop; a later find is thanked and not paid, and walking
  past costs nothing. It stakes nothing of yours, so reading working closely is the whole of the game.
- **🖋️ The forger, foretold.** The victory before the one that meets him says so: "🖋️ After your next
  victory, a forger waits at the roadside with a scroll that has one false line in it." It is said only when he
  will have a scroll to show, so the next fight has a meeting to reach.
- **🦁 A sphinx at the roadside.** On the first victory of a sitting, and every fifth after it, a sphinx asks
  a riddle turned round on a topic the fight met: the which-one question of that topic's own workshop, the
  answer given and four candidates to name it by. Answer on your first try and she gives the ware your pack
  holds fewest of, the one the peddler would bring; a miss is shut and explained, a later answer is thanked
  with nothing, and walking past costs nothing. The milestone victory before says she waits after the next.
- **🦁 The sphinx's second riddle.** Answer her first riddle on your first try and she offers another, on your
  shakiest topic: the one you have met with the lowest mastery, short of solid, whose workshop turns round. It
  is asked fresh from that workshop, and a first-try answer takes the ware your pack now holds fewest of. One
  second riddle a meeting, and none after a miss.
- **🤹 A juggler at the roadside.** Every milestone victory of a sitting, the fifth, the tenth and on, a
  juggler waits with five cards of sums on the topics the realm has met: a dot product, a determinant, a
  trace, a slope at a point, a definite integral, each a whole number. One card is in the air with its sum
  worked; the next shows its sum alone, and you call whether it comes out higher or lower. Every right call
  doubles the pot, from a tenth of the win's gold; cash in after any right call, or clear all five for the
  whole pot. A wrong call drops it, and the card it missed is shown worked. It is push-your-luck in which
  working the sum takes the luck out. The victory before says he waits after the next.
- **🎯 The juggler's miss, drilled.** A wrong call shows the card it missed worked, and under it a button
  to practise that card's topic in the Training Grounds, so the sum that cost the pot is the next thing drilled.
- **🎪 The juggler at the fair.** On a Saturday or a Sunday his stall stands at the weekend fair, and his pot
  starts at a fifth of the win's gold instead of a tenth. He says so when he deals. The map card's road ahead says so too.
- **🤹 The best pot.** The map's tally of the sitting keeps the best pot you cashed in at the juggler's
  stall, so a big run stays on show beside your victories and gold.
- **🎯 The roadside misses, drilled.** A throw the dicer wins, and a scroll whose false line you find only
  after a miss, now end with a button to practise that topic, as the juggler's wrong call does. Each one
  opens training on the topic itself.
- **🎉 Cheers kept off the riddle.** Scrolled down to the riddle on a phone, a streak or Perfect Strike
  banner could only land on the riddle's heading. Now it keeps its sound and stays off the page until the
  arena is back in view; a paid bounty's news still shows, at the top.
- **🦁 The sphinx's prize on the victory card.** The victory before the sphinx names the ware she will
  offer for her riddle, and the victory before the juggler on a fair day says his pot is doubled.
- **🦁 The sphinx's prize, foretold.** When the sphinx waits after your next victory, the map card names
  the ware she offers for her riddle.
- **🧳 The peddler's ware on the victory card.** The victory before the peddler now names the ware he
  will bring and its half price, as the map card does.
- **🧳 The peddler's ware, foretold.** When the peddler waits after your next victory, the map card names
  the ware he will bring, the one your pack holds fewest of, and its half price.
- **📝 Five more named.** The last unnamed wrong answer on five more topics is a named slip too: the trace's sign
  turned, a 0/0 limit's point squared before cancelling, a limit at infinity's leading numbers turned upside down,
  the logarithm left under 1 when differentiating ln(kx), and the a dropped from a quotient's top.
- **📝 Every wrong answer named.** Eight topics each had one wrong answer that was only a number picked near the right
  one, with no reason to give a knight who chose it. Each is now a named slip, explained when it is picked:
  - **2×2 determinants:** ad alone, the bc term never taken away.
  - **Transposes:** the matrix turned a quarter instead of flipped across its diagonal.
  - **Dot products:** the first product alone.
  - **3×3 determinants:** the first cofactor term alone.
  - **Limits by substitution:** x² multiplied by the point once instead of twice.
  - **Derivatives at a point:** each power lowered but never brought down as a factor.
  - **Tangent slopes:** the 2 of x² never brought down.
  - **Definite integrals:** the constant left as it is instead of integrated to bx.
- **🪤 The traps it sets.** Under a topic's rule, on the fall card and after a slip in a win, up to four of the slips that topic's foes will try.
- **🪤 The reveal shows the traps.** Name the slip's reveal lists the traps the riddle's topic sets.
- **🔍 Name these slips.** A fight's list of its slips offers a round of Name the slip on just those topics.
- **🌌 Read deeper, on the knight's card.** The title screen's knight card counts the deeper riddles the knight has read right, all told.
- **✨ A starlit plume.** Once 25 deeper riddles are read right, all told, three stars of the deep twinkle in the knight's plume, said as the 25th lands, and the knight card on the title screen says so.
- **🌌 A first descent.** The first time ever a topic's deeper turn is read right, in a fight or in the yard, it pays 🪙 10 and says how many topics you have read deeper of all those that have a turn.
- **📖 The deeper turns, in the Tome.** The Tome of Lore keeps a page of deeper turns: each topic read deeper, with the turn it takes at depth 3 and its rule, written in at its first descent.
- **🎭 L'Hôpital twice over.** At depth 3, half the time, (eᵏˣ − 1 − kx)/x²: still 0/0 after one go, so the rule is used again. Calling it 0 after one go is a named trap.
- **🔁 A shear, repeated.** At depth 3, half the time, Matrix Powers asks [[1, b], [0, 1]]ⁿ: the corner adds up to nb, and raising b to the nth is a named trap.
- **🌌 Diver of the Deep and 🌠 Abyss Walker.** Two new titles: 25 deeper riddles read right, and every topic's deeper turn read.
- **🌊 Unbroken Deep.** A title for ten deeper riddles read right in a row.
- **✨ New this sitting.** The Tome's deeper page marks the topics first read deeper this sitting.
- **🌌 One more pays.** At four in a row, the map's Go deeper chip says the next deeper riddle read right pays 🪙 10.
- **🌌 The titles' way in the Tome.** The Tome's deeper page says how far off each deeper title is.
- **🌌 A first descent names its turn.** The first-descent toast says which harder turn was read, such as a lone logarithm.
- **🌌 The deep of the day.** Each day the map names one steady topic; its first deeper riddle read right that day, in a fight or the yard, pays 🪙 15.
- **🌌 Today's deep in the Tome.** The Tome's deeper page names the deep of the day, and whether it is read.
- **🗓️ The deep of the day, day after day.** Each day in a row the deep of the day is read pays 🪙 5 more, up to 🪙 35, and the Tome says the days in a row.
- **🗓️ Daily Diver.** A new title: the deep of the day read 7 days in a row.
- **🌌 Today's deep, on the riddle.** A riddle on the deep of the day says so on its deeper chip, with what it pays.
- **🌌 Dive into today's deep.** The Tome's line for today's deep has a Dive ▸ link that drills it in the yard.
- **🌌 Missed lately.** The last five deeper turns missed, in a fight or the yard, are listed in the Tome with their rule and a Drill ▸ link, and struck off once read right again.
- **🔔 Today's deep, heard and seen.** The deep of the day read right rings its own rising chime, and floats TODAY'S DEEP over the fight.
- **🌌 Today's deep in the drill's sum.** Leaving a drill says what today's deep paid in it.
- **🔍 Name the deeper slip.** A third of Name the slip's rounds deal a deeper turn's riddle from a topic the knight has read deeper, and say so.
- **🔍 Name a missed turn's slip.** Each deeper turn missed lately has a Name its slip ▸ link in the Tome, which deals that turn's riddle as Name the slip.
- **🌌 Today's deep on the victory card.** The card's deeper line says when today's deep was among the riddles read, and what it paid.
- **🌌 Today's pay on the map.** The map's Go deeper chip gives what today's deep pays with the run of days so far, not just its base.
- **🧱 Order the working, at depth 3.** A third of the rounds deal a steady topic's working at depth 3, with its longer steps, and say so.
- **🕳️ Fill the gap, at depth 3.** The same for Fill the gap: a steady topic's depth-3 working, its fakes drawn at depth 3 too.
- **🧐 Check the work, at depth 3.** A third of the rounds check a steady topic's riddle at depth 3, a deeper turn's among them, and say which.
- **📜 Name the rule, at depth 3.** A third of the rounds ask a steady topic's depth-3 riddle: the same rule, a harder look.
- **⚖️ Which is bigger, at depth 3.** A third of the rounds pair two of a steady topic's depth-3 riddles, where the numbers run bigger.
- **➕ What sign, at depth 3.** A third of the rounds call a steady topic's depth-3 answer.
- **📏 How big, at depth 3.** A third of the rounds gauge a steady topic's depth-3 answer.
- **🪜 Smallest first, at depth 3.** A third of the rounds order three of a steady topic's depth-3 riddles.
- **🧩 What kind of answer, at depth 3.** A third of the rounds call the kind of a steady topic's depth-3 answer.
- **📚 Depth-3 drill rounds pay.** Every tenth rule-drill round right at depth 3, a deeper turn's slip among them, pays 🪙 5.
- **📚 Deep Scholar.** A new title: 25 rule-drill rounds right at depth 3.
- **🔎 Find the question, at depth 3.** A third of the rounds find a steady topic's rule among depth-3 riddles.
- **🎯 Odd one out, at depth 3.** A third of the rounds deal a steady topic's riddles at depth 3.
- **🤝 Same rule, at depth 3.** A third of the rounds pair a steady topic's riddles at depth 3.
- **🌌 A fresh deep of the day.** The deep of the day names a topic never read deeper first, so its purse brings a first descent with it.
- **🌌 The newer titles' way in the Tome.** The Tome says how far off Unbroken Deep, Daily Diver and Deep Scholar are.
- **📚 Depth-3 rounds in the rule drills' panel.** The panel says the rounds right at depth 3, and how many more pay 🪙 5 and make a Deep Scholar.
- **🎲 Depth 3 in the mix.** A Mixed drills round dealt at depth 3, or a deeper turn's, says so beside the round number.
- **🌌 The deeper drill opens on today's deep.** Go deeper's first riddle is today's deep, while it is still unread.
- **🔗 Match up, at depth 3.** A third of the rounds match three riddles at depth 3, a steady topic's among them. With this, all 14 rule drills deal depth 3.
- **🌌 Missed in a fight, kept in the Tome.** A deeper riddle missed in a fight now joins the Tome's Missed lately as one missed in the yard does, and the victory card says so.
- **🌌 Nearly steady.** The Tome's deeper page names up to three topics close to steady, a few right answers from their deeper turns.
- **👑 The champion goes deeper.** A realm's champion asks its first depth-3 riddle on a steady topic as that topic's deeper turn, once a fight, where it pays double.
- **👑 Said over the fight.** When a champion goes deeper, THE CHAMPION GOES DEEPER floats over the battle.
- **🌌 Go deeper names today's deep.** The yard's Go deeper button says it opens on today's deep, while it is unread.
- **🌊 The yard's best deeper run.** The best run of deeper turns right in a row in Go deeper is kept; a new best past three pays 🪙 5.
- **🌌 The deeper turn that felled you.** A fall screen folds the deeper turn that got past the knight, with its rule, worked example and a drill.
- **📚 The sitting counts depth-3 drill rounds.** The sitting's tally counts the rule-drill rounds right at depth 3.
- **🔍 Name its slip, from the fall.** The fall screen's deeper fold also offers Name its slip ▸, dealing that turn's riddle as Name the slip.
- **🎆 The ledger counts the deep.** The old year's ledger adds the best run of days at the deep of the day and the rule-drill rounds right at depth 3.
- **🌌 Missed lately, with an example.** Each deeper turn missed lately shows its worked example beside its rule.
- **👑 The champion's crown.** The champion's own deeper turn, read right, pays a crown of 🪙 10 more; its chip says it is the champion's turn, the victory card says it was read, and the Tome counts them.
- **🔔 Crowned, heard and seen.** A champion's deeper turn read right rings a short fanfare and floats CROWNED over the fight.
- **🌌 One like it, deeper.** After a deeper turn is missed, the riddle asked again, in a fight or the yard, is that topic's deeper turn again, so the trap just met is met once more.
- **👑 The champion's deep, on the map.** A realm's champion on the map names up to three of its realm's steady topics whose deeper turn it may ask.
- **🌌 Struck off.** A deeper turn missed lately, read right again, is struck off with a toast that says so.
- **🌌 Missed how often.** The Tome's Missed lately says how many times a turn has got past, when it is more than once.
- **🌌 Again, said.** A deeper turn asked again after a miss says "again, the trap you just met" on its chip.
- **🎆 The year's first riddle.** On 1 January the year's first riddle read right, in a fight or the yard, pays 🪙 20.
- **🎆 A resolution for the new year.** From 1 to 7 January the map offers three of the knight's weakest topics; the one chosen, made solid, pays 🪙 50. The map card follows its progress.
- **🎆 Resolute.** A new title: a new year's resolution kept.
- **🎆 The countdown.** On 31 December the map card counts the hours to the new year, and what its first riddle will pay.
- **🌌 The deeper rule, by name.** A deeper riddle missed, in a fight or the yard, restates its rule as "The deeper rule", with its turn.
- **🌌 Its deeper turn again.** The promise of one like it says when the next is the deeper turn again.
- **🎆 Happy new year.** The year's first riddle read right is cheered with a banner.
- **🎆 Drill the resolution.** The map card's resolution line has a Drill ▸ link for its topic.
- **🌊 A new best, said as you leave.** Leaving Go deeper says when the drill set a new best deeper run.
- **🌌 The turns missed lately, drilled together.** The yard has a button that drills every deeper turn missed lately, each as its deeper turn.
- **🌌 Drill them all.** The Tome's Missed lately counts its turns and, with two or more, offers Drill them all ▸.
- **🌌 Struck off this sitting.** The sitting's tally counts the missed turns struck off.
- **🌌 Go deeper, on what got past.** The victory card's Go deeper ▸ under a missed deeper turn now drills the turns missed lately.
- **🌌 A free first peek at the deeper rule.** Peeking at the rule on a deeper turn not yet read right is free, and says so.
- **🌌 The peek names the turn.** The rule peeked on a deeper riddle names its deeper turn.
- **🔼 Higher or lower?** A new rule drill, the fifteenth: one riddle and a whole number near its answer; call the answer higher or lower before working it. Five right in a row pays 🪙 20 once a sitting.
- **🗓️ Five on your weakest.** Today's five is dealt from the knight's five weakest met topics, one each, weakest first.
- **🗓️ What today's five missed.** The end of today's five names each topic missed, with a tap to practise it.
- **🗓️ The best five.** The best score at today's five is kept and said.
- **🔼 New, marked.** The Higher or lower? button is marked new until its first call.
- **🗓️ Today's five, waiting.** The rule drills say when today's five is not yet played, and the run of days it would keep.
- **🔥 Pick your slip by the fire.** With more than one slip waiting, the camp says how many and offers up to three others, latest first, to go over instead.
- **🔥 The fire's tally.** The camp counts the slips gone over right this sitting, and how many more make a roaring fire.
- **🔥 A roaring fire.** Every third slip gone over right by the fire in a sitting pays 🪙 5.
- **🔥 Practice pays.** A fresh try right by the fire, after a miss, pays 🪙 1, once a slip a sitting.
- **🔔 The roar, heard and felt.** A roaring fire chimes and buzzes.
- **🦊 The familiar forages.** Hatched, the familiar brings back 🪙 2 every tenth right answer, 🪙 4 once grown.
- **🦊 A name for it.** The familiar hatches with a name, Pip, Bramble, Quill and others, said on its banner.
- **🦊 What it brought.** The victory card says what the familiar has brought this sitting and how many right answers to its next find.
- **🔔 A find, heard and seen.** A find chimes, buzzes and floats over the fight.
- **🦊 Counted in the sitting.** The familiar's finds count in the sitting's gold.
- **📜 Read the rule first, by the fire.** At camp the topic's rule and worked example can be read before answering, for a smaller rest: a third of the wounds, not half.
- **🎯 Drill it in the yard.** A miss by the fire offers the slip's topic to drill in the yard.
- **⌨️ Keys at camp.** 1 to 4, or A to D, picks an answer at camp.
- **🔥 Slips on the title.** The title says how many slips wait by the fire and drills the latest with one press.
- **📜 The rest, said either way.** The read-first button says what the smaller rest would mend.
- **🗺️ The hoard on the mark.** The map's ❌ treasure mark names what the hoard pays.
- **🗺️ X on the title.** The title says which realm X marks and what its hoard pays, and opens the map.
- **🧩 The pieces found.** A scrap of the map shows the pieces found and the pieces still missing.
- **🗺️ Hoards tallied.** A second hoard dug in a sitting says how many have been dug and what they paid in all.
- **🔔 A hoard, heard and felt.** Digging up a hoard chinks and buzzes.
- **⚔️ A gauntlet on the title.** A gauntlet run under way is on the title, with the next foe, one press to go on.
- **🛡️ A duel owed, on the title.** When Sir Corvin has won duels in a realm, the title offers a duel to win them back.
- **🥾 A march on the title.** The march furthest along is on the title, with how many foes are left for its sure chest.
- **🥚 The egg on the title.** Ten right answers or fewer from hatching, the title counts them; once hatched, it names the familiar and what it has brought.
- **🧭 Three at most.** The title shows no more than three of these offers at once, with a line saying how many more wait.
- **⏱️ Against the clock.** Higher or lower? offers a timed round: as many calls as you can in sixty seconds, each its own riddle.
- **⏱️ Paid by the call.** Each call right against the clock pays 🪙 1.
- **⏱️ The next one comes by itself.** Against the clock, the next riddle is dealt on its own, a moment later after a miss.
- **⏱️ The seconds, shown.** The seconds left and the calls right are shown as the run goes.
- **⏱️ Your best.** The score is said at time up, with the sitting's best, and the offer names the best to beat.
- **🫡 Sir Corvin's salute.** Bested in three realms in one sitting, Sir Corvin salutes the knight once, for 🪙 25.
- **🫡 Said with a banner.** The salute comes with its own banner and fanfare.
- **🫡 On the victory card.** The win that earns it says so on the card.
- **⚔️ Counted toward it.** His challenge says how many realms you have bested him in this sitting, and how many more for his salute.
- **🛡️ Marked on the map.** Each realm where he yielded this sitting is marked on its heading.
- **🔁 Your slips, in the Tome.** The Tome lists the topics a slip caught you on this sitting, most first, five at most.
- **🔁 How often.** Each says how many times a slip caught you there.
- **⚠️ The slip, in its own words.** Each shows the slip that caught you most, in its own words from last time.
- **📜 The rule that mends it.** Each shows its topic's rule beneath the slip.
- **🎯 Drill it, or all of them.** Each has its own drill, and one button drills them all.
- **🔥 The fire in the tally.** The sitting's tally counts the slips gone over by the fire.
- **🦊 The familiar in the tally.** It counts the gold your familiar has brought.
- **🗺️ Hoards in the tally.** It counts the hoards dug.
- **🛡️ Sir Corvin in the tally.** It counts the realms where he yielded, and says when he has saluted you.
- **⏱️ The clock in the tally.** It gives your best run against the clock.
- **🟩 The clock's row.** A run against the clock shows its row of 🟩🟥 marks as it goes.
- **🎯 Missed in the run.** Time up names each topic missed in the run, with a drill for it.
- **⏱️ Go again.** Time up offers another run at once.
- **⏱️ Runs counted.** The offer counts the runs this sitting beside your best.
- **🔔 A new best rings.** A new best against the clock rings and is felt.
- **🧳 The peddler's pack.** He also offers the next ware your pack is short of, at the same half price. You take one of the two.
- **🗣️ Haggle.** Answer his riddle on your weakest topic and he takes a fifth more of the shop's price off both wares.
- **📜 A haggle missed.** A wrong answer costs nothing, and the topic's rule shows under the answer.
- **🧳 What you saved.** A sale says how much it saved on the shop's price.
- **🧳 The peddler in the tally.** The sitting's tally keeps the sum saved at the peddler.
- **🎲 Let it ride.** After a right throw, the dicer offers one more on the same topic for the stake again.
- **🎲 A step harder.** The ride's question is asked one depth harder than the throw.
- **🔔 A ride won rings.** A ride won chimes and is felt.
- **🎲 The ride's odds.** The offer says what a right answer pays and what a miss takes back.
- **🎲 Rides in the tally.** The sitting's tally counts the rides won off the dicer.
- **⟳ The fading purse, said plainly.** The title says the lot is earned: 🪙 10 each and 🪙 25 more on the last, not a price for all of them.
- **⟳ Most slipped, named.** With several topics fading, the title names the one slipped furthest.
- **⟳ Nothing fading now.** A fight that brings back the last fading topic says so.
- **📖 Fading, in the Tome.** The Tome lists what is fading, most slipped first, with a drill to bring them back.
- **⟳ Brought back, in the tally.** The sitting's tally counts the fading topics brought back, in the yard or a fight.
- **🛤️ Met on the road.** A victory that meets a stranger says which of the six roadside strangers you have met this sitting.
- **🛤️ Still to meet.** The same line names the strangers you have yet to meet.
- **🔔 A new stranger.** The first meeting of each kind is tagged new and chimes.
- **🛤️ A full road.** Meeting all six strangers in one sitting pays 🪙 30, once.
- **🛤️ The road in the tally.** The sitting's tally counts the strangers met.
- **📈 Grown this sitting.** The title says how many topics this sitting has raised by five points or more, and the most raised, from and to.
- **⭐ Made solid.** The same line counts the topics this sitting made solid.
- **📖 Grown, in the Tome.** The Tome lists every topic raised this sitting, from and to.
- **🎯 Shore it up.** The Tome also lists the topics that slipped this sitting, each with a drill.
- **📈 Grown, in the tally.** The sitting's tally counts the topics raised and made solid.
- **🌀 The stagger to come.** In a boss's second phase, the fight line says how many more right in a row stagger it.
- **👑 Flawless so far.** The fight line says while the second phase is still flawless, for its quarter more gold.
- **💥 The next blow.** Once the boss is staggered, the fight line says the next right answer lands ×1.5.
- **🔔 A stagger, heard.** A stagger rings and buzzes.
- **🌀 Staggers counted.** The victory card says how many times you staggered the boss.
- **⚔️ Two squires.** A sixteenth rule drill: one riddle, two squires' answers, one a slip. Say which squire is right.
- **⚠️ The slip, named.** The reveal names the slip the wrong squire made, and shows the working.
- **🔁 Your own slip, made by a squire.** Where a slip caught you this sitting, the wrong squire makes it, and the reveal says it was yours.
- **🌌 Depth 3.** A third of the time a steady topic's riddle is asked at depth 3.
- **🎯 A drill on a miss.** A wrong pick offers the topic to practise, and five right in a row pays the drills' purse.
- **🎲 Squires in the mix.** The mixed rule drills now deal Two squires too.
- **📊 Squires in the sitting line.** The rule drills' sitting line counts the squires told rightly.
- **🆕 Marked new.** Two squires is marked new until you first play it.
- **⌨️ Keys for the squires.** 1 or A picks the first squire, 2 or B the second, and Enter goes on.
- **📜 The rule on a miss.** A wrong pick shows the topic's rule under the working.
- **📣 Share today's five.** Today's five offers its score and row of 🟩🟥 marks to share.
- **📣 Share the run.** Time up against the clock offers the score to share, and says when it is a new best.
- **📣 Share the gauntlet.** A gauntlet run to its end offers a line to share.
- **📣 Share the salute.** Sir Corvin's salute offers a line to share.
- **📣 Share the road.** Meeting all six strangers on the road offers a line to share.
- **🏟️ Arena runs counted.** From the second Arena run of a sitting, the end card says which run it was.
- **🏟️ The sitting's best wave.** The end card gives the sitting's best wave, or says this run is a new best for the sitting.
- **🏟️ The Arena in the tally.** The sitting's tally carries the best Arena wave.
- **🔔 A new record rings.** A new Arena record chimes and is felt.
- **📣 Share the run.** An Arena run of a wave or more offers a line to share.
- **⚔️ Face your slips with the squires.** The Tome's list of slips offers Two squires on those topics alone.
- **🔁 Your own slip, every time.** Asked from your slips, the wrong squire makes the very slip that caught you.
- **🔁 Still to face.** The drill counts the slipped topics still to face.
- **🔁 Faced.** A topic is faced when you tell its squires apart rightly.
- **🪙 Every slip faced.** Facing every slipped topic of the sitting pays 🪙 10, once.
- **🗓️ Today's five on the title.** Once you have played Higher or lower, the title says when today's five is waiting, and opens it in one press.
- **🗓️ The run of days, kept.** The same offer says which run of days playing it would keep.
- **🧭 Wayfarers in the tally.** The sitting's tally counts the wayfarers answered.
- **🖋️ The forger in the tally.** It counts what the forger has paid.
- **🦁 The sphinx in the tally.** It counts the wares the sphinx has given.
- **🏷️ The Smithy's sale of the day.** Each day one of the draughts, insights, runes and feathers is a fifth off, the same for every knight.
- **🏷️ Marked in the Smithy.** The ware on sale shows the shop's price struck through.
- **🏷️ Tomorrow's sale.** The Smithy names tomorrow's sale beside today's.
- **🏷️ What the sale saved.** Buying on sale says what it saved.
- **🏷️ The sale in the tally.** The sitting's tally keeps the sum saved at the sale.
- **📜 Today's rule.** Each day the title holds one rule from a topic you have met, folded to a line, and it changes daily.
- **📜 With its worked example.** Opened, it shows the rule's worked example beneath it.
- **🎯 Drill it.** It offers a drill on its topic.
- **✓ Read.** Once opened, its line is ticked read for the sitting.
- **📖 Today's rule in the Tome.** The Tome opens on the day's rule too.
- **✍️ Try one.** Under today's rule, Try one deals a riddle of its topic right there, to answer by the rule on the screen.
- **🪙 Today's first right.** The first right answer each day pays 🪙 5, and the button says so until it is paid.
- **✗ Worked on a miss.** A miss shows the answer worked and why the pick was wrong, and Another ▸ deals a fresh one either way.
- **✍️ The score on the line.** The folded line keeps the sitting's score, as in "✍️ 2 of 3 right".
- **📜 In the tally.** The sitting's tally counts the riddles on today's rule answered right.
- **🔥 Embers.** The streak card lights an ember for each day in a row, seven to the week.
- **🏠 A week kept.** Every seventh day in a row pays 🪙 50 as you arrive, said on the banner.
- **🏠 Days to the week.** The streak card says how many more days to the next week kept.
- **🕯️ A new fire.** When a streak goes out, the new one says how long the last one ran.
- **🏠 Hearthkeeper.** A new title: keep the fire lit 30 days in a row, counted on the way.
- **🪜 Line them up, the seventeenth rule drill.** Three riddles of one topic: tap them from the smallest answer to the largest, without working them out.
- **🪜 Each tap numbered.** A tap in order is numbered as it lands, and the third falls in place once two are right.
- **🪜 Out of order.** A tap out of order ends the round, shows the order with every answer, and opens the working.
- **🌌 Deeper lines.** A steady topic is lined up at depth 3 a third of the time.
- **🎲 In the mix, and at the keys.** Line them up joins Mixed drills and the drills' sitting line, and 1, 2 and 3 tap the riddles.
- **🎁 Three for the sitting.** A board on the title, under today's rule: win three fights, answer today's rule right, and five rule-drill rounds right.
- **🎁 Counted on the way.** Each line is ticked once met, and counted as it goes, as in "2/3".
- **🎁 Claim it.** With all three met, the board opens on a Claim button that pays 🪙 30, once a sitting.
- **🎁 Folded once claimed.** A claimed board folds to one line.
- **🎁 In the tally.** The sitting's tally says the three were claimed.
- **🛠️ Today's workshop.** Each day the title folds one workshop covering a topic you have met, and it changes daily.
- **🛠️ Worth a visit.** Opened, it says when a topic it covers needs work, so a visit pays, or when every topic is solid.
- **🛠️ One press.** It opens the workshop in one press.
- **✓ Visited.** Once opened, its line is ticked visited for the sitting.
- **🛠️ Tomorrow's workshop, and in the Tome.** It names tomorrow's workshop, and the Tome holds today's too.
- **🎁 The fight task turns daily.** The board's fight task changes by the day: three wins, an elite felled, two wins at S in a row, or a foe's weak point read.
- **🪙 Harder days pay more.** A day whose fight task is an elite or two S wins pays 🪙 40 for the board, in place of 30, and the board's line says what it pays.
- **🎁 Tomorrow's task.** The board names tomorrow's fight task and what it pays.
- **🎁 Said on the victory card.** The win that meets the day's fight task says so on its card, with how many of the three are done.
- **🎁 Claim what the day pays.** The claim, the folded line and the tally all give the day's purse.
- **🗓️ Today's rule, a run of days.** Answering today's rule right on days in a row keeps a run of days.
- **🪙 The run paid.** Three days in a row pay 🪙 10 more, and seven 🪙 25.
- **🗓️ Keep your run.** The Try button says when a run of days waits to be kept today.
- **🗓️ The run and the best.** The fold says the run of days and the best one.
- **📜 Rule Keeper.** A new title: answer today's rule right 7 days in a row.
- **🎯 Today's quarry on the title.** The title names the map's quarry of the day, with what a win over it pays today against the usual.
- **⚔️ Fight it.** The quarry's line on the title has a button that starts that fight.
- **✓ Felled.** Once you fell the quarry, its line is ticked for the sitting.
- **🎯 Tomorrow's quarry.** Felling today's quarry names tomorrow's on the victory card, with its full purse.
- **🎯 In the tally.** The sitting's tally counts the quarry felled.
- **📅 Today, gathered.** Today's rule, workshop, quarry and the sitting's board sit together on the title under one heading.
- **📅 Counted.** The heading counts how many of them are done.
- **✅ Ticked.** A mark for each, ticked as it is done: the rule answered right, the workshop visited, the quarry felled, the board claimed.
- **📅 All done.** With every one done, the heading turns gold and says so.
- **📖 In the Tome.** The Tome opens its daily panels under the same heading.
- **📏 Line them up, on a number line.** The reveal draws the three answers on one number line.
- **📏 Which is bigger?, on a number line.** The reveal draws both answers on one line.
- **📏 Higher or lower, on a number line.** The reveal draws the answer beside the number it was called against.
- **0️⃣ Zero marked.** Each line marks zero when it falls between the answers, so the sign reads at a glance.
- **📏 Labels as written.** The line labels each answer as the riddle writes it, with fractions read as a/b.
- **📍 Where does it fall?, the seventeenth rule drill.** One riddle and a number line with three marks: tap the stretch its answer falls in before you work it. It takes the place of Line them up, which asked what Smallest first already asks.
- **📍 Marks that fit the answer.** The marks sit a step apart, the step set by the answer's size, and the answer never sits on a mark.
- **📍 Four stretches.** The choices are below the first mark, between two marks, or above the last, with minus signs written as the riddles write them.
- **📏 Placed on the line.** The reveal draws the answer on the line among the marks, and a miss opens the working and offers a drill.
- **⌨️ Keys 1 to 4.** The keys 1 to 4 tap the stretches, and the drills' sitting line counts the answers placed.
- **⏱️ Where does it fall?, against the clock.** Once an answer is placed right in a sitting, sixty seconds of placings, each its own riddle, dealt by itself; each placed right pays 🪙 1 and the seconds left run on the heading.
- **⏱️ Time up.** Time up says the score and the sitting's best, and offers a drill for each topic missed on the clock.
- **📣 Share the run.** A run with one placed right or more can be shared, and the sitting's tally keeps the best placed against the clock.
- **➕ What sign?, on the line.** The reveal draws the answer beside zero on a number line, so its sign is seen as a side of the line.
- **🔢 How big?, on the line.** The reveal draws the answer's size, sign aside, between the edges of its band: 0 and 1, 1 and 10, 10 and 100, or 100 and the next power of ten.
- **⏱️ Mixed, against the clock.** Among the rule drills, ninety seconds of rounds dealt from every drill on offer, never the same drill twice running; once a round is answered the next is dealt by itself, and the seconds left run on the mix's line.
- **🪙 Paid at time up.** Time up says the rounds right of those dealt, pays 🪙 1 for each, and gives the sitting's best.
- **🎯 Missed on the clock.** Time up offers each drill missed on the clock, one tap back to it.
- **📣 Share the mixed run.** A run with a round right can be shared, and the sitting's tally keeps the best mixed rounds against the clock.
- **⏱️ One clock at a time.** While the mix runs against the clock, Higher or lower and Where does it fall? keep their own clocks out of the way, so one press cannot end the run.
- **🔁 One like it, in What sign?.** A miss makes the next round the same topic again at the same depth, as a miss in the yard does, so the rule just read is used at once.
- **🔁 One like it, in How big?.** The same, after a size called wrong.
- **🔁 One like it, in Higher or lower?.** The same, after a call missed, today's five and the clock aside.
- **🔁 One like it, in Where does it fall?.** The same, after a stretch missed, the clock aside.
- **🔁 Said, and never a third.** The Next after a miss reads One like it and the round says so on its heading; a miss on that round goes on as usual, and a mix or leaving the drill drops it.
- **🏆 Best ever, against the clock.** Each clock (Higher or lower?, Where does it fall? and Mixed drills) keeps its longest run in the save, not just for the sitting, and says it on its button.
- **🏆 Said at time up.** A run ends with a new best ever and what it passed, a best ever matched, or how many more right would beat it.
- **⏱️ Quick Hand.** A new title: call 20 right in one higher-or-lower run against the clock, counted on the way.
- **📍 Surveyor.** A new title: place 12 right in one Where does it fall? run against the clock.
- **🎲 Tempest.** A new title: get 20 rounds right in one mixed run against the clock.
- **👻 Race your best.** A best ever run against the clock keeps each right's time, so a later run races its pace like a ghost.
- **👻 In Higher or lower?.** Its heading says how many ahead of or behind your best you are at that second, in green when ahead.
- **👻 In Where does it fall?.** The same, for placings.
- **👻 In Mixed drills.** The same, for mixed rounds.
- **👻 Past your best's pace!** The moment a run overtakes its best it rings and says so for two seconds, once a run.
- **🔮 A hunch first.** About one fight riddle in four whose answer is a plain number offers a hunch: call its sign, positive or negative, before answering, as What sign? asks in the yard. Never in the daily or a rite, and only once a knight has 20 riddles right.
- **🔮 Called it.** A hunch right with the riddle right pays 🪙 2 and is said over the fight.
- **🔮 Off, or not called.** A hunch off says the sign; an uncalled hunch row goes with the answer, costing nothing.
- **🔮 Seer.** A new title: call 25 hunches right in fights, counted on the way.
- **🔮 In the tally.** The sitting's tally counts the hunches called right.
- **🧮 Whole or not?, the eighteenth rule drill.** One riddle of a met topic: call its answer a whole number or not before you work it, by asking whether the rule divides (a projection by a length squared, an average by its width).
- **🧮 Dealt evenly.** Rounds come whole or not about half the time each, so calling whole every time does not pay.
- **📏 Between its whole numbers.** A fraction's reveal draws it on a number line between the two whole numbers it falls between, and says which.
- **🔁 One like it, and depth 3.** A miss deals one like it; a steady topic is asked at depth 3 a third of the time.
- **🎲 In the mix.** Whole or not? joins Mixed drills and its run against the clock, and the drills' sitting line counts it.
- **📈 This week's ledger.** The title keeps a ledger by the week, Monday to Sunday: riddles right and wins since the week began.
- **●○ A dot a day.** Seven dots, one lit for each day this week a riddle was got right, today's underlined.
- **📈 Against last week.** The line says how far ahead of last week the knight is, level, or how many more right pass it.
- **🪙 Your best week yet.** Passing the best week so far pays 🪙 25, once a week, and says so.
- **📈 The best to beat.** While the best week is still ahead, the line names it.
- **🔮 A hunch on whole or not.** A fight hunch may ask whether the answer is a whole number, as Whole or not? asks in the yard.
- **🔮 A hunch on its size.** Or whether it is ten or more in size, or under, as How big? asks; the sign stays the hunch asked half the time.
- **🔥 Three in a row.** Three hunches right in a row, each with its riddle right, pay double, and say so; a miss starts the run again.
- **🌅 The day's first.** The day's first hunch called right pays 🪙 5 more, once a day.
- **🔮 The best run, in the tally.** The sitting's tally says the best run of hunches once it reaches three.
- **🎓 Strand exams.** A new mode in the Training Grounds: eight riddles of one strand, dealt round its met topics, with no verdict until the last, so a knight finds out what holds when nobody says so.
- **📋 The report.** The score and its grade, a mark for each riddle, and each miss with the answer, why that pick is wrong where the riddle knows, and its working.
- **🎯 Practise what slipped.** The report offers a drill for each topic missed, and another exam on the same strand.
- **🏅 Best per strand.** Each right pays 🪙 2 and all eight 🪙 10 more; each strand's best score is kept and said on its button.
- **🎓 Graduate.** A new title for a perfect exam, counted on the way by the best score so far.
- **📦 The week's chest.** A week with five days or more of riddles right leaves a chest, opened from the title the week after: 🪙 60.
- **🗓️ Weeks in a row.** Weeks with three days or more played, one after another, are counted on the ledger line.
- **🪙 A bigger chest.** Each week in a row before it adds 🪙 10 to the chest, up to 🪙 100; a chest left unopened is kept.
- **📈 Days to the chest.** The ledger line says how many more days this week win its chest, while there are days enough left, and when it is won.
- **🗓️ Steady Knight.** A new title for four weeks in a row, counted on the way.
- **📓 The mistake book.** Each riddle missed in a fight or a strand exam is kept as it was asked, the ten newest, in a panel of the Training Grounds.
- **⏳ A day later.** A kept riddle comes back from the next day, not the same one, so it is recalled rather than remembered.
- **📓 Mended.** Asked again as it was, its choices shuffled: right mends it and pays 🪙 3.
- **🔁 Missed again.** It stays, with its answer, why that pick is wrong and its working open, and waits another day.
- **📓 Mender.** A new title for twenty riddles mended, counted on the way.
- **🏛️ Honours exams.** A strand's exam passed perfectly opens its honours exam: eight riddles of the strand at depth 3.
- **🪙 Paying double.** An honours exam pays twice what a plain one does, its bonus too.
- **🏅 A best of its own.** An honours exam keeps its own best and grade, said on its button, apart from the plain exam's.
- **👑 Crowned.** A strand whose exam and honours exam are both perfect wears a crown on its button.
- **🏛️ Laureate.** A new title for a perfect honours exam, counted on the way by the best honours score.
- **🎓 Today's exam.** One strand's exam is named each day; taken that day it pays 🪙 10 more, once.
- **📅 In today's list.** Today's exam sits in the title's Today block with a button to take it, and its mark ticks once taken.
- **📓 Misses waiting.** The mistake book's misses ready to retry show in the Today block too, with a Retry button.
- **✅ Ticked when mended.** The mistake book's mark in the Today block ticks once nothing waits there today.
- **📣 Share the score.** An exam's report has a share button with the strand, score and grade.
- **⚖️ A matched kit.** A blade and a coat of the same rank, past the first, pay a tenth more gold for every campaign victory.
- **🏆 Said on the card.** A victory in a matched kit says so on the victory card.
- **🎒 What would match.** The Gear screen says whether your kit is matched and, if not, which piece would match it, and whether it is yours already.
- **🏪 Marked in the Smithy.** The blade or coat that would match what you wear is marked in the Smithy.
- **⚖️ Outfitter.** A new title: win 25 campaign victories in a matched kit.
- **⚔️ Victories counted.** Every campaign victory over a foe is counted, and the Bestiary says how many beside it, and how many more to be its bane.
- **🎖️ A foe's bane.** The fifth victory over one foe makes you its bane and pays twice its gold, once.
- **🏆 Said on the card.** The victory that makes a bane says so on the victory card, with its purse.
- **🗺️ Marked.** A foe you are the bane of wears a 🎖️ in the Bestiary and on the map.
- **🎖️ Bane of Many.** A new title: become the bane of 10 foes.
- **🎓 The grand exam.** With two strands or more on offer, one exam deals its eight riddles across all of them in turn, with no verdict until the end, paying double.
- **📊 Strand by strand.** The grand exam's report scores each strand it asked.
- **🎯 Your weakest here.** The report offers the exam of the strand that fared worst.
- **🏅 Its own best.** The grand exam keeps its own best and grade, said on its button.
- **🎓 Valedictorian.** A new title for a perfect grand exam.
- **⏱️ Fight times.** Every campaign fight is timed from its start to the foe's fall, and the best time against each foe is kept.
- **🪙 A new best.** Beating your best time against a foe pays a quarter of its gold.
- **🏆 Said on the card.** The victory card says the fight's time: a first time, a new best and what it passed, or how far off your best it was.
- **👹 In the Bestiary.** Each foe's best time is shown on its row.
- **⏱️ Swift Blade.** A new title: beat 10 foes each inside a minute.
- **📜 The report card.** Under the exams, a fold lists every strand on offer with its exam's best grade, and its honours grade once taken.
- **📊 Standing.** The report card gives your standing across the strands examined, the grade of their average.
- **🎓 Not yet taken.** It offers the exam of a strand not yet taken, one tap away.
- **🎯 Lowest grade.** It names your lowest grade short of S, with a button to retake that exam.
- **🎗️ Honour Roll.** A new title: hold A or better on every strand exam on offer, three strands at least.
- **🌱 What to learn next.** The Competency Map knows what each topic builds on, and lists up to three topics ready to learn: every topic each builds on, you already hold.
- **🪨 Shore up the root.** For a topic you are learning while one it builds on is still loose, the map offers that root to work first, the weakest root of the weakest topics.
- **📓 A root in the mistake book.** A miss retried and missed again names the topic it builds on when that one is loose, with a button to work it first.
- **🧭 Ready on the way in.** The map's way in counts the topics ready to learn.
- **🧭 Pathfinder.** A new title: hold 15 topics along with every topic each builds on.
- **🗡️ Ambush on the road.** After a campaign victory over a plain foe, about one win in six, a foe of the realm already beaten springs from the brush. The victory card offers to fight it off, or to slip away at no cost.
- **🩸 Wounded and rich.** An ambusher comes at seven tenths of its health, carrying twice its gold, and wears 🗡️ by its name in the fight.
- **✨ A clean ambush.** Beaten without a miss, an ambush pays 🪙 10 more; the fight's line says so while no miss has been made.
- **🔢 Ambushes counted.** The victory card counts the ambushes beaten off.
- **🗡️ Brush-Wise.** A new title: beat off 10 ambushes on the road.
- **🎯 Sure of it.** Beside "I'm guessing this one" in the Training Grounds, a riddle can be marked "I'm sure of this one" before answering. A sure call right pays 🪙 1.
- **🙈 Blind spots.** A riddle marked sure and missed makes its topic a blind spot, kept in the save; three sure answers right on it clear it.
- **🗺️ Blind spots on the map.** The Competency Map lists the blind spots, the most missed first, each with a drill.
- **📏 Sure calls judged.** Each sure call says how many the sitting has made, how many were right, and whether they were well judged.
- **🙈 Counted on the way in.** The Competency Map's way in counts the blind spots.
- **📜 Wanted.** Each week, Monday to Sunday, one plain foe already beaten is posted wanted, the same for every knight. Beaten at A or better that week, it pays a bounty of three times its gold, once a week.
- **📜 The poster on the map.** The week's poster heads the campaign with the days left and the bounty, and opens the fight; once the bounty is taken it says so until Monday.
- **🥉 Short of an A.** A win over the wanted foe below A says the bounty is paid only at A or better, and what grade it was.
- **🔁 Weeks running.** Each week claimed one after another adds a quarter to the next week's bounty, up to double, and the card counts the weeks.
- **📕 Bounties in the Bestiary.** The Bestiary counts the bounties taken on each foe.
- **🌱 What a topic opens.** An answer in the Training Grounds that carries a topic to held names the topics it has made ready to learn, with a drill of each a tap away.
- **🪨 Warm up on the root.** A drill of a topic still loose on one it builds on offers, once, to warm up on that root first.
- **🌱 Ready, marked.** The Training Grounds' topic list marks each topic ready to learn, everything it builds on held.
- **🔗 Leads on.** On the Competency Map's ready list, each topic says how many topics build on it in turn.
- **🧭 Only what waits on nothing else.** A topic held opens only the topics whose every root is now held, so the list never offers one still waiting on another.
- **🗡️ The brush stirs.** Wins that could have sprung an ambush and did not are counted through the sitting, and the eighth springs one for sure.
- **🗡️ Stirring on the map.** As the sure ambush nears, the map says within how many wins it springs.
- **🗡️ Ambushes in the Bestiary.** The Bestiary counts how often each foe has been beaten off from ambush.
- **📜 Wanted in the Bestiary.** The week's wanted foe is marked in the Bestiary until its bounty is taken.
- **📜 Wanted on the fight line.** Fighting the week's wanted foe, the fight's line says the bounty an A or better would pay.
- **🗓️ Spaced practice.** A topic answered right on three different days within a week is spaced and pays 🪙 5, once a week a topic: practice spread over days holds longer than one long sitting.
- **🗓️ Days counted in the yard.** The first right answer of a day on a topic in the Training Grounds says how many days it has this week and how many more space it.
- **⚔️ Fights count too.** A right answer in a fight keeps the day as well, and a fight that spaces a topic says so in a toast.
- **🗺️ Spaced on the map.** The Competency Map lists the topics spaced this week and those one day short, with a drill of each.
- **🗓️ Counted on the way in.** The map's way in counts the topics spaced this week.
- **😈 A nemesis.** The campaign foe that has felled you most, three times at the least, is your nemesis.
- **💀 Falls counted.** Every fall in the campaign is counted against the foe that dealt it, and the Bestiary shows each foe's count.
- **😈 On the fall card.** A fall says when its foe becomes your nemesis, or is one fall away.
- **🗺️ On the map.** The map names your nemesis, its falls, its bounty and the odds, and opens the fight.
- **⚔️ Slain.** Slaying your nemesis pays three times its gold, once, clears the falls it was owed, counts the nemeses slain, and names the next if one is waiting.
- **🧭 Your learning plan.** The Training Grounds gather three drills drawn from what the game has seen of you, each mixing every topic of its kind.
- **🙈 Work your blind spots.** One drill mixes every blind spot, the topics you were sure of and missed; the Competency Map's blind-spot panel offers it too.
- **🗓️ Space them today.** One drill mixes the topics a day short of spaced this week; the map's spaced panel offers it too.
- **🌱 Start what's ready.** One drill mixes the topics ready to learn, everything each builds on held.
- **🙈 Blind spots, marked.** The Training Grounds' topic list marks each blind spot, as it marks a topic ready to learn.
- **😈 The nemesis, marked.** Fighting your nemesis, its name wears 😈 and the fight's line says what slaying it pays.
- **😈 The next nemesis.** Slaying your nemesis names the next one on the victory card, if one is waiting.
- **🗡️ The nemesis springs.** When an ambush springs in a realm where your nemesis is among the beaten foes, it is the nemesis that springs.
- **📜 Both bounties.** The wanted poster says when the wanted foe is your nemesis too, both bounties on one fight.
- **🎆 The year's new deeds.** The old year's ledger counts the ambushes beaten off, the bounties taken and the nemeses slain.
- **🧭 The plan kept.** Leave a learning-plan drill after five riddles or more at 60% or better and it pays 🪙 10, once a drill a day.
- **🧭 The whole plan.** Keep two plan drills, and every other one kept or empty, and the day's whole plan pays 🪙 25 more.
- **🧭 Days running.** Whole plans kept on days in a row count as a run, shown on the plan's panel.
- **✓ Ticked for the day.** Each plan drill kept today wears a tick, and the panel says how many of the day's drills are kept.
- **🗓️ A day short, marked.** The topic list marks each topic a day short of spaced, where one more day this week spaces it.
- **😈 The bounty grows.** Every fall to your nemesis past the third raises its bounty by half its gold again, up to five times its gold.
- **😈 It gloats.** The fall card says when your nemesis's bounty has grown, and what it pays now.
- **⚔️ Avenged.** A nemesis once slain is marked avenged in the Bestiary.
- **😈 Its realm, marked.** The map marks the realm where your nemesis waits.
- **⚔️ Beaten before.** The map's nemesis card says how many times you've beaten it before, so the odds feel real.
- **🎆 Your resolution, as a drill.** From 1 to 7 January the learning plan adds the topic you resolved to make solid, mixed with the topics it builds on.
- **🧭 The plan on the map.** Once you've answered twenty riddles, the map card says how many plan drills wait and what keeping them pays, a tap from the Training Grounds.
- **🧭 The whole plan, cheered.** Keeping the whole plan for the day raises a banner.
- **🧭 Your best run.** The plan's panel names your best run of whole-plan days when the current one is shorter.
- **🎆 Plans in the ledger.** The old year's ledger counts the whole plans kept.
- **👑 Most wanted.** Once the week's bounty is taken, a second poster goes up for a boss you've beaten, drawn by the week: beat it at S for twice its gold, once a week.
- **👑 The boss fight says so.** Fighting the most-wanted boss, the fight's line shows its bounty and that it needs an S.
- **👑 The card says what was needed.** A most-wanted boss beaten below S says the grade it got and the days left to try again.
- **📜 How long it stands.** A wanted foe beaten below A says how long its bounty still stands, and the taken poster says when the next goes up.
- **📜 The last day.** On Sunday the wanted poster says it is the last day, in gold.
- **🎯 Sure calls, all told.** Every sure call is counted across sittings, and after ten the sitting's line says how often your sure calls have been right all told.
- **🎯 On the way in.** The map's way in to the Competency Map says how often you're right when sure, once you've made ten sure calls.
- **🔥 Sure and right, in a row.** Five sure calls right in a row in a sitting pay 🪙 5 more.
- **🙈 Missed again.** A topic that catches you sure a second time says so, and asks you to slow down on it.
- **🎆 Blind spots in the ledger.** The old year's ledger counts the blind spots you've cleared.
- **🗡️ A pack.** An ambush beaten off without a miss may not be the last: one time in three another beaten foe springs at once, its gold half as much again for each before it, three to a pack.
- **🗡️ Another springs!** The victory card's offer says which of the pack the next ambusher is, and that its gold is rising.
- **🗡️ Which of the pack.** The fight's line names the second or third of the pack while no miss has been made.
- **🗡️ A whole pack.** Beating off all three of a pack without a miss pays 🪙 15 more.
- **🎆 Packs in the ledger.** The old year's ledger counts the whole packs beaten off.
- **🗓️ Spaced again.** A topic spaced again in a later week pays 🪙 3 more, and says that spacing further apart holds it longer still.
- **🗓️ Come back tomorrow.** A topic one day short of spaced says to come back to it on another day this week.
- **🗓️ Spaced all told.** The Competency Map's spaced panel counts the topics spaced all told.
- **✅ Spaced, marked.** The topic list marks each topic spaced this week.
- **🎆 Spacing in the ledger.** The old year's ledger counts the topics spaced.
- **🏆 The trophy wall.** A nemesis slain, a whole ambush pack beaten off and a most-wanted boss taken each hang a trophy with its foe and day, newest first, thirty kept.
- **🏆 On the Bestiary.** The Bestiary shows the wall: the trophies all told, a count of each kind, and the newest six.
- **🏆 A trophy won.** A toast says when a trophy goes on the wall.
- **🏆 Every kind counted.** The wall counts its nemeses, packs and most-wanted bosses apart.
- **🎆 Trophies in the ledger.** The old year's ledger counts the trophies on the wall.
- **🪨 Roots on the fall card.** A fall in which a topic slipped names the loose topics it builds on, with their mastery and a drill of each a tap away.
- **🪨 Shore up your roots.** The learning plan adds a drill of every loose root of the topics you're learning, mixed, the weakest first.
- **🪨 Loose roots, marked.** The Training Grounds' topic list marks each topic that a topic you're learning builds on and is still loose.
- **🪨 On the way in.** The Competency Map's way in counts the roots to shore up.
- **🎆 Paths in the ledger.** The old year's ledger counts the topics held along with everything they build on.
- **✨ Three of a kind.** A third trophy of one kind earns a lasting perk, said in a toast.
- **😈 Nemesis-bane.** Three nemeses slain: every nemesis bounty is half its gold more.
- **🗡️ Brush-sense.** Three whole packs beaten off: ambushes spring one win in five instead of six.
- **👑 Headhunter.** Three most-wanted bosses taken: they pay two and a half times their gold.
- **✨ Perks on the wall.** The trophy wall names the perks earned, and how near the others are.
- **💤 Rested topics.** A topic learned to half or better and then left for sixty answers has rested; answered right on its return it pays 🪙 3 and says how long it rested.
- **💤 Bring back the rested.** The learning plan adds a mixed drill of the rested topics, the longest rested first.
- **💤 Rested, marked.** The Training Grounds' topic list marks each rested topic.
- **💤 On the way in.** The Competency Map's way in counts the rested topics.
- **🎆 Rest in the ledger.** The old year's ledger counts the rested topics brought back.
- **🎆 The year's last win.** From six in the evening on 31 December, the first campaign victory pays 🪙 20, once a year.
- **🎆 The year's first win.** On 1 January the first campaign victory pays 🪙 30, with a banner.
- **🎆 Where the old year ended.** The year's first win names the foe the old year's last win was over.
- **🎆 The last win waits.** On the old year's last evening the map card says the year's last win is still to take.
- **🎆 The first win waits.** On 1 January the map card says the year's first win is still to take.
- **📓 The stubborn miss.** A riddle in the mistake book that has caught you three times shows its working before it is asked again.
- **📓 Missed again, counted.** Each riddle in the book counts how many times it has caught you.
- **🔥 Mended in a row.** Three misses mended in a row in a sitting pay 🪙 5 more.
- **📓 Most missed.** The mistake book's panel names the topic with the most riddles in the book.
- **📓 The topics of your misses.** The learning plan adds a mixed drill of the book's topics, the most missed first.
- **📜 The long rivalry.** Every duel with Sir Corvin is kept on the save, and his challenge says the score all told.
- **📚 He studies.** Each duel he loses sends him away to study: he comes back 5% harder and paying 10% more for each, up to six.
- **🎖️ His respect.** Every fifth duel won all told pays 🪙 20 with a banner.
- **🔥 Duels in a row.** Two or more duels won in a row are said on his yield.
- **🛡️ The score, kept.** The old year's ledger and his gloat on a fall both say the score all told.
- **🔁 Retake the misses, now.** An exam's report offers the riddles missed, asked again at once; each put right pays 🪙 1.
- **🔁 All put right.** Putting every missed riddle right in a retake pays 🪙 3 more, counted all told.
- **📈 How the last ones ran.** Each exam's score is kept, the last five a strand, and the report lists them with the way they trend.
- **⬆️ Up on last time.** Beating your last score on an exam by two or more pays 🪙 5.
- **🎓 Exams sat.** The old year's ledger counts every exam sat, and the retakes put right whole.
- **⚔️ The gauntlet, kept.** Every gauntlet run is kept on the save, and its place on the map says how often the realm's has been run.
- **👑 A flawless gauntlet.** A gauntlet run without one miss in any of its fights pays half its purse again, with a banner of its own.
- **⚔️ Misses so far.** Each step of a gauntlet says the misses in the run so far.
- **⚔️ The gauntlet's best.** The fewest misses in a realm's gauntlet are kept as its best, shown on the map, and a run that beats it says so.
- **🎆 Gauntlets run.** The old year's ledger counts the gauntlets run.
- **🎯 Sure, in an exam.** Each exam riddle can be marked "I'm sure" before its pick.
- **🎯 The calls weighed.** An exam's report says how many riddles were marked sure and how many of those were right.
- **🪙 Sure and right.** Each exam riddle sure and right pays 🪙 1.
- **🙈 Sure and missed.** An exam riddle sure and missed makes its topic a blind spot, and is marked so among what slipped.
- **🎯 All told.** Sure calls in exams count with your sure calls all told.
- **🗺️ The hunt, kept.** The treasure map's scraps and its mark are kept on the save, so a map half found waits for the next sitting.
- **🗺️ Hoards all told.** Every hoard dug is counted all told and said with its number.
- **🏅 Dug at S.** A hoard dug with a win at S pays half again.
- **💰 The fifth hoard.** Every fifth hoard dug all told pays double.
- **🎆 Hoards in the ledger.** The old year's ledger counts the hoards dug and their gold.
- **🐾 It comes back.** A familiar once hatched is kept on the save, its kind and name, and a new sitting finds the same one in the egg.
- **🥚 Hatching at ten.** A familiar coming back hatches at ten right answers, not twenty, and its egg line names it.
- **🐾 Sittings together.** Its sittings at your side are counted, and its return has a banner of its own.
- **🪙 Its finds, all told.** The gold its finds bring is counted across sittings and said on the title.
- **🎆 Named in the ledger.** The old year's ledger names your familiar, its sittings and its finds.
- **🎁 Days in a row.** Each day the board of three is claimed is kept on the save, once a day, with the run of days in a row.
- **🔥 The run pays.** Each day of a run after the first pays 🪙 5 more a day, up to 🪙 25.
- **🎁 A week of threes.** The seventh day in a row pays 🪙 50 with a banner.
- **🔥 Keep it today.** The board says the run of days, and asks to keep it when today is not yet claimed.
- **🎆 Days in the ledger.** The old year's ledger counts the days of three claimed and the best run.
- **🗡️ The daily, day to day.** The days a Daily Skirmish run is finished are kept, with the run of days in a row and the best run.
- **🔥 A run of days pays.** Today's first daily run pays 🪙 2 more for each day of the run after the first, up to 🪙 20.
- **🔥 Keep your run.** The map card's daily line asks you to keep the run of days, and says what it pays.
- **🔥 Said on the result.** The daily's result says the run of days in a row and the best, and how much of the purse the run paid.
- **🎆 Daily runs in the ledger.** The old year's ledger counts the daily runs all told and the best run of days.
- **🛠️ The workshop passport.** Each workshop opened from the Tome's index, the road's list or as today's workshop is stamped on the save.
- **🪙 A new stamp.** The first stamp of each workshop pays 🪙 3, said in a toast.
- **🛠️ Ten stamped.** Every tenth workshop stamped pays 🪙 15 more.
- **🛠️ Stamps counted.** The workshop index says how many of the fifty-eight workshops are stamped.
- **🎆 Stamps in the ledger.** The old year's ledger counts the workshops stamped.
- **🗡️ Oaths all told.** Every oath sworn and won or broken at a victory is kept on the save, with the run of oaths kept in a row and the best run.
- **🗡️ Three kept in a row.** Every third oath kept in a row pays 🪙 10 more.
- **🗡️ The record said.** The victory's oath line says the run of oaths kept and how many of all sworn were kept.
- **🗡️ A record to keep.** Swearing an oath says how many you have kept of all you swore, and the run.
- **🎆 Oaths in the ledger.** The old year's ledger counts the oaths kept of those sworn, and the best run.
- **🔮 Hunches by kind.** Each hunch called in a fight is kept on the save by its kind, sign, whole or size, with how many were right.
- **🔮 How often right.** From five hunches of a kind, the line after a hunch says how often that kind has been right.
- **🔮 The weak kind, more.** A kind of hunch right under half the time is asked half the time, since it is the habit most worth building.
- **💡 A rule of thumb.** A hunch that was off gives the rule of thumb for its kind, such as counting the minus signs for the sign.
- **🎆 Hunches in the ledger.** The old year's ledger counts the hunches right by kind.
- **📚 The scholar, kept.** Each scholar's challenge won is kept on the save by the topic it asked on.
- **📚 Before and after.** The victory card says how the topic stood before the scholar's challenge and after it.
- **📚 The third scholar.** The third scholar beaten on one topic pays 🪙 15 more.
- **📚 Beaten on it.** The challenge's button says how often a scholar has been beaten on its topic.
- **🎆 Scholars in the ledger.** The old year's ledger counts the scholars beaten.
- **💪 Comebacks, kept.** Every campaign win from a quarter of your health or less is kept on the save, with the gold it paid and the least health a fight was ever won from.
- **💪 A fifth comeback pays more.** Every fifth comeback pays 🪙 15 more.
- **💪 Comebacks all told.** From the second, the comeback line says how many comebacks all told.
- **💪 The closest call yet.** A win from less health than any comeback before says it is your closest call yet, and from how much.
- **🎆 Comebacks in the ledger.** The old year's ledger counts the comebacks and the closest of them.
- **⚔️ Heroic victories, kept.** Every heroic rematch won is kept on the save by the foe it was over, with the heroic victories all told.
- **⚔️ A foe mastered.** The third heroic victory over one foe masters it and pays 🪙 20 more.
- **⚔️ Heroic victories counted.** The heroic victory line says how many over that foe and all told.
- **⚔️ The rematch remembers.** The heroic rematch button says how often the foe has been won heroically.
- **🎆 Heroic victories in the ledger.** The old year's ledger counts the heroic victories.
- **⚔️ Revenges, kept.** Every revenge, the gold lost in a retreat won back, is kept on the save with all the gold won back.
- **⚔️ A third revenge pays more.** Every third revenge pays 🪙 10 more.
- **⚔️ Revenges all told.** From the second, the revenge line says how many revenges and how much gold won back all told.
- **⚔️ Won back before.** The fall card that leaves gold with a foe says how often you have won your gold back before.
- **🎆 Revenges in the ledger.** The old year's ledger counts the revenges and the gold won back.
- **💡 The example, landed.** After a worked example, a right answer on the next riddle of its topic means the example landed: kept on the save by topic, and 🪙 2.
- **💡 Told as it lands.** A toast says the worked example landed, and how many times on that topic.
- **💡 Examples that helped.** The worked example says how often examples have helped you on its topic.
- **💡 In the Training Grounds too.** A worked example in the Training Grounds lands the same way.
- **🎆 Examples in the ledger.** The old year's ledger counts the worked examples that landed.
- **🤺 Ripostes, kept.** Every riposte outside the rites is kept on the save, with the most landed in one fight.
- **🤺 A tenth riposte pays.** Every tenth riposte pays 🪙 10.
- **🤺 Ripostes all told.** From the second, the riposte line says how many ripostes all told.
- **🤺 Your most in one fight.** The riposte line counts the fight's ripostes and says when they are your most in one fight.
- **🎆 Ripostes in the ledger.** The old year's ledger counts the ripostes and the most in one fight.
- **⟳ Brought back, kept.** Every fading topic brought back, in the Training Grounds or a fight, is kept on the save by topic.
- **⟳ Won back three times.** The third time one topic is brought back pays 🪙 10 more.
- **⟳ How often, said.** The fight's toast and the Training Grounds say how many times a topic has been brought back.
- **⟳ Back before.** The Tome's list of what is fading marks each topic brought back before.
- **🎆 Topics brought back in the ledger.** The old year's ledger counts the fading topics brought back.
- **💀 Coups, kept.** Every coup de grâce is kept on the save, with the bosses finished that way.
- **💀 A tenth coup pays.** Every tenth coup de grâce pays 🪙 15.
- **💀 Finished with a coup.** The victory card says a fight was finished with a coup de grâce, and from the second how many all told.
- **💀 A boss at that.** A boss finished with a coup de grâce is said on the card and counted apart.
- **🎆 Coups in the ledger.** The old year's ledger counts the coups de grâce and the bosses among them.
- **🛡️ Parries, kept.** Every parry is kept on the save, with the health it saved and the biggest blow ever turned away.
- **🛡️ A tenth parry pays.** Every tenth parry pays 🪙 10.
- **🛡️ Parries all told.** From the second, the parry line says how many parries all told and the health they saved.
- **🛡️ The biggest blow parried.** A parry that turns away a bigger blow than any before says so, with the blow.
- **🎆 Parries in the ledger.** The old year's ledger counts the parries and the health saved.
- **🎯 Traps walked past, kept.** Every old trap walked past is kept on the save by topic, with the traps walked past all told.
- **🎯 Trap-proof.** Every twenty-fifth old trap walked past pays 🪙 15.
- **🎯 Traps all told.** From the second, the verdict that names a trap walked past says how many all told.
- **🎯 On the topic.** It also says how many of them were on that topic.
- **🎆 Traps in the ledger.** The old year's ledger counts the old traps walked past.
- **✨ Sweeps, kept.** Every clean sweep is kept on the save, with the sweeps in a row and the longest run; a campaign win with a miss ends the run.
- **✨ A fifth sweep pays.** Every fifth clean sweep pays 🪙 15.
- **✨ Sweeps all told.** From the second, the sweep line says how many clean sweeps all told.
- **✨ Sweeps in a row.** The sweep line says how many in a row, and when the run is your longest.
- **🎆 Sweeps in the ledger.** The old year's ledger counts the clean sweeps and the best run.
- **🧐 Checks, kept.** Every squire's answer checked is kept on the save, with the checks called rightly and the longest run of them.
- **🧐 A tenth called rightly pays.** Every tenth check called rightly pays 🪙 5.
- **🧐 Checked all told.** From the second, the reveal says how many checked rightly of all told, and a new longest run.
- **🧐 The drill remembers.** From five checks, the drill's button says how often you call it rightly.
- **🎆 Checks in the ledger.** The old year's ledger counts the squires' answers checked rightly.
- **💥 Overkills, kept.** Every overkill that pays is kept on the save, with the gold it paid and the biggest ever.
- **💥 A tenth overkill pays.** Every tenth overkill pays 🪙 10 more.
- **💥 Overkills all told.** From the second, the overkill line says how many overkills all told.
- **💥 Your biggest yet.** An overkill past more health than any before says it is your biggest yet.
- **🎆 Overkills in the ledger.** The old year's ledger counts the overkills and the biggest.
- **🗓️ Daily Caller.** A new title: play today's five on 7 days in a row.
- **📌 Pinpoint.** A new title: pin 10 higher-or-lower riddles.
- **🗓️ A run of days paid.** Today's five on 3 days in a row pays 🪙 10, and on 7 🪙 25.
- **🗓️ The best run.** Once today's five is played, the drill says the best run of days when it is longer than the run now.
- **🗓️ Clean fives kept.** The clean fives are counted in all.
- **⌨️ Higher or lower by keyboard.** ↑ or H calls higher, ↓ or L lower; Enter goes on and C asks the closer call. The drill shows the keys.
- **🔊 Higher or lower read aloud.** The verdict is read out as it comes, and each call's button says its number.
- **📳 A pin is felt.** Pinning a riddle buzzes on a phone.
- **🗓️ Today's five.** Once a day, five higher-or-lower calls in a row, each its own riddle: 🪙 2 a call right, the score kept.
- **🗓️ A clean five.** All five right pays 🪙 5 more.
- **🟩 The row of marks.** Today's five ends with its row of right and wrong marks.
- **🗓️ Days in a row.** Today's five played on days in a row is counted, with its best.
- **🗓️ Five a day.** Once played, the drill says today's score and to come back tomorrow; leaving mid-five drops it, to be played whole.
- **🍇 Twelve grapes.** On 1 January each of the year's first twelve riddles read right pays 🪙 1, and the twelfth 🪙 12 more, cheered.
- **🍇 A grape at a time.** Each grape floats over the fight as it is eaten.
- **🍇 The grapes on the map.** On 1 January the map card counts the grapes eaten.
- **🔼 Higher or lower in the old year's ledger.** The ledger counts the calls right and the pins.
- **🔍 Closer.** A higher-or-lower call right offers a closer call on the same riddle, the number halfway to the answer.
- **📌 Pinned it.** Three calls right on one riddle pin it: 🪙 5.
- **📌 A pin rings.** Pinning a riddle chimes three coins.
- **🔍 The call counted.** A closer call says which of the three it is.
- **📌 Pins kept.** Pins count in the sitting's tally and in all, beside Sharp Eye's count.
- **🔼 The rule on a miss.** A higher-or-lower call missed restates the topic's rule.
- **🧭 Dead reckoning.** Three close calls read right with no miss between pay 🪙 10.
- **🌅 The day's first call.** The first higher-or-lower call right each day pays 🪙 5.
- **🎯 Sharp Eye.** A new title: call 25 higher-or-lower rounds right. The drill counts the calls right in all and how far off the title is.
- **🎯 A close call.** A higher-or-lower call read right when the number sits within a quarter of the answer, or 1, pays 🪙 2.
- **🔼 How far off.** The reveal says how far the answer stands above or below the number.
- **🔼 Higher or lower at depth 3.** A steady topic is asked at depth 3 a third of the time, and counts toward the deep drills' purse and Deep Scholar.
- **🔼 Higher or lower in the mix and the tally.** Mixed drills deal it, and the sitting's line counts its calls.
- **🌌 A realm read deeper.** Reading every deeper turn of a realm once pays 🪙 20, once a realm.
- **🌌 Each realm counts its deeper reads.** A realm's heading on the map counts its topics read deeper, with a ✨ when all are.
- **🗺️ The Tome counts the realms read deeper.**
- **🌌 The title in sight.** Within three deeper reads of Diver of the Deep, the victory card's deeper line says how many are left.
- **🧮 A power that settles.** At depth 3, half the time, the ratio test on Σ n!/nⁿ: the ratio (n/(n + 1))ⁿ tends to 1/e, so it converges. Calling L 1 is a named trap.
- **🎯 A line through the bottom.** At depth 3, half the time, a Lagrange problem whose line passes through the origin, where f is least: ∇f = 0 there, so λ = 0. Taking λ from the line's coefficients is a named trap.
- **🛣️ A road that stands still.** At depth 3, half the time, the multivariable chain rule with y a constant: dy/dt = 0, so only the x-road counts. Taking dy/dt as 1 is a named trap.
- **🔢 A fixed base.** At depth 3, half the time, logarithmic differentiation of kˣ: ln y = x ln k, so y′ = kˣ ln k. The power rule is a named trap.
- **🎨 A vector on a basis line.** At depth 3, half the time, change of basis for a v that is already a multiple of b₁: its coordinates are (m, 0). Reading v's own components is a named trap.
- **📍 A line for a line.** At depth 3, half the time, the linear approximation of a straight line: its tangent is the line, so the estimate is exact. Stopping at f(a) is a named trap.
- **🔄 A turn, not a stretch.** At depth 3, half the time, a quadratic form with antisymmetric A = [[0, k], [−k, 0]]: the two pair terms cancel, so Q(x) = 0. Counting the top-right term alone is a named trap.
- **🧹 Already cleared.** At depth 3, half the time, row reduction with a 0 already under the pivot: k = 0, so the row stays. Taking row 1 away anyway is a named trap.
- **📈 Points on a line.** At depth 3, half the time, least squares through points that already lie on a line: the residuals sum to 0. Reading the ys' spread as the residuals is a named trap.
- **⊥ Already square.** At depth 3, half the time, Gram–Schmidt on a u₂ already perpendicular to u₁: its projection is 0, so u₂ stays. Taking all of u₂ away is a named trap.
- **🌌 Drill one turn from the Tome.** Each row of the Tome's deeper page has a Drill button that drills that topic's deeper turn alone.
- **🏛️ A cubic.** At depth 3, half the time, Simpson's rule on kx³: it is exact, so the error is 0. The error formula without its f⁗ is a named trap.
- **〰️ A flat line.** At depth 3, half the time, the length of y = c from a to b: f′ = 0, so it is b − a. Taking c as the slope is a named trap.
- **📐 A corner.** At depth 3, half the time, the Mean Value Theorem on |x| over [−a, a]: |x| has no slope at 0, so there is no c. Picking the corner is a named trap.
- **📏 A straight line.** At depth 3, half the time, the trapezoid rule on a line: its tops lie on the line, so the error is 0. The error formula without its f″ is a named trap.
- **🧭 A vertical tangent.** At depth 3, half the time, dy/dx where dx/dt = 0: the tangent is vertical and dy/dx has no value. Answering 0 is a named trap.
- **⚖️ A start on a balance.** At depth 3, half the time, Euler's method on y′ = ay − ac from y(0) = c: the slope there is 0, so the estimate stays c. Stepping with ay alone is a named trap.
- **💥 A blow-up.** At depth 3, half the time, y′ = y² from y(0) = c: 1/y = 1/c − x, so y blows up at x = 1/c. Saying it only reaches ∞ as x → ∞ is a named trap.
- **🌱 Growth from nothing.** At depth 3, half the time, y′ = ky from y(0) = 0: y stays 0 for ever. eᵏᵀ, the solution from 1, is a named trap.
- **🐎 A balance that runs away.** At depth 3, half the time, y′ − py = q: its balance is unstable, so y runs off to ∞ or −∞. Reading the balance as where y settles is a named trap.
- **♾️ A factorial below.** At depth 3, half the time, the radius of Σ (kx)ⁿ/n!: the ratio falls to 0 at every x, so R = ∞. Taking R as that 0 is a named trap.
- **➕ A sum, not a product.** At depth 3, half the time, det(A + B) from det A and det B: no rule fixes it. Adding the determinants is a named trap.
- **👑 Double against a champion.** A deeper riddle read right against a realm's champion pays 🪙 10, not 5, and the victory card counts it.
- **🔁 A lone logarithm.** At depth 3, half the time, integration by parts asks ∫ ln(kx) dx: u = ln(kx), dv = dx, so x ln(kx) − x + C. Stopping at uv is a named trap.
- **🎭 A determinant of 0.** At depth 3, half the time, Cramer's rule meets two parallel lines, where det A = 0 and there is no solution. Writing Dₓ down as x is a named trap.
- **🌌 An example for each deeper turn.** The Tome's deeper page gives each turn's worked example beside its rule.
- **🔀 A swap on the right.** At depth 3, half the time, a product with [[0, 1], [1, 0]] on the right: it swaps the columns. Swapping the rows instead is a named trap.
- **🏰 Above the ceiling.** At depth 3, half the time, logistic growth at P = 2K: the room left is −1, so the population shrinks. Reading it as growth is a named trap.
- **🔎 A flat tangent.** At depth 3, half the time, Newton's method starts on x² − k at x₀ = 0, where f′(0) = 0: there is no x₁. Dividing by the 0 as if it were 1 is a named trap.
- **🌌 HALFWAY DOWN.** Reading half the topics deeper is cheered with a banner as well as paid.
- **🌌 New depths on the map chip.** The map's Go deeper chip says how many of its topics have never been read deeper.
- **🌌 How far down, in the Tome.** The Tome's deeper page has a bar of the topics read deeper.
- **↩️ A shear, undone.** At depth 3, half the time, the inverse of [[1, k], [0, 1]]: its determinant is 1, so it slides back by −k. Negating the diagonal too is a named trap.
- **🌌 First descents on the victory card.** The card's deeper line says how many of the fight's deeper riddles were first descents, and what they paid.
- **🌌 A new depth on the chip.** A riddle's deeper chip says new when its topic has never been read deeper.
- **🌌 FIRST DESCENT.** A topic read deeper for the first time in a fight floats FIRST DESCENT over it.
- **🌌 Descents on the knight card.** The knight card says how many topics are descended, of all with a deeper turn.
- **🌌 Ready to go deeper next.** The Tome's deeper page names up to three steady topics not yet read deeper.
- **🌌 First descents in a drill.** Leaving a drill says its first descents beside the deeper turns read.
- **🎆 Descents in the ledger.** The old year's ledger counts the topics descended beside the deeper riddles read.
- **🌌 Best unbroken run.** The knight's longest run of deeper riddles read right is kept, and the Tome's deeper page says it.
- **🔔 A chime for a first descent.** A topic read deeper for the first time ever rings a lower, longer chime than a read's.
- **🌌 Halfway down.** The first descent that brings half the topics read deeper pays 🪙 25, said as it lands.
- **🌌 Descents in the tally.** The sitting's tally counts first descents beside the deeper riddles read.
- **🌌 Every depth.** The first descent of the last topic, every topic with a deeper turn read deeper, is cheered with a banner and pays 🪙 100, and the knight card on the title screen says every depth.
- **🌌 New depths first.** The yard's Go deeper button names topics not yet descended first, and counts how many have been; the map's Go deeper chip counts them too.
- **🎭 An x without its 2.** At depth 3, half the time, ∫ x(x² + a)ⁿ dx: x dx is ½ du, and the answer for 2x(x² + a)ⁿ is a named trap.
- **🧊 A partial in y.** At depth 3, half the time, ∂/∂y of ax²y³ + cy: x² is frozen, and differentiating in x instead is a named trap.
- **👯 A product with an exponential.** At depth 3, half the time, d/dx x·e^(kx): (1 + kx)e^(kx), and multiplying the two derivatives is a named trap.
- **📏 Wider than tall.** At depth 3, half the time, the column space of a 2 × 4 matrix: dimension 2, however many columns, and counting the columns is a named trap.
- **↔️ An eigenline, not one arrow.** At depth 3, half the time, one eigenvector is given and another asked: any non-zero multiple, and an arrow shifted off the line is a named trap.
- **🪞 A symmetric matrix.** At depth 3, half the time, whether a symmetric matrix diagonalises: always yes, its discriminant (a − c)² + 4b² never negative, and complex eigenvalues are a named trap.
- **⚖️ A shape and no rank.** At depth 3, half the time, Rank–Nullity asks the smallest null space an m × n matrix can have: n − m, and 0 is a named trap.
- **🔀 Two moves in turn.** At depth 3, half the time, the matrix that does one move then another: BA, the second on the left, and the order said, AB, is a named trap.
- **❓ An unknown on the diagonal.** At depth 3, half the time, "for which k is det [k b; c k] = 0?": both roots of k² = bc count, and the lost negative root is a named trap.
- **🎈 A balloon, not a ripple.** At depth 3, half the time, Related Rates asks how fast a balloon's volume grows: 4πr²·dr/dt, and the circle's 2πr is a named trap.
- **🚫 Nothing to banish.** At depth 3, half the time, the null space of an invertible matrix: only the zero vector, and a vector clearing just the first row is a named trap.
- **✨ Five stars in the plume.** At 50 deeper riddles read right, all told, the starlit plume holds five stars, said as the 50th lands.
- **🛡️ A top with an x in it.** At depth 3, half the time, the partial fraction (px + q)/((x − a)(x − b)): covering up puts x = a into the top too, and keeping only q is a named trap.
- **♾️ One line written twice.** At depth 3, half the time, a 2 × 2 system whose second equation is the first times a number: infinitely many solutions, and "no solution" is a named trap.
- **🔺 A triangle to integrate over.** At depth 3, half the time, ∫₀ᵃ∫₀ˣ y dy dx: the inner limit is x, and taking it as a, a square, is a named trap.
- **🎆 The old year's ledger.** On the old year's last night and the new year's first day, the map card adds up the knight's road so far: foes beaten, riddles answered, topics solid, bosses felled and deeper riddles read.
- **☀️ A shadow cast in space.** At depth 3, half the time, a vector projection in three dimensions: the part of u at right angles to v is a named trap.
- **🪞 A matrix that is not square.** At depth 3, half the time, the transpose of a 2 × 3 matrix: it becomes 3 × 2, and keeping the shape is a named trap.
- **〽️ A zero that is not a bend.** At depth 3, half the time, a quartic whose f″ = 12ax² is 0 at x = 0 but never changes sign: there is no inflection point, and taking f″ = 0 as enough is a named trap.
- **📐 An angle in space.** At depth 3, half the time, the angle between two vectors with three components: the same formula, and 60° and 120° come in.
- **🧭 A direction already of length 1.** At depth 3, half the time, the directional derivative comes with a unit vector: dot it with ∇f and stop, and scaling it again is a named trap.
- **🌙 arctan of a curved inside.** At depth 3, half the time, d/dx arctan(kx²): u² is k²x⁴, and squaring it as k²x² is a named trap.
- **🌌 The run, on the chip.** A deeper riddle's chip counts the unbroken run so far, run 3/5, so the fifth in a row is seen coming; the map's Go deeper chip counts it too.
- **⚖️ An average from 1.** At depth 3, half the time, the average value of xⁿ on [1, b]: the width is b − 1, and dividing by b is a named trap.
- **🌀 A root that squares away.** At depth 3, half the time, y = √x spun about the x-axis: each disc is πx, and integrating π√x is a named trap.
- **➗ A quotient over x² + a.** At depth 3, half the time, d/dx x/(x² + a): g′ is 2x, so the top is a − x², and taking g′ as 1 is a named trap.
- **🔁 A sum from n = 1.** At depth 3, half the time, Σ from n = 1 of (1/k)ⁿ: it is 1/(k − 1), and the sum from 0 is a named trap.
- **🌌 An unbroken run.** Five deeper riddles in a row read right, across fights, with no deeper one missed between, pay 🪙 10, and float 🌌 UNBROKEN ×5 over the fight.
- **📐 A triangular matrix.** At depth 3, half the time, det(A − λI) of a triangular matrix: the corner entry above the 0 never enters, and letting it in is a named trap.
- **🧱 Tiles of width 2/n.** At depth 3, half the time, a Riemann sum of (2/n)(2i/n)ᵏ: its points sweep [0, 2], and reading it as ∫₀¹ is a named trap.
- **🏔️ A pen split in two.** At depth 3, half the time, the fence pen has a divider: 2x + 3y = P, best area P²/24, and the undivided pen's P²/16 is a named trap.
- **🎭 The product rule, hidden in a curve.** At depth 3, half the time, implicit differentiation of x² + kxy + y² = c: the xy term needs the product rule, and dropping it is a named trap.
- **🐎 Three riders in the plane.** At depth 3, half the time, Linear Independence asks of three columns in the plane, no two parallel: they are dependent all the same, and "no two are multiples" is a named trap.
- **🛡️ A tilt from xy.** At depth 3, half the time, the tangent plane of ax² + bxy: the xy term tilts it in both directions, and a y-slope of 0 is a named trap.
- **🛣️ A road from 2.** At depth 3, half the time, an improper integral starts at 2: the area is 2^(1−p)/(p−1), and the area from 1 is a named trap.
- **🧭 A gradient with x²y.** At depth 3, half the time, f = ax²y + cy²: the x²y term feeds both partials, and taking x² as 2x in y is a named trap.
- **🖼️ A third degree.** At depth 3, half the time, the Maclaurin polynomial of e^(kx) runs to the cube: it is over 3! = 6, and dividing by 3 is a named trap.
- **🔔 A deeper chime.** A deeper riddle read right rings its own chime: three notes falling, then one bright one.
- **🌌 Steady enough to go deeper.** A fight that carries a topic up to steady says on the victory card that its depth-3 turn has opened, with a tap to drill it.
- **🌊 A slow wave.** At depth 3, half the time, ∫ sin(x/k) or cos(x/k): dividing by the inner 1/k multiplies by k, and dividing by k is a named trap.
- **🌌 Read deeper, over the fight.** A deeper riddle read right floats 🌌 READ DEEPER over the fight as it lands.
- **🌌 Deeper, all told.** The 10th, 25th, 50th and 100th deeper riddle read right pay their own number in gold, and the map's Go deeper chip counts how many you have read.
- **📈 e to a curved power.** At depth 3, half the time, d/dx e^(kx²): the exponential comes back times 2kx, and bringing down k alone is a named trap.
- **🧭 A unit vector in three.** At depth 3, half the time, the vector has three components: its length counts all three, and dropping the third is a named trap.
- **⬇️ A power underneath.** At depth 3, half the time, the Power Rule has a term c/xⁿ: as cx⁻ⁿ its power drops to −(n+1), and dropping toward zero is a named trap.
- **〰️ A trig wheel with a curved inside.** At depth 3, half the time, d/dx sin(kx²) or cos(kx²): the inside brings down 2kx, and dropping the x is a named trap.
- **🌌 Deeper turns, counted in the yard.** Leaving a drill says how many deeper turns were read right in it.
- **🪙 Deeper pays in the yard too.** Each deeper turn read right in the Training Grounds pays 🪙 2, less than a fight's 5, for ten a sitting, said as the drill ends and on the Training Grounds' sign.
- **⛓️ A curved inside.** At depth 3, half the time, the Chain Rule's inside is x² + b, whose derivative is 2x, and multiplying by 2 alone is a named trap.
- **📐 A quartic at a negative point.** At depth 3, half the time, the Derivative at a Point of a quartic at −1 or −2, and taking the odd powers as positive is a named trap.
- **🌌 A deeper chip.** A riddle on its depth-3 turn wears a 🌌 deeper chip by its topic's name, in fights and in the yard.
- **🌌 A deep dive.** Three deeper riddles read right in one fight is a deep dive: a banner and 🪙 10 more, said on the victory card.
- **🌌 Deeper read, on the sitting's tally.** The map's tally counts the deeper riddles read right this sitting.
- **⛰️ Which point is a peak.** At depth 3, half the time, Critical Points asks which of the two is a local maximum, read from the sign of f′, and picking the bigger x is a named trap.
- **🕳️ A hole at a negative point.** At depth 3, half the time, a 0/0 limit of (x² − a²)/(x + a) at −a: what is left is x − a, and the habit of 2a is a named trap.
- **🌾 An area off the y-axis.** At depth 3, half the time, the area under x² runs from 1 or 2, and stopping at the area from 0 is a named trap.
- **🌌 Go deeper, from the map.** Once three or more topics are steady enough for their depth-3 turn, the map card offers the deeper drill.
- **🫓 Rows that squash space flat.** At depth 3, half the time, a 3×3 determinant has a row that is a multiple of another: 0 before any arithmetic, and giving the multiple is a named trap.
- **⚔️ Parallel blades.** At depth 3, half the time, the Cross Product's second arrow is a multiple of the first: the zero vector, and expecting the multiple back is a named trap.
- **🌌 A deeper turn that got past you.** The victory card names the topics whose depth-3 turn caught you, with a tap to the deeper drill.
- **🌌 Go deeper, a drill.** The Training Grounds offer a drill of the depth-3 turns of every topic the knight is steady on, each asked in its deeper form.
- **🧊 A cubic at a negative point.** At depth 3, half the time, a Limit by Substitution of a cubic at a negative point, and taking the cube as positive is a named trap.
- **🌌 Read deeper, paid.** A deeper riddle got right in a fight pays 🪙 5, said as it happens and counted on the victory card.
- **📉 A falling exponential.** At depth 3, half the time, ∫ e⁻ᵏˣ dx: divide by the negative inner number, and keeping the sign is a named trap.
- **🌌 Deeper, said.** The first time a sitting meets a topic's new turn at depth 3, a toast says what is new: arrows in space, a 3×3, a bottom limit other than 0.
- **➖ Integrating a negative power.** At depth 3, half the time, ∫ cx⁻ⁿ dx: the new power is negative so the sign turns, and losing that sign, lowering the power, or reaching for ln are named traps.
- **♾️ The highest power decides.** At depth 3, half the time, a Limit at Infinity writes cubics with bigger x² terms first, and taking their ratio is a named trap.
- **🥣 Concave up or down.** At depth 3, half the time, the Second Derivative asks how the curve bends at a point, picked where the slope's sign says the opposite, and reading f′ is a named trap.
- **💰 The full purse, foretold.** The map card's next clean read says when it will be paid at the purse's fullest.
- **📈 The whole tangent line.** At depth 3, half the time, the tangent's y-intercept, with a ladder of slope then height, and giving the height at the point is a named trap.
- **∫ A Definite Integral off 0.** At depth 3, half the time, the bottom limit is not 0, with its own step for F(bottom), and stopping at F(top) is a named trap.
- **💰 The purse at its fullest.** The fight a run of clean reads reaches the top of its purse, the card says so: 🪙 30 a clean read for as long as the run lasts.
- **🔦 Trace of a 3×3.** At depth 3, half the time, the trace runs down three diagonal entries, and stopping after two is a named trap.
- **📐 Orthogonality in three dimensions.** At depth 3, half the time, arrows in space; half of those only look perpendicular, their first two products cancelling, and stopping there is a named trap.
- **🧭 Linear Combination in three dimensions.** At depth 3, half the time, au − bv in space, slot by slot, and leaving the third slot unfinished is a named trap.
- **📏 Scalar Multiplication in three dimensions.** At depth 3, half the time, the scalar reaches three slots, and leaving the third unscaled is a named trap.
- **➕ Vector Addition in three dimensions.** At depth 3, half the time, two arrows in space: three slots added, and stopping after two is a named trap.
- **🏅 The best run of clean reads, on the sitting's tally.** Beside the clean reads, the longest run of them in a row this sitting.
- **🧊 Matrix × Vector in three dimensions.** At depth 3, half the time, a 3×3 matrix on a vector in space: three rows dotted with it, and working only two is a named trap.
- **💔 A run of clean reads, ended.** A run of two or more broken by a fight's weak point is said on its card, with what the next clean read starts again from.
- **🌗 Scalar Projection in three dimensions.** At depth 3, half the time, the shadow falls in space: three products over Pythagoras twice, and dividing by the plane's length alone is a named trap.
- **✖️ Dot Product in three dimensions.** At depth 3, half the time, the arrows have three slots: three products added, and stopping after two is a named trap.
- **📐 Vector Length in three dimensions.** At depth 3, half the time, the arrow has three components: Pythagoras twice, and leaving the third out is a named trap.
- **🧮 Eigenvalues off the diagonal.** At depth 3, half the time, the matrix is not triangular: its eigenvalues come from λ² − (trace)λ + det = 0, with a three-step ladder, and reading them off the diagonal is a named trap.
- **🎉 Cheers for clean reads and trap-wise.** A run of three clean reads and more, and every trap-wise purse, get a banner of their own.
- **🪤 Saw it coming.** A right answer in a fight with an old trap on offer, one that caught you before, strikes a quarter harder.
- **🎆 Fireworks for the new year.** On 31 December and 1 January the feast's snow gives way to fireworks over every realm's fights.
- **🔍 Scout the traps too.** Scouting a foe's weak point lists the traps that topic sets, under its rule.
- **🗣️ It noticed.** Walk past an old trap in a fight and the foe says so, every kind in its own voice ("You won't fall for that twice, eh?").
- **🔍 Name the slip, a new rule drill.** A riddle, a squire's wrong answer, and the slips its wrong answers come from: which slip made that answer? The reveal gives the answer and its working.
- **🎯 A run of clean reads.** Read a foe's weak point clean fight after fight and the purse grows, 🪙 15, 20, 25 and up to 30, said on the victory card; a missed weak point ends the run.
- **🎯 The next clean read, foretold.** The map card names the next foe's weak point and what reading it clean pays now, with the run so far.
- **🪤 Trap-wise.** Every third old trap walked past in a sitting pays 🪙 10: not falling for the same thing twice is worth gold.
- **🪤 Trap-wise, foretold.** The sitting's tally says how many more old traps walked past bring the next 🪙 10.
- **🔁 Your slips, a tap from the map.** The map card offers a drill of the topics a slip caught you on this sitting.
- **🪤 A drill counts its traps.** Leaving a drill says how many old traps were walked past in it; the drill of your own slips says they were yours.
- **🗣️ Each foe its own cry.** Two foes of one kind quote different cries on their Bestiary pages.
- **🎯 Clean reads, counted in the Bestiary.** Its head says how many of the beaten foes' weak points are read clean this sitting.
- **🎯 Read clean, in the Bestiary.** A foe whose weak point you read clean this sitting is marked so on its Bestiary page, with how many times.
- **🔍 Your slips this fight, named.** The victory card and the fall card fold every slip of the fight into one list, each in its own words under its topic, to read back while they are still yours.
- **🔗 No bracket left alone.** A Linear Approximation riddle no longer breaks a line between its opening bracket and the number inside.
- **🪤 Old traps on the victory card.** The victory card and the fall card say how many old traps were on offer and walked past in that fight.
- **🪤 Old traps walked past, counted.** The map's tally of the sitting counts each time a slip that caught you before was on offer again and you walked past it.
- **🔁 Drill your slips.** The Training Grounds offer a drill of just the topics a slip caught you on this sitting, worst first, each with its count.
- **🖼️ The arena never goes blank.** A frame that breaks no longer leaves the arena an empty box for the rest of the fight: it is painted plain and says what broke, and the next good frame draws as ever.
- **🤺 A fight's news keeps off the riddle.** A Riposte or a gold moon notice sits on the arena while it is in view, and slim at the very top of the screen once the fight is scrolled to its riddle.
- **🎯 Clean reads, counted.** The map's tally of the sitting counts its clean reads of a foe's weak point.
- **🗣️ Back for your gold.** A campaign foe that felled you and still holds your gold opens the rematch by saying so,
  every kind in its own voice ("You again? I kept your gold warm.").
- **🗣️ It knows it was scouted.** A foe you scouted first opens by noticing ("You've counted my scales, I see.").
- **🗣️ Your gold, given back.** Beaten in a rematch, a foe that held your gold gives it back with its last words.
- **🗣️ A foe outgrown cowers.** A campaign foe you would fell in two plain blows or fewer cowers as the fight opens;
  a boss never does.
- **📝 Every wrong answer names its slip.** Twenty-two more topics had one wrong answer with no reason to give: vector
  sums, scaling and combinations, lengths, matrix-vector and matrix products, 2×2 systems, inverses, cross products,
  scalar projections, eigenvalues, the power, trig, product and chain rules, second derivatives, e to the kx, limits at
  infinity, the integral of a power, substitution, trig integrals and the area under x². Each is a named slip now, and
  verify holds every topic to it: no wrong answer anywhere in the game without its reason.
- **🎯 Drill the weak point that got past you.** When a foe's weak point came up and every answer on it missed, the
  tally offers "Drill it ▸", which opens a drill on it in the yard.
- **🎯 The weak point on the fall card.** A fall now tallies the foe's weak point too, with the drill when it got past.
- **🗣️ A foe cries out at its weak point.** The first time a fight strikes a foe's weak point, the foe cries out
  about it in its own voice ("Not the length! Never the length!"), every kind of foe and every boss with lines of
  its own; after that it reels as before.
- **🗣️ And sighs at a miss on it.** A miss on the weak point brings the foe's relief instead of a gloat, once a fight.
- **📖 The Bestiary quotes the cry.** A beaten foe's page quotes what it cries when struck there.
- **🎯 A clean read.** A foe's weak point answered right every time it came up in a fight won pays 🪙 15, said on the
  victory card's tally; a miss on it in the fight forfeits it.
- **🔍 The scout says when.** The scout's page says the foe will ask its weak point by its second riddle.
- **⚖️ The ratio test weighs cⁿ/nⁿ.** At depth 2 about one series in four is cⁿ/nⁿ, whose bottom's base grows too, so
  L = 0. The wrong answers treat nⁿ like a fixed power of n (L = c), see nⁿ⁺¹ and nⁿ as nearly alike (L = 1), turn
  the ratio over, or read it backwards.
- **🎯 The weak point, prepared.** When the foe was scouted first, the victory card's tally says the hits on its weak
  point landed ×2.
- **🎯 The Bestiary says when.** A beaten foe's page names its weak point and that it is asked by its second riddle.
- **❄️ The feast's eve.** On 31 December the map card says tomorrow, the feast's last day, brings two draughts.
- **⟳ Brought back in a fight.** Only the yard paid for bringing a fading topic back. Now a right answer in any fight
  that brings a fading topic back pays the same 🪙 10, said at once ("⟳ Dot Product is back, brought back in the
  fight. 🪙 +10"); a miss pays nothing.
- **⟳ Brought back, on the cards.** The victory card and the fall card list the topics a fight brought back and
  what they paid.
- **⟳ The Fading card says so.** Under the fading topics, the map's Fading card says a fight brings one back too and
  pays the same.
- **⚖️ The ratio test's limit of the terms.** A geometric series' wrong answers now include the limit of the terms
  read as L: 0 where they fall away, ∞ where they grow, as if the test weighed the terms instead of their ratio.
- **🎯 A foe's weak point always comes up.** The draw is weighted by what the knight knows, so a fight could pass
  without its weak point ever being asked, and the Bestiary then named a topic the fight never tested. Now a
  campaign foe asks it by the second riddle at the latest; an elite keeps its own rules.
- **🎯 The weak point, tallied.** The victory card says how many times the foe's weak point was struck, or that it
  came up and got past you and is worth a drill.
- **🎯 The practise chip names the weak point.** The map's practise chip offers the next foe's weak point first
  when it is shaky, and says so; another topic of its realm is one the foe "may ask", not one it asks.
- **🛡️ The Shield Wall's own words.** A right angle riddle's strike raises the Shield Wall, braces shields and
  closes the wall, instead of borrowing the Paired Duels' duels and rally.
- **⟳ The fading purse, earned.** The title, the map's Fading card and the yard's button say the gold for bringing
  a fading topic back is earned ("earn 🪙 10 each"), so it no longer reads as a price.
- **⚖️ The ratio test weighs (n!)²/(2n)!.** At depth 3 about one series in five is the central binomial one, (n!)²/(2n)!
  or turned over, where the top gains (n + 1)² a step and the bottom two factors, (2n + 1)(2n + 2), so L settles
  at a quarter (or 4). The wrong answers count one factor of (2n)! a step, leave (n!)² unsquared, turn the ratio
  over, read it backwards, or treat the factorials like powers of n; the Ratio Scales strike says why.
- **⚖️ Row Reduction's wrong row.** In a 3×3, a wrong answer now takes k times the other row away instead of R₁,
  the row with the pivot on top.
- **❄️ The feast's last day.** On 1 January, the last day of the midwinter feast, the first victory of each sitting
  brings two 🧪 Healing Draughts, the last of the feast table, and the map card and the road ahead say so.
- **❄️ The feast table, counted down.** The midwinter gift on the victory card says how many more days the feast
  table is laid, or that the feast ends tonight.
- **❄️ A word from Maren for every feast day.** Thirteen notes now, one for each day of the feast in turn: the
  long tables out on the first day, the longest night on the 21st, the bells at midwinter, the last night of the
  old year, and the new year's two draughts.
- **❄️ The feast card keeps count.** Once a sitting's first victory is won, the map card says that sitting's draught is
  already in the pack and the next sitting brings another, instead of promising it again.
- **⚖️ Row Reduction clears the middle row too.** At depth 3, half the systems ask for R₂ → R₂ − kR₁ rather than
  R₃, so the step is read off whichever row stands under the pivot.
- **❄️ The midwinter draught, foretold.** In the feast, a sitting's first fight shows on the map card's road ahead:
  "After your next victory: … · ❄️ a midwinter draught from the feast table".
- **⚖️ The ratio test meets L = 1.** At depth 3 a third of the series are p-series, 1/nᵖ, where the ratio tends to
  exactly 1 and the right answer is that the test says nothing. The wrong answers read a verdict into L = 1,
  take the limit of the terms instead of their ratio, or compare only the first two terms; the Ratio Scales
  strike balances and says another test must decide.
- **❄️ The midwinter feast.** From 20 December to 1 January, by the knight's own clock, the first victory of
  each sitting brings a gift from the feast table, a 🧪 Healing Draught, said on the victory card, and the map's
  hero card says the feast is on and how many days it has to go. With the gift comes a word from Maren
  in Linden Ford, a different one from day to day. Snow falls over every realm's fights while it lasts.
  It is worked out from the date, so nothing new is saved.
- **⚖️ The row operation, named.** Row Reduction's working now ends on the operation itself, written the way
  a teacher writes it, "R₂ → R₂ − 4R₁", or with a plus where k is below 0, and says what it leaves: a 0 under
  the pivot and a system one unknown smaller.
- **⚖️ The Ratio Test, a new fight topic.** The ninety-first topic: a series, and the limit of each term over
  the one before, then what that limit says. A power of n beside a geometric part tends to ratio 1 and
  leaves L to the powers; at depth 3, n! gains n + 1 each step and outgrows any power. The wrong answers
  are the usual slips: the ratio turned over, the test read backwards, letting nᵖ decide, keeping only
  the top or only the bottom power, or treating n! like a power. It ends in a new knight skill, the
  ⚖️ Ratio Scales, is fought in the realm with geometric series, and links to the Geometric Series
  Workshop.
- **⚖️ Row Reduction, a new fight topic.** The ninetieth topic: an augmented matrix, and the one step every
  elimination is made of. Find k from the pivot and the entry under it, then work the whole new row,
  the right-hand side too. Wrong rows are the usual slips: adding instead of taking away, leaving the
  number after the bar alone, clearing only the first entry, or taking row 1 away once whatever k is. A
  2×2 system ends in the Matched Ranks strike, carried to its whole solution; at depth 3 it is a 3×3
  system. Fought in the Eigen Citadel, filed under Matrices, and linked to the Elimination Workshop.
- **✉️ The letter from home, foretold.** The map card's road ahead says when the next victory brings a letter
  from Maren, and names what the forger pays: half that victory's gold, said on the victory card too.
- **🌕 What a win really pays.** The map card's "A win pays" now counts a gold moon over the next foe's
  realm and the weekend fair, and names what raised it: "🪙 33, with the gold moon and the fair".
- **🛣️ The road ahead.** The map's card now names who waits at the roadside after your next victory
  this sitting: a sphinx, a forger, a peddler, a dicer, or the juggler with a milestone's sure chest, so
  every fight has something on its far side. A stranger is named only where the realm gives them
  something to bring.
- **🔥 The hearth.** Your day streak now pays: the first campaign victory of each sitting pays a tenth more
  gold for every day in a row you have come back, up to seven tenths at a week. The victory card says what it
  paid and the title says what tomorrow would pay. It reads the streak the game already keeps.
- **✉️ Letters from home.** Every tenth victory, a letter comes from Maren, who taught you your sums in
  Linden Ford: news from the village and a little of what mathematics has done there, with a Healing Draught
  tucked inside. Eight in all, kept on the Saga page with the victory at which the next arrives.
- **👑 The herald.** A realm's boss arrives announced: its name across the screen in its own colour, and
  under it a line of its own mathematics, the Vector Wyrm's coils that point every way and add up to nowhere
  or the Eigen Dragon's fire that runs along its own lines and no others, so the fight that ends a realm opens
  like one and the line is a hint of how to beat it. Campaign bosses only; nothing is saved.
- **🗡️ The reckoning.** Under every open fight on the map, two numbers worked from the ones above them:
  how many plain blows of your weapon fell the foe (its health over your blade's blow, rounded up) and how many
  of its blows would fell you as you stand (your health over its blow through your armour). Hover or hold to see
  the sum. A streak, speed and criticals make a fight shorter; the line turns red when you would fall first,
  which is the cue to rest or buy a better blade. The victory card's next fight on the road carries the same
  line. Nothing is saved.
- **⚔️ Arms on show.** The knight in the fight wears what you bought. Every blade is drawn its own length and
  steel, from the rusted trainer's short brown stub to the long gold of the Gradient Ascendant, and every armour
  its own plate, from the tunic's plain cloth to the Summit Regalia's gold, so a new blade or a new suit is seen
  at once in every fight. From a streak of five right answers the blade burns, hotter at six and seven, and a
  miss puts the fire out. The Smithy shows every blade and every armour as the fight will draw it, so what a
  purchase looks like is seen before it is bought.
- **🙌 A victory pose.** A won fight ends with the knight lifting the blade overhead and hopping for joy until
  the victory card comes up.
- **🩸 Scars.** A foe wears its wounds. Each quarter of its health lost opens a crack across it, one, then
  two, then three, so how near it is to falling reads off the foe itself as well as off its bar. In its last
  quarter it reels on its feet as well.
- **🛡️ The level bar.** Under the gold and experience a win pays, the victory card shows the way to the next
  level: a bar that fills from where you stood before the fight to where you stand now, and how much more it takes.
- **📖 A new page.** A foe you have not yet beaten is marked ✨ New on its nameplate. The first time it falls, the victory card opens its page in the Bestiary there and
  then: its likeness, its line of lore, where its weak point lies, and how many of the realms' foes the book now holds. Every eighth page filled, the
  Order pays a purse (60, 150 and 250 gold, and 500 for the whole book).
- **🏆 Spoils at a glance.** The victory card leads with what you won: the gold, the experience and any find as
  chips at the top, on a phone's first screen. Every bonus the win earned sits under them in one tidy list with its
  count; a big win shows the first three and folds the rest behind a line that opens them in place.
- **🗺️ A tidier map.** A closed realm on the map names its first three topics and says how many more, so the
  realms ahead no longer fill the screen with small print; open one and it names them all.
- **🪧 A nameplate that fits.** A foe's nameplate (crown, elite title, greedy and heroic marks, pips, phase) wraps
  within its own half of the bars on a phone, and the foe's health beside it stays whole and on the screen.
- **⚖️ A Smithy that compares.** Each blade and coat in the Smithy says what it would do beside what is
  worn: "+7 damage, +2% crit over your Vector Saber" in green, or "6 less damage, 2% less crit than your
  Vector Saber" for going back to an old one. The list runs only to the next two pieces out of reach; the
  dearer ones wait behind a fold that says how many and how dear ("＋ 3 dearer blades, up to 🪙 5200").
  Nothing new is saved.
- **🕸️ A shorter skills list.** Gear shows the skills carried and any with a use; the ones with no use yet
  wait behind one line that counts them ("＋ 7 more skills with no uses yet") and opens in place, where any of
  them can still be carried. A count of one topic now reads "1 needs work". Nothing new is saved.
- **🏅 Titles show the way.** A locked title said what it asked for and nothing of how far off it was: "Solve 250
  riddles" read the same at 3 as at 249. Every title that can be counted now says where the knight stands
  ("40/250", "9/15", or a realm's share cleared), and the one nearest to earning gets a dashed gold edge, so the
  next title is always in sight. Read from what the save already holds; nothing new is saved.
- **👹 A shorter Bestiary.** A realm not yet entered took four full rows of "???" on a phone, and every beaten foe
  repeated its realm's whole list of topics. Now the foes still in the dark stand small, side by side, over one line
  that counts them ("three foes wait in Matrix Marches, the boss among them"), and a realm's topics are said once under
  its name. A new knight's Bestiary is a page of shadows, not thirty-two rows of them.
- **🔒 A shorter map.** Under the road, every realm kept a heading of its own, so a new knight scrolled past six
  headings for realms they could not yet enter, each already a dark stone on the road above. Now the realm being
  worked through and the next to open keep their headings, and the ones past those wait behind one line that counts
  and names them ("＋ 6 more sealed realms, Integral Abyss to Gradient Summit"). It opens in place and stays open
  for the sitting, and tapping a sealed stone on the road opens it on the way to that realm.
- **🗺️ A shorter road.** The campaign's road set its stones far apart, so on a phone it filled most of the screen
  by itself. Neighbouring stones sit on opposite sides, so only a label's lines and the glowing stone need the room;
  they now sit closer, and the road is about a quarter shorter, with no label or stone touching another.
- **✓ Beaten fights take one short row.** In the realm being worked through, every fight already won kept its full
  card on the map, with its health, strike, gold and reckoning of blows, so three of them stood between the realm's
  heading and the fight still to come. A won fight now takes one short row with its name, its best grade and its
  gold, still a tap away; the fight still to come keeps its card, a few rows under the heading.
- **🧭 One row of ways home.** A victory card with a next fight waiting ended in four full-width buttons under
  the fight: To the map, a rival's duel, a heroic rematch, then Fight again beside the Smithy. The quiet ways out
  now share one row of three at the very foot of the card ("🗺️ Map", "↻ Again", "🏪 Smithy"), so the next fight
  and the offers stand alone above them. With no next fight the map is still the gold "Onward". Nothing new is saved.
- **🧪 Empty items take a small chip.** In a fight, a Draught, an Insight or a Rune with none left still spelled its
  whole name in the skill bar ("🔥 Rune ×0"), so three empty items filled a row of a phone's fight. An empty one now
  shrinks to its icon and its nought ("🔥 ×0"), greyed as before; its full name is still read out and shown on a long
  press, and an item in hand keeps its name. Nothing new is saved.
- **💡 The nudge and the working share a row.** Under a question, "Nudge me" and "Show me the working" took a
  full-width line each. Offered together they now sit side by side, each with its price in small print under it
  ("a step, half the strike", "the strike, not blood"); after a nudge, the working takes the full
  line again. Nothing new is saved.
- **⟳ A shorter Fading line.** The map's Fading card gives what the deepest slip fell from and only where the next two stand now; its tag already counts them all, so the line no longer ends "and 11 more" and stops at two lines on a phone.
- **🗺️ The road folds the sealed realms too.** Under the map's fold of sealed realms, the campaign road still drew
  every realm as a stone of its own, six dark stones on a new knight's phone. The road now stops at the next realm
  to open and ends in one dashed stone that counts and names the rest ("＋6 · 6 more sealed, Cliffs of Change to
  Gradient Summit"); tapping it opens the fold at the first of them. One sealed realm alone keeps its own stone, and
  with every realm open the road is whole. Nothing new is saved.
- **🪨 Every material says where it is found.** The Keep's row of ore, essence, herbs and pages names under each count the place that drops it, locked while that place is still sealed (essence points at the chests until the Sanctum opens). Hold a chip for what opens a sealed place.
- **🧺 Every haul says what it is for.** The seam, the thicket, the lock and the copy each end under their "+4 herbs" with the line the Keep's own door shows for the room that spends it: "🌿 Apothecary: 10 more herbs for a course of draughts", or in green when something can be made now. A goal named with an article reads in lower case mid-sentence ("for a batch of lockpicks").
- **📜 Every bounty says where it is earned.** Each of the three bounties on the map names, under its goal, where to go for it: the next fight for a win, a streak, a crit or a run of riddles ("⚔️ The Determinant Golem ▸"), and for a topic the first reached realm that asks it ("⚔️ in the Vale of Vectors ▸"), or the Deep when no realm you can reach asks it. A tap, or Enter, starts that fight.
- **📜 A bounty is felt in the fight.** A riddle on the topic a bounty is counting carries a small mark beside its name, "📜 2/6", and "📜 last one · 🪙 108" in gold when a right answer would claim it. A bounty already met, or a topic with none, shows nothing, and a rite's steps are left clear.
- **📜 A paid bounty says what it was for.** The banner that pays a bounty mid-fight names it ("Solve 5 riddles · +35 gold", or "2 bounties · +212 gold"), and it is never pushed out of the callout queue: when callouts crowd in, the stale ones are dropped first and the bounty's banner waits its turn.
- **🎲 Swap a bounty you do not fancy.** An untouched bounty on the map carries a small "🎲 30" button: tapping it swaps the bounty for one of another kind, for 15% of its purse, in fives, and says what came instead. A bounty with progress cannot be swapped, and the tap does not also start the fight the row points at. Gold buys the convenience, never the progress.
- **🎯 The quarry says what today is worth.** Today's quarry card on the map reads "🪙 46 for a win today, not the usual 21", the usual purse being the very share a rematch pays, in place of "pays its full gold, as the first did".
- **🥋 The next unlock reads true against a tunic.** A knight still in the Peasant Tunic read the Leather Jerkin as "against your Peasant Tunic's 0 and +0"; it now reads "blocks 2 a blow, +10 health, and your Peasant Tunic gives neither", and plate set against plate that gives something still names its numbers.
- **💬 Toasts stop covering the buttons in a fight.** A toast sat at the foot of the phone, over Ward and Insight, and took the tap meant for them; two at once (an omen and a greeting open most fights) sat one on the other. Toasts now stand in one column that lets every tap through, three in sight at most, and in a fight they hang over the scene under the health bars, clear of the question and its answers.
- **🔥 Bringing back what was fading pays.** Review is ground already won, and nothing paid for it, so the Fading card was the one card on the map with no reason to tap. It now says "🪙 10 each", and the right answer in the yard that brings a topic back pays 🪙 10, with 🪙 25 more for the last one. A miss pays nothing; a topic fades again only once its review day has passed and it has slipped, so it cannot be farmed.
- **🪧 The yard says what pays there.** The Training Grounds said "No damage taken, no gold earned — just repetitions" even once bringing a fading topic back paid. The sign now reads "No damage taken and no gold earned, except 🪙 10 for each fading topic you bring back", and the "Bring back what's fading" button carries a "🪙 10 each" tag.
- **📖 A slipped topic is not a first meeting.** A topic met before and slipped to the bottom rung of the lesson ladder is taught again under a card headed "Back to the rule", but its tag still read "first meeting", beside "⟳ review" in the fading drill. The tag now reads "back to the rule"; a topic never met is still a first meeting.
- **🗡️ The Daily Skirmish pays its first run.** The daily paid nothing, so past a first look it was a score with nothing to spend. The first run finished each day now pays a gold coin for every 20 points it scored ("🪙 +62 for today's first run"), and the map card says "the first run today pays 🪙" until it is taken. A second run that day pays nothing, so a run is never replayed for gold.
- **🎯 Practise what the next fight asks.** The map card's practise chip offered the weakest topic anywhere, so a knight about to enter the Matrix Marches could be sent to drill vectors. It now offers the shakiest topic the next realm draws its riddles from, when one is below steady, and names the foe that asks it ("🎯 Practise Matrix × Vector · Rank-One Skeleton asks it"); otherwise the weakest topic anywhere, as before.
- **🎯 Drill what slipped.** A fall showed what the fight taught and said to study the Tome, but practising the topics it knocked down meant finding each one in the yard. The fall screen now has one button, "🎯 Drill what slipped · Dot Product" (or "· 2 topics"), that drills exactly those, biggest fall first. It shows only when something slipped.
- **🎯 The yard says what a drill did.** Leaving the yard went straight back to its list, so a drill ended with no word of what it had done. Leaving now says how many were right and the topic that moved most, as the fight's card counts a move ("🎯 That drill: 6 of 8 right · Dot Product 41% → 58%", green up and red down). It is said once, and not at all when nothing was answered.
- **💀 A fall says how close it was.** A fall said the foe stood over your shield, and nothing of how near it had come to falling first. It now says what the foe had left, with its bar, and a quarter or less is said as a near thing, in gold ("So close: Meadow Slime had only ❤️ 12 of 52 left."), because a knight who sees the foe was nearly down walks back in.
- **📚 A fall in the Deep says what the descent taught.** A fall in the Deep named what slipped in the last fight, and nothing of the five or ten fights before it. Each fight of a descent is now folded in as it ends, and the fall's card names the four topics the whole descent moved most, from where they started to where they stand ("📚 This descent moved: Dot Product 40% → 62%"), green for up and red for down, so a lost descent still shows what it taught.
- **📚 Walking out of the Deep says what it taught too.** Only a fall named what a descent had moved; a knight who banked and walked out heard only the gold. The walk-out toast now ends on the topic the descent moved most ("📚 Dot Product 40% → 62%."), a fight fled midway counts toward it, and a descent cleared to the bottom names the four on its card, as a fall does.
- **✨ The Deep names a clean stretch.** A descent counted gold and depth but never how well it was answered. From the second fight running with every answer right, the fork says so ("✨ 3 fights running with every answer right"), so pressing on is weighed against breaking it; a miss or a lost fight ends the stretch, rooms with no fight leave it standing, and the card at the end of the descent, fallen or cleared, names the cleanest stretch it had, and so does the toast for walking out ("✨ Cleanest stretch: 3 fights with every answer right."). Nothing is saved.
- **🎒 The fork says what the room added.** A cleared room's card in a descent gave the gold and experience carried, a running total, so a rich room and a thin one looked alike. Each total now has the room's own take beside it, in green ("🎒 120 gold carried +34 this room"), and a room that added nothing says nothing.
- **❤️ The fork says what the room took.** The same card gave the health left, but not how much the room had cost, so a fight that nearly ended the descent read like one that grazed you. The health line now has the room's cost beside it, in red ("❤️ 28/60 −12 this room"), counted from the health the knight walked in with; a room that took nothing, or left the knight healthier, says nothing.
- **🏆 The richest room.** A descent never said which room paid best, so a big chest and a thin one were forgotten alike by the next fork. A room that out-pays every room before it in the descent is marked on the fork, "🏆 richest room yet" beside its take (the first room to pay beats nothing, so it is not marked), and walking out names the richest: "🏆 Richest room: +25 gold at depth 2." Kept on the descent, so nothing is saved.
- **🪙 The Smithy says what the purse reaches.** Every price in the Smithy was a gold button, whether the knight could pay it or not, and a tap on one out of reach said only "Not enough gold". A price in reach is still gold; one out of reach is plain and says how far short, on a line of its own ("🪙 520 · 140 short"), and a tap on it says the same.
- **📱 The ways out of a fall, side by side.** A fall ended in a stack of full-width buttons, and with a rest, a retry and a drill above them the Tome and the map were pushed down a phone's screen. They now share one row at the foot, as the victory card's ways out do.
- **🏟️ The Arena says what it takes to beat your best.** A run told you its best wave only in small print, and its end cheered a run that merely tied the best as a new record. Now each cleared wave says how many more beat the best the run began with ("3 more waves to beat your best of 10."), and says it in green the moment you pass it. The end judges the run against that same best: a record only past it, otherwise how far short, or level.
- **⛏️ A descent keeps score against your best bank.** Only a bank proves ground, yet a fall said how deep it went and nothing about whether that mattered, and a bank that went further than ever before got the same toast as a shallow one. Now a fall says whether it went past the furthest you have banked from in that setting ("Depth 9 is further than you have ever banked here (your best is 6), but only a bank counts.") or how far short it fell, and a bank that sets a new best says so. On a phone the stack of buttons under a fall is a row shorter: the shop and the map share one.
- **🚪 Walking out of the Arena says how the run stood.** Retiring keeps every wave cleared, yet its toast gave only the wave and the gold, so a knight one wave from a new best walked out without knowing. Now it sets the run against the best it began with: "🏅 A new best, past your 5.", "Level with your best." or "2 short of your best of 5."
- **📈 Each yard answer says what it did.** The yard said whether an answer was right and why, and nothing of what it had done to the topic. Now each answer says the topic's mastery before and after, under the verdict ("📈 Dot Product 41% → 47%"), green when it rose, red when it fell, and "holds at" when the move is too small to show. A topic brought back from fading already says where it stands, so it is not said twice.
- **🏅 A wave reached for the first time pays.** The Arena paid each wave its foe's purse and nothing for going further than ever before. Now a wave past the deepest you have ever cleared pays once, on top: 5 gold for every wave of its number, said on the cleared card ("🏅 First time this deep: +20 gold"). A wave already cleared pays nothing extra, so it rewards going deeper and cannot be farmed.
- **⛏️ New ground pays.** A bank past your best in a setting proved new ground and paid only its haul. Now it pays once more, 4 gold for every room past the old best (banking at depth 4 with a best of 2 pays for rooms 3 and 4: 28 gold), and the bank's toast says so. A shallower bank and a fall pay nothing extra, so each room pays once in a knight's life.
- **🗺️ The title says what is next.** Continue as a knight said nothing of where it led. Now the panel under the level names the next foe on the road and its realm (a champion crowned with 👑), and once every foe has fallen it says so in gold. An unfinished descent keeps its own panel.
- **🔥 A run in the yard.** The yard's score line counted right and wrong and nothing more. Now, from two right in a row, it counts the run too ("🔥 3 in a row"), a miss ends it, and leaving a drill keeps the best run in its summary once it reached three.
- **⟳ The title offers what is fading.** A knight coming back after days away was sent straight to the map, where the Fading card waited further down. Now the title's panel offers it first ("⟳ 3 topics are fading · 🪙 10 each to bring back"), naming the topic when there is one, and one press starts the drill in the yard. Nothing fading, nothing shown.
- **🏰 The title is fresh when you come back to it.** The title was drawn when the game opened and when a knight was picked, so coming back to it from the map could show an hour-old level, purse, next foe and fading drill. It is drawn each time it is shown.
- **✓ Each strand is a set to finish.** A strand in the yard with nothing needing work said only how many topics it held. Now it counts how much of it is solid ("3 of 11 solid"), and once every topic is, says "✓ all solid" in green. Weak work still comes first, and a topic that slips comes off the count.
- **🚪 The Arena says what is behind the gate.** A cleared wave offered the next one blind. Now its card names the next foe, its health, about what one of its hits costs you (in red when two would fell you) and whether a boon or the crowd's poultice follows it, so going on or walking out is a choice made knowing what comes. The foe said is the foe fought.
- **⭐ What an S still pays.** A foe's first S pays its gold again, but the map said so nowhere. Now a won fight's row, under its gold, says what its first S pays ("⭐ S +52") until it is beaten at S, so the top grade is a reason to go back.
- **📖 The knight card counts what is being learnt.** The title's knight card said "0 topics solid" to a knight with twenty topics under way, which read as nothing done. Now, until a topic is solid, it counts the topics being learnt ("25 topics learning"), a knight who has met none says so, and once one is solid it counts those.
- **👹 A Bestiary page says its best grade.** A beaten foe's page in the Bestiary showed its numbers and a Fight again button, with no reason to press it. Now each page says the best grade won on that foe and, short of S, what the first S still pays in gold, so the Bestiary is a list of fights worth going back for. A foe beaten before grades were kept says that its next win sets one.
- **⭐ The Bestiary adds up what S still pays.** Each page said what its own S would pay, but nothing said what the whole book was worth. Now one line under the Bestiary's count adds up the gold the first S still pays across every foe beaten short of S, or says that every foe beaten is already at S.
- **⚔️ The Bestiary offers the S nearest to hand.** The purse said what S still paid, but finding a foe worth going back for meant scrolling every page. Now one button under the purse starts the fight for the S nearest to hand: the foe beaten at the best grade short of S, the richest of those first.
- **⟳ Drill it again.** Leaving a drill said how it went, but going again meant opening its strand and finding the topic. Now a button under the drill's summary starts the same drill again in one tap, so a good run can be pushed on and a bad one tried again.
- **📜 A bounty one short of paying says so.** The map's bounties all read as counts, so the one a single win or answer from its purse looked like the rest. Now a bounty one short of paying says "· 1 to go" in gold beside its count, so the purse nearest to hand stands out.
- **🧭 The workshop index counts what is solid.** The Tome's index of workshops coloured each chip green when every topic it covers was solid, but a knight had to count the greens. Now one line under it says how many workshops are solid of how many, and how many have a topic to work on, so the set reads as one thing to finish.
- **⭐ A realm counts its foes at S.** A realm with every foe beaten at S wears a crown on the map, but until then its heading said nothing of how close it was. Now, on the way, the heading counts the foes already at S ("⭐2"), so the crown is a set being filled.
- **🔍 Scout a foe from the Bestiary.** Scouting a foe's weak point, its rule and one question on it, was offered only on the victory card for the next foe. Now every beaten foe's page in the Bestiary offers it too, so a knight going back for an S can study first and fight prepared, with strikes on the weak point landing twice as hard.
- **📍 Jump to a realm in the Bestiary.** Eight realms make the Bestiary a long scroll on a phone. Now a row of small numbered stops under its count, one per realm in that realm's colour with how much of it is beaten, jumps straight to that realm's page; a realm beaten through is filled in, and the realm where the next fight waits carries a ⚔️.
- **⚔️ The road to the next chapter.** The Saga's next unread chapter used to say only which boss tells it. Now it carries the fight that leads there: the first foe still standing in that realm, with how many stand between it and the boss, and once the road reaches it, the boss itself, a tap away.
- **🔦 The next one into the light.** The Bestiary's shadows show what is still unknown. Now the next foe on the knight's road is ringed among them, and a button under the shadows fights it, its name still hidden until it is beaten.
- **⭐ The level bar says what it is.** The thin bar in the bar along the top was a level's progress with nothing to say so. Tapped, it now says how much XP the next level needs and that it adds 18 to the knight's health, and a screen reader hears the same.
- **🎒 The satchel names itself.** The Gear screen showed what the knight carried as a row of icons and counts with nothing to say what each was. Each item now names itself and its count, one with none left is dimmed, and a tap says what it does.
- **📖 The next purse ahead.** Every eighth Bestiary page filled, the Order pays a purse, and that used to arrive as a surprise. Now the Bestiary says under its count how many more pages until the next purse and what it pays, and a new page's card says the same when it pays none itself.
- **🪙 How far off the next unlock is.** Under the bounties, the bar towards the next blade or plate read only a fraction like 10/60. Now a line under it says how much gold is still missing and what the next fight on the road pays towards it, naming the foe, and says so outright when one win would cover it.
- **⭐ What the next fight pays.** The hero card on the map named the next foe, its health and its blows, but not what beating it was worth. Now it says what a win pays in gold and experience, and when that experience is enough for the next level, it names the level.
- **⟳ The next to fade.** With nothing fading, the map said nothing, so a knight who had just brought every topic back had no idea when there would be more to review. Now one quiet line names the topic that will slip first and roughly when, worked out from the same forgetting curve the Fading card uses.
- **⚒️ The next upgrade, on the Gear screen.** The Gear screen showed the blade and plate worn and nothing of what would beat them. Now a line under them names the next upgrade at the Smithy, how much gold is still missing, or once it can be paid for what it does against what is worn, and a tap goes to the Smithy.
- **🌱 Meet something new.** Every drill in the Training Grounds was for ground already walked, so a knight who wanted to get ahead of the campaign had to know which strand came next. Now the yard offers the first topic never met, in the order the realms ask them, and names the realm that first asks it. The drill teaches it the way a fight would, rule first.
- **🔥 A streak to beat.** The victory card said how long the fight's run of right answers was and nothing more, so a long run counted for nothing once the next fight began. Now, past the first win of a sitting, it says whether that run is a new best this sitting, or names the best to beat. Matching the best is not a new one, and fights outside the campaign are left out of it.
- **🔥 The streak card says it once.** The title's streak card said "come back tomorrow" in its line and again in the tip under it, which says what tomorrow's first win will pay. Now the line gives way wherever the tip already says it, and a first day still reads "A streak begins."
- **🗡️ The daily purse is a number.** The Daily Skirmish card on the map said "the first run today pays 🪙" with no number after the coin. Now it says the rate, a coin for every 20 points, and, once the knight has a best score, what that best would pay today.
- **⛏️ The Deep has a mark to beat.** The Deep's card on the map read "Scaling rooms · press-on / leave · your haul is at risk" to every knight. Now a knight who has banked there reads their best bank and what the next room past it pays once banked ("Your best bank: depth 4 · new ground pays from 🪙 20 a room"), and a knight with no bank reads the rule in plain words.
- **🗝️ The cellar steps aside.** A knight who skipped the quartermaster's cellar found it first on the map for good, above the Daily Skirmish and everything else, however far into the campaign. Now a new knight still finds it first, and a knight who has beaten a foe finds it below the places they have opened, named as the rooms they skipped.
- **⚖️ The Smithy says when a piece is a step down.** A blade or coat you do not own that is weaker in every way than the one you wear no longer has a gold "buy this" price. Its price is plain and says "a step down". It still buys on a tap.
- **🔥 The flame says it once.** The map no longer says your day streak twice, in the bar and again on the card under it. The flame in the bar along the top says "5 days running · come back tomorrow to keep it lit" when you tap it or a screen reader reads it.
- **📅 The Training Grounds tells its drills apart.** "Bring back what's fading" and "Review what's due" both wore ⟳, so two buttons in a row looked alike on a phone. The due drill is 📅 now. And a knight with only something fading is no longer told the game has yet to start tracking them.
- **🏰 The way to the Keep reads plainly.** The Smithy's door to the Keep and the lines after a gathering that say where ore, pages and herbs are used read in plain words, with no dash to break on a phone ("Forge · Rune Bench · Apothecary · Scriptorium · Crucible: they take ore, essence, herbs and pages, not gold").
- **🔥 The streak card belongs to the knight shown.** The title's streak card was drawn once, as the game opened, so a knight picked from the hall wore the last knight's streak, and the panel above it said the streak again. It is drawn with the title now, for the knight shown, and is the one place on the title that counts the days.
- **📅 A review is a short set.** After days away, "Review what's due" could take twenty topics and more in one drill, spread so thin that each was met once, if that. It takes the five that have slipped furthest now, and says so when more are due ("21 topics ready to come back · the 5 most slipped first"). Once they come back, the next five are due.
- **🥚 The egg says how near it is.** The egg's count sat only on the streak line in a fight, so a victory said nothing of how close it was to hatching. The victory card now says it ("🥚 The egg stirs: 12 more right answers in a fight hatch a companion for this sitting"), and once hatched, how far the familiar is from grown and mending twice as much.
- **✉️ The next letter is near.** A letter from home comes with every tenth victory, a draught tucked inside, and only the Saga page said when. A victory a win or two short of the next one now says so ("✉️ A letter from home comes with your next victory, a draught tucked inside."), and the victory that brings it shows the letter instead.
- **🔁 Try a fresh one by the fire.** A miss at camp showed the answer and kept the slip for the next camp, so the working just read could not be tried again until another victory. A miss now offers a fresh question on the same slip, for practice: it counts toward the topic, mends nothing, and leaves the slip for the next camp, which still mends. A miss on it offers another.
- **🛡️ Sir Corvin waits on the road.** The rival's offer was a panel of its own under the victory card's way on, below the scout, the wayfarer, the campfire and the rest, past any that were folded away. He now waits on the road with them, first among them and never folded, still below the way on.
- **🎖️ The next sure chest is near.** Every fifth victory of a sitting brings a sure chest, and only the map's tally said where the next one was. A victory one short of it now says so on the victory card ("🎖️ Your next victory this sitting is your 10th: a sure chest, a rare find at the least.").
- **📜 The rule, after a fall.** A fall offered a drill of what slipped and the Tome, and the rule itself waited a workshop away. The topic that fell furthest now keeps its rule and one worked instance on the fall screen, folded under one line ("📜 The rule for the dot product, before you go back in"), so it can be read before walking back in.
- **🔍 Scout the foe that felled you.** A fall offered a rest and a retry against the same foe, and the one way to meet a foe prepared, its weak point studied, came only on a victory card. Now a campaign fall offers it too, under the retry ("🔍 Scout Meadow Slime: study its weak point first"): the same rule, the same question, and the retry is fought prepared.
- **⭐ What an S here still pays.** A win short of S said which mark the next grade wanted and nothing of what the top grade paid. Now, under that line, the grade card says what the foe's first S still pays ("⭐ Your first S on this foe still pays 🪙 …"), until it is won.
- **📜 The rule of a daily miss.** The Daily Skirmish named the topics a run missed and offered a drill, and the rule of each waited elsewhere. Now the first topic missed keeps its rule and a worked instance under the list, folded under one line, as a fall does, so it can be read before running it again.
- **🔥 The war path at stake.** The victory card counted the victories in a row and the fall said the path had ended, but the map, where the next fight is chosen, said nothing. Now the hero card says, under what the fight pays, how many victories run unbroken, what this win adds to the gold, and that a fall ends it.
- **⭐ One right answer from solid.** The training yard offered drills for what was weak, fading or due, and nothing for the quickest win it had. Now a topic short of solid that one right answer would carry over the line gets a button of its own, naming it and how many more are as close, and a tap drills it.
- **🌅 The welcome waiting.** The first victory of a sitting pays double experience and the day streak's gold, and the knight heard of it only on the victory card. Now, until that victory, the map's hero card says what it will pay, under what the fight pays.
- **📅 When the next review comes.** With nothing due, the training yard's review button was simply gone, and the spacing that brings a topic back was nowhere to be seen. Now the yard names the topic that comes back soonest and when: after so many more riddles, answered anywhere, or within so many days, whichever comes first.
- **🔥 The war path in the fight.** The map said what the next win adds and the victory card counted the path, but once a fight began it was out of sight, just when a careless answer could end it. Now, in a campaign fight, the line under the scene counts the victories in a row behind it.
- **🗡️ Blows left.** The foe's health said how much was left but not what that meant in answers. Now a line under it says about how many more right answers fell it, at the streak the next blow lands at, so a near end reads as a reason to keep going and a long one says the fight wants a streak or a better blade. The daily's bar is a mark to beat, so it says nothing there.
- **💪 The comeback in the fight.** A campaign win from a quarter of your health or less pays a quarter more gold, but you heard of it only on the victory card. Now the line under the scene says it the moment it is earned, when it is a reason not to retreat.
- **⭐ One right from solid, in the fight.** The training yard named the topics one right answer from solid, but in a fight the question that would do it looked like any other. Now its header carries a chip, "⭐ one right from solid", so the answer that seals a topic is known as it is asked. A rung of a rite or a lesson's lighter format moves mastery by less, so it never says so there.
- **🏃 The war path on the retreat.** A flight from a live campaign fight ends the war path, and you learned it from the toast after the tap. Now, with a path of two or more behind you, the retreat button says so before you press it: "🏃 Retreat, ending a war path of …".
- **✨ The boon in the fight.** A boon chosen at a level-up waits for your next campaign win, but you saw it only on the victory card. Now the line under the scene names it while you fight: "💰 a fat purse on a win" or "🎁 a lucky find on a win", a reason to finish the fight rather than retreat.
- **⭐ Solid, and when it comes back.** The answer that made a topic solid flashed a MASTERED banner and was gone, and nothing said that solid is kept by coming back to it. Now the verdict says "⭐ Dot Product is solid now" and when the topic returns, after so many riddles or within so many days, the same clocks that bring it back.
- **💔 Misses from falling.** The foe's health says about how many right answers fell it; now, once it is close, the knight's own says how few wrong ones fell them: "💔 2 misses from falling", counting the second wind while it is still to come. It shows at three or fewer, when it is a reason to slow down and think.
- **📖 What a peek costs.** The rule card said "Peeking costs your combo" whether the streak was nine or none, and even when Second Sight had opened it for free. Now it says what is lost: "Peeking costs your streak of 6", that there is no streak to lose just now, or that Second Sight makes this peek free.
- **🪜 A rung climbed.** The pips beside a topic's name filled in silently, so the answer that moved it up the lesson ladder went by unseen. Now the verdict says so, and what the next question on it will ask: "🪜 Dot Product climbs to 🎯 choose: next, you pick the answer from four."
- **⚔️ Revenge in the fight.** A foe that felled you holds the gold you lost, and the map marks it, but in the rematch itself nothing said what was at stake. Now the line under the scene does: "⚔️ 🪙 40 back on a win".
- **↘️ A rung lost.** A miss can drop a topic down the lesson ladder, and the next question on it then came in an easier form with nothing to say why. Now the verdict says it: "↘️ Dot Product steps back to ⚖️ true or false: next, an easier form: a claim to judge true or false."
- **🏋️ The ladder in the yard.** A fight's verdict now says when an answer makes a topic solid, lifts it a rung or drops it one, but the Training Grounds, where topics are drilled on purpose, said only the percent. It says the same lines now.
- **💥 The heaviest blow.** The victory card counted the fight's longest streak and said nothing of the biggest hit. Now it names it, whether it was a crit and the topic whose answer landed it, and past a sitting's first win whether it is the heaviest this sitting or what the heaviest is.
- **🎯 The odds of a crit.** Every right answer in a streak adds two in a hundred to the chance of a crit, and nothing said so; the streak showed only its damage multiplier. Now the line under the scene shows the chance the next right answer crits, and it climbs as the streak does: "Combo ×1.75 · 🎯 20% crit · streak 5".
- **🔁 The slip to watch for.** A slip made twice on a topic was named after the second miss, "check for exactly this", and then the next question on that topic came with nothing to check against. Now, until the player walks past that trap, the next question on the topic names the slip above the choices, in its own words from last time, in a fight and in the Training Grounds.
- **💥 The heaviest blow on the map.** The map's tally of the sitting counted the victories, the gold and the best streak; it now names the heaviest blow too, the one the next fight has to beat.
- **⚡ Crit after crit.** A crit flashed on the scene and the verdict under it said nothing, so the odds beside the streak never met the blow they made. Now a right answer that crits says so, "⚡ A crit, at 18% odds.", and one straight after another in the same streak counts the run: "⚡ Crit after crit, 3 in a row".
- **🎯 The trap passed, by name.** Walking past a trap that caught you before said only that "the trap that got you before was right there". It now names it, in its own words from the last time it caught you, so the right answer reads as the slip beaten.
- **💔 What a miss costs.** The knight's bar said how few misses would fell them only once that was close, so for most of a fight a guess had no visible price. Now, until then, the same line says what one wrong answer takes, "💔 a miss: about −23", doubled when a strike is staked, and on a first meeting, which is taught rather than tested, that a miss costs no health.
- **🩸 The bite on the bar.** The line under the knight's health says what a miss costs; now the bar itself shows it. The last stretch of the green that the next wrong answer would take is striped red, so a knight sees at a glance how far one slip sets them back, and the whole of what is left turns a deeper red when a miss would fell them. In a campaign fight with the second wind still to come, a felling miss leaves them on 1, so the stripe stops a sliver short, edged in gold, instead of the red of a fall. A daily trial and a first meeting show no bite, since a miss costs nothing there.
- **⚔️ The blow on the foe's bar.** Under the foe's health the bar said about how many blows were left; now the bar itself shows one. The last stretch of the foe's red that a plain right answer would take is striped in gold, the same blow the count is made of, so each answer's worth is plain before it is given, and the stripe grows as the streak does. When one right answer would fell the foe, the whole of what is left glows a brighter gold. It is the blow at an even roll, before a fast answer, a critical or the fight's other turns move it, just as the count leaves them out. Two turns it does show, since they decide what this very blow takes: an armoured elite's unbroken armour lets only half through, drawn in a duller gold, until the streak reaches three and cracks it, and a foe on its last legs falls to any right answer, so its whole bar glows and the count says one blow. The daily trial shows none.
- **📈 The next step of the combo.** The line under the scene showed the multiplier the last blow struck at, though the streak climbs before each blow lands. Now it says where the next right answer takes it ("Combo ×1.30 → ×1.45"), so the pull of one more is plain, and it marks the step that reaches the cap and then simply says max, since no streak strikes harder than that.
- **🌬️ The second wind, waiting.** The second wind caught a felling blow once a campaign fight, but nothing said it was there until it fired. Now a wind shows beside the knight's name while it is still to come, with a note on what it does, and goes the moment it is spent, so a knight on low health knows whether one more slip is a fall or a last stand. A rite and the other modes, where there is no second wind, never show it. Once it has caught a blow, a flame takes its place beside the name for as long as the last stand waits, since the next right answer then strikes twice as hard.
- **🛡️ The armour, counted.** An armoured elite let half of every blow through until three right answers in a row cracked its armour, but its badge was a bare shield, so a knight two answers in could not tell how close the crack was, or that a slip had put it back to the start. Now the badge says how many right answers in a row are still to land, the cracking one counted: 3 to crack, then 2, then 1, then the armour breaks and the badge goes. A miss puts it back to 3.
- **🩸 The vampire's drink.** A vampiric elite heals by the blow it lands on every miss, but nothing showed how much ground a slip would give back. Now a pink stripe sits just past the end of its health, as wide as the next miss would let it drink: the same loss the knight's own bar stripes, held to 1 health by a second wind where that applies, and never past full. A foe already whole, or a miss that would end the fight, shows none.
- **⚡ The slam, counted.** A foe winding up says so, and a right answer braces the slam, but how much bracing saves was left to guess. Now the warning says it: braced, the slam costs about this much; on a miss, about that much, the miss's own blow and the full slam together. A raised Ward, the beast or a second wind can still soften either, so both read "about"; the gap between them is what a right answer is worth on that turn.
- **💔 The bite counts the slam.** On a turn the foe winds up, a miss lets its slam land unbraced right after the miss's own blow, but the stripe on the knight's bar and the line under it counted only the blow. Now on a wind-up turn both count the slam too, and the line says "with the slam", so the bar and the warning above the question tell the same story. A vampiric elite still drinks back only the miss's own blow, as it always did.
- **📘 The rule, then an example.** A wrong answer restates the topic's rule under the working, but a second miss on the same topic in a fight got the very same words again, which had already been read once and not landed. Now the second and every later miss on that topic in the fight bring a worked example in under the rule, the rule at work on small numbers. Each topic counts on its own, and a new fight starts them all over.
- **💚 The mend on the bar.** A familiar mends a little with every right answer, and the question after a miss wins back half of that blow, but the bar only ever showed what a miss would take. Now a green stripe sits just past the end of the knight's health, as wide as the next right answer would give back: the familiar's mend once it has hatched (twice as much from the answer that grows it), the blow there is to win back, both together, and never past full. Nothing to mend shows nothing.
- **🔥 The rule by the fire.** A miss at camp showed the answer and its reason, then offered a fresh try, but the topic's rule, the one line that covers every question like it, stayed in the Tome. Now a miss by the fire, first or on a fresh try, shows the rule under the answer with its worked example, ahead of the fresh try: a rest between fights is the time to read one through. A right answer shows neither.
- **🛡️ Wins to the next level.** The victory card's level bar said how much more experience the next level needs, a number of points that means little mid-adventure. Now it adds how many more wins like this one that is, by what this foe pays (a sitting's first-win bonus left out, since it comes once): "about 3 wins like this", or "one more win like this" when the next level is a fight away.
- **🗡️ Blows from felling it.** A fall said what the foe had left, with its bar, but health is the foe's measure, not the knight's. Now, under that bar, the fight's own count of blows left says how many more right answers would have felled it ("One more right answer would have felled it."), a near goal to walk back in with.
- **🎁 A find beside your gear.** A chest put on every blade or coat it gave up, so a knight who had bought a fine blade could find an old one and lose a third of every blow without a word. Now the chest's card says what the find adds over the piece worn ("+6 damage, +2% crit over your Iron Shortsword. Equipped."), and a find worse in every way is kept in the armoury while the better piece stays on, to be put on from the Smithy if wanted.
- **🗝️ The rule on the lock.** A missed chest riddle showed the answer and its reason, and the find stayed as it was. Now it also shows the topic's rule under the answer, with its worked example, as a miss by the fire does: the chest is a pause, and the rule is what makes the next riddle on that topic a right one.
- **🧳 Who waits on the road.** A peddler with half-price wares and a dicer with double or nothing turned up on set victories of a sitting, but only as a surprise. Now the victory before says who waits after the next one ("🧳 After your next victory, a peddler waits on the road with one thing at half the shop's price."), so the next fight has a meeting to reach as well as a foe.
- **🎲 The rule off the road.** A wayfarer's question or a dicer's throw missed showed the answer and its reason. Now it also shows the topic's rule under the answer, with its worked example, as a miss by the fire or on a chest's lock does: a meeting on the road is a pause, and the rule is what turns the next question like it.
- **📜 Bounties on the victory card.** A bounty's count moved in a fight was seen only on the map, so a win said nothing of the goals it carried forward. Now the victory card names each bounty still on the board that the fight moved, with its count ("Win 3 battles: 2/3, one to go · Solve 20 riddles: 1/20"). One the fight finished pays with its own banner, as before.
- **⚒️ Gear for the rematch.** A fall said to study, buy a draught and return, and a knight with a full purse walked back in wearing the same blade. Now, when the gold left after the retreat buys the next piece worth saving for, the fall names it, its price and what it adds over the piece worn ("your purse buys the Iron Shortsword for 🪙 60: +5 damage, +3% crit over your Rusted Trainer"), with a way to the Smithy. A purse too light says nothing.
- **📜 Name the rule.** Every drill asked for an answer, and a knight could learn each topic's sum one drill at a time and still freeze in a fight, where a question comes without its name. A new drill in the Training Grounds asks only the first step: a question from a topic the knight has met, beside four rules (its own and three from the same strand, never a near twin by name), and the knight names the one that solves it. Then the topic is named, its worked example shown with this question's answer, a miss offers a practice drill on it, and the next question waits. It records nothing: naming a rule is not solving the question.
- **📜 The rule you picked.** A miss in Name the rule marked the right rule in green and named the question's topic, but the rule picked by mistake was left a stranger. Now a miss also says which topic that rule is for ("The rule you picked is for Dot product."), since telling two rules apart is the skill the drill trains. A right pick says nothing more.
- **🏟️ What ended the run.** A fall in a fight kept the rule for the topic that slipped furthest and offered a drill of what slipped, but an Arena run, which ends the same way, ended on its score alone. Now its end card keeps that rule too, folded under one line, and offers "Drill what slipped", named when it is one topic, read off the last wave's own record. A run where nothing slipped offers neither.
- **⛏️ What ended the descent.** A fall in a descent said how deep it went and what gold was lost, and nothing of the questions that ended it. Now, as on the road and in the Arena, its card keeps the rule for the topic its last fight knocked down furthest, folded under one line, and offers "Drill what slipped", named when it is one topic. A fall where nothing slipped offers neither.
- **🪙 New ground on the way out.** Banking past your best bank pays gold for every new room, but the way out of a cleared room said only the haul, so pressing on was weighed against half the purse. Now, past your best, the button says it: "🚪 Climb out with 120 gold + 🪙 52 new ground", exactly what climbing out then pays. At or short of your best it says nothing more.
- **🧭 The mark to beat, deep.** The Arena says after every wave how many more beat your best; a descent said its best bank only on the map and after a fall. Now each cleared room short of your best bank here says how far short it stands ("Your best bank here: Depth 6 · 2 short of it"), and a room level with it says one more room banked is new ground. Past it, the way out says what new ground pays.
- **🔎 Find the question.** Name the rule shows a question and asks which rule solves it. Now the Training Grounds also turns it round: a rule you have met, and four real questions from four topics, and you pick the one it solves. A miss marks the right question in green, says which topic the one you picked was and offers a drill of the rule's own topic. It counts a tally for the sitting and records nothing.
- **🏆 The daily's best ever.** A Daily Skirmish that took the day's best said "Best of the day!" whether it beat the best you ever scored or fell far short of it. Now a run past your best ever says so, and by how much ("🏆 Best ever: 140 over your old best of 1020"), under a BEST EVER banner, and a day's best short of it says how far short it stands, or that it is level.
- **🏅 New ground ahead in the Arena.** A wave never cleared before pays gold the first time it falls, but you learned it only once it had: the card said the next foe and nothing of the purse behind it. Now, past your deepest wave, the cleared card says it under the next foe: "🏅 Wave 12 is new ground: +60 gold the first time it falls", exactly what clearing it then pays.
- **🏆 Past the mark, then the next.** A Daily Skirmish chases today's best once there is one, and said "Past today's best!" when it fell, then went quiet even with the best ever still standing above it. Now it says what is next: "🎯 Past today's best with 6 to go · 180 more for your best ever!", and when that falls too, "🏆 Past your best ever with 3 to go!". With no higher best ever, it says what it always did.
- **🔀 Mix this strand.** The yard drilled one topic, or a pool the game picked, so practice on your own never asked the first thing a fight asks: which rule is this? Now an open strand offers "🔀 Mix this strand · the 5 topics you have met", a drill that switches between them, once two of its topics have been met. Topics not met yet are left to be taught where they come up.
- **👑 The crown within reach.** A realm is crowned when every foe in it is beaten at S, and the map counted the foes at S, but a first S said nothing of what was left. Now it says, under the grade: "👑 One more S for the crown of Vale of Vectors: The Vector Wyrm.", naming the foes when one or two are left and counting them otherwise. The win that crowns the realm leaves it to the banner.
- **🎯 The one that slipped most.** Leaving a drill said how many were right and which topic moved most, so a drill of several topics left you to work out which one to go back to. Now it names the topic it missed most, with a drill of just that one: "🎯 Drill the one that slipped most: Dot Product · missed 3 times". A one-topic drill, or one with nothing missed, says nothing more.
- **🗡️ The daily's mark on the map.** The Daily Skirmish card promised gold until the day's first run, then said only "12 riddles, the same for everyone", leaving no reason to run it again. Now, after the first run, it says where today's best stands: "· 320 short of your best ever of 1020", or "· today's best is your best ever".
- **🌫️ The day's twist.** Every Daily Skirmish asked its twelve riddles the same way, so one day's run was much like the next. Now two days in three wear one of the twists an elite can, read from the date so the day is the same for everyone: veiled, its riddles without their names, or hooded, its answers hooded under one button until asked for. Only those two, since they leave the twelve riddles, their order and their answers as they were. The map card names it ("🙈 Hooded today: the answers stay hooded until you ask, so work each one out first. Each right answer scores a tenth more."), every right answer that day scores a tenth more, and the result says what kind of day it was. Nothing new is saved.
- **🌅 Tomorrow's twist.** A Daily Skirmish result now ends with what the next day brings, read from tomorrow's date the way today's twist is read from today's: "Tomorrow is veiled: the riddles come without their names, so name each rule yourself.", or "Tomorrow is a plain day, with no twist." Nothing new is saved.
- **🏟️ The gate's promise.** The first fall of a wave past your best pays gold, but the Arena's entry on the map said only your best wave and how the waves run. Now it says what is waiting: "🏅 wave 13 pays +65 gold the first time".
- **👑 The crown titles count.** The titles page said how far off most locked titles were, but Crowned and Paragon, the two that ask for S grades across a realm, said nothing until earned. Now Crowned says how near the realm nearest its crown stands ("6/8") and Paragon how many foes of every realm are beaten at S, each full exactly when the title is earned, and either can be the one marked nearest.
- **🐉 The road titles count.** Dragonslayer and Ascendant were the last locked titles that said nothing until earned. Now each counts the foes beaten in the realm it ends in ("5/8"), stopping one shy until the last foe falls, so it reads full exactly when the title is earned.
- **🗡️ The next wave, in blows.** Between waves the Arena names the next foe, its health and what its hit costs, but a health of 340 means little without your blade beside it. Now the line says how many right answers it takes ("❤️ 340 · 🗡️ about 7 blows"), a clean streak from the first blow struck as a fight strikes it, so walking out or going on is weighed in answers.
- **⭐ A band crossed.** What a fight taught showed each topic's percent moving ("58% → 63%"), but the word the rest of the game reads it by, weak, shaky, steady or solid, is what decides what the yard offers and what counts as mastered. Now a move that carries a topic over a line says so beside it ("58% → 63% · now steady"), and a topic made solid wears a star.
- **🚪 The way out says what it carries.** The Arena's retire button read "Retire with your winnings" at 12 gold as at 900. Now, in a fight and between waves, it names the purse the run has earned ("🚪 Retire with 340 gold"), so walking out is weighed against the sum it keeps.
- **🔀 Practise this strand mixed.** The Competency Map marks the strand you are on, but only let you drill one topic at a time from it. Now that strand offers "🔀 Practise this strand mixed · the 4 topics you have met": every topic of it you have met, shuffled together the way fights ask them. It appears once two are met.
- **👑 The champion ahead.** A victory named the next fight on the road but not how near the realm's boss was. Now, under it, the card says "👑 The Vector Wyrm waits 2 fights after it.", counting only the foes of the realm not yet beaten, and "right after it" when the next fight is the last before the boss. When the boss is next, it says nothing more.
- **⬆️ What climbed a band.** Leaving a drill said how many were right and the one topic that moved most. Now it also names every topic that left the drill a band higher than it came in, weak to shaky to steady to solid: "⬆️ Climbed a band: Dot product now steady · Magnitude now solid ⭐", three at most and a count of the rest.
- **❤️ What a level adds.** A level-up said "Health restored to 154" without saying the most health had grown. Now it says "⬆️ Level 4! Health restored to 154 (+18 max).", the health the new level, or levels, added.
- **🏷️ A topic's tag in its strand.** In the Training Grounds, a strand's topics said their band but nothing for a topic never met, and nothing when one had slipped. Now a topic never met says "new", and one that has slipped as far as the map calls fading says it with an arrow, "steady ↓".
- **🗡️ A blade against the road.** The Smithy said what a blade does beside the one worn, but not what that means for the next fight. Now a stronger blade says it against the next foe on your road: "🗡️ 4 plain blows fell Meadow Slime, next on your road · 6 now". A blade that would not take fewer blows says nothing more.
- **🛡️ A plate against the road.** Beside the blades, each plate at the Smithy now says what it means for the next fight too: "🛡️ Meadow Slime, next on your road, needs 16 blows to fell you in this · 12 now", counted at full health with the plate's own health and defence. A plate that would not hold out longer says nothing more.
- **🎯 A realm's topics, to drill.** Under each realm in the Bestiary, the topics it tests were a plain line. Now each is a chip with how far along it is, "new" or its band, and a tap opens a drill of just that topic in the Training Grounds.
- **🗡️ The Bestiary reckons.** A beaten foe's page in the Bestiary gave its numbers, but a rematch meant working out how it would go. Now each says it under them, as the map does for the next fight: "🗡️ 6 plain blows fell it · 💔 12 of its blows fell you", for the knight as they stand, red when the foe would win the race. A foe still in the dark gives nothing away.
- **📚 Taught, to drill.** Under "What this fight taught", each topic the fight moved is now a link: a tap opens a drill of just that topic in the Training Grounds, so the one that nearly reached the next band can be pushed over while it is fresh, and one that fell can be shored up.
- **📣 Share a boss win.** Felling a realm's boss now offers "📣 Share this win" on the victory card: "⚔️ I felled The Vector Wyrm in Knights of the Eigenrealm · grade A · level 4", through the phone's own share sheet, or copied where there is none. The game sends nothing itself.
- **⭐ Right answers to solid.** A question in the Training Grounds now says how many right answers in a row would make its topic solid, "⭐ 6 right to solid" for a topic never met, counting down with each one, the same count the mastery model itself takes. A lesson's easier rungs count for less, so they say nothing.
- **🜃 A rune against the road.** The Rune Bench told you a rune's plus three defence but not what three defence is worth. Now a rune that would let you take more of the next fight says so: with no armour and Meadow Slime next, the Rune of the Hide reads "🛡️ Meadow Slime, next on your road, needs 17 blows to fell you with this · 12 now". Runes that sharpen or deepen say nothing they cannot promise, and a rune already worn says nothing.
- **🏆 Fights to the next trophy.** The shelf in your quarters named the champion whose place is empty. Now it says how far away that is: a new knight reads "🏆 4 fights to it, the champion last.", and it counts down as the realm falls, to "One fight to it: the champion."
- **📣 Share today's score.** Everyone gets the same Daily Skirmish riddles on the same day, so a score is worth comparing. A run that scored now offers it to share on the result, through the phone's share sheet or copied: "🗡️ I scored 1840 in today's Daily Skirmish in Knights of the Eigenrealm, a clean run · the same 12 riddles for everyone".
- **🧠 How long solid holds.** Once a topic is solid the drill stopped counting. Now it says how long the topic stays solid if you leave it, by the game's own fade: a topic met twenty times at 0.95 reads "🧠 solid for 4 more days", and one met only five times at 0.9 reads "🧠 solid, fading within a day". Spacing, said as a number.
- **✨ The best your gold reaches.** The map's ready card named the cheapest upgrade, so a knight in the Rusted Trainer with 1,121 gold was told an Iron Shortsword was ready. Now the card adds the strongest piece of the same kind the purse already pays for: "✨ Your gold reaches further: ⚔️ Eigenblade, 🪙 850, hits for 45". With only enough for the cheapest, it says nothing more.
- **⚔️ The odds on the map card.** The card the map opens on named the next foe and offered a Fight button, but the reckoning of that fight sat lower down, on the foe's own row. Now the card says it too, just above the Fight button: "🗡️ 6 plain blows fell it · 💔 12 of its blows fell you" for a new knight against the Meadow Slime, in red when the foe would fell you first.
- **🧪 What a draught gives you.** The Smithy said a Healing Draught "restores 45% of your maximum health" and left the sum to you. The row now says it in health: "❤️ +45 for you, of your 100" for a new knight, half again once the herbalist's satchel is brewed, and the Phoenix Feather says "❤️ back up at 50 of your 100". The numbers grow with your level and your plate.
- **⚔️ The gauntlet, reckoned.** A gauntlet runs every foe of a realm back to back with no camp between, and the map offered it with only its purse. Now a line under it says what it will take: "🗡️ 46 plain blows fell all 4 · you start at ❤️ 100 of 100" for the Vale with the Rusted Trainer, and two fights in it counts only what is left: "🗡️ 31 plain blows fell the 2 left", with the health you carry.
- **⚔️ Workshops for the road ahead.** The Tome lists every workshop by strand, but not which ones the next fight needs. Under the index it now names the workshops that teach what the next foe on the road asks, weakest topic first, four at most: for a new knight, "⚔️ Meadow Slime asks what these 3 workshops teach, weakest first" over the Arrow, Span and Dot Product chips, each a chip that opens its workshop. Learn it by hand, then fight it.
- **🛡️ The duel, reckoned.** Sir Corvin's challenge on the victory card used to give only his taunt and "double gold". Under the taunt it now carries the map's reckoning of the duel as the knight stands after the fight just won, and the button names his purse: in the Vale he rides the Thicket Brute's road, 104 health and blows of 17, so a new knight at full health reads "🗡️ 12 plain blows fell it · 💔 6 of its blows fell you" over "🛡️ Duel Sir Corvin: 🪙 92, double gold".
- **🔥 The rest, reckoned.** The campfire offered to mend half your wounds, ❤️ +N, without saying what that buys. It now says what the mend does to the next fight on the road, in the map's own sums: a new knight at 40 of 100 after a win, with the Bramble Goblin next (blows of 12), reads "⚔️ Bramble Goblin, next on your road: 💔 4 of its blows fell you now · 6 after the rest". Said only when the rest buys a blow or more.
- **🎯 The weak point, reckoned.** The victory card's offer to scout the next foe said strikes on its weak point land twice as hard once scouted, without saying what that is worth. Over the offer it now counts it in plain blows of the blade worn, as the map does: struck anywhere, struck on the weak point, and struck there once scouted. With the Rusted Trainer and the Bramble Goblin next it reads "🎯 9 plain blows fell it · 6 on its weak point · 5 once scouted".
- **🎯 The champion's weak point.** A victory says how many fights stand between the next one and the realm's boss. Under that line it now names the topic the boss cannot stand, where the knight stands on it, and a button that drills it: a new knight's first win in the Vale reads "🎯 The Vector Wyrm cannot stand Linear Combinations: you are at 0%" with Practise it beside it. The road to the crown fight runs through its mathematics.
- **⚖️ More or less?** The Doubling Workshop's third mode: four stories under y′ = ky, each with y(0), y one stretch on and a number at a later time, and you call whether y then is more than the number, exactly it, or less. The numbers are the traps: what a straight line through the two values gives (100 to 200 in an hour puts the line at 250 at 1.5 hours, but y ≈ 282.8427), a fading y against a line that has run below zero, and a square factor that half a stretch lands on exactly (×4 in two days, so 3 becomes 24 by day 3).
- **🛡️ A duel lost, a duel owed.** Felled by Sir Corvin, a knight's retries used to start the realm's strongest plain foe, a fight already won, while the fall card said Sir Corvin held the gold lost. Now he gloats on the fall card, both retries, the plain one and the one after a rest, duel him again, and until he is beaten his challenge on the victory card greets the knight as the one who won the last duel and counts the duels he has won in that realm. Nothing new is saved.
- **📖 The wayfarer's question, named.** A wayfarer on the road offered a prize for an answer and kept the question hidden until the knight agreed. The meeting now says, above the button, which topic the question is on and where the knight stands on it, so answering for the prize is a choice made knowing the odds. Nothing new is saved.
- **⚖️ More or less? (growth integrals)** The growth integral workshop's third mode: four exponentials f = a·e^(kx), each with an antiderivative F = c·e^(kx) tried for it, and you call whether F′ is more than f, exactly f, or less. The tries are the usual slips: 6e^(2x) integrated as 12e^(2x) multiplies by k and gives F′ = 24e^(2x), four times too much, while the same slip on −4e^(2x) lands below it; a lost minus, a missing k, and the power rule's e^(kx)/(k + 1) are weighed the same way, by c·k against a.
- **⚖️ A duel won back.** Sir Corvin counted every duel he won from you in a realm, in his gloat and in his next challenge, but beating him at last said nothing of it. Now his yield on the victory card settles the score ("That settles all 2 duels he won from you in this realm."), and his next challenge there greets you fresh.
- **🤝 Sir Corvin at your side.** Beaten in a realm, the rival rides with the knight into that realm's boss fights for the rest of the sitting. In each one he takes the first blow a miss would land, so it costs no health, before a parry or a ward is spent on it, and the explanation says he did. The power bar says he is there until then, his yield on the victory card says he will ride, and the boss fight opens saying so. He never strikes the foe, so every question is still asked, and the miss still breaks the streak. Nothing is saved.
- **🔁 Echoing elites.** An eleventh twist a beaten foe can come back with: "🔁 Echoing: it asks a topic you just got right again two riddles on, with fresh numbers, to see that it stuck." A right answer shows a rule was there a moment ago; asked again a little later, with other numbers, is what fixes it. So a topic answered right on a fresh riddle comes back two riddles on, said above it ("🔁 Echoing: Dot Product again, two riddles on, to see that it stuck."), one echo waiting at a time, about one riddle in three. An echo is never echoed again, and a miss, the riddle asked again after it, an old riddle and a rite's steps echo nothing. The victory card reads it back ("🔁 The echoing foe asked again on 3 topics you had just got right, and you got 2 of 3 right again."). It joins the set a sitting can collect, now eleven. Nothing is saved.
- **⭐ Elite waves in the Arena.** The twists a beaten foe can come back with, each a habit the game teaches, stayed in the campaign; the Arena sent plain foes and champions. Now the third wave of every five, 3, 8, 13 and on, comes as an elite with one twist. The card before it says so ("⭐ Wave 8 comes as an elite. 🌀 Shifting: it never asks the same topic twice running, so every riddle needs its rule found afresh. It pays half again the gold and a sure chest."), the foe's bar and the fight's opening name the twist, and the cleared card says what it paid. Cunning is left out, since every Arena riddle is already the hardest. Nothing new is saved.
- **🤔 Say it is a guess.** A lucky guess in the Training Grounds counted as fully known, so a topic could look learned when it was not. Now a button under the answers, "🤔 I'm guessing this one", marks a riddle as a guess before it is answered. A right guess counts as half an answer toward the topic and says so ("🤔 Right, by a guess, so it counts as half an answer toward the topic. Work the next one through."); a guess that misses points to the rule below it. A first meeting and an answered riddle offer nothing to mark, the next riddle starts unmarked, and leaving the drill counts them ("🤔 2 guesses, 1 right"). Nothing new is saved.
- **🧩 Exacting elites.** A twelfth twist a beaten foe can come back with: "🧩 Exacting: it gives no answers to pick from: each one that can be built must be built, and a right one lands a Perfect Strike." Picking an answer from four is knowing it when it is seen; building it is knowing it. So every riddle whose answer is a number, a vector or a matrix comes with the keypad or the tiles and nothing to pick from, said above it ("🧩 Exacting: no answers to pick from. Build this one, and a right one lands a Perfect Strike."). A first meeting, a true or false, a find-the-slip, an answer that cannot be built, an old riddle, a rite's steps and the daily are left as they are. The victory card reads it back ("🧩 The exacting foe had you build 4 answers with nothing to pick from, and you built 3 of 4 right."). It joins the set a sitting can collect, now twelve, and the Arena's elite waves. Nothing is saved.
- **🧩 Build every answer.** An exacting elite gives no answers to pick from; the Training Grounds can do the same for any drill. One more button under the drill, "🧩 Build every answer: off", turns it on for the sitting: each riddle whose answer can be built, a number, a vector or a matrix, comes as tiles to build it from, with nothing to pick from. Turned on or off with a riddle unanswered, that riddle changes form at once. A first meeting, a true or false, a find-the-slip and an answer that cannot be built are left as they are. Nothing is saved.
- **🧗 Climbing elites.** A thirteenth twist a beaten foe can come back with: "🧗 Climbing: every right answer takes its next riddle a step harder, up to two, and every miss brings it back down a step." A riddle pitched where a knight already wins teaches less than one a step above, and one too far above teaches nothing; a climbing elite keeps finding that edge. Only a riddle the climb truly lifted is said so above it ("🧗 Climbing: two steps harder, for the right answers that took you up. A miss brings it down a step."): where a topic is new and the ladder goes gently, or a riddle is already as hard as it gets, nothing is lifted and nothing is said. A miss's second go comes back as it was. A rite's steps leave the climb alone, and the Arena, the daily and a heroic fight are never lifted, so the Arena never sends one. The victory card says how high it went ("🧗 The climbing foe took the riddles up to two steps harder, and you answered one right up there."). It joins the set a sitting can collect, now thirteen. The climb starts at the bottom each fight and nothing is saved.
- **👯 Twinned elites.** A fourteenth twist a beaten foe can come back with: "👯 Twinned: fell it and its twin steps in at half health, so it has to be felled twice." The blow that fells it leaves the fight going: its twin steps in at half the foe's health, with "ITS TWIN STEPS IN" over the scene, and every riddle after says so above it ("👯 Twinned: its twin has stepped in at half health. Fell this one and the fight is won."). The twin's blow and riddles are the foe's own, it steps in once, and only in the campaign: the Arena and the Deep never send one, since a wave or a room falls once. The victory card says both fell ("👯 Its twin stepped in at half health, and you felled that one too."). Nothing is saved.
- **🌿 Regrowing elites.** A fifteenth twist a beaten foe can come back with: "🌿 Regrowing: it regrows a tenth of its health after every riddle, until three right answers in a row cut its roots for good." Any answers at all wear most foes down; this one makes a run of right answers the way through. After every riddle, right or wrong, it regrows a tenth of its health ("+40 REGROWN" over the scene), and every riddle says so above it, with how far the run has got ("🌿 Regrowing: it regrows 40 health after each riddle. Three right in a row cut its roots for good; you are on 1."). The third right answer in a row cuts its roots ("ROOTS CUT"), and from then on it regrows nothing. Only in the campaign: the Arena and the Deep never send one. The victory card says how much it regrew ("🌿 It regrew 120 health before three right in a row cut its roots."). Nothing is saved.
- **🪝 Barbed elites.** A sixteenth twist a beaten foe can come back with: "🪝 Barbed: every miss leaves a barb in you, up to three, that pricks you after each riddle until a right answer pulls it out." Against most foes a miss costs one blow and is done with; here a slip keeps costing until it is put right, so the right answers after it are worth more. Each barb pricks for three hundredths of your full health, and a prick never fells you. Above each riddle it says how many barbs are in and what they prick for ("🪝 Barbed: 2 barbs are in you, pricking for 60 health after each riddle. A right answer pulls one out."), and the victory card says what they cost ("🪝 Its barbs pricked you for 120 health. You pulled out 2 of 2."). A first meeting, which is taught, leaves no barb. Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **🦝 Thieving elites.** A seventeenth twist a beaten foe can come back with: "🦝 Thieving: every miss it takes a handful of the gold it will pay, up to five, and every two right answers in a row win a handful back." Most foes pay the same whatever the misses on the way; this one dips into its purse, so a slip costs gold until steadiness wins it back, and one lucky answer is not enough. A handful is a tenth of its gold. Above each riddle it says how many handfuls it holds and how far the run back has got ("🦝 Thieving: it holds 2 handfuls of your gold, 12 in all. Two right in a row win one back; you are on 1."), and what it still holds as it falls comes off the win's gold, said on the victory card ("🦝 It ran off with 12 gold. You won back 1 of 3 handfuls."). A first meeting, which is taught, takes nothing. Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **🔒 Sealing elites.** An eighteenth twist a beaten foe can come back with: "🔒 Sealing: it seals your satchel, so no draught, insight or rune, until two right answers in a row break the seal, and every miss seals it again." A draught, an insight or a rune is help bought ahead, and a knight who leans on it can carry a fight their answers would not; this foe hands that help to a knight who is steady and keeps it from one who is slipping. While the seal holds the items show a lock and cannot be pressed; the feather and the wards are not in the satchel and are never sealed. Above each riddle it says whether the seal holds and how far the run to break it has got ("🔒 Sealing: your satchel is sealed. One more right answer breaks the seal."), and the victory card says how often it broke ("🔒 You broke its seal twice, and it sealed your satchel again once."). A first meeting, which is taught, neither breaks nor sets it. It takes nothing from the gold or the blows, so the Arena and the Deep send it too. Nothing new is saved.
- **🧊 Brittle elites.** A nineteenth twist a beaten foe can come back with: "🧊 Brittle: it hits a quarter harder, but every three right answers in a row crack a fifth of its health clean off." Trading blows with it loses, since every miss costs more than against its kind; a steady run is the way through, and a knight who keeps one going sees it break apart, a fifth of its full health at a time on top of the blow. A crack never fells it: it stops at 1 health, for a blow to finish. Above each riddle it says how far the run has got ("🧊 Brittle: one more right answer cracks 80 health off it. A miss starts the run over."), and the victory card says how it cracked ("🧊 It cracked twice, losing 160 health to your runs."). A first meeting, which is taught, runs nothing. Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **😏 Gloating elites.** A twentieth twist a beaten foe can come back with: "😏 Gloating: every miss sets it gloating, off its guard, so your next right answer lands double." A miss is where a lesson starts: the working is on the screen, and the next riddle is a fresh one on the same topic. A gloating elite makes that comeback pay. A second miss keeps it gloating, and a right answer catches it off its guard ("OFF GUARD ×2") and settles it. Above each riddle it says whether it is gloating ("😏 Gloating: it is gloating over your miss, off its guard, so a right answer now lands double."), and the victory card says how often it was caught ("😏 You caught it gloating twice, each time with a blow that landed double."). A first meeting, which is taught, sets nothing off. Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **😤 Seething elites.** A twenty-first twist a beaten foe can come back with: "😤 Seething: every miss in a row stokes it, so its blows land a fifth harder, up to three fifths, until a right answer cools it all the way down." One miss is a lesson; a run of them is guessing, and a seething elite punishes the guess after a miss. It is stoked after its blow lands, so the first miss of a run hits as usual and only the misses after it land harder. Above each riddle it says how hot it runs ("😤 Seething: it is seething, its blows two fifths harder, and another miss stokes it again; a right answer cools it all the way down."), a right answer that cools it says "COOLED", and the victory card says how often it was cooled ("😤 You cooled it once, and at its hottest it ran two fifths harder."). A first meeting, which is taught, stokes nothing. Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **🪨 Stubborn elites.** A twenty-second twist a beaten foe can come back with: "🪨 Stubborn: a riddle it asks again after a miss lands no blow on it, so only a first answer hurts it." After a miss the fight asks a fresh riddle on the same topic; against a stubborn elite a right answer there still moves the fight on but lands nothing, and it waits on no coup de grâce, so checking the working before tapping is what wins. Above a second go it says so ("🪨 Stubborn: this is a second go, so it shrugs off your answer and takes no blow, but a right one still moves the fight on."), a shrugged blow says "SHRUGGED OFF", and the victory card says how many it shrugged off ("🪨 It shrugged off one blow from second goes, and your first answers did the rest."). Only in the campaign: the Arena and the Deep never send one. Nothing is saved.
- **🌒 Waning elites.** A twenty-third twist a beaten foe can come back with, and the first to pay for being right: "🌒 Waning: every right answer saps it, so its blows land a tenth softer, down to half as hard, and every miss lets it win two tenths back." It is sapped after the riddle, so a miss's own blow lands at what was sapped before it. Above each riddle it says how sapped it is, and the victory card says how far it waned: "🌒 At its weakest its blows landed three tenths softer, and one miss let it win some back." A first meeting, which is taught, saps nothing. Only in the campaign; the Arena and the Deep never send one, and nothing is saved. `npm test` works its blow again from scratch through every run of right answers and misses, and keeps it between half and its own blow.
- **🔪 Bleeding elites.** A twenty-fourth twist a beaten foe can come back with, a barbed one turned round: "🔪 Bleeding: every right answer opens a cut in it, up to three, that bleeds it after each riddle until a miss lets it bind one." Each cut bleeds it for three hundredths of its full health after every riddle, so a run of right answers keeps paying while it lasts. A bleed never fells it: it stops at 1 health, and the last blow is the knight's. Above each riddle it says how many cuts are open and what they bleed, and the victory card says what they cost it: "🔪 Your cuts bled it for 132 health. You opened 4, and it bound 1." A first meeting, which is taught, opens nothing. Only in the campaign; the Arena and the Deep never send one, and nothing is saved. `npm test` bleeds it through every number of cuts and every health down to 1.
- **😵 Reeling elites.** A twenty-fifth twist a beaten foe can come back with: "😵 Reeling: every three right answers in a row leave it reeling, so the blow it swings at your next miss goes wide." A run of right answers already pays in damage; here it also buys a pardon. Above each riddle it says how near it is to reeling ("one more right answer in a row leaves it reeling, so its next blow goes wide"), or that it reels; the blow at the next miss lands nothing, with GOES WIDE where the hit would show, and the miss still breaks the run and the streak. While it reels the run waits, so it goes wide once for each time it reels, and its own wind-up clock is untouched. A first meeting, which is taught and swings no blow at a miss, builds no run. The victory card says "😵 You left it reeling twice, and one of its blows went wide." Only in the campaign, like the other twists the Arena and the Deep count apart. Nothing is saved. `npm test` builds the run and breaks it, spends a reel on one blow and only one, checks every other foe and mode never reels, and checks every line said above a riddle and on the card.
- **🦉 Knowing elites.** A twenty-sixth twist a beaten foe can come back with, the first that fights on what the knight has learned: "🦉 Knowing: it knows what you know: a right answer on a topic you have made solid lands half again as hard, but a miss on one lets its blow land half again as hard too." A topic made solid is one the knight should get, so getting it pays and slipping on it costs; every other riddle is fought as usual. Above each riddle it says which this one is ("this riddle is on a topic you have made solid: a right answer lands half again as hard, and so does its blow at a miss"), so the stakes are known before the answer; IT KNOWS ×1.5 or CARELESS ×1.5 shows on the scene. Solid is the topic's own band as it stood before the answer, so the answer that makes a topic solid is not yet fought on it, and a first meeting or a riddle worked out for the knight is neither. The victory card says "🦉 2 right answers on solid topics landed half again as hard, and one miss on them let its blow land half again as hard." Only in the campaign, like the other twists the Arena and the Deep count apart. Nothing is saved. `npm test` checks the half again both ways on solid topics and never on any other, a meeting or a riddle worked out, every other foe and mode, and every line said above a riddle and on the card.
- **🐗 Cornered elites.** A twenty-seventh twist a beaten foe can come back with, one that puts the whole fight on its last stretch: "🐗 Cornered: once it is down to a third of its health it fights cornered: a right answer lands double, but so does its blow at a miss." Whether it is cornered is read as each answer is given, so the blow that corners it is not yet doubled; the moment it is cornered is called out once, above each riddle it says whether it is cornered yet, and the victory card says how many riddles it lasted cornered and how they went. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **😴 Drowsy elites.** A twenty-eighth twist a beaten foe can come back with, one that puts the fight on its opening: "😴 Drowsy: it starts the fight asleep: until your first miss wakes it, every right answer lands half again as hard." Whether it still sleeps is read as each answer is given, so the miss that wakes it is a miss like any other; the moment it wakes is called out, above each riddle it says whether it is asleep or awake, and the victory card says how many right answers it slept through. A clean opening is worth more than ever. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🧘 Patient elites.** A twenty-ninth twist a beaten foe can come back with, one that treats a first miss as a lesson and a second as a lapse: "🧘 Patient: it lets your first miss on each topic go without a blow, but a second miss on a topic it has let go lands double." The topic, and whether a miss on it was let go already, are read as each answer is given, so the miss it lets go is not yet doubled; each miss it lets go and each it doubles is called out, above each riddle it says which a miss on this topic would be, and the victory card says how many misses it let go and how many it doubled. Learning from the first miss on a topic is worth more than ever. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **👻 Haunted elites.** A thirtieth twist a beaten foe can come back with, one that turns every miss into unfinished business: "👻 Haunted: every miss leaves a ghost of its topic behind, and your next right answer on that topic lands double and lays the ghost to rest." A miss is fought as usual, but it is not the end of the topic: going back and getting it right is worth twice a plain answer. The topic, and whether a ghost of it haunts the foe, are read as each answer is given; each ghost raised (A GHOST RISES) and laid (LAID TO REST ×2) is called out, above each riddle it says whether a ghost of this topic haunts it, and the victory card says how many ghosts were raised and how many laid to rest. A later miss on a laid topic raises it again. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🤨 Doubting elites.** A thirty-first twist a beaten foe can come back with, the other side of a knowing one: "🤨 Doubting: it doubts what you are still learning and scoffs at what you know: a right answer on a topic you have not made solid lands half again as hard, but one on a solid topic lands only half as hard." The fight is won on the topics still being learned, so the riddles a knight is least sure of are the ones that pay. Solid is the topic's own band, read as it stood before each answer, so the answer that makes a topic solid still lands half again as hard; a first meeting and a riddle worked out for you are neither. Misses are fought as usual. Each right answer it doubts (STILL LEARNING ×1.5) or scoffs at (IT SCOFFS ×½) is called out, above each riddle it says which this one is, and the victory card counts both. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🕸️ Dusty elites.** A thirty-second twist a beaten foe can come back with: "🕸️ Dusty: it hides in the topics you have let gather dust: a right answer on a topic due for review lands double." The fight is won on the topics the review says are due, so a knight who keeps old topics fresh, or digs them up in the fight, is paid for it. Due is read by the review's own two clocks (riddles answered since the topic was last met, and days since), just before each answer is recorded, since the answer itself sweeps the dust away; a topic never met, a first meeting and a riddle worked out for you are not due. Misses are fought as usual. Each right answer on a dusty topic is called out (DUG UP ×2), above each riddle it says whether this one is dusty, fresh or new, and the victory card counts the dusty riddles it dug up and the right answers on them. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🦋 Flitting elites.** A thirty-third twist a beaten foe can come back with: "🦋 Flitting: it flits from topic to topic: a right answer on a topic other than the last riddle’s lands half again as hard." Switching rules from one riddle to the next is harder than asking one rule over and over, and it sticks better, so the riddles that change topic are the ones that pay. The last riddle's topic is kept as each answer is given, and whether this one flitted is read just before it is recorded; the first riddle, a riddle asked again after a miss, a first meeting and a riddle worked out for you never flit. Misses are fought as usual. Each right answer on a riddle that flitted is called out (FLITTED ×1.5), above each riddle it says whether this one flitted, stayed or is the first, and the victory card counts the riddles that flitted and the right answers on them. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🏆 Hoarding elites.** A thirty-fourth twist a beaten foe can come back with: "🏆 Hoarding: it hoards a trophy for every topic in the fight: your first right answer on each topic wins its trophy, and that blow lands double." Every topic the fight draws on is worth one double blow, so a knight who holds every topic it asks gains the most. The riddle asked again straight after a miss never wins a trophy, since an answer put right on the spot is not yet one you hold: the trophy waits for the topic to come back. A first meeting and a riddle worked out for you never win one either. Misses are fought as usual. Each trophy won is called out (TROPHY ×2), above each riddle it says whether the topic's trophy is up for grabs, and the victory card counts the trophies won. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🧿 Superstitious elites.** A thirty-fifth twist a beaten foe can come back with: "🧿 Superstitious: it fears the number three: every third riddle of the fight sets it trembling, and a right answer on that riddle lands double." Every riddle it asks counts toward the three, the one asked again after a miss among them, and above each riddle it says how far off the trembling is, so a knight sees it coming and can bring their best to it. A first meeting and a riddle worked out for you count toward the three but never land double. Misses are fought as usual. Each double is called out (TREMBLING ×2), and the victory card counts the riddles it trembled at and the right answers on them. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🤡 Mocking elites.** A thirty-sixth twist a beaten foe can come back with: "🤡 Mocking: it mocks you when you are hurt: while you are below half your health, a right answer stings back half again as hard." A fight going badly is where a knight is most tempted to rush, and this one pays a steady answer most just then. Health is read as you answer, and above each riddle it says whether it is mocking, so a draught that lifts you to half or more quiets it. A first meeting and a riddle worked out for you are mocked but never sting back. Misses are fought as usual. Each sting is called out (STUNG ×1.5), and the victory card counts the riddles it mocked and the right answers that stung back. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🦚 Proud elites.** A thirty-seventh twist a beaten foe can come back with: "🦚 Proud: it is proud while it has more than half its health: a right answer pricks its pride and lands half again as hard." It pays to come out strong: the first half of the fight is where steady answers count for most, and once it is humbled to half or less it fights as usual. Its health is read as you answer, and above each riddle it says whether it is still proud. A first meeting and a riddle worked out for you never prick it, though it is proud through them. Misses are fought as usual. Each prick is called out (PRIDE PRICKED ×1.5), and the victory card counts the riddles it was proud through and the right answers that pricked it. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🥱 Weary elites.** A thirty-eighth twist a beaten foe can come back with: "🥱 Weary: it tires as the fight drags on: from the fourth riddle on, a right answer lands half again as hard." A long fight is where a knight is most tempted to rush, and this one pays a steady answer most just then. Every riddle it asks counts, the one asked again after a miss among them, and above each riddle it says how far off its tiring is, then that it is weary. A first meeting and a riddle worked out for you never land harder, though they count toward the four. Misses are fought as usual. Each harder blow is called out (WEARY ×1.5), and the victory card counts the riddles it was weary through and the right answers that landed harder on them. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🌱 Green elites.** A thirty-ninth twist a beaten foe can come back with: "🌱 Green: it is green to the knight skills: a right answer on a topic whose skill you have seasoned ⚡ lands half again as hard." It pays a knight back in the fight for the topics they have made their own, the ones the Tome marks ⚡ for being struck true more than three times. Above each riddle it names the riddle's knight skill and says it is seasoned, or how many more true strikes on its topic will season it ("🌱 Green: this riddle's skill, ⚔️ Paired Duels, is not seasoned yet: 2 more true strikes on its topic will season it. A right answer lands as usual."), so the fight itself teaches how a skill is seasoned. The count is read before the answer, so the strike that seasons a skill lands as usual and the next one lands harder. A riddle worked out for you never lands harder, and misses are fought as usual. Each harder blow is called out (SEASONED ×1.5), and the victory card counts the riddles with a seasoned skill and the right answers that landed harder on them. Only in the campaign, since the Arena and the Deep count a wave's blows on its card. Nothing new is saved.
- **🦔 Wary elites.** A fortieth twist a beaten foe can come back with: "🦔 Wary: it is wary of your seasoned knight skills ⚡: a right answer on one lands a quarter softer, but one on a skill not yet seasoned lands a quarter harder." It pays most to a knight still learning, and shows a seasoned knight which skills are next. Above each riddle it names the riddle's skill and says whether it is braced for it ("🦔 Wary: this riddle's skill, ⚔️ Paired Duels, is not seasoned yet, so it will not see it coming: a right answer lands a quarter harder."). The count is read before the answer, so the strike that seasons a skill still lands harder and the next one lands softer. A riddle worked out for you, a lesson's first step and a riddle with no skill land as usual, as do misses. Each blow is called out (UNSEEN ×1.25 or BRACED ×0.75), and the victory card counts the right answers that landed harder and softer. Only in the campaign. Nothing new is saved.
- **⬆️ Reach higher.** A campaign riddle below the top step offers one more button under its answers, "⬆️ Reach a step higher: struck for double". Pressed before answering, it swaps the riddle for one a step harder on the same topic, asked the same way, and says so in place of the button ("⬆️ Reached a step higher: answer this one right and it strikes for double."). Right, it strikes twice as hard; missed, it is a miss like any other, and its second go comes back as it was. It costs nothing but the work, so it is the knight's own call on what they are ready for. A first meeting, a claim to judge, a slip to find, a ladder, a riddle asked again, an old riddle, a peeked or worked one and an exacting elite's built answer offer no reach, and a riddle can be reached once. The victory card says how the reaches went ("⬆️ You reached a step higher 3 times and answered 2 right, each for double."). Nothing is saved.
- **⭐ Elite rooms in the Deep.** The twists a beaten foe can come back with were met in the campaign and the Arena, never down the stairs. Now, from the third room of the Deep, one fight in five is an elite with one twist, the same twists the Arena sends; a champion never is. It is rolled from the room's own seed, so a descent replays the same and Farsight names the twist before the door opens ("⭐ An elite: 🔁 Echoing, … It pays half again the gold."). Its bar names the twist, it pays half again its gold, and the fork says so ("The echoing Grub falls: an elite, so half again its gold."). Nothing new is saved.
- **📈 Up, flat or down? (log slopes)** The log slope workshop's third mode: four curves y = xᵃ·(mx + b)ᶜ ÷ (x + d)ᵉ, each at a point, and you call whether y is rising there, level, or falling from the sign of the slope of ln y. One curve's three pieces cancel to exactly 0; in another the m inside is all that makes it rise; in another the piece that divides pulls it down; and adding the powers without dividing by the insides says the wrong thing.
- **⛰️ Climbing or descending? (path chain)** The path chain workshop's third mode: four walkers, each on a hill along a path, and you call whether z is climbing at that moment, level, or descending from the sign of dz/dt. One walker's two parts cancel and it crosses a contour; in two, one part pulls against the other and wins; and in one, adding the partials with the speeds forgotten says the wrong thing.
- **📏 Longer or shorter? (arc length)** The arc length workshop's third mode: four curves, each with an integral claimed as its length, and you call whether each claim is longer than the curve, exact, or shorter by weighing its integrand against √(1 + f′²). Leaving f′ unsquared runs longer on a gentle stretch and shorter on a steep one, and adding the run and the rise always runs long.
- **🧳 The peddler's ware, reckoned.** The peddler on the road named his ware with the shop's line for it, "Restores 45% of your maximum health", and left the sum to you. Under his offer he now says it for you, by the fight's own sums: a draught as "❤️ +45 for you, of your 100", half again with the herbalist's satchel; a rune as your plain blow struck at two and a half times, "🔥 your plain blow of 12 strikes 30 with it", and, when it saves a blow, how many the next foe on your road takes with it on the first against how many without; and for every ware how many your pack holds, since he brings whichever it holds fewest of.
- **🎲 The dicer's odds, read.** The dicer on the road staked your whole purse on a topic by name and left you to guess how you stood on it. Under his offer the card now says it, by the Tome's own measure: "📖 On Dot products you are at 62%, steady. A right answer pays 🪙 40; a miss costs 🪙 40." The topic's rule and a worked example fold under one line, to be read before the cup is thrown, so a knight who is shaky on it can learn it first or walk on.
- **📱 The fight's tag row.** Under the scene the combo pill and the strike's speed, "⚡ Swift strike ×1.5", shared a row that could not wrap, so on a phone, once the pill carried the crit chance, the streak, the satchel and the egg, both were squeezed and each broke over two lines. Now the row wraps: the speed keeps its one line, beside the pill when there is room and under it at the right when not.
- **🎯 Today's quarry, weighed.** The quarry at the head of the campaign said what a win over it pays today, but not what the fight would take, while every open fight on the map carried that reckoning. Under its purse it now carries the same line: "🗡️ 3 plain blows fell it · 💔 9 of its blows fell you", so a fight picked for its gold is weighed as a fight too.
- **⟳ The fading purse, said whole.** The title's offer to bring back what is fading said "🪙 10 each" and left out the 🪙 25 the yard adds for the last one. It now says the purse whole, as the yard pays it: "⟳ 3 topics are fading · 🪙 10 each, 🪙 55 for all of them", and one topic alone, which is also the last, as "🪙 35 to bring back".
- **🔂 Relentless elites.** An eighth twist a beaten foe can come back with. A miss in a fight brings the same riddle back once and then moves on, so a shaky topic could slip away. A relentless elite will not let it: once you miss a riddle, every fresh riddle it asks is on that topic, said above the question ("🔂 Relentless: it keeps on Dot Product until you answer a fresh one right."), until you answer a fresh one right. The riddle asked again after a miss does not end it, and an old riddle never cuts in while it keeps on a topic. The victory card reads it back: "🔂 The relentless foe kept on a missed topic 2 times, and you shook it off every time." Nothing new is saved.
- **🌀 Shifting elites.** A ninth twist a beaten foe can come back with. A fight can ask one topic two or three times running, and then the second is answered on the first one's rule without choosing it. A shifting elite never asks the same topic twice running: after its first riddle, each fresh one is on another topic of the fight, so the rule has to be picked every time, as mixed practice asks. The riddle asked again after a miss is still the same riddle, and an old riddle keeps its topic. The Bestiary lists it with the other twists. The victory card reads it back: "🌀 The shifting foe moved you to a new topic 4 times, and you got the first answer right 3 of 4 times." Nothing new is saved.
- **🙈 Hooded elites.** A tenth twist a beaten foe can come back with: "🙈 Hooded: its answers stay hooded until you ask to see them, so work each riddle out before you look." Each riddle's answers sit under one button, "🙈 Worked it out? Show the answers", so the working comes first and the four answers only check it, the way a test with no choices asks. A key pressed for an answer lifts the hood first, and a ladder's steps and a rite's motes are left as they are. The fresh-twists rule, the Bestiary and the full set now count ten twists. Nothing new is saved.
- **⭐ Call out an elite.** A win over an elite, while the sitting still has twists to fell, puts a call on the victory card: "⭐ Word of your win spreads, and an elite will answer a call: 9 twists still to fell this sitting.", with what the twist does ("🌀 Shifting: it never asks the same topic twice running, so every riddle needs its rule found afresh."), the sums of the fight and one button, "⭐ Call out a 🌀 Shifting Gnoll". It is the same foe again at once, as an elite with a twist not yet felled, so a knight chasing the full set can chain elites by choice rather than wait on the dice. It is asked for, never forced, a plain win offers nothing, and nothing is saved.
- **🙈 Hooded practice.** One button under a drill in the Training Grounds, "🙈 Hood the answers: off", turns the hooded elite's habit on for the sitting: each question's answers wait under "🙈 Worked it out? Show the answers" until asked for, so the working comes first. A ladder's easier forms and a built answer are left as they are, and the button turns it off again. Nothing new is saved.
- **📜 Name it as you go.** One more button under a drill in the Training Grounds, "📜 Name the rule after: off". With it on, a right answer is followed by "📜 Which rule did that?" and four rules, the topic's own and three others, and the knight picks the one that did the work: getting a riddle right by feel is not the same as knowing the rule behind it. A pick is marked and counted for the sitting ("Named 3 of 4 as you went this sitting"); a miss already shows the rule, and a first meeting and a ladder's steps are left as they are. Nothing is saved.
- **⭐ Twists felled this sitting.** Each elite twist you fell is kept for the sitting, so a sitting can set out to collect all nine. The victory card says when a twist is new to the sitting and how many you have ("⭐ A twist new to this sitting: 🌀 Shifting, 3 of 9 felled."), and the Bestiary's list of twists marks the ones felled and counts them. Nothing new is saved.
- **⭐ Fresh twists first.** While the sitting has twists still to fell, a beaten foe that comes back as an elite comes with one of those, so all nine can be collected in nine elite wins rather than the twenty-five or so the dice would take on average. The odds of an elite are as they were, a twist owed after a fall is still the one owed, and once all nine have fallen any twist can come again. The Bestiary's list of twists says how many are left ("⭐ An elite comes with a twist you have not felled this sitting while any are left: 4 to go."). Nothing new is saved.
- **⭐ The full set.** The win that fells the last of the nine twists in a sitting drops an epic find at the least, as a realm march does, and the victory card says so ("⭐ Every twist felled this sitting, all 9: the last was 🔂 Relentless. The full set: an epic find at the least."). Only that win: a twist felled again does not finish the set twice. Nothing new is saved.
- **⭐ Twists, in the tally.** The sitting's tally on the map says, beside the elites felled, how many of the nine twists have fallen ("⭐ 3 elites, 2 of 9 twists"), or "all 9 twists" once the set is done, so the set can be followed between fights. Nothing new is saved.
- **🦓 Odd one out.** A ninth rule drill in the Training Grounds. Four riddles: three of one topic you have met, and one of another topic with a different rule. Which one needs another rule? Tap it before working any. The reveal names both topics ("🦓 Spotted: that one is Trace, and the other three are Dot Product.") and shows both rules side by side, and a miss offers practice on the three's topic. It wears a zebra, its own mark, so on a phone it is not taken for What kind of answer?, which keeps the puzzle piece. It counts toward the rule bounty, pays its drill's purse for five in a row, and joins the Mixed deal. Nothing is saved.
- **🔗 Match up.** A tenth rule drill in the Training Grounds. Three riddles of three different topics, one you have met, and their three answers shuffled under them. Tap a riddle, then the answer it gives; tap the riddle again to undo a pair. The kind of answer, its size or its sign often tells you whose it is before any working. The third pair checks the round: "🔗 All three matched." or "Matched 1 of 3", with each riddle's own answer shown and practice offered on one you missed. It counts toward the rule bounty and the five-in-a-row purse, and the mixed drills deal it too. Nothing new is saved.
- **🪞 Same rule?** An eleventh rule drill in the Training Grounds. Two riddles, one of a topic you have met, and the call is whether one rule answers both or each needs its own, before working either. About half the time both come from the same topic. The reveal names the rule, or both rules, and a wrong call offers practice on the other topic. It counts toward the rule bounty and the five-in-a-row purse, and the mixed drills deal it too. Nothing new is saved.
- **🧱 Order the working.** A twelfth rule drill in the Training Grounds. A riddle of a topic you have met, and its working with the steps shuffled: tap them in the order they go, from the first move to what it comes to. Each step laid takes its number. Every working runs the rule first, then this riddle's numbers, then what they mean, and a ladder's rungs climb one on the last, so laying them out is reading a derivation for its shape. A step out of turn ends the round, says which step it was and which comes before it, shows the working in order and offers practice on the topic. Only riddles with three to five steps and no figure are dealt. It counts toward the rule bounty and the five-in-a-row purse, and the mixed drills deal it too. Nothing is saved.
- **🕳️ Fill the gap.** A thirteenth rule drill in the Training Grounds. A riddle of a topic you have met and its working, with one step left out, and three steps to fill the gap: its own, and the same step from two other riddles of that topic, so all three read alike and only the numbers tell them apart. Picking one fills the gap with the right step, in green; a wrong pick says it came from another riddle and offers practice on the topic. It counts toward the rule bounty and the five-in-a-row purse, and the mixed drills deal it too. Nothing is saved.
- **📈 A hunt for topics lifted.** The bounty board can ask "Lift 2 topics up a band in fights you win", for 🪙 90 a topic. A fight you win counts each topic it carried over a line between weak, shaky, steady and solid, the same "· now steady" the victory card already shows, once a fight however many lines it crossed. A topic that dipped and came back in the same fight counts nothing. While the hunt stands, a riddle whose right answer would carry its topic over a line says so on the question: "📈 a right answer lifts it to steady". Hunt or no hunt, the answer that carries a topic up into shaky or steady says so over the knight as it happens, "UP TO STEADY", the way solid has its MASTERED banner. Every other bounty asks for more riddles or cleaner wins; this one asks for getting better at something. It is rolled once you have met a topic, its row on the map points at the next fight, and it is the twelfth kind, kept in its place for the save code. Nothing new is saved.
- **⬆️ A hunt for reaches.** The bounty board can ask "Reach a step higher and answer 2 right", for 🪙 80 a reach. A campaign riddle swapped for one a step harder and then answered right counts once; a reach missed, and the plain second go that follows it, count nothing. While the hunt stands, the reach button and the note on a reached riddle say how far it has come ("🎯 1 of 2 for a bounty"), so the choice to try something harder is made knowing it pays. It is rolled once a foe is beaten, its row on the map points at the next fight, and it is the thirteenth kind, in its place for the save code. Nothing new is saved.
- **💪 A hunt for comebacks.** The bounty board can ask "Win 2 fights from a quarter of your health or less", for 🪙 150 a fight. A campaign fight won after the knight's health fell to a quarter or less counts once, however much health came back before the end. Health that low is when retreat is most tempting, and the comeback's quarter more gold was the only reason to stay; the hunt asks for it outright. While it stands, the line under the scene says what a win is worth to it the moment the comeback is earned ("💪 comeback +25%  ·  📜 a win here makes 1 of 2", and "a win here pays 🪙 300" one short). It is rolled once a foe is beaten, its row on the map points at the next fight, and it is the fourteenth kind, in its place for the save code. Nothing new is saved.
- **✋ A hunt for bare wins.** The bounty board can ask "Win 2 fights without spending an item", for 🪙 70 a fight. A fight won with no draught drunk, no insight burned, no rune broken and no feather spent on a fall counts once. An insight burns wrong answers away and a draught buys back the health a slip cost, so a bare win is one your own answers carried. While the hunt stands, the fight's bar says whether this fight can still count ("✋ No item spent · a win makes 1 of 2"), and goes dim the moment an item is spent ("✋ An item spent · this win will not count"). It is rolled once a foe is beaten and you carry an item to leave unspent, its row on the map points at the next fight, and it is the fifteenth kind, in its place for the save code. Nothing new is saved.
- **🛡️ A hunt for parries.** The bounty board can ask "Parry 2 blows a miss would land", for 🪙 110 a blow. Five right answers in a row earn a parry, and each blow it turns away counts one. Every other hunt is met by winning or by answering; this one asks for a streak held long enough to earn a parry and then a fight carried on past the slip. While it stands, a ready parry says beside the streak what the blow it turns away makes of the hunt ("🛡️ parry ready  ·  📜 a parried blow makes 1 of 2", and "a parried blow pays 🪙 220" one short). It is rolled once a foe is beaten, its row on the map points at the next fight, and it is the sixteenth kind, kept last for the save code, whose four bits it fills. Nothing new is saved.
- **🕰️ A hunt for old riddles.** The bounty board can ask "Remember 3 old riddles from earlier realms", for 🪙 60 a riddle. It is rolled once a foe past the first realm is beaten, each old riddle answered right counts one, and its row on the map points at the next fight past the first realm that is not a boss's, where old riddles come. It is the eleventh kind, kept last for the save code. Nothing new is saved.
- **🕰️ Old riddles.** A campaign fight asked only on its own realm's topics, so ground won in an earlier realm came back only in the yard or under a boss. Now, about one riddle in six, a fight past the first realm asks instead on a topic of an earlier realm that you have met and this realm does not ask, the one the mastery model most wants back, said above the question: "🕰️ An old riddle from the Vale of Vectors: remember it, and it lands half again as hard." A right answer says REMEMBERED on the scene, and the victory card counts them ("🕰️ Old riddles from earlier realms: you remembered 2 of 3."). Bosses already reach back, a scholar keeps to its topic, and a riddle asked again after a miss is never an old one. Nothing new is saved.
- **🌫️ Veiled elites.** A seventh twist a beaten foe can come back with: "🌫️ Veiled: its riddles come without their names, so tell the rule from the question alone." A fight names every riddle's topic above it, so a knight knows which rule to reach for before reading; a veiled elite's riddles say only "🌫️ Veiled: name its rule yourself", the skill the Name the rule drill trains. A rite's steps, the reveal and every help are as they were, and it is rolled as often as the other six.
- **🎲 Rule drills, mixed.** The Training Grounds' rule drills gain a ninth button, Mixed: each round is dealt at random from the drills on offer (Name the rule, Which is bigger?, How big?, Smallest first and the rest), never the same drill twice running, so the check has to be chosen as a fight would ask it. A line on each round says "🎲 Mixed drills · round 4 · 2 of 3 right so far"; back to the drills ends it, and nothing is saved.
- **📋 A mark, as it moves.** The tag row says a campaign fight's grade so far, but a mark won or lost changed it without a word. Now a toast says it as it happens, with the grade it leaves: "🔥 A streak of five: that mark is held. Grade S so far.", "🎯 A miss: the no-miss mark is lost. Grade A so far.", "❤️ Half your health or less: that mark is lost", and "❤️ Over half your health again: that mark is back". Nothing is saved.
- **🪜 Smallest first.** An eighth rule drill in the Training Grounds: three riddles of one topic you have met, lettered A, B and C, to put in order of their answers, smallest first, before working any. Tap the smallest, then the next (a second tap takes it back), and the third falls into place. The reveal gives the order and every answer, and a wrong order names the pair it swapped: "🧭 C went before A, but A is −3 and C is 12: A is smaller." Five right in a row pays the drill's purse, and nothing is recorded.
- **📋 The grade, as it stands.** The three marks that make a grade were read only on the victory card, after the fight. In a campaign fight the tag row now says the grade the fight would get if the foe fell now, and each mark: "Grade A so far 🎯✓ 🔥3/5 ❤️✓". A miss turns 🎯 to ○, and the streak counts to five. Nothing is saved.
- **🔢 How big?** A seventh rule drill in the Training Grounds: one riddle of a topic you have met, and four buttons, Under 1, 1 up to 10, 10 up to 100 or 100 or more. Call about how big its answer is, sign aside, before working it, the check that catches a slip of a whole order (a square left unsquared, a factor dropped). A negative answer's reveal says "🧭 Sign aside: −12 is as big as 12"; five right in a row pays the drill's purse, and nothing is recorded.
- **📜 The rule, to bring it back.** A weak topic being brought back in the Training Grounds was asked cold, its rule shown only after a miss. Now the first question on it in a drill folds the rule and its example above: "📜 The rule for Dot Product, to bring it back", closed until tapped. Nothing is saved.
- **🏅 The run hunt, in the fight.** With a hunt for wins at S in a row on the bounty board, the fight's line now says when an S here fills it: "🏅 an S here makes 2 in a row · fills the run hunt, 🪙 400". A miss takes the line away, as before. Nothing is saved.
- **📜 The slip's rule, in the yard.** Leaving a mixed drill that missed a topic folds that topic's rule under the drill of it: "📜 The rule for Dot Product, before you drill it again". It stays closed until tapped. Nothing is saved.
- **🍀 Fortune, near.** After two plain finds in a row the map's card says one more turns fortune: "🍀 2 plain finds in a row: one more, and fortune turns". Nothing is saved.
- **🍀 Fortune, in the tally.** The sitting's tally counts the chests that fortune turned: "🍀 fortune turned 2 times". Nothing before the first; nothing is saved.
- **📜 The rule, after a slip.** A won fight where a topic slipped folds that topic's rule under what the fight taught, the one that fell furthest: "📜 The rule for Dot Product, while the slip is fresh". It stays closed until tapped; a clean win shows none. Nothing is saved.
- **🍀 Fortune, on the road.** Once fortune has turned, the victory card's line for the next fight says it too: "🍀 A chest there finds rare at the least." Nothing is saved.
- **🏅 A hunt for a run at S.** The bounty board can ask for wins at S in a row: "Win 3 fights in a row at grade S · 🪙 600". Its count is the longest run reached while it stands, and its row on the map points at the next fight. Nothing new is saved.
- **🍀 Fortune, on the map.** Once fortune has turned, the map's card says so under what the next fight pays: "🍀 Fortune has turned: your next chest finds rare at the least". Nothing is saved.
- **🍀 Fortune turns.** Three campaign chests in a row that find something plain (common or uncommon), and the next chest finds rare at the least, said on its card: "🍀 3 plain finds in a row, and fortune turns: a rare find at the least." A finer find starts the count again. It lasts the sitting; nothing is saved.
- **🎁 A sure chest on the road.** When an S in the next fight would make the third win at S in a row (or the sixth, and on), the victory card's "Next on the road" line says so: "An S there makes 3 wins at S in a row: a sure chest." Nothing is saved.
- **🏅 The best run, in the tally.** The sitting's tally on the map now says the longest run of wins at S beside their count, once a run reaches two: "🏅 5 at S, 3 in a row at best". It stays one part, so a phone wraps around it whole. Nothing is saved.
- **🏅 The run, on the map.** The map's card, under what the next fight pays, now says the run of wins at S behind you and what an S next makes of it: "🏅 2 wins at S in a row behind you · an S next makes 3: a sure chest". Nothing is saved.
- **🎁 Three at S, a sure chest.** Every third win at S in a row pays a sure chest, a rare find at the least, said on the victory card: "🏅 3 wins at S in a row: a sure chest, a rare find at the least". The fight before it says so on the line under the foe, "🏅 an S here makes 3 in a row: a sure chest", until a miss. Nothing is saved.
- **🏅 A run lost in a fall.** A fall ended a run of wins at S without a word, while a win short of S said so. Now the fall card says it too: "🏅 The fall ends your run of 3 wins at S in a row." Nothing is saved.
- **🏅 The run, in the fight.** Once a win at S has gone before, the line under the foe says what an S here makes of the run, "🏅 an S here makes 4 in a row", until the first miss rules the S out. Nothing is saved.
- **🏅 Wins at S in a row.** A second win at S in a row now says so on the victory card, under the grade: "🏅 3 wins at S in a row · best this sitting 4", or "a new best this sitting" once it passes an earlier run. A win short of S, or a fall, ends the run, and a win that ends a run of two or more says that too. A retreat leaves it standing. Nothing is saved.
- **📱 The sitting's tally, kept in parts.** On a phone the map's tally of the sitting runs to two or three lines, and a line could break inside a part, "best" at one end and "streak 7" on the next. Each part now keeps together, so the tally breaks only at a dot between parts. Nothing is saved.
- **🏅 Wins at S, in the sitting's tally.** The map's tally of the sitting counts the campaign wins graded S, once there is one: "· 🏅 2 at S". Nothing is saved.
- **🏅 The grade hunt, in the fight.** While the board asks for wins at S and no answer has missed yet, the line under the foe says "📜 an S here pays 🪙 160". The first miss takes the words away. Nothing is saved.
- **🏅 A hunt for the top grade.** The bounty board can ask for wins at grade S: "Win 2 fights at grade S · 🪙 320". Its row on the map points at the next fight and says what an S takes. Nothing new is saved.
- **🧩 The wrong kind, after a fall.** A fall whose misses picked the wrong kind of answer offers the drill that sorts kinds: "🧩 Sort what kind of answer · the wrong kind twice in this fight". Nothing is saved.
- **⭐ The elite owed.** Felled by an elite, the fall card offers it again, twist and all: "⭐ Face the swift Bramble Goblin again · its full reward and a sure chest". The plain retry still rolls the dice, which usually bring the foe back plain. Nothing is saved.
- **🧩 Kind slips, counted.** Each miss in a fight or the Training Grounds that picked the wrong kind of answer counts for the sitting, and the rule drills' "🧩 What kind of answer?" button says so: "🧩 Twice this sitting you picked the wrong kind of answer". Nothing is saved.
- **⭐ An elite hunt.** Once you have beaten a campaign foe, the bounty board can ask "Fell 2 elites · 🪙 300". Its row on the map points at the last foe you beat in the realm you are in, since an elite is a beaten foe come back, and facing an elite the line under the foe says what felling it does: "📜 felling it pays 🪙 300". A bounty is stored in the save as before; nothing new is saved.
- **🧩 The wrong kind, named in the yard.** A miss in the Training Grounds now says it too, when the pick is another kind of thing than the answer: "🧩 You chose a number, but this comes out as a vector: a list of components, one for each direction." Nothing is saved.
- **🧩 The wrong kind of answer, named.** In a fight, a wrong pick that is another kind of thing than the answer (a number where a matrix product gives a matrix, a value where a derivative gives a formula) gets one more line: "🧩 You chose a number, but this comes out as a matrix: a grid of numbers in rows and columns." That is the slip of a wrong rule, not of a sum. Nothing is saved.
- **⭐ The elite twists, in the Bestiary.** Once you have beaten a foe, the Bestiary folds a list under its count: the six twists an elite can come back with, each with its sign and what it does, so you can meet an armoured or a scholarly foe knowing what it asks of you. Nothing is saved.
- **⭐ Elites, in the sitting's tally.** The map's tally of this sitting counts the elites you have felled, once there is one, beside the victories, gold, best streak and heaviest blow. Nothing is saved.
- **🧩 What kind of answer?** A sixth rule drill in the Training Grounds: one riddle of a topic you have met, and four buttons, A number, A vector, A matrix or A formula. Call what kind of thing comes out before working it, the check that catches a wrong rule (a dot product is one number; a matrix times a vector is a vector; a derivative is still a formula). The reveal gives the answer, what makes it that kind and its working; five right in a row pays the drill's purse, and nothing is recorded.
- **⭐ The elite odds, on the map.** Under the realm you are in, once you have beaten a foe there, one line says that a beaten foe comes back as an elite 1 fight in 4, paying its first-clear gold again with a sure chest. Nothing is saved.
- **➕ What sign?** A fifth rule drill in the Training Grounds: one riddle of a topic you have met, and three buttons, Positive, Negative or Zero. Call the sign of its answer before working it, the cheapest check there is (a length is never negative; a determinant can be any of the three). The reveal gives the answer with its working, five right in a row pays the drill's purse, and nothing is recorded.
- **📚 A scholar's challenge.** A campaign victory over a foe you had already beaten offers "📚 Face a scholar: every riddle on Dot Product": the same foe again as a scholarly elite, asked for rather than rolled, drilling the topic of that realm you know least for an elite's full reward and a sure chest. It shows only while that topic is short of solid.
- **📚 The scholar's topic, named.** A scholarly elite's health bar names the topic it is asking on ("📚 Dot Product"), so the knight sees which weak spot the fight is drilling.
- **📚 Scholarly elites.** A sixth elite twist: a beaten foe can come back Scholarly, and every riddle it asks is on the topic of its realm you know least right now (topics you have met, never one you have not). So the elite is a fight against your weakest spot, aimed where practice pays most.
- **🧭 What settled it.** Under the reveal in Which is bigger?, one line says whether the sign settled it ("A is negative, B is positive: the sign settled it"), or only the size, and that of two negatives the one nearer zero is bigger.
- **⚖️ Which is bigger?** A fourth rule drill. Two riddles of one topic you have met, side by side: whose answer is bigger? Judged by size and sign, before working either out, which is the check that catches a slip a sum hides. Only topics whose answers are plain numbers are asked, and the reveal gives both answers with the working.
- **📜 The last riddle of a riddle bounty.** When "Solve 20 riddles" is one short, the riddle that would pay it says so beside its topic: "📜 last riddle · 🪙 140". Further off it says nothing, so the heading stays short on a phone.
- **🛠 The slip, by hand.** Leaving a mixed drill offers the topic it missed most again, and now, under it, the workshop that shows that topic working: "🛠 See Dot product work by hand · 🎯 Dot Product Workshop".
- **📜 The win that pays, in the fight.** When "Win 3 battles" is one win short, a campaign or arena fight says so under the foe, "📜 this win pays 🪙 210". Further off, the map's count says enough.
- **📜 A clean-win bounty, in the fight.** While "Win 2 fights without a single miss" is on the bounty board, a campaign or arena fight with no miss yet says what a clean win brings, "📜 a clean win pays 🪙 340". The first miss takes the line away, as it takes the chance.
- **📜 A crit bounty, in the fight.** While "Land 6 critical strikes" is on the bounty board, the line under the foe says how many more crits pay it, "📜 2 more crits pay 🪙 192", counted across fights as the bounty is.
- **📜 A streak bounty, in the fight.** While "Reach a streak of 12" is on the bounty board, the streak counter under the foe says how far it is from paying: "streak 5 · 📜 7 more pays 🪙 240". A miss puts the count back up with the streak.
- **✨ A new bounty, marked.** When a bounty is paid, the one that takes its place on the board is marked "✨ new" on the map until you first move it, so coming back from the banner you can see what has just been offered.
- **📜 The rule bounty, counted in the drill.** A right call in Name the rule, Find the question or Check the work that moves the rule drills' bounty says so under the call, "📜 Bounty: 3 of 8 right calls", and "· 1 to go" when one is left. The call that finishes it is paid by the banner as before.
- **📜 A bounty for the rule drills.** The bounty board can now ask for right calls in the rule drills, "Make 10 right calls in the rule drills · 🪙 120", counted across Name the rule, Find the question and Check the work. It is rolled only once the drills are on offer, and its row on the map sends you to the Training Grounds.
- **🧐 Your own slips, checked.** A slip that caught you this sitting comes back in Check the work as the squire's: half the time the topic is one you slipped on, and a squire who slips there makes your very slip, named on the reveal as "a slip you made earlier this sitting".
- **🪙 A purse for a run.** The first time a run in Name the rule, Find the question or Check the work reaches five in a sitting, that drill pays 🪙 20, said under the call, once a sitting in each. The Rule drills panel says so.
- **📜 What the rule drills came to.** Back from Name the rule, Find the question or Check the work, the Rule drills panel says what this sitting came to under its buttons, "This sitting: Named 7 of 9 · Checked 4 of 5", only for the drills played.
- **📜 The rule drills, in a panel of their own.** On a phone the Training Grounds' first panel ran to eight tall buttons, and Name the rule, Find the question and Check the work looked like more drills that pick topics. They now sit under their own heading, Rule drills, with one line on what they are.
- **🔥 A run in the rule drills.** The yard's own drills count right answers in a row, but Name the rule, Find the question and Check the work only kept a tally. Each now says a run of right calls from three, "Named 7 of 9 this sitting · 🔥 4 in a row", and a wrong call ends it.
- **🧐 Check the work.** A new drill in the Training Grounds. A met topic's question comes with an answer already written under it by a squire: about half the time the right one, otherwise a wrong one, a slip the topic is known for where it has them. The knight says right or slip before working anything; the reveal says which, names the slip and shows the working, and a miss offers the topic's drill. Checking an answer is its own skill, the one a knight needs on their own work. Nothing is recorded; the tally is the sitting's.
- **↺ The second goes, counted.** A miss in a drill now brings one like it, but leaving the drill said nothing of how those second goes went. The drill's summary now says so, as "↺ 2 of 3 second goes landed", which is whether the explanation after a miss was used.
- **📜 The rule, in the yard.** A miss in a fight restates the topic's rule, and a second miss on it brings a worked example, but a miss in the Training Grounds showed only that problem's working. Now a drill does the same: the rule under every miss, and the worked example from the second miss on a topic in that drill.
- **↺ One like it, in the yard.** A miss in a fight brings a question like it next, so the explanation just read is used at once, but the Training Grounds moved straight on to whatever the drill picked. Now a miss there asks the same topic again at the same rung, marked "↺ one like it", with "The next one is like it" under the answer and "Got it this time" when the second go lands. A second go is never followed by a third.
- **💔 The retry, reckoned.** Felled, the knight is offered the fight again at the health the retreat left, or after a paid rest, with nothing to weigh the rest by. Under the two buttons the fall card now says how many of the foe's blows would fell them each way, by the map's own sum: "💔 3 of its blows fell you at ❤️ 40 · 7 after a rest".
- **❤️ Healed by a find.** A plate from the victory chest adds its health at once, but the card under it still said "You are at ❤️ 30 of 100" and offered a paid rest the knight no longer needed. Once the find lifts the knight to half health or more, the warning and the rest now go, as they do after a rest.
- **📜 A topic bounty, stood on.** A bounty such as "Solve 6 × Dot products" said where it is earned but not where the knight stands on the topic. Its row now says that too, "📖 You are at 41% on it, shaky", so a bounty on a weak topic reads as the practice it is and one on a solid topic as easy gold.
- **🗝️ The lock's odds, read.** The chest riddle offered to raise the find a rarity without saying what the riddle would be on, though the dicer and the wayfarer now say theirs. Its button now carries the topic and where the knight stands on it, "📖 On Dot products: you are at 62%, steady", so the lock is riddled knowing the odds.
- **🗺️ The find, on the road.** A blade or a plate in the victory chest said how it compared with what the knight wore, but not what that meant for the fight ahead. Its card now carries the Smithy's own sum for the next foe on the road, said only when it helps, for instance "🛡️ Meadow Slime, next on your road, needs 9 blows to fell you in this · 6 now", so a find is weighed by the fight it is for.
- **🎁 A find, reckoned.** A blade or a plate from the victory chest is worn at once, but the sums already on the victory card (the next fight on the road, Sir Corvin's duel) were reckoned for the knight before it, so they went stale the moment the chest closed. Closing the chest now reckons each of them again and says what moved: "💔 7 of its blows fell you (before the Orthogonal Plate: 💔 5)", so a find shows what it is worth in the very next fight.
- **📜 A shorter Saga.** Every chapter not yet read had a card of its own saying which boss to beat, seven of them
  for a new knight. Now only the next chapter keeps its card, and the ones further on wait in one short list, a line
  each ("Chapter 3 of 8 · after the boss of Cliffs of Change"), so the chapters read sit near the top.
- **📚 A shorter Tome.** Under its index of every workshop, the Tome went on to give each one a card of its
  own, forty-odd paragraphs, so the lessons at the foot of the page sat thirty screens down on a phone. Those cards
  now wait behind one line that counts them ("＋ What each of the 57 workshops does"), which opens in place and stays
  open for the sitting. Every workshop still opens from its chip in the index. Nothing new is saved.
- **🧮 Room for the scratch pad.** In a fight on a phone the floating 🧮 button sat on top of the last skill or
  item in the bar. While it shows, the screen now ends with a strip as tall as the button, so scrolled down every
  skill, item and the Retreat sit wholly above it; where the button is hidden, so is the strip. Nothing new is saved.
- **🧮 The scratch pad sits in the fight's bar.** Even with room left under it, the floating 🧮 button still
  covered a skill until the page was scrolled. In a fight the pad is now the last chip in the skill bar ("🧮 Scratch
  pad"), tapped to open and tapped again to close, so nothing floats over the fight and no strip is left under it.
  The training ground keeps its corner button. Turned off in Settings, it is gone from both. Nothing new is saved.
- **🛤️ A shorter victory card.** A win that meets the whole road (a scout, a wayfarer, a campfire, a peddler
  and a dicer) shows the first two and folds the rest behind one line that counts them ("＋ 3 more on the road"),
  which opens in place and stays open while the card redraws. "Fight again" and the Smithy share one row, so the
  way back to the map sits higher on a phone. Nothing new is saved.
- **💫 Dazed.** A beaten foe lies where it fell with three little gold stars circling its head until the
  victory card comes up.
- **🛡️ Dents.** The knight wears their wounds as well: each quarter of their health lost beats a dent into
  the plate, the breastplate first, then the helm, then the other side, and the dents go as health comes back.
- **🗺️ A waymark.** The first fights in a realm where nothing has been beaten yet open with the realm's
  name across the screen in its own colour and a line of what its land is made of, until a foe of it falls.
- **🌕 The sky.** Each sitting every realm has its own sky, shown on its heading on the map and said as a
  fight there starts: a gold moon pays a quarter more gold for every victory, a fair wind lands your blows a
  fifth harder, a mist has foes strike a fifth lighter, and now and then the sky is plain. It is kept for the
  sitting, so each sitting gives a reason to pick one road over another. Campaign fights only; nothing is saved.
- **🎪 The weekend fair.** On a Saturday and a Sunday, by your own clock, every campaign victory pays a
  fifth more gold, on top of a gold moon, and the victory card says so. From Thursday the map's hero card
  says how soon the fair opens, and while it is on it says so until Sunday midnight. It is worked out from
  the date, so nothing is saved.
- **🎶 A ballad.** Every victory card sings the fight in a line of verse under the foe's fall: a win from
  the brink, a fight with no miss, a killing blow far past need, a long streak, a bold or guarded stance, an
  omen overhead, or a win that was hard work, whichever is most worth remembering. The words turn with the
  foe, so the same feat reads fresh next time. It is only words: it pays nothing and nothing is saved.
- **📖 The sitting's tale.** Every campaign victory's ballad is written into the tale of the sitting, with
  the foe and the grade it was won at, kept folded on the map under the sitting's tally. Opened, it reads newest
  verse first as the story of the session so far: the last twelve verses, and a count of the rest. Nothing is saved.
- **⭐ Honours.** Your knight wears what you have done: a gold star in the ring on the shield for every
  realm whose boss has fallen, a gold circlet on the helm (with a gem for each) once a realm is beaten at S foe
  by foe, and a shining blade from the third boss on. The victory card says when a win adds one. It is worked
  out from the foes you have beaten, so nothing new is saved.
- **🔥 Second wind.** Once a campaign fight, a blow that would fell the knight leaves them
  standing at 1 health instead, with SECOND WIND on the scene. The question after it is a last
  stand ("You are hanging on at 1 health. Answer correctly to strike twice as hard!"), and a
  right answer to it lands twice as hard. The next blow that would fell them does, so resting
  and answering well matter as much as ever, but a fight on the edge turns on one question
  rather than a stray roll. The arena, the Deep, rites and the daily keep their own stakes, and
  nothing is saved.
- **Every answer, right or wrong, comes with a worked explanation** in plain language —
  the actual arithmetic of that specific problem, not a generic rule restated.
- **📖 A topic is taught before it is tested.** Recognising, judging, choosing and
  producing are four different things to ask of a learner, so a topic is walked up four
  rungs rather than dropped at the top:

  | Rung | What you are asked |
  |---|---|
  | 📖 first meeting | The rule, one small instance of it, a whole problem worked through (folded away), then an easy question with **three** answers and small numbers. Nothing strikes you for getting it wrong. |
  | ⚖️ true or false | A claimed answer, and you say whether it is right. A false claim is always one of the mistakes the question can diagnose, and the reason is read out either way. |
  | 🎯 choose | The question as it always was: four answers. |
  | 🧩 build it | No answers offered. A vector or matrix is assembled from number tiles, slot by slot; a whole number is typed. It strikes as a Perfect Strike does, ×3. |
  | 🔍 find the slip | Past the ladder, about one question in five. A squire's wrong answer, and which of three named mistakes made it. |

  **Where a topic stands is not stored anywhere.** It is read off *effective* mastery —
  the faded number that already sets difficulty — so a topic left alone for a month walks
  itself back down the ladder and is re-introduced, nothing is added to a save or a knight
  code, and a knight who existed before the ladder did is placed by what they know. The
  two easy rungs count for six-tenths of an answer in the mastery model, because saying
  "true" is weaker evidence than producing the answer; the weights are chosen so a clean
  run climbs exactly one rung an answer. A first meeting that goes wrong draws no blood,
  but it is still a wrong answer in every other respect, so there is nothing to gain by
  missing on purpose. The Training Grounds use the same ladder. The Daily Skirmish does
  not: it is the same twelve problems for everyone. The rooms of a descent — seams,
  thickets, ward-stones, tables, the scriptorium — keep their four answers, because each
  stakes its own thing on the answer, but a topic at its first meeting now arrives there
  with the rule above the question. That card draws nothing from the dice, so a room
  rebuilt from its seed on resuming a run is the room that was left.
- **The map opens on what to do next.** One card above everything else names the single
  thing the campaign is waiting on — the next foe, with the realm's progress as pips — and
  has one button for it. A descent left in flight outranks it; a knight who has not seen
  the cellar and has beaten nothing is sent there, while one who walked out early and has
  fought since keeps the campaign, with the cellar still offered first below. Health
  carries from fight to fight, so a knight below half is shown their health and what a miss
  against that foe costs, worked out, with a priced night's camp offered ahead of the fight
  when the purse can pay for it. Beneath, at most three smaller lines appear only when true: a
  streak, the weakest topic (one tap drills it), and a bench with something to make. A
  knight with nothing pressing sees none of them.
- **The campaign is a road.** The eight realms are stones on a winding path — won,
  where you are (with your progress), or sealed — with the road behind you in gold. Each
  realm's fights fold away beneath its heading, and only the realm you are working through
  is left open; tapping a stone opens its realm. Every fight is still on the page.
- **The title knows you, and the hall has doors.** A returning knight sees their banner,
  name, champions beaten and topics solid instead of the rules of play, which are kept for
  somebody who has not been down to the cellar and has beaten nothing. *Switch* opens the hall: a door for each
  knight, hung with their own banner, the one being played lit, with rename, move and
  erase beneath it as before, and a door for a new knight.
- **Answers are lettered tiles.** Short answers sit two by two so they can be compared at a
  glance; anything longer than about fourteen characters keeps the full width, so a minus
  sign is never squeezed out of sight. The tile you choose is marked ✓ or ✗ as well as
  green or red. On a keyboard, **1–4** or **A–D** answers and **Enter** moves on — never
  while the scratch pad is open, and never for an answer Insight has burned away. There is
  deliberately no countdown ring: nothing moves on screen while a question is waiting.
- **The end of a fight says what it taught.** Under the gold and the experience, the
  victory and defeat panels list each topic whose mastery moved — *Dot Product 0% → 30%* —
  with the rung it will be asked on next. Falls are listed as well as rises; being shown
  the working moves nothing and so lists nothing.
- **Every topic has a rule card.** Thirty-seven were written beside their generators; the
  other thirty-three — the simpler topics, which went without on the theory that they
  needed no introduction — fall back to `RULES`.
- **📌 Kept numbers.** The scratch pad works one sum at a time and most questions are two
  or three sums and a comparison. **Keep** pins a result beside the question until the
  next one, so the first product of a determinant does not have to be held in your head
  while you work out the second. Tapping a kept number drops it back into the sum.
- **🔎 Show me the working.** Every question carries a way out for a player who is
  genuinely stuck: ask, and the problem is worked in front of you in numbered steps,
  ending on the answer. Twelve topics are worked from a hand-written ladder — pick *u*,
  differentiate it, rewrite, integrate — and the rest from the explanation of that exact
  instance. It exists because every other teaching in the game arrives *after* you commit,
  which means the only route to it is a guess, and a lucky guess banks mastery nobody has.
  What it costs is the strike, not blood: you deal no damage and the streak breaks, but the
  foe's ordinary blow does not land — being shown is not a wrong answer, so it is not
  punished like one. Its wind-up still fires, because that runs on the foe's own clock
  whatever you do. And **the topic records nothing at all** — not a right answer, not a
  wrong one, and not a fresh timestamp either. Being shown is not knowing, so the question
  comes back.
- **💡 A nudge first.** Most players who are stuck need the way in, not the way through.
  Above the working sits a smaller door: the first step of the working on its own, stopped
  short of the answer. Where that step runs on to the answer, it is cut at the sign just
  before, so the sum is set up and left open — *Length is Pythagoras: √(7² + 24²) = …* — and
  a ladder's nudge is its first rung's question, without the rung's answer. A piece of the
  answer the question already shows does not count as a leak; the answer itself counts
  wherever a sum lands on it. Where nothing survives the cut, the topic's rule stands in.
  The question still has to be answered, and a right answer after a nudge lands for half
  the damage and moves mastery by half, because it is only part yours. It is not offered
  in the daily, on a ladder, or on a first meeting or a true-or-false rung, and nothing
  about it is saved.
- **⌨️ Played from the keyboard, read by a screen reader.** Much of the game is tapped on
  things that are not buttons: map doors, the nudge and the working, the settings rows. Every
  one of them is now a named button in the tab order, including the ones drawn mid-fight, so
  Tab reaches it, Enter or Space presses it, and a gold ring shows where the keyboard rests.
  A key that presses a control presses only that one, so Enter on a door, or on a button
  Tabbed onto, never also waves the turn on; a button merely clicked still lets Enter move on,
  the way a picked answer always has. What a turn's verdict says is read out when it lands. Number keys still pick an
  answer, and nothing about it is saved.
- **🔢 Answers found by place.** The answer area is drawn again as a turn moves on, so a button
  found a moment before became a different one after, which tripped a play test. Each answer in a fight
  now carries its place as its id, choice1 to choice4 in the order shown, and the same id holds the same
  answer however often the box is drawn within the turn, so a test or a helper can always find it.
- **Wrong answers are diagnosed, not just corrected** — the game names the misconception
  your specific choice came from before explaining the right method.
- **The same slip twice is called a pattern** — one diagnosis cannot say "again". When a
  knight makes the same mistake a second time in a topic (the same misconception, whatever
  numbers it came with this time), the note beside it says so and asks them to check for
  exactly that before the next pick; a third time says how many. And the first time they
  then answer correctly with that very trap among the choices, the game says they walked
  past it. Counted per knight and per topic, for the sitting only: nothing is saved,
  because last week's slip is not this week's pattern, and what a player knows already
  lives in mastery.
- **↺ One like it, straight after a miss.** An explanation is only worth something if it is
  used, and the usual draw might not bring the topic round again for several questions. So
  in a fight, a miss (or a turn spent being shown the working) makes the next question a
  fresh one on the same topic at the same difficulty, marked *↺ one like it*, and the
  verdict says it is coming. It happens once: a miss on the second go returns to the usual
  draw, so a struggling knight is never held on one topic. Landing it is named. A first
  meeting is left to the lesson ladder, the daily is left as the same twelve for everyone,
  and nothing is saved.
- **🔍 Find the slip.** Choosing among four answers tests a method from one side: getting
  it right. Once a topic is past the ladder, about one question in five asks it from the
  other side. A squire's wrong answer is shown, and the question is which of three named
  mistakes made it, which is only answerable by working the problem and then working each
  mistake far enough to see where it lands. The three are the generator's own diagnoses of
  that question's wrong answers, all different; a question whose diagnoses would quote an
  answer on offer, and so hand the match over, is asked the plain way instead. Nor is the
  squire ever given an answer whose own mistake shares more of its words than the others
  do: "You would need the angle between them" beside "You never need the angle" can be
  matched without working anything, so the squire answers something else, and a question
  where every answer would echo is asked the plain way. Seventy-three of the eighty-eight topics
  can be asked it. The verdict lays each mistake beside the answer it
  gives, with the squire's marked, and then what the problem comes to done right. It
  strikes and is struck like any other question and counts as a whole answer; picking the
  wrong mistake is not recorded as making it. The Training Grounds ask it too; the daily
  and the ladders of complex topics do not, and nothing is saved. Building it also fixed
  the true-or-false claim, whose label style was shrinking a matrix claimed inside it.
- **Figures you can read at a glance** — twenty topics carry a drawn diagram beside the
  question, and a second one beside the explanation. The split is deliberate: the question
  figure is a *prompt*, never a solution. Vector addition draws **u** and **v** and stops
  there; the parallelogram and the resultant only appear once you have answered. A
  determinant question draws nothing, and then shows you the unit square turned into the
  parallelogram whose area is the answer's size. The working says it in words too: a
  determinant of −12 makes "a shape of area 12, flipped over: the minus sign is the
  flip", and 0 presses the square flat onto a line; a 3×3 says the same of the unit
  cube's volume. Six kinds cover it — the plane, a transformed
  grid, a curve, a shaded region, Riemann bars, and a number line with a hole in it.
- **📖 Tome of Lore** — thirteen short pages covering the conceptual spine of both subjects,
  ending with how gradients tie them together.
- **🧭 Workshop index** — the top of the Tome lists all fifty-five workshops
  as chips, under the seven strands and in each strand's order, so any one is a
  tap away instead of a long scroll down. A chip turns green with a ✓ once every
  topic it covers is solid, and is ringed in gold while one of them needs work, as
  the Training Grounds count it, which is where a visit pays most. Both are read off mastery as it
  stands; nothing is saved.
- **🎲 Turn It Round, Mixed** — just under the index, one button deals a
  question from a different workshop's turned-round mode each time: fifty-four
  of them, every one but the matrix match (which needs its figure). Each comes
  with its workshop's name and its rule stated first, and is played exactly as
  in that workshop: a wrong pick is shut and explained, the right one is marked
  solved with its working shown, and the next workshop is one tap away (a skip
  is too). No workshop comes twice running, and every one is dealt once before
  any comes back, because mixing the kinds is what makes each one stick. The
  page counts how many are solved, how many on the first try, and from how many
  workshops; ten solved brings ROUND THE REALM. Questions solved on the first
  try one after another make a run, shown in gold under the count with the best
  of the visit; five, ten and twenty in a row bring STEADY HAND, and a miss or
  a skip (which says so first) ends it. A question solved only after a miss
  offers its own workshop as well, to practise that kind on its own; back from
  there, the mix deals a new one from another workshop. Its worked answer no
  longer ends "Here is a new one", since the next comes from elsewhere.
  Nothing is saved, and there is no clock. `npm test` reads the list against the page, so a new pick mode with
  no place in the mix fails, and plays real picks through it.
- **🔎 Slip Hunt, Mixed** — beside the mix, one button deals a find-the-slip
  from a different workshop each time: all fifty-six of them. Each comes with
  its workshop's name and its rule first, and is played as in that workshop: a
  problem worked in four lines, a line that holds shut and told why, and the
  slip, found, named and put right, with the next workshop one tap away (a skip
  is too). No workshop comes twice running, and every one is dealt once before
  any comes back, so spotting a wrong step has to be done cold, without knowing
  which kind of working is coming. The page counts the slips found, how many on
  the first try, and from how many workshops; ten found brings SLIP HUNTER.
  Slips found on the first try one after another make a run, shown in gold
  under the count with the best of the visit; five, ten and twenty in a row
  bring EAGLE EYE. A miss ends the run, and so does a skip, which says so on
  its button before it is pressed. A slip found only after a miss offers its
  own workshop as well, to practise that kind on its own; back from there, the
  hunt deals a new slip from another workshop.
  Nothing is saved, and there is no clock. `npm test` reads the list against
  the page, so a new find-the-slip mode with no place in the hunt fails, and
  plays real slips through it; the play suite finds the slip in every workshop
  through the hunt.
- **🛠 Matrix Workshop** — opened from the Tome. A 2×2 matrix you turn by hand, four
  numbers from −4 to 4 each with a − and a + button, and the plane redrawn on every tap.
  Beside it: where î and ĵ land (the first column is coloured like î and the second like
  ĵ, because a column is where a basis arrow goes), the determinant worked out with what
  it does to the unit square, and the directions the matrix keeps, drawn in red and pink
  with their eigenvalues. Nine things to make give the turning a point: stretch î alone,
  swap î and ĵ, a quarter-turn, a flip, a shear, an area of exactly 6, a press flat onto
  a line, a scale by 3, and a matrix that turns every arrow. Nothing is graded or timed,
  and nothing is saved: it is where you come to see what a matrix does before a drill
  asks you to work it out. `npm test` checks all 6,561 matrices it can show: every
  direction it draws is really kept, every eigenvalue is a root of λ² − (trace)λ + det,
  "no direction" means a negative discriminant, and each goal can be made in range.

  **🧩 Match the shape** turns it round: a matrix is drawn only as a dashed picture, its
  outline and where its î and ĵ end, and you turn your numbers until your gold shape
  sits on it. The picture is the whole clue. Reading where the dashed î ends on the grid
  gives the first column, and that reading is the skill, so the target's numbers are
  never shown. The axes are numbered and the dashed arrows named, so nothing has to be
  counted in your head, and the view is sized to fit both shapes. Each column is judged on its own ("î ✓ on its mark · ĵ not yet"), and a
  match sets the next shape at once. Targets keep to −2 to 2 so every corner sits on a
  grid line, are never flat (a flat shape hides where ĵ went), never the identity, and
  never the one just matched.

  **🔢 Which matrix?** turns it round once more: the shape is drawn dashed and
  four matrices are offered, one of which makes it. The other three are the
  slips people make writing a matrix down from its picture: the rows written
  as columns (the transpose, offered whenever it differs), the right columns
  in the wrong order, each arrow's across and up swapped, and one number with
  the wrong sign. A wrong pick is shut, drawn in gold over the dashed shape so
  the slip can be seen, and explained for the numbers on screen; a right one
  reads its columns back and deals a new shape. Nothing is saved, and there is
  no clock.

  **🏅 Rank the stretch** asks what the determinant measures: four matrices,
  each drawn as the blue shape the dashed unit square lands on, all to one
  scale, and you rank them from the biggest stretch of area to the smallest.
  The rule comes first: every area grows by |ad − bc|, and a minus sign only
  flips the shape over. The rounds are built so the easy guesses mislead: a
  matrix that flips the square still out-stretches one that does not, the
  matrix with the bigger numbers stretches less, and one presses the square
  flat. A slip is ringed and its ad − bc worked; once all four are right each
  pane gets its rank and its stretch. Six things to find, and the last brings
  STRETCH JUDGE. `npm test` works every determinant again, ranks every matrix
  wrong in all three ways, and reads each shape's corners and area back off
  the drawing. Nothing is saved, and there is no clock.

  **🔄 Kept or flipped?** asks what the determinant's sign means: four
  matrices, each drawn as the shape the unit square lands on, with î landing
  on a red arrow and ĵ on a green one, and you call each kept, flipped or
  flat. The rule comes first: above 0 keeps the square's side, below 0 flips
  it over, 0 presses it flat, and in the picture a kept square has ĵ on î's
  left while a flipped one has it on the right. The rounds are built so the
  easy reads mislead: a flip made by a matrix with no minus sign in it, a
  square turned right round with î pointing left that still keeps its side,
  and a square pressed flat by a matrix with no 0 in it. A slip is ringed and
  its ad − bc worked; once all four are right each pane gets its call. Six
  things to find, and the last brings SIDE KEEPER. `npm test` works every
  determinant and its sign again, calls every matrix wrong both ways, and
  checks the drawing puts ĵ on the side the sign says. Nothing is saved, and
  there is no clock.
- **🎯 Dot Product Workshop** — the Tome's second linear algebra workshop. Set two
  arrows, u and v, with four steppers from −4 to 4, and the readout works everything a
  dot product says about them for the numbers on screen: u·v = 3·1 + 1·2 = 3 + 2 = 5,
  both lengths from their squares (√10 and √5), cos θ = 5 / (√10 × √5) ≈ 0.707, so
  θ = 45°. The figure marks the angle and draws u's shadow on v's line in gold, and the
  shadow is where the sign comes from: when it points back against v, the dot product
  is negative; when there is no shadow at all, the arrows are perpendicular. An arrow of
  length 0 is given no angle. Six things to find (perpendicular, perpendicular with no
  zero anywhere, negative, exactly opposite, exactly along at another length, and a dot
  product of exactly 10). `npm test` checks all 6,561 pairs, reading back every line the
  player reads: the products, the lengths, cos θ and the angle against atan2, an exact =
  only where nothing was rounded, and the shadow's length and direction.

  **🎯 Which u·v?** turns the workshop round: two arrows u and v, their numbers
  written beside them, and four numbers, one of them u·v. Every number in the
  arrows is a whole number from −3 to 3 and never 0, so no slip lands on the
  answer by luck. The wrong numbers are the slips people make: pairing the
  wrong parts (u₁v₂ + u₂v₁), taking the second product away, stopping after the
  first product, or the determinant u₁v₂ − u₂v₁, which measures area and not
  agreement. The rule says the sign can be read off the picture first: arrows
  that lean together give a positive number, arrows that lean apart a negative
  one. A wrong pick is shut and worked out beside the right sum, and u's shadow
  on v's line is drawn in gold, square to the line, pointing along v or back
  against it. Nothing is saved, and there is no clock. `npm test` checks every
  number on screen against the sum it stands for, every worked slip against
  its button, and reads u, v and the shadow back off the grid's own ticks.
  **📐 Call the angle** turns it round a second way: four pairs u and v, and
  for each the player calls the angle between them less than 90°, exactly
  90°, or more. Since u·v = |u| |v| cos θ and lengths are never negative,
  the sign of u₁v₁ + u₂v₂ settles it, with no angle worked. The rounds hold
  square pairs where neither arrow lies on an axis, a pair whose v is turned
  round, so its angle becomes 180° less it, and pairs whose dot is only 1 or
  −1, a few degrees from square. A slip rings that pair and works its dot;
  once all four are right, each gets its angle drawn and named in degrees,
  with a square corner where it is exactly 90°. Six rounds and six things to
  find. Nothing is saved, and there is no clock. `npm test` finds every angle
  from the arrows' directions alone, calls every pair wrong both ways, finds
  each round's square pairs, flips and near misses afresh, and follows each
  drawn arc to check it runs the short way from u to v.
  **📏 Rank the shadows** turns it round a third way: four pairs u and v,
  each drawn to one scale with v's line dashed across its pane, ranked from
  1st to 4th by how far u's shadow reaches along v, u·v / ‖v‖. Every v is a
  whole number long, so every shadow is exact. The rounds are chosen so the
  easy reads mislead: a pair with the bigger dot product whose long v shares
  it out to a shorter shadow, a longer u that leans away from its v and casts
  less than a shorter one, and a u leaning back whose shadow falls behind. A
  slip rings that pane and works its shadow; once all four are right, each
  pane gets its shadow drawn in green, a dotted drop from u's tip, and its
  rank and length. Six rounds and six things to find. Nothing is saved, and
  there is no clock. `npm test` finds every shadow afresh from the angle
  between the arrows, ranks every pair wrong in every wrong place, and
  measures each drawn shadow along v's line and its drop for squareness.
  **🔎 Find the slip** shows u and v and works u's shadow on v in four lines:
  u·v, then v·v, then the scale u·v ÷ v·v, then the shadow, that scale times
  v. One line holds a slip people make (two negatives multiplied to a
  negative, v·v taken as v's length with a square root, the scale turned
  upside down, or the scale put on u instead of v), and every line after it
  follows from it correctly. Tap the wrong line: a line that holds is shut
  and says why, and the slip, found, is named and put right with the true
  shadow and what is left of u, which stands square to v. Nothing is saved,
  and there is no clock. `npm test` reads every line back off its button and
  works each one again from u and v alone, finds exactly one going wrong at
  its slip's own line, and checks what is left of u is square to v.
- **👑 Eigenvector Hunt** — the Tome's third linear algebra workshop. A matrix knocks
  almost every arrow off its line; the hunt is for the few directions it only stretches.
  Pick one of four matrices, point v with two steppers from −2 to 2, and the readout
  works Av for the numbers on screen, Av = ⟨2·1 + 1·1, 1·1 + 2·1⟩ = ⟨3, 3⟩, then either
  names the stretch (Av = 3 × ⟨1, 1⟩, so λ = 3, and every arrow on that line is one too)
  or says how far Av was knocked off, about 27°. The figure dashes v's line so the miss
  can be seen. Six things to find: both directions of the first matrix (stretched by 3,
  left as it was), both of the second, one the third turns right round (λ = −1), and an
  eigenvector that is not the shortest on its line. The fourth matrix is a quarter-turn,
  and the readout says plainly that it has no real eigenvectors at all; the arrow of
  length 0 is never counted. `npm test` checks all 100 states against mathematics
  worked separately: Av and its sums, the cross product for staying on the line, λ, the
  flip, and the angle off from acos where the page uses atan2.

  **🔎 Spot one** turns the hunt round: a matrix and four arrows, each drawn in
  its own small panel with where the matrix sends it and a dotted line through
  it. One stays on its line; the other three are knocked off it, and one of
  them is always the arrow knocked off least, so the eye has to check the line
  rather than guess. The matrix is built as P·D·P⁻¹ from two whole-number
  directions with det P = ±1, so every entry and every eigenvalue is a whole
  number, never diagonal, and often negative: an eigenvector turned right round
  still counts, and the readout says why. A wrong pick is multiplied out, shut,
  drawn in red and told how many degrees it is knocked off; a right one is
  written as λ times itself and deals a new matrix. Nothing is saved, and there
  is no clock.

  **🧭 Kept or knocked off?** asks the hunt's question by hand: four
  matrices, each with one arrow v drawn on its dashed line, and the player
  calls what each matrix does to its arrow: keeps it on its line the same
  way, keeps it but turns it right round, or knocks it off. Where A sends v
  is not drawn, so the call rests on working Av = λv. The rounds hold arrows
  turned round (λ less than 0), arrows a shear or a swap leaves exactly where
  they were (λ = 1), and arrows only a few degrees off their line, close but
  not kept. A slip rings that pane and multiplies Av out; once all four are
  right, each gets Av in gold to the same scale, with its λ or how many
  degrees it was knocked off. Six rounds and six things to find. Nothing is
  saved, and there is no clock. `npm test` finds each λ by trying every whole
  number and each angle from acos where the page uses atan2, calls every
  arrow wrong both ways, finds each round's turned, still and near arrows
  afresh, and reads every arrow and dashed line back off the drawing.
  **🔎 Find the slip** shows an eigenvector worked out from its λ, in four
  lines: A − λI, an arrow v that row 1 of it sends to 0, Av, then the check
  against λv. One line holds a slip people make (λ taken from every entry,
  row 1 copied as v instead of turned, v run down A's columns instead of
  along its rows, or Av checked against v instead of λv) and every line
  after it follows from it correctly, so the check fails. The player taps
  the line that goes wrong. A line that holds is shut and says why; the
  slip, found, is named and put right, and Av is seen to land on λv. No two
  rounds in a row share a slip, five finds bring a banner, and nothing is
  saved. `npm test` deals 840 rounds, reads every line back off its button
  and checks it from A and λ alone, exactly one going wrong at its slip's
  own line.
- **🔁 Order Matters** — matrix multiplication as two moves of the plane, one after the
  other. Pick a first move and a second from five (a quarter-turn, a flip over the x-axis,
  a flip over y = x, a shear and a stretch), and the readout follows î and ĵ through both:
  ĵ goes to ⟨1, 1⟩ under the shear, then to ⟨−1, 1⟩ under the turn, so the pair is the
  matrix with those columns, built from where the arrows land rather than from a rule to
  remember. Its determinant is the two determinants multiplied, and the other order is
  drawn dashed beside it, with where î and ĵ land that way round. Six things to find:
  an order that matters, two different moves that commute (only the flip and the stretch
  do), a move that undoes itself, a half-turn from two moves, a quarter-turn from two flips,
  and det = −2. `npm test` checks all 25 pairs against each move worked as what it does to
  a point: every column, the determinant against the signed area of where the square lands,
  whether the order matters, and what the pair makes.

  **🎯 Which matrix?** turns the workshop round: A and B are shown, each a
  2×2 move that really moves the plane, and four matrices offered, one of them
  BA, the move that does A first and then B. AB, the order turned round, is
  always one of the other three, and the pair is chosen so the two differ; the
  rest are the slips people make when they multiply: A and B added, multiplied
  entry by entry, a row of B run along a row of A, a column of B run down a
  column of A, and BA with its rows and columns swapped. A wrong pick is shut,
  the entries it gets wrong turn red, and the first of them is worked as a row
  of B times a column of A. The right pick is worked entry by entry. Nothing is
  saved, and there is no clock. `npm test` reads every matrix back from both
  its name and its cells, checks it against the slip it is named as, and
  checks that the red cells are exactly the entries that differ from BA.
  **⚖️ Same or not?** asks when the order makes no difference: four pairs
  of whole-number 2×2 matrices, and the player calls whether AB = BA for
  each. The rule is stated first and can be worked on the page: write three
  numbers for each matrix, its top-right entry, its bottom-left entry, and
  its top-left minus its bottom-right. A plain scale has all three 0 and goes
  either way; otherwise the order makes no difference exactly when B's three
  are a multiple of A's, so that B = pA + qI is built from A alone. Each pane
  draws where the unit square lands under A and under B, to one scale, and
  writes both out. Pairs of diagonal stretches, pairs where B is built from A
  without looking it, and two flips over different lines, which turn the
  plane opposite ways, come round among pairs whose order matters. A slip
  rings that pane and works it through: B written from A, or the first entry
  where AB and BA part, each side worked as a row times a column. Six rounds
  and six things to find. Nothing is saved, and there is no clock. `npm test`
  multiplies every pair both ways, tries the rule the player is told on
  every pair with entries from −2 to 2, checks B against pA + qI entry by
  entry, calls every pair wrong, and reads both squares and both matrices
  back off every pane.

  **🔎 Find the slip** shows A done first, then B, and the matrix P that
  does both worked out in four lines: the order P = B·A, column 1 as where î
  lands, column 2 as where ĵ lands, each worked as a row times a vector, and
  det P. One line has a slip people make, and every line after it follows
  from it: A written on the left though it acts first, î's vector run down
  B's columns rather than across its rows, A's second row taken for where ĵ
  goes, or the two products of det P added. Tap the line that goes wrong. A
  line that holds is shut and says why; the slip found is named and put
  right, and det P is seen to be det B × det A. Nothing is saved, and there
  is no clock. `npm test` deals 840 rounds, reads every line back off its
  button, works each again from A and B alone, and finds exactly one going
  wrong at its slip's own line.
- **🌫️ Limit Workshop** — the idea under every slope: some formulas give no number at
  one point, and a limit is what f(x) closes in on there. Pick one of four formulas, choose
  a side, and bring h down from 1 to 0.001, with x = a − h from the left or a + h from the
  right. The readout works f out at x for the numbers on screen, so (x² − 1)/(x − 1) at
  0.999 is (0.998001 − 1)/(−0.001) = 1.999, and says why x = a itself has no value (0/0,
  or 1/0). Once a side has been watched up close it says where f(x) heads from there, and
  names a limit only when both sides agree. The graph draws the hole the formula skips.
  Six things to find: the 2 that (x² − 1)/(x − 1) hides, to within 0.01, and both sides
  agreeing on it; sin x / x heading for 1; |x| / x staying at −1 on one side and 1 on the
  other, so its limit does not exist; and 1/x reaching 1000 on one side and falling without
  end on the other. `npm test` checks all 40 states against each value worked another way
  (x + 1 for the hole, the series for sin x / x), every step of the working, and each
  side's verdict against where three values closing in actually head.

  **🎯 Which limit?** turns the workshop round: a ratio of two quadratics, the x it
  closes in on, and five answers, four numbers and No limit, one of them right. The
  rule is stated first: put x = a in, and if the bottom is 0 but the top is not there
  is no limit, while 0/0 means x − a is a factor of both, to cancel. About one ratio
  in five hides no hole, and then No limit is right. Otherwise No limit is the slip
  of taking 0/0 for an answer, and the wrong numbers are the others people make: a
  factor written with the wrong sign, a leftover factor dropped after cancelling,
  the ratio turned upside down, the top alone, L'Hôpital used where the top is not
  0, a factor crossed out that the top does not have, the x² terms' ratio, or x = 0
  put in. No number is 0, two share the limit's form, whole or fraction, and two its
  sign, no wrong one is two others added, the limit is whole about half the time,
  and it sits lowest, highest or between about as often. A wrong pick is shut and
  checked without working out the limit: factors multiplied back out, a value away
  from a, or the top at a. The right pick factors the ratio, cancels and puts x = a
  in, or says why f runs off without end. A fight on limits by substitution now
  offers the workshop too. Nothing is saved, and there is no clock. `npm test`
  rebuilds every ratio from its factors, reads every number back off its button,
  works it again from the slip it is named as, finds the limit by putting x a hair
  either side of a, and works every check again.

  **🔍 Read the graph** asks it from a picture: a graph made of pieces, with
  four lettered points, and at each the player says whether it is joined up,
  has a hole, jumps, or runs off. The rule comes first: the limit is where f
  heads from both sides, and f(a) itself does not count; a filled dot is f(a)
  and an open circle a point left out. The graphs hold the traps: a dot
  moved off its line, which still leaves a limit; a jump with a dot on one
  side, which still has none; and a point where f climbs or drops without
  end. A slip rings that point and works both sides and f(a); once all four
  are right, each limit is ringed in gold, or no limit marked. Six graphs
  and six things to find. Nothing is saved, and there is no clock. `npm test`
  finds every side again by stepping in towards the point, calls every point
  wrong all three ways, and checks every piece, dot, open circle and dashed
  line sits where the numbers say.
  **🔎 Find the slip** shows a ratio m(x − a)(x − r)/((x − a)(x − s)), which
  reads 0/0 at x = a, and its limit worked by cancelling in four lines: the
  top factored, the bottom factored, x − a cancelled, and x = a put into what
  is left. One line holds a slip people make: a factor's sign misread on the
  top or on the bottom, the bottom or the top's other factor dropped when
  cancelling, what is left turned upside down, x = 0 put in instead of a, or
  the top's subtraction taken the wrong way round. Every line after it
  follows from it correctly, so the limit comes out wrong. A line that holds
  is shut and says why; the slip, found, is named and put right, and the
  limit is checked against the factors at x = a. The fifth find brings HOLE
  MENDER. Nothing is saved. `npm test` reads every line back off its button,
  multiplies the factors back out, works each sum again, finds exactly one
  line wrong and the round's slip at it, and checks every right limit by
  closing in on a from both sides.
- **📈 Slope Workshop** — also opened from the Tome, and the calculus side of the same
  idea. Pick a curve (x², x³ − 3x or 4 − x²), step the point a from −2 to 2, and bring
  h towards 0 through 1, 0.5, 0.1, 0.01 and 0.001. A blue secant runs through (a, f(a))
  and (a + h, f(a + h)), and its slope is worked out for the numbers on screen:
  (f(1.1) − f(1)) / 0.1 = (1.21 − 1) / 0.1 = 2.1. At the closest h the secant lies along
  the dashed tangent and the readout names where the slope is heading, f′(1) = 2. One
  tap watches from the other side, h below 0, because a limit has to agree from both.
  Five things to find (get within 0.01 of f′(a), come in from the left, a flat tangent,
  a falling curve, the steepest point) give it a direction. `npm test` checks all 150
  states: the derivative against the curve itself, the secant against its two points,
  the printed working against the printed numbers to the last digit, and that the
  closest h really is within 0.01 of the tangent everywhere it says so.

  **🎯 Which slope?** turns the workshop round: a curve f(x) = cx² + px + q
  with whole c, p and q, a point a and a step h (a half, a third, two thirds,
  1, 3/2 or 2, either way), and four numbers, one of them the slope of the
  secant from a to a + h. The rule is stated first: the slope is rise over
  run, (f(a + h) − f(a)) ÷ h, which for this curve is c(2a + h) + p, and it
  only settles on the tangent's slope 2ca + p as h closes in on 0. The wrong
  numbers are the slips people make with a secant: the tangent's slope at a
  or at a + h taken for it, the rise left undivided by the run, run over
  rise, (a + h)² taken as a² + h², and the px term dropped. About half the
  answers are whole and half below 0, with a wrong number of the same form
  and the same sign beside the right one; no number on the page (c, p, q, a,
  a + h, h, or the curve's height at either end) is ever the answer, and the
  right one sits lowest, highest or between as often as the slips allow. A
  wrong pick is shut and checked by the line it draws: from (a, f(a)) a line
  of that slope reaches a height at a + h where the curve is not. The right
  pick works rise over run through. Nothing is saved, and there is no clock.
  `npm test` reads every number back off its button, checks it against the
  slip it is named as, measures rise over run from f at both ends so only
  the right one matches, and works every check's line again.

  **⚖️ More or less?** asks how a secant compares with the tangent before
  working either out: four curves, among them x², 4 − x², x²/2, x³, x³ − 3x
  and two straight lines, each with a secant from x = a to x = a + h, and
  the player calls whether the secant's slope is more than f′(a), equal to
  it, or less. Each pane draws the curve with a red dot at a and a blue one
  at a + h, but not the secant or the tangent, since that would give the
  answer away. The rule is stated first: where a curve bends up it climbs
  faster to the right, so a secant stepping right has more slope than f′(a)
  and one stepping left has less; where it bends down it is the other way
  round; on a straight line the two are equal. The rounds hold steps to the
  left, straight lines, curves that bend down, and one secant on x³ that
  crosses the bend and comes out equal. A slip rings that pane and works the
  secant's slope and f′(a) through; once all four are right, each secant and
  tangent is drawn. Six rounds and six things to find. Nothing is saved, and
  there is no clock. `npm test` works every secant again off the curve's own
  heights and every f′(a) with a nudge, checks every call against the rule
  the player is told, calls every secant wrong both other ways, and reads
  every curve, dot, secant and tangent back off the drawing.

  **📊 Rank the slopes** puts four slopes side by side: four curves, among
  them x², 4 − x², x³ − 3x, x³ − 12x and 3x − x², each with a point x = a,
  and the player ranks them from 1st, the steepest climb, to 4th, the
  steepest fall, by f′(a). Each pane is centred on its point and drawn to
  one scale, with a dashed level line through the point. The rule is stated
  first: the power rule gives f′, and a fall ranks below a level tangent,
  however high its point. Every round holds a point higher up whose slope is
  less, one curve met at two points with two slopes, and a level tangent
  between a climb and a fall. A slip rings that pane and works f′(a) by the
  power rule; once all four are right, each tangent is drawn with its rank.
  Six rounds and six things to find. Nothing is saved, and there is no
  clock. `npm test` reads every curve's f and f′ from their written forms,
  finds every slope afresh by rise over run across a tiny step, ranks every
  curve wrong in every place, and reads every curve, point, level line and
  tangent back off the drawing.
  **🔎 Find the slip** shows a curve f(x) = cx² + px + q, a point a and a
  whole step h, and the secant's slope worked in four lines: f(a), then
  a + h and f(a + h), then the rise f(a + h) − f(a), then the rise over the
  run h. One line holds a slip people make: a square read as double the
  number, at a or at a + h, the step taken the wrong way, the rise taken
  backwards, a minus sign's minus lost when taking f(a) away, the rise
  divided by a + h instead of h, or the run put over the rise. Every line
  after it follows from it correctly, so the slope comes out wrong. A line
  that holds is shut and says why; the slip, found, is named and put right,
  and the slope is checked against c(2a + h) + p. The fifth find brings
  RISE MENDER. Nothing is saved. `npm test` reads every line back off its
  button, writes each sum out again from c, p and q, works it again, finds
  exactly one line wrong and the round's slip at it, and checks every right
  slope against rise over run on the curve itself.
- **🏺 Area Workshop** — the Tome's third workshop, and the integral's turn. Pick a curve
  (x² from 0 to 3, 4 − x² from 0 to 2, or x³ from −1 to 2), choose where each rectangle
  takes its height (its left edge, middle or right edge), and step from 1 rectangle to
  64 by doubling. The rectangles are drawn under the curve, red where they hang below
  the axis and count against the sum, and the sum is worked for the numbers on screen:
  Δx = (3 − 0) / 4 = 0.75, then 0.75 × (0 + 0.5625 + 2.25 + 5.0625) = 5.90625, against
  ∫₀³ x² dx = 9, short by 3.09375. Past four rectangles the heights are added rather than
  listed, and a sum that needed rounding is shown with ≈ and "about", never with =.
  Five things to find (within 0.1, within 0.01, a sum that overshoots, one that falls
  short, a rectangle under the axis) count only once the player has turned something.
  `npm test` checks all 63 states: each sum against a Riemann sum worked from the curve,
  each exact area against a fine sum, the printed working against the printed numbers,
  and that 64 midpoint rectangles really are within 0.01 of the integral.

  **🎯 Which integral?** turns the workshop round: a shaded curve and four
  numbers, and the player picks the integral. The curve is a whole-number
  parabola or line, shaded between two whole numbers, and two in three cross
  the axis inside the shading, so part of it sits below in red and counts as
  minus. Every answer is a whole number or a half or a third, worked in sixths
  so nothing is rounded. The three wrong numbers are the slips people make:
  F(a) − F(b) the wrong way round, F(b) alone, the red part counted as plus,
  the power rule without its divide, and f(b) − f(a) in place of F. When the
  curve crosses, the red-as-plus slip is always one of the three. A wrong pick
  is shut and told which slip it is and what it gets wrong; a right one shows
  F(x), F(b) and F(a) worked out and deals a new curve. Nothing is saved, and
  there is no clock.

  **📊 High or low?** asks which way a rectangle sum misses before working it
  out: four curves, each cut into rectangles that take their heights at their
  left or right edges, and the player calls whether each sum is over the area,
  exactly it, or under it. The panes draw each curve with a dot where each
  rectangle takes its height, but no rectangles, since those would give the
  answer away. The rule is stated first: on a rising curve a left edge is the
  low end of its strip, so the left sum comes in under, and the right sum
  over; on a falling curve it swaps. The rounds hold left edges on falling
  curves, flat lines where every sum is exact, and curves under the axis,
  where an over sum has the smaller-looking rectangles. A slip rings that pane
  and works the sum and the area through; once all four are right, every
  rectangle is drawn. Six rounds and six things to find. Nothing is saved, and
  there is no clock. `npm test` works every sum again from its edges and every
  area as a fine midpoint sum, checks each curve keeps one way across its
  strip, calls every sum wrong both other ways, finds each round's falling,
  flat and below-the-axis curves afresh, and reads every curve, dot and
  rectangle back off the drawing.

  **🔎 Find the slip** shows a Riemann sum worked in four lines and asks for
  the line that goes wrong: a curve c·x² + k on an interval, cut into n
  rectangles that take their heights at their left edges, right edges or
  middles, then the width Δx = (b − a)/n, the points, the heights there, and
  Δx times their total. One line holds a slip people make (the width taken as
  n/(b − a), the heights taken at the wrong edge, c·x² squared whole as
  (c·x)², or the heights added with no Δx), and every line after it follows
  from that slip, so the sum comes out wrong. A line that holds is shut and
  says why; the slip, found, is named and put right, and the right sum is set
  beside the exact area, over or short. Every number is a whole number or a
  small fraction. Nothing is saved, and there is no clock. `npm test` reads
  every line back off its button and works it again from the curve, its
  interval, its count and its rule alone, so exactly one line goes wrong, at
  its slip's own line.
- **🌀 Taylor Workshop** — a function rebuilt from powers of x. Pick eˣ, sin x or cos x,
  raise the highest power from x⁰ to x⁹, and move x from −3 to 3. The figure draws the
  function in gold and the polynomial P in blue, both marked at x, and the readout names
  the series (eˣ = 1 + x + x²/2! + …), writes P out to the power chosen, works it at x
  term by term (P₃(1) = 1 + 1 + 0.5 + 0.1667 ≈ 2.6667) and sets it against the function:
  short by about 0.0516. At x = 0 P is exactly right whatever its length; far from 0 the
  guesses swing above and below until enough terms are in, and a term can make the guess
  worse, which the readout says and explains; sin x and cos x skip every other power, and
  a skipped power is said to change nothing. Six things to find count only once the
  player has turned something. `npm test` checks all 270 states: each coefficient from the
  function's own derivatives, each polynomial's powers and signs, the printed terms and
  total against the printed numbers, = only when nothing was rounded, and that every goal
  can be reached.

  **🎯 Which coefficient?** turns the workshop round: a·e^(kx) with a from 1
  to 6 and k up to 3 either way, a power xⁿ from x² to x⁴, and four numbers
  for its coefficient, one of them a·kⁿ/n!. The rule is stated first: put kx
  in place of x in the series of eˣ, so k is raised to the power n along with
  x, and divide by n!. The wrong numbers are the slips people make with it:
  forgetting the factorial, leaving k unraised, dividing by n instead of n!,
  the sign of kⁿ turned round, and stopping the factorial one short. A 0 is
  never offered, the coefficient is a whole number about half the time, and
  another number of its form always stands beside it. A wrong pick is shut
  and checked by Taylor's rule, the slope taken n times at 0 over n!; the
  right pick works c × n! back to that slope. Nothing is saved, and there is
  no clock. `npm test` reads every number back off its button as an exact
  fraction, checks it against the slip it is named as, checks the right one
  alone against the series summed out to forty terms, and works every
  product and factorial in the readout again.

  **📉 Over or under?** asks which way a cut-off series misses before working
  it out: four functions, eˣ, sin x or cos x, each kept up to some power of x
  and read at one x, and the player calls whether the polynomial P is over the
  function there, exactly on it, or under it. The panes draw each function in
  gold with its x marked, but not the polynomial, since that would give the
  answer away. The rule is stated first: f(x) is P(x) plus every term left
  out, and at these x the first term left out outweighs the rest, so P falls
  short when that term is above 0, overshoots when it is below 0, and is exact
  at x = 0. The rounds hold eˣ at a negative x, where the terms take turns in
  sign; sin x and cos x cut off just before a power they do not have, so the
  first term left out is two powers on; and x = 0. A slip rings that pane and
  works P, f and the first term left out through; once all four are right,
  every polynomial is drawn. Six rounds and six things to find. Nothing is
  saved, and there is no clock. `npm test` works every coefficient again from
  the function's derivatives at 0, checks the first term left out outweighs
  the rest of the series summed out to forty terms, calls every P wrong both
  other ways, finds each round's negative x, missing power and x = 0 afresh,
  and reads every function, polynomial and dot back off the drawing.

  **🔗 Match them up** turns the rule round: four functions, such as eˣ,
  1/(1 − x), cos x and ln(1 + x), and four numbered polynomials, each drawn as
  its curve near 0, and the player matches each function to the quadratic
  f(0) + f′(0)·x + f″(0)/2·x² that hugs it there. Every round holds two
  functions that start at the same height with the same slope, so only the x²
  term tells them apart, and the rounds bring functions with no x² term and
  functions that bend down at 0. Every coefficient is a whole number or a
  simple fraction. A slip rings the polynomial picked wrongly and works the
  function's value, slope and bend at 0, saying which term is off; once all
  four are right, each function is dashed in gold over its polynomial,
  touching it at 0, with its letter. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` works every coefficient
  again from the function's own values by differences at 0, writes every
  polynomial afresh, swaps every pair of matches and checks both are caught,
  and reads every polynomial and function back off the drawing.
  **🔎 Find the slip** shows the number c in front of xⁿ in a·e^(kx) worked
  out in three numbered lines: (kx)ⁿ with the k raised along with x, n!
  multiplied out, and c = a × kⁿ ÷ n!. One line holds a slip people make (the
  k left unraised, or a minus k's sign turned round; n! taken as n, or
  stopped one short; the factorial never divided by, or the a in front left
  out), and every line after it follows from that slip correctly. Tap the
  line that goes wrong. A line that holds is shut and says why; the slip,
  found, is named and put right, and c × n! is checked to be the slope of
  a·e^(kx) taken n times at 0. Nothing is saved, and there is no clock.
  `npm test` plays hundreds of rounds, reads each line back off its button,
  checks every line before the slip holds and every line after it follows
  from it, and checks c at the end is wrong.
- **🔎 Newton's Method Workshop** — a tangent's road to a root. Pick x² − 2, x³ − 2x + 2
  or x² − 4x + 3, set a first guess x₀ from −3 to 3, and take up to six steps. The figure
  draws the dashed tangent at the current guess, the earlier guesses in gold and where the
  next step lands in blue, and the readout works each step from f and f′
  (x₁ = 1 − (−1)/2 = 1.5) and says what happened: √2 run down to four places in three
  steps, a first step that jumps right past the root and why, a flat tangent with no next
  step, two guesses that go round each other for ever, and a guess that is a root already.
  Six things to find count only once the player has turned something. `npm test` checks
  all 273 states: f and f′ written out by hand, the cubic's root by bisection, every step
  line and verdict, = only when nothing behind a number was rounded, and that every goal
  can be reached.

  **🎯 Which x₁?** turns the workshop round: a quadratic, a whole-number first
  guess x₀ with f(x₀) and f′(x₀) worked out beside it, and four numbers, one of
  them the next guess x₁ = x₀ − f(x₀)/f′(x₀). The rule is stated first, as the
  tangent falling f(x₀) at f′(x₀) per step along. The wrong numbers are the
  slips people make with the step: adding f/f′ instead of taking it away; the
  fraction upside down, f′/f; the step alone, −f/f′, with x₀ left off; and
  x₀ − f(x₀), the height taken away without dividing by the slope. A 0 is never
  offered, x₁ is a fraction about half the time, and another number of its form
  always stands beside it. A wrong pick is shut and checked on the tangent
  itself, whose height there is not 0; the right pick works the step. Nothing is
  saved, and there is no clock. `npm test` reads every number back off its
  button as an exact fraction, checks it against the slip it is named as,
  checks the right one against the tangent at x₀ worked from f itself, and works
  every slope, step and tangent height in the readout again.

  **🧭 Which way next?** asks where a step goes before how far: four curves
  given only by their formulas (x² − 2, x² − 4x + 3, x³ − 2x + 2,
  x² − 2x − 3, 4 − x² and x³ − 3x), each with a first guess x₀, and the
  player calls Newton's step moving left, moving right, staying put because
  x₀ is a root already, or stuck on a flat tangent. The step is
  −f(x₀)/f′(x₀), so it goes left when f(x₀) and f′(x₀) share a sign and
  right when they differ. No curve is drawn until the round is right. The
  rounds hold steps that jump right past a root, steps that head away from
  every root, and flat tangents with no next guess. A slip rings that pane
  and works f, f′ and the step through; once all four are right, each curve
  is drawn with its roots and its tangent run down to x₁. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test` works
  every f and f′ again, calls every guess wrong each other way, finds each
  round's jumps past a root, wrong-way steps and flat tangents afresh, and
  reads every curve, root and tangent back off the drawing.
  **🔎 Find the slip** shows a curve f(x) = px² + qx + r and a first guess,
  and Newton's next guess worked in four lines: the height f(x₀), the slope
  f′(x₀), the step x₁ = x₀ − f(x₀)/f′(x₀), and the step worked out. One line
  holds a slip people make: a negative x₀ squared to a negative, the 2 the
  power brings down left out, the step added instead of taken away, or
  x₀ − f(x₀) taken before dividing. Every line after it follows from it
  correctly, so the answer comes out wrong. A line that holds is shut and
  says why; the slip, found, is named and put right, and x₁ is checked on
  the tangent at x₀. The fifth find brings STEP MENDER. Nothing is saved.
  `npm test` reads every line back off its button and checks it from the
  curve alone, over 840 rounds.
- **⛓️ Chain Rule Workshop** — one function inside another. Pick y = (3x − 1)², (x² − 1)³
  or (x²)² − 2x², each built as u = g(x) then y = f(u), and move x from −2 to 2. The
  readout works u and y, says how fast u moves for x (g′(x)) and how fast y moves for u
  (f′(u)), and multiplies the two: 4 × 3 = 12, so y moves 12 times as fast as x. A nudge
  either side of x checks it from y itself. A second button tries the slip everybody
  makes once, f′(x) × g′(x), draws it as a blue line across the tangent and lets the
  nudge catch it out, and finds the one point where it is right only by luck. Six things
  to find count only once the player has turned something. `npm test` checks all 54
  states against y and its slope written out in full, the slip from f′ by hand, and the
  nudge, and that every goal can be reached.

  **🎯 Which dy/dx?** turns the workshop round: y = f(g(x)) and four formulas,
  and the player picks the chain rule. The outside is a power (u², u³, u⁴),
  sin u, cos u or eᵘ, and the inside a x + b or x² + b. The three wrong
  formulas are the slips people make: stopping at f′(g(x)) without the inner
  slope, taking f′ at x instead of at g(x), putting the inner slope inside f′,
  or getting the outer slope wrong (the power kept, a minus on sin or none on
  cos, the power rule tried on eᵘ). Each slip is checked to look wrong at the
  point drawn on the curve, at least 10° off. A wrong pick is shut and named
  as its slip, and its slope there is drawn as a dashed red line cutting
  across the curve, beside a nudge of the curve itself; a right one works
  f′(u) and g′(x) out and deals a new curve. Nothing is saved, and there is no
  clock. `npm test` reads every formula on screen back as maths and checks the
  chain rule against a nudge of y and each slip against what it gets wrong.

  **🌀 Along a curve** lets x and y both move with t. Four curves,
  x = t² − 1, y = t³ − t; x = t³ − 3t, y = t²; x = t², y = t³ − 3t; and
  x = t³, y = t², and a stepper that moves t from −2 to 2 in halves. The
  readout works the point, dx/dt and dy/dt as exact fractions, and the slope
  as their ratio, (dy/dt) ÷ (dx/dt), checked with a nudge: the chain rule
  read backwards, since dy/dt = dy/dx × dx/dt. Where dx/dt is 0 it says the
  ratio cannot be worked out and the tangent stands straight up; where both
  rates are 0 the point stops dead and there is no slope at all. On the first
  curve, (0, 0) is reached twice, at t = −1 with slope −1 and at t = 1 with
  slope 1, and the readout says so. The drawing keeps one scale both ways, so
  a slope looks like itself, with the point, its tangent and a stub showing
  which way it moves. Five things to find: x running backwards while the
  curve still climbs, a tangent straight up, both passes through (0, 0), a
  flat tangent, and the dead stop on x = t³, y = t². Nothing is saved, and
  there is no clock. `npm test` steps through every t on all four curves and
  works each sentence again from the curve alone, and checks the drawing's
  point, tangent and stub.

  **🔎 Find the slip** shows y = (g(x))ⁿ, with g a line or x² + b and n from
  2 to 4, and works dy/dx through in four lines: u and du/dx, y = uⁿ and
  dy/du, the chain rule dy/dx = dy/du × du/dx, then its value at one x. One
  line holds a slip people make, and every line after it follows from that
  slip correctly, so the value comes out wrong: a constant let into the inner
  slope, the power kept in the outer slope, the inner slope left off, the
  outer slope taken at x instead of at u, or a power worked as a product. Tap
  the line that goes wrong. A line that holds is shut and says why it holds;
  the slip, found, is named, put right and checked with a nudge of y, and a
  new y follows. No two rounds in a row share a slip, the fifth find brings
  LINK MENDER, and nothing is saved. `npm test` reads all four lines back off
  their buttons and checks them from y alone.
- **⛰️ Downhill Workshop** — gradient descent, by hand. f(x, y) = (x − 1)² + 2(y + 1)² is
  a valley with its bottom at (1, −1), drawn from above as rings. Pick a step size η
  (0.1, 0.25, 0.4 or 0.55) and press Step downhill: the readout works f at the point
  ((−3)² + 2·2² = 17), the gradient ⟨2(x − 1), 4(y + 1)⟩ = ⟨−6, 8⟩ that points straight
  uphill, and the step against it, p − η∇f, worked to the next point, with ≈ wherever a
  part was rounded. The figure draws the walk so far and the next step as a dashed arrow,
  and after each step the readout says whether f fell, whether the step jumped across the
  valley floor, or whether it climbed because η was too big. Six things to find: landing
  on the floor in one step, the bottom, a zigzag that still falls, a step that climbs, a
  crawl that is still above 0.5 after five steps, and f run past 100. `npm test` walks
  every step size from the start, 94 states, and checks f, ∇f and each step against its
  own sums, the next point against the step, and each verdict against f before and after.

  **🎯 Which step?** turns the workshop round on a valley along one line:
  f(x) = a(x − m)² + c with whole a, m and c, a start x and a step size η
  (a tenth, an eighth, a sixth, a fifth, a quarter, 3/10, a third, 3/8 or
  2/5), and four numbers, one of them where one step lands. The rule is
  stated first: the slope f′(x) = 2a(x − m) points uphill, so one step lands
  on x − η·f′(x). The wrong numbers are the slips people make with a step:
  stepping up the slope, forgetting the 2 the square brings down, forgetting
  η, stepping by the height f(x) where it is the slope, giving the step
  without the start, dividing by η, and dropping the m from the slope. Every
  step dealt goes downhill. About half the answers are whole and half below
  0, with a wrong number of the same form and the same sign beside the right
  one; no number on the page (a, m, c, the start, η, the height, the slope
  there or the 2 the square brings down) is ever the answer, and the right
  one sits lowest, highest or
  between as often as the slips allow. A wrong pick is shut and checked
  backwards: the slope its step would need, (x − v) ÷ η, is not f′(x). The
  right pick works the step through and shows f falling. Nothing is saved,
  and there is no clock. `npm test` reads every number back off its button,
  checks it against the slip it is named as, measures the slope from f
  itself so only the right number is one step against it, and works every
  check again.
- **🧭 Span Workshop** — a mix of two arrows, a·u + b·v, walked out: a of u from the
  origin in blue, then b of v from its tip in green, and the gold sum. Pick one of four
  pairs and set a and b from −2 to 2 to land on the gold ring. The readout works the mix
  (1·⟨2, 1⟩ + 2·⟨1, 2⟩ = ⟨2, 1⟩ + ⟨2, 4⟩ = ⟨4, 5⟩) and says how far the target still is.
  The second pair's target takes a negative amount; with î and ĵ the amounts are just the
  target's coordinates; the fourth pair has v = 2u, so every mix is (a + 2b)·u on one
  dashed line, its target off it can never be reached, ⟨0, 0⟩ comes out of amounts that
  are not both 0, and the same point turns up twice, which the readout remembers. Six
  goals, from landing on a target to reaching one point two ways. `npm test` checks 100
  states: each sum against its own working, each target reachable only by an independent
  pair, and a second way to a point only on the pair that lies on one line.

  **🗺️ Match the map** turns to two dimensions: a contour map of f(x, y)
  seen from above, for x and y from −3 to 3, and four functions; one of them
  drew it. The rule comes first: each curve joins the points where f takes
  one value, so two points on one curve must give the same f; rings mean a
  lowest point, crossing curves a saddle, and lines that never close mean f
  keeps rising one way. A wrong pick is shut and caught at two whole-number
  points on one contour that it gives different values, with its own contour
  through the first drawn in blue, passing well clear of the second. The
  right one is explained by its shape and two points on one curve. Eight
  maps come round in a fixed order, from ten functions (x² + y², x² + 4y²,
  4x² + y², x² − 2x + y², x² − y², xy, x + y, x − 2y, y − x² and x²), with
  the answer in each place twice and always a wrong choice that draws the
  same kind of map. The contours are traced cell by cell from f itself. Six
  things to find, among them a map of rings, a saddle, a map that never
  closes and three first tries in a row. Nothing is saved, and there is no
  clock. `npm test` works every function's values and kind of map again
  from plain code, reads every piece of every contour back onto its level,
  and checks that each wrong pick's contour passes through the first point
  and misses the second.

  **🔎 Find the slip** shows one step downhill worked out in four lines: from
  a whole-number start p with a step size η of 0.1, 0.2, 0.25 or 0.5, the
  gradient ∇f = (2(x − 1), 4(y + 1)) at p, the step η∇f, where the step lands,
  p − η∇f, and f there. One line has a slip people make, and every line after
  it follows from it: the 2 each square brings down left out of the gradient,
  only the first part of ∇f multiplied by η, the step added to p so it climbs,
  or the 2 in front of (y + 1)² dropped from f. Tap the line that goes wrong.
  A line that holds is shut and says why; the slip found is named and put
  right, with where the step truly lands and f there, down from f at the
  start. Nothing is saved, and there is no clock. `npm test` deals 840
  rounds, reads every line back off its button, works every line again from
  p and η alone in whole ten-thousandths, and finds exactly one line going
  wrong at its slip's own line.

  **🎯 Which mix?** turns the workshop round: two short arrows u and v, a gold
  ring, and four mixes such as 2u − v, and the player picks the one that lands
  on the ring. u and v always point different ways (never both along the axes,
  where the amounts would just be coordinates), so each mix lands somewhere
  different. The wrong mixes are the slips people make: the amounts swapped
  between u and v, u or v walked the wrong way, or both, which lands on the
  ring's mirror point through ⟨0, 0⟩. A wrong pick is shut and named as its
  slip, worked out for the numbers on screen, and walked in red on the grid, a
  lots of u and then b lots of v, to where it really lands; a right one works
  the mix and deals a new pair. Nothing is saved, and there is no clock.
  `npm test` reads every mix on screen back as amounts of u and v, checks each
  slip is the slip it is named as, and reads the arrows, the ring and every red
  walk back off the grid's own ticks.

  **📏 Line or plane?** asks what a pair can reach at all: four pairs of
  arrows, and the player calls each one as spanning the whole plane, only a
  line, or just the point ⟨0, 0⟩. The rule is u₁v₂ − u₂v₁: not 0, and the
  arrows point different ways and span the plane; 0, and one is a multiple
  of the other. The rounds hold pairs that point opposite ways along one
  line, pairs with ⟨0, 0⟩ in them (and one pair that is nothing but ⟨0, 0⟩),
  and pairs a few degrees apart that look alike yet still span the plane. A
  slip rings that pair and works u₁v₂ − u₂v₁ with the multiple; once all
  four are right, each pane shows its span: the plane shaded, a line dashed
  through the arrows, or the point dotted. Six rounds and six things to
  find. Nothing is saved, and there is no clock. `npm test` finds each span
  from the rank of the pair by elimination and each multiple by trying every
  whole number, calls every pair wrong both ways, finds each round's
  opposite pairs, ⟨0, 0⟩s and near pairs afresh, and reads every arrow and
  line back off the drawing.
  **🔎 Find the slip** shows w reached as a·u + b·v, with a and b found by
  Cramer's rule in four lines: D = det[u v], a with w put in u's column,
  b with w put in v's column, then the check that a·u + b·v lands on w. One
  line has a slip people make, and every line after it follows from it: D's
  two products taken the wrong way round, w put in v's column for a, b never
  divided by D, or a and b put with the wrong arrows. Tap the line that goes
  wrong. A line that holds is shut and says why; the slip found is named and
  put right, and the mix put right lands on w. Nothing is saved, and there
  is no clock. `npm test` deals 840 rounds, reads every line back off its
  button, works every determinant and sum again from u, v and w alone, and
  finds exactly one line going wrong at its slip's own line.
- **⚖️ Elimination Workshop** — two equations solved by hand with row operations. Pick
  a row, set k from −3 to 3, and add k times the other row to it, multiply or divide it
  by k, or swap the rows; Undo and Start again are always there. The readout lists both
  equations and works each operation entry by entry (R2 − 3·R1: 3 − 3·1 = 0, 4 − 3·2 = −2,
  11 − 3·5 = −4), then says what the rows now tell you: x is gone from a row and what to
  do next, the system is solved, or a row reads 0 = 2 (no solution) or 0 = 0 (a whole line
  of solutions). Each row is drawn as its line with the crossing ringed, so the lines
  move while the point they share never does, and scaling a row leaves its line exactly
  where it was. Four systems, six goals. `npm test` redoes every operation reachable in
  three steps from each system, 35,000 states: each row against its own arithmetic, each
  equation read back into numbers, the crossing still on both lines, undo putting the
  rows back, and 0 = c and 0 = 0 only on the systems that have them.

  **🎯 Which k?** turns the workshop round: two rows with one crossing at whole
  numbers, and four numbers, one of them the k that clears x out of row 2 when
  k times row 1 is added to it. The rule is stated first,
  k = −(row 2's x coefficient)/(row 1's). The wrong numbers are the slips
  people make with it: the minus sign left off, so x doubles; the fraction
  upside down; the division left out; and the k that clears y instead, which
  can come out as a fraction. A 0 is never offered. A wrong pick is shut and
  worked through row 2's x coefficient plus k times row 1's, which is not 0;
  the right pick clears x, reads off y from what is left of row 2, and puts y
  back in row 1 for x. Nothing is saved, and there is no clock. `npm test`
  reads every number back off its button as an exact fraction, checks it
  against the slip it is named as and that only the right one clears x, and
  works every sum in the readout again.

  **🪟 Cramer's rule** reads the same two rows as columns instead:
  x·a₁ + y·a₂ = b. det A is the signed area of the blue parallelogram on a₁ and
  a₂. Put b in place of column 1 and the gold parallelogram on b and a₂ has
  area det A_x, so x = det A_x / det A, and the same with column 2 gives y. The
  readout says why: sliding b along a₂ leaves that area the same, and what is
  left is x times the blue one. Step b's entries from −12 to 12 to put b on
  the line of a₂ (x = 0, a flat gold parallelogram) or past it (x negative, the
  gold one dashed and turned the other way). Once x and y are both read for
  the same b, both equations are checked. A third system has flat columns,
  det A = 0, and says there is nothing to divide by: no solution or a whole
  line of them. Six things to find, and nothing saved. `npm test` steps b
  through every value on all three systems, checks that the two ratios solve
  the system, and works each parallelogram's area again from the drawing's
  corners.

  **🔎 Find the slip** shows a system worked through in four lines: row 2 plus
  k times row 1 to clear x, y read off what is left, y put back in row 1, and
  x read off that. One line holds a slip people make, and every line after it
  follows from the slip correctly, so the answer at the end is wrong and the
  knight has to check each line against the one before it to find where. The
  slips: the right side left out when row 1 is added, row 1's y taken away
  instead of added, y's fraction turned upside down, a term moved across the
  equals sign with its sign kept, and 2x left undivided. A line that holds is
  shut and checked against the line before it; the slip, found, is named and
  put right, and the true x and y are checked in row 2. No two rounds in a row
  have the same slip. Nothing is saved, and there is no clock. `npm test`
  reads all four lines back off their buttons as numbers and checks each one
  against the line before it from the rows alone: exactly one goes wrong, at
  the slip's own line and as the slip it is named.
- **↩️ Undo Workshop** — build the matrix that puts a move back. Pick A (a shear, a
  quarter-turn, a flip, a tilt or a squash) and turn the four numbers of B from −2 to 2.
  The readout says where A sends î and ĵ, then works B on each, number by number, and
  says whether that arrow is back home; the plane draws A's arrows in grey and B's
  results in blue and green, with home ringed. When both come home it says BA = I and
  names B as A⁻¹ with its rows; the flip turns out to be its own undo, and the squash has
  det 0, sends ⟨2, −1⟩ to ⟨0, 0⟩, and nothing undoes it. Five matrices, six goals.
  `npm test` turns every B on every A, 3,125 states, and checks each working against
  its own arithmetic, that exactly one B undoes each A and that it is the true inverse,
  and that no B undoes the squash.

  **🎯 Which A⁻¹?** turns the workshop round: a 2×2 matrix A with
  determinant 1 or −1, so its undo has whole numbers, and four matrices, one
  of them A⁻¹. The rule is stated first: swap a and d, change the signs of b
  and c, and divide by det A. The wrong matrices are the slips people make
  with it: a and d left where they were, b and c left with their signs, A
  turned on its side as if undoing were transposing, and, when det A = −1,
  the division forgotten. A wrong pick is shut and checked the way B is: it
  is followed through Aî or Aĵ, and the arrow that does not come home is
  worked out, with A⁻¹ worked from the rule beside it. Nothing is saved, and
  there is no clock. `npm test` reads every matrix back from both its name and
  its cells, checks it against the slip it is named as, and works every arrow
  in the readout again.

  **🗝️ Name the undo** asks what undoes four square matrices at once: for
  each, the player names A itself, its transpose Aᵀ, another matrix, or
  nothing. The rule comes first: det A = 0 means nothing can undo it, A·A = I
  means A undoes itself, and AᵀA = I, columns of length 1 at right angles as
  in a turn, means Aᵀ does. The rounds hold the near misses: shears that look
  as if they undo themselves, 3×3 turns, matrices with big numbers that still
  square to I, and flat matrices with no zeros in them. A slip rings that
  matrix and works det A for it, and for one that needs another undo, the
  entry of A·A and of AᵀA that is not I's. A right set tags what undoes each
  one. Six rounds, six goals, nothing saved and no clock. `npm test` inverts
  every matrix by its adjugate, makes every wrong name and reads back every
  number the readout quotes.
  **🔎 Find the slip** shows a 2×2 matrix A and works A⁻¹ in four lines:
  det A = ad − bc, then a and d swapped, then the signs of b and c changed,
  then every entry divided by det A. One line holds a slip people make: a
  negative bc taken away as if it were positive, a and d left where they
  were, the signs changed on the diagonal instead of off it, or every entry
  multiplied by det A where the undo divides by it. Every line after it
  follows from the slip correctly, so the matrix at the end is not A⁻¹, and
  the player taps the line that goes wrong. A line that holds is shut and
  says why; the slip, found, is named and put right, and the true A⁻¹ is
  shown sending Aî back to î and Aĵ back to ĵ. UNDO MENDER at five finds.
  Nothing is saved, and there is no clock. `npm test` reads every line back
  off its button, works det A, the swap, the signs and the division again
  from A alone as exact fractions, and checks that exactly one line goes
  wrong, at the slip's own line and as the slip it is named.
- **📏 Best Fit Workshop** — set a line y = m·x + c through a handful of points, with m
  from −2 to 2 and c from −3 to 3 in steps of a half. The readout works each point's miss
  (its y minus the line's height there), adds the misses and their squares, and says what
  one step of m or c either way would give; the plane draws the points as gold rings, the
  line in blue and every miss as a red arrow. The line-up has a line through every point;
  on the scatter the smallest total picks the least-squares line, through the average
  point, while a line whose misses add to 0 is still beaten; and with one far point the
  line through the four in a row pays 25 for it, so the best line tilts. Three sets of
  points, six goals. `npm test` sets every line on every set, 351 states, and checks each
  working against its own arithmetic, that each set has one best line through its average
  point, and that every goal can be found.

  **🎯 Which slope fits best?** turns the workshop round: three or four
  points with whole x and y, and four numbers, one of them the slope of the
  best line through them. The rule is stated first: the best line goes
  through the middle point (x̄, ȳ), and its slope is
  Σ(x − x̄)(y − ȳ) / Σ(x − x̄)². The wrong numbers are the slips people make:
  the slope from the first point to the last, or between the first two, the
  line forced through (0, 0), the line from (0, 0) to the middle point, or x
  fitted on y. No number is 0, about half the answers are whole and half
  fractions, half are below 0, and a wrong number of the same form and one of
  the same sign always stand beside the right one. A wrong pick is shut and
  checked by what makes the best line best: its misses from the middle point,
  each times its x − x̄, add to 0, and with the picked slope they do not. The
  right pick works the slope from the two sums. Nothing is saved, and there
  is no clock. `npm test` reads every number back off its button, checks it
  against the slip it is named as, checks the right one alone as the bottom
  of the squared misses by a nudge either way, and works every check in the
  readout again.

  **🏅 Rank the lines** shows five points with whole x and y and four lines
  through the same room, each in its own pane with a red miss from the line
  to every point it does not hit, and asks for the lines ranked from the best
  fit to the worst. The rule is stated first: square every miss and add them
  up, and the smaller the total, the better the fit. The six rounds are
  chosen so the easy guesses mislead: a line whose misses add up to 0 that
  is not the best, a line through two of the points beaten by one that
  touches none, and a line with smaller misses in all that loses once they
  are squared. The check stays shut until all four are ranked; a slip rings
  that pane and works the line's misses, their squares and their total, and
  once all four are right each pane shows its rank and its total. Six goals,
  a banner, nothing saved and no clock. `npm test` works every total again,
  checks no two in a round tie, plays every wrong rank and finds every goal.
  **🔎 Find the slip** shows the best line through three points worked out in
  four lines: the middle point (x̄, ȳ), the mean of the points; the top sum
  Σ(x − x̄)(y − ȳ); the bottom sum Σ(x − x̄)²; and the slope m, the top over
  the bottom. One line has a slip people make, and every line after it
  follows from it: the point in the middle of the list taken for the middle
  point, each x times its y as they stand with no gaps, the y gaps squared
  for the bottom, or the bottom put over the top. Tap the line that goes
  wrong. A line that holds is shut and says why; the slip found is named and
  put right, with the middle point and the best line's slope. Every middle
  point is whole, slip or not, and a slope that is not whole is a fraction in
  its lowest terms. Nothing is saved, and there is no clock. `npm test` deals
  840 rounds, reads every line back off its button, works every line again
  from the three points alone, finds the best slope afresh from the plain
  sums of x, y, xy and x², and finds exactly one line going wrong at its
  slip's own line.
- **🏰 Two Castles Workshop** — a hundred knights live in two castles and ride between
  them every night by a fixed rule, so a night is a 2×2 matrix M times the split and n
  nights are Mⁿ. Set how many start in Castle A (0 to 100 in fives) and run up to ten
  nights; the readout works each night as what A keeps and what it gains, lists the split
  night by night, and gives A's gap from the steady split as the starting gap times the
  matrix's other eigenvalue to the nth. On Drift the gap shrinks to 0.6 of itself each
  night and settles on 75 from above or below, while starting at 75 changes nothing,
  which the readout names as the eigenvector with λ = 1; on Even one night is enough
  (λ = 0); on Swap the split flips for ever (λ = −1) unless it starts at 50. Three rules,
  six goals. `npm test` runs every rule, start and night, 693 states, works each split by
  multiplying by the matrix, checks each steady split is left alone and each other
  eigenvalue is the trace less 1, checks every line of the readout, and checks that every
  goal can be found.
  **🎯 Which split?** turns the workshop round: each night P% of the knights
  in Castle A ride to B and Q% of those in B ride to A, with P and Q in fives
  and never equal, and four numbers, one of them A's count at the steady
  split. The rule is stated first: as many ride out of A as ride in, so
  P × A = Q × (100 − A) and A = 100 × Q/(P + Q). The wrong numbers are the
  slips people make: the balance turned round, the knights who stay balanced
  in place of the ones who ride (either way round), B taken as all 100, and A
  after one night or two from an even split. Every number is a count between
  0 and 100; about half the answers are whole, with a wrong number of the
  same form beside the right one; no single pair of the four adds up to 100,
  so a pair never points at the answer; and the right one sits lowest,
  highest or between as often as the slips allow. A wrong pick is shut and
  checked by riding one night from it: the riders out and in do not match,
  so that split still moves. The right pick works the balance through.
  Nothing is saved, and there is no clock. `npm test` reads every number
  back off its button, checks it against the slip it is named as, checks the
  right one alone as where four hundred nights from an even split settle,
  and rides every checked night again.
  **🐎 Gain or lose?** asks the workshop's question one night at a time:
  four pairs of castles, a hundred knights in each pair, each drawn as two
  bars with A's share riding out on one arrow and B's share riding in on
  the other. The player calls whether Castle A gains, holds or loses in one
  night, by weighing riders in (B's share times B's knights) against riders
  out (A's share times A's knights). The rounds hold splits that are already
  steady, a castle that starts empty, and a castle that gains though it is
  the smaller one or loses though it is the bigger, so the size of the bars
  is never the answer. A slip rings that pane and works both flows through;
  once all four are right, the next night is outlined to the same scale with
  A's change beside it. Six rounds and six things to find. Nothing is saved,
  and there is no clock. `npm test` rides every night again as the matrix
  times the split, calls every castle wrong both ways, finds each round's
  steady, empty and against-its-size castles afresh, and reads every bar,
  share and change back off the drawing.
  **🔎 Find the slip** shows a steady split worked in four lines: balance
  the riders each way (a1 × A = b1 × B), put in B = N − A and gather the As,
  divide, and name the other eigenvalue the gap is multiplied by each night.
  One line holds a slip a learner really makes: the two shares swapped, B's
  share taken from A's instead of added, the total multiplied by A's share
  instead of B's, or the eigenvalue written 1 − P + Q. Tapping a line that
  holds shuts it and says why it holds; finding the slip names it, puts it
  right, checks the true split by the riders each way, and deals new castles.
  Finds on the first try are counted apart, and nothing is saved. `npm test`
  works every deal of every slip by hand and checks each line holds or slips
  as it says.
- **🏗️ Biggest Build Workshop** — with a fixed 40 m of fence or a 12 cm sheet of card,
  what you build depends on one length x. Step x in halves; the readout writes what the
  build holds as a formula in x, works it at this x from its own lengths and half a unit
  either way, and reads the slope A′(x): above 0 more x helps, below 0 it hurts, and where
  it is 0 the tangent is flat. Against a castle wall the best paddock is 10 m wide and
  holds 200 m², and 150 m² is held at two widths, one each side of the peak; in the open
  the best paddock is a square; and the open box holds most with a 2 cm cut, while its
  other flat tangent at 6 cm holds nothing at all, so a flat tangent can mark the least.
  Three builds, six goals. `npm test` sets every x on every build, 86 states, works what
  each holds from its lengths and its slope by a nudge, finds the best by trying every x,
  checks every line of the readout, and checks that every goal can be found.

  **🎯 Which width holds most?** turns the workshop round: a fence from 12 to
  72 m and one to four paddocks against the castle wall, split by fences that
  all run out from the wall, and four widths, one of them the width x that
  holds the most. The rule is stated first: the pen holds A(x) = x(F − nx)
  for n fences of length x, and the most sits where A′(x) = F − 2nx is 0. The
  wrong widths are the slips people make: the width where the front runs out
  and the pen holds nothing (forgetting the 2 lands there too), every fence
  the same length, the front's length instead of the width, one fence for
  each paddock, the wall counted as a fence, or each paddock given its own
  two fences. About half the answers are whole and half fractions, a wrong
  width of the same form always stands beside the right one, and the right
  one sits lowest, second or third as often as the slips allow. A wrong pick
  is shut and checked the way the workshop teaches: at the best width the
  slope is 0, and at the picked width it is not. The right pick solves
  A′(x) = 0 and gives the front and what the pen holds. Nothing is saved,
  and there is no clock. `npm test` reads every width back off its button,
  checks it against the slip it is named as, checks the right one alone by
  measuring the pen a hair wider and narrower, and works every check in the
  readout again.

  **⛰️ Peak or valley?** asks what a flat spot is before drawing it: four
  slopes f′, each written as factors and 0 at one x = c, and the player calls
  whether f has a peak there, a valley, or neither. The panes draw each f′ in
  gold with c marked, but not f, since that would give the answer away. The
  rule is stated first: read the sign of f′ just either side of c, + then −
  is a peak, − then + is a valley, and the same sign both sides is neither, a
  flat step on the way up or down; a factor (x − c) to an odd power changes
  sign at c, and to an even power does not. The rounds hold a factor squared,
  which touches 0 without crossing; a factor cubed, where f″(c) is 0 too and
  the second derivative test says nothing, yet f still turns; and a − out
  front, which turns every sign round. A slip rings that pane and works f′
  half a step either side through, factor by factor; once all four are right,
  every f is drawn. Six rounds and six things to find. Nothing is saved, and
  there is no clock. `npm test` multiplies every f′ out again, reads each
  call off f itself near c, checks the signs half a step either side and the
  second derivative test agree with it, calls every flat spot wrong both
  other ways, finds each round's touches, flat turns and minus signs afresh,
  and reads every slope and f back off the drawing.

  **🔎 Find the slip** shows the best paddock worked out in four lines: F
  metres of fence make three sides and the castle wall the fourth, so a
  paddock x wide holds A = x(F − 2x); then A multiplied out, its slope
  A′(x), where that slope is 0, and what the paddock holds there. One line
  has a slip people make, and every line after it follows from it: the side
  along the wall taken as F − x, the slope of 2x² taken as 2x, 4 taken away
  from F instead of dividing it, or the width and the side added instead of
  multiplied. Tap the line that goes wrong. A line that holds is shut and
  says why; the slip found is named and put right, with the true best width,
  a paddock twice as long as it is wide. Fences come in whole multiples of 4
  metres, so every line works in whole numbers. Nothing is saved, and there
  is no clock. `npm test` deals 840 rounds, reads every line back off its
  button, works every line again from the fence alone, finds exactly one line
  going wrong at its slip's own line, and checks the best width a metre
  either side.
- **💧 Cistern Workshop** — a spring fills the castle cistern at a rate f that the
  player cannot change, and the total so far is the area under f. Step the hours; the
  figure shades the area so far, gold above the axis and red below, and draws the tangent
  to the total, whose slope is always the height of the flow there: F′ = f. The readout
  works the total, reads the flow, and shows the next tenth of an hour adding a strip f
  tall. The fading spring's cistern is fullest at hour 3, where the flow stops, then
  drains, and is empty at hour 6, where the area below the axis has cancelled the 9
  barrels above it; a steady spring fills a rectangle; a tidal sluice turns at hour 1 and
  runs dry at hour 3. Three springs, six goals. `npm test` sets every hour on every spring,
  35 states, adds up the area under each flow in thin strips and checks the total against
  it, checks F′ = f by a nudge and every turn of the total, checks every line of the
  readout, and checks that every goal can be found.

  **🎯 Which total?** turns the workshop round: an empty cistern filled at
  f(t) = ct² + at + b barrels an hour, an hour T, and four numbers, one of
  them the total F(T). The rule is stated first: integrate term by term,
  raising each power of t by one and dividing by the new power, then put in
  T. The wrong numbers are the slips people make: the flow at hour T read as
  the total, the flow held at its hour-T or starting value as a rectangle,
  the 2 or the 3 not divided by, and the steady b dropped. Every number is
  above 0, about half the totals are whole and half fractions, and a wrong
  number of the same form always stands beside the right one. A wrong pick is
  shut and checked by differentiating it: it is G(T) for some G, a total
  climbs exactly as fast as the water flows, and G′ is not the flow at the
  hour the check names. The right pick works F(T) out term by term. Nothing
  is saved, and there is no clock. `npm test` reads every total back off its
  button, checks it against the slip it is named as, checks the right one
  alone against the area under the flow by Simpson's sum, and works every
  check in the readout again.

  **✏️ Sketch the total** has you build F yourself: a spring's flow, a straight
  line f(t) = a + bt, is drawn for four hours, and at the end of each hour you
  set what the cistern holds with + and −, starting from F(0) = 0. Tapping an
  hour shades the area under f across it, gold where water comes in and red
  where it runs out, split where f crosses 0. A check rings the hours that are
  wrong and works each: the area of that hour as a trapezoid, added to the
  total before it, with the sign written straight. Once all four are right the
  true F is drawn through the dots and the readout says why it climbs in a line,
  tops out where f drops below 0, or bottoms out where f climbs above 0. Eight
  springs in a fixed order, every total a whole number from −8 to 8, six goals.
  Nothing is saved, and there is no clock. `npm test` adds up the area under
  every flow in a thousand strips, checks every total, every shade and every
  readout, sets each hour wrong to every value it could take, and plays the
  goals through.

  **🔎 Find the slip** shows an empty cistern filling at f(t) = ct² + at + b
  and its total after T hours worked in four lines: F integrated term by term,
  the empty start, F put in at T, and the parts added. One line holds a slip
  people make: raising each power without dividing by the new one, starting
  the cistern with the first hour's flow in it, putting T into the flow
  instead of the total, or taking a part below 0 as water in. Every line after
  it follows from it correctly, and every slip lands on a total above 0, so
  no line gives it away by a cistern holding less than nothing. A line that
  holds is shut and says why; the slip, found, is named, put right and checked
  by F′ = f. The fifth find brings CISTERN MENDER. Nothing is saved, and there
  is no clock. `npm test` reads every line back off its button, polynomials
  and all, and works it from the flow alone.
- **🔬 L'Hôpital Workshop** — a ratio that gives 0/0 at a point says nothing there,
  so step h toward 0 from either side and read the top, the bottom and their ratio at
  x = a + h. The figure draws the top in gold and the bottom in blue, both crossing 0 at
  the point, with their heights marked. The readout finds the slopes of top and bottom
  at the point, says the ratio heads for the ratio of those slopes, and says whether h
  is close enough yet for the curves to be as good as their tangents. The square heads
  for 2 from both sides, the cube for 12/4 = 3 and sin x / x for 1; the last ratio is
  not 0/0 at all, so the rule's answer, 4, is wrong and the ratio heads for its plain
  value, 2. Four ratios, five goals. `npm test` sets every h on every ratio, 40 states,
  checks each ratio against its formula, the slopes by a nudge and the limit right at
  the point, checks that the gap shrinks as h closes in, checks every line of the
  readout, and checks that every goal can be found.

  **🎯 Which limit?** turns the workshop round: a ratio of two quadratics that
  gives 0/0 at a whole-number point, and four numbers, one of them its limit.
  The rule is stated first, with the slope of px² + qx + r as 2px + q, and the
  0/0 is pointed out. The wrong numbers are the slips people make with the
  rule: the ratio upside down, g′/f′; the x² coefficients alone, which is where
  the ratio heads far out, not near the point; the constant terms, f(0)/g(0);
  and the x coefficients, f′(0)/g′(0), the slopes taken at 0 instead of at the
  point. A 0 is never offered, the limit is a fraction about half the time,
  and another number of its form always stands beside it. A wrong pick is
  shut and worked out as the slip it is; the right pick works both slopes at
  the point. Nothing is saved, and there is no clock. `npm test` reads every
  number back off its button as an exact fraction, checks it against the slip
  it is named as, checks the right one against the ratio itself a hair from
  the point, and works every slope and fraction in the readout again.

  **🚦 Rule or plug in?** shows four ratios, each at its own point, and asks
  which are 0/0 and need the rule and which just plug in. The rule comes
  first: plug the point into the top and the bottom, and only when both are 0
  is the limit the ratio of their slopes. The rounds are built so the easy
  guesses mislead: a 0 on top alone, like (x² − 4)/(x + 2) at 2, which is just
  0 and which the rule gets wrong; a 0/0 like (1 − cos x)/x that heads to 0;
  and a 0/0 hiding in a log, since ln 1 = 0. Every ratio that plugs in is one
  where the rule would give another number. A slip rings the ratio, works its
  top and bottom at the point, then the rule or the plain value. Once all four
  are sorted, each pane draws its top and bottom near the point, with their
  tangent lines where it is 0/0. Six rounds and six things to find. Nothing is
  saved, and there is no clock. `npm test` reads every top, bottom and slope
  back from its writing, checks the slopes against the curves themselves,
  sorts each ratio again by plugging in, and checks every limit against the
  ratio a hair either side of the point.
  **🔎 Find the slip** shows a ratio of two quadratics that is 0/0 at its
  point, and its limit worked by the rule in four lines: the top
  differentiated, the bottom differentiated, both slopes taken at the point,
  and the one divided by the other. One line holds a slip people make: the 2
  the power brings down left out, the bottom's constant kept as if it had a
  slope, the slopes taken at 0 instead of at the point, or the ratio turned
  upside down. Every line after it follows from it correctly, so the answer
  comes out wrong. A line that holds is shut and says why; the slip, found,
  is named and put right, and the limit is checked by the ratio itself a
  hair from the point. The fifth find brings RATIO MENDER. Nothing is saved.
  `npm test` reads every line back off its button and checks it from the
  ratio alone, over 840 rounds.
- **🔬 See it work by hand** — when a fight ends with a topic that fell, its summary
  offers the workshop that shows that topic working, named as the Tome names it, so a
  miss on L'Hôpital's rule leads straight to the L'Hôpital Workshop and a miss on the
  chain rule to the Chain Rule Workshop. The biggest fall comes first, one button per
  workshop, two at most; a topic no workshop fits is offered nothing. The workshop's
  back button returns to the summary. Ninety-one topics link to fifty-eight workshops,
  and `npm test` checks each link is a real topic, opens its workshop, and uses the
  Tome's own name for it.
- **🌾 Product Rule Workshop** — a field f(x) wide and g(x) deep has area f × g.
  Move x on by h and the drawing shows where the new area comes from: a side
  strip Δf × g, a top strip f × Δg and a red corner Δf × Δg, all to scale. Per
  unit of h the strips head for f′g and fg′ and the corner for 0, so close h in
  and the rate settles on f′g + fg′. The readout names f′ × g′ for what it is:
  the size of the vanishing corner, which is why it is not the derivative.
  Three fields and five things to find, including the step where the corner
  outgrows a strip, and a fight where the product rule falls now offers it.

  **🎯 Which dy/dx?** turns the workshop round: y = f(x) · g(x) and four
  formulas, and the player picks the product rule. f is x², x³, x or a line,
  and g is sin x, cos x, eˣ or a line (never two lines). The three wrong
  formulas are the slips people make: multiplying the slopes, f′g′ (the corner
  the field shows vanishing), taking fg′ away as the quotient rule does, or
  keeping only one part, f′g or fg′. With g = eˣ, f′g′ and f′g are the same
  formula, so only one of them is offered. Each slip is checked to look wrong
  at the point drawn on the curve, at least 10° off. A wrong pick is shut and
  named as its slip, and its slope there is drawn as a dashed red line cutting
  across the curve, beside a nudge of the curve itself; a right one works f′
  and g′ out and deals a new curve. Nothing is saved, and there is no clock.
  `npm test` reads every formula on screen back as maths and checks the product
  rule against a nudge of y and each slip against what it gets wrong.

  **📉 Rising or falling?** asks for the sign before the number: four
  products y = f(x) · g(x), each at a point a, and the player calls y rising,
  flat or falling there. The factors are x, x ± 1, x − 2, x − 3, 3 − x,
  1 − x, x², x² + 1 and 2x − 1, and each pane draws f and g crossing a, but
  not y. The rule is stated first: the slope is f′g + fg′, and a factor
  below 0 turns its strip round. The rounds hold two rising factors whose
  product falls, two strips that cancel so y is flat while neither factor
  is, and a factor that is 0 at a, so only one strip counts. A slip rings
  that pane and works f′g + fg′ through; once all four are right, y is
  drawn in green with its tangent at a. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` writes every factor
  out afresh and takes the slope of y by small steps, calls every product
  wrong both other ways, finds each round's falls, cancelling strips and
  zero factors afresh, and reads every f, g, y and tangent back off the
  drawing.

  **🔎 Find the slip** shows y = f(x) · g(x), with f and g each a line or
  x² + b, and works dy/dx through in four lines: f and f′, g and g′, the
  product rule dy/dx = f′g + fg′, then its value at one x. One line holds a
  slip people make, and every line after it follows from that slip
  correctly, so the value comes out wrong: a constant let into f′ or g′, the
  two slopes multiplied (only the corner, which vanishes), fg′ taken away as
  the quotient rule does, fg′ left out, or 2x at a number worked as 2 plus
  it. Tap the line that goes wrong. A line that holds is shut and says why
  it holds; the slip, found, is named, put right and checked with a nudge of
  y, and a new y follows. No two rounds in a row share a slip, the fifth find
  brings FIELD MENDER, and nothing is saved. `npm test` reads all four lines
  back off their buttons and checks them from y alone.
- **🪜 Ladder Workshop** — related rates on the battles' own ladder. Its length
  never changes, so x² + y² = L², and differentiating in time gives y′ = −x·x′/y:
  the top always moves x/y times as fast as the foot. Slide the foot out and the
  readout finds the top's height and speed, compares it with the foot's, and
  checks it against how far the top really falls in the next 0.01 s. The drawing
  shows the ladder and the two speeds as bars to one scale. Three ladders and
  four things to find, from a whole-number 3-4-5 ladder to the place near the
  ground where the top's speed is changing so fast that even 0.01 s shows it.

  **🎯 Which speed?** turns the workshop round: a whole-number ladder, its
  foot x m out and sliding away at x′ m/s, its top y m up, and four numbers,
  one of them the top's speed y′ = −x·x′/y. The rule is stated first, with
  where it comes from: differentiate x² + y² = L² in time. The wrong numbers
  are the slips people make with it: the minus left off; x and y swapped; the
  foot's speed left out; −x′, as if the top kept pace with the foot; and the
  ladder's length where its height belongs. A 0 is never offered, the speed is
  a whole number about half the time, and another number of its form always
  stands beside it. A wrong pick is shut and checked against
  x·x′ + y·y′ = 0, which it fails, so the ladder would be changing length;
  the right pick works −x·x′/y and passes it. Nothing is saved, and there is no
  clock. `npm test` reads every number back off its button as an exact
  fraction, checks it against the slip it is named as, checks the right one
  against how far the top really falls when the foot moves a hair, and works
  every x·x′ + y·y′ in the readout again.

  **⚖️ Faster or slower?** asks for the comparison before the number: four
  ladders lean on a wall, each with its foot x m out and sliding away at
  x′ m/s, and the player calls whether each top slides down faster than the
  foot, just as fast, or slower. Each pane shows the wall, the ground, the
  foot and its speed, and the ladder's length, but not the ladder or its
  top. The rule is stated first: y′ = −x·x′/y, so the top moves x/y times as
  fast as the foot, and the foot's own speed changes nothing. The rounds
  hold a foot past halfway out whose top is still the slower, a ladder at
  exactly 45° (lengths such as √50 make x = y come out exact), and a foot
  racing out at 3 m/s or more whose top is still the slower. A slip rings
  that pane and works y and x/y through; once all four are right, each
  ladder is drawn with its top. Six rounds and six things to find. Nothing
  is saved, and there is no clock. `npm test` works every top's height
  again and its speed by moving the foot a hair either way, calls every
  ladder wrong both other ways, finds each round's feet past halfway,
  ladders at 45° and fast feet afresh, and reads every ladder's foot and
  top back off the drawing to one scale.
  **🔎 Find the slip** shows a whole-number ladder, L m long, its foot x m
  out and sliding away at x′ m/s, and the top's speed worked out in four
  lines: the height, y = √(L² − x²); the length held in time,
  2x·x′ + 2y·y′ = 0; that solved for y′ = −x·x′/y; and the numbers put in.
  One line has a slip people make, and every line after it follows from it:
  the height taken as L − x, the plus turned to a minus, x and y swapped, or
  the ladder's length put in where its height belongs. Tap the line that
  goes wrong. A line that holds is shut and says why; the slip found is
  named and put right, with the top's speed. The top's height is not given,
  so line 1 has to be checked. Nothing is saved, and there is no clock.
  `npm test` deals 840 rounds, reads every line back off its button, works
  every line again as exact fractions from the ladder alone, checks the
  top's speed by moving the foot a hair either way, and finds exactly one
  line going wrong at its slip's own line.
- **🕳️ Null Space Workshop** — set an arrow v by hand and watch a matrix move
  it, with Av worked row by row. On a flat or steep matrix the second row is a
  multiple of the first, so every Av lands on one gold line, the column space,
  and a whole line of arrows is crushed to ⟨0, 0⟩, drawn in red once you find
  one. The full-rank matrix crushes only ⟨0, 0⟩ and can steer Av anywhere.
  The readout ends on rank plus nullity counting the columns. Three matrices
  and five things to find, and a fight where null space, column space or
  rank–nullity falls now offers it.

  **🎯 Which is crushed?** turns the workshop round: a flat matrix A, its
  second row −2, −1 or 2 times its first, and four arrows, one of them in its
  null space. The rule is stated first: v has to dot to 0 with the first row
  ⟨a, b⟩, and ⟨−b, a⟩ does. The wrong arrows are the slips people make with
  it: the first row itself, its entries swapped with no sign changed, a sign
  changed with the entries left in place, and the gold column-space line taken
  for the null space. A wrong pick is shut and dotted with both rows, as the
  workshop dots v, to show where A really sends it. Nothing is saved, and
  there is no clock. `npm test` reads every arrow back off its button, checks
  it against the slip it is named as and that only the right one is crushed,
  and works every dot product in the readout again.

  **🧩 Match the crush** shows four flat matrices and four arrows, numbered
  in another order, each arrow in its own pane. Each matrix crushes exactly
  one of the arrows to ⟨0, 0⟩; match them up and check all four at once. The
  rounds are built so the easy guesses mislead: an arrow that lies along a
  matrix's own row, which that matrix can never crush, an arrow along one
  matrix's column line that another matrix crushes, and a matrix that crushes
  its own column line, so doing it twice crushes everything. A slip rings the
  arrow picked and multiplies it out with the matrix's own numbers, then
  swaps the first row's entries to show the arrow it does crush. Once all four
  are matched, each pane gets its matrix's letter and that matrix's column
  line in gold. Six rounds and six things to find. Nothing is saved, and there
  is no clock. `npm test` finds every crushed arrow again by trying every
  whole arrow, checks each is crushed by one matrix alone, matches every
  matrix wrong in all three ways and checks the slip, and checks each column
  line is drawn through its matrix's own outputs.

  **🔎 Find the slip** shows a flat A, its second row a multiple of its first
  ⟨a, b⟩, and the arrows it crushes worked in four lines: the one row that
  matters, the y part moved over, y picked and x solved for, and the arrow
  read off. One line holds a slip people make: A's first column dotted in
  place of its first row, the y part moved over without changing sign, x got
  by dividing by the number in front of y, or the arrow written y first.
  Every line after it follows from the slip correctly, so the arrow at the
  end is one A does not crush. Tap the line that goes wrong. A line that holds
  is shut and says why; the slip, found, is named and put right, and the
  wrong arrow is multiplied out to show where A really sends it. Nothing is
  saved, and there is no clock. `npm test` reads every line back off its
  button, checks it carries the line before it and holds or makes one of the
  four slips, that exactly one line goes wrong and it is the round's slip,
  and multiplies the arrow at the end out again.
- **📐 Gram–Schmidt Workshop** — u₁ is fixed and u₂ leans along it. Take c
  copies of u₁ away, half a copy at a time, and watch what is left, w = u₂ − c·u₁,
  turn in red. The readout works w and w · u₁ at every step and says which way w
  still leans; each copy taken away lowers w · u₁ by u₁ · u₁, so exactly one c
  leaves w at a right angle, and that c is the shadow (u₂ · u₁)/(u₁ · u₁) and
  gives the shortest w. Three pairs and four things to find, including a pair
  that needs half a copy and one that needs none, and a fight where
  Gram–Schmidt falls now offers it.

  **🎯 Which c?** turns the workshop round: two small arrows u₁ and u₂, and
  four numbers, one of them the c that leaves w = u₂ − c·u₁ at a right angle
  to u₁. The rule is stated first, c = (u₂ · u₁)/(u₁ · u₁), and c is as often
  a fraction as a whole number, written in lowest terms. The wrong numbers are
  the slips people make with it: the fraction upside down, the division left
  out, dividing by u₂ · u₂, and the right size with the wrong sign. A wrong
  pick is shut and worked the way the workshop works w, through
  w · u₁ = u₂ · u₁ − c × (u₁ · u₁), to show which way w still leans. Nothing
  is saved, and there is no clock. `npm test` reads every number back off its
  button as an exact fraction, checks it against the slip it is named as and
  that only the right one leaves w square to u₁, and works every sum in the
  readout again.

  **⚖️ Too low or too high?** hands the player a c and asks which way it is
  off: four pairs u₁ and u₂, each with a number c of copies of u₁ to take
  away, and the player calls each c too low, just right or too high. The
  rule is stated first, w · u₁ = u₂ · u₁ − c × (u₁ · u₁): above 0 w still
  leans along u₁, at 0 it stands square, below 0 too much is gone. The
  rounds hold a c smaller than u₂ · u₁ that is still too high, because each
  copy costs u₁ · u₁ and not 1; a u₂ whose shadow points back along u₁, so
  the right c is below 0; and pairs already square, where any c but 0 is too
  much or too little. Nothing of w is drawn until the round is right; then
  c·u₁ is dashed in and w drawn in red, with w · u₁ beside it. A slip rings
  that pane and works the dot products through. Six rounds and six things
  to find. Nothing is saved, and there is no clock. `npm test` takes w away
  by hand for every pair, calls every c wrong both ways, finds each round's
  costly, backward and shadowless pairs afresh, and reads every arrow back
  off the drawing to check that w closes the gap from c·u₁ to u₂ and leans
  the way it was called.
  **🔎 Find the slip** shows one Gram–Schmidt step worked in four lines:
  u₂ · u₁, then u₁ · u₁, then c = u₂ · u₁ ÷ u₁ · u₁, then w = u₂ − c·u₁. One
  line holds a slip people make (a negative times a negative taken as
  negative, u₂'s parts squared in place of u₁'s, c turned upside down, or
  the copies of u₁ added instead of taken away) and every line after it
  follows from it correctly, so the w shown does not stand square to u₁.
  The player taps the line that goes wrong. A line that holds is shut and
  says why; the slip, found, is named and put right, and the right w is
  shown with w · u₁ = 0. No two rounds in a row share a slip, five finds
  bring a banner, and nothing is saved. `npm test` deals 840 rounds, reads
  every line back off its button and checks it from u₁ and u₂ alone,
  exactly one going wrong at its slip's own line.
- **🧮 Geometric Series Workshop** — add the terms of a + ar + ar² + ⋯ one at
  a time and watch the running total as a staircase of bars, each from one
  total to the next. When |r| < 1 the readout finds the endless sum a/(1 − r)
  and how far the total still has to go, a gap that every term multiplies by
  r, so twelve terms of halves land within a hair of 2. A negative r swings
  the total above and below its sum; r = 2 runs away, and the readout says why
  a/(1 − r) = −1 is not its sum. Four series and four things to find, and a
  fight where geometric series falls now offers it.

  **🎯 Which sum?** turns the workshop round: a first term a and a ratio r
  between −1 and 1, the first four terms written out, and four numbers, one of
  them the endless sum a/(1 − r). The rule is stated first, with why it holds:
  take the first term off and what is left is r times the whole, so
  S = a + rS. The wrong numbers are the slips people make with it: a/(1 + r),
  the sign flipped; 1/(1 − r), with a left out; ar/(1 − r), the sum from the
  second term on; and a × (1 − r), multiplied where it should divide. A 0 is
  never offered, the sum is a fraction about half the time, and another number
  of its form always stands beside it. A wrong pick is shut and checked against
  S = a + rS, which it fails; the right pick works a/(1 − r) and passes it.
  Nothing is saved, and there is no clock. `npm test` reads every number back
  off its button as an exact fraction, checks it against the slip it is named
  as, checks the right one against two hundred terms added one at a time, and
  works every a + r × S in the readout again.

  **📏 How far?** puts x in the ratio. Four power series, Σ xⁿ/5ⁿ,
  Σ (x − 2)ⁿ/3ⁿ, Σ n·xⁿ/2ⁿ and Σ x²ⁿ/4ⁿ, each a geometric series in some t,
  and a stepper that moves x along a number line out to twice the radius. The
  readout works t as an exact fraction and the ratio test's limit |t|. Inside,
  it adds the first twenty terms and gives the endless sum, t/(1 − t) or
  t/(1 − t)² with n in front. On an end, where |t| is exactly 1, it says the
  test is silent and the terms never shrink to 0. Outside, it says how big
  term 20 has grown. The drawing shades the stretch that adds up between two
  open ends and draws the first twelve terms as bars. Four things to find: step
  out past the radius of Σ xⁿ/5ⁿ, stand on an end of Σ (x − 2)ⁿ/3ⁿ, find the
  furthest step that adds up on Σ n·xⁿ/2ⁿ (the n leaves R at 2), and find where
  Σ x²ⁿ/4ⁿ stops, at the square root of 4. Nothing is saved, and there is no
  clock. `npm test` steps through every x on all four series and works each
  sentence again: t, the side of 1, twenty and two thousand terms, term 20,
  and the radius.
  **🔎 Find the slip** shows an endless series Σ c·rⁿ, starting at n = 0, 1
  or 2, added up in four lines: the first term a, the term where n starts;
  the ratio r, the second term over the first; 1 − r; and the sum
  S = a ÷ (1 − r). One line has a slip people make, and every line after it
  follows from it: the number in front taken for the first term when the
  series starts past n = 0, the first term put over the second, r added to 1,
  or a multiplied by 1 − r. Tap the line that goes wrong. A line that holds is
  shut and says why; the slip found is named and put right, with the endless
  sum. Every number is an exact fraction in its lowest terms. Nothing is
  saved, and there is no clock. `npm test` deals 840 rounds, reads every line
  back off its button, works every line again as exact fractions from the
  series alone, checks the endless sum against two hundred terms added up,
  and finds exactly one line going wrong at its slip's own line.
- **〰️ Bend Workshop** — slide a point along a curve, half a step at a
  time, and watch its tangent. The readout works f′ and f″ at the point and
  the slope half a step either side: where the slope rises, f″ > 0 and the
  curve bends up like a cup above its tangent; where it falls, it bends down
  like a cap below it. A flat tangent with f″ < 0 is a hilltop and with
  f″ > 0 a valley floor, which is the second derivative test. Find where the
  S-curve's bend flips over, where the slope bottoms out and the tangent
  crosses the curve, and the point on x⁴/4 where f″ = 0 but nothing flips.
  Three curves and five things to find, and a fight where second derivatives
  or inflection points fall now offers it.

  **🎯 Where does it flip?** turns the workshop round: a cubic
  ax³ + bx² + cx + d with whole numbers, and four numbers, one of them
  x = −b/(3a), where f″ = 6ax + 2b is 0. The rule is stated first, with where
  it comes from: differentiate twice, and c and d drop out. The wrong numbers
  are the slips people make with it: the sign of b lost; the 2 that bx² brings
  down dropped; the 6 that x³ brings down over two slopes dropped; and
  −b/(2a), the middle of a parabola, where a quadratic turns. A 0 is never
  offered, x is a whole number about half the time, and another number of its
  form always stands beside it. A wrong pick is shut and checked by putting
  it into f″, which misses 0; the right pick works f″ out to 0 there. Nothing
  is saved, and there is no clock. `npm test` reads every number back off its
  button as an exact fraction, checks it against the slip it is named as,
  checks on f itself that its bend flips at the right x, and works every
  check in the readout again.
  **🧭 Read the shape** asks for both at once, from the picture alone: a
  curve with four lettered points, and at each the player says whether it
  rises or falls and whether it bends up like a cup or down like a cap. The
  first is the sign of f′ and the second the sign of f″, and the curves are
  picked so that the two can disagree: x³ − 3x climbs while bending down and
  falls while bending up, x² falls on its left though it is a cup everywhere,
  and 4 − x² climbs on its left though it is a cap. A slip rings just that
  point and works f′ and f″ there; once all four are right, each point gets
  its tangent, green on a cup and red on a cap. Six curves and six things to
  find. Nothing is saved, and there is no clock. `npm test` works the slope
  and the bend of every curve from f alone, by differences, reads every
  point wrong in each of its three wrong ways, and checks each tangent
  touches its point with the right slope and colour.
  **🔎 Find the slip** shows where a cubic's bend flips worked in four
  lines: f′ by the power rule, f″ by differentiating again, f″ = 0 solved,
  and which way the curve bends on each side. One line holds a slip a
  learner really makes: the 2 that bx² brings down dropped, the c kept in f″
  though a number's slope is 0, 2b moved across the equals sign without
  changing its sign, or the two sides of the flip read the wrong way round.
  Tapping a line that holds shuts it and says why it holds; finding the slip
  names it, puts it right, and checks the true flip, −b/(3a), by putting it
  back into f″. Finds on the first try are counted apart, and nothing is
  saved. `npm test` reads every line back off its button and works it from
  scratch for every deal.
- **🌊 Water Level Workshop** — pour the area under a curve into a flat
  tank of the same width and find the height it settles at. Raise or lower a
  gold level: the readout works the area under the curve, what the level
  holds across the width, the part of the curve sticking up above the level
  and the gaps under it, and says which way to move. They match at exactly
  one height, the average value (1/(b − a))∫f, and the readout shows why the
  middle of the two ends is the answer only for a straight line. Four curves,
  one with an average of 4/3, and five things to find, and a fight where
  average value falls now offers it.

  **🎯 Which level?** turns the workshop round: a quadratic on a whole-number
  interval, its area there and the width given, and four numbers, one of them
  the average value, the area ÷ the width. The rule is stated first. The wrong
  numbers are the slips people make with it: the area itself, not spread out;
  the area ÷ 2, as if it were the average of two numbers; the average of the
  two ends; and f at the middle. The last two work for a straight line and
  miss for a curve that bends. A 0 is never offered, the average is a fraction
  about half the time, and another number of its form always stands beside
  it. A wrong pick is shut and checked by what its level holds across the
  width; the right pick divides and holds the area exactly. Nothing is saved,
  and there is no clock. `npm test` reads every number back off its button as
  an exact fraction, checks it against the slip it is named as, checks the
  area shown against the curve summed in a thousand thin strips, and works
  every product and quotient in the readout again.
  **📏 Above or below?** asks where the average sits against the middle of
  the curve: four whole-number cubics, quadratics and lines on whole-number
  intervals, and the player calls whether each average value sits above
  f(m), equals it, or sits below it, where m is the middle of the interval.
  The rule is stated first: pair each step right of m with the same step
  left, and each pair's mean is f(m) + f″(m)·t²/2, so the sign of f″ at the
  middle settles it, and the average itself is f(m) + f″(m)·h²/6 with h the
  half-width. Each pane draws the curve on its interval with a dashed level
  at f(m) and a dot at the middle; once the round is right the average is
  drawn in too. Curves that bend down, cubics that bend yet come out level
  because f″(m) = 0, and cubics that bend both ways inside the interval yet
  still go by f″ at the middle come round among the rest. A slip rings that
  pane and works it through, f″, the pairing and the exact average. Six
  rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` works each average exactly from an antiderivative and against a
  thousand thin strips, finds f″ at the middle by finite differences, tries
  the pairing the player is told, finds where f″ crosses 0, calls every
  curve wrong both ways, and reads the curve and both levels back off every
  pane.
  **🔎 Find the slip** works one average value in four lines, a curve on
  a whole-number interval: the antiderivative F, the area F(b) − F(a), the
  width b − a, and the average, the area ÷ the width. One line holds a slip
  people make: F with each power raised but never divided by its new power,
  F(a) taken as 0 as if every area started at nothing, a negative a's
  width taken as b + a, or the area multiplied by the width. Every line
  after it follows from the slip correctly, so the average shown is not the
  curve's, and the player taps the line that goes wrong. A line that holds
  is shut and says why; the slip, found, is named and put right, and the
  true level is set across the width to hold the area exactly. LEVEL MENDER
  at five finds. Nothing is saved, and there is no clock. `npm test` reads
  every line back off its button, works F, the area, the width and the
  average again from f, a and b alone as exact fractions, and checks that
  exactly one line goes wrong, at the slip's own line and as the slip it is
  named.
- **♾️ Endless Area Workshop** — can a region that goes on forever have a
  finite area? Push the right end b of ∫₁^b dx/xᵖ out, doubling it with each
  press. The readout works the area from the antiderivative and says what
  each doubling added against the one before: half as much under 1/x², a
  quarter under 1/x³, so the doublings form a geometric series and the area
  closes in on 1/(p − 1); exactly ln 2 every time under 1/x, so it runs away
  though 1/x falls to 0; and more each time under 1/√x. A bar per doubling
  and a gold limit line show it. Four curves and four things to find, and a
  fight where improper integrals fall now offers it.

  **🎯 Where does it close in?** turns the workshop round: ∫₁^∞ a/xᵖ dx with
  whole numbers and p from 2 to 7, and four numbers, one of them a/(p − 1).
  The rule is stated first, with where it comes from: integrate out to b,
  raising the power by one and dividing by the new power, then let b run to
  ∞. The wrong numbers are the slips people make with it: dividing by p, the
  power before it is raised; taking the power down instead of up, to
  a/(p + 1); the sign turned round by the 0 − F(1); and multiplying by p − 1
  instead of dividing. A 0 is never offered, the area is a whole number about
  half the time, and another number of its form always stands beside it. A
  wrong pick is shut and checked by the slope of the area out to b, which
  must be the curve itself; the right pick works c × (p − 1) back to a.
  Nothing is saved, and there is no clock. `npm test` reads every number back
  off its button as an exact fraction, checks it against the slip it is named
  as, checks the right one against the area added up by Simpson's rule, and
  works every check in the readout again.

  **🚦 Close in or run off?** shows four endless areas from x = 1, each
  curve in its own pane, and asks which close in and which run off. The rule
  comes first: write each f(x) as c·x^(−p), reading a root as a power, and the
  area closes in only when p is more than 1. The rounds are built so the
  easy guesses mislead: 1/x, which falls to 0 yet runs off since p = 1
  exactly; roots like 1/(x√x), which look like they shrink slowly but have
  p = 3/2 and close in; and big numbers in front, like 100/x², that only
  scale the area. A slip rings the area called wrongly, writes its power, and
  says how much each doubling of b adds against the one before. Once all four
  are called, each pane gets the bars of its first five doublings and where
  it closes in. Six rounds and six things to find. Nothing is saved, and there
  is no clock. `npm test` reads every area back off its form as a power,
  checks each call against the area pushed out to 2²⁰⁰ and 2⁴⁰⁰, and works
  every limit and ratio in the readout again.
  **🔎 Find the slip** shows ∫₁^∞ a/xᵖ dx worked in four lines: the
  antiderivative, F(1) and F out at ∞, the area as F(∞) − F(1), and what the
  area does. One line holds a slip a learner really makes: the power taken
  down to x⁻ᵖ⁻¹ instead of up to x¹⁻ᵖ, the sign dropped when dividing by the
  negative new power, the area taken as F(1) − F(∞), or the endless stretch
  read as an endless area. Tapping a line that holds shuts it and says why it
  holds; finding the slip names it, puts it right, and checks the true area,
  a/(p − 1), by the slope of the area out to b, which must be the curve.
  Finds on the first try are counted apart, and nothing is saved. `npm test`
  reads every line back off its button and works it from scratch for every
  deal.
- **🏺 Lathe Workshop** — spin a curve around the x-axis and measure the
  solid it sweeps out with disks. Double or halve the number of slices: each
  slice spins into a disk of radius f at its middle, holding π f(x)² Δx, and
  the readout adds them up against the exact π∫f(x)² dx and says how far off
  they are. The cone and the ball land on (1/3)πr²h and (4/3)πr³, the bowl
  is half its cylinder and so exact that one disk measures it, and the horn
  needs sixteen disks. Four solids and four things to find, and a fight where
  volumes of revolution fall now offers it.

  **🎯 Which volume?** turns the workshop round: a curve y = a·xⁿ, with a
  whole a up to 4 and n one of 1/2, 1, 2 and 3, spun around the x-axis from 0
  to a whole b, and four volumes, one of them π∫ a²x²ⁿ dx. The rule is stated
  first: each slice is a disk holding π y² Δx, so square y first, then raise
  the power by one and divide by the new power. The wrong volumes are the
  slips people make with it: integrating y and not y², squaring after
  integrating, dividing by the power before it is raised, squaring xⁿ but not
  the a in front, and the whole cylinder around the solid. Volumes run up to
  300π, the volume is a whole number of π about half the time, and another
  volume of its form always stands beside it. A wrong pick is shut and checked
  by its slope in b, which must be the end disk, π·y(b)², for every b; the
  right pick works π∫ y² dx out. Nothing is saved, and there is no clock.
  `npm test` reads every volume back off its button as an exact fraction of
  π, checks it against the slip it is named as, checks the right one alone
  against the disks added up over thousands of slices, and works every check
  in the readout again, differentiating each slip's form in b.
  **⚖️ Which holds more?** weighs two solids against each other: four pairs
  of whole-number lines and quadratics, f and g, each pair on one
  whole-number interval, and the player calls whether f spun round the
  x-axis holds more than g, the same, or less. The rule is stated first:
  each thin slice spins into a disk holding π·f(x)² times its width, so the
  call goes by ∫f² against ∫g², not by the areas under the curves. Each pane
  draws both solids from the side, f and its mirror in blue, g and its
  mirror dashed in gold; once the round is right the volumes are written in.
  Pairs with the same area but different volumes, curves that run below the
  axis yet spin all the same, and different curves that spin the same solid
  come round among the rest. A slip rings that pane and works it through,
  both integrals and both volumes. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` works every ∫f² from
  f² multiplied out term by term and against two thousand thin disks, finds
  the areas and each curve's lowest point, calls every pair wrong both ways,
  and reads both curves and both mirrors back off every pane to one scale.
  **🔎 Find the slip** shows a curve y = a·xⁿ, with a up to 3 and n one of
  1/2, 1 and 2, spun around the x-axis from 0 to a whole b, and its volume
  worked out in four lines: y² squared out; the disks added up as π∫ y² dx;
  the power raised and divided by; and b put in. One line has a slip people
  make, and every line after it follows from it: the a in front left
  unsquared, y itself added up where y² belongs, the old power divided by,
  or b raised to the power x had before it was raised. Tap the line that
  goes wrong. A line that holds is shut and says why; the slip found is
  named and put right, with the volume, and the fifth brings LATHE MENDER.
  Every volume is an exact fraction of π up to 400π. Nothing is saved, and
  there is no clock. `npm test` reads every line back off its button, works
  it again from the curve alone, finds the volume afresh from a hundred
  thousand thin disks, and checks that exactly one line goes wrong, at its
  slip's own line.
- **🔄 Swap Workshop** — u-substitution as a swap. Four integrals, three
  candidate u for each: try one and the readout works out du, then either
  shows the swap absorbing every x into an integral you know, puts x back and
  checks by differentiating, or says why that u leaves the integral no
  simpler. Once the right u is found, the answer is drawn in gold over the
  blue integrand, so its slope can be seen matching the height below it.
  One integral has du off by a constant, to show it can be divided out.
  Five things to find, and a fight where u-substitution falls now offers it.

  **🎯 Which number in front?** turns the workshop round: an integral
  c·xᵐ⁻¹(axᵐ + b)ⁿ dx, with m 2 or 3 and whole numbers, and four numbers,
  one of them the k in k·(axᵐ + b)ⁿ⁺¹ + C. The rule is stated first: swap u
  for the bracket, so xᵐ⁻¹ dx is du/(m·a), then raise the power and divide by
  the new one, k = c/(m·a·(n + 1)). The wrong numbers are the slips people
  make with the swap: dx taken for du, the du number multiplied in instead
  of divided out, the old power divided by, the a or the m dropped from du,
  the x outside integrated again on its own, and the division turned upside
  down. About half the answers are whole and half fractions, about half are
  below 0, a wrong number of the same form and one of the same sign always
  stand beside the right one, and it sits lowest, highest or between as
  often as the slips allow. A wrong pick is shut and checked by the chain
  rule: the slope of k·(axᵐ + b)ⁿ⁺¹ is k × (n + 1) × m·a times the
  integrand's own parts, so that product must be c, and it is not. The right
  pick works the swap through. Nothing is saved, and there is no clock.
  `npm test` reads every number back off its button, checks it against the
  slip it is named as, nudges k·(axᵐ + b)ⁿ⁺¹ to check that the right one alone
  has the integrand as its slope, and measures every check again.
  **🧩 Does du fit?** checks the swap before it is made: four integrals
  c·xᵖ times a bracket in a·xᵐ + b, raised to a power or inside cos, e^ or
  √, and the player calls whether, with u the bracket, the rest of the
  integrand is du exactly, du up to a number, or leaves an x over. The rule
  is stated first: du = m·a·xᵐ⁻¹ dx, so it all goes by the power of x
  outside the bracket. The right power with the right number is du itself;
  the right power with another number is du times that number, which simply
  comes out front; any other power leaves an x the swap cannot absorb. Each
  pane writes its integral, what stands outside in blue and the bracket in
  gold, with its u; once the round is right, du and what the swap gives are
  written in. Numbers out front, brackets with a minus that du carries too,
  and integrands that look ready yet leave an x over come round in every
  round. A slip rings that pane and works it through. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test` sets
  each integrand against du/dx at several x and reads the ratio off as one,
  a number or a power of x, writes every integral, u, du and swap again,
  calls every integral wrong both ways, and reads every pane back.
  **🔎 Find the slip** shows ∫ c·xᵐ⁻¹(a xᵐ + b)ⁿ dx swapped by u in four
  lines: u and du, what xᵐ⁻¹ dx is in u and the integral that leaves, that
  integral worked, then the bracket put back for u. One line holds a slip
  people make, and every line after it follows from that slip correctly, so
  the answer comes out wrong: the m that xᵐ brings down forgotten in du, du's
  number multiplied where it should divide, ∫ uⁿ du divided by n before the
  power is raised, or the new power put on top when the two numbers are
  joined. Tap the line that goes wrong. A line that holds is shut and says
  why it holds; the slip, found, is named, put right and checked by the
  chain rule, whose slope gives back the integrand's number, and a new
  integral follows. No two rounds in a row share a slip, the fifth find
  brings BRACKET MENDER, and nothing is saved. `npm test` reads all four
  lines back off their buttons, works each again from the integral alone
  with every fraction, and checks that the slipped answer's number misses
  the integrand's while the right one meets it.
- **⭕ Implicit Slope Workshop** — y′ without solving for y. Step a point
  round a circle, an ellipse and a tilted curve x² + xy + y² = 7. The readout
  differentiates both sides, with every y term picking up a y′ by the chain
  rule (and the xy term by the product rule), works y′ at the point, and
  checks it with a nudge along the curve. On the circle the dashed radius
  shows the tangent meeting it at a right angle; where the formula divides by
  0 the tangent stands straight up. Four things to find, and a fight where
  implicit differentiation falls now offers it.

  **🎯 Which slope?** turns the workshop round: a curve
  a·x² + b·xy + c·y² = k with whole numbers, a whole-number point on it, and
  four numbers, one of them the slope y′ = −(2ax + by)/(bx + 2cy). The rule
  is stated first, with where it comes from: the product rule on xy and the
  chain rule on y². The wrong numbers are the slips people make with it: the
  minus left off; the fraction upside down; xy taken to x·y′ alone, or to y
  alone; and the 2s the powers bring down forgotten. A 0 is never offered,
  the slope is a whole number about half the time, and another number of its
  form always stands beside it. A wrong pick is shut and checked against
  2ax + by + (bx + 2cy)·y′ = 0, which it fails, so the point would run off
  the curve; the right pick works the top and bottom out and passes it.
  Nothing is saved, and there is no clock. `npm test` reads every number back
  off its button as an exact fraction, checks it against the slip it is named
  as, checks the right one against the curve's real slope, found by solving
  for y a hair either side of the point, and works every check in the readout
  again.

  **🧭 Which way?** asks for the tangent's direction before its slope: four
  curves given only by their equations (a circle, an ellipse, the tilted
  x² + xy + y² = 7, two hyperbolas and xy = 6), each with a whole-number
  point on it, and the player calls the tangent there rising, falling, flat
  or standing straight up. The curve is not drawn until the round is right,
  so the call rests on differentiating both sides and reading y′ as a
  fraction: a top of 0 lies flat, a bottom of 0 stands upright, and
  otherwise its sign says which way. The rounds hold hyperbolas that rise
  where a circle would fall, so the picture in your head is never the
  answer. A slip rings that pane and works y′ through; once all four are
  right, each curve is drawn with its tangent and its slope. Six rounds and
  six things to find. Nothing is saved, and there is no clock. `npm test`
  takes each slope afresh as −Fx/Fy with small steps, checks every point is
  on its curve, calls every tangent wrong each of three ways, and reads
  every curve, point and tangent back off the drawing.

  **🔎 Find the slip** shows a curve a·x² + b·xy + c·y² = k and a point on
  it, and y′ there worked in four lines: both sides differentiated in x,
  the y′ terms gathered, the point put in, and y′ divided out. One line
  holds a slip people make: the product rule's y lost from xy, the rest
  taken across the = sign without its minus, the point read the wrong way
  round, or the division turned upside down. Every line after it follows
  from it correctly, so the answer comes out wrong. A line that holds is
  shut and says why; the slip, found, is named and put right, and the slope
  is checked by putting it back in line 1. The fifth find brings CURVE
  MENDER. Nothing is saved. `npm test` reads every line back off its button
  and checks it from the curve and the point alone, over 840 rounds.
- **✂️ Parts Workshop** — integration by parts as a split. Four integrals,
  two or three ways to split each into u and dv. Try one and the readout
  works out du and v and writes uv − ∫ v du, then either finishes the
  integral left, puts it together and checks it by the product rule, or says
  why the split made things worse or, with a dv nobody can integrate, never
  got started. ∫ ln x dx shows the hidden dv = dx. Six things to find, and a
  fight where integration by parts falls now offers it.

  **🎯 Which number alone?** turns the workshop round: an integral
  ∫ (ax + b)·eᵏˣ dx with whole a, b and k, the answer written as
  (Ax + B)·eᵏˣ + C with the x number A = a/k filled in, and four numbers,
  one of them B. The rule is stated first: u = ax + b and dv = eᵏˣ dx, so
  ∫ u dv = uv − ∫ v du leaves B = b/k − a/k². The wrong numbers are the
  slips people make with parts: adding the ∫ v du instead of taking it
  away, dividing by k once where it is twice, multiplying by k where
  integrating divides, dropping the b, stopping at uv, dividing b by k
  twice, and taking du as dx. About half the answers are whole and half
  below 0, with a wrong number of the same form and the same sign beside the
  right one; no number of the four is the sum of two others, the x number
  and the numbers the explanations name are never the answer, and the right
  one sits lowest, highest or between as often as the slips allow. A wrong
  pick is shut and checked by the product rule: the number on its own,
  A + k × B, is not b. The right pick works the parts through. Nothing is
  saved, and there is no clock. `npm test` reads every number back off its
  button, checks it against the slip it is named as, nudges each
  (Ax + B)·eᵏˣ so only the right one has the integrand as its slope, and
  measures every check's number as the nudged slope at 0.
  **📉 Easier or harder?** judges a split before it is worked: four
  integrals, each already split into u and dv, and the player calls whether
  what parts leaves, ∫ v du, is easier than the integral it came from, the
  same kind again, or harder. The rule is stated first: u is differentiated
  and dv integrated, so a power of x taken as u drops a power and ln x
  taken as u becomes 1/x and vanishes, while eˣ or a sine taken as u, with
  the power of x left as dv, raises the power; eˣ against a sine or cosine
  comes back the same kind, which is how those are solved. The same
  integral comes split both ways. Each pane writes its integral with u in
  blue and dv in gold; once the round is right, du, v and what parts leaves
  are written in. A slip rings that pane and works it through. Six rounds
  and six things to find. Nothing is saved, and there is no clock.
  `npm test` differentiates every u and integrates every dv again, checks
  each by nudging x, checks parts itself by adding up thin strips, compares
  the power of x and the ln before and after, calls every split wrong both
  ways, and reads every pane back.
  **🔎 Find the slip** shows ∫ (a x + b) eˣ, cos x or sin x dx worked by
  parts in four lines: u and du, dv and v, the rule ∫ u dv = uv − ∫ v du with
  them put in, then the integral it leaves worked out. One line holds a slip
  people make, and every line after it follows from that slip correctly, so
  the answer comes out wrong: the constant in u let into du, v with the
  wrong sign, ∫ v du added where the rule takes it away, or the integral
  left given the wrong sign. Tap the line that goes wrong. A line that holds
  is shut and says why it holds; the slip, found, is named, put right and
  checked by the answer's slope against the integrand at one x, and a new
  integral follows. No two rounds in a row share a slip, the fifth find
  brings SPLIT MENDER, and nothing is saved. `npm test` reads all four lines
  back off their buttons, works each again from the integral alone, and
  checks that the slipped answer's slope misses the integrand while the
  right one's matches it.
- **🔍 Eigenvalue Detective** — the characteristic polynomial, found by
  stepping. Pick a matrix, step λ by halves, and the readout works out
  A − λI and its determinant. Where that is 0 it names the eigenvalue,
  multiplies out the arrow A − λI crushes, and finds the other eigenvalue
  from the trace. The curve traced is λ² − (trace)λ + det A, crossing λ = 0
  at det A. A triangular matrix wears its eigenvalues on its diagonal, one
  matrix has a single eigenvalue counted twice, and a turning matrix's curve
  bottoms out above the axis: no real eigenvalues. Five things to find, and
  a fight where the characteristic polynomial or the trace falls now offers it.

  **🎯 Which λ?** turns the detective round: a 2×2 matrix A, and four pairs
  of numbers, one of them its eigenvalues. A is built as P·D·P⁻¹ with whole P
  of determinant ±1, so every entry and both eigenvalues are whole numbers,
  and it is never triangular, so its diagonal gives nothing away. The wrong
  pairs are the slips people make: reading the diagonal off as if A were
  triangular, flipping the sign of the trace term so both eigenvalues come out
  turned round, and taking the trace and the determinant themselves, which
  are what the eigenvalues add up to and multiply to. No curve is drawn until
  a miss, since the curve would show the answer. A wrong pick is shut and
  checked against det(A − λI) at its own two numbers, and the curve is drawn
  with gold rings on the axis at the eigenvalues and red dots at the wrong
  pair, off the axis, or one on it when a slip happens to share one. The
  four are lettered P to S, so none shares a name with A. Nothing is saved,
  and there is no clock. `npm test` solves every matrix by the
  quadratic formula, reads every pair back as its slip, and reads the curve,
  the rings and the dots back off the picture's own ticks.

  **🧩 Match them up** lays out four 2×2 matrices and four characteristic
  polynomials, numbered and in another order, each drawn as its curve against
  λ with a tick at every whole number. The player matches each matrix to its
  det(A − λI), working the trace and the determinant, or reading the
  eigenvalues off where a curve meets the axis. Every round pairs matrices
  that share a trace or a determinant, so one number alone never settles it,
  and the rounds hold a curve that never meets the axis, a matrix with det
  A = 0 and so an eigenvalue of 0, and two matrices with one determinant that
  only the trace tells apart. A slip rings the polynomial picked wrongly and
  works the matrix's trace and det from its entries; once all four are
  matched, each curve gets its matrix's letter and a green dot at each
  eigenvalue. Six rounds and six things to find. Nothing is saved, and there
  is no clock. `npm test` expands every det(A − λI) by hand, finds every
  eigenvalue by trying every whole λ, matches every matrix wrong all three
  ways, and reads every curve back through its own polynomial.

  **🔎 Find the slip** shows the eigenvalues of a 2×2 matrix A worked out in
  four lines: the trace a + d, det A = ad − bc, det(A − λI) = λ² − (trace)λ
  + det A, and its two roots by the quadratic formula. One line has a slip
  people make, and every line after it follows from it: the trace taken off
  the wrong diagonal, as b + c, bc added in det A, a plus on the trace term,
  or the ÷ 2 left off the end of the formula. Tap the line that goes wrong. A
  line that holds is shut and says why; the slip found is named and put
  right, with the true eigenvalues, which add up to the trace and multiply to
  det A. Every matrix is picked so that the square root comes out whole, slip
  or not, so every number is whole. Nothing is saved, and there is no clock.
  `npm test` deals 840 rounds, reads every line back off its button, works
  every line again from A's own entries, finds the true eigenvalues by trying
  every whole λ, and finds exactly one line going wrong at its slip's own
  line.
- **🗺️ Hillwalker Workshop** — the directional derivative, by turning on a
  hillside. Stand on a hill, turn to face a heading û of length 1, and the
  readout works the slope that way as ∇f · û, checks it with a nudge, and
  reads off cos θ. Facing east or north it is just a partial derivative;
  along ∇f it is all of ‖∇f‖, the steepest climb; at a right angle it is 0,
  walking the contour; against ∇f it is the steepest drop. On an oval bowl
  the steepest way up is not straight away from the bottom, and a saddle has
  level headings through its pass. Five things to find, and a fight where the
  directional derivative or a partial derivative falls now offers it.

  **🎯 Which slope?** turns the workshop round: a hill f(x, y) = px² + qy²,
  with p and q whole and up to 3 either way, so bowls, domes and saddles, a
  whole point on it, and a heading û of length 1 off the axes, and four
  numbers, one of them the slope that way, ∇f · û. The rule is stated first:
  find ∇f = ⟨2px, 2qy⟩, then multiply part by part with û and add. The wrong
  numbers are the slips people make with it: a heading of length 5 not
  divided down, the parts paired the wrong way round, only the east part or
  only the north part, and the 2 a square brings down forgotten. A 0 is never
  offered, the slope is a whole number about half the time, and another
  number of its form always stands beside it. A wrong pick is shut and
  checked by a step of 5 along û, whose rise is always 5 times the slope plus
  the bend pu² + qv²; the right pick works ∇f · û out. Nothing is saved, and
  there is no clock. `npm test` reads every number back off its button as an
  exact fraction, checks it against the slip it is named as, checks the right
  one alone against f nudged a hair along û, and works every step, height and
  bend in the readout again.

  **🚧 Walk the fence** is Lagrange multipliers by walking. A fence runs
  across the hill, g(x, y) = px + qy = s, and you may only step from post to
  post along it. The readout works ∇f and ∇g where you stand and the slope
  along the fence, ∇f · v for the step v. Below 0, f still falls going on;
  above 0, the lowest point is back. At 0, ∇f has no part along the fence, so
  it lines up with ∇g, which always points straight off it: ∇f = λ∇g, and the
  readout works λ from the first parts and checks it on the second. The round
  bowl x² + y² on x + y = 4 bottoms out at (2, 2) with λ = 4. The oval bowl
  x² + 3y² on the same fence does not bottom out at the post nearest the
  middle, (2, 2), where f still falls, but at (3, 1), where the fence just
  touches a contour, with λ = 6. The slanted fence x + 2y = 5 on the round
  bowl bottoms out at (1, 2) with λ = 2, and where a fence crosses an axis the
  readout says that point is nothing special. Every post is a whole-number
  point, so every number is exact. Five things to find, and nothing saved.
  `npm test` stands at every post of all three fences and works every
  sentence again, checks that the post the readout calls lowest is lower
  than every other post, and reads the point, the fence and both arrows back
  off the drawing.
  **🔎 Find the slip** shows the slope of a hill px² + qy² facing a heading
  worked in four lines: the gradient ∇f = ⟨2px, 2qy⟩ at the point, the
  heading's length and û, the dot product ∇f · û, and whether the hill climbs
  or drops that way. One line holds a slip a learner really makes: the 2 that
  x² brings down dropped, the length taken as the parts added instead of
  √(u² + v²), û's parts crossed in the dot product, or a slope below 0 read as
  a climb. Tapping a line that holds shuts it and says why it holds; finding
  the slip names it, puts it right, and checks the true slope by five steps
  along û, whose rise is five times the slope plus the hill's bend pu² + qv².
  Finds on the first try are counted apart, and nothing is saved. `npm test`
  reads every line back off its button and works it from scratch for every
  deal.
- **♟️ Cofactor Workshop** — a 3×3 determinant, expanded along any row or
  column you pick. The readout strikes out each entry's row and column,
  works the 2×2 minor left behind, takes its sign from the checkerboard
  + − + / − + − / + − +, and adds the terms; a 0 on the line kills its term
  without working its minor. Every line agrees, so the clever pick is the one
  with the most zeros. A triangular matrix is just its diagonal multiplied,
  and a matrix whose third row is 2 × row 2 − row 1 flattens space and comes
  out 0. Five things to find, and a fight where the 3×3 determinant falls now
  offers it.

  **🎯 Which det A?** turns the workshop round: a 3×3 matrix with two or
  three zeros in it, and four numbers, one of them det A. The rule is stated
  first. The wrong numbers are the slips people make expanding it: every term
  along row 1 added with a + sign, each 2×2 minor worked as ad + bc, just the
  diagonal multiplied, only the three Sarrus diagonals that run down to the
  right, and the checkerboard started with a minus. A 0 is never offered,
  since det A is never 0 here. A wrong pick is shut, named as its slip and
  worked on this matrix, and the line with the most zeros is pointed out; the
  right pick works det A along that line, minor by minor. Nothing is saved,
  and there is no clock. `npm test` reads every number back off its button,
  checks it against the slip it is named as and against det A worked by
  Sarrus' rule, and works every minor and every sum in the readout again.

  **🔧 Row moves** works a matrix down instead. Pick the row to change and the
  row to use, then swap them, add or take one from the other, or double, halve
  or negate the row. A tally keeps det A = tally × det M true for the matrix M
  as it stands: a swap flips it, multiplying a row by k divides it by k, and an
  addition leaves it alone. Entries below the diagonal are red until they are
  0, and once M is triangular det A is the tally times its diagonal. Three
  matrices: a plain one that falls to additions alone, one with a 0 in its
  corner that needs a swap first, and one with a factor shared along row 1.
  Six things to find, an undo, and nothing saved. `npm test` makes random runs
  of moves on all three, checks det A = tally × det M after every press with
  det M worked by Sarrus' rule, and reads every sentence and the drawing back.

  **🔎 Find the slip** shows a determinant worked along row 1 in four lines:
  the minors M₁₁, M₁₂ and M₁₃, then det A = a × M₁₁ − b × M₁₂ + c × M₁₃. One
  line holds a slip people make, and every line after it follows from the slip
  correctly, so det A comes out wrong and the knight has to check each line to
  find where. The slips: a minor worked as ad + bc, a minor's products taken
  the wrong way round, column 2 struck out where column 3 should be, all three
  terms added, and the checkerboard started with a minus. A line that holds is
  shut and checked from the entries it should keep; the slip, found, is named
  and put right, and det A is checked again down column 1. No two rounds in a
  row have the same slip. Nothing is saved, and there is no clock. `npm test`
  reads all four lines back off their buttons as numbers and checks each from
  A alone, with det A worked by Sarrus' rule: exactly one goes wrong, at the
  slip's own line and as the slip it is named.
- **🙈 Cover-up Workshop** — partial fractions by choosing x. Clear the
  fractions and the equation left holds for every x, so step x along and keep
  the equations you want: where one factor is 0, every term but one vanishes
  and its unknown drops straight out, even though f itself is not defined
  there. Two ordinary x values solved together work too. Three factors fall
  to their three roots, and a repeated factor can only be covered up once, so
  it needs one ordinary equation as well. Once every unknown is found the
  pieces are drawn over f and integrated one by one. Five things to find, and
  a fight where partial fractions fall now offers it.

  **🎯 Which A?** turns the workshop round: a fraction
  (px + q)/((x − r)(x − s)) with whole numbers, split as
  A/(x − r) + B/(x − s), and four numbers, one of them A = (pr + q)/(r − s).
  The rule is stated first, with where it comes from: clear the fractions and
  at x = r the B term vanishes. The wrong numbers are the slips people make
  with it: B in A's place; the leftover factor taken the wrong way round; the
  other root put into the top; the top left undivided; and x = −r, the sign
  of the factor misread. A 0 is never offered, A is a whole number about half
  the time, and another number of its form always stands beside it. A wrong
  pick is shut and checked against the cleared equation at x = r, which it
  fails; the right pick works the top and what is left of the bottom out and
  passes it. Nothing is saved, and there is no clock. `npm test` reads every
  number back off its button as an exact fraction, checks it against the
  slip it is named as, checks that the right A and its B add back to f at a
  spread of x, and works every check in the readout again.
  **⚖️ A or B?** compares the two halves of a split: four fractions
  (px + q)/((x − r)(x − s)), each written top over bottom and split as
  A/(x − r) + B/(x − s), and the player calls whether A is bigger than B,
  the same, or smaller. That takes the cover-up twice, and the rule is
  stated first: cover up A's own factor and put its root into everything
  left, then do the same for B. Every round holds a pair that comes out the
  same, a top that is 0 at a root so its factor cancels, and a trap, where
  the number bigger in size is the smaller one because it is negative. A
  slip rings that pane and works both cover-ups through; once the round is
  right, A in blue and B in gold are written in and set on a number line.
  Six rounds and six things to find. Nothing is saved, and there is no
  clock. `npm test` solves every split a second way, from two other values
  of x, checks it against the fraction at more x, calls every fraction
  wrong both ways, and reads every pane and number line back.
  **🔎 Find the slip** shows a fraction (px + q)/((x − r)(x − s)) split as
  A/(x − r) + B/(x − s), with A found and its piece integrated in four
  lines: the top at the x that covers up A's factor, what is left of the
  bottom there, A, and ∫ A/(x − r) dx = A·ln|x − r| + C. One line holds a
  slip people make: the top taken at x = −r, the sign of the factor
  misread, or at B's root; the leftover factor taken the wrong way round; A
  found by multiplying instead of dividing, or by dividing the wrong way
  round; or the log written with the sign inside misread, or with A dropped
  from in front. Every line after the slip follows from it correctly, so
  the piece comes out wrong. A line that holds is shut and says why; the
  slip, found, is named and put right, and A is checked against the cleared
  equation at x = r. Nothing is saved, and there is no clock. `npm test`
  reads every line back off its button, works its sum again from scratch,
  and checks that exactly one line goes wrong and that it is the round's
  slip.
- **🍞 Slice Workshop** — a double integral, one variable at a time. Hold x
  still and the solid under f(x, y) over a rectangle is cut into slices, each
  an ordinary integral in y; step the slice along and the swept areas add up
  to the double integral. Hold y still instead and the total comes out the
  same. On x² every slice one way is alike, and on x + y one slice is exactly
  the average. Five things to find, and a fight on double integrals now
  offers it.
  **🎯 Which volume?** turns the workshop round: a plane f(x, y) = ax + by
  + c that stands above the floor over a rectangle from 0 to p and 0 to q,
  and four volumes, one of them the volume under it. The rule is stated
  first: hold x still for a slice of area A(x) = ∫₀^q f dy, then sweep the
  slices across, V = ∫₀ᵖ A(x) dx. The wrong volumes are the slips people
  make: a missing ÷ 2 in x, in y or in both, the rectangle turned on its
  side, one slice in place of all of them, and the steady c counted along
  one side only. About half the answers are whole and half fractions, a
  wrong volume of the same form always stands beside the right one, and the
  right one sits lowest, highest or between as often as the slips allow. A
  wrong pick is shut and checked the way the workshop teaches: push the far
  edge out and the solid grows by its newest slice, so the slope of its
  formula must be that slice's area, and it is not. The right pick sweeps
  the slices across. Nothing is saved, and there is no clock. `npm test`
  reads every volume back off its button, checks it against the slip it is
  named as, checks the right one alone as the plane's middle height times
  the rectangle, and reads every formula in the readout back and works it
  again.
  **🧱 More than the box?** sets the volume against a box: four planes
  f(x, y) = ax + by + c, each over a rectangle from 0 to p and 0 to q with a
  box h tall over the same rectangle, and the player calls whether the
  solid under the plane holds more than the box, the same, or less. The
  rule is stated first: a plane's average height over a rectangle is its
  height at the centre, so V = p × q × f(p/2, q/2), and only that height
  needs setting against h. Every round holds a tilted plane that matches
  its box exactly, a plane that climbs one way and falls the other, and one
  that stays level along x or along y. A slip rings that pane and works its
  centre through; once the round is right, the four corner heights are
  written in and the centre is marked with its height. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test` adds
  every volume up again in thin columns, checks each centre height as the
  average of the four corners, calls every solid wrong both ways, and reads
  every pane back.
  **🔎 Find the slip** shows a plane f(x, y) = ax + by + c over a rectangle
  and the volume under it worked in four lines, the workshop's own way:
  hold x still and integrate across y, sweep that slice across x, put in
  the numbers, and add the two parts. One line holds a slip people make
  (the ÷ 2 left out integrating y, or integrating x; the slice's steady
  part never multiplied by the width it sweeps; p² taken as p × 2; a minus
  sign dropped when the parts are added) and every line after it follows
  from it correctly. A line that holds is shut and says why; the slip,
  found, is named, put right, and the true volume checked another way, as
  the base times the plane's height over its middle. Nothing is saved, and
  there is no clock. `npm test` reads every line back off its button and
  checks it from scratch.
- **✍️ Slope Tracer Workshop** — the derivative as a curve of its own. Step
  along sin x, cos x, eˣ or ln x; at each stop the tangent's slope is worked
  out with a nudge either side and marked as a gold dot at that height. Mark
  every stop on sin x and the dots trace cos x, drawn dashed through them;
  those of eˣ land on eˣ itself, and ln x has slope 2 at x = ½. Six things to
  find, and a fight on trig or exponential derivatives now offers it.
  Its second mode, **🧩 Which is f′?**, turns it round: see f, and pick which
  of three graphs is its slope. The wrong two are the usual slips: f itself,
  f′ upside down, f′ slid sideways, or f″. A wrong pick is shut and explained
  at the x where it breaks the rule, with that spot marked on f and on the
  graph; a right one deals a new f, on a line, a parabola or a wave. Nothing is
  saved, and there is no clock.

  Its third mode, **✏️ Sketch f′**, has you build the derivative yourself. f
  is drawn on a square grid, and at five stops, x = −2 to 2, you set its slope
  with + and −, from −4 to 4. Tapping a stop draws its tangent in green, so the
  climb for each 1 across can be counted off the grid. The check opens once all
  five are set; it rings the stops that are wrong and says, for each, what the
  tangent does there. Fix them and check again, and once all five are right
  the true f′ is drawn dashed through your dots. Eight curves come round in a
  fixed order: lines whose slope graph is flat, curves that turn where f′
  crosses 0, and x³/3, which goes flat at 0 without turning. Six things to
  find, among them a slip fixed and three right on the first check in a row.
  Nothing is saved, and there is no clock. `npm test` works every slope again
  by nudging f, tells each curve as a line, a turn or a flat spot from the
  signs of its slopes, sets every stop to every wrong value and reads back
  what the check says, and measures every tangent off the drawing.
- **➡️ Arrow Workshop** — vectors as arrows. Stretch u by k, walk v from its
  tip if you like, and the green arrow w goes straight to where you land. Its
  length is Pythagoras on the right triangle under it, dividing by that length
  gives the unit vector, and stretching by k stretches the length by |k|.
  Adding u and v shows that lengths do not add the way parts do. Six things to
  find, and fights on adding, scaling, length and unit vectors now offer it.

  **🎯 How long?** turns the workshop round: two whole-number vectors u and
  v, a whole k, and four lengths, one of them the length of w = k·u + v. The
  rule is stated first: stretch u by k, add v part by part, then Pythagoras.
  The wrong lengths are the slips people make with vectors: leaving out k,
  stretching v instead of u, taking v away, leaving v off, adding the two
  parts as lengths, adding them before squaring, and taking one square from
  the other. w always leans, so its length is never just one of its parts;
  about half the answers are whole and half are roots, with a wrong length of
  the same form beside the right one; no number on the page is the answer, no
  wrong length is the answer squared or squares to it, none is the sum of two
  others, and the right one sits shortest, longest or between as often as the
  slips allow. A wrong pick is shut and checked by Pythagoras backwards: its
  square is not w₁² + w₂². The right pick builds w part by part and measures
  it. Nothing is saved, and there is no clock. `npm test` reads every length
  back off its button, checks it against the slip it is named as, measures
  the arrow itself so only the right length fits it, and works every check
  again.
  **📐 Which is longer?** weighs the two diagonals of a parallelogram: four
  pairs of whole-number arrows u and v, each drawn from the origin, and the
  player calls whether u + v is longer than u − v, the same, or shorter. The
  rule is stated first: square both lengths, and everything matches but the
  middle term, ±2 u·v, so the sign of the dot product decides, the same
  sign the dot product workshop reads as an angle. Every round holds a pair
  at right angles, set off the axes so it does not show at a glance, a pair
  whose x-parts and y-parts pull opposite ways, and a pair with one arrow
  along an axis. A slip rings that pane and works its dot product through;
  once the round is right, u + v is drawn from the origin, u − v across from
  v's tip to u's tip, and both squares are written in. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test`
  measures both diagonals straight from their parts, checks their squares
  differ by four times the dot product and add to twice the squared sides,
  calls every pair wrong both ways, and reads every pane back.

  **🔎 Find the slip** shows the length of w = k·u + v worked out in four
  lines: k·u, w, the sum of the squares of w's parts, and the root. One line
  has a slip people make, and every line after it follows from it: only u's
  first part stretched, v taken away instead of added, a part below 0 squared
  to below 0, or the root never taken. Tap the line that goes wrong. A line
  that holds is shut and says why; the slip found is named and put right,
  with the true length. Nothing is saved, and there is no clock. `npm test`
  deals 840 rounds, reads every line back off its button, works every sum and
  square again from k, u and v alone, and finds exactly one line going wrong
  at its slip's own line.
- **🌅 Horizon Workshop** — limits at infinity. Step x out from 1 to a million,
  ten times further each press, and watch a fraction's biggest terms take over
  from the rest. Equal powers head for the ratio of their numbers, a bigger
  power underneath crushes f to 0, and a bigger power on top sends it off for
  ever. A slow starter dips below 0 before settling on 3, because the biggest
  terms only decide f once they outgrow the rest. Five things to find, and a
  fight on limits at infinity now offers it.

  **🎯 Where does it head?** turns the workshop round: a fraction with the
  same power on top and underneath, x² or x, and four numbers, one of them
  where f heads as x grows without end. The rule is stated first: the
  biggest powers take over, so f heads for the ratio of their numbers. The
  wrong numbers are the slips people make: turning the ratio upside down,
  taking the plain numbers (f at 0), putting in x = 1, taking the x numbers
  when x² rules, or mixing the top's x² with the bottom's x. No number is 0,
  about half the answers are whole and half fractions, half are below 0, and
  a wrong number of the same form and one of the same sign always stand
  beside the right one. A wrong pick is shut and checked: if f headed for
  that number, the gap f(x) − L would shrink to 0, but the biggest-power part
  of its top is not 0. The right pick divides top and bottom by the biggest
  power. Nothing is saved, and there is no clock. `npm test` reads every
  number back off its button, checks it against the slip it is named as,
  checks the right one alone against f at ten million, and works every check
  in the readout again.

  **🏁 Race to infinity** races whole functions: four are shown, and you tap
  them in order from the slowest to the fastest as x grows without end. The
  rule comes first: every power of ln x is outgrown by every positive power of
  x, every power of x by every bˣ with b above 1, the bigger power or base
  wins, and near the start the order can look different. A picture shows the
  four at x = 10, biggest on top, beside the order you call, with a line from
  each one's start, so a line that climbs is an overtake. A check rings the
  places that are wrong and works each pair put the wrong way round: the rule
  that settles it, both values at x = 10, and both where the faster one has
  pulled ahead, worked as powers of ten so 3ˣ at a thousand never overflows.
  Once right, the overtakes are drawn in gold and told. Six races in a fixed
  order, from ln x against 2ˣ to x¹⁰⁰, which leads 2ˣ and eˣ at x = 10 and
  loses to both by x = 1,000; six goals. Nothing is saved, and there is no
  clock. `npm test` ranks every race by its natural log at 10³⁰ and 10⁶⁰, puts
  each race in all 24 orders, and checks every ring, line and readout.

  **🔎 Find the slip** shows a fraction (ax² + bx + c)/(dx² + ex + g) and
  where it heads as x grows, worked in four lines: the top divided by x², the
  bottom divided by x², what each heads for once every part with x
  underneath has shrunk to 0, and the top's over the bottom's. One line
  holds a slip people make: a part of the top or of the bottom left
  undivided, the numbers with no x kept as f is written, every number added
  as if x were 1, or the bottom put over the top. Every line after it
  follows from it correctly, so the answer comes out wrong. A line that
  holds is shut and says why; the slip, found, is named and put right, and
  the answer is checked against f itself at x = 1000. The fifth find brings
  HORIZON MENDER. Nothing is saved. `npm test` reads every line back off its
  button, reads each part's number and what is left of its x, finds exactly
  one line wrong and the round's slip at it, and checks every right answer
  against a ÷ d and against f at x = 1000.
- **✖️ Cross Product Workshop** — the cross product, drawn in 3D. Turn v one
  part at a time and watch u × v worked out part by part from the other two
  slots, then checked square to both u and v, its length read as the area of
  the parallelogram they span. Lay v in the floor and u × v points straight up;
  turn v to −u and nothing is square to both; on the target set the general
  form ⟨−v₃, −v₃, v₁ + v₂⟩ says which v hits ⟨2, 2, 1⟩; and swapping the order
  turns the arrow round. Five things to find, and a fight on the cross product
  now offers it.

  **🎯 Which u × v?** turns the workshop round: u and v are shown, small
  whole arrows, and four arrows offered, one of them u × v. The others are the
  slips people make: v × u, the order swapped; every slot added instead of
  taken away; the middle slot worked the wrong way round; and matching parts
  multiplied, as if starting a dot product. A wrong pick is shut, named as its
  slip, and checked the way the rule says, by its dot product with u and with
  v, which u × v makes 0 both times; only the swap passes that test, and it is
  shown pointing the other way. Nothing is saved, and there is no clock.
  `npm test` reads every arrow back off its button, checks it against the slip
  it is named as, and works every product and dot product in the readout again.
  **🧭 In or out?** lays the arrows flat on the page, the floor seen from
  above with z coming out toward you: four pairs u and v, and for each the
  player calls u × v out of the page, into it, or zero. Its only part is the
  third, u₁v₂ − u₂v₁, so its sign settles it: out when the short turn from u
  to v is counterclockwise, in when it is clockwise. The rounds hold a pair
  and its swap, which point opposite ways, arrows on one line, which span no
  area, and pairs more than a quarter turn apart, where the short way still
  decides. A slip rings that pair and works its third part; once all four are
  right, each gets its turn and its arrow, ⊙ or ⊗, and the areas they span.
  Six rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` takes every u × v in full in 3D, calls every pair wrong both
  ways, finds each round's swaps, lines and wide turns afresh, and follows
  each drawn turn to check it runs the short way from u to v.
  **🔎 Find the slip** shows u and v and works u × v in four lines: its three
  slots, each built from the other two parts and each taking away, then the
  square test (u × v)·u, which must come out 0 and here does not. One line holds
  a slip people make: the first slot added instead of taken away, the middle
  slot worked the wrong way round, a negative taken away as if it were
  positive, or a negative times a negative taken as negative. Every line after
  it follows from it correctly. A line that holds is shut and says why; the
  slip, found, is named and put right, and u × v is seen square to both u and
  v. The fifth find brings CROSS MENDER. Nothing is saved. `npm test` reads
  every line back off its button and checks it from u and v alone, over 840
  rounds, with u × v worked again as a determinant.
- **➗ Quotient Rule Workshop** — the slope of f/g, worked by the quotient rule
  and checked with a nudge. Step x along x²/(x + 1), 1/(x² + 1) or x/(x² + 1)
  and every value goes into (f′g − fg′)/g² in full. Find a flat tangent, the gap
  where g = 0, the top of a bump and where a curve rises, and meet the
  reciprocal rule when f′ = 0. Then try the two slips everyone makes: swapping
  the top gives exactly minus the slope, and forgetting to square g is wrong
  everywhere except where g = 1, where it is right by luck. Seven things to
  find, and a fight on the quotient rule now offers it.

  **🎯 Which dy/dx?** turns the workshop round: y = f(x) / g(x) and four
  formulas, and the player picks the quotient rule. f is x², x, sin x or a
  line, and g is eˣ, x² + 1 or a line (never two lines), kept well away from 0
  across the picture. The wrong formulas are the slips people make: swapping
  the top, which gives exactly minus the slope; dividing by g once instead of
  g²; adding fg′ as the product rule does; or dividing the slopes, f′ / g′.
  Each slip is checked to look wrong at the point drawn on the curve, at least
  10° off, and to differ from every other formula offered. A wrong pick is
  shut and named as its slip, and its slope there is drawn as a dashed red line
  cutting across the curve, beside a nudge of the curve itself; a right one
  works f′ and g′ out and deals a new curve. Nothing is saved, and there is no
  clock. `npm test` reads every formula on screen back as maths and checks the
  quotient rule against a nudge of y and each slip against what it gets wrong.
  **📈 Rising or falling?** reads the quotient rule's sign without finishing
  it: four fractions y = f/g, each read at one x with f drawn in gold and g in
  green either side of it, and the player calls whether y is rising there,
  flat, or falling. The rule is stated first: g² is a square and never below
  0, so only the top, f′g − fg′, decides, and taking it the wrong way round
  turns every call over. Every round holds a fraction that levels off where
  f′g and fg′ cancel, one whose bottom is below 0, and one where both pull
  and the bigger wins. A slip rings that pane and works its top through;
  once the round is right, each y is drawn in gold with its tangent in blue and
  dy/dx written in. Six rounds and six things to find. Nothing is saved, and
  there is no clock. `npm test` finds every slope again by nudging x, with no
  quotient rule at all, keeps every bottom clear of 0 across its pane, calls
  every fraction wrong both ways, and reads every pane back.

  **🔎 Find the slip** shows y = f(x) / g(x), with f and g each a line or
  x² plus a constant, and works dy/dx through in four lines: f and f′, g and
  g′, the quotient rule dy/dx = (f′g − fg′) / g², then its value at one x.
  One line holds a slip people make, and every line after it follows from
  that slip correctly, so the value comes out wrong: a constant let into f′
  or g′, the top taken the wrong way round, g left unsquared, fg′ added
  where the rule takes it away, or g² worked as g × 2. Tap the line that goes
  wrong. A line that holds is shut and says why it holds; the slip, found, is
  named, put right and checked with a nudge of y, and a new y follows. No two
  rounds in a row share a slip, the fifth find brings QUOTIENT MENDER, and
  nothing is saved. `npm test` reads all four lines back off their buttons
  and checks them from y alone.
- **🪃 Antiderivative Workshop** — the power rule run backwards. Guess
  F(x) = c·xⁿ + C by hand, with the power in halves, and its slope F′ is worked
  by the power rule and drawn in green over the target f in gold. Undo 6x²,
  3√x and 1/x²; raise the power but forget to divide and the slope comes out
  three times too big; add a C and the slope does not move, which is why every
  antiderivative ends in + C; and on 1/x find that power 0 would be needed,
  where the rule brings down a 0, the one gap in the power rule that ln x
  fills. Six things to find, and a fight on indefinite integrals now
  offers it.

  **🎯 Which F?** turns the workshop round: f is written out and drawn in
  gold, and four F are offered, one of them its antiderivative. Powers run from
  x⁻² to x⁴, halves included, so every F is a number times a power of x in
  simple fractions. The wrong F are the slips people make: raising the power
  but never dividing by it, dividing by the old power instead of the new one,
  multiplying by the new power, and taking the slope of f instead of undoing
  it. The rule says to check by the slope, so a wrong pick is shut, its slope
  worked by the power rule beside the right F's, and drawn in red off f.
  Nothing is saved, and there is no clock. `npm test` checks every F on screen
  against the slip it is named as, works each slope again from the button, and
  reads f and the red slope back off the picture's own ticks.
  **📐 Steep or shallow?** weighs a guess by its slope: four targets f, each
  with a guess F whose power is already raised right, and the player calls
  whether F is too steep, just right or too shallow. The rule is stated
  first: F = c·xⁿ has slope c·n·xⁿ⁻¹, so F′ is a number of f's, and more
  than one is too steep. Every round holds a guess that raised the power to
  1/2 but never divided by it, which leaves it too shallow, not too steep,
  since dividing by 1/2 doubles; a right guess with a + C on the end; and a
  power below 0. A slip rings that pane and works F′ through; once the round
  is right, each F′ is drawn in green over f, with how many f's it makes
  written in. Six rounds and six things to find. Nothing is saved, and there
  is no clock. `npm test` finds every slope again by nudging x, with no
  power rule at all, checks it is a steady, simple number of f's, calls
  every guess wrong both ways, and reads every pane back.
  **🔎 Find the slip** shows the signed area under f(x) = ax² + bx + c from
  s to t worked out in four lines: each of f's three terms undone by the
  power rule run backwards, then F at the top end take away F at the bottom
  end. One line has a slip people make, and every line after it follows from
  it: the power raised but never divided by, the power divided by but never
  raised, the number on its own dropped as a slope would drop it, or F at the
  top end taken away from F at the bottom end. Tap the line that goes wrong.
  A line that holds is shut and says why, its slope checked back to f's own
  term; the slip found is named, shown up by its slope, and put right, and
  the slope of F is seen to be f again. Nothing is saved, and there is no
  clock. `npm test` deals 840 rounds, reads every line back off its button,
  undoes every term and works F at both ends again from f alone, and finds
  exactly one line going wrong at its slip's own line.
- **🪞 Transpose Workshop** — rows into columns, by hand. Pick up each
  entry of A and put it down in Aᵀ; a slot only takes the right number, and
  when it turns one away it says where that entry belongs and why. Copy an
  entry to the same spot and the slip is named; put a diagonal entry down and
  it stays put; fill a column and it reads as a row of A. A wide 2×3 turns
  into a 3×2, a square one swaps its off-diagonal pair, and a symmetric one
  comes out as itself. Six things to find, and a fight on transposes now
  offers it.

  **🎯 Which Aᵀ?** turns the workshop round: A is shown, wide, tall or
  square, with its main diagonal edged in gold, and four matrices offered, one
  of them Aᵀ. Every entry of A is a different whole number, so no slip lands
  on Aᵀ by luck. The wrong matrices are the slips people make: A copied as it
  was, A's entries poured into the new shape row by row, A flipped across the
  other diagonal, and A turned a quarter turn. A wrong pick is shut, the
  entries it has out of place turn red, and one of them is checked against A.
  The four are lettered P to S, so none shares a name with A. Nothing is
  saved, and there is no clock. `npm test` reads every matrix back
  from both its name and its cells, checks it against the slip it is named
  as, and checks that the red cells are exactly the entries out of place.
  **🪞 Mirror or not?** asks what the transpose does to four square
  matrices at once: for each, the player calls Aᵀ = A, Aᵀ = −A, or neither.
  The rule comes first: the transpose flips across the main diagonal, so
  Aᵀ = A when every entry matches its mirror, and Aᵀ = −A when every entry is
  the negative of its mirror, which forces 0s down the diagonal. The rounds
  hold the near misses: a matrix that mirrors across the other diagonal, one
  that flips its signs off the diagonal but keeps a diagonal that is not 0,
  and a symmetric one with 0s down its diagonal. A slip rings that matrix,
  edges red the pair of entries that breaks the call, and works it from those
  entries; once all four are right, each gets its mirror line and its tag,
  and A = ½(A + Aᵀ) + ½(A − Aᵀ) splits any square A into the two kinds. Six
  rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` transposes every matrix by (Aᵀ)ᵢⱼ = aⱼᵢ and compares it with A
  and −A, calls every matrix wrong both ways, reads every quoted entry back
  against the matrix, and reads the drawing back cell by cell.

  **🔎 Find the slip** shows two 2×2 matrices A and B and one entry of (AB)ᵀ
  worked in four lines: the order of the product, a row of the first
  transpose, a column of the second, and the two paired up. The rule comes
  first: (AB)ᵀ = BᵀAᵀ, with the order turned round. One line holds a slip
  people make: the order kept, so AᵀBᵀ (the transpose of BA) is worked
  instead; a row of Bᵀ read off a row of B; a column of Aᵀ read off a column
  of A; or the row and column paired first with second. Every line after it
  follows from it correctly. A line that holds is shut and says why; the slip,
  found, is named, put right and checked against AB itself. The fifth find
  brings PRODUCT MIRROR. Nothing is saved, and there is no clock. `npm test`
  reads every line back off its button and works it from A and B alone, and
  checks that every slip lands on a number other than the true entry.
- **🔑 Diagonal Workshop** — build P from two arrows by hand and watch
  P⁻¹AP worked out exactly. Each column of P that is an eigenvector clears
  its own column of P⁻¹AP down to its eigenvalue, so one eigenvector clears
  half and two independent ones leave a diagonal D, in the order P's columns
  came in: swap them and D swaps too. Two arrows on one line leave P with no
  inverse, and a shear has only one line of eigenvectors, so no P
  diagonalises it. Six things to find, and a fight on diagonalisability now
  offers it.

  **🎯 Which Aⁿv?** turns the workshop round: a matrix A built from two
  eigenvectors p₁ and p₂ with whole eigenvalues, a vector v = a·p₁ + b·p₂,
  and four vectors, one of them A², A³ or A⁴ times v. The rule is stated
  first: A only stretches an eigenvector, so Aⁿv = a·λ₁ⁿ·p₁ + b·λ₂ⁿ·p₂. The
  wrong vectors are the slips people make with it: A applied only once, each
  eigenvalue paired with the other eigenvector, a and b raised to the power
  too, each eigenvalue multiplied by n instead of raised to it, and a and b
  forgotten. The zero vector is never offered and no entry runs past 200. A
  wrong pick is shut and checked by writing it in eigenvector parts, which do
  not hold what Aⁿv must. The right pick works Aⁿv out part by part. Nothing
  is saved, and there is no clock. `npm test` reads every vector back off its
  button, checks it against the slip it is named as, checks the right one
  alone against A multiplied into v n times, and works every check in the
  readout again.

  **🌀 Match the flow** turns to differential equations: the arrows of
  x′ = Ax over a grid from −2 to 2, and four 2×2 matrices; one of them drew
  them. The rule comes first: each arrow shows which way x′ = Ax pushes, and
  the eigenvalues decide the picture, both below 0 for a sink, both above 0
  for a source, one of each for a saddle, and a pair with an i for paths that
  turn, spiralling in or out by the sign of the real part or circling for
  ever when there is none. A wrong pick is shut and caught at the first
  arrow it turns, with its own arrow drawn in blue beside the one drawn
  there. The right one is named by its eigenvalues. Eight flows come round
  in a fixed order, from ten matrices (two sinks, a shear that still sinks,
  a source, two saddles, a spiral in, a spiral out and two centres, one each
  way), with the answer in each place twice and always a wrong choice of
  the same family (in or out, saddle, or turning), so the rough shape alone
  never settles it. Six
  goals are found with toasts and a banner. Nothing is saved, and there is no
  clock. `npm test` works every matrix's eigenvalues and kind of flow again
  from its trace and determinant, catches every wrong pick at its first
  turned arrow, and reads every arrow back as A times its point.
  **🔎 Find the slip** shows a 2×2 matrix A by its rows, its eigenvectors
  p₁ and p₂ with their eigenvalues, and a vector v, and works Aⁿv out in
  four lines, n 2 or 3: v split into its eigenvector parts; each part
  stretched by its own eigenvalue n times; the powers worked; and the parts
  put back together along the columns of P. One line has a slip people
  make, and every line after it follows from it: the two parts swapped,
  each eigenvalue paired with the other eigenvector, the eigenvalue
  multiplied by n instead of raised to it, or p₁ and p₂ read along the rows
  of P. Tap the line that goes wrong. A line that holds is shut and says
  why; the slip found is named and put right, with Aⁿv, and the fifth
  brings POWER MENDER. Nothing is saved, and there is no clock. `npm test`
  reads every line back off its button, works it again from A's rows, its
  eigenvectors and v alone, finds Aⁿv the long way by multiplying v by A n
  times, and checks that exactly one line goes wrong, at its slip's own
  line.
- **🎢 Trig Integral Workshop** — undo a sine or cosine wave by guessing F
  and watching its slope, worked by the chain rule. Pick the wave and the
  number in front, and the green slope lands on the gold target only when
  both are right: the slope of sin is cos and of cos is −sin, and the k
  inside comes out in front, so integrating has to divide by it. Multiplying
  by it instead is named as the slip, a minus in front is followed through,
  and sin(x/2) shows dividing by a half doubling. Seven things to find, and a
  fight on trig integrals now offers it.

  **🎯 Which c?** turns the workshop round: a wave a·cos(kx) or a·sin(kx)
  with whole numbers, its antiderivative written c·sin(kx) or c·cos(kx), and
  four numbers, one of them c = a/k for a cosine or −a/k for a sine. The rule
  is stated first, with where it comes from: the chain rule run backwards,
  and the minus that the slope of cos carries. The wrong numbers are the
  slips people make with it: multiplying by k instead of dividing; leaving k
  out; the minus got wrong; and k/a, the division turned over. A 0 is never
  offered, c is a whole number about half the time, and another number of its
  form always stands beside it. A wrong pick is shut and checked by
  differentiating its F back, which misses the wave; the right pick works its
  slope out and lands on the wave. Nothing is saved, and there is no clock.
  `npm test` reads every number back off its button as an exact fraction,
  checks it against the slip it is named as, checks that the slope of the
  right F lands on the wave at a spread of x, and works every check in the
  readout again.
  **🔄 Sign or size?** checks a guess at undoing a wave by its slope: four
  waves f, each with a guess F that has already swapped sin and cos, and the
  player calls whether F is right, has its sign flipped, or has its size
  off. The rule is stated first: the slope of c·sin(kx) is c·k·cos(kx) and
  the slope of c·cos(kx) is −c·k·sin(kx), so F′ is a number of f's, and
  only exactly one f is right. Every round holds a sine whose guess keeps
  the minus, so the two minuses cancel; a wave with 1/2 inside, where
  dividing by 1/2 doubles; and a guess that multiplied by the k inside
  instead of dividing, k² times off. A slip rings that pane and works F′
  through; once the round is right, each F′ is drawn in green over f, with
  how many f's it makes written in. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` finds every slope
  again by nudging x across a whole turn, with no rule for sin or cos at
  all, checks it is a steady, simple number of f's, calls every guess wrong
  both other ways, and reads every pane back.
  **🔎 Find the slip** shows a wave a·cos(kx) or a·sin(kx) undone in three
  numbered lines: the slope of the swapped wave, the c in front that makes
  it the wave, and the integral. One line holds a slip people make (the
  slope given the wrong sign or the k inside left out; c found by
  multiplying instead of dividing, or dividing the wrong way round; or F
  written with the wave it was meant to undo, or with the k inside dropped),
  and every line after it follows from that slip correctly. Tap the line
  that goes wrong. A line that holds is shut and says why; the slip, found,
  is named and put right, and the slope of the right F is checked to be the
  wave. Nothing is saved, and there is no clock. `npm test` plays hundreds
  of rounds, reads each line back off its button, checks every line before
  the slip holds and every line after it follows from it, and checks the
  right F's slope against the wave at a spread of x.
- **🪁 Tangent Plane Workshop** — build the plane that touches a surface
  from three numbers: the height at the point and a slope along each axis.
  Two slices, one along x and one along y, show the green plane against the
  gold surface, and each slope is worked from its own slice, where only one
  term changes. Right slopes at the wrong height, one slice touching and the
  slopes swapped are each named, and a bowl, a saddle, a lopsided bowl and a
  dome are touched in turn. Seven things to find, and a fight on tangent
  planes now offers it.

  **🎯 Which plane?** turns the workshop round: a surface ax² + cxy + by²
  with a cross term, a whole point, and four planes z = h + p(x − x₀) +
  q(y − y₀), one of them the tangent plane. The rule is stated first: the
  height by putting the point into f, then f_x with y held still, so cxy has
  slope cy along x, and f_y the same way. The wrong planes are built two ways
  at once, one slip in the height (not squaring, the point put in the wrong
  way round, or the cxy term left out) and one in the slopes (swapped, the 2
  forgotten, or the cxy term dropped): one plane has the height wrong, one
  the slopes and one both. So every plane shares its height with one other
  and its slopes with another, and none can be picked by agreeing with the
  rest. A wrong pick is shut and checked at the point for a wrong height, or
  by a step of 1 along x or y, where the surface sits exactly its x² or y²
  number above a plane that touches. The right pick works the height and both
  slopes out. Nothing is saved, and there is no clock. `npm test` reads every
  plane back off its button, checks it against the slip it is named as,
  checks the right one alone against f nudged a hair along x and along y, and
  works every check in the readout again.
  **🥣 Bowl or saddle?** asks which way a surface leaves its tangent plane:
  four surfaces f = ax² + cxy + by², each with a point, and the player calls
  whether the surface stays above its tangent plane there, stays below it,
  or crosses it. The rule is stated first: take the plane away and what is
  left is au² + cuv + bv², the same at every point; opposite signs on a and
  b cross at once, and shared signs go by 4ab − c², staying on a's side when
  it is above 0 and crossing when it is below. Each pane draws what is left
  along x and along y, with the plane as the middle line, but not the
  diagonals, since a twisted saddle shows its other side only there. Every
  round holds a saddle whose x² and y² lean opposite ways, one whose x² and
  y² lean the same way but whose xy term twists it, and a dome. A slip rings
  that pane and works it through, naming the diagonal step that lands on the
  other side; once all four are right, both diagonals are dashed in. Six
  rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` builds every tangent plane again from slopes nudged off f,
  samples what is left all the way round the point, checks every call
  against the rule the player is told, calls every surface wrong both other
  ways, and reads every slice back off the drawing.
  **🔎 Find the slip** shows a surface z = ax² + cxy + by² and a point, and
  works its tangent plane in four lines: the height, found by putting the
  point into f, the slope along x with y held still, the slope along y with
  x held still, and the plane built from those three. One line holds a slip
  people make: a negative squared taken as negative, x² differentiated as x,
  the xy term's slope along y taken as cy, or the two slopes put in each
  other's places. Every line after it follows from it correctly. A line that
  holds is shut and says why; the slip, found, is named and put right. The
  fifth find brings PLANE MENDER. Nothing is saved. `npm test` reads every
  line back off its button and checks it from the surface and the point
  alone, over 840 rounds, with the tangent plane worked again from scratch.
- **🪩 Inverse Slope Workshop** — see arcsin, arccos and arctan as sin, cos
  and tan mirrored in the line y = x. Step u along and watch the point (x, u)
  on f land at (u, x) on g; mirroring swaps rise and run, so g′(u) = 1/f′(x),
  with f′ taken at x = g(u). Each slope is checked with a nudge. Forgetting to
  flip and flipping at u instead of x are both caught, arcsin's tangent stands
  straight up at u = 1, and forgetting to flip is right by luck where f′ is 1.
  Seven things to find, and a fight on inverse trig derivatives now offers it.

  **🎯 Which slope?** turns the workshop round: a rising curve f(x) =
  (x³ + bx + c)/d, a whole point x that f sends to a whole u, and four
  numbers, one of them g′(u), the slope of the inverse there. The rule is
  stated first: differentiate f, put in x (not u), and flip. The wrong
  numbers are the slips people make: not flipping, taking f′ at u, forgetting
  the /d, the 3 that x³ brings down, or the slope of the bx term. Every number
  is above 0, about half the answers are whole and half fractions, and a
  wrong number of the same form always stands beside the right one. A wrong
  pick is shut and checked by the chain rule: g(f(x)) = x has slope 1, so
  g′(u) × f′(x) must be 1, and the slip's number times f′ is not. The right
  pick works f′ out at the point and flips it. Nothing is saved, and there is
  no clock. `npm test` reads every number back off its button, checks it
  against the slip it is named as, checks the right one alone against the
  inverse solved for a hair either side of u, and works every check in the
  readout again.

  **📐 Steeper or gentler?** asks for the size of the flipped slope before
  working it out: four curves f, among them eˣ, ln x, x³, √x, 1/x, e⁻ˣ, sin x,
  cos x and tan x, each with its inverse g read at one u, and the player
  calls whether g's slope there is steeper than 1 in size, exactly 1, or
  gentler. Each pane draws f in a square window with the mirror line y = x
  corner to corner and the point (x, u) marked, but not g, since that would
  give the answer away. The rule is stated first: g′(u) = 1/f′(x), with f′
  taken at the x that f sends to u, so where f is gentle g is steep. The
  rounds hold points where taking f′ at u instead would give the other call,
  slopes of exactly 1 in size, and falling curves, read by size. A slip rings
  that pane and works x, f′(x) and the flip through; once all four are right,
  each mirror g is drawn. Six rounds and six things to find. Nothing is
  saved, and there is no clock. `npm test` works every slope of g again
  straight off g itself with a nudge, checks every x and u written on a pane
  against the curve, calls every slope wrong both other ways, finds each
  round's f′-at-u slip, slope of size 1 and falling curve afresh, and reads
  every curve, mirror and dot back off the drawing.

  **🔎 Find the slip** shows g′(u) worked out for the inverse of a rising
  curve f(x) = (x³ + bx + c)/d at a whole u, in four lines: the slope of f,
  the x that f sends to u, f′ at that x, and the flip, g′(u) = 1/f′(x). One
  line has a slip people make, and every line after it follows from it: the
  3 that x³ brings down left out, f′ taken at u rather than at the x that f
  sends to u, x left unsquared, or f′ kept unflipped. Tap the line that goes
  wrong. A line that holds is shut and says why; the slip found is named and
  put right, and g′(u) × f′(x) is seen to be 1. Nothing is saved, and there
  is no clock. `npm test` deals 840 rounds and reads every line back off its
  button, checks each against f and u alone, finds exactly one going wrong at
  its slip's own line, and checks the g′(u) put right against a nudge of u on
  g itself, found by halving.
- **🪵 Log Slope Workshop** — differentiate xˣ, x²ˣ and x^(1/x), where x is
  in the base and in the power at once. Take ln of both sides to bring the
  power down, differentiate with the product rule, then multiply back by y,
  and check each slope with a nudge. The power rule and the exponent rule are
  each offered as a slip and caught missing half the slope, and added together
  they make the whole of it. Find the bottom of xˣ at 1/e and the top of
  x^(1/x) at e. Seven things to find, and a fight on logarithmic
  differentiation now offers it.

  **🎯 Which slope of ln y?** turns the workshop round: a product of powers,
  y = xᵃ·(mx + b)ᶜ ÷ (x + d)ᵉ, is shown at a whole point, and four numbers
  offered, one of them the slope of ln y there, which is y′ ÷ y. Taking ln
  splits it into three pieces, and their slopes add. The wrong numbers are
  the slips people make: the powers dropped, the m inside left out, the piece
  that divides added, ln u's slope taken as u′ with no ÷ u, one taken off each
  power as the power rule would, and each piece divided the wrong way round.
  A wrong pick is shut and checked at the first piece it gets wrong; the right
  one is worked piece by piece. No piece's slope is ever the answer, so a
  check never hands it over. Nothing is saved, and there is no clock.
  `npm test` checks every number against the slip it is named as, and the
  right one alone against ln y nudged on either side of the point.

  **📈 Up, flat or down?** asks what the slope of ln y is for: four products
  of powers, each at a whole point, and the player calls whether y is rising
  there, level, or falling. The rule comes first: y′ = y × the slope of ln y,
  and with every inside above 0 at the point, y is too, so y′ has the slope's
  sign. Each curve holds a trap: three pieces that cancel exactly, an m inside
  that turns a rise round if it is left out, a divisor that turns a fall into
  a rise if it is added, and powers whose sum, without the ÷, says the wrong
  thing. A slip rings that pane and works the slope of ln y through; once the
  round is right, y is drawn near its point in blue with its tangent in green.
  Six rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` works every slope again as a fraction, checks it against ln y
  nudged on either side, checks y itself rises or falls as called, checks
  each trap really turns the call round, and reads every pane back.
  **🔎 Find the slip** shows y′ worked out by taking ln first, in four lines:
  ln y as a sum of logs, the slope of ln y, y itself at a whole point, then
  y′ = y·(y′/y) there. One line holds a slip people make (the ln of the
  piece that divides added instead of taken away, the m inside left out of
  its slope, y multiplied by the piece it divides by, or y′/y taken for y′
  itself) and every line after it follows from it correctly. The player
  taps the line that goes wrong. A line that holds is shut and says why;
  the slip, found, is named and put right, and the right y′ is shown. No two
  rounds in a row share a slip, five finds bring a banner, and nothing is
  saved. `npm test` deals 840 rounds, reads every line back off its button
  and checks it from the curve and the point alone, exactly one going wrong
  at its slip's own line, and checks the right y′ against y nudged on either
  side of the point.
- **🛤️ Path Chain Workshop** — walk a point along a path over a hill
  z = f(x, y) and watch dz/dt come from two parts: the x part
  (∂z/∂x)(dx/dt) and the y part (∂z/∂y)(dy/dt), drawn as bars that add up,
  with each rate checked by a nudge. Keeping only one part, or forgetting the
  speeds dx/dt and dy/dt, is offered as a slip and caught. Find where the parts
  cancel on a circle, the top of a path, a tug of war the y part wins, and the
  point where forgetting the speeds is right by luck. Seven things to find, and
  a fight on the multivariable chain rule now offers it.

  **🎯 Which rate?** turns the workshop round: a hill z = k·xᵐ·yⁿ, with k up
  to 3 and the powers xy, x²y or xy², a path x = αt + β, y = γt² + δ with
  whole numbers, and a whole t, and four numbers, one of them dz/dt there.
  The rule is stated first: dz/dt = (∂z/∂x)(dx/dt) + (∂z/∂y)(dy/dt), each
  partial by the power rule and each speed by differentiating the path. The
  wrong numbers are the slips people make with it: only the x part, only the
  y part, the two slopes added with the speeds forgotten, each slope paired
  with the other letter's speed, the power not brought down, and the 2 that t²
  brings down forgotten. A 0 is never offered and nothing runs past 300. A
  wrong pick is shut and checked by nudging t a hair either way: z really
  rises by about so much, and the slip's number times the nudge does not
  match it. The right pick works both parts out. Nothing is saved, and there
  is no clock. `npm test` reads every number back off its button, checks it
  against the slip it is named as, checks the right one alone against z put
  along the path and nudged, and works every nudge, height and rise in the
  readout again.

  **⛰️ Climbing or descending?** asks what dz/dt is for: four walkers, each
  on a hill z = k·xᵐ·yⁿ along a path x = αt + β, y = γt² + δ, at a whole t,
  and the player calls whether z is climbing there, level, or descending.
  The rule comes first, and the sign of dz/dt is the call. Each walker holds
  a trap: two parts that cancel exactly, so the walker crosses a contour; an
  x part that says one thing while the y part wins; a y part that says one
  thing while the x part wins; and the partials added with the speeds
  forgotten, which say the wrong thing. A slip rings that pane and works
  dz/dt through; once the round is right, z is drawn against t near the
  moment in blue with its tangent in green. Six rounds and six things to
  find. Nothing is saved, and there is no clock. `npm test` works every
  partial and speed again by nudging, checks z itself climbs or falls as
  called, checks each trap really is one, and reads every pane back.

  **🔎 Find the slip** shows dz/dt worked out and asks where it goes wrong:
  the same hills, paths and whole t as Which rate?, in four lines (the point,
  the speeds dx/dt and dy/dt, the slopes ∂z/∂x and ∂z/∂y there, and dz/dt).
  One line holds a slip people make: t² taken as 2 × t; the 2 that t² brings
  down forgotten; the power not brought down in a slope; or each slope
  multiplied by the other letter's speed. Every line after it follows from
  the slip correctly, so dz/dt comes out wrong and each line has to be
  checked. A line that holds is shut and says why; the slip, found, is named
  and put right, and a nudge of t agrees with the right dz/dt. No point sits
  on an axis and nothing runs past 300. Nothing is saved, and there is no
  clock. `npm test` reads every line back off its button and checks it from
  the story alone, so exactly one goes wrong, at its slip's own line.
- **🪴 Growth Integral Workshop** — fit an antiderivative of e^(kx) to its
  slope field. Short dashes show the slope f(x) wherever you stand; pick the
  number in front of F and a lift + C, and F turns green when it runs along
  every dash, with F′ worked by the chain rule and checked by a nudge. Undo
  e^(2x), e^(−2x) and e^(x/2), catch the slip of multiplying by k instead of
  dividing, and the slip of raising the exponent as the power rule would, see
  a lift keep every slope, and find the one curve through (0, 1). Seven things
  to find, and a fight on integrating eˣ now offers it.

  **🎯 Which number in front?** turns the workshop round: ∫ a·e^(kx) dx =
  c·e^(kx) + C with whole numbers, a up to 12 either way and k from 2 to 6
  either way, and four numbers for c, one of them a/k. The rule is stated
  first: run the chain rule backwards, so c × k must be a, and the exponent
  stays as it is. The wrong numbers are the slips people make with it:
  multiplying by k instead of dividing, leaving the k out, dividing the wrong
  way round, treating e^(kx) like a power of x and dividing by k + 1, and the
  sign turned round. A 0 is never offered, c is a whole number about half the
  time, and another number of its form always stands beside it. A wrong pick
  is shut and checked by the chain rule; the right pick works c × k back to
  a. Nothing is saved, and there is no clock. `npm test` reads every number
  back off its button as an exact fraction, checks it against the slip it is
  named as, checks the right one alone by nudging c·e^(kx) and comparing its
  slope with the exponential, and works every check in the readout again.

  **⚖️ More or less?** weighs a tried antiderivative against its exponential:
  four exponentials f = a·e^(kx), each with an F = c·e^(kx) tried for it, and
  the player calls whether F′ is more than f, exactly f, or less. The rule
  comes first: F′ = c·k·e^(kx), and e^(kx) is never negative, so the call is
  c·k against a, the same at every x. The tries are the slips people make:
  multiplying by k instead of dividing, leaving k out, losing the sign, and
  raising the exponent as the power rule would, with a negative a turning a
  slip that overshoots into one that falls short. A slip rings that pane and
  works c·k through; once the round is right, F′ is drawn in green beside
  each f with its number written in. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` finds every c again
  from the slip it is named as, weighs F′ against f at many x on both sides
  of 0, calls every try wrong both ways, and reads every pane back, with a
  scale before the call that never hints at F′.

  **🔎 Find the slip** shows the antiderivative of a·e^(kx) with F(0) = 0
  worked in four lines: the slope of e^(kx), the number c in front, F itself,
  and the constant that sets F(0) = 0. One line holds a slip people make: the
  chain rule's k forgotten so e^(kx) is taken as its own slope, a multiplied by
  k instead of divided, the exponent raised by one as a power's would be, or
  the constant's sign kept. Every line after it follows from it correctly. A
  line that holds is shut and says why; the slip, found, is named, put right
  and checked by its slope and by F(0). The fifth find brings EXPONENT MENDER.
  Nothing is saved, and there is no clock. `npm test` reads every line back
  off its button and checks it from a and k alone, over many rounds.
- **👣 Euler Step Workshop** — walk a differential equation by hand. Pick
  y′ = y, y′ = −2y, y′ = x or y′ = y² and a step h of 1, 1/2, 1/4 or 1/8, then take
  Euler's steps one tap at a time: the readout reads the slope where you
  stand and works h × slope up to the next point, and the figure keeps every
  dot against the slope field and the true solution in gold, so nothing has to
  be held in the head. At the end the walk is set against the true value and
  each walk's miss is laid beside the last. y′ = y falls short of e by less as
  the step halves, a step of 1 on y′ = −2y jumps below zero and a step of 1/2
  lands on 0 and stays, and y′ = x turns out to be a left Riemann sum short by
  exactly h. y′ = y², the equation the separable fight topic solves, falls
  further behind its separated curve 1/(2 − x) with every step, and only steps
  of 1/8 land within 0.1 of the true 1. Nine things to find, and a fight on
  Euler's method, linear differential equations or separable equations offers it.

  **🎯 Which estimate?** turns the workshop round: y′ = px + qy is shown with
  a whole y(0) and a step h of 1 or 1/2, and four numbers offered, one of
  them Euler's estimate two steps on. The rule comes first. The wrong numbers
  are the slips people make: stopping a step short, keeping the first slope
  for both steps, reading each slope at the far end of its step, adding the
  whole slope with no × h, and taking h × slope as the new y instead of
  adding it on. A wrong pick is shut and checked at the first step it gets
  wrong; the right one is worked step by step. No check ever names the
  estimate itself. Nothing is saved, and there is no clock. `npm test` checks
  every number against the slip it is named as, and the right one alone
  against the walk taken again in floating point.

  **🧭 Match the field** shows a slope field, a dash every half for x and y
  from −2 to 2, and four equations y′ = f(x, y); one of them drew it. The
  rule comes first: if the dashes change along a row, x is in the equation;
  if they change up a column, y is in it; where they lie flat, y′ is 0. A
  wrong pick is shut and caught at the first point where it parts from the
  field, with its own dash drawn there in blue beside the field's. The right
  one is explained: which letters it hangs on, the line where its dashes lie
  flat, and one dash checked. Eight fields come round in a fixed order, from
  ten equations (x, −x, x², y, −y, y², 1 − y, x + y, x − y and xy), with the
  answer in each place twice and always a wrong choice that hangs on the same
  letters, so one look is never enough. Six things to find, among them a
  wrong pick caught and three first tries in a row. Nothing is saved, and
  there is no clock. `npm test` works every equation's name, flat line and
  letters again from a plain function, reads back every dash of every field,
  and catches every wrong pick in every field at the point it should.

  **🔎 Find the slip** shows y′ = px + qy from a whole y(0) walked two steps
  of h = 1 or 1/2, worked out in four lines: the slope where the walk starts,
  the first step, the slope where it lands, and the second step. One line has
  a slip people make, and every line after it follows from it: x and y
  swapped in the slope, the whole slope added with no × h, the second slope
  read with the old y, or h × slope taken as the new y instead of added on.
  Tap the line that goes wrong. A line that holds is shut and says why; the
  slip found is named and put right, with Euler's estimate as it should be.
  Nothing is saved, and there is no clock. `npm test` deals 840 rounds, reads
  every line back off its button, works every slope and step again from the
  equation alone in exact fractions, and finds exactly one line going wrong
  at its slip's own line.

- **⏳ Doubling Workshop** — y′ = ky one stretch at a time. Pick a story
  (doubles every 2 days from 3, halves every 3 hours from 16, quadruples every
  2 minutes from 1) and walk it a whole stretch or half a stretch per tap. The
  readout names the factor r = y(T) ÷ y(0) and multiplies by it, or by √r for
  half a stretch, and the figure keeps every dot on the curve beside the
  straight line through the first two points, so nothing has to be held in the
  head. Half of ×2 comes out as ×√2 ≈ 1.4142, not ×1.5; the line sags above the
  curve between the first two points and falls behind after; on the halving it
  runs below zero at hour 6 where y is still 4. Six things to find, and a
  fight on exponential growth now offers it.

  **🎯 Which y?** turns the workshop round: y(0) and y one stretch on are
  shown, a time some whole or half stretches later is asked, and four numbers
  offered, one of them y then. The rule comes first: read r off the two
  values, multiply by r for every whole stretch and by √r for half of one. The
  wrong numbers are the slips people make: a straight line through the two
  values, the factor multiplied by the number of stretches, t itself put in
  the exponent, counting on from y(T) instead of y(0), half way between the
  whole stretches either side, and the factor turned upside down. A wrong pick
  is shut and checked against the factor; the right one is worked as a power.
  No check ever names y itself, the answer is whole as often as it is a
  fraction, and nothing is saved. `npm test` checks every number against the
  slip it is named as, and the right one alone against y(0) × r^(t/T) taken
  again in floating point.

  **⚖️ More or less?** weighs y against a number: four stories, each with y(0),
  y one stretch on, a time some half stretches later and a number, and the
  player calls whether y then is more than it, exactly it, or less. The rule
  comes first: read r off the two values, multiply by r for every whole
  stretch and by √r for half of one. Every round holds a number the straight
  line through the two values gives, which a growing y outruns and which y
  sags below between them, and a factor that is a square, so half a stretch
  lands exactly; half the rounds set a fading y against a line at or below 0.
  A slip rings that pane and works y through; once the round is right, each
  curve is drawn in green through its two values with y written in. Six
  rounds and six things to find. Nothing is saved, and there is no clock.
  `npm test` finds every y again as y(0) × e^(kt), never as a power of r,
  calls every story wrong both ways, and reads every pane back, with a scale
  before the call that never hints at y.

  **🔎 Find the slip** shows y worked out and asks where it goes wrong: y(0)
  doubling or tripling every few days, hours or minutes, and y a whole
  number of stretches later, in four lines (the rule y(t) = y(0) · r^(t/T),
  the stretches, the power, and y). One line holds a slip people make: the
  power written as t, so the factor comes every 1 unit; the stretches
  counted as t × T; r^n taken as r × n; or the factor added to y(0) where it
  multiplies. Every line after it follows from the slip correctly, so y
  comes out wrong and each line has to be checked. A line that holds is shut
  and says why; the slip, found, is named and put right, and y is set beside
  the straight line through its first stretch, which it leaves behind.
  Nothing is saved, and there is no clock. `npm test` reads every line back
  off its button and checks it from the story alone, so exactly one goes
  wrong, at its slip's own line, and no number runs past a million.

- **📐 Chord Workshop** — the mean value theorem by hand. Pick a curve (x² on
  [0, 4], x³ on [0, 3], 4/x on [1, 4]) and walk a point along it a quarter or a
  twentieth at a time. The readout works the chord's slope from the two ends,
  works f′ at the point, and says whether the tangent is too shallow or too
  steep and so which way c lies, while the figure draws the chord and the
  tangent, so nothing has to be held in the head. On x² c is half way, at 2;
  on x³ the middle, 1.5, falls short, and stepping from 1.7 to 1.75 crosses
  c = √3 ≈ 1.7321; on 4/x c is √(1 × 4) = 2, short of the middle. Six things
  to find, and a fight on the mean value theorem now offers it.

  **🎯 Which c?** turns the workshop round: a curve on an interval is drawn
  with its chord, and four numbers offered, one of them the c strictly between
  a and b where the tangent runs parallel to the chord. The curves are a
  parabola, k√x, n/x and x³ + px + q, on intervals with whole or fractional
  ends. The rule comes first: work the chord's slope from the two ends, then
  solve f′(c) = it. The wrong numbers are the slips people make: the chord's
  slope itself, the middle of the interval where f is not a parabola, a
  forgotten doubling or halving, where the tangent is flat, stopping at c² or
  at √c, the cubic's other root on an end of the interval, and a height, f(c)
  or the average of f(a) and f(b), instead of a place. A wrong pick is shut,
  checked by putting it into f′, and its tangent drawn dashed beside the
  chord; the right one is worked from the chord's slope. No check ever names c
  itself, the answer is whole as often as it is a fraction, and nothing is
  saved. `npm test` works every number again from the curve and the interval
  alone, and checks the right one alone gives, in floating point, a tangent as
  steep as the chord strictly inside [a, b].
  **⚖️ Left or right?** places c without finding it: four curves, each on an
  interval with its chord drawn and its middle dashed in, and the player
  calls whether c, where the tangent runs parallel to the chord, lies left of
  the middle, at it, or right of it. The rule is stated first: work f′ at the
  middle and set it against the chord's slope. Where the curve bends up, f′
  climbs, so a middle slope below the chord's puts c to the right; where it
  bends down, the rule turns round; and on a parabola f′ is a straight line,
  so the middle slope is the chord's and c is exactly half way. Every round
  holds a parabola, a curve that bends down and a chord that falls. A slip
  rings that pane and works both slopes through; once the round is right,
  each tangent at c is drawn in blue with c written in. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test` works
  every slope again from the curve alone, checks f″ keeps one sign across
  each interval, finds c by halving the interval, calls every curve wrong
  both ways, and reads every pane back, tangent parallel to chord.
  **🔎 Find the slip** shows a parabola f(x) = px² + qx + r on [a, b] and the c
  the mean value theorem promises worked in four lines: the heights f(a) and
  f(b), the chord's slope, f′(c) set equal to it, and c solved for. One line
  holds a slip people make: a negative end squared as a negative, the slope
  taken as run over rise, the power left up when differentiating, or q moved
  across without its sign changed. Every line after it follows from it
  correctly, so c comes out wrong. A line that holds is shut and says why; the
  slip, found, is named and put right, and c is seen to fall at the middle, as
  it does on every parabola. The fifth find brings CHORD MENDER. Nothing is
  saved. `npm test` reads every line back off its button and checks it from the
  parabola and [a, b] alone, over 840 rounds.

- **🪡 Tangent Line Workshop** — linear approximation by hand. Pick a curve (√x
  near 4, 1/x near 1, sin x near 0) and step x away from a a tenth or a whole one at a
  time, or halve x − a. The readout works L(x) = f(a) + f′(a)(x − a) beside the
  curve's own value and says by how much, and which way, the tangent misses, while
  the figure draws the gap in red, so nothing has to be held in the head. √x bends
  under its tangent, so the estimate overshoots on both sides of 4; 1/x bends over
  it, so it falls short; halving x − a cuts the miss to about a quarter, and on
  sin x, which does not bend at 0, to about an eighth. Six things to find, and a
  fight on linear approximation now offers it.

  **🎯 Which estimate?** turns the workshop round: √x near a square, ∛x near a cube
  or 1/x near a whole number, an x near a, and four numbers, one of them the
  tangent's estimate. The rule is stated first, with the three slopes to use. The
  wrong numbers are the slips people make: the start f(a) left off, or a put where
  f(a) belongs, the slope left off, the rise taken the wrong way, the slope rule
  misremembered or its root lost, and x put where x − a belongs. Two wrong numbers
  share the estimate's form, whole or fraction, and two its sign, none is 0, no
  wrong one is two others added, the estimate is whole about half the time, and it
  sits lowest, highest or between about as often. A wrong pick is shut and checked
  where its formula must fail: at x = a, where the tangent touches the curve, or
  one step across, where it must move by f′(a). The right pick works
  f(a) + f′(a)(x − a) through and sets it beside the true value, with which way the
  tangent misses. Nothing is saved, and there is no clock. `npm test` reads every
  number back off its button, works it again from the slip it is named as, finds
  the right one alone by nudging the curve for its slope, and works every check
  again.

  **⚖️ Too high or too low?** asks which way the tangent misses: four curves,
  each estimated at x by its tangent at a, and the player calls each L(x) too
  high, too low, or exact. The tangent is straight, so where the curve bends
  up (f″ > 0) between a and x it sits above its tangent and L is too low,
  where it bends down L is too high, and a line is its own tangent. The
  rounds hold estimates left of a on curves like √x and ln x that bend one way
  all along, where the side does not flip the answer, curves like sin x, x³
  and arctan x called on both sides of a point where they change bend, where
  it does, and lines. A slip rings that curve and works L(x), f(x) and f″;
  once all four are right, each gets its tangent in blue and the gap at x in
  red. Six rounds and six things to find. Nothing is saved, and there is no
  clock. `npm test` takes each slope and each bend from the curve itself, by
  differences, calls every estimate wrong both ways, finds each round's left
  sides, changes of bend and lines afresh, and checks every tangent touches
  its curve at a and every gap runs up or down to it as called.

  **🔎 Find the slip** shows an estimate worked out and asks where it goes
  wrong: √x or ∛x estimated at an x near a perfect square or cube a, in four
  lines (the height f(a) and the step x − a, the slope rule, the slope at a,
  and L(x)). One line holds a slip people make: the step taken backwards as
  a − x, the slope rule missing its 2 or 3, a put into the slope where its
  root belongs, or x used where the step belongs. Every line after it
  follows from the slip correctly, so the estimate comes out wrong and each
  line has to be checked. A line that holds is shut and says why; the slip,
  found, is named and put right, and L(x) is set just over the true root,
  since both roots bend down under their tangents. Nothing is saved, and
  there is no clock. `npm test` reads every line back off its button and
  checks it from the curve and x alone, so exactly one goes wrong, at its
  slip's own line, and the true estimate lands over the root.

- **🧵 Arc Length Workshop** — measuring a curve with chords. Pick a line, the cubic
  x³/6 + 1/(2x) or a quarter circle, and lay 1, 2, 4 and up to 32 straight chords along
  it. With four or fewer every chord is measured in the readout by Pythagoras,
  √(run² + rise²), and the total is set beside the true length, ∫ √(1 + f′²) dx, and
  beside the runs alone, the slip of forgetting the rise. On the line one chord is
  already exact; on the cubic doubling the chords cuts the gap to about a quarter; on
  the quarter circle, which stands straight up at x = 1, only to about a third, and 16
  chords measure π/2 to two places. Six things to find, and a fight on arc length now
  offers it.

  **🎯 Which integral?** turns the workshop round: a curve y = c·xᵖ, with p 2, 3
  or 4, from x = a to x = b, and four integrals, one of them its length. The rule
  is stated first: a tiny step runs dx and rises f′(x) dx, so by Pythagoras it is
  √(1 + f′(x)²) dx long, and the length adds the steps up. The wrong integrals are
  the slips people make setting it up: the root left off, f squared in place of
  f′, f′ put under the root unsquared, only its number or only its power of x
  squared, the 1 dropped so only the rise is left, and the area ∫ f dx taken for
  the length. No integral's look gives it away: two wrong ones always sit under a
  root, each part of the right one turns up in a wrong one, and some wrong one
  shares as much with the rest as the right one does. A wrong pick is shut and
  checked at one x, where the slope gives a tiny step's length, √(1 + f′²), and
  the wrong integrand gives something else. The right pick works 1 + f′² through.
  Nothing is saved, and there is no clock. `npm test` reads every integral back
  off its button, takes it apart, checks it against the slip it is named as,
  measures the right one alone against √(1 + f′²) with f′ nudged and against the
  chords of a fine split, and works every check again.

  **📏 Longer or shorter?** asks what the integrand is for: four curves
  y = xᵖ/d, each on a stretch, and under each an integral claimed as its
  length, and the player calls each claim longer than the curve, exact, or
  shorter. The rule comes first: an integrand that sits above √(1 + f′²) all
  along the stretch adds up to more. Each claim holds a slip: the root
  dropped, the 1 dropped, f′ left unsquared (longer on a gentle stretch where
  f′ is at most 1, shorter on a steep one), f put in for f′, or the run and
  the rise simply added, which the triangle's slanted side always beats; or it
  is the length itself. A slip rings that pane and weighs the two integrands
  at the middle of the stretch; once the round is right, √(1 + f′²) is drawn
  in blue and the claim's integrand in green, with both lengths written in.
  Six rounds and seven things to find. Nothing is saved, and there is no
  clock. `npm test` checks every claim stays on one side of the length all
  along its stretch, that the side is the one its slip makes, measures every
  length against fine chords, and reads every pane back.
  **🔎 Find the slip** shows a curve f(x) = c·xᵖ from x = a to x = b and
  sets its length up in four lines: f′ by the power rule; f′ squared; 1
  added; and the root taken under the integral, with the length worked to
  two places. One line has a slip people make, and every line after it
  follows from it: the power left where it was, the number squared but not
  the power, the 1 dropped, or the root left off. Tap the line that goes
  wrong. A line that holds is shut and says why; the slip found is named
  and put right, with the length, and the fifth brings ARC MENDER. Nothing
  is saved, and there is no clock. `npm test` reads every line back off its
  button, works it again from the curve alone, checks every length shown
  against a hundred thousand thin steps, and checks that exactly one line
  goes wrong, at its slip's own line.

- **🐇 Logistic Workshop** — growth with a ceiling, step by step. Start a population of
  dP/dt = 0.5P(1 − P/1000) small at 20, half way at 500 or above the ceiling at 1600, and
  step t forward a whole unit at a time up to 20. Each step works e^(−0.5t), P from
  P(t) = 1000/(1 + A·e^(−0.5t)), the room left 1 − P/1000 and the rate, and draws the
  tangent at the point as steep as the rate. Small, P's first step is almost e^0.5; past
  500 the room left shrinks faster than P grows and the rate falls; from either side P
  settles on 1000. Six things to find, and a fight on logistic growth now offers it.

  **🎯 Which rate?** turns the workshop round: r, K and P, with P below the ceiling
  or above it, and four numbers, one of them dP/dt. The rule is stated first: r per
  head, times the P heads there are, times the room left, 1 − P/K. The wrong numbers
  are the slips people make: rP with no ceiling, the share already filled P/K where
  the room left belongs, the P dropped, the r dropped, the ÷ K dropped, the share
  turned upside down, and the peak rate rK/4 given whatever P is. Two wrong numbers
  share the rate's form, whole or fraction, and two its sign, none is 0, no wrong
  one is two others added, and the rate is whole about half the time. A wrong pick
  is shut and checked where its formula must fail: at P = 0, where nobody breeds,
  at the ceiling, where there is no room, or at P = 1, where one head grows at about
  r. The right pick works rP(1 − P/K) through, and above the ceiling says why the
  rate is below 0. Nothing is saved, and there is no clock. `npm test` reads every
  number back off its button, works it again from the slip it is named as, finds
  the right one alone by nudging the solution through P, and works every check
  again.

  **📈 Growing or shrinking?** asks for the sign before the number: four
  populations, each with its own rate r, ceiling K and size P, and the player
  calls whether each is growing, holding or shrinking right now. The panes give
  r, K and P as numbers only, since a drawing to each K would give the answer
  away. The rule is stated first: dP/dt = rP(1 − P/K), so P grows below its
  ceiling, holds on it or at 0, and shrinks above it, whatever its neighbours'
  ceilings are. The rounds hold a population above its own ceiling though
  smaller than a growing one beside it, one sitting exactly on its ceiling, and
  one at 0 with nobody to breed. A slip rings that pane and works rP(1 − P/K)
  through; once all four are right, each pane draws dP/dt against P, crossing
  0 at 0 and at K, with P dotted on it. Six rounds and six things to find.
  Nothing is saved, and there is no clock. `npm test` works every rate again
  as rP − rP²/K and the room left as a fraction in lowest terms, calls every
  population wrong both other ways, finds each round's populations above,
  on and at 0 afresh, and reads every rate curve and dot back off the drawing.

  **🔎 Find the slip** shows dP/dt = rP(1 − P/K) worked out in four lines:
  the share of the ceiling already filled, P/K; the room left, 1 − P/K; r per
  head times the P heads, rP; and rP times the room left. One line has a slip
  people make, and every line after it follows from it: the share turned upside
  down, the share already filled taken for the room left, the r dropped, or rP
  divided by the room left. Tap the line that goes wrong. A line that holds is
  shut and says why; the slip found is named and put right, with the true rate
  and whether P grows or shrinks. Nothing is saved, and there is no clock.
  `npm test` deals 840 rounds, reads every line back off its button, works
  every line again from r, K and P alone in exact fractions, and finds exactly
  one line going wrong at its slip's own line.

- **🪟 Trapezoid Workshop** — cutting an area into strips. Take x², which bends up,
  4x − x², which bends down, or the straight line x/2 + 1 on [0, 4], and cut it into 1, 2, 4,
  8 or 16 strips. Each count lists h and the heights, adds T = h/2 × (ends + 2 × inside), and
  sets it against the exact area in fractions, with the gap checked against
  h²/12 × (f′(4) − f′(0)). The curve that bends up is overshot, the one that bends down
  undershot, and the line met exactly; each doubling quarters the gap. Six things to find,
  and a fight on the trapezoid rule now offers it.

  **🎯 Which estimate?** turns the workshop round: a quadratic on an interval, cut
  into two to four strips of width 1/2, 1 or 2, with the x's and their heights laid
  out, and four numbers, one of them T. The rule is stated first. The wrong numbers
  are the slips people make: the inside heights not doubled, h used where the rule
  has h/2, every height doubled, the left-hand or right-hand sum (never both, since T
  is their average), the whole interval taken as one trapezoid, or the exact area.
  No number is 0, two share T's form, whole or fraction, no wrong one is two others
  added, T is whole about half the time, and it sits lowest, highest or between
  about as often. A wrong pick is shut and its rule run on f(x) = 1 or f(x) = x,
  whose areas are plain, or on h itself, or shown to be the exact area. The right
  pick works T through. Nothing is saved, and there is no clock. `npm test` deals
  three hundred rounds and works every number, slip and check again.

  **🔺 Over or under?** asks the question the gap answers: four curves, each
  cut into strips, and the player calls each trapezoid estimate T over the
  area, under it, or exact. Each trapezoid's top is a straight line between
  two heights, so where the curve bends up (f″ > 0) it runs above the curve
  and T is over, where it bends down it runs below, and on a straight line T
  is exact. The rounds hold falling curves like 1/x and e⁻ˣ that are still
  overshot, slanted lines, and one curve cut two ways, whose gap shrinks with
  more strips but stays on the same side. A slip rings that curve and works
  its f″, T and area; once all four are right, each gets its straight tops
  in blue and the slivers they take in or miss in red. Six rounds and six
  things to find. Nothing is saved, and there is no clock. `npm test` takes
  each area by Simpson's rule and each bend from the curve's own second
  differences, calls every curve wrong both ways, finds each round's falling
  curves, lines and pairs afresh, and checks every drawn top runs above,
  below or along its curve as called.

  **🔎 Find the slip** shows a curve c·x² + k on [a, b], cut into two to four
  strips, and the trapezoid estimate T worked in four lines: the strip width
  h = (b − a)/n, the heights at the strip edges, their sum with the end
  heights once and the inside ones twice, and T = h/2 times that sum. One
  line holds a slip people make: the width divided by the number of heights
  instead of strips, c·x² taken as (c·x)², the inside heights left single, or
  h where the rule has h/2. Every line after it follows from it correctly, so
  T comes out wrong. A line that holds is shut and says why; the slip, found,
  is named and put right, and T is set beside the exact area it overshoots.
  The fifth find brings STRIP MENDER. Nothing is saved. `npm test` reads
  every line back off its button and checks it from the curve alone, over
  840 rounds, and checks every right T lies over the area by c·(b − a)·h²/6.

- **🌈 Simpson Workshop** — a parabola through each pair of strips. Take x⁴, whose
  fourth derivative is 24, 4x³ − x⁴, whose fourth derivative is −24, or the cubic x³ on
  [0, 4], and cut it into 2, 4, 8 or 16 strips. Each count lists h and the heights, adds
  S = h/3 × (ends + 4 × odd + 2 × even), and sets it against the exact area in fractions,
  beside the trapezoids on the same strips, with the gap checked against 4/180 × h⁴ × f⁗.
  The drawing shows each blue arch, the red slivers where it leaves the curve, and the
  middle heights that count four times. x⁴ is overshot, 4x³ − x⁴ undershot, and the cubic
  met exactly with two strips; each doubling takes the gap to a sixteenth, and on x⁴ the
  trapezoids miss by nearly forty times as much at four strips. Six things to find, and a
  fight on Simpson's rule now offers it. `npm test` works every count on every curve
  again, finding each parabola through its three heights and its area without the rule,
  and reads the arches back off the drawing.

  **🎯 Which estimate?** turns the workshop round: a quartic c·x⁴ + k on [0, 1],
  [0, 2] or [1, 2], cut into two or four strips, with the x's and their heights laid
  out, and four numbers, one of them S. The rule is stated first. The wrong numbers
  are the slips people make: the 4s and 2s swapped, every inside height weighed 4, h/2
  or h taken for h/3, the trapezoid estimate, the left-hand sum, one parabola across
  all four strips, or the exact area, which a quartic's parabolas only come near. Two
  share S's form, no wrong one is two others added, and S sits lowest, highest or
  between about as often. A wrong pick is shut and its rule run on f(x) = 1, x or x²,
  where Simpson's rule is exact and the slip misses, or on h itself, or shown to be the
  exact area; no check works S out. The right pick works S through. Nothing is saved,
  and there is no clock. `npm test` deals three hundred rounds, finds S by fitting each
  pair of strips' parabola and taking its area from its antiderivative, and works every
  number, slip and check again.

  **⚖️ Over or under?** asks the same of S: four curves, each a polynomial of
  degree four at most, cut into strips, and the player calls Simpson's estimate
  over the area, exact, or under. On such a curve S − area = (b − a)h⁴ × f⁗/180,
  so the fourth derivative decides it, not the bend that decides the trapezoids:
  every cubic and quadratic is met exactly, and the rounds hold curves that bend
  down and are still overshot, and curves that bend up and are still undershot.
  A slip rings that curve and works its gap from f⁗, with the bend set beside it;
  once all four are right, each gets S and its area. Six rounds and six things to
  find. Nothing is saved, and there is no clock. `npm test` takes every S and area
  in fractions without the gap formula, checks the formula against them, finds each
  curve's bend from its second differences, and calls every curve wrong both ways.

  **🔎 Find the slip** shows a quartic c·x⁴ + k on [a, b], cut into two or four
  strips, and Simpson's estimate S worked in four lines: the strip width h, the
  heights at the strip edges, their sum with the ends once, the odd heights four
  times and the even ones inside twice, and S = h/3 times that sum. One line holds
  a slip people make: h taken as the width of a pair of strips, c·x² squared
  whole, the 4s and 2s swapped, or the trapezoid's h/2 where the rule has h/3.
  Every line after it follows from it correctly, so S comes out wrong. A line
  that holds is shut and says why; the slip, found, is named and put right, and S
  is set beside the exact area it just overshoots. The fifth find brings PARABOLA
  MENDER. Nothing is saved. `npm test` reads every line back off its button and
  checks it from the quartic alone, over 840 rounds, and checks every right S
  lies over the area by just 2c·(b − a)·h⁴/15.

- **🎯 Training Grounds** — practise any single topic with no combat, no damage, and no
  gold. Adaptive drills sit at the top: **Bring back what's fading** is the map's review
  round, **Drill my weakest** pulls from your six worst topics as you know them now, and
  **Review what's due** pulls whatever the spaced-repetition schedule says has gone stale.
  None requires you to know what you're bad at, and every topic's label there reads what
  you know today rather than the day you last practised.
- **📜 Chronicle** (on the Gear screen) — the five topics that need you most now (a topic
  that has slipped while you were away rises to the top), in full, then
  the other sixty-five folded into their strands. Each strand shows either its average
  mastery or how many of its topics need work, so you can see where you stand without
  reading eighty-nine bars.
- **🧭 Competency Map** (from the map, or the Ledger) — every topic on its rung, strand by
  strand, with what each strand builds on and where you are on each track.
- **Eighty-nine topics that stay reachable.** Both the Chronicle and the Training picker group
  topics into seven strands you tap open; opening one closes the rest and pulls it to the
  top, so the list never grows out from under your thumb. Measured at 320×568, the furthest
  topic is 1.1 viewports away in Training and 1.5 in the Chronicle — a flat list of all
  seventy runs to 6.3.
- **The loudest celebration in the game is for learning, not looting.** When a topic
  crosses into mastery you get a full-screen MASTERED callout and a fanfare — the same
  treatment a level-up gets. It fires once per topic, and can be lost and re-earned if
  your accuracy on it falls away.
- **Titles** — nineteen milestones, most tied to understanding rather than grinding
  (*Polymath* for ten topics mastered, *Grand Magister* for all 70), plus a daily practice
  streak, because spaced practice is how this material actually sticks. Three come from
  the best grades on the map: *Exemplar* for ten foes beaten at S, *Crowned* for a realm all
  at S, and *Paragon* for every realm at S. Three come from the knight skills the Tome
  keeps: *Armsmaster* for 25 learned, *Seasoned Blade* for 10 seasoned ⚡, and *Master of
  Arms* for every one. Each says how far off it is on the titles page ("12/25").

---

## Settings and accessibility

Reachable from the title screen and the map (⚙️).

| Setting | Effect |
|---|---|
| 🔊 Sound | All synthesised audio. Off by default is never assumed — it respects your choice. |
| ✨ Full motion | Screen shake, hit-stop, camera punch, slow-motion and particle volume. Turning it off keeps the game fully playable and legible; it defaults to off if your OS asks for reduced motion. |
| 📳 Haptics | Vibration on hits and rewards, where the device supports it. |
| 🧮 Scratch pad | The in-fight calculator, with **Keep** to pin a result beside the question. On by default. |
| 📖 Step-by-step lessons | New and faded topics are taught up the four rungs. Off asks everything in the four-answer form. On by default. |

Verified free of horizontal overflow and undersized tap targets at 320×568, 375×667,
390×844, 414×896, 768×1024 and 844×390 (landscape).

Nothing waits on animation frames alone. A browser can hold frames back (a tab
in the background, a chest opened over the victory card, a page driven by a
test), so the victory card's gold and experience always land on their true
totals once the roll-up's time is up, and the arena draws its first frame the
moment a fight opens and keeps drawing on a slow timer while frames are held
back. An integral's limits stand one above the other, so ∫ from 0 to n never
reads as ∫0n run into the integrand. All three were found by playing the live
game.

The cellar asks only what the first realm teaches. A new knight has met too
few topics for the Deep's usual rule, every topic met, so the cellar used to
draw on the whole book and could open a first fight on Cramer's rule. Its
fights and its chest now ask the vectors the knight meets next, each topic
starting gently as How it works promises.

A beaten foe no longer shows ⚡ WIND-UP on its name tag: the killing blow
counts no turn of its wind-up. And the line under the foe names the big
multipliers a knight chose beside the pace, so a slow Perfect Strike reads
"Measured pace · Perfect ×3", not "Measured strike ×1.0".

The map's practise chip offers only topics from the realms reached so far. A
topic met ahead of the campaign, in the Deep or a drill, is no longer offered
under a realm that never asks it, as Cramer's rule once was under the Vale of
Vectors.

A fraction in brackets never wraps: a narrow screen once broke "(" onto one
line and its fraction onto the next. Every riddle's bracketed fractions are
glued as the riddle is built, and the rest of a long riddle still wraps.

Celebration banners stay off the riddle. In a fight, a streak or Perfect
Strike banner sits on the middle of the arena, not a third of the way down
the screen over the question and its graph, and a callout near the top of the
arena stops at its edge rather than rising out of sight.

Every curve, shaded region and Riemann graph carries a scale: round numbers
along the foot for x and down the left edge for y, and the axes named, so a
slope of 58 no longer looks almost flat on a graph with no numbers.

Vector figures are numbered too. Each axis carries a number on its grid lines
at a step of 1, 2, 5 or 10, five or fewer to a side, with a small tick at each
and x and y named at their ends, so a vector ⟨3, −2⟩ is read off the picture
rather than counted square by square from the middle. The downhill workshop's
contour map is numbered the same way, so each step's landing point can be read.

Vector addition's answer is drawn tip to tail. Where the figure used to draw
u, v and the sum all from the origin, v now waits a moment there and then
slides to u's tip, landing on u + v, so the walk the caption describes is the
walk on screen. With motion off it is drawn in place at once.

A knight is named in the page. Making or renaming a knight opens a field at
the top of the hall, filled with a suggested name or the knight's own, in place
of the browser's prompt box, which a phone drew over the hall and nothing
driving the page could read. Enter or the button takes the name; Cancel leaves
it as it was.

The Perfect Strike keypad answers to a keyboard. With the keypad open, typing
digits fills it, a minus sign flips the sign as ± does, Backspace is ⌫ and
Enter strikes, so a knight at a desk types 1 2 0 and Enter rather than tapping
four buttons. Enter on an empty pad strikes nothing, as the button does. The
display is a live field, read aloud as it changes.

The combo line comes in chips. The line under the arena joined the combo, the
crit odds, the streak and every bounty, parry, satchel, egg and boon after
them into one run of text, which ran over several lines on a phone. Now the
combo and the streak sit in the pill, and each thing after them sits in a
small chip of its own that wraps, so a bounty or a boon reads at a glance. The
words are unchanged and still read aloud with their dots.

A new knight's victory card stays short. The heroic rematch and the scholar's
challenge used to appear from the very first win, before the knight knew the
plain fights. Now they wait until three different campaign foes are beaten:
until then one small line says how many more foes open them, and the win that
opens them says so in gold.

---

## Project layout

```
index.html                             the entire game — open this to play
manifest.webmanifest, sw.js            make it installable and playable offline
icons/                                 generated; run tools/make-icons.js
build-scriptable.js                    packages index.html into the iOS script
scriptable/KnightsOfTheEigenrealm.js   generated; paste into Scriptable
ios/                                   the native iPhone app — open Eigenrealm.xcodeproj
tools/verify.js, tools/play.js         the checks: `npm test` and `npm run test:play`
tools/mutate.js, tools/mutations.json  breaks the latest change's guards to prove a check notices
```

Inside `index.html` the code is organised as:

| Section | Role |
|---|---|
| `GEN` | the 70 problem generators; each returns a question, answer, explanation, and distractors tagged with the mistake they represent |
| `REALMS`, `WEAPONS`, `ARMORS`, `ITEMS`, `TOME` | all game content, as plain data |
| `STRANDS` | the seven strands topics are grouped into; the Training picker and the Chronicle both fold into them |
| `Mastery` | per-topic mastery model, spaced-repetition schedule, the fading list across days, and weighted topic selection |
| `Figure` | the six diagram kinds; a generator declares `fig` and/or `figAnswer` as plain data |
| `Arena`, `BOONS` | endless mode: wave scaling, generated foes, and the run-scoped boon draft |
| `SETTINGS`, `VOICES`, `SETTING_ORDER` | the eight settings as plain data: curve, room plan, strands, material, and the words each place is spoken about in |
| `Dungeon` | the descent shell: the fork, the checkpoint, resuming, and every foresight reading |
| `RoomKinds` | the room contract — nine kinds, each a pure seeded `build` and an `enter` that reports an outcome the shell applies |
| `Sigil`, `Forage`, `Scribe`, `Hold`, `Seam`, `Wager` | the rooms themselves: ward-stone, thicket, scriptorium, cargo hold, seam, table |
| `SKILL_ABILITIES`, `Loadout` | the ten carried abilities, and the mastery bands their charges are read from |
| `PASSAGE_SKILLS`, `Passage` | the four skills that are never carried: salvage, guard, memory, and where a climb starts you |
| `MATERIALS`, `Crucible` | the four currencies, and Alchemy's diffusion bench that converts between them |
| `Working` | turns any question into numbered steps — the mote ladder where one exists, otherwise the instance's own explanation — and cuts its first step into a nudge that stops short of the answer |
| `A11y` | makes every element with a click handler a named button in the tab order, as the page loads and as anything is drawn after, and presses it on Enter or Space before any other key handler hears the key; notes whether focus last moved by Tab or by a pointer |
| `Slips` | counts each misconception a knight repeats in a topic this sitting, for the "same slip as last time" and "not caught this time" notes |
| `FORGE`, `RUNES`, `APOTHECARY`, `SCRIPTORIUM` and their modules | the Keep's four spending benches |
| `ROOMS`, `Rooms` | the Keep: the hub, what each door says, each room's drawn scene, and the bench lists |
| `ROOM_STYLES`, `Quarters` | the knight's own room: trophies read off cleared champions, colours and crest on the roster, and room styles opened by play |
| `Brew` | the Apothecary's mix: draws independent herbs, builds a target from hidden parts, and hands a right mix to the bench |
| `RULES`, `Lesson` | a rule card for every topic, and the ladder a topic is asked up — rung read off faded mastery, the true-or-false and three-answer steps, and the tile-and-slot build, and find the slip (`slipStep`) |
| `WaveEngine` | one foe curve for every setting — ramp, swell, thin air and champions in one place |
| `Codec` | the knight code: a binary save encoder, base32 and checksummed, small enough for a QR |
| `DESTINATIONS` | what the map offers and in what order, as a table rather than hand-written blocks |
| `Profiles`, `Knights` | one save slot per player on a shared browser, plus the code that carries a knight to another device |
| `Vault` | the second copy of every save, in IndexedDB, and the recovery that puts it back |
| `Keep` | service-worker registration, the update prompt (offered for a build found now, one left waiting, and one found when the game comes back into view), and the install nudge |
| `Calc` | the scratch pad: a keypad and a small expression evaluator that never calls `eval` |
| `Game` | state, saving to `localStorage`, save migration, levelling |
| `Anim` | the canvas render loop: knights, foes, lunges, particles, damage numbers, screen shake |
| `Talk` | what foes say as a fight opens, when a blow lands either way, at a streak of five, when nearly beaten and on the killing blow, repeated in the verdict; a voice for each kind of foe and one for each realm boss |
| `Elite` | the five twists a beaten foe can come back with, how often it comes back as one, what an elite's armour lets through, how much harder a cunning one asks and how much harder it is struck, and the line that opens an elite fight |
| `Phase` | a realm boss's second phase: when it rallies, its harder blows and quicker wind-up, the stagger a streak earns, and the gold a flawless phase pays |
| `Weak` | each campaign foe's weak point, a topic from its own realm: the chip on its questions, the half-again blow, the line said once a fight, and the Bestiary's line |
| `Bestiary` | every campaign foe on one page: its tale, numbers and realm's topics once beaten, a shadow until then, and its portrait drawn off the battle's sprites |
| `Grade` | a victory's grade, S to C, from three marks the fight holds: no miss, a streak of five, over half health left; the marks under the letter, and the first open one named; nothing saved |
| `Grade` best | a foe's best grade kept in its clear in place of true, never lowered; said on the victory card when it rises or still stands above; the map's tag; an all-S realm's crown |
| `Grade` first S | the first S on a foe pays its gold once more, worked from the grade the clear held before the win; never twice; the campaign only; the card's line and its count |
| `Overkill` | the part of the blow past the foe's last health, never below nothing; its share of the foe's whole health pays up to half the foe's gold; none for a blow that only just fells it; the card's line |
| `Quarry` | one beaten foe a day, never a boss, the lowest draw of the day; none before a foe is beaten; every beaten foe comes up in a year; a new clear moves it only onto itself; read before the win; full gold; the card, the head of the campaign and the foe's own place |
| `Parry` | earned at five, ten, fifteen and on and never otherwise, one at a time, never in the daily or a rite; turns away one blow and is spent; shown beside the streak, said on the scene and in the explanation, told once a fight |
| `Sweep` | a win with no miss in the campaign only; a sure chest, never a plain one; rarer finds than a plain win over the whole spread of the draw, and a boss's odds tipped further; the card's line |
| `Revenge` | each foe holds the gold lost to it and no other's, falls adding up; a win over it pays exactly that once and clears it; a fall that lost nothing holds nothing; said on the defeat, the map and the victory card, and counted in |
| `Satchel` | filled by the campaign's right answers only, never a rite's, never past twenty-five; spent only when full and then empty; shown beside the streak in the campaign only; a full one opens a sure chest that never finds a common or an uncommon |
| `Boon` | offered only by a campaign level-up with none held; picked only from an open offer, and only one of its two; spent once, on the next campaign win and no other kind; a fat purse pays half again the gold, a lucky find drops a sure chest; the card shows the offer, the held boon and the boon spent |
| `March` | a realm's march pays exactly when its last unbeaten foe falls since the last fall or flight, once a sitting, in the campaign only; a fall or a flight sets every march back; the map counts it until it pays; a march's chest never finds less than epic |
| `Comeback` | marked when a blow leaves health above 0 and at a quarter or under, never cleared within the fight; paid in the campaign only, a quarter more gold; every blow that lands calls it; a new fight starts without it |
| `Sitting` | the campaign's victories only; their gold with every bonus, added up exactly; the best streak of any fight, never falling; nothing on the map before the first victory, and one victory said as one |
| `Sitting` milestones | a milestone on every fifth campaign victory and no other, over hundreds of wins; the next one named on the map; 1st, 2nd, 3rd, 11th, 12th, 13th, 21st, 22nd and 111th said right; a sure chest of a rare find at the least, wired into the win |
| `Sitting` welcome back | only the first campaign victory of a sitting, not an arena, daily or dungeon win before it; said with the experience it adds, and nothing for the rest; gained and counted by the win |
| `Gild` | fresh campaign questions only, never one asked again, about one in eight; a fifth of the foe's gold and at least a coin, paid once into the purse and the fight's count; told above the question, on the card, and wired where a question is asked and answered |
| `Oath` | sworn in the campaign only, before anything is answered, once; broken by the first miss and said once; half again the gold and an epic chest kept, a quarter off broken, nothing unsworn; wired into the bar, the answer, the win and the card |
| `Greedy` | a beaten plain foe, about one in ten, comes back with triple gold and flees after six questions in the campaign; the escape costs nothing; session-only |
| `ChestRiddle` | one riddle a campaign chest on the topic just fought, at the fight's difficulty; a right answer raises the find one rarity through `Loot.make`, a miss keeps it and shows the answer; counted toward the topic; none for a legendary find or a chest from the arena; session-only |
| `Heroic` | a beaten campaign foe asked for as heroic: twice the gold, half again the experience, blows a quarter harder, riddles at the hardest; offered on every campaign victory card; never elite or greedy as well; session-only |
| `Scout` | the victory card's next foe, scouted: its weak point's rule, then a question on it, as many as wanted; a right answer prepares the next campaign fight against that foe, where the weak point lands ×2, and that fight spends it; counted toward the topic; session-only |
| `Wayfarer` | about one campaign victory in six, on a topic of the realm already met and only then; scholar, hermit, smith or bard, each giving just the prize it names, the smith's purse growing with the realm; one question, one prize, a miss nothing; counted toward the topic; session-only |
| `Familiar` | the egg counts right answers in campaign fights only and hatches at exactly the twentieth, into one of four kinds; nothing mended before it; then each right answer mends 3% of full health, at least 1, 6% once grown at sixty, never past full and never a fallen knight; the streak line shows the count or the familiar; never touches the foe; session-only |
| `Rival` | rides each realm's strongest plain foe, never a boss; waits after a campaign victory only once that foe is beaten; that foe a tenth harder, twice its gold, half again its experience, never a boss; a duel won leaves the realm be for the sitting; asked for, said as it starts, offered and told on the card; session-only |
| `Campfire` | only a campaign miss, never a rite or another mode, is a slip, one to a topic, latest last, eight at most; a camp is offered only to a wounded knight with a slip, on the latest; a right answer mends half the wounds, never past full, and puts the slip behind; a miss keeps it; asked at the slip's own difficulty; one answer, counted, paid once; session-only |
| `Treasure` | a scrap only for a campaign win at A or better while no map is whole; the map whole at the third; X only on a realm opened and fought in, never a sealed one, and not the one just won in unless it is the only one; nothing found while X waits; the hoard, its realm boss's gold, paid once by the next campaign win there and nowhere else, after which the scraps begin again; what the card says and where the map marks it |
| `Gauntlet` | offered only for a realm whose every foe is beaten and not yet run this sitting; started from its first foe; stepped on only by a campaign win, or a greedy foe's flight, over the very foe it waits on; broken off by any other fight begun, heroic or rival included, a fall or a flight; paying every first-clear purse of the realm once at its last foe, with a banner; what the card and the map say, and the wiring |
| `Flourish` | offered only in a campaign fight from the eighth right answer in a row, before the answer and while none is held; spending it ends the streak and readies one blow three times as hard, said and shown on the bar; spent by that blow and lost to a miss; worth more than the streak it spends and less than three of its blows; the wiring; session-only |
| `Stance` | turned only in a campaign fight before anything is answered, round even, bold and guarded, each said; even leaves both blows as ever, bold puts the knight's ahead and the foe's further ahead, guarded the other way about; the foe's blow never under one health; the wiring; session-only |
| `Peddler` | met at the third victory of a sitting and every fifth after, never on a milestone and never twice at one meeting; offering whichever of draught, insight and rune the pack holds fewest of, the first on a tie, at half the shop's price; one sale a meeting, only with the gold, only of what the shop sells; what the card says; the wiring |
| `Dicer` | met at the fourth victory of a sitting and every fifth after, never on a milestone nor at a peddler, only with a purse to stake and a met topic; the fight's last topic where it can be; the purse paid again on a right answer and lost on a miss, never past an empty purse, the sitting's tally moved the same; one throw a meeting, counted toward its topic; what the card says; the wiring; a miss ending in a drill of its topic that opens training |
| `Forger` | met at the second victory of a sitting and every fifth after, never with the milestone, the peddler or the dicer, once a meeting; his scroll is the slip of the fight's own topic where its workshop has one, else the realm's next met topic that does, for all 81 topics with one; it pays half the purse, ten at least; real cistern and transpose slips read through his card, their lines pointed at him and their ids prefixed, a line that holds shut and told why, a first-try find paid and saved once, a later one thanked and not paid, the workshop behind never redrawn nor its toast raised; the wiring; nothing saved but gold; a later find ending in a drill of its topic that opens training |
| `Sphinx` | met at the first victory of a sitting and every fifth after, never with the milestone, the peddler, the forger or the dicer, once a meeting; her riddle is the which-one question of the fight's own topic where its workshop turns round, else the realm's next met topic whose does, read off every workshop; she offers the ware the pack holds fewest of; real chain rule and arrow picks asked through her card with ids prefixed and answers pointed at her, a miss shut and explained, a first-try answer giving the ware once and saving once, a later one giving nothing, the workshop behind never redrawn nor its toast raised; a first-try answer, and only that, earns the offer of a second riddle on the knight's shakiest met topic short of solid whose workshop turns round, never the first riddle's, for the ware the pack then holds fewest of, asked fresh, paid on its first try only and offering no third; the milestone before says she waits only where she will have a riddle; nothing saved but the ware |
| `Juggler` | met at every milestone victory of a sitting, his pot at a fifth on a fair day and a tenth on any other, a wrong call offering a drill of the missed card's topic, never with the peddler, the forger, the dicer or the sphinx, once a meeting, only where the realm's met topics include one of his; every deck topic a real topic with enough whole-number answers, misreading none; every card dealt from met topics and never the card in the air; the pot doubling from a tenth of the purse, 5 at the least; cashing in at every call and clearing the deck paid once and counted in the sitting, the best pot kept in the sitting's tally and not lowered by a smaller one; a wrong call at every call losing it with the card worked; the wiring, and nothing saved but gold |
| `Road ahead` | the map card's line over twenty victories of a sitting: the stranger after the next victory named for each of the five steps, each only where the realm gives them something to bring, and the sure chest at a milestone; nothing on a card with no next realm; the meeting steps the same as the strangers' own; on the hero card once |
| `Banner aside` | in a fight, an arena scrolled out of view or with its middle off the top sets a banner aside; a cheer set aside keeps its sound and is not drawn; a banner of news told nowhere else still shows, at the top |
| `Hearth` | the day streak paying the first campaign victory of a sitting a tenth more gold a day, up to seven, in no other mode and on no later victory; counted in on the card and in the sitting's tally; what the card and the title say; the wiring |
| `Letters` | one letter for every tenth victory, eight in all, each a few plain sentences; a draught tucked in each; what the victory card and the Saga page say, with when the next arrives; the wiring |
| `Herald` | every realm boss with a line of its own, eight and none alike; announced in the campaign only and never for a foe that is not a boss, by name in capitals and in its own colour, with a sound; once, as the fight opens; the wiring |
| `Reckon` | for every foe, weapon, armour, rune and health, the plain blows that fell the foe and the foe's blows that fell the knight, each the least whole number that covers the health; the words, the sum in its title and red where the knight falls first; nothing for nothing; under open fights only; the wiring |
| `Arms` | every weapon a blade of its own and every armour a plate of its own, none alike, real colours; each better blade sold drawn longer, the forged one in its place by its blow; what is worn is what is drawn, plain when nothing is; the wiring in the drawing |
| `Flame` | cold below a streak of five, burning from five, hotter at six and seven and no hotter after, a colour for each; the wiring in the blade's drawing |
| `Pose` | the blade lifted and a hop only on a won fight, never a fall, a flight or a fight still on; the hop rises and lands; the wiring in the drawing |
| `Dents` | a dent for each quarter of the knight's health lost, none at full health, none with no health to measure; the breastplate first, the helm second, the other side third, all on the plate; each in the plate's own dark with a light rim, the canvas state kept; the wiring in the knight's drawing |
| `LevelBar` | the victory card's bar to the next level: read either side of the experience a win pays, by the game's own rule for a level, from empty after a level gained, filling once the card is up; the wiring |
| `Folio` | an unbeaten campaign foe marked new on its nameplate, by its own clear; a foe's first fall opens its Bestiary page on the victory card: its likeness drawn as the Bestiary draws it, its lore, its weak point and the count the book holds, read after the win marks its clear; a purse at every eighth page, paid once; campaign only, and nothing once beaten; the wiring |
| `Haul` | the victory card's totals as chips, the find a chip only when there is one; the bonuses one list under its count, emptied when there are none, shown whole up to four, folded past the first three behind one opener that says how many more and opens them by a tap or Enter or Space, never another key; folded by a clip that keeps every line in the card's text, never hidden; the wiring, every bonus line inside the list |
| `Topics` | a closed realm's first three topics named in order and the rest counted; opened, every topic named once and in order, and the count gone; a short list never cut; no topics or a topic with no label; the wiring, the old full line gone |
| `Nameplate` | the bars' halves free to shrink below their content, the foe's name wrapping, the health beside it never wrapped or squeezed; the labels where the rules expect them |
| `Ware` | every piece beside every worn piece: green only when nothing is lost, each difference at its true size, the worn piece named; the fold shows to the next two out of reach, never hides an owned or affordable piece or a lone row, opens when asked; wired into the Smithy |
| `Skillset` | every mix of carried skills, skills with uses and skills with none: the first two in view and in order, the rest behind one counted fold, never a lone one folded, none dropped or doubled; the fold stays as it was left; one topic "needs work"; wired into Gear and both strand badges |
| `Road` | every mix of five road offers, each there or empty: the first two in view and in order, the rest behind one counted fold, never a road of three folded, no empty offer drawn or counted, none dropped or doubled; the fold stays as it was left and a new fight starts it folded; Fight again and the Smithy in one row |
| fading line | for one to five fading topics, the card names up to three in order, the deepest alone with what it fell from, its tag counting them all, and the line is held to two lines |
| calc room | the strip under the scratch pad button is in the stylesheet, comes and goes with the button, and the button is no taller than the strip |
| calc chip | in a fight the scratch pad is the skill bar's last chip, shown only with the pad on; the real button logic, run on a stub page, shows the corner button and its strip on the training ground alone |
| `TomeFold` | every count of workshop cards, folded or opened: all of them inside one fold with a counted line, none dropped, nothing drawn for none; the fold stays as it was left; the index, the mix and the lessons stay outside it |
| `SealFold` | every count of sealed realms from none to ten, folded or opened: two or more inside one fold with a line that counts them and names the first and last, in order, none dropped; one alone shown unfolded; blanks not counted; the fold stays as it was left; on the map only the realms past the next to open are folded; a stone on the road opens the fold before its realm |
| `UI.ROADSTEP` | the campaign road's stones 54 apart and laid out by it; from the stylesheet, enough room between neighbours for two- and three-line labels, for a label beside the glowing stone, and for two stones on the same side |
| `slim rows` | a won fight takes its own short row before the full card: it still begins its fight and is locked with its realm; it names the foe, its best grade or a tick, and its gold, and keeps the quarry and debt marks; no health, strike or reckoning; the fight to come keeps its card and reckoning; drawn short with a name that can wrap |
| `WinRow` | with a next fight, the map, a rematch and the Smithy are one row of three, in that order, going where they say and none gold; with none, the row is Fight again and the Smithy; the map shows once on the card, and the row is last; no button in the row can wrap |
| empty items | in a fight a Draught, Insight or Rune with none left is its icon and ×0, greyed, marked empty and named for a reader; one in hand keeps its name, and is greyed only when it cannot help |
| two doors | offered together, the nudge and the working are one row of two in that order, each with its price, and each opens its own door; alone, or after a nudge, the working keeps its full line; neither shows once answered |
| road fold | for one to ten realms at every stage, the road draws a stone for each realm up to the next to open and one last dashed stone for the rest, counted and named and opening the first of them; one sealed realm alone is never folded; the road's height follows the stones drawn |
| material sources | for every mix of open and sealed places, each Keep material chip names the place that drops it, locked with what opens it while that place is sealed, and essence points at the chests until the Sanctum opens |
| haul lines | for every material, ready or not, with or without something to say, the line names the room that spends it and reads the door's own words; each of the four gathering rooms ends with its own material's line; an article-led goal is lowered mid-sentence |
| bounty places | for every kind of bounty, with every realm and the campaign won, the Deep open, shut or mid-descent: a battle bounty points at the next fight, a topic at the first reached realm that asks it (its next fight there, else its first), else the Deep, never a descent that would abandon one in progress; the board draws each as a tap with its place |
| bounty marks | for every count up to and past the goal, the open topic bounty is marked on its riddle with its count, the last answer in gold with the purse, the tip names the bounty; no mark for a met bounty, another topic, another kind or no save; the heading draws it outside a rite |
| bounty banners | every run of up to seven callouts, kept or plain: at most two wait, in order, a kept one is dropped only for a newer kept one, the newest plain callout is the one that waits; a claim of one, two or three bounties names or counts them, pays once and is kept |
| bounty swaps | the price is 15% of the purse in fives, never below 10 or above the purse; a swap takes exactly that, gives another kind not already on the board, fresh, saved, drawn and told; a bounty with progress, a short purse or no save swaps nothing; the board offers it on untouched rows only |
| `TitleWay` | every counted title at counts from below zero to past its mark: capped at its mark, agreeing with the title's own rule, read as n/of; titles that cannot be counted claim nothing; the nearest unfinished title is the one marked; an earned title shows no count; a realm measured by its share cleared |
| `Bestiary.shadeLine` | the line under a realm's shadows for every count with and without its boss; the topics said once under a realm's name and under no foe; each shadow its own tile that names nothing, side by side |
| `Saga.far` | a new knight's saga: the first chapter's card and seven short lines after it; with chapters 1 and 3 read, chapter 2 keeps the card and five lines follow; a saga read through lists nothing to come |
| `Daze` | three gold stars circling a beaten foe's head, found by turning the crown by the angle a foe falls at, at the foe's own size; on a ring round the head, circling; the canvas state kept; drawn only on a won fight; the wiring |
| `Scars` | a crack for each quarter of the foe's health lost, none on an unhurt foe and none once a fight is over; each crack across the body in the sprite's own frame, lower on the short slime; a sway from the feet in the last quarter only, both ways and never a fall; drawn dark with a light edge, the canvas state kept; the wiring in the foe's drawing |
| `Waymark` | every realm greeted with a line of its own, none alike; only campaign fights in a realm with no foe yet beaten, never a boss, never the daily, an arena or a dungeon; the name in capitals and the realm's colour; once, as the fight opens, after the herald; the wiring |
| `Sky` | each realm's sky rolled once and kept for the sitting, plain with no chance of an omen; a gold moon, a fair wind and a mist, each one plain help of its own kind and none a cost; only in the campaign and its own realm; the foe's blow never under one health; a thousand sittings roll every omen and plain skies; what the map, the fight and the card say; the wiring |
| `Fair` | four weeks of days with the clock stood in: a Saturday and a Sunday pay a campaign victory a fifth more gold and no other mode or day does; Thursday and Friday say how soon it opens and Monday to Wednesday say nothing; the victory card says what it paid; switched off for the play suites that count gold; the wiring |
| `WarPath` | campaign victories in a row this sitting: a tenth more gold each after the first, up to half again; said on the victory screen, ended by a fall or a flight from a live fight; never saved |
| `Recover` | half a missed blow, rounded up, owed to the question like it that comes straight after; won back by landing it, never past full health; offered under the miss, named on the second go, let go by a second miss or the working shown; never saved |
| `Riposte` | a right answer while the foe winds up lands ×1.5, said as RIPOSTE on the scene and in the explanation, told once a fight; the wind-up warning names it; a miss earns none; never saved |
| `Coup` | a foe on its last 15% of health as a question is asked is on its last legs, said in the warning; a right answer to it takes all the health it has left, said as COUP DE GRÂCE; never in a rite or the daily; a miss earns none; never saved |
| `NextFight` | the next fight on the road after a campaign victory, unless it is the one just won; named with its health and blow, what it pays on a war path, a warning and a rest when below half health; never saved |
| `SecondWind` | once a campaign fight, a blow (or a turn's two) that would fell the knight leaves them at 1 health, said as SECOND WIND; the answer after is a last stand whose strike is ×2; never in the arena, the Deep, a rite or the daily; never saved |
| `Saga` | the story of the Eigenrealm, a chapter for each realm: told on the victory screen the first time its boss falls, and kept on a page off the map with the opening |
| `Battle` | turn flow, damage maths, victory and defeat; shared by campaign and arena via `mode`; after a miss, asks one fresh question on the same topic next (`redo`) |
| `Competency` | the competency map: each topic's rung read off effective mastery, strand scores, prerequisites and where you are on each track |
| `UI`, `Shop`, `Train` | screens |
| `Sfx` | WebAudio synthesis — impacts, streak tones, fanfares; no audio files |
| `Prefs`, `Haptic`, `Celebrate` | sound/motion/haptic preferences, vibration, and the single funnel every full-screen callout goes through |
| `TITLES`, `Titles` | milestone definitions and award checks |

The interface is heraldic rather than generic: panel titles are pennants with a
swallowtail notch, dividers are gold hairlines broken for a lozenge, buttons read as cast
metal, and the question card is framed with gold corner brackets. Headings are set in a
system serif with a gold-leaf gradient — no webfont is inlined, which keeps the Scriptable
file paste-able and sidesteps font licensing entirely. Changing screens sweeps a
sword-glint across, suppressed under reduced motion.

All artwork is drawn procedurally on a `<canvas>`: the knight, ten enemy types, eight
skylines, weather, torches and a twinkling sky. There are no image assets to load.

Sprites are drawn twice — once flat and dark at four offsets to lay down an outline, then
normally on top — over gradient fills, radial highlights and a contact shadow that spreads
as a sprite rises. Each realm owns a skyline, a ground tint and a weather system:
fireflies in the Vale, rain over the Marches, rising embers on the Cliffs, falling ash in
the Abyss, snow on the Citadel, rising shards in the Reach and on the Summit, drifting
motes in the Expanse and gold dust in the Arena. The two silhouette layers are
painted once into offscreen canvases and blitted with parallax, so the per-frame cost is
two draw calls rather than a few hundred paths. Measured at 61 fps with weather and
outlines running; particle systems drop to zero under reduced motion.

### Adding a topic

Add a generator to `GEN` returning `{topic, q, a, d, ex}` — where `q` and the choices may
contain HTML (helpers `mat()`, `vec()`, `poly()`, `frac()`, `sup()` are provided) — then
add its key to `TOPIC_LABEL`, to a realm's `pool`, and to a group in `Train.renderPick`.

To give it a diagram, add `fig` (drawn beside the question) and/or `figAnswer` (drawn with
the explanation) — plain serialisable data, e.g.
`{kind:'plane', vecs:[{v:[3,1], col:'#5aa9e6', label:'u'}], caption:'…'}`. Figures are
painted once into a static canvas and never join the battle's animation loop. The one rule
the harness enforces is that a question figure may not carry a reveal flag (`para`, `proj`,
`tangent`, `legs`, `right`, `sum`) nor draw the answer vector — the payoff picture belongs
in `figAnswer`.

Give it a `codex:{rule, eg}` — one sentence of rule (200 characters at most) and one small
worked instance — or add one to `RULES`. Every topic must have one, because it is what a
first meeting shows; the `lesson` suite fails if any is missing. If the answer is a whole
number, a row vector or a matrix it can be built from tiles automatically; if it has more
than one right form (any multiple of an eigenvector, say), add the key to
`Lesson.NO_BUILD`.

Entries in `d` are either a bare string or `[text, "the mistake it represents"]`. Prefer
the tagged form: it is what lets the game tell a player *what they did wrong* rather than
only what the answer was. Reserve bare strings for filler with no teachable error behind
it, such as an off-by-a-few arithmetic slip.

---

## Correctness

The mathematics is verified rather than assumed, and the harness ships with the game:

```bash
npm test            # every check
npm run test:quick  # fewer repetitions
npm run test:play   # play the game in a browser
npm run test:all    # both
```

`npm test` covers what can be checked without a browser — the mathematics below, and
the knight codec. It first parses the whole page script, because its other checks lift
pieces of it, and a slip outside those pieces would pass them all and still stop the page
loading. `npm run test:play` covers what cannot: it drives the real
`index.html` in Chromium, because there is no build step to import across and the run
loop only exists once the page is running. A hundred and seventy-three suites, about 6,774 checks, about a minute:

| suite | what it holds to |
| --- | --- |
| `save` | a save bumps its revision; the backup is reconciled newest-first; a v1 code still reads |
| `wave` | the arena's foe curve is byte-identical to a pinned snapshot |
| `lock` | a chest opens or snaps a pick, never ends a run, and always moves mastery |
| `run` | quit in room three, reload the page, resume the *same* room three |
| `frontdoor` | a blank browser reaches a finished first run, at 320px, through buttons alone |
| `adapt` | difficulty, topic choice and teaching all track effective mastery |
| `skills` | charges come from mastery and nothing else; no ability makes a fight shorter |
| `chain` | ore out of the Deep, runes back into it — the material loop closes |
| `foresight` | a reading names the room you actually meet, every time |
| `tavern` | the odds printed on a stake are the odds the stake pays at |
| `passage` | permanent skills are true of you everywhere, and fade with the maths |
| `rumours` | what a stranger sells is true of the rooms it describes |
| `summit` | thin air gives the climb a top, and the top rises with skill |
| `sigil` | a ward is cut out of the strand Ward is made of, and rides on the run |
| `wilds` | the ground turns on a period, and what Tracking says about it is true |
| `thicket` | riddles buy basket, the basket is spent, and it cannot be overfilled |
| `sea` | the forecast is true of water that is drawn rather than derived |
| `library` | the stacks age the questions, and pages buy recency but never mastery |
| `crucible` | the rate follows the gradient, a round trip always loses, and a pour never buys mastery |
| `working` | being shown the steps costs the strike and moves nothing in the mastery model |
| `nudge` | across every topic at every difficulty a nudge exists and never contains the answer, nor is it the working entire; a length, a dot product and a derivative are set up and left open, and a ladder asks its first rung; the rule stands in when nothing survives the cut, and nothing is offered when the rule would leak; in a fight it is offered once, shown above the choices, fits a phone, and costs half the strike and half the credit; it does not follow into the next question; it is not offered on a ladder, a first meeting, a true-or-false rung or in the daily; nothing is saved |
| `a11y` | on the title screen and every screen a knight walks through, everything that can be tapped is a named button in the tab order; Enter and Space press a door and a settings row with real keys; the nudge and working doors drawn mid-fight are buttons too, and Enter takes the nudge without answering; a key that presses a control does not also continue past the verdict; Enter on a native button Tabbed onto presses it and not Continue, while Enter after a click still moves on; the verdict is read out when it lands; number keys still pick an answer; a focus ring is styled; nothing is saved |
| `findslip` | a held topic can be asked as find the slip, tagged, with the squire's answer and the question; three different mistakes, all this question's own diagnoses, the right pick being the diagnosis of the answer shown; none marked a trap; a matrix in the claim keeps its shape; no Perfect Strike, the working still offered; a right pick strikes, counts whole and lays out all three with the squire's marked and the answer done right; a wrong pick is struck, is not recorded as a slip of the knight's own, and brings one like it; never on a topic not yet held, nor with lessons off; a diagnosis quoting an answer sends the question back to plain; a mistake sharing more of the squire's words than the others is caught as an echo, a tie or a shared word singles nothing out, and the squire never gives an answer whose own slip echoes it; about one in five; never on a ladder or in the daily; the yard asks and explains it the same way; nothing is saved |
| `talk` | every kind of foe has a line for every moment and every boss its own, none too long for the bubble; a foe speaks as the fight opens, in its own voice, with a boss's line its own; the bubble is hidden from screen readers, fits the scene at 320px even at its longest line and goes away by itself; a landed blow draws a gloat, repeated in the verdict and hidden there from screen readers too, a crit a cry and an ordinary hit nothing, with no line carried over from an earlier turn or the opening; a streak of five draws one worry, nearly beaten one plea, and the killing blow last words; a wind-up due on a foe left standing still lands, braced, and one due on a foe the answer beats dies with it; a new fight starts quiet; the daily's straw knight keeps silent and talk never moves the daily's seeded draw; nothing is saved |
| `elite` | a beaten foe is an elite one fight in four and a first meeting never is; an armoured elite has a quarter more health, its twist on its bar and said as the fight opens, halves the first two blows and is cracked by the third answer in a row, landing in full from then on; a vampiric elite drinks back the blow it lands on a miss; a swift one winds up a turn sooner; a frenzied one has a quarter less health and hits half again as hard; a cunning one has its riddles asked two steps harder than the same foe plain, says so as the fight opens, and a right answer against it lands half again as hard; felling an elite pays a first clear's gold with a sure chest and says so, where a plain rematch pays under half and says nothing; nothing runs off a phone and nothing is saved |
| `phase` | a realm boss rallies once, on the blow that leaves it at half or below, with a banner, its own line and Phase II on its bar; its wind-up comes a turn sooner and its blows a fifth harder; three right in a row stagger it, breaking off a wind-up, and the next right blow lands half again as hard; a miss breaks the streak; a flawless second phase pays a quarter more gold and says so, one with a miss does not; a plain foe and a boss in the arena never rally; nothing is saved |
| `bestiary` | a button on the map opens it; a new knight sees every foe as an unnamed shadow and a count of none beaten; a beaten foe shows its name, numbers, its own tale and its realm's topics, a boss its opening line; its portrait is drawn in colour and a shadow's in one dark tone; the count and bar follow what is cleared; fighting again from it starts that very foe; it fits a phone; nothing is saved |
| `grade` | a clean, hale win with a streak of five is an S with all three marks ticked and its banner; a miss drops it to an A that names the open mark; two open marks is a B, three a C; the streak line counts that battle alone; nothing is saved |
| `bestgrade` | a first win keeps its grade with no best to compare; a better win is a new best, a worse one keeps the best in view and never lowers it; the map tags each foe; a foe cleared before grades shows none and holds the crown back; beating the last at S crowns the realm, on the map and once as a banner; nothing is saved |
| `gradetitles` | nine foes at S earn nothing; the tenth earns Exemplar with its banner; a realm of old clears is no crown; a realm all at S earns Crowned; every realm at S earns Paragon; the titles page lists all three as earned; nothing is saved |
| `firsts` | a B pays no bonus; the first S says its bonus and the card counts it into the gold; a second S pays none; a foe cleared before grades earns it on its first S; nothing is saved |
| `overkill` | a blow that only just fells the foe pays nothing; a quarter past says OVERKILL on the scene and pays an eighth of the foe's gold on the card, counted in; a blow far past pays half and no more; the next fight starts with none; nothing is saved |
| `quarry` | no quarry before a foe is beaten; the map names it at the head of the campaign and marks its own place only; another beaten foe pays 45%; the quarry says so on the card and pays its full gold, counted in, every win today; it stays put once beaten; nothing is saved |
| `toasts` | on the map a toast sits at the foot of the phone and a tap goes through it; in a fight three at once stand apart over the scene, under the health bars and clear of the question, none taking a tap; a fourth puts the oldest out of sight; once they fade the next takes the first place |
| `rekindle` | the Fading card says each topic pays 🪙 10, and fits a phone; the right answer that brings a topic back pays 🪙 10 and says so; a miss pays nothing and keeps it in; the last pays 🪙 35 and says 25 of it is for the lot; nothing new is saved ; the Training Grounds' sign and fading button say what pays |
| `lessonagain` | a topic met before and slipped to the bottom rung is tagged "back to the rule", as its card is headed; a topic never met is still a first meeting; the tag fits a phone; nothing new is saved |
| `dailypurse` | before a run the map card says the first run today pays a coin per 20 points, and fits a phone; with a best on record it says what that best would pay; the first run pays a coin for every 20 points and says so on the result; a second run that day pays nothing; the card then stops promising it; nothing new is saved |
| `practisefirst` | with a shaky topic in the next realm and a weaker one behind, the chip offers the next realm's, names the foe that asks it and fits a phone; tapping it drills that topic; once the realm is steady the weakest topic anywhere is offered without a foe's name; with nothing shaky there is no chip; nothing new is saved |
| `drillfell` | a fall with one topic down offers to drill it by name, beside the Tome, and fits a phone; tapping it drills that topic alone; two topics down are counted and drilled biggest fall first; a fall where nothing slipped offers no drill; nothing new is saved |
| `drillsum` | leaving a drill says how many were right and where the topic went, at the top of the yard on a phone; it is said once; a drill with nothing answered says nothing; nothing new is saved |
| `closecall` | a fall with the foe nearly down says so in gold, with the bar it left, on a phone; a fall far from it says what the foe still had and is not called close; nothing new is saved |
| `shopshort` | a blade out of reach is plain and says how far short; a price in reach is gold; every price says one or the other and every row fits a phone; a tap short says how far and buys nothing; with a full purse every price is gold; nothing new is saved |
| `fellways` | the Tome and the map share one row at the foot of a fall and fit a phone; the first opens the Tome and the second goes back to the map; nothing new is saved |
| `arenachase` | each cleared arena wave counts the waves still to beat the best the run began with, says one as one, and says passing it in green; a first run says nothing; a run that ties the best is not cheered as a record, one that falls short says by how many, one past it is a record; nothing new is saved |
| `fallbest` | a fall further than any bank says so and that it does not count, naming the best when there is one, and records nothing; one short of the best says how far, one level says so; a first fall in the first room says nothing; the shop and the map share one row and fit a phone; a bank past the best says so and names the old one, a first bank is a best, a shallower one says nothing of bests; nothing new is saved |
| `arenaretire` | a walk-out past the best says so, level says so, short says by how many, a first run says only the wave and the gold; the knight is back on the map; nothing new is saved |
| `yardmove` | a right yard answer says the topic before and after in green, under the verdict and on a phone; a wrong one says where it fell in red; nothing new is saved |
| `arenafirst` | a wave past the deepest ever cleared pays 5 × its number on top of its purse, says so and becomes the best; the same wave again or a shallower one pays nothing extra; a first ever wave pays 5; nothing new is saved |
| `newground` | a bank at depth 4 past a best of 2 pays 28 for rooms 3 and 4 and says so; the same depth again or a shallower bank pays nothing extra; a first bank pays for every room it proved; nothing new is saved |
| `titlenext` | a new knight is told the first foe and its realm; a champion next is crowned; a finished road is said in gold; nothing new is saved |
| `yardrun` | one right shows no run and two start one; the run grows and fits on a phone; a miss ends it; leaving keeps the best run; a short best run is not summed up and the next drill starts at none; nothing new is saved |
| `titlefading` | nothing fading, nothing offered; one topic is named with its purse; several are counted; one press starts the fading drill in the yard; nothing new is saved |
| `titlefresh` | coming back to the title from the map shows the level, gold and next foe as they are now |
| `strandsolid` | a strand never met says how many topics it holds; three solid are counted and fit on a phone; a whole strand solid says so in green; weak work still comes first; nothing new is saved |
| `arenaahead` | a cleared wave names the next foe and its health, and the foe said is the foe fought; a hit that could fell you in two is red; a boon, a champion's poultice, and both at wave 15 are said; nothing new is saved |
| `spay` | won fights take short rows that fit on a phone; a foe at S promises nothing more; a foe at A, or one beaten before grades were kept, says its first S pays its gold again; a win at S pays what the row said; nothing new is saved |
| `knightlearnt` | a knight who has met nothing says so; topics under way are counted as learning; one is one topic; once a topic is solid the solid are counted; nothing new is saved |
| `bestpage` | a foe beaten at A says so and what an S pays; one at S says it holds the top grade; one beaten before grades were kept says its next win sets one; a shadow says nothing; it fits a phone; nothing new is saved |
| `bestpurse` | a knight who has beaten nothing sees no line; foes short of S are counted with the gold their first S pays; one foe reads as one; with every foe beaten at S it says so; it fits a phone; nothing new is saved |
| `bestchase` | no button before a foe is beaten; the foe at the best grade short of S is chosen over a richer one at a lower grade; at the same grade the richer is chosen; it starts that very fight; with every foe at S there is none; it fits a phone; nothing new is saved |
| `yardagain` | leaving a drill offers it again by name, under its summary; one tap starts the same drill afresh; a drill left with nothing answered offers nothing; a drill of the weakest offers that again; it fits a phone; nothing new is saved |
| `bountynear` | a bounty one short says 1 to go beside its count; one not begun, or further off, says nothing; it fits a small phone; nothing new is saved |
| `wstally` | a new knight sees no count; a workshop made solid is counted; one with a weak topic is counted apart; the count matches the chips; it fits a phone; nothing new is saved |
| `realms` | a realm with no foe at S shows no count; two at S read ⭐2; the last S gives way to the crown; the heading fits a small phone; nothing new is saved |
| `bestscout` | a beaten foe's page offers to scout it; scouting opens under that page with its weak point named; a second page moves the one card there, and the page it left offers it again; a right answer prepares the knight, said on the page; fighting again from the page is fought prepared; it fits a phone; nothing new is saved |
| `bestjump` | one stop per realm, numbered, with how much of it is beaten; a realm beaten through is filled in; the realm the road is in is marked with a sword and said aloud; a tap brings that realm's page to the top; the stops wrap on a phone and are big enough to tap; nothing new is saved |
| `sagaroad` | a new knight is pointed to the Vale's first foe with how many more before its boss; once the road reaches it, the boss itself; it fits a phone and is big enough to tap; a tap starts that fight; nothing new is saved |
| `bestnext` | one button, on the page of the realm the road is in; the next foe's shadow is ringed, and only that one; its name is still hidden; it fits a phone; a tap fights the next foe on the road; nothing new is saved |
| `hudxp` | the level bar is a button a screen reader hears; the top bar still fits a 320px phone; tapped, it says how far the next level is and what it adds; it keeps count as XP comes in; nothing new is saved |
| `gearsatchel` | every item names itself and its count; one with none left is dimmed, and only those; they wrap on a 320px phone and are big enough to tap; a tap says what it does; nothing new is saved |
| `folionext` | a new knight is eight pages from the first purse; with seven beaten, one more; past the first purse, the next; a full book points to no purse; it fits a phone; nothing new is saved |
| `unlockreach` | a knight with nothing is told what the first fight pays of it; when one win covers it, it says so; the foe named is the next one on the road; once it can be paid for there is no line, only the way to the Smithy; it fits a phone; nothing new is saved |
| `heroprize` | a new knight is told what the first fight pays; a knight a few points short of a level is told the win reaches it; the foe named is the next one on the road; it fits a 320px phone; nothing new is saved |
| `nextfade` | a topic met today is said to start slipping in about three days; the soonest to slip is the one named; once something is fading the line gives way to the Fading card; it fits a phone; nothing new is saved |
| `gearnext` | short of the price, it says how much is missing; once it can be paid for, it says what it does against what is worn; a tap goes to the Smithy; with nothing better on sale, nothing shows; it fits a 320px phone; nothing new is saved |
| `trainnew` | a new knight is offered the campaign's first topic and the realm that asks it; a tap starts a drill on it; once it is met, the next is offered; it fits a 320px phone; nothing new is saved |
| `sitstreak` | the sitting's first win gives the fight's streak alone; a longer run is a new best this sitting; a shorter one names the best to beat; matching it is not a new best; it fits a 320px phone; nothing new is saved |
| `hearthsub` | three days in a row says come back tomorrow once, in the tip, with the line giving way; it fits a 320px phone; a first day still says a streak begins; nothing new is saved |
| `deepline` | a knight with no bank in the Deep reads the rule; a best bank at depth 4 names it and what depth 5 pays; it fits a 320px phone; the line moves with the best; nothing new is saved |
| `cellarplace` | a new knight finds the cellar first and is told nothing there can finish them; a knight who has beaten foes finds the day first and the cellar below the Deep, named as the rooms they skipped; it fits a 320px phone; once walked it is gone; nothing new is saved |
| `stepdown` | Weaker gear than the piece worn has a plain price that says "a step down"; better gear stays gold; a tap still buys it |
| `flamebar` | The day streak is a flame button in the bar that says what it is; the map card no longer repeats it |
| `drillsigns` | Fading ⟳, weakest ⚠️ and due 📅 each wear their own sign; only something fading does not say "start tracking" |
| `keepwords` | The Smithy's door to the Keep reads with no dash, fits a phone and still opens the Keep |
| `kname` | A new knight and a rename are typed into a field at the top of the hall; Cancel and a blank rename keep the name; no browser prompt opens |
| `streakbox` | The streak card counts the days once; a new knight picked from the hall has none; picking the first knight brings its days back |
| `duefive` | Twelve due: the drill takes the five most slipped and the button says so; three due: all three, said plainly |
| `eggline` | Wins at eight and nineteen say twelve more, and one more in the singular; a hatched owl says how far to grown; a grown one says nothing; the line fits a phone |
| `lettersoon` | The eighth and ninth victories say the letter comes after next, then with the next; the tenth brings it and says nothing more; a victory further off is quiet |
| `campagain` | A miss at camp offers a fresh try that fits a phone; a new question on the same slip; a miss offers another; a right one says so, mends nothing, keeps the slip and counts every answer; the next camp still mends |
| `rivalroad` | A wounded win with a slip and a wayfarer: the duel waits on the road, first among them and never folded, below the way on, and fits a phone |
| `sittingsoon` | The fourth victory of a sitting says the fifth brings a sure chest; the fifth pays it and says nothing of the next; the sixth is quiet |
| `fellrule` | A fall with the dot product down folds its rule under one line naming it; opened, it shows the rule and a worked instance and fits a phone; a fall where nothing slipped shows none; nothing new is saved |
| `fallscout` | A campaign fall offers to scout the foe that felled it, under the retry, and fits a phone; a right answer prepares the knight, and the retry is fought prepared; nothing new is saved |
| `gradespay` | A campaign win short of S says, under the grade's next mark, what the foe's first S still pays, and fits a phone; a win at S says nothing; nothing new is saved |
| `dailyrule` | A Daily Skirmish run with misses folds the rule of the first one under its list, and fits a phone; opened, it shows the rule; a clean run shows none; nothing new is saved |
| `herowarpath` | The map's hero card says nothing before a first victory, then the war path and what the next win adds, up to half again; it fits a phone and nothing new is saved |
| `oneshy` | The training yard names a topic one right answer from solid, says how many more are as close, and a tap drills it; a right answer there makes it solid; it fits a phone and nothing new is saved |
| `herowelcome` | Before a sitting's first victory the hero card says it pays double experience and the day streak's gold; after a victory it says nothing; it fits a phone and nothing new is saved |
| `nextdue` | With nothing due, the training yard names the topic that comes back soonest, after how many riddles or within how many days; answering those riddles brings the review button back; it fits a phone and nothing new is saved |
| `fightwarpath` | A campaign fight on a war path counts it under the scene, a first fight does not, and the line fits a phone; nothing new is saved |
| `blowsleft` | Under the foe's health a fight says about how many more right answers fell it, the count drops as a blow lands and grows shorter with a streak, the two bars stay level, and it fits a phone; nothing new is saved |
| `fightcomeback` | A campaign fight at a quarter of the knight's health says a win is a comeback, a healthy one does not, the arena never does, and the line fits a phone; nothing new is saved |
| `fightshy` | A fight question on a topic one right answer from solid carries the chip and the right answer makes it solid, a topic further off carries none, and the header fits a phone; nothing new is saved |
| `fleewarpath` | On a war path of two or more the retreat button says a flight ends it, and the flight does; on a shorter path it says only Retreat; the button fits a phone; nothing new is saved |
| `fightboon` | With a boon held, the line under a campaign fight names it, the arena does not, the win spends it and the line falls quiet; it fits a phone; nothing new is saved |
| `solidline` | The right answer that makes a topic solid says so under the verdict with when it comes back, a right answer that does not says nothing, and the line fits a phone; nothing new is saved |
| `falls` | Low on health, the knight's bar says how many misses fell them, and that many plain blows do; in good health it says nothing; both notes fit a phone; nothing new is saved |
| `peekcost` | The rule card names the streak a peek takes and the peek takes it, says so when there is none, says Second Sight's peek is free and it is, and fits a phone; nothing new is saved |
| `climb` | A right answer that lifts a topic a rung says so with what comes next, one that leaves it on its rung says nothing, and the line fits a phone; nothing new is saved |
| `fightrevenge` | A rematch with the foe that holds your gold names it under the scene, another foe does not, the win claims it and the line falls quiet; it fits a phone; nothing new is saved |
| `drop` | A miss that drops a topic a rung says so with what comes next, one that leaves it on its rung says nothing, and the line fits a phone; nothing new is saved |
| `yardladder` | In the Training Grounds a right answer that lifts a topic a rung says so, a miss that drops one says so, and the lines fit a phone; nothing new is saved |
| `heavy` | Real campaign wins: the victory card names the heaviest blow, a crit when it was one, sets it against the sitting's heaviest, and fits a phone; nothing new is saved |
| `critodds` | In a real fight the line under the scene shows the next right answer's crit chance, two more in a hundred for each right answer in the streak, back to the start after a miss, and fits a phone; nothing new is saved |
| `slipwatch` | The same slip missed twice for real in the Training Grounds is named above the next question on that topic, and not on another topic; walking past it then names it in the verdict and the next question no longer does; it fits a phone and nothing new is saved |
| `misscost` | In a real fight at full health the knight's bar says what a miss costs, a real miss then lands within the blow's spread, and a first meeting says a miss costs no health; fits a phone and nothing new is saved |
| `bite` | In a real fight the striped stretch at the end of the knight's bar is as wide as the cost and ends where the health ends, a real miss takes about that much, with the second wind to come a felling miss's stripe stops a sliver short, edged in gold, and once it is spent the stripe covers all that is left and deepens, a first meeting shows none; fits a phone and nothing new is saved |
| `swing` | In a real fight the gold stripe at the end of the foe's bar is as wide as a plain right answer's blow and ends where its health ends, a real right answer in a plain stance takes about that much or more, the stripe grows with the streak, and covers all that is left, brighter, when one blow fells the foe; an armoured elite's stripe is half the blow until a streak of three cracks it, and a foe on its last legs glows whole with one blow left; fits a phone and nothing new is saved |
| `nextcombo` | In a real fight the line under the scene says the multiplier the next right answer strikes at, real right answers move it up a step at a time, the step to the cap says max, a capped streak says max alone, and a miss starts it over; fits a phone and nothing new is saved |
| `combochips` | In a real fight on a 320px phone with a bounty on the board and a parry ready, the combo and the streak sit in the pill and the bounty and the parry each get a chip; the line reads the same words with its dots hidden from sight, every chip fits, a hot streak lights the pill, a right answer draws it in chips again, and nothing new is saved |
| `windwait` | In a real campaign fight a wind shows beside the knight's name, a felling blow is held at 1 health and the wind gives way to a flame, the next right answer is the last stand and the flame goes, the next fight brings it back, and an arena fight never shows it; the nameplate fits a 320px phone and nothing new is saved |
| `armourcount` | In a real fight with an armoured elite the badge reads 3 to crack, a real right answer takes it to 2, a real miss puts it back to 3, and three real right answers in a row count it down and crack the armour so the badge goes; the nameplate fits a 320px phone and nothing new is saved |
| `choiceids` | Six real questions in a fight on a phone: each answer is choice1 to choice4 in the order shown, found by its id and no other element shares it, and drawn again the same id holds the same answer; nothing new is saved |
| `drink` | In a real fight with a vampiric elite at half health a pink stripe sits just past its health, as wide as a miss would take from the knight; a real miss heals it by about that much and the stripe follows the new end; at full health and against a plain foe there is none; the bar fits a 320px phone and nothing new is saved |
| `slamstakes` | In a real fight a wind-up question says what the slam costs braced and on a miss, the miss always more; a real right answer then loses the knight about the braced figure and a real miss about the other; a turn with no wind-up says nothing of a slam; the warning fits a 320px phone and nothing new is saved |
| `biteslam` | In a real fight a wind-up turn's bar line reads a miss with the slam, its figure the same as the warning's, and the stripe on the knight's bar as wide; a real miss then loses about that much; a calm turn says nothing of the slam; the bar fits a 320px phone and nothing new is saved |
| `ruleagain` | In a real fight a first wrong answer on a topic shows its rule alone, a second on the same topic shows the rule with its worked example, a first miss on another topic shows its rule alone, and a new fight starts the first topic over; the explanation fits a 320px phone and nothing new is saved |
| `mend` | In a real fight on a 320px phone with a hatched familiar a green stripe sits just past the knight's health, as wide as its mend; a real right answer heals by that much; after a real miss the redo question's stripe adds the blow to win back; at full health and with no familiar there is none; nothing new is saved |
| `camprule` | A real wounded victory after a real miss offers the camp; a miss there shows the topic's rule and worked example under the answer, above the fresh try, inside a 360px phone; a miss on the fresh try shows them again; a right fresh try shows none; nothing new is saved |
| `lvlwins` | A real win on a 360px phone says under the level bar how many more wins like it reach the next level, the count worked again from the knight's experience and the foe's pay; a knight one win short reads one more win; the line fits the phone; nothing new is saved |
| `fellblows` | A real fall on a phone says under the close call how many more right answers would have felled the foe, the same count the fight's line showed just before; a foe one blow from falling reads one more right answer; it fits the phone; nothing new is saved |
| `foundgear` | A real win on a phone with a fine blade and coat worn opens a chest of lesser gear: its card says it is worse and kept in the armoury, and after Collect the better pieces are still worn and the find is owned; a knight in the trainer's blade and tunic finds gear that says what it adds and is put on; nothing new is saved |
| `lockrule` | A real clean win opens a chest; a riddle missed for real shows the topic's rule and its worked example under the answer, inside a 360px phone; a riddle answered right shows neither; nothing new is saved |
| `sittingroad` | Real campaign wins on a 360px phone: the second victory of a sitting says a peddler waits after the next, and the third, which meets the peddler, says a dicer waits after the next; the fourth says neither; the line fits the phone; nothing new is saved |
| `roadrule` | A real fourth victory of a sitting meets a dicer and a wayfarer; each question missed for real shows the topic's rule and worked example under the answer, inside a 360px phone; one answered right shows neither; nothing new is saved |
| `bountymoved` | A real flawless win on a 360px phone with a known board: the victory card names the two bounties it moved with their counts and one to go, leaves out the one it finished, which pays, and fits the phone; nothing new is saved |
| `rematch` | A real fall on a 360px phone with gold to spare names the next piece the purse buys, its price and what it adds, and its button opens the Smithy; a real fall with an empty purse names nothing; nothing new is saved |
| `namerule` | On a 360px phone the Training Grounds offer Name the rule to a knight who has met topics; it shows a question and four rules, one the right one; a real miss marks the right rule, names the topic and offers its drill; a real right answer names it and counts the tally; the next question comes; no topic's record moves; nothing new is saved |
| `namemix` | A real miss in Name the rule on a 360px phone says which topic the rule picked is for, by that topic's own name; a real right pick says nothing more; the line fits the phone; nothing new is saved |
| `arenaslip` | A real Arena run ended on a phone, with a topic knocked down in its last wave, keeps that topic's rule on its end card and offers a drill of it by name; two topics are counted and drilled biggest fall first; a run where nothing slipped offers neither; it fits the phone; nothing new is saved |
| `deepslip` | A real fall in the Deep on a phone, with a topic knocked down in its last fight, keeps that topic's rule on the card and offers a drill of it by name; two topics are counted and drilled biggest fall first; a fall where nothing slipped offers neither; it fits the phone; a fall names the topics the whole descent moved, biggest move first, and a new descent starts with none; walking out names the topic the descent moved most in its toast; the fork names a clean stretch of two fights and what the room just cleared added to the gold and experience, and the fall's card the cleanest stretch of three, all fitting the phone, and the walk-out toast the cleanest stretch before the topic, and a new descent starts with none; nothing new is saved The card says how close the foe that ended the descent came to falling.; the fork names the health the room took beside the health left, and fits a phone; the fork marks a room that out-pays every room before it and only that room, and walking out names the richest room |
| `bankground` | A real descent on a phone, past the best bank, says on the way out what new ground climbing out adds, and climbing out then pays exactly that with the haul; short of the best it says nothing more; the button fits the phone; nothing new is saved |
| `bankmark` | A real descent on a phone with a best bank says on each cleared room short of it how far short it stands, says level with it when it is, and says nothing past it or with no bank yet; the line fits the phone; nothing new is saved |
| `findq` | A knight who has met topics opens Find the question on a phone, misses one for real and gets one right for real; the rule shows beside four questions, the right one is marked, the tally counts, no topic's record moves and nothing new is saved |
| `dailyever` | Real Daily Skirmish results on a phone: a run past the best ever says by how much, a day's best short of it says how far, level says level, a run short of the day's best says nothing more; nothing new is saved |
| `arenafirstnext` | Real Arena waves cleared on a phone: past the deepest wave, the card says what the next pays the first time it falls, and clearing it then pays exactly that; short of the best it says nothing; nothing new is saved |
| `dailypass` | A real Daily Skirmish on a phone, under a best ever higher than today's best, says on passing today's best how far off the best ever is, then says once when the best ever falls; with no higher best ever it says only that today's best fell; nothing new is saved |
| `mixstrand` | A knight on a phone who has met topics in a strand opens it and is offered them mixed; the drill asks only those topics and switches between them, under the strand's name; a strand with one topic met offers nothing; nothing new is saved |
| `crownleft` | Real campaign wins on a phone: a first S with one foe left names it for the crown, with many left counts them; a win at A, or at S on a foe already at S, says nothing; the win that crowns the realm says nothing here; it fits the phone; nothing new is saved |
| `drillslip` | A mixed drill on a phone, missing one topic over and over, offers on leaving a drill of the one it missed most, by name and count, and that drill asks only it; a one-topic drill, and a drill with nothing missed, offer nothing; nothing new is saved |
| `dailysince` | The map on a phone after today's Daily Skirmish says how far today's best is from the best ever, or that it is level; before the first run it promises gold instead; a first knight with no best says nothing more; it fits the phone; nothing new is saved |
| `dailytwist` | On a phone, a hooded day, a veiled day and a plain day in turn: the map card names the day's twist, what it does and that each right answer scores a tenth more, and fits; the straw knight wears it without an elite's toast; a hooded riddle's answers wait under one button, a veiled riddle keeps its topic's name; the result says the day's twist and what tomorrow brings; a plain day says none of it, and a plain tomorrow is said as one; nothing new is saved |
| `arenagate` | The map on a phone with the Arena open says on its entry what the first wave past the best pays the first time it falls, and a run that clears that wave pays exactly that; it fits the phone; nothing new is saved |
| `crownway` | The titles page on a phone with some foes beaten at S says on Crowned how many of the nearest realm's foes are at S, and on Paragon how many of every realm's are; it moves when another realm gets nearer; an earned crown shows no count; it fits the phone; nothing new is saved |
| `roadway` | The titles page on a phone says on Dragonslayer how many of the Citadel's foes are beaten and on Ascendant how many of the final realm's; it stops one shy until the last foe falls; an earned road title shows no count; it fits the phone; nothing new is saved |
| `arenablows` | A real Arena run on a phone says on the cleared card how many right answers the next foe takes; that many blows of a clean streak fell it and one fewer does not; a sharper boon lowers the count; it fits the phone; nothing new is saved |
| `arenaboons` | In a real Arena run on a phone, Momentum starts the next wave on the streak the last one ended on and is not offered again once held; Leech heals 3% of maximum health on a right answer, and taken with Momentum makes Bloodtide for 2% more, never past full; the cleared card names the boons taken, a repeat counted; a draft is drawn again once, three others, and the way is then spent; Glass Edge trades a fifth of maximum health for half again the blade; a run's end card names the boons it held and its longest streak; clean waves are counted in a row, a miss starts the count over, and five earn Unbroken; the line under the fight shows the boons held; a gilded draft shows one golden boon that is taken twice over; each boon that moves a number says where it goes; the boon that completes a pair says so, and taking it adds the pair once; the next wave taken down the weakest topic keeps to it and pays half again; a stake on a clean wave takes its gold, pays twice on a clean wave, is lost on a miss and comes back on retiring; nothing new is saved A wave cleared with a topic falling folds that topic's rule, closed; a wave with nothing falling folds none. With Lore held, a wave opens on the weakest topic and the first right answer on it spends the double strike. Under the draft, a folded book lists every boon and the five pairs. With Tuition held, a right answer on a topic held under half pays 8 gold into the run, and one on a topic held well pays nothing extra. The breather after a champion folds the rule for the weakest topic met, and a wave with no breather folds none. A run's end card names each topic it moved, from where it stood on its first wave to where it ends. It says how close the wave that ended it came to falling. It offers a drill on what the whole run lost, which opens the Training Grounds on those topics. Its way back in names the wave to beat. In a draft, Lore names the topic it would open on and Tuition how many topics it would pay on. The end card says what Leech, Lore and Tuition came to over the run. Momentum's button names the streak it would carry. |
| `bandcross` | A real fight on a phone that carries a topic over a band says the new word beside its move, a topic made solid wears a star, one that slips under a line says so in red, and a move within a band says nothing more; it fits the phone; nothing new is saved |
| `arenaout` | A real Arena run on a phone says "Retire" in its first fight, then names the gold earned on the retire button between waves and in the next fight, and walking out keeps exactly that; the button fits the phone; nothing new is saved |
| `compmix` | A knight on a phone who has met three Vectors topics sees one mixed-drill button on the map, on the strand marked you are here, counting three; it opens the training ground with exactly those three; one met topic offers none; the button fits the phone; nothing new is saved |
| `toboss` | Real campaign wins on a phone say under the next fight how many unbeaten foes stand before the realm's boss, skip a foe already beaten out of order, say right after it at the last step and nothing when the boss is next; the line fits the phone; nothing new is saved |
| `drillclimb` | A real drill on a phone that lifts a shaky topic past the line names it and its new band on leaving; a drill of misses, or of a topic already solid, says nothing of it; the line fits the phone; nothing new is saved |
| `lvlgain` | A real campaign win on a phone that brings a level says how much more health it adds, exactly what the most health grew by; a win with no level says nothing of it; the line fits the phone; nothing new is saved |
| `topictag` | A knight on a phone with one topic fresh, one faded and one never met opens a strand in the Training Grounds and reads solid, a band with ↓, and new on them; the strand fits the phone; nothing new is saved |
| `vsblade` | A knight on a phone opens the Smithy and each blade that would fell the next foe in fewer plain blows says how many, beside the worn blade's count; the worn blade and weaker ones say nothing; equipping a stronger blade moves every count; the rows fit the phone; nothing new is saved |
| `vsplate` | A knight on a phone opens the Smithy and each plate that would hold out against more of the next foe's blows says how many, beside the worn plate's count; the worn plate and weaker ones say nothing; the knight still wears the same plate after reading; buying a stronger plate moves every count; the rows fit the phone; nothing new is saved |
| `besttopic` | A knight on a phone wins a fight, opens the Bestiary and finds the first realm's topics as chips, one a name, each with its band or "new"; tapping one opens a drill of that topic; the chips fit the phone; nothing new is saved |
| `bestreckon` | A knight on a phone clears the first realm and opens the Bestiary: each beaten foe says how many plain blows fell it and how many of its blows fell the knight, as they stand; the shadows say nothing; a sharper blade makes every count fall; the rows fit the phone; nothing new is saved |
| `learngo` | A knight on a phone wins a fight and finds each topic under "What this fight taught" as a link that fits its line; tapping one opens a drill of just that topic; nothing new is saved |
| `brag` | A knight on a phone fells a realm's boss and finds "Share this win" on the victory card with the boss, grade and level; tapping it copies the line and says so; a plain foe's win offers none; nothing new is saved |
| `tosolid` | A knight on a phone drills a topic never met and reads "6 right to solid"; each right answer counts it down by the model's own sum and a miss puts it back up; the line fits the phone; nothing new is saved |
| `vsrune` | A knight on a phone opens the Rune Bench and the Rune of the Hide says how many of the next foe's blows it takes to fell them with it on, beside now, by the game's own sum; the other runes say nothing; nothing is worn by reading; buying the rune wears it and the line goes; the rows fit the phone; nothing new is saved |
| `totrophy` | A knight on a phone opens their quarters and the shelf says how many fights to the next trophy, the champion counted; it counts down as foes fall, says one fight when only the champion is left, moves on to the next realm, and says nothing once the shelf is full; the line fits the phone; nothing new is saved |
| `dailybrag` | A knight on a phone plays a Daily Skirmish run with one right answer and the result offers its score to share, said as a clean run; a run with a miss offers it without; a run that scored nothing offers none; a tap copies or shows the line; the button fits the phone; nothing new is saved |
| `holds` | A knight on a phone drills a topic that is solid and the question says how many days it stays solid unmet, by the game's own sum; met three days earlier it says three fewer; a topic not solid counts right answers instead; the line fits the phone; nothing new is saved |
| `reachbest` | A knight on a phone with 420 gold and starting gear reads the map's ready card name the Determinant Cleaver beside the Iron Shortsword; with 65 gold it adds nothing; the line fits the phone; nothing new is saved |
| `heroreckon` | A knight on a phone with the cellar behind them reads the map card reckon the next fight by the game's own sum; at 1 health the line turns red; the line fits the phone; nothing new is saved |
| `foryou` | A knight on a phone opens the Smithy and reads the draught heal 45% of their most health and the feather bring them back at half, in health; a dearer plate raises both; the lines fit the phone; nothing new is saved |
| `greckon` | A knight on a phone with the Vale all beaten reads the map reckon its gauntlet in plain blows and the health taken in; one fight into the run it counts only the foes left and the health carried; the line fits the phone; nothing new is saved |
| `wsroad` | A knight on a phone opens the Tome and reads, under the index, the workshops that teach what the next foe asks, each one teaching a topic of that foe's realm; a weak topic moves its workshop first; a chip opens its workshop; nothing new is saved |
| `rreckon` | A knight on a phone beats the Vale's strongest plain foe, wins again, and reads under Sir Corvin's challenge the odds of the duel as they stand and his purse on the button; at lower health the odds of his blows drop; the duel pays that purse; nothing new is saved |
| `campodds` | A wounded knight on a phone with a slip by the fire reads how many of the next foe's blows fell them now and after the rest, by the fight's own sums; answers the slip right; and finds the promised number true of the health they now have; nothing new is saved |
| `scoutodds` | A knight on a phone reads, over the offer to scout the next foe, its plain blows anywhere, on its weak point and once scouted, by the fight's own blade and the weak point's own multipliers; a better blade takes fewer; the line stays over the word once prepared; nothing new is saved |
| `bossweak` | A knight on a phone wins in the Vale and reads under the champion-ahead line the topic The Vector Wyrm cannot stand and their mastery of it; mastery raised, the number follows; Practise it starts a drill of that topic; with the boss next, nothing is said; nothing new is saved |
| `dbturn` | the Tome says each story can be weighed; the mode is pressed and the stories, the figure, the walk buttons, the readout and the goals step aside; the rule comes first; four panes dot y(0) and y one stretch on, run the straight line and mark the number, with no curve; the check stays shut until all four are called; a slip rings just that pane and works y through as a power of r; fixed and checked again, each curve is drawn in green with y written in and the line and the square explained; three first checks in a row find every goal and bring GROWTH WEIGHER; every button is named, it fits a phone, walking by hand comes back, and the save is unchanged |
| `dbslip` | the Tome says the slip can be found; the mode is pressed and walking by hand steps aside; the rule comes first, with the story and four lines named by number and what they say, the last y; a line that holds is told so, checked, shut and not counted; the slip after a miss is named, put right with y beside the straight line through its first stretch, counted and toasted, and a new story follows; a first find is counted apart and the fifth brings a banner; every button is named, it fits a phone, walking by hand comes back and nothing is saved |
| `rivalfell` | A knight on a phone duels Sir Corvin and falls: he gloats under the fall with the one duel he has won, the plain retry duels him again, a second fall counts two, the retry after a rest duels him again too, his challenge on the victory card greets the knight as the one who lost, and nothing new is saved; beaten at last, his yield settles the duels he won and his next challenge no longer counts them |
| `waytopic` | A knight on a phone meets each kind of wayfarer on a topic already met and reads, between the meeting and the button, the topic's name and the knight's mastery of it; the question the button asks is on that topic, the line fits a phone, and nothing new is saved |
| `gtturn` | the Tome says each slope can be weighed; the mode is pressed and the slope field, the steppers, the readout and the goals step aside; the rule comes first; four panes draw f alone and write the F tried, with no F′; the check stays shut until all four are called; a slip rings just that pane and works c·k through; fixed and checked again, each F′ is drawn in green with its number written in, and the one that fits runs along f; three first checks in a row find every goal and bring FRONT WEIGHER; every button is named, it fits a phone, fitting by hand comes back, and the save is unchanged |
| `growslip` | the Tome says the slip can be found; the mode is pressed and fitting by hand steps aside; the rule comes first; the exponential and four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and checked by its slope and by F(0), counted and toasted, with a new exponential; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, fitting by hand comes back, and nothing is saved |
| `critrun` | Real right answers with the crit roll fixed: a crit says so in the verdict with its odds, a second in a row counts the run, a plain blow or a miss starts it again; fits a phone and nothing new is saved |
| `parry` | four in a row earn nothing; five earn a parry shown beside the streak; the next miss costs no health and says it was parried; the streak starts again; the miss after lands; ten in a row hold one parry, not two; a new fight starts with none; nothing is saved |
| `sweep` | three wins with no miss each say so on the card and drop a chest drawn with a sweep's luck, none of them a plain one; the card fits a phone; a win with a miss says nothing and draws as ever; the next fight starts with no miss; nothing is saved |
| `revenge` | a fall says the foe holds the gold lost, and a second fall adds to it; the map marks that foe only; a win over another foe pays none of it; beating the foe pays it back on top, said on the card and counted in; the mark goes; a second win pays nothing more; nothing is saved |
| `satchel` | an empty satchel shows beside the streak; each right answer adds one and a miss none; the count goes on across fights; full at twenty-five, said on the scene, and no more; the next victory opens a sure chest with a rare find, said on the card; then it starts again; nothing is saved |
| `boon` | a win with no level-up offers nothing; a level-up offers two boons and fits a phone; a pick holds it; the next win spends a purse, said and counted in, then it is gone; an offer not taken waits on the next card; a find drops a sure chest; nothing is saved |
| `march` | a win says nothing of a march; the map counts each foe once; a fall, or a flight from a live fight, sets it back; the last foe of the realm makes the march, said on the card, for a sure chest with an epic find; the card fits a phone; the map stops counting it; a realm pays it once; nothing is saved |
| `comeback` | a miss to a quarter of health or less, then health back, still makes the win a comeback, said with its gold and counted in; the card fits a phone; the next fight starts without it; a miss that leaves more than a quarter is none; nothing is saved |
| `sitting` | no tally on the map before a victory; a first victory shows with the gold it paid and its streak, on a phone; a second adds its gold, bonuses and all, and the best streak stays the best; nothing is saved |
| `milestone` | a first, 4th, 6th and 21st victory drop nothing; the 5th and 25th say so on the card, on a phone, for a sure chest of a rare find at the least; the map names the next one; nothing is saved |
| `fresh` | the first victory of a sitting says so on the card, on a phone, pays its experience twice and counts it; the next pays as usual and says nothing; nothing is saved |
| `gild` | a gilded question says so with its gold, on a phone; a right answer pays it, a miss and the question asked again pay nothing, the next fresh one pays again; the card says the fight's total; a fight with none says nothing; nothing is saved |
| `oath` | the bar offers an oath before the first answer and shows it sworn, on a phone; kept, the card says so with a sure epic chest; no oath once an answer is given; a miss breaks it, said on the scene, the bar and the card, with the gold counted as paid; no oath says nothing; nothing is saved |
| `greedy` | a never-beaten foe is never greedy; a beaten one is said greedy as it arrives, named so, its purse tripled, and each question counted above it on a phone; after the sixth it flees to the map taking nothing; felled in time, the card says its purse is yours; a plain foe is not counted and never flees; nothing is saved |
| `riddle` | a campaign chest offers a riddle beside Collect, on a phone; the riddle names what it wagers and hides the find until answered; right, the find rises a rarity on the chest and the card's loot line, counted toward the topic, and is collected; a miss keeps the find, shows the answer and counts too; a legendary find offers none; collecting without it takes the find as it was; nothing is saved |
| `heroic` | a foe never beaten cannot be fought heroic; a campaign victory card offers a heroic rematch, on a phone; the plain rematch stays plain; the heroic one says so as it arrives, is named so, has its purse doubled and its blows a quarter harder; its victory says so on the card and pays about twice a plain rematch; nothing is saved |
| `newcomer` | A fresh knight wins real fights on a phone: the first card holds the heroic rematch back and says two more foes open it, the second says one more foe, the third says the rematches are now open and offers one, and a rematch after that offers it with no news line; nothing new is saved |
| `scout` | the victory card offers to scout the next foe by name, on a phone; scouting names its weak point and shows the rule before one question; a miss shows the answer and offers another; a right answer says the knight is prepared; both count toward the topic; the next fight against it says so and lands its weak point ×2; the fight after is plain; nothing is saved |
| `wayfarer` | a victory can meet a wayfarer, told on the card with its prize, on a phone; the question is on a topic of the realm already met; a right answer is said and gives just that prize; the answer counts; the meeting pays once; a miss shows the answer and gives nothing but counts; with no meeting the card shows none; nothing is saved |
| `familiar` | the streak line counts the egg toward twenty; the twentieth right answer hatches it with a banner and mends nothing; the streak line shows the familiar and fits a phone; a right answer after it mends 3%; never past full; a miss mends nothing and is not counted; nothing is saved |
| `rival` | no rival waits before the realm's strongest foe falls; then the card offers the duel by name, below the way on, on a phone; the duel is said as it starts, a tenth harder for twice the gold; won, he yields on the card and offers no duel again in that realm; nothing is saved |
| `campfire` | a miss is kept as a slip; a wounded knight is offered a camp on it, with what it mends, on a phone; one question; a miss by the fire shows the answer and keeps the slip; the next wounded victory offers it again; a right answer mends half the wounds and puts the slip behind; with no slip, or at full health, no camp; nothing is saved |
| `treasure` | a win below A finds no scrap; wins at A find the first and second, said on the card, on a phone; the third makes the map whole with X on the old realm, said on the card and on that realm's heading alone; a win elsewhere digs nothing up; a win where X marks digs up the boss's gold at any grade, says so and pays it, and the mark is gone; nothing new is saved |
| `gauntlet` | no gauntlet for a realm not all beaten; the map offers one with its purse for a realm that is; it starts at the first foe; the card says how far the run has come and leads on ahead of every other button, on a phone; the map keeps its place and goes on from there; a flight breaks it off and the map offers it from the start; the last foe pays the purse with a banner, and the map offers it no more; nothing new is saved |
| `flourish` | no flourish at the start of a fight or at seven in a row; the eighth offers one, spending 8, on a phone; spending it ends the streak and the bar says it is ready; the next right answer lands three times as hard and spends it, the streak at one; the blow after lands as ever; a miss before the blow loses it; a new fight starts without one; a practice bout offers none; nothing new is saved |
| `stance` | a campaign fight opens even, to be turned on the bar; even, blows land as ever, and once anything is answered it is set; a tap turns it bold, said, on a phone; bold, the knight's blow lands a third harder and the foe's half again as hard, and it cannot be turned then; a new fight starts even; two taps turn it guarded, halving the foe's blow and lightening the knight's by a fifth; a third tap goes back to even; a practice bout has none; nothing new is saved |
| `peddler` | the first and second victories of a sitting meet no one; the third meets a peddler with what the pack is shortest of at half the shop's price, on a phone; a tap buys it into the pack, once; the fourth meets no one; the eighth meets another with what is shortest then; a thin purse buys nothing; nothing new is saved |
| `sky` | a plain sky says nothing, lands blows as ever and pays plain gold, and the map shows no omen; a gold moon shows on its realm's heading alone, on a phone, says so as a fight starts and pays a quarter more gold, said on the card; a fair wind lands the knight's blows a fifth harder and the foe's as ever; a mist lands the foe's a fifth lighter and the knight's as ever; a practice bout is under no sky; nothing new is saved |
| `warpath` | a first victory pays plain gold and says nothing; a second pays a tenth more and says how long the path runs; leaving a won fight keeps it; fleeing a live one ends it and says so; six in a row pays half again with a banner, and a seventh no more; a fall ends it and says what it cost; nothing is saved |
| `recover` | a miss owes half its blow back and says so; landing the question like it wins it back, on the field and in the explanation; a right answer after no miss, a second miss or the working shown wins nothing back; an odd blow rounds up; full health caps it; a new fight forgets it; nothing is saved |
| `riposte` | the wind-up warns of the riposte; a right answer as it winds up lands half again as hard, on the scene, in a toast once a fight and in the explanation, while the slam still lands braced; a miss or no wind-up ripostes nothing; it stacks with a weak point; a new fight tells it again; nothing is saved |
| `coup` | a foe on its last 15% is warned of as the question is asked, beside a wind-up too; a right answer finishes it with the smallest blow, on the scene; a miss leaves it standing; above 15% there is no warning and the blow is its own; a rite is left to its pace; nothing is saved |
| `nextfight` | a campaign victory offers the next foe as its first button, with what it pays on the war path; pressing it starts that fight; below half health it warns and offers a rest that clears both once paid; the last foe on the road offers none and the map goes back to gold; nothing is saved |
| `secondwind` | a blow short of felling lands as it is; one that would fell the knight leaves them at 1 health, on the scene and in the explanation; the question after warns of a last stand, and a right answer to it strikes twice as hard, once; the next felling blow fells; a new fight brings it back; nothing is saved |
| `saga` | a button on the map opens it; a new knight sees the opening first and eight chapters held back, each saying where to read it; a plain foe's fall tells none; the first boss's first fall tells chapter 1 on the victory screen, drawn beside the boss in colour, between the rewards and the way on; a rematch tells none; the page then counts and keeps it, drawn the same, and still holds back the next; the Tome opens it too; it fits a phone; nothing is saved |
| `weakpoint` | the first foe's weak point is its own; a question on another topic carries no chip and lands no extra blow; one on the weak point shows the green chip, lands half again as hard with WEAK POINT on the scene and names the topic, once a fight; the Bestiary lists a beaten foe's weak point and not a shadow's; it fits a phone; nothing is saved |
| `again` | a miss leaves its topic and difficulty to come again and the verdict says so; the next question is a new one on that topic at that difficulty, marked; a miss on the second go queues no third and the next is drawn as usual; a landed second go is named; a right answer brings nothing back; the shown working brings the topic back and says so; a missed first meeting is left to the lesson ladder; a new fight starts clean; the daily is untouched; nothing is saved |
| `slips` | the same misconception a second time is named as a pattern in the yard and in a fight, a different one is not, walking past the trap is named once and restarts the count, numbers and brackets do not split a slip, topics and knights keep separate counts, and nothing is saved |
| `review` | the map names exactly the topics that have slipped past their review point, most slipped first and the same after a reload; the Ledger and the yard read what you know now; a tap starts a round of just those, a wrong answer keeps a topic in, each right one brings one back, and the round ends when the last is back |
| `competency` | every topic sits on the rung its effective mastery puts it, with lessons on or off, and a faded topic drops; a strand is scored over all its topics; the map node counts what is fluent and is absent for a knight who has met nothing; the map shows all seventy topics once, in curriculum order, each labelled for a screen reader; prerequisites and arrows are drawn only where a strand really builds on another; it fits a 390-pixel phone with full-size targets and each rung on one line; a tap practises a topic; the Ledger leads there; nothing is saved |
| `workshop` | the Tome opens the matrix workshop on the identity; each tap of a real button redraws the plane and the readout, where î and ĵ land, the determinant worked with negatives bracketed and the sign folded in, and the directions kept with their eigenvalues; a goal is ticked when, and only when, the matrix on screen makes it, and stays ticked through Start again; the numbers stop at −4 and 4; every button says which number it moves; Surprise me stays in range; it fits a phone; all nine goals can be made; Match the shape says how to read the dashed picture and never gives the target as numbers, numbers the axes and names the dashed arrows, sizes the view to the shapes, judges each column on its own, counts a match and sets a different, never-flat shape at once, and steps the goals aside until free play is back; nothing is saved |
| `dot` | the Tome opens the dot product workshop on u = ⟨3, 1⟩ and v = ⟨1, 2⟩; the readout works u·v = 5, both lengths, cos θ ≈ 0.707 and θ = 45°, and the gold shadow; nothing is found before anything is turned; v = u gives 10 and is not counted as a different length; a negative turns the shadow back against v; ⟨−1, 3⟩ is perpendicular with no shadow and the caption drops it; exactly opposite reads 180° and exactly along reads 0°, and all six goals are found; the steppers stop at 4, even when pressed past it; Start again keeps the finds; an arrow of length 0 is given no angle; every stepper is named; it fits a phone; nothing is saved |
| `eig` | the Tome opens the eigenvector hunt on the first matrix with v = ⟨1, 0⟩; the readout works Av = ⟨2, 1⟩ and says it is knocked about 27° off v's line; nothing is found before anything is turned; ⟨1, 1⟩ is stretched by 3 and ⟨1, −1⟩ left where it was, each ticked then, and the toast starts with a capital; sums are written with −, never + −; the third matrix flips ⟨1, −1⟩ with λ = −1 and ⟨2, −2⟩ counts as a longer eigenvector; the second matrix's two directions finish all six; the quarter-turn is 90° off and has no real eigenvectors; ⟨0, 0⟩ is never counted; the steppers stop at 2, even when pressed past it; every button is named and each matrix reads its rows; it fits a phone; nothing is saved |
| `compose` | the Tome opens Order Matters on a shear then a quarter-turn; the readout follows î and ĵ through both moves, gives the pair's columns ⟨0, 1⟩ and ⟨−1, 1⟩ and its determinant 1 × 1 = 1, and says the other order lands î on ⟨1, 1⟩, drawn dashed; nothing is found before anything is pressed and the picked moves are shown pressed; a flip twice brings every arrow back, with (−1) × (−1) = 1, and has no other order to try; flip then stretch gives det = −2 and lands the same either way round, which the caption says too; flip then swap is a single quarter-turn; two quarter-turns make a half-turn and finish all six; all ten buttons are named with the move and when; it fits a phone; nothing is saved |
| `limit` | the Tome opens the limit workshop on (x² − 1)/(x − 1) from the right at h = 1; the readout works f(2) = (4 − 1)/1 = 3/1 = 3, says 0/0 at x = 1 is no number, and asks for a smaller h; the figure draws the hole at (1, 2) and the dot on the curve; nothing is found before anything is pressed; h stops at 1 and at 0.001 even pressed past them; at h = 0.01 the working is 0.0201/0.01 = 2.01 and getting within 0.01 is found, with its toast; from the right at 0.001 it heads for 2, and from the left the negatives are bracketed, the sides agree and the limit 2 is named; sin x / x is worked to eight figures and heads for 1; \|x\| / x stays at −1 and at 1, so the limit does not exist; 1/x reaches 1000, is kept inside the picture, and falls without end from the left, finishing all six; a side watched up close is still remembered at h = 1; every button is named; it fits a phone; nothing is saved |
| `limpick` | the Tome says the limit workshop can be turned round; the workshop opens on closing in by hand, and switching to which limit puts away the formulas, the sides, the figure, the h buttons, the readout and the goals and states the rule first; the ratio and where x heads are shown, with four numbers and No limit across the row, each named by what it says; two wrong picks are each named as their slip and checked, shut and told as not the limit, and not counted; the right pick works the ratio through, counts (not as a first try after a miss), toasts and deals a new ratio; a first try counts as one, and the fifth brings HOLE FINDER; where nothing cancels No limit is right and the readout says f runs off without end; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `gapread` | the Tome says the limit workshop's graph can be read; switching to read the graph puts away closing in by hand and states the rule first; the graph is drawn in five pieces with its dots and open circles and no limit given away, and the check stays shut until all four points are called; a slip rings just that point and works both its sides and f there, finds nothing, and changing the call clears the ring; fixed and checked again, each limit is ringed or marked as none, the calls shut, and a fix is found with a toast; three first checks in a row explain a dot off its line, running off with its dashed line, and a jump with a dot, find every goal and bring GAP READER; every button is named, the drawing is named for a screen reader, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `limslip` | the Tome says the limit workshop's slip can be found; switching to find the slip puts away closing in by hand, states the rule first and shows the ratio and four numbered lines, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named, put right and checked against the factors, counted and toasted, and a new ratio follows; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, closing in by hand comes back, and nothing is saved |
| `descent` | the Tome opens the downhill workshop at (−2, 1) with η = 0.1; the readout works f = (−3)² + 2·2² = 17, ∇f = ⟨−6, 8⟩ and the step to (−1.4, 0.2), and the figure draws the valley, the walk and a dashed next step; nothing is found before anything is pressed; five steps of 0.1 still leave f above 0.5, with its toast; picking a step size starts again; one step of 0.25 lands on y = −1 and seven reach f ≈ 0.0005, and at (1, −1) it says nothing is uphill and the Step button stops; 0.4 zigzags across the floor while f falls from 17 to 3.24; 0.55 climbs on its second step and passes 100 on its seventh, finishing all six; a walk past f = 1000 is stopped and Start again begins it afresh; every step size is named; it fits a phone; nothing is saved |
| `span` | the Tome opens the span workshop on ⟨2, 1⟩ and ⟨1, 2⟩ with a = b = 1; the readout works a·u + b·v = ⟨3, 3⟩, says ⟨1, 2⟩ is still to go and that the pair spans the plane, and the figure walks a·u, then b·v from its tip, with a ring on the target; nothing is found before anything is pressed; one more of v lands on ⟨4, 5⟩, with its toast; the second pair's target takes −2 of v, bracketed, and b stops at −2; with î and ĵ the amounts −2 and 1 are named as the coordinates; the fourth pair works out to (a + 2b)·u, says its target is off the line, makes ⟨0, 0⟩ from −2 and 1, draws the dashed line and no zero-length arrows, and at a = b = 0 remembers the other way to ⟨0, 0⟩, finishing all six; every button is named; it fits a phone; nothing is saved |
| `elim` | the Tome opens the elimination workshop on x + 2y = 5 and 3x + 4y = 11, working on row 2; the readout lists both equations and says the lines cross at (1, 2), and the figure draws both lines with the crossing ringed; nothing is found before anything is pressed; multiplying by 1 and a divide that would leave fractions are not offered; k skips 0 and stops at −3; R2 − 3·R1 is worked entry by entry, says x is gone and to divide by (−2), and is drawn, with its toast; dividing by −2 leaves y = 2 and says the line has not moved; R1 − 2·R2 leaves x = 1 and the system solved; Undo and Start again put rows back; the second system is solved with a swap, an add with a bracketed negative, a divide and an add; the third reads 0 = 2, draws only row 1 and says why; the fourth reads 0 = 0, finishing all six; every button is named; it fits a phone; nothing is saved |
| `undo` | the Tome opens the undo workshop on the shear with B = I; the readout says where A sends î and ĵ, works B on each number by number and says which is home; the caption names the colours and nothing is found before anything is turned; raising B's bottom-right leaves î home and ĵ away, found with its toast; B with rows 1, −1 and 0, 1 brings both home with bracketed negatives and is named A⁻¹; a new A puts B back to I; the quarter-turn and the tilt are undone, and the flip is its own undo; the squash works det A = 0, names ⟨2, −1⟩ landing on ⟨0, 0⟩ and says nothing undoes it, finishing all six; the steppers stop at 2 and −2; every button is named; it fits a phone; nothing is saved |
| `fit` | the Tome opens the best fit workshop on the line-up with y = 0.5x; the readout names the line, works each miss with bracketed negatives, adds the misses and their squares and gives the total one step either way; the figure draws a ring per point, the line and an arrow per miss; y = x misses every point by 1 and y = x + 1 runs through them all; on the scatter y = 0.5x + 2 is the least-squares line through (0, 2), and y = x + 2 has misses adding to 0 yet is beaten; with the far point y = −1 pays 25 against the best line's 10, and y = x is best and tilted by the far point, finishing all six; the steppers stop at their ends; every button is named; it fits a phone; nothing is saved |
| `newton` | the Tome opens the Newton's method workshop on x² − 2 at x₀ = 1 with no steps; the readout names f, f′ and the step rule and says where the first tangent meets the axis; one step is worked from f and f′, reads 1 step and jumps past √2, which it says and explains; three steps reach √2 to four places, writing ≈ for rounded numbers; x₀ = 0 has a flat tangent, no next step and the step button off; on x³ − 2x + 2 the steps from 0 go round 0 and 1 for ever, and from −1.5 they reach its root; on x² − 4x + 3, x₀ = 3 is a root already and does not count, then the roots 1 and 3 are both run down, finishing all six; the steppers stop at their ends; every button is named; it fits a phone; nothing is saved |
| `chainrule` | the Tome opens the chain rule workshop on (3x − 1)² at x = 1; the readout names both links, works u = 2 and y = 4, says u moves 3 times as fast as x and y 4 times as fast as u, multiplies them to 12 and checks it with a nudge from 0.999 to 1.001; at x = 0, y moves the other way, with negatives bracketed; the slip f′(x) × g′(x) is caught out by the nudge and its line cuts across the tangent, and at x = 0.5 it is right only by luck, which it says; on (x² − 1)³, g′(0) = 0 and f′ at x = 1 each stop y, and at x = 2 y moves 108 times as fast as x, finishing all six; the stepper stops at both ends; every button is named; it fits a phone; nothing is saved |
| `castles` | the Tome opens the two castles workshop on Drift with all 100 knights in Castle A; the readout states the rule, writes it as a matrix and says the steady split has 75 in A; the figure draws the steady line and a point per night; one night is worked as what A keeps and gains, and the gap shrinks by 0.6; seven nights list the split and bring A within 1 of 75, writing about for rounded numbers; from 75 nothing changes and the readout names the eigenvector with λ = 1; from 55 it closes in from below; Even reaches 50 in one night with the nights kept from before; Swap flips 55 and 45, and from 50 changes nothing, finishing all six; the steppers stop at their ends; every button is named; it fits a phone; nothing is saved |
| `optim` | the Tome opens the biggest build workshop on the wall paddock at x = 4; the readout states the build, writes A = x(40 − 2x), works 128 m² and half a metre either way, and reads the slope 24; at 5 m it holds 150 m² and says one more width does too, but one width alone is not both; at 10 m the tangent is flat, the figure moves it there, and 200 m² is the most; past it the slope is below 0; at 15 m the second 150 m² width is found; the open paddock starts at its own x and its best is a 10 by 10 square; the box is worked from its base and depth, its slope factors, a 2 cm cut holds 128 cm³, and at 6 cm the flat tangent holds nothing, finishing all six; the stepper stops at its ends; every button is named, the stepper with its unit; it fits a phone; nothing is saved |
| `cistern` | the Tome opens the cistern workshop on the fading spring at hour 1; the readout says the total is the area under the flow with F′ = f, works F(1) = 5, reads the flow and shows a tenth of an hour adding a strip close to f tall; the figure draws both curves, shades to the hour and puts the tangent there; at hour 3 the flow is 0 and 9 barrels is the most; past it the cistern drains while still holding water; at hour 6 it is empty and the area below the axis cancels the 9 barrels above; the steady spring starts at its own hour, fills a rectangle, holds 10 barrels at 2.5 hours and its strip is exactly f tall; the tidal sluice is worked term by term, turns at hour 1 and runs dry at hour 3, finishing all six; the stepper stops at its ends; every button is named; it fits a phone; nothing is saved |
| `hopital` | the Tome opens the L'Hôpital workshop on the square with h = 0.5; the readout says it gives 0/0 at x = 1, finds the slopes 2 and 1 and their ratio, reads the top, bottom and ratio at x = 1.5 and says the curves still bend away; the figure draws both curves and marks their heights; at h = 0.01 the ratio is 2.01, all but the ratio of the slopes, and from the left 1.99; the cube heads for 12/4 = 3 and sin x / x for 1; the last ratio is not 0/0, its readout calls the rule's 4 wrong, and closing in shows it heading for 2, finishing all five; the stepper stops at its ends; every button is named; it fits a phone; nothing is saved |
| `handson` | a fight whose summary shows L'Hôpital's rule and the chain rule falling offers their two workshops by the Tome's names, the biggest fall first, and skips a fall no workshop fits; two topics one workshop fits share a button, and no more than two are offered; a rise or a fall with no workshop offers nothing and no heading; a tap opens the L'Hôpital workshop and its back button returns to the summary as it was; it fits a phone; nothing is saved |
| `product` | the Tome opens the product rule workshop on the line field with h = 1; the readout names the field 3 × 5 = 15 at x = 2, the strips 5 and 6 and the corner 2, where the strips head, 5 + 6 = 11, and says the corner still counts; the drawing has four pieces to one scale, the strips against the field; at h = 0.001 the rate is 11.002 and f′ × g′ = 2 is named as only the corner; the square's equal strips and the mixed field's corner outgrowing its top strip are found, closing in on each finishes the hunt; the stepper stops at both ends, every button and the drawing are named, it fits a phone and saves nothing |
| `ladder` | the Tome opens the ladder workshop on the 5 m ladder with the foot 4.5 m out; the readout finds the top about 2.1794 m up by Pythagoras, differentiates x² + y² = 25 in time, works y′ ≈ −2.0647 m/s, says the top is faster than the foot by x/y, and checks it over the next 0.01 s; the speed bars stand in that ratio; at 3 m the 3-4-5 ladder's top falls at 0.75 m/s, slower than the foot, at 4.8 m it races at more than three times the foot, and the 10 m ladder at 9.5 m shows the check beating y′, which finishes the hunt; the stepper stops at both ends, every button and the drawing are named, it fits a phone and saves nothing |
| `null` | the Tome opens the null space workshop on the flat matrix with v = ⟨1, 1⟩; the readout works Av = ⟨3, 6⟩ row by row, says v is not crushed, names the gold column-space line through ⟨1, 2⟩ and counts rank 1 plus nullity 1; ⟨2, −1⟩ is crushed and the red null-space line appears, ⟨−2, 1⟩ is a second crushed arrow on it, the steep matrix crushes ⟨1, 2⟩, and ⟨0, 0⟩ is crushed by every matrix; the full-rank matrix has no gold line, works det A = 1, says nullity 0, and steers ⟨1, −1⟩ onto ⟨1, 0⟩, which finishes the hunt; the steppers stop at their ends, every button and the drawing are named, it fits a phone and saves nothing |
| `gram` | the Tome opens the Gram–Schmidt workshop on the tilted pair with nothing taken away; the readout works w = ⟨3, 4⟩, w · u₁ = 10 and \|w\| = 5; two copies of u₁ taken away leave w = ⟨−1, 2⟩ at a right angle to u₁, drawn that way with its dashed copy from 2u₁ to u₂, the shortest w, and the readout names that c as the shadow 10/5; half a copy more leans w back; the half pair needs half a copy, 5/10, and the square pair needs nothing, which finishes the hunt; the stepper stops at both ends, every button and the drawing are named, it fits a phone and saves nothing |
| `geo` | the Tome opens the geometric series workshop on the halves with one term, 1 short of the endless sum 2; eight terms add up to S₈ ≈ 1.9922, within 0.01, and the staircase all but reaches the gold line; the thirds close in on 3 after six terms; the swinging series writes real minus signs, starts over its sum 2/3 and drops below it with a red bar going back; the doubling series has no gold line, passes 1000 at S₁₀ = 1023, and says why a/(1 − r) = −1 is not its sum, which finishes the hunt; the stepper stops at 1 and 12 terms, every button and the drawing are named, it fits a phone and saves nothing |
| `bend` | the Tome opens the bend workshop on the S-curve x³ − 3x at x = −2, with f′ = 9, f″ = −12 and the curve bending down below a red tangent; x = −1 is the hilltop, a flat tangent with f″ = −6; at x = 0 the slope bottoms out at −3 and f″ changes sign either side, so the bend flips from cap to cup under a gold tangent; x = 1 is the valley floor under a green one; the shifted curve x³/3 − x² flips at x = 1; on x⁴/4, x = 0 has f″ = 0 but bends up both sides, so it is no inflection point and is a valley floor all the same, which finishes the hunt; the stepper stops at −2 and 2, every button and the drawing are named, it fits a phone and saves nothing |
| `avg` | the Tome opens the water level workshop on the bowl x² over [0, 3] at level 0, with the area 9 worked and the curve above the level the whole way; at 2 the curve sticks up by about 4.8856 and the gaps take about 1.8856, 3 apart, so raise it; at 3 both are about 3.4641, the average value (1/3) × 9 = 3, and the middle of the ends, 9/2, is not it; at 7/2 the gaps win by 3/2; the ramp 2x + 1 levels at 5, the middle of its ends; x³ on [0, 2] at 2; the narrow bowl at 4/3 in steps of a third, which finishes the hunt; the stepper stops at 0 and the top of the curve, every button and the drawing are named, it fits a phone and saves nothing |
| `tail` | the Tome opens the endless area workshop on 1/x² at b = 1 with no area and the gold limit 1 showing; each press doubles b, and each doubling adds half what the one before added, so at 64 the area is not yet within 0.01 of 1 and at 128 it is; under 1/x³ each doubling adds a quarter as much and b = 8 is enough for 1/2; under 1/x every doubling adds ln 2, there is no limit line, and the area passes 5 at b = 256; under 1/√x each adds √2 times the last and 2√64 − 2 = 14 finishes the hunt; the stepper stops at 1 and 1024, every button and the drawing are named, it fits a phone and saves nothing |
| `lathe` | the Tome opens the lathe workshop on the cone x over [0, 3] cut into 4 disks, adding up to about 8.8594 times π against the exact 9π, 1.56% short, with the cone formula named; 8 disks bring it within 1%; the bowl √x is exactly 8π with 4 disks and with 1, because x is a straight line, and is half its cylinder; the ball needs 8 disks and lands on (4/3)πr³; the horn x²/2 is 1.3% off with 8 and within 1% with 16, which finishes the hunt; one disk is drawn per slice, the stepper stops at 1 and 64, every button and the drawing are named, it fits a phone and saves nothing |
| `swap` | the Tome opens the swap workshop on ∫ 2x cos(x²) dx with no u picked, no answer drawn and nothing found; taking u to be the whole integrand works out its du and says why it fails, which finds the goal for a u that does not help; u = x² gives du = 2x dx, swaps the integral into ∫ cos u du, puts x back as sin(x²) + C and checks by differentiating, with the answer drawn in gold; a new integral clears the u; u = x changes nothing; u = x³ + 1, u = x² with a constant divided out, and u = ln x after u = 1/x brings the problem back, each finish their integral, the last finishing the hunt; every button is named and the pressed ones say so, it fits a phone and saves nothing |
| `implicit` | the Tome opens the implicit slope workshop on the circle at (4, 3) with nothing found; the readout differentiates both sides, solves y′ = −x/y, works y′ = −4/3, checks it with a nudge and shows the tangent meeting the radius at a right angle; two steps on, (0, 5) has a flat tangent and no radius line; back at (5, 0) the formula divides by 0 and the tangent stands straight up; the point wraps round the curve; the ellipse is flat at its top; the tilted curve takes the product rule and climbs at (−2, 3), finishing the hunt; every button is named and the pressed one says so, it fits a phone and saves nothing |
| `parts` | the Tome opens the parts workshop on ∫ x eˣ dx with no split picked, no answer drawn and nothing found; u = eˣ works du and v, writes uv − ∫ v du and says the power of x went up, finding the goal for a split that makes things worse; u = x leaves ∫ eˣ dx, puts it together as x eˣ − eˣ + C and checks it by the product rule, with the answer drawn in gold; a new integral clears the split; a dv that is the whole integrand never starts; ∫ x cos x dx, ∫ ln x dx with its hidden dv = dx, and ∫ x ln x dx each take their right split, the last finishing the hunt; every button is named and the pressed one says so, it fits a phone and saves nothing |
| `detect` | the Tome opens the eigenvalue detective on the first matrix at λ = −2 with nothing found and the point gold; λ = 0 reads det A off the curve; λ = 2 is an eigenvalue, with the crushed arrow ⟨1, −2⟩ multiplied out, the other eigenvalue 5 found from the trace, and the point turned green; a new matrix starts back at λ = −2 and picking it finds nothing; the triangular matrix's −1 flips its arrow and sits on the diagonal; the repeated matrix's 3 counts twice; the turning matrix bottoms out 1 above the axis, finishing the hunt; the stepper stops at both ends, every button is named and the pressed one says so, it fits a phone and saves nothing |
| `hill` | the Tome opens the hillwalker workshop on the round bowl facing east, where the slope is just ∂f/∂x = 6, with nothing found; a turn faces ⟨4/5, 3/5⟩, worked as 48/5 = 9.6, checked with a nudge and read as cos θ = 24/25; facing ⟨3/5, 4/5⟩ is all of ‖∇f‖, the steepest climb, with a toast; a right angle walks the contour and straight against ∇f is the steepest drop, the arrow taking a different colour for each; due south is −∂f/∂y; the oval bowl starts back at east with nothing new found, and its steepest climb is not straight away from the bottom; on the saddle a clockwise turn wraps round past east, and a level heading through the pass finishes all five; twelve turns come back round and neither turn button is ever off; every button is named, the map is described, it fits a phone, and nothing is saved |
| `cof` | the Tome opens the cofactor workshop on the first matrix with no line picked and nothing found, its six line buttons three to a row; row 1 works two minors, skips its 0 and adds to −25, the grid outlining row 1 and striking out the 0; column 2 needs only one minor and agrees with row 1, finding two goals with one toast; row 2's signs go − + −; the triangular matrix starts with no line pressed and nothing new found, and its first column leaves the diagonal 3 × 2 × (−1) = −6; the flattened matrix comes out 0, finishing all five; every button is named, the grid is described, it fits a phone, and nothing is saved |
| `cover` | the Tome opens the cover-up workshop on (5x + 1)/((x − 1)(x + 2)) at x = 3 with nothing kept or found; keeping x = 3 and x = 2 solves for A = 2 and B = 3 together, draws the pieces, integrates them and checks the split at x = 2; x = 1 covers up A and x = −2 covers up B, the upright line turning red where f is not defined and nothing counting until it is kept; the three-factor fraction falls to x = 1, 0 and −2 with no solving; the repeated factor gives B = 2 at x = −1, says why A cannot be covered up, and finds A at x = 0, finishing all five; the keep button names its x and switches off once kept, the stepper stops at −4 and 4, every button is named, it fits a phone, and nothing is saved |
| `slice` | the Tome opens the slice workshop on xy over 0 to 2 by 0 to 3, holding x = 0.5 with nothing found; x = 0 is a slice with no area and nothing swept or shaded; sweeping on to x = 2 adds the slices to 9 and switches the forward button off; holding y instead starts the slice again, renames the step buttons, and sweeping to y = 3 gives the same 9; on x² every slice across y has area 9, found once a second slice is looked at, while across x they grow; on x + y the slice at x = 1 is the average one, finishing all five; the stepper stops at 0, every button is named, it fits a phone, and nothing is saved |
| `tracer` | the Tome opens the slope tracer workshop on sin x at 0, slope 1 with one dot and nothing found; π/2 has a flat tangent at the top of a hump; π falls as steeply as sin x ever does and switches the forward button off; stepping back to −π marks all nine stops and the dots trace cos x, drawn dashed; cos x falls fastest at π/2; three slopes of eˣ land on eˣ; ln x has slope 2 at 0.5, finishing all six; every button is named, it fits a phone, and nothing is saved |
| `arrow` | the Tome opens the arrow workshop on u = ⟨3, 4⟩ at k = 1, length 5 by Pythagoras with its unit vector and nothing found; adding v at the tip lands flat on the x-axis, draws v in gold and shows the lengths do not add; k = 2 doubles the length and switches the forward button off; k = 0 leaves the zero vector, drawn as a dot; k = −1 turns it round; on ⟨1.2, 1.6⟩ k = ½ is a unit vector and adding v cancels it; on ⟨1, 1⟩ u + v has length 2, finishing all six; the stepper stops at −2, every button is named, it fits a phone, and nothing is saved |
| `horizon` | the Tome opens the horizon workshop on (3x² + 5x)/(x² + 2) at x = 100, worked in full with its biggest terms and their ratio 3, with nothing found; two presses reach x = 10,000 and within 0.001 of 3; a bigger power below heads for 0 by its ratio 2/x; a bigger power on top runs past 1,000, marked at the chart's edge with no limit line; the slow starter is below 0 at x = 10, where the rest still outweighs the biggest term, then settles within 0.001 of 3, finishing all five; the stepper stops at 1 and a million, every button is named, it fits a phone, and nothing is saved |
| `cross` | the Tome opens the cross product workshop on u = ⟨2, 0, 0⟩, v = ⟨1, 1, 1⟩, every part worked from the other two slots, checked square to both, its length √8 read as an area, with nothing found; v laid in the floor sends u × v straight up, and stretched gives an area of 6; on the tilted u, v turned to −u crosses to the zero vector, drawn as a dot; the target set's general form leads v onto ⟨2, 2, 1⟩; swapping puts v first in every part and turns the arrow round, finishing all five; picking again puts u first, the steppers stop at ±3, every button is named, it fits a phone, and nothing is saved |
| `quot` | the Tome opens the quotient rule workshop on x²/(x + 1) at x = 1, the rule worked with every value to 3/4 and checked by a nudge, with nothing found; swapping the top gives −0.75 and forgetting the square gives 1.5, and the nudge catches both; x = 0 has a flat tangent and x = −1 a gap with no point and no slope; on x/(x² + 1) the top of the bump is at x = 1 and the forgotten square is right by luck at x = 0; on 1/(x² + 1) the reciprocal rule shows and y rises at x = −1, finishing all seven; the stepper stops at ±3, every button is named, it fits a phone, and nothing is saved |
| `anti` | the Tome opens the antiderivative workshop on 6x² with the guess F = x, its slope 1 worked by the power rule and the power called off, both curves drawn, with nothing found; power 3 gives half of f, c = 2 lands on f, c = 6 is three times f with the divide-first sentence, and + 1 shows the + C; 2x^(3/2) undoes 3√x with its fraction kept, −x⁻¹ undoes 1/x² with its brackets kept, and power 0 on 1/x meets the gap in the power rule, finishing all six; the steppers stop at both ends, every button is named, it fits a phone, and nothing is saved |
| `transpose` | the Tome opens the transpose workshop on a wide 2×3 matrix with an empty 3×2 Aᵀ whose slots stay off until an entry is held; 2 copied to its own spot is turned away with the reason and the slip named, then lands in row 2, column 1; 1 on the diagonal stays put; a full first column reads as A's first row; filled, the shape has turned; the square one swaps −1 and 5; on the symmetric one an entry copied straight fits anyway and Aᵀ = A, finishing all six; a held entry can be put back, every cell is named, it fits a phone, and nothing is saved |
| `diag` | the Tome opens the diagonal workshop on the symmetric matrix with P = I and neither column an eigenvector; (1, 1) clears only its own column of P⁻¹AP; adding (1, −1) makes it diagonal with D = 3 then 1 and the eigenvectors at a right angle; two copies of one arrow leave no inverse; swapped, D reads 1 then 3; the lopsided matrix diagonalises with (1, 1) and (1, −2); the shear's one eigenvector (1, 0) is all it has, finishing all six; every button is named, it fits a phone, and nothing is saved |
| `trigint` | the Tome opens the trig integral workshop on cos 2x with the guess sin 2x, whose slope is twice f; a cosine is the wrong wave; c = 2 is the slip of multiplying by the 2 inside; c = 1/2 lands on f and c = −1/2 shows a minus staying in F′; −(1/3) cos 3x undoes sin 3x once the minus of cos is explained; 2 sin 3x undoes 6 cos 3x; −2 cos(x/2) undoes sin(x/2), finishing all seven; the stepper stops at its ends, every button is named, it fits a phone, and nothing is saved |
| `tanplane` | the Tome opens the tangent plane workshop on the bowl z = x² + y² at (1, 2) with the flat plane z = 0; slopes 2 and 4 at height 0 are tilted right but lifted off the point; height 5 makes the tangent plane z = 5 + 2(x − 1) + 4(y − 2); a wrong x slope leaves one slice cutting across, and the slopes swapped are caught; the saddle, the lopsided bowl and the dome are touched, finishing all seven; the steppers stop at ±6, every button is named, it fits a phone, and nothing is saved |
| `invslope` | the Tome opens the inverse slope workshop on arcsin at u = 0.6, where x = arcsin 0.6, f′(x) = √(1 − 0.6²) = 0.8 and the slope flips to 1.25, checked by a nudge; forgetting to flip and flipping at u are both caught; at u = 0 forgetting to flip is right by luck; at u = 1 the tangent stands straight up; arccos falls most gently at 0, where flipping at u divides by sin 0; arctan has slope 1/2 at u = 1; all seven goals; the stepper stops at its ends; every button named; fits a phone; nothing saved |
| `logdiff` | the Tome opens the log slope workshop on xˣ at x = 1.5, where ln y = x·ln x, y′/y = ln x + 1 ≈ 1.405 and y′ = 1.837 × 1.405 ≈ 2.582, checked by a nudge; the power rule and the exponent rule are each caught missing one part, and the two parts add to the slope; at x = 1/e the tangent is flat; at x = 1 the power rule is right by luck; x²ˣ has slope 2 at x = 1; x^(1/x) peaks at x = e; all seven goals; the stepper stops at its ends; every button named; fits a phone; nothing saved |
| `pathchain` | the Tome opens the path chain workshop on z = xy along x = t², y = t at t = 1, where the x part 1 × 2 and the y part 1 × 1 add to dz/dt = 3, checked by a nudge, with bars in the same proportion; keeping only one part and forgetting the speeds are each caught; at t = 0.5 forgetting the speeds is right by luck; on the circle the parts cancel at π/4; along x = t, y = 2 − t the top is at 4/3 and the y part wins at 5/3; all seven goals; the stepper stops at its ends; every button named; fits a phone; nothing saved |
| `expint` | the Tome opens the growth integral workshop on e^(2x) with F = e^(2x), twice too steep and drawn blue across 88 slope dashes; a 2 in front is caught as the multiply slip; a 1/2 in front fits, turns green and names ∫ e^(2x) dx = (1/2)·e^(2x) + C; a lift of 1/2 keeps every slope and passes through (0, 1); raising the exponent as the power rule would is caught; e^(−2x) needs −1/2 and e^(x/2) needs 2; all seven goals; both steppers stop at their ends; every button named; fits a phone; nothing saved |
| `eulerwalk` | the Tome opens the Euler step workshop on y′ = y with h = 1 and one dot; one step works 1 + 1 × 1 = 2 and sets it short of e by 0.7183; halving the step works 9/4 and lays both misses side by side; steps of 1/8 reach 2.5658 with the early steps left to the figure; on y′ = −2y a step of 1 jumps to −1 and swings back, 1/2 lands on 0 and stays, 1/4 keeps half of y each step; y′ = x falls short of 2 by exactly h; y′ = y² takes one step from 1/2 to 3/4, short of the separated 1 by exactly 1/4, and steps of 1/8 come within 0.07; all nine goals, starting over, the ends, every button named, a phone's width, and nothing saved |
| `doubling` | the Tome opens the doubling workshop on ×2 every 2 days with one dot; a whole stretch works 6 and meets the straight line; half a stretch works 3 × 2^(1/2) ≈ 4.2426 under the line's 9/2 with the note that √2 is not 1.5, and a second half lands on 6; walked to day 8 the curve is at 48 against the line's 15 with the early moves left to the figure; the halving reaches the line's 0 at hour 6 with y still 4 and runs past it below zero; half of ×4 is ×2; all six goals, starting over, the edge of the figure, every button named, a phone's width, and nothing saved |
| `meanvalue` | the Tome opens the chord workshop on x² at x = 1, with the chord's slope (16 − 0)/(4 − 0) = 4 worked and the tangent's 2 too shallow, so c lies to the right; at 2 the tangent matches, half way as on every parabola, and at 2.05 it is steeper; a quarter step stops short of the end; on x³ the middle 1.5 gives 6.75, short of 9, and a step from 1.7 to 1.75 crosses c = √3 ≈ 1.7321; on 4/x the chord runs downhill at −1 and c is 2, short of the middle; all six goals, starting over, the ends, every button and the drawing named, a phone's width, and nothing saved |
| `chordpick` | the Tome says the chord workshop can be turned round; the mode is pressed and the curves, the figure, the move buttons, the readout and the goals step aside; the rule comes first; a curve on an interval is shown with its chord drawn and no tangent, and four numbers offered, each named; a wrong pick is named as its slip, checked by putting it into f′, shut and told as not c, and not counted; the right pick is worked from the chord's slope, counted but not as a first try, toasted, and deals a new question; a missed pick between a and b has its tangent drawn, and it goes with the question; a first try is counted as one; the fifth brings CHORD FINDER; every button and the figure are named, it fits a phone with the four two by two, the hand-worked walk comes back with the four put away, and the save is unchanged |
| `chordturn` | the Tome says each c can be placed; the mode is pressed and walking by hand steps aside; the task and the rule come first, with four lettered panes each writing its curve, drawing its chord and its middle and marking a, the middle and b, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works both slopes through; changing it clears its ring, and the fix is explained with a parabola, a curve that bends down and a falling chord, draws each tangent at c parallel to its chord, writes c in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, walking by hand comes back, and nothing is saved |
| `cdslip` | the Tome says the slip can be found; the mode is pressed and walking by hand steps aside; the rule comes first, with the curve and its interval and four lines named by number and what they say, the last c; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with c at the middle, counted but not as a first try, with a toast and a new curve; a first find is counted as one; the fifth find brings CHORD MENDER; every button is named; nothing runs off a phone; walking by hand comes back and the lines go; nothing is saved |
| `tanline` | the Tome opens the tangent line workshop on √x at a = 4, with L(x) = 2 + (1/4)(x − 4) worked and the two touching; at 4.1 the estimate 2.025 is too high by about 0.0002, within 0.001; from 6 halving to 5 cuts the miss from 0.0505 to 0.0139, about a quarter; at 8 it drifts past 0.1; left of 4 it still overshoots, and x stops at 1 and 9; on 1/x near 1 the tangent falls short; on sin x near 0 halving from 0.8 to 0.4 cuts the miss to about an eighth; all six goals and the banner, starting over, every button and the drawing named, a phone's width, and nothing saved |
| `estpick` | the Tome says the tangent line workshop can be turned round; the workshop opens on stepping x by hand, and switching to which estimate puts away the curves, the figure, the step buttons, the readout and the goals and states the rule first; the curve, a and x are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked at x = a or one step across, shut and told as not the estimate, and not counted; the right pick works f(a) + f′(a)(x − a) through beside the true value, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings TANGENT TRACKER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `tanturn` | the Tome says the estimate can be called too high or too low; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four lettered curves, no tangent drawn and the check shut until all four are called; a set of calls with a slip rings only that curve and works its L(x), f(x) and f″, giving no tangent away; changing it clears its ring, and the fix is explained with a line and every gap, draws each tangent and its gap, shuts the calls and is not a first check; one curve on both sides of a change of bend and a left side that does not flip it are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `estslip` | the Tome says the slip can be found; the mode is pressed and stepping by hand steps aside; the rule comes first, with the estimate asked for and four lines named by number and what they say, the last L(x); a line that holds is told so, checked, shut and not counted; the slip after a miss is named, put right with L(x) just over the true root, counted and toasted, and a new estimate follows; a first find is counted apart and the fifth brings a banner; every button is named, it fits a phone, stepping by hand comes back and nothing is saved |
| `arclen` | the Tome opens the arc length workshop on the line, one chord measured √(4² + 3²) = 5 beside the runs alone, 4; two chords still exactly 5; on the cubic one chord short of 17/12 by about 0.0601, four chords each worked, doubling from 2 to 4 cutting the gap from 0.01656 to 0.00421, about a quarter, and 16 chords within 0.001; the chords stop at 32, halving drops the note and starting over goes back to one; on the quarter circle 16 chords give 1.5685 and doubling cuts the gap only to about a third; all six goals and the banner, every button and the drawing named, a phone's width, and nothing saved |
| `arcpick` | the Tome says the arc length workshop can be turned round; the workshop opens on laying chords by hand, and switching to which integral puts away the curves, the figure, the chord buttons, the readout and the goals and states the rule first; a curve and where it runs are shown and four integrals offered, each named by its integral; two wrong picks are each named as their slip and checked at one x, where the slope gives a tiny step's length, shut and told as not the length, and not counted; the right pick works 1 + f′² through, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings CURVE MEASURER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `arcturn` | the Tome says each claim can be called; the mode is pressed and the curves, the figure, the chord buttons, the readout and the goals step aside; the rule comes first; four panes write the curve, its stretch and the claim, and draw only the curve; the check stays shut until all four are called; a slip rings just that pane and weighs the two integrands at the middle of the stretch; fixed and checked again, √(1 + f′²) and the claim's integrand are drawn, the claim's line on, below, above and below as called, and both lengths written in; three first checks in a row find every goal and bring ARC MEASURER; every button is named, it fits a phone, laying chords by hand comes back, and the save is unchanged |
| `arcslip` | the Tome says the slip can be found; the mode is pressed and laying chords by hand steps aside; the rule comes first, then a curve and its ends, and four numbered lines setting up its length, each named by its number and what it says; a line that holds is told so, shut and not counted; the slip is named and put right with the length, counted, toasted, and a new curve dealt with all four lines open; a first find is counted apart; the fifth brings ARC MENDER; every button is named, it fits a phone, laying chords by hand comes back and nothing is saved |
| `strike` | a right answer to d/dx(6x² + 3x) on a phone opens the strike lined up, with the bare x's hidden power of 1 faint, fitting the phone with Continue ready; the why is shut until tapped; the caption comes as the beat starts; the 2 strikes the 6 and 12x pops out; a second tap finishes a beat at once; the final blow rallies 12x + 3, glows and flies off, its why the whole working, and it plays again from the top; a miss ends with the foe turning the blow; with motion off the four beats are still frames with every caption and why; a slope at a point plays as Strike and Disguise, x cloaked as the number, the terms fused to numbers and their sum thrown as the answer; a chain rule riddle plays as Chain Links with the inside glowing, the power coming down to the front, the inside struck to its slope and clasped on, and the clasp landing the answer; a product rule riddle plays as Twin Blades with f and g in their own colours, split in two and still fitting the phone, blade one striking f and blade two striking g, the two blows added into the answer; a quotient plays as the Shield with its top drawn over the shield, the minus in red, the shield squared, the x's cancelling and the blow landing the answer; a trig slope plays as the Wheel Turn, cos turning to −sin with a red minus, the inside struck and clasped in front; e to a power plays as the Mirror Ward, unchanged in the mirror then its power struck and clasped in front, and ln unwraps to one over its inside, the slope goes on top and the k cancels to 1/x; a 2×2 determinant plays as Crossed Blades, the gold slash down the main diagonal, the red slash up the other with its product bracketed, both drawn one at a time over the matrix, and the cleave leaving the determinant; a matrix times a vector plays as the Cavalry Charge, the top row glowing and riding the vector into the answer's top slot, its clash landing the entry, then the bottom row, then the column flying; a matrix times a matrix charges in seven beats, the top left landing after its clash and each later cell lighting its own row and column as it lands; ∫ 6x² dx plays as the Forge, the hammer lifting the power to 3, the quench setting 3 below, the cleave leaving 2x³ and the + C settling on; ∫₀³ (8x − 2) dx plays as Forge and Siege, the bracket forged, the top bound landing 30, the bottom taking away 0 in red and the cleave leaving 30; ∫ 2x(x² + 3)² dx plays as Disguise and Forge, the inside cloaked as u, 2x dx checked off as du, u³ over 3 forged, the cloak falling and the + C settling on; ∫ sin(2x) dx plays as the Wheel Turn backwards, sin turning back to −cos and the 2 going below before the + C, and ∫ e³ˣ dx as the Mirror Ward backwards, e³ˣ coming back as itself and the 3 going below; a trace plays as the Torch Line, the top left torch lit, then the bottom right, rallying into the trace; a dot product plays as Paired Duels, first with first, second with second, the products rallying into one number; a vector sum plays as the March, the first slots landing before the second; a length plays as Squared Shields, each slot squared, the squares rallied under a root and the root leaving the length; a transpose plays as the Mirror Ward, the entries off the diagonal swinging across it; a right angle riddle plays as the Shield Wall, duels then the lock on 0 or ≠ 0; a unit vector plays as the Temper, measured then set over its length; a 3×3 determinant plays as the Fallen Guard, each top row guard falling to its minor and the terms cleaving; a vector projection plays as the Sun Shadow, the reach over the ground cast along v; a cross product plays as Crossed Blades in three, one slot at a time; a linear combination plays as the Banner March, both banners stretched before the slots march; a polynomial's limit plays as the Siege by Disguise; a 0/0 limit plays as the Siege of the 0/0 Gate, cracking to 0/0, split, slashed and cloaked; a limit at infinity plays as the Endless March, the small terms falling behind and the leaders settling the limit; an L'Hôpital limit plays as the Twin Strike, top and bottom struck apart and the cloak opening the gate; a geometric series plays as the Muster, each term marching into the chest until it fills toward its wall or bursts; an angle between vectors plays as the Arc Slash, the cosine cut down before the arc sweeps; an average value plays as Level the Sand, the sand forged, weighed and poured flat; a matrix power plays as the Repeat Charge, A charged into itself cell by cell; Euler's method plays as the Scout Steps, a slope read and a step taken each time; Cramer's rule plays as Cramer's Disguise, a column dressed as the right-hand side and two guards stacked; a characteristic polynomial plays as Notch and Crossed Blades, λ notched off the diagonal before the blades fall; an eigenvector plays as Steadfast, the arrow A − λI sends to zero found and shown holding its line; a linear approximation plays as the Lance on the Curve, planted, aimed and ridden out; a null space plays as the Banish, the echoing row set aside and the top row turned; rank–nullity plays as the Balance Scale; the mean value theorem plays as the Parallel Lance, the chord measured and the tangent matched to it; a radius of convergence plays as the Ward Circle, the ratio warded under 1; Gram–Schmidt plays as the Hone, u₂'s shadow on u₁ ground away; a gradient plays as the Compass, each slope taken and plugged in; a directional derivative plays as the Compass Duel, tempered by the path's length; an inflection point plays as the Turning Bend, f″ levelled at 0; an optimisation plays as the Summit Flag, planted where the slope is level; a related rate plays as the Linked Gears, struck in time before the instant goes in; exponential growth plays as the Rising Army, the factor read, the stretches counted and the factor raised; logistic growth plays as the Castle Wall, the wall filled, the room left found and the rise slowed by it; integration by parts plays as the Exchange of Arms, x struck, the exponential forged, the arms traded and the leftover forged; partial fractions play as the Split Shield, the factor covered, x set to its root and A weighed; an improper integral plays as the Endless Road, forged to a far post, fired and marched off to ∞; a volume of revolution plays as the Spinning Banner, each slice a disc of πy² forged into the volume; a Riemann sum plays as the Shield Tiles, width, place and height read off before the tiles melt into an integral; a double integral plays as the Two Sweeps, across y, along x, and the two multiplied; a Taylor polynomial plays as the Portrait, the value, the slope and the bend painted as strokes; a Newton step plays as the Tangent Arrow, the height, the slope and the step down to the axis; implicit differentiation plays as the Masked Rider, x² struck, y² unmasked, dy/dx solved for; the trapezoid rule plays as the Pavilions, the width, the posts and the roofs; Simpson's rule plays as the Stone Arches, keystones 4, joints 2, ends 1, times h/3; a separable equation plays as the Parted Ranks, separated, integrated, fixed by y(0); logarithmic differentiation plays as the Unchained Power, ln taken, differentiated, y multiplied back; determinant rules play as the Royal Decree, kⁿ and each factor's own determinant multiplied; an inverse trig derivative plays as the Crescent Arc, u drawn out, the arc's rule named and u squared into place; a parametric derivative plays as the Twin Reins, dx/dt and dy/dt read at t and divided; a tangent plane plays as the Shield on the Hill, resting at the height and tilting by each slope; the multivariable chain rule plays as the Two Roads, each road ridden and the shares added; a quadratic form plays as the Volley, squares, pairs twice and half kept; a linear differential equation plays as the Settling Steed, at rest where y′ = 0 with C fixed by y(0); a Lagrange multiplier plays as the Aligned Banners, ∇f = λ∇g read in λ and fixed by the line; a change of basis plays as the New Colours, two rows, det P and v swapped into its column; a least-squares line plays as the Fair Line, the sums tallied, m weighed and c hung through (x̄, ȳ); a diagonalisability riddle plays as the Two Keys, trace, discriminant and A − λI tested; a column space plays as the True Directions, followers found and the true directions counted; a transformation matrix plays as the Two Heralds, î and ĵ sent to their posts; an arc length plays as the Long Walk, slope, step and the walk forged from a to b; a 2×2 system plays as the Matched Ranks, x cancelled, y found and carried back; an independence riddle plays as the Two Riders, det weighed and any follower found; a critical point riddle plays as Level Ground, each bracket of f′ falling at its own x; an area riddle plays as the Third Field, x³/3 weighed from edge to edge; a 2×2 inverse plays as Sound the Retreat, weighed, swapped, flipped and divided; a triangular eigenvalue riddle plays as the Diagonal Watch, each guard standing at its own λ; a partial derivative plays as the Frozen Rider, y held still while x is struck; a second derivative plays as the Double Strike, f′ standing before every term is struck again and the blow landing f″; another topic keeps its sentence; nothing is saved |
| `logistic` | the Tome opens the logistic workshop starting small at 20, A = 49 worked and the rate 0.5 × 20 × 0.98 = 9.8; one step grows P to 32.6, 1.6276 times as much, almost e^0.5, with the rate rising; P passes 500 at t = 8 with rK/4 = 125 told, and at t = 9 the rate falls from 124.6 to 114.1; by t = 17 P is within 1% of 1000; the steps stop at 20, stepping back drops the step note and starting over goes back to t = 0; half way the rate falls from 125; above the ceiling the rate is −480 and P falls to 1294.4; all six goals and the banner, every button and the drawing named, a phone's width, and nothing saved |
| `logipick` | the Tome says the logistic workshop can be turned round; the workshop opens on stepping by hand, and switching to which rate puts away the starts, the figure, the step buttons, the readout and the goals and states the rule first; r, K and P are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked where their formula must fail, shut and told as not dP/dt, and not counted; the right pick works rP(1 − P/K) through, counts (not as a first try after a miss), toasts and deals a new population; a first try counts as one, and the fifth brings RATE READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `logiturn` | the Tome says each population can be called; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four lettered panes giving r, K and P, no rate curve drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works rP(1 − P/K) through, giving no curve away; changing it clears its ring, and the fix is explained with one above its ceiling, one on it, one at 0 and every dP/dt, draws each rate curve with its dot and mark, shuts the calls and is not a first check; two more populations above their ceilings are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `logislip` | the Tome says the slip can be found; the mode is pressed and stepping by hand steps aside; the rule comes first, then r, K and P, and four numbered lines working out dP/dt = rP(1 − P/K), each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the true rate and which way P goes, counted and toasted, and a new population follows; a first find is counted apart; the fifth brings CEILING MENDER; every button is named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `trapezoid` | the Tome opens the trapezoid workshop on x² with one strip, T = 32 over the area 64/3 by 32/3 and checked as 4²/12 × 8; two strips list the heights 0, 4, 16, add T = 24 and quarter the gap to 8/3; eight strips sum seven inside heights to 35 for T = 43/2, within 1%; the strips stop at 16, and halving from 16 takes the gap from 1/24 to 1/6; 4x − x² comes out under by 1/6 with the check −1/6; the straight line is met exactly with no slivers; all six goals and the banner, every button and the drawing named, a phone's width, and nothing saved |
| `trappick` | the Tome says the trapezoid workshop can be turned round; the workshop opens on cutting by hand, and switching to which estimate puts away the curves, the figure, the strip buttons, the readout and the goals and states the rule first; the curve, its interval, n and h are shown with the heights laid out, and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked on f(x) = 1 or x, shut and told as not T, and not counted; the right pick works T through, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings TRAPEZOID TALLIER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `trapturn` | the Tome says the estimate can be called over or under; the mode is pressed and cutting by hand steps aside; the task and the rule come first, with four lettered curves, no tops drawn and the check shut until all four are called; a set of calls with a slip rings only that curve and works its f″, T and area, giving no top away; changing it clears its ring, and the fix is explained with a falling curve, a line and every gap, draws each curve's tops and slivers, shuts the calls and is not a first check; one curve cut two ways is explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, cutting by hand comes back, and nothing is saved |
| `trapslip` | the Tome says the slip can be found; the mode is pressed and cutting by hand steps aside; the rule comes first, then the curve, its interval and its strips and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, set beside the exact area, counted, toasted and followed by a new curve; a first find is counted apart; the fifth find brings STRIP MENDER; every button is named, it fits a phone, cutting by hand comes back, and nothing is saved |
| `simpson` | the Tome opens the Simpson workshop on x⁴ with two strips, S = 640/3 over the area 1024/5 by 128/15 beside the trapezoids' 416/5, and checked as 4/180 × 2⁴ × 24; four strips take the gap to a sixteenth, 8/15, and find going over, the sixteenth and beating the trapezoids, with a toast; sixteen strips come within 0.01% and stop; halving from sixteen takes the gap back up sixteen times; 4x³ − x⁴ comes out under with its check below 0; the cubic is met exactly with two strips where the trapezoids miss by 16; every goal is found, the last with ARCH MASON; every button and the drawing are named, nothing runs off a phone, and the save is unchanged |
| `simppick` | the Tome says the Simpson workshop can be turned round; the workshop opens on cutting by hand, and switching to which estimate presses it and puts the curves, figure, strip buttons, readout and goals aside; the rule comes first, then a quartic on [0 or 1, 1 or 2] with two or four strips and its heights, and four named numbers; two wrong picks are each named as their slip, checked on f(x) = 1, x or x², on h, or as the exact area, shut and told as not S, and not counted; the right pick works S through with its 4s and 2s, counts, toasts in 3 tries and deals a new curve; a first try counts as one; the fifth brings PARABOLA TALLIER; every button is named, nothing runs off a phone, cutting by hand comes back, and the save is unchanged |
| `climbelite` | a climbing foe comes back said on its bar; with the ladder held level the first riddle is plain and says nothing; a right answer asks the next a step harder, said above it on a phone; another, two steps; a miss comes round again as it was and says nothing, with the climb a step down; a second miss brings the riddles back to plain; the victory card says the riddles went up to two steps harder with one answered right up there; nothing new is saved |
| `twinelite` | a twinned foe comes back said on its bar; the first riddle says nothing of a twin; the blow that fells it leaves the fight going with its twin at half health, said above the next riddle on a phone; the blow that fells the twin wins, the victory card says both fell on a phone, and nothing new is saved |
| `regrowelite` | a regrowing foe comes back said on its bar; the first riddle says how much it regrows and that the run is at nothing, on a phone; a miss lets it regrow; each right answer of a run takes health and lets it regrow, said above the next riddle with the run at one and two; the third right in a row cuts its roots and it does not regrow, said on a phone; a miss after that regrows nothing; the blow that fells it wins and the victory card says how much it regrew on a phone, and nothing new is saved |
| `barbelite` | a barbed foe comes back said on its bar; the first riddle says a barb pricks for 30 of 1,000 health and none are in, on a phone; a miss leaves a barb that pricks at once, said above the next riddle; a second miss leaves a second and both prick; a right answer pulls one out and the one left still pricks; the blow that fells it pulls the last and pricks nothing; the victory card says the barbs pricked for 120 and 2 of 2 were pulled out, on a phone; nothing new is saved |
| `thiefelite` | a thieving foe comes back said on its bar; the first riddle says a handful is 6 of its 60 gold and it holds none, on a phone; a miss takes a handful, said above the next riddle; a second miss takes another; one right answer gets the run to one and wins nothing back, the second right in a row wins a handful; a miss starts the run again and takes another; the felling blow wins the fight with two handfuls still held; the victory card says it ran off with 12 gold and that 1 of 3 handfuls came back, on a phone; and nothing new is saved |
| `sealelite` | a sealing foe comes back said on its bar; the first riddle says the satchel is sealed, on a phone; the draught and the insight show a lock and cannot be pressed, and pressing the draught drinks nothing; one right answer gets the run to one and the seal holds; the second right in a row breaks it, the lock goes and the draught can be drunk; a miss seals it again; two right more break it a second time, the second being the blow that fells it; the victory card says the seal broke twice and was set again once, on a phone; and nothing new is saved |
| `brittelite` | a brittle foe comes back said on its bar, hitting a quarter harder; the first riddle says what three right in a row crack off, on a phone; one right answer gets the run to one and cracks nothing, said above the next riddle; a miss starts the run over; two right more get it to two, said above the next riddle; the third right in a row cracks a fifth of its health off on top of the blow; the blow that fells it wins; the victory card says it cracked once and for how much, on a phone; and nothing new is saved |
| `gloatelite` | a gloating foe comes back said on its bar, hitting as its kind does; the first riddle says what a miss sets off, on a phone; a right answer with nothing to catch lands as usual; a miss sets it gloating, said above the next riddle; the right answer after it lands double and puts it on its guard again, said above the next riddle; the blow that fells it wins the fight; the victory card says how often it was caught, on a phone; nothing new is saved |
| `seethelite` | a seething foe comes back said on its bar, hitting as its kind does; the first riddle says what a miss stokes, on a phone; a right answer with nothing to cool changes nothing; the first miss hits as its kind does and stokes it, said above the next riddle; the second miss lands a fifth harder and stokes it again; a right answer cools it all the way down and its blows are back to its kind's; the victory card says how often it was cooled, on a phone; nothing new is saved |
| `stubbornelite` | a stubborn foe comes back said on its bar; the first riddle says what it shrugs off, on a phone; a right first answer lands its blow; after a miss the second go is told apart above the riddle; a right answer there lands nothing and is counted, and the fight moves on to a fresh riddle said as a first one; a right first answer after it lands again; the blow that fells it wins; the victory card says how many blows it shrugged off, on a phone; nothing new is saved |
| `waningelite` | a waning foe comes back said on its bar, hitting as its kind does; the first riddle says what a right answer saps, on a phone; a right answer saps it a tenth, said above the next riddle; three sap it three tenths; a miss lands at what was sapped and lets it win two tenths back; the victory card says how far it waned, on a phone; nothing new is saved |
| `bleedingelite` | a bleeding foe comes back said on its bar; the first riddle says what a right answer opens, on a phone; a right answer opens a cut that bleeds it three hundredths of its full health, said above the next riddle; three cuts bleed it three times that each riddle and a fourth never opens; a miss binds one and the rest still bleed; the victory card says what the cuts cost it, on a phone; nothing new is saved |
| `reelingelite` | a reeling foe comes back said on its bar; the first riddle says what leaves it reeling, on a phone; two right answers bring it one short; the third leaves it reeling, said above the next riddle; the blow at the next miss goes wide and costs the knight nothing, and the blow at the miss after lands; three more right leave it reeling again; the victory card says how often it reeled and went wide, on a phone; nothing new is saved |
| `knowingelite` | a knowing foe comes back said on its bar; a riddle on a topic not yet solid says it is fought as usual, on a phone, and a miss and a right answer on it land as usual and are not counted; once the topic is solid the riddle says so, on a phone; a miss on it lets its blow land half again as hard, and a right answer on it lands half again as hard; the victory card counts the riddles on solid topics, on a phone; nothing new is saved |
| `cornerelite` | a cornered foe comes back said on its bar; above a third of its health a riddle says when it will be cornered, on a phone, and a miss and a right answer land as usual and are not counted; down to a third a riddle says it is cornered, a miss lets its blow land double and the moment is called, and a right answer lands double; the victory card says how many riddles it lasted cornered, on a phone; nothing new is saved |
| `drowsyelite` | a drowsy foe comes back said on its bar; a riddle says it is asleep, on a phone, and two right answers while it sleeps are counted; a miss wakes it, its blow lands as usual, and the riddle says it is awake, on a phone; awake, a right answer lands as usual, a third less than one it slept through, and is not counted; the victory card says how many right answers it slept through, on a phone; nothing new is saved |
| `patientelite` | a patient foe comes back said on its bar; a riddle says a miss on its topic would land no blow, on a phone; with the twist set aside a miss lands its plain blow; the first miss on the topic lands none and is let go, and the riddle then says a miss on it would land double, on a phone; a right answer lands as usual and changes nothing; a second miss on the topic lands double and is counted; the victory card says how many misses it let go and doubled, on a phone; nothing new is saved |
| `hauntedelite` | a haunted foe comes back said on its bar; a riddle says no ghost of its topic haunts it, on a phone; a right answer lands as usual and raises nothing; a miss lands its blow as usual and raises a ghost of its topic, and the riddle then says a ghost haunts it, on a phone; the next right answer on it lands double and lays the ghost, and the riddle says no ghost haunts it again, on a phone; the victory card says how many ghosts were raised and laid, on a phone; nothing new is saved |
| `doubtingelite` | a doubting foe comes back said on its bar; a riddle on a topic still being learned says it doubts you, on a phone; a right answer on it lands half again as hard and is counted; a miss lands its blow as usual and counts nothing; a riddle on a solid topic says it scoffs; a right answer on it lands a third as hard as one still being learned; the victory card counts both, on a phone; nothing new is saved |
| `dustyelite` | a dusty foe comes back said on its bar; a riddle on a topic due for review says it has gathered dust, on a phone; a right answer on it lands double and is counted; the answer sweeps the topic fresh, said above the next riddle; a right answer on a fresh topic lands half as hard and is not counted; a topic left to gather dust again says so; a miss on a dusty topic lands its blow as usual and is counted with no right answer; the victory card counts both, on a phone; nothing new is saved |
| `flittingelite` | a flitting foe comes back said on its bar; its first riddle says it has nowhere to flit from, on a phone; a right answer on it lands as usual and is not counted; a riddle on the same topic says so and lands as usual; a riddle on another topic says it has flitted, on a phone; a right answer on it lands half again as hard and is counted; a miss on a riddle that flitted lands its blow as usual and is counted with no right answer; a riddle asked again after a miss keeps its topic; the victory card counts both, on a phone; nothing new is saved |
| `hoardingelite` | a hoarding foe comes back said on its bar; a riddle on a new topic says its trophy is up for grabs, on a phone; a right answer wins it and lands double, and the topic then says its trophy is won; a right answer on it lands as usual; a miss on a new topic lands its blow as usual; the riddle asked again straight after says the trophy waits, and a right answer on it lands as usual; when the topic comes back a right answer wins its trophy and lands double; the victory card counts the trophies, on a phone; nothing new is saved |
| `omenelite` | a superstitious foe comes back said on its bar; the first riddle says it trembles two riddles from now, on a phone; a right answer on it lands as usual; the second says it trembles at the next riddle, and a miss on it lands its blow as usual; the riddle asked again straight after is the third, says it trembles, and a right answer on it lands double; the fourth starts the count again and lands as usual; the victory card counts the riddles it trembled at and the doubles, on a phone; nothing new is saved |
| `mockelite` | a mocking foe comes back said on its bar; at full health it holds its tongue, on a phone, and a right answer lands as usual; below half it says it mocks, on a phone, and a right answer stings back half again as hard; a miss below half lands its blow as usual; back at full health it holds its tongue again and a right answer lands as usual; the victory card counts the riddles it mocked and the right answers that stung back, on a phone; nothing new is saved |
| `proudelite` | a proud foe comes back said on its bar; above half its health it says it is proud, on a phone, and a right answer lands half again as hard; down to half or less it says its pride is gone, on a phone, and a right answer lands as usual; a miss while it is proud lands its blow as usual; above half again it is proud again and a right answer lands half again as hard; the victory card counts the riddles it was proud through and the right answers that pricked it, on a phone; nothing new is saved |
| `wearyelite` | a weary foe comes back said on its bar; the first three riddles count down to its tiring, on a phone, the riddle asked again after a miss among them, and a right answer on them lands as usual; a miss before it tires lands its blow as usual; from the fourth riddle it says it is weary, on a phone, and a right answer lands half again as hard; a miss while it is weary lands its blow as usual; the victory card counts the riddles it was weary through and the right answers that landed harder, on a phone; nothing new is saved |
| `greenelite` | a green foe comes back said on its bar; on a topic struck true twice the first riddle names its knight skill and says 2 more true strikes will season it, on a phone, and a right answer lands as usual; the second says one more; the third says the skill is seasoned and a right answer lands half again as hard; a miss on it lands its blow as usual and the riddle asked again still says seasoned; the victory card counts 3 riddles with a seasoned skill and 2 right answers that landed harder, on a phone; nothing new is saved |
| `wary` | a wary foe comes back said on its bar; on a topic struck true three times the first riddle says its skill is not seasoned yet, on a phone, and a right answer lands a quarter harder; that answer seasons it, so the second says it is braced and a right answer lands a quarter softer; a miss lands its blow as usual; the victory card counts one right answer that landed harder and 2 that landed softer, on a phone; nothing new is saved |
| `trainseason` | a knight one true strike from seasoning the power rule sees it named nearest to seasoned in the Tome; its Practise button opens the Training Grounds on a power rule riddle; a right answer says "⚡ Skill seasoned" under it, on a phone; back in the Tome the skill is marked ⚡ and none is named nearest; nothing new is saved |
| `skilledge` | a plain fight won with one right answer on the dot product, struck true twice before it: the victory card says its skill is one true strike from seasoned, on a phone, with no Tome button; its Practise button opens the Training Grounds on the dot product; nothing new is saved |
| `reach` | with the ladder held level a plain riddle offers the swap under its answers, named, on a phone, and strikes as it is; pressed, the riddle is asked a step harder with four answers and says so in place of the button; answered right it strikes for twice what the plain one did; the next riddle is plain again and offers the swap; a reached riddle missed comes round again as it was and offers no swap, and its second go strikes as a plain one; the victory card says three reaches with two answered right; nothing new is saved |
| `reachhunt` | the board names a hunt for reaches on a phone's map, it can be rolled once a foe is beaten and is kept thirteenth, and its row points at the next fight; in a fight the reach button and the reached riddle say how far the hunt has come; a reach answered right moves it, a reach missed and a plain riddle answered right leave it, and a second reach answered right pays it; nothing new is saved |
| `comebackhunt` | the board names a hunt for comebacks on a phone's map, it can be rolled once a foe is beaten and is kept fourteenth, and its row points at the next fight; in a fight the line under the scene says nothing of it in good health, and once the comeback is earned says what a win makes of it, beside the comeback, on a phone; a comeback won moves it, a win in good health leaves it, and a second comeback pays it; nothing new is saved |
| `barehunt` | the board names a hunt for bare wins on a phone's map, it can be rolled once a foe is beaten and an item is carried, and is kept fifteenth, and its row points at the next fight; in a fight the bar says no item is spent and what a win makes of the hunt, on a phone; a draught drunk dims it to say the win will not count, and that win leaves the hunt; a bare win moves it, and a second pays it; with no hunt standing the bar says nothing of it; nothing new is saved |
| `parryhunt` | the board names a hunt for parries on a phone's map, it can be rolled once a foe is beaten and is kept last, and its row points at the next fight; in a fight five right in a row earn a parry that says beside the streak what the blow it turns away makes of the hunt, on a phone; the miss it turns away costs no health and moves the hunt, a miss with no parry leaves it, one short the note says what it pays, and the second parried blow pays it; with no hunt standing a parry says nothing of one; nothing new is saved |
| `simpturn` | the Tome says each Simpson estimate can be called; switching to over or under presses it and puts cutting by hand aside; the task and the rule come first, with four lettered curves, each with its stretch and strips, and the check shut until all four are called; a set of calls with a slip rings only that curve and works its f⁗ with the bend set beside it, giving no S away; changing it clears its ring, and the fix gives S and the area in every pane, marks each, names the curve that bends down yet is overshot, shuts the calls and is not a first check; a curve that bends up and is still undershot is named; three first checks in a row are counted; every goal can be found and the last brings PARABOLA JUDGE; every button and the drawing are named, it fits a phone, cutting by hand comes back, and nothing is saved |
| `simpslip` | the Tome says the slip can be found; the mode is pressed and cutting by hand steps aside; the rule comes first, then the quartic, its interval and its strips and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, set beside the exact area, counted, toasted and followed by a new curve; a first find is counted apart; the fifth find brings PARABOLA MENDER; every button is named, it fits a phone, cutting by hand comes back, and nothing is saved |
| `stretchpick` | the Tome says the doubling workshop can be turned round; the mode is pressed and the stories, the figure, the walk buttons, the readout and the goals step aside; the rule comes first; y(0) and y one stretch on are shown, a later time asked and four numbers offered, each named; a wrong pick is named as its slip, checked against the factor, shut and told as not y, and not counted; the right pick is worked as a power, counted but not as a first try, toasted, and deals a new question; a first try is counted as one; the fifth brings STRETCH READER; every button is named, it fits a phone with the four two by two, the hand-worked walk comes back with the four put away, and the save is unchanged |
| `eulerpick` | the Tome says the Euler step workshop can be turned round; the mode is pressed and the equations, the steps, the figure, the walk buttons, the readout and the goals step aside; the rule comes first; the equation is shown with its start and step and four numbers are offered, each named; a wrong pick is named as its slip, checked at the step it gets wrong, shut and told as not Euler's estimate, and not counted; the right pick is worked step by step, counted but not as a first try, toasted, and deals a new equation; a first try is counted as one; the fifth brings SURE-FOOTED; every button is named, it fits a phone with the four two by two, the hand-worked walk comes back with the four put away, and the save is unchanged |
| `fieldmatch` | the mode is pressed and the walk by hand steps aside; 81 dashes are drawn and four equations offered; the rule comes before any pick; a wrong pick is caught at one point with its own dash and a ring drawn there, and shut; the match is explained and is not a first try after a miss; three first tries in a row are counted; every goal can be found with the buttons and the last brings a banner; every button is named, the drawing is named, it fits a phone, the walk comes back, and nothing is saved |
| `eulerslip` | the Tome says the slip can be found; the mode is pressed and walking by hand steps aside; the rule comes first, then the equation, y(0) and the step, and four numbered lines working two of Euler's steps, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with Euler's estimate, counted and toasted, and a new walk follows; a first find is counted apart; the fifth brings WALK MENDER; every button is named, it fits a phone, walking by hand comes back, and nothing is saved |
| `wsindex` | the Tome's second card is the workshop index, on screen when it opens; it lists all 55 workshops once each under the seven strands in order, with a chip for every workshop card below, the vectors row in the strand's order; a new knight's chips are all plain; the Bend chip opens the same screen as its card; with one of its two topics solid it stays plain, with both solid it turns green with a ✓ and says so to a screen reader, and with one needing work it is ringed in gold and says so; chips sit side by side and wrap; every chip named; fits a phone; nothing saved |
| `slopematch` | the Tome says the slope tracer can be turned round; the tracer opens tracing, and switching to which is f′ hides the tracer and states the rule first; three graphs are offered, each named and told as words, and f is told as words; a wrong pick is explained at the x where f breaks it, names its slip, marks the spot on f and on the graph, is shut and told as not f′, and is not counted; the right pick after it is counted but not as a first try, with a toast and a new f; a first try counts as one; the fifth read brings a banner; every button named; fits a phone; the three graphs sit side by side; tracing comes back; nothing saved |
| `slopesketch` | the Tome says f′ can be sketched by hand; the mode is pressed and the tracer steps aside; the task and the rule come first, with five stops unset and the check shut; x = 0's tangent lies flat and picking x = 1 tilts it up; a sketch with a slip rings only that stop, says what its tangent does and gives nothing away; changing it clears its ring, and the fix is explained, draws the true f′, shuts the slopes and is not a first check; a line and a flat spot without a turn are explained; four first checks in a row are counted; every goal can be found and the last brings a banner; slopes stop at 4 and −4; every button and the drawing are named, it fits a phone, tracing comes back, and nothing is saved |
| `matpick` | the Tome says the matrix workshop can be turned round; the workshop opens on free play, and switching to which matrix puts away the steppers and goals and states the rule first; four matrices are offered, each named and read out row by row, and the shape is drawn dashed over the square, never given as numbers; a wrong pick says where it sends î and ĵ against the dashed ones, names its slip, is drawn in gold over the shape, is shut and told as not this one, and is not counted; the right pick reads its columns back, counts (not as a first try after a miss), toasts and deals a new shape with all four open; a first try counts as one, and the fifth pick brings MATRIX SPOTTER; every button is named, nothing runs off a phone, the matrices sit two by two with î and ĵ's colours on their columns, match the shape and free play come back, and the save is unchanged |
| `detrank` | the Tome says the stretches can be ranked; the mode is pressed and the steppers, buttons, task and goals step aside with the shared figure and readout cleared; the task and the rule come first, with four panes each holding the unit square and its shape, no rank or stretch shown and the check shut until all four are ranked; a ranking with slips rings only the matrices ranked wrongly and works their determinants; changing a rank clears its ring, and the fix gives each pane its rank and stretch, shuts the ranks and is not a first check; a flip that still stretches more and bigger numbers that stretch less are explained; three and four first checks in a row are counted; a square pressed flat is explained and drawn as a line; every goal can be found and the last brings STRETCH JUDGE; every button and the drawing are named, it fits a phone, free play comes back with its figure and readout, and nothing is saved |
| `flipcall` | the Tome says the sides can be called; the mode is pressed and the steppers step aside; four panes each draw the unit square, its shape, î and ĵ, with ĵ on î's left for each keep and on its right for each flip; the check stays shut until all four are called; a flip with no minus sign called kept is ringed alone and its ad − bc worked; fixed, it explains that flip and a square turned right round, and gives each pane its call; a square pressed flat with no 0 is explained and drawn on one line; three first checks in a row are counted; all six goals bring SIDE KEEPER; every button is named, it fits a phone, the steppers come back, and nothing is saved |
| `eigspot` | the Tome says the eigenvector hunt can be turned round; the hunt opens on hunting by hand, and switching to spot one puts away the matrices, the arrow, the figure and the goals and states the rule first; the matrix is read out row by row; four arrows are offered, each named with where A sends it and drawn with v in green, A·v in gold and v's dotted line; a wrong pick is multiplied out, told how many degrees it is knocked off its line, shut, drawn in red, told as not an eigenvector and not counted; the right pick is written as λ times itself, counts (not as a first try after a miss), toasts and deals a new matrix with all four open; a first try counts as one, and the fifth spot brings EIGEN SPOTTER; every button is named, nothing runs off a phone, the arrows sit two by two, hunting by hand comes back, and the save is unchanged |
| `eigturn` | the Tome says each arrow can be called; the mode is pressed and the hand-hunt steps aside; the task and the rule come first, with four lettered arrows, no Av drawn and the check shut until all four are called; a set of calls with a slip rings only that arrow and multiplies its Av out, giving no Av away; changing it clears its ring, and the fix is explained with a turned arrow and every λ, draws each Av with its mark, shuts the calls and is not a first check; an arrow a few degrees off and one left where it was are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, hunting by hand comes back, and nothing is saved |
| `eigslip` | the Tome says the slip can be found; the mode is pressed and the hand-hunt steps aside; the rule comes first, with A and λ written out and four lines named by number and what they say, the last a failing check; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with Av on λv, counted but not as a first try, with a toast and a new round; a first find is counted as one; the fifth find brings EIGEN MENDER; every button is named; nothing runs off a phone; the hand-hunt comes back and the lines go; nothing is saved |
| `intpick` | the Tome says the area workshop can be turned round; the workshop opens on closing in with rectangles, and switching to which integral puts away the curves, the figure, the stepper, the rules, the readout and the goals and states the rule first; the curve is named with its ends and the picture is read out, saying where it crosses and that part is under the axis; four numbers are offered two by two, each named; a wrong pick is shut, told which slip it is and not counted; the right pick shows F worked at both ends, counts (not as a first try after a miss), toasts and deals a new curve with all four open; a first try counts as one, and the fifth brings INTEGRAL READER; every button is named, nothing runs off a phone, closing in comes back, and the save is unchanged |
| `areaturn` | the Tome says each sum can be called; the mode is pressed and closing in steps aside; the task and the rule come first, with four lettered panes giving each curve, its strip and its edges, a dot for each rectangle, no rectangle drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works the sum and the area through, giving no rectangle away; changing it clears its ring, and the fix is explained with a left sum on a falling curve, a flat line and a curve under the axis, draws every rectangle with each pane marked, shuts the calls and is not a first check; another flat line and an over sum under the axis are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, closing in comes back, and nothing is saved |
| `areaslip` | the Tome says the slip can be found; the mode is pressed and closing in steps aside; the rule comes first, then the curve, its interval, its rectangles and where each takes its height, and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, set beside the exact area, counted, toasted and followed by a new curve; a first find is counted apart; the fifth find brings SLAB MENDER; every button is named, it fits a phone, closing in comes back, and nothing is saved |
| `chainpick` | the Tome says the chain rule workshop can be turned round; the workshop opens on the two links, and switching to which dy/dx puts away the pairs, the figure, the rules, the x stepper, the readout and the goals and states the rule first; y is written and drawn with a point on it, and the picture is read out; four formulas are offered two by two, each named as dy/dx; a wrong pick is named as its slip, set against a nudge of the curve, drawn as a red line through the point that the picture names, shut and not counted; the right pick works f′(u) and g′(x) out, counts (not as a first try after a miss), toasts and deals a new curve with all four open and no red line; a first try counts as one, and the fifth brings CHAIN READER; every button is named, the eigenvalue detective still draws into its own panel while a curve is up, nothing runs off a phone, the two links come back, and the save is unchanged |
| `chaincurve` | the Tome says the chain rule workshop can let x and y both move with t; switching to along a curve puts the two links away; x = t² − 1, y = t³ − t opens at t = −2 with the point (3, −6), both rates and the slope 11 ÷ (−4) = −11/4, checked with a nudge; t = −1 is (0, 0) with slope −1 and says the curve comes back with slope 1, but one pass is not counted, and the red dot moves; t = −1/2 runs x backwards with slope 1/4, which is found with a toast; t = 0 has dx/dt = 0, a tangent drawn straight up and no nudge, which is found; t = 1 is (0, 0) with slope 1, which finds the crossing; the stepper stops at t = 2; on x = t³ − 3t, y = t² the tangent is flat at t = 0; on x = t³, y = t² both rates are 0 at t = 0, with no tangent drawn, which brings MASTER OF THE MOVING POINT; every button is named, the drawing is read out, nothing runs off a phone, the two links come back, and the save is unchanged |
| `chainslip` | the Tome says the slip can be found; switching to find the slip puts the two links away and states the rule first; y is shown, and four lines are offered, each named by its number and what it says; a line that holds is shut, told as holding and not counted; the slip after a miss is named, put right and checked with a nudge, counted but not as a first try, toasted, and a new y follows with all four lines open; a first find counts as one, and the fifth brings LINK MENDER; every button is named, nothing runs off a phone, the two links come back, and the save is unchanged |
| `productpick` | the Tome says the product rule workshop can be turned round; the workshop opens on growing the field, and switching to which dy/dx puts away the fields, the figure, the h stepper, the readout and the goals and states the rule first; y is written and drawn with a point on it, and the picture is read out; four formulas are offered two by two, each named as dy/dx; a wrong pick is named as its slip, set against a nudge of the curve, drawn as a red line through the point that the picture names, shut and not counted; the right pick works f′ and g′ out, counts (not as a first try after a miss), toasts and deals a new curve with all four open and no red line; a first try counts as one, and the fifth brings PRODUCT READER; every button is named, nothing runs off a phone, the field comes back, and the save is unchanged |
| `productturn` | the Tome says each product can be called; the mode is pressed and growing the field steps aside; the task and the rule come first, with four lettered panes labelled by their factors, no y or tangent drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works f′g + fg′ through, giving no y away; changing it clears its ring, and the fix is explained with a fall from two rises, two strips that cancel, a factor at 0 and every slope, draws each y with its tangent and mark, shuts the calls and is not a first check; two factors both below 0 and another factor at 0 are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, growing the field comes back, and nothing is saved |
| `productslip` | the Tome says the slip can be found; the mode is pressed and growing the field steps aside; the rule comes first, then y and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked by a nudge, counted, toasted and followed by a new y; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, growing the field comes back, and nothing is saved |
| `quotpick` | the Tome says the quotient rule workshop can be turned round; the workshop opens on working the slope, and switching to which dy/dx puts away the sets, the figure, the x stepper, the modes, the readout and the goals and states the rule first; y is written and drawn with a point on it, and the picture is read out; four formulas are offered two by two, each named as dy/dx; a wrong pick is named as its slip, set against a nudge of the curve, drawn as a red line through the point that the picture names, shut and not counted; the right pick works f′ and g′ out, counts (not as a first try after a miss), toasts and deals a new curve with all four open and no red line; a first try counts as one, and the fifth brings QUOTIENT READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `quotturn` | the Tome says each fraction can be called; the mode is pressed and working the slope steps aside; the task and the rule come first, with four lettered panes each writing its fraction and its point and drawing f and g in two colours, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works its top through; changing it clears its ring, and the fix is explained with a fraction that levels off, a bottom below 0 and a tug of war, draws each y with its tangent touching at the point, writes dy/dx in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, working the slope comes back, and nothing is saved |
| `quotslip` | the Tome says the slip can be found; the mode is pressed and working the slope steps aside; the rule comes first, then y and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked by a nudge, counted, toasted and followed by a new y; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, working the slope comes back, and nothing is saved |
| `slope` | the Tome opens the slope workshop on x² at a = 1; the readout works the secant's slope for the numbers on screen, 2.1 at h = 0.1 and 2.001 at h = 0.001; at the closest h it names f′(a) and the caption says the secant lies along the tangent; the other side brackets the negative h and gives 1.999; the curves and the point change what is worked (f′(2) = 9, f′(−1) = 0, f′(1) = −2); the point and h stop at their ends; every goal can be found with the buttons and is ticked only then; the toast for getting within 0.01 keeps the 0.01 whole; it fits a phone; nothing is saved |
| `lampick` | the Tome says the eigenvalue detective can be turned round; the detective opens on hunting them down, and switching to which λ puts away the matrices, the curve, the stepper, the readout and the goals and states the rule first; A is written and read out, with no curve yet; four pairs are offered two by two, each named as λ = x and y; a wrong pick is named as its slip, checked at its own two numbers and worked out, draws det(A − λI) with two gold rings and red dots at the pair that the picture names, is shut and not counted; the right pick works the trace and det A out, counts (not as a first try after a miss), toasts and deals a new matrix with all four open and the curve put away; a first try counts as one, and the fifth brings EIGENVALUE READER; every button is named, nothing runs off a phone, the hunt comes back, and the save is unchanged |
| `charmatch` | the Tome says the eigenvalue detective can match them up; the mode is pressed and hunting them down steps aside; the task and the rule come first, with the four polynomials listed and drawn by number, no letter or eigenvalue shown and the check shut until all four are matched; a matching with a slip rings only the polynomial picked wrongly and works the matrix's trace and det, giving nothing away; changing it clears its ring, and the fix gives the eigenvalues, letters each curve and dots its eigenvalues, shuts the matches and is not a first check; a curve that misses the axis, a root counted twice, a zero det and two matrices with one det are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, hunting them down comes back, and nothing is saved |
| `lamslip` | the Tome says the slip can be found; the mode is pressed and the hunt steps aside; the rule comes first, then A, read out, and four numbered lines working out its eigenvalues, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the true eigenvalues, counted and toasted, and a new matrix follows; a first find is counted apart; the fifth brings TRACE MENDER; every button is named, it fits a phone, the hunt comes back, and nothing is saved |
| `spanpick` | the Tome says the span workshop can be turned round; the workshop opens on mixing the arrows, and switching to which mix puts away the pairs, the amounts, the plane, the readout and the goals and states the rule first; u, v and the ring are written and drawn, and the picture is read out; four mixes are offered two by two, each named as a mix of u and v; a wrong pick is named as its slip, worked to where it lands, walked in red in two legs to a marked end that the picture names, shut and not counted; the right pick works the mix, counts (not as a first try after a miss), toasts and deals a new pair with all four open and no red walk; a first try counts as one, and the fifth brings SPAN READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `spanturn` | the Tome says what a pair spans can be called; the mode is pressed and mixing by hand steps aside; the task and the rule come first, with four lettered pairs, no span drawn and the check shut until all four are called; a set of calls with a slip rings only that pair and works its u₁v₂ − u₂v₁, giving no span away; changing it clears its ring, and the fix is explained with a flipped pair and every span, draws each plane, line and point, shuts the calls and is not a first check; ⟨0, 0⟩ in a pair and a near pair are explained, and a pair of ⟨0, 0⟩s is dotted; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, mixing by hand comes back, and nothing is saved |
| `spanslip` | the Tome says the slip can be found; the mode is pressed and mixing by hand steps aside; the rule comes first, then w, u and v, and four numbered lines working a and b by Cramer's rule and checking the mix, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the mix landing on w, counted and toasted, and a new mix follows; a first find is counted apart; the fifth brings SPAN MENDER; every button is named, it fits a phone, mixing by hand comes back, and nothing is saved |
| `dotpick` | the Tome says the dot product workshop can be turned round; the workshop opens on setting the arrows, and switching to which u·v puts away the steppers, the plane, the readout, Start again and the goals and states the rule first; u and v are written and drawn with no shadow, and the picture is read out; four numbers are offered two by two, each named as u·v; a wrong pick is named as its slip, set beside the right sum and its sign, draws u's shadow on v's line that the picture names, is shut and not counted; the right pick works the sum, counts (not as a first try after a miss), toasts and deals a new pair with all four open and no shadow; a first try counts as one, and the fifth brings DOT READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `antipick` | the Tome says the antiderivative workshop can be turned round; the workshop opens on guessing by hand, and switching to which F puts away the targets, the curves, F, the steppers, the readout and the goals and states the rule first; f is written and drawn in gold with no red slope yet, and the picture is read out; four F are offered two by two, each named as an F; a wrong pick is named as its slip, checked by its slope beside the right F's, draws its slope in red that the picture names, is shut and not counted; the right pick works its slope out, counts (not as a first try after a miss), toasts and deals a new f with all four open and no red slope; a first try counts as one, and the fifth brings ANTIDERIVATIVE READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `antiturn` | the Tome says each guess can be weighed; the mode is pressed and guessing by hand steps aside; the task and the rule come first, with four lettered panes each writing its f and its guess F and dashing f in gold, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works F′ through; changing it clears its ring, and the fix is explained with a forgotten half, a + C and a power below 0, draws each F′ in green (on f where F is right), writes in how many f's it makes, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, guessing by hand comes back, and nothing is saved |
| `antislip` | the Tome says the slip can be found; the mode is pressed and guessing by hand steps aside; the rule comes first, then f and its two ends, and four numbered lines undoing f and working the signed area, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the slope of F back to f, counted and toasted, and a new area follows; a first find is counted apart; the fifth brings AREA MENDER; every button is named, it fits a phone, guessing by hand comes back, and nothing is saved |
| `transpick` | the Tome says the transpose workshop can be turned round; the workshop opens on moving by hand, and switching to which Aᵀ puts away the matrices, the grids, the readout and the goals and states the rule first; A is drawn and read out with its main diagonal edged in gold; four matrices are offered two by two, each named by its shape and rows; a wrong pick is named as its slip, checked against A, shut and told as not Aᵀ, turns exactly its out-of-place entries red, and is not counted; the right pick is worked out row by row, counts (not as a first try after a miss), toasts and deals a new A with nothing red; a first try counts as one, and the fifth brings TRANSPOSE READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `transsort` | the Tome says the transpose workshop can call the mirror; the mode is pressed and moving by hand steps aside; the task and the rule come first, with four lettered matrices drawn with their diagonals edged, no mirror line drawn and the check shut until all four are called; a set of calls with a slip rings only that matrix, edges red the pair of entries that breaks the call, and works it, giving no mirror away; changing it clears its ring, and the fix is explained, with every mirror line and tag drawn and a wrong mirror named; three first checks in a row explain a near miss and a 3×3 with Aᵀ = −A, find every goal and bring MIRROR KEEPER; every button is named, the drawing is named, nothing runs off a phone, moving by hand comes back, and the save is unchanged |
| `transslip` | the Tome says the slip can be found; the mode is pressed and moving by hand steps aside; the rule comes first; A and B are shown and named, and the entry asked for; four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and checked against AB, counted and toasted, with a new pair; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, moving by hand comes back, and nothing is saved |
| `crosspick` | the Tome says the cross product workshop can be turned round; the workshop opens on turning v by hand, and switching to which u × v puts away the pairs, the drawing, the steps, the swap, the readout and the goals and states the rule first; u and v are shown, and four arrows offered two by two, each named by its parts; a wrong pick is named as its slip, checked by its dot products with u and v beside u × v worked out, shut and told as not u × v, and is not counted; the right pick is worked out and shown square to both, counts (not as a first try after a miss), toasts and deals a new pair; a first try counts as one, and the fifth brings CROSS READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `dotturn` | the Tome says the angle can be called; the mode is pressed and setting the arrows by hand steps aside; the task and the rule come first, with four lettered pairs, no angle drawn and the check shut until all four are called; a set of calls with a slip rings only that pair and works its dot, giving no angle away; changing it clears its ring, and the fix is explained with a square pair, a near miss and every angle, draws each arc or square corner with its degrees, shuts the calls and is not a first check; a flipped v and a pair short of square are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, setting the arrows comes back, and nothing is saved |
| `dotshadow` | the Tome says the shadows can be ranked; the mode is pressed and setting the arrows by hand steps aside; the task and the rule come first, with four lettered pairs each with v's line, no shadow drawn and the check shut until all four are ranked; a ranking with a slip rings only that pair and works its shadow, giving no shadow away; changing it clears its ring, and the fix explains a bigger dot ranked lower, a longer u and a shadow cast back, draws each shadow and drop with its rank, shuts the ranks and is not a first check; a shadow out of fifths is told exactly; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, setting the arrows comes back, and nothing is saved |
| `dotslip` | the Tome says the slip can be found; the mode is pressed and setting the arrows by hand steps aside; the rule comes first, with u and v written out and four lines named by number and what they say, the last a shadow; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with the shadow and what is left of u, counted but not as a first try, with a toast and a new pair; a first find is counted as one; the fifth find brings SHADOW MENDER; every button is named; nothing runs off a phone; setting the arrows comes back and the lines go; nothing is saved |
| `crossturn` | the Tome says the cross product can be called in or out; the mode is pressed and turning v by hand steps aside; the task and the rule come first, with four lettered pairs, no turn drawn and the check shut until all four are called; a set of calls with a slip rings only that pair and works its third part, giving no turn away; changing it clears its ring, and the fix is explained with the areas, draws each turn and arrow, shuts the calls and is not a first check; a swap, arrows on one line and a wide turn are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, turning v by hand comes back, and nothing is saved |
| `crossslip` | the Tome says the slip can be found; the mode is pressed and turning v by hand steps aside; the rule comes first, with u and v written out and four lines named by number and what they say, the square test not 0; a line that holds is told so, checked, shut and not counted; the slip after a miss is named, put right and seen square to both u and v, counted but not as a first try, with a toast and a new pair; a first find is counted as one; the fifth find brings CROSS MENDER; every button is named; nothing runs off a phone; turning v by hand comes back and the lines go; nothing is saved |
| `undopick` | the Tome says the undo workshop can be turned round; the workshop opens on building B by hand, and switching to which A⁻¹ puts away the matrices, B, the drawing, the readout and the goals and states the rule first; A is drawn, and four matrices offered two by two, each named by its rows; a wrong pick is named as its slip, followed through the arrow that does not come home beside A⁻¹ worked from the rule, shut and told as not A⁻¹, and is not counted; the right pick sends both arrows home, counts (not as a first try after a miss), toasts and deals a new A; a first try counts as one, and the fifth brings INVERSE READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `undosort` | the Tome says the undo workshop can name the undo; the mode is pressed and building by hand steps aside; the task and the rule come first, with four lettered matrices drawn, no tag drawn and the check shut until all four are named; a set of names with a slip rings only that matrix and works det A and A·A for it, giving no tag away; changing it clears its ring, and the fix is explained with every matrix tagged with what undoes it; three first checks in a row explain a 3×3 turn, a shear and big numbers that undo themselves, find every goal and bring UNDO KEEPER; every button is named, the drawing is named, nothing runs off a phone, building by hand comes back, and the save is unchanged |
| `uvslip` | the Tome says the slip can be found; the mode is pressed and building B by hand steps aside; the rule comes first, with A named by its rows and four lines named by number and what they say, the last A⁻¹; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with the A⁻¹ that brings î and ĵ home, counted but not as a first try, with a toast and a new A; a first find is counted as one; the fifth find brings UNDO MENDER; every button is named; nothing runs off a phone; building B by hand comes back and the lines go; nothing is saved |
| `nullpick` | the Tome says the null space workshop can be turned round; the workshop opens on setting v by hand, and switching to which is crushed puts away the matrices, v, the drawing, the readout and the goals and states the rule first; a flat A is drawn, and four arrows offered two by two, each named by its entries; a wrong pick is named as its slip, dotted with both rows to show where A sends it, shut and told as not crushed, and is not counted; the right pick dots to 0 with both rows, counts (not as a first try after a miss), toasts and deals a new A; a first try counts as one, and the fifth brings NULL SPACE READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `kermatch` | the Tome says the crushes can be matched; switching to match the crush puts away the matrices, v, the drawing, the readout and the goals and states the rule first; four panes each hold an arrow and the line it spans, four flat matrices are drawn as matrices, and no letter or column line gives the answer away; the check stays shut until all four are matched; a check with A and C swapped rings the two arrows picked, multiplies each out, names a column line taken for the crush, and finds nothing; changing a match clears its ring, and the fix checks right without counting as a first check, gives every pane its matrix's letter and column line and finds the column line and the fix with a toast; three first checks in a row explain an arrow along a row and a matrix that crushes its own outputs, find every goal and bring CRUSH MATCHER; every button is named, the drawing is read out, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `nullslip` | the Tome says the slip can be found; switching to find the slip puts away the matrices, v, the drawing, the readout and the goals and states the rule first; the matrix is shown and four lines are offered, each named by its number and what it says; a line that holds is told so, checked, shut and not counted; the slip is named and put right and the wrong arrow is multiplied out, counted, toasted and followed by a new matrix; a first find counts as one; the fifth find brings NULL SPACE MENDER; every button is named, nothing runs off a phone, setting v by hand comes back, and the save is unchanged |
| `grampick` | the Tome says the Gram–Schmidt workshop can be turned round; the workshop opens on taking copies by hand, and switching to which c puts away the pairs, the drawing, the stepper, the readout and the goals and states the rule first; u₁ and u₂ are shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, worked through w · u₁ = u₂ · u₁ − c × (u₁ · u₁) to show which way w leans, shut and told as not c, and is not counted; the right pick brings w · u₁ to 0 and shows w, counts (not as a first try after a miss), toasts and deals a new pair; a first try counts as one, and the fifth brings SHADOW READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `gramturn` | the Tome says each c can be called; the mode is pressed and taking copies by hand steps aside; the task and the rule come first, with four lettered pairs and their c, no w drawn and the check shut until all four are called; a set of calls with a slip rings only that pair and works w · u₁ through, giving no w away; changing it clears its ring, and the fix is explained with a costly copy, a pair with no shadow and every right c, draws each c·u₁ and w with its mark, shuts the calls and is not a first check; a backward shadow and a pair already square are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, taking copies by hand comes back, and nothing is saved |
| `gramslip` | the Tome says the slip can be found; the mode is pressed and taking copies by hand steps aside; the rule comes first, with u₁ and u₂ written out and four lines named by number and what they say, the last a w; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with w square to u₁, counted but not as a first try, with a toast and a new pair; a first find is counted as one; the fifth find brings ANGLE MENDER; every button is named; nothing runs off a phone; taking copies by hand comes back and the lines go; nothing is saved |
| `cofpick` | the Tome says the cofactor workshop can be turned round; the workshop opens on expanding by hand, and switching to which det A puts away the matrices, the grid, the lines, the readout and the goals and states the rule first; A is shown three by three and named row by row, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, the quickest line is pointed out, and it is shut and told as not det A, and is not counted; the right pick works det A along the quickest line, minor by minor, counts (not as a first try after a miss), toasts and deals a new A; a first try counts as one, and the fifth brings DETERMINANT READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `elimpick` | the Tome says the elimination workshop can be turned round; the workshop opens on row operations by hand, and switching to which k puts away the systems, the rows, k, the operations, the drawing, the readout and the goals and states the rule first; both rows are shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, worked through row 2's x coefficient, shut and told as not clearing x, and is not counted; the right pick clears x, reads off y and then x, counts (not as a first try after a miss), toasts and deals new rows; a first try counts as one, and the fifth brings ROW CLEARER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `hoppick` | the Tome says the L'Hôpital workshop can be turned round; the workshop opens on closing in by hand, and switching to which limit puts away the ratios, the drawing, h, the readout and the goals and states the rule first; the ratio is shown as a limit with its 0/0 pointed out, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, worked out, shut and told as not the limit, and is not counted; the right pick works both slopes at the point, counts (not as a first try after a miss), toasts and deals a new ratio; a first try counts as one, and the fifth brings LIMIT HUNTER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `hopsort` | the Tome says the ratios can be sorted; switching to rule or plug in puts away the ratios, the drawing, the stepper, the readout and the goals and states the rule first; four panes each hold a ratio, each is written with its point, and no curves, tangents or limits give the answer away; the check stays shut until all four are sorted; a check with B and C sorted wrongly rings the two ratios, works the lone 0 and the hidden 0/0, and finds nothing; changing a sort clears its ring, and the fix checks right without counting as a first check, gives every pane its limit, its top and bottom and tangent lines only where it is 0/0, and finds the lone 0, the zero limit and the fix with a toast; three first checks in a row explain a log hiding a 0, find every goal and bring RULE KEEPER; every button is named, the drawing is read out, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `newtonpick` | the Tome says the Newton's method workshop can be turned round; the workshop opens on stepping by hand, and switching to which x₁ puts away the curves, the drawing, the steppers, the readout and the goals and states the rule first; the curve and x₀ are shown with f(x₀) and f′(x₀) worked out, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked on the tangent, shut and told as not x₁, and is not counted; the right pick works the step, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings TANGENT RIDER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `newtonturn` | the Tome says each step can be called; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four lettered first guesses labelled by their curves, no curve or tangent drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works f, f′ and the step through, giving no curve away; changing it clears its ring, and the fix is explained with a jump past a root, a step away from every root, a flat tangent and every next guess, draws each curve with its tangent and mark, shuts the calls and is not a first check; two more jumps past a root are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `newtonslip` | the Tome says the slip can be found; the mode is pressed and stepping by hand steps aside; the rule comes first, then the curve and its first guess and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked on the tangent, counted, toasted and followed by a new curve; a first find is counted apart; the fifth find brings STEP MENDER; every button is named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `avgpick` | the Tome says the water level workshop can be turned round; the workshop opens on levelling by hand, and switching to which level puts away the curves, the drawing, the level, the readout and the goals and states the rule first; the curve and its interval are shown with the area and the width, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by what its level holds, shut and told as not the average, and is not counted; the right pick divides the area by the width, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings LEVEL KEEPER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `avgturn` | the Tome says each average can be called; the mode is pressed and levelling by hand steps aside; the task and the rule come first, with four lettered panes drawing each curve on its interval with a level at the middle, no average drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through with f″ at the middle and the exact average; changing it clears its ring, and the fix is explained with a curve that bends both ways, a cubic that comes out level and one that bends down, draws every average in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, levelling by hand comes back, and nothing is saved |
| `agslip` | the Tome says the slip can be found; the mode is pressed and levelling by hand steps aside; the rule comes first, with the curve and its interval written out and four lines named by number and what they say, the last an average; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with the level that holds the area, counted but not as a first try, with a toast and a new curve; a first find is counted as one; the fifth find brings LEVEL MENDER; every button is named; nothing runs off a phone; levelling by hand comes back and the lines go; nothing is saved |
| `geopick` | the Tome says the geometric series workshop can be turned round; the workshop opens on adding by hand, and switching to which sum puts away the series, the drawing, the stepper, the readout and the goals and states the rule first; the first four terms are shown with a and r, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked against S = a + rS, shut and told as not the sum, and is not counted; the right pick works a/(1 − r) and checks it, counts (not as a first try after a miss), toasts and deals a new series; a first try counts as one, and the fifth brings TAIL TAMER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `georeach` | the Tome says the geometric series workshop can put x in the ratio; switching to how far puts the staircase away; Σ xⁿ/5ⁿ opens at its centre, where every term is 0, with the interval from −5 to 5 drawn between two open ends; x = 3 works t = 3/5, S₂₀ ≈ 1.4999 and the endless sum 3/2; x = 6 runs away, is found with a toast, and moves the marker right in another colour; the stepper stops at 10; on Σ (x − 2)ⁿ/3ⁿ, x = −1 is an end where the ratio is exactly 1 and the terms swing ±1; on Σ n·xⁿ/2ⁿ, x = 3/2 is the furthest step that adds up, with the sum t/(1 − t)² = 12 and R still 2; on Σ x²ⁿ/4ⁿ the ratio is 1 at x = −2, the root of 4, which brings MASTER OF THE RADIUS; every button is named, twelve bars are drawn, nothing runs off a phone, the staircase comes back, and the save is unchanged |
| `geoslip` | the Tome says the slip can be found; the mode is pressed and adding by hand steps aside; the rule comes first, then an endless series and four numbered lines adding it up, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the endless sum, counted and toasted, and a new series follows; a first find is counted apart; the fifth brings SUM MENDER; every button is named, it fits a phone, adding by hand comes back, and nothing is saved |
| `rowmoves` | the Tome says the cofactor workshop can use row moves; switching to row moves puts the hands-on workshop away; the plain matrix opens with det A = det M and three entries to clear; taking R1 from R2 leaves the tally at 1 and is found with a toast; cleared entries change colour; more additions leave it triangular, det A = −6 is read off the diagonal and the six moves are counted, by additions alone; undo takes the last move back; halving row 1 of the shared-factor matrix doubles the tally to 2; the 0 in the corner calls for a swap, the swap flips the tally, and working it down gives det A = (−2) × 11 = −22 and MASTER OF ROW MOVES; the row being changed cannot be used as well, every button is named, nothing runs off a phone, the hands-on workshop comes back, and the save is unchanged |
| `cofslip` | the Tome says the slip can be found; the mode is pressed and expanding by hand steps aside; the rule and A come first, A named row by row, then four numbered lines; a line that holds is shut, told as holding and checked from the entries it keeps; the slip is found, counted, toasted, named, put right and checked down column 1, and a new A follows; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, the hand workshop comes back, and nothing is saved |
| `elimcramer` | the Tome says the elimination workshop can use Cramer's rule; switching to it puts the row workshop away; the first system is read as columns, det A = −2 is the blue area, and b's place is asked; b in column 1 gives x = −2/(−2) = 1 with the gold parallelogram and a toast, and says why the areas work; b in column 2 gives y = 2 and checks both equations; b = (5, 10) lies on the line of a₂ and gives x = 0; one step on x is −1 and the gold parallelogram is dashed; the flat system has nothing to divide by and brings MASTER OF CRAMER'S RULE; the steppers stop at 12, every button is named, nothing runs off a phone, the row workshop comes back, and the save is unchanged |
| `elimslip` | the Tome says the slip can be found; the mode is pressed and row operations by hand steps aside; the rule and the rows come first, then four numbered lines; a line that holds is shut, told as holding and checked against the line before; the slip is found, counted, toasted, named, put right and checked in row 2, and a new system follows; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, the hand workshop comes back, and nothing is saved |
| `ladpick` | the Tome says the ladder workshop can be turned round; the workshop opens on sliding by hand, and switching to which speed puts away the ladders, the drawing, the stepper, the readout and the goals and states the rule first; the ladder is shown with x, x′ and y, and four numbers offered two by two, each named by its value in m/s; a wrong pick is named as its slip, checked against x·x′ + y·y′ = 0, shut and told as not the speed, and is not counted; the right pick works −x·x′/y and checks it, counts (not as a first try after a miss), toasts and deals a new ladder; a first try counts as one, and the fifth brings LADDER READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `ladderturn` | the Tome says each ladder can be called; the mode is pressed and sliding by hand steps aside; the task and the rule come first, with four lettered panes labelled by their length and foot speed, no ladder or top drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works y and x/y through, giving no ladder away; changing it clears its ring, and the fix is explained with a foot past halfway, a ladder at 45°, a fast foot and every x/y, draws each ladder with its top and mark, shuts the calls and is not a first check; a short ladder past halfway and a top whose height is a root are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, sliding by hand comes back, and nothing is saved |
| `ladslip` | the Tome says the slip can be found; the mode is pressed and sliding by hand steps aside; the rule comes first, then a ladder with its length, foot and foot's speed but not its height, and four numbered lines working out the top's speed, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the top's speed, counted and toasted, and a new ladder follows; a first find is counted apart; the fifth brings LADDER MENDER; every button is named, it fits a phone, sliding by hand comes back, and nothing is saved |
| `imppick` | the Tome says the implicit slope workshop can be turned round; the workshop opens on stepping by hand, and switching to which slope puts away the curves, the drawing, the stepper, the readout and the goals and states the rule first; the curve is shown with its point and a, b and c, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked against 2ax + by + (bx + 2cy)·y′ = 0, shut and told as not the slope, and is not counted; the right pick works the top and bottom out and checks them, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings SLOPE UNVEILER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `impturn` | the Tome says each tangent can be called; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four lettered points labelled by their curves, no curve or tangent drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works y′ through, giving no curve away; changing it clears its ring, and the fix is explained with a hyperbola that rises where a circle falls, an upright and a flat tangent and every slope, draws each curve (the hyperbola in two branches) with its tangent and mark, shuts the calls and is not a first check; a hyperbola's flat tip and a curve rising where a circle falls are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `covpick` | the Tome says the cover-up workshop can be turned round; the workshop opens on covering up by hand, and switching to which A puts away the fractions, the drawing, the stepper, the keep button, the readout and the goals and states the rule first; the fraction is shown split as A and B, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked against the cleared equation at x = r, shut and told as not A, and is not counted; the right pick works the top and what is left of the bottom out and checks them, counts (not as a first try after a miss), toasts and deals a new fraction; a first try counts as one, and the fifth brings COVER-UP ARTIST; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `coverturn` | the Tome says A and B can be compared; the mode is pressed and covering up by hand steps aside; the task and the rule come first, with four lettered panes writing each fraction top over bottom and its split with A and B in two colours, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works both cover-ups through; changing it clears its ring, and the fix is explained with an even split, a factor that cancels and a trap, writes A and B in, sets them on a number line with the bigger to the right, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, covering up by hand comes back, and nothing is saved |
| `coverslip` | the Tome says the slip can be found; the mode is pressed and covering up by hand steps aside; the rule comes first, with the fraction and its split and four lines named by their number and what they say; a line that holds is shut, told as holding and checked; the slip is named and put right, with A checked against the cleared equation at x = r, counted, toasted, and followed by a new fraction; a first find is counted apart, and the fifth find brings a banner; every button is named, it fits a phone, covering up by hand comes back, and nothing is saved |
| `trigpick` | the Tome says the trig integral workshop can be turned round; the workshop opens on undoing a wave by hand, and switching to which c puts away the targets, the drawing, F, the wave buttons, the stepper, the readout and the goals and states the rule first; the wave is shown with its antiderivative, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by differentiating its F back, shut and told as not c, and is not counted; the right pick works its slope out and checks it, counts (not as a first try after a miss), toasts and deals a new wave; a first try counts as one, and the fifth brings WAVE UNDOER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `trigturn` | the Tome says each guess at undoing a wave can be called; the mode is pressed and undoing a wave by hand steps aside; the task and the rule come first, with four lettered panes each writing its f and its guess F and dashing f in gold, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works F′ through; changing it clears its ring, and the fix is explained with a minus kept, a half inside and a guess that multiplied by k, draws each F′ in green (on f where F is right), writes in how many f's it makes, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, undoing by hand comes back, and nothing is saved |
| `trigslip` | the Tome says the slip can be found; the mode is pressed and undoing a wave by hand steps aside; the rule comes first, with the wave and three lines named by their number and what they say; a line that holds is shut, told as holding and checked; the slip is named and put right, with the slope of the right F checked to be the wave, counted, toasted, and followed by a new wave; a first find is counted apart, and the fifth find brings a banner; every button is named, it fits a phone, undoing by hand comes back, and nothing is saved |
| `flippick` | the Tome says the bend workshop can be turned round; the workshop opens on sliding along by hand, and switching to where does it flip puts away the curves, the drawing, the stepper, the readout and the goals and states the rule first; the cubic is shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by putting it into f″, shut and told as not where it flips, and is not counted; the right pick works f″ out to 0 there, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings BEND SPOTTER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `shaperead` | the Tome says the shape can be read; the mode is pressed and sliding by hand steps aside; the task and the rule come first, with four lettered points, no tangent and the check shut until all eight answers are set; a reading with a slip rings only that point and works f′ and f″ there, giving no tangent away; changing it clears its ring, and the fix is explained, draws each tangent in the colour of its bend, shuts the answers and is not a first check; a cup that falls and a cap that climbs are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, sliding by hand comes back, and nothing is saved |
| `flipslip` | the Tome says the slip can be found; the mode is pressed and sliding by hand steps aside; the rule comes first; the cubic and four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and the true flip put back into f″, counted and toasted, with a new cubic; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, sliding by hand comes back, and nothing is saved |
| `tailpick` | the Tome says the endless area workshop can be turned round; the workshop opens on pushing b out by hand, and switching to where does it close in puts away the curves, the drawing, the stepper, the readout and the goals and states the rule first; the endless integral is shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by the slope of the area out to b, shut and told as not where it closes in, and is not counted; the right pick works c × (p − 1) back to a, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings AREA TAMER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `tailsort` | the Tome says the endless areas can be called; switching to close in or run off puts away the curves, the drawing, the stepper, the readout and the goals and states the rule first; four panes each hold a curve and its area, each area is written as it is met, and no bars or ends give the answer away; the check stays shut until all four are called; a check with B and D called wrongly rings the two areas, works their p and their doublings, and finds nothing; changing a call clears its ring, and the fix checks right without counting as a first check, gives every pane its doubling bars and where it ends up, and finds the borderline, a root and the fix with a toast; three first checks in a row explain a big number in front and a cube root that closes in, find every goal and bring TAIL READER; every button is named, the drawing is read out, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `tailslip` | the Tome says the slip can be found; the mode is pressed and pushing by hand steps aside; the rule comes first; the curve and four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and the true area checked by the slope of the area out to b, counted and toasted, with a new curve; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, pushing by hand comes back, and nothing is saved |
| `growpick` | the Tome says the growth integral workshop can be turned round; the workshop opens on fitting F by hand, and switching to which number in front puts away the curves, the field, the steppers, the exponent buttons, the readout and the goals and states the rule first; the integral is shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by the chain rule, shut and told as not the number in front, and is not counted; the right pick works c × k back to a, counts (not as a first try after a miss), toasts and deals a new exponential; a first try counts as one, and the fifth brings GROWTH TAMER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `seriespick` | the Tome says the Taylor workshop can be turned round; the workshop opens on building the series by hand, and switching to which coefficient puts away the curves, the drawing, the steppers, the readout and the goals and states the rule first; the exponential and the power are shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by Taylor's rule, shut and told as not the coefficient, and is not counted; the right pick works c × n! back to the slope taken n times at 0, counts (not as a first try after a miss), toasts and deals a new term; a first try counts as one, and the fifth brings SERIES READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `taylorturn` | the Tome says each cut-off series can be called; the mode is pressed and building by hand steps aside; the task and the rule come first, with four lettered panes giving each polynomial and its x, a gold dot on each function, no polynomial drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works P, f and the first term left out through, giving no polynomial away; changing it clears its ring, and the fix is explained with eˣ at a negative x, a missing power and x = 0, draws every polynomial with each pane marked, shuts the calls and is not a first check; a constant P and a skip two powers on are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, building by hand comes back, and nothing is saved |
| `taylormatch` | the Tome says the functions can be matched up; the mode is pressed and building by hand steps aside; the task and the rule come first, with the four polynomials listed and drawn by number, the four functions lettered, no function or letter drawn and the check shut until all four are matched; a matching with a slip rings only the polynomials picked wrongly and works each function's value, slope and bend at 0, giving no match away; changing it clears its ring, and the fix explains the pair told apart by the x² term and the function bending down, dashes each function over its polynomial with its letter and its dot at 0, shuts the matches and is not a first check; a function with no x² term is explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, building by hand comes back, and nothing is saved |
| `seriesslip` | the Tome says the slip can be found; the mode is pressed and building by hand steps aside; the rule comes first, with the term and three lines named by their number and what they say; a line that holds is shut, told as holding and checked; the slip is named and put right, with c × n! checked to be the slope taken n times at 0, counted, toasted, and followed by a new term; a first find is counted apart and the fifth brings a banner; every button is named, it fits a phone, building by hand comes back, and nothing is saved |
| `lathepick` | the Tome says the lathe workshop can be turned round; the workshop opens on measuring by hand, and switching to which volume puts away the solids, the drawing, the stepper, the readout and the goals and states the rule first; the curve and its ends are shown, and four volumes offered two by two, each named by its value; a wrong pick is named as its slip, checked by its slope in b against the end disk, shut and told as not the volume, and is not counted; the right pick works π∫ y² dx out, counts (not as a first try after a miss), toasts and deals a new solid; a first try counts as one, and the fifth brings MASTER TURNER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `latheturn` | the Tome says the solids can be weighed against each other; the mode is pressed and measuring by hand steps aside; the task and the rule come first, with four lettered panes drawing both curves and their mirrors about the axis, no volume written and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through with both integrals; changing it clears its ring, and the fix is explained with a pair of equal areas, a curve below the axis and two curves alike, writes every volume in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, measuring by hand comes back, and nothing is saved |
| `latheslip` | the Tome says the slip can be found; the mode is pressed and measuring by hand steps aside; the rule comes first, then a curve and its ends, and four numbered lines working out its volume, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the volume, counted and toasted, and a new solid follows; a first find is counted apart; the fifth brings LATHE MENDER; every button is named, it fits a phone, measuring by hand comes back, and nothing is saved |
| `hillpick` | the Tome says the hillwalker workshop can be turned round; the workshop opens on walking it by hand, and switching to which slope puts away the hills, the map, the turn buttons, the readout and the goals and states the rule first; the hill, the point and the heading are shown, and four slopes offered two by two, each named by its value; a wrong pick is named as its slip, checked by a step of 5 along û against 5 times the slope plus the bend, shut and told as not the slope, and is not counted; the right pick works ∇f · û out, counts (not as a first try after a miss), toasts and deals a new hill; a first try counts as one, and the fifth brings TRAIL READER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `hillfence` | the Tome says the hillwalker workshop can walk a fence; switching to it puts the hands-on workshop away; the round bowl opens at (0, 4) with f = 16, works ∇f = ⟨0, 8⟩ and ∇g = ⟨1, 1⟩, finds the slope along the fence −8 so f still falls, checks the posts either side, and says the y-axis is nothing special; walking back stops at (−1, 5), checked with one post, and walking on finds the axis; (2, 2) is the lowest point with λ = 4, both posts beside it higher and ∇f drawn in line with ∇g; on the oval bowl the post nearest the middle, (2, 2), still falls and says so, and (3, 1) is lowest with λ = 6; on the slanted fence (1, 2) is lowest with λ = 2 and brings the banner; the walk stops at (5, 0); every button is named, the drawing is named, it fits a phone, the hands-on workshop comes back, and nothing is saved |
| `hillslip` | the Tome says the slip can be found; the mode is pressed and walking by hand steps aside; the rule comes first; the hill, point and heading and four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and the true slope checked by a step along û, counted and toasted, with a new hill; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, walking by hand comes back, and nothing is saved |
| `pathpick` | the Tome says the path chain workshop can be turned round; the workshop opens on walking it by hand, and switching to which rate puts away the hills, the drawing, the t stepper, the slip modes, the readout and the goals and states the rule first; the hill, the path and the moment are shown, and four numbers offered two by two, each named by its value; a wrong pick is named as its slip, checked by a nudge in t against the rise it would give, shut and told as not dz/dt, and is not counted; the right pick works both parts of dz/dt out, counts (not as a first try after a miss), toasts and deals a new hill and path; a first try counts as one, and the fifth brings PATHFINDER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `pathturn` | the Tome says each walker can be called; the mode is pressed and the hills, the figure, the steps, the slips, the readout and the goals step aside; the rule comes first; four panes write the hill, the moment and the path, and draw nothing; the check stays shut until all four are called; a slip rings just that pane and works dz/dt through; fixed and checked again, z is drawn against t near the moment with its tangent, tilted up, flat, down and up as called, and each dz/dt written in; three first checks in a row find every goal and bring CONTOUR READER; every button is named, it fits a phone, walking by hand comes back, and the save is unchanged |
| `pathslip` | the Tome says the slip can be found; the mode is pressed and walking by hand steps aside; the rule comes first, with the story and four lines named by number and what they say, the last dz/dt; a line that holds is told so, checked, shut and not counted; the slip after a miss is named, put right with a nudge of t agreeing, counted and toasted, and a new story follows; a first find is counted apart and the fifth brings a banner; every button is named, it fits a phone, walking by hand comes back and nothing is saved |
| `powpick` | the Tome says the diagonal workshop can be turned round; the workshop opens on building P by hand, and switching to which Aⁿv puts away the matrices, the drawing, the columns of P, the readout and the goals and states the rule first; A, its eigenvectors and v are shown, with the power asked for, and four vectors offered two by two, each named by its value; a wrong pick is named as its slip, checked in eigenvector parts, shut and told as not Aⁿv, and is not counted; the right pick works Aⁿv out part by part, counts (not as a first try after a miss), toasts and deals a new A; a first try counts as one, and the fifth brings POWER BROKER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `flowmatch` | the Tome says a flow can be matched; the mode is pressed and the hand workshop steps aside; 80 arrows are drawn, each along A times its point, and four matrices offered; the rule comes before any pick; a wrong pick is caught at the first arrow it turns, with its own arrow and a ring drawn, and shut; the match is explained by its eigenvalues and is not a first try after a miss; three first tries in a row are counted; every goal can be found with the buttons and the last brings a banner; every button is named, the drawing is named, it fits a phone, the hand workshop comes back, and nothing is saved |
| `diagslip` | the Tome says the slip can be found; the mode is pressed and building P by hand steps aside; the rule comes first, then A by its rows, its eigenvectors with their eigenvalues and v, and four numbered lines working out Aⁿv, each named by its number and what it says; a line that holds is told so, shut and not counted; the slip is named and put right with Aⁿv, counted, toasted, and a new one dealt with all four lines open; a first find is counted apart; the fifth brings POWER MENDER; every button is named, it fits a phone, building P by hand comes back and nothing is saved |
| `tanpick` | the Tome says the tangent plane workshop can be turned round; the workshop opens on building a plane by hand, and switching to which plane puts away the surfaces, the slices, the plane, its steppers, the readout and the goals and states the rule first; the surface and the point are shown, and four planes offered one under another, each named by its plane; a wrong slope is named as its slip and checked by a step of 1, a wrong height named and checked at the point, each shut and told as not the tangent plane, and neither counted; the right pick works the height and both slopes out, counts (not as a first try after a miss), toasts and deals a new surface; a first try counts as one, and the fifth brings PLANE TOUCHER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `planeturn` | the Tome says each surface can be called; the mode is pressed and building by hand steps aside; the task and the rule come first, with four lettered panes giving each surface and point, the slices along x and y, the plane as the middle line, no diagonal drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through, naming the diagonal that lands on the other side and giving no diagonal away; changing it clears its ring, and the fix is explained with a twisted saddle, a saddle of opposite signs and a dome, draws both diagonals with each pane marked, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, building by hand comes back, and nothing is saved |
| `tanslip` | the Tome says the slip can be found; the mode is pressed and building by hand steps aside; the rule comes first, with the surface and the point written out and four lines named by number and what they say, the last a plane; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with the tangent plane, counted but not as a first try, with a toast and a new surface; a first find is counted as one; the fifth find brings PLANE MENDER; every button is named; nothing runs off a phone; building by hand comes back and the lines go; nothing is saved |
| `cisternpick` | the Tome says the cistern workshop can be turned round; the workshop opens on stepping a spring by hand, and switching to which total puts away the springs, the figure, the stepper, the readout and the goals and states the rule first; the flow is shown and four totals offered, each named by its number; two wrong picks are each named as their slip and checked by differentiating their G, shut and told as not the total, and not counted; the right pick works F(T) out term by term, counts (not as a first try after a miss), toasts and deals a new spring; a first try counts as one, and the fifth brings CISTERN KEEPER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `cisternsketch` | the Tome says the total can be sketched by hand; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four hours unset, the check shut, the first hour shaded gold and F(0) = 0 drawn; a sketch with a slip rings only that hour and works its area as a trapezoid, giving nothing away; changing it clears its ring, and the fix is explained, draws the true F, shuts the totals and is not a first check; a dip's second hour shades red then gold; a peak, a dip and a steady drain are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; totals stop at 8 and −8; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `cisternslip` | the Tome says the slip can be found; the mode is pressed and stepping by hand steps aside; the rule comes first; the spring and the hours; four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and checked by F′ = f, counted and toasted, with a new spring; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `invpick` | the Tome says the inverse slope workshop can be turned round; the workshop opens on mirroring a curve by hand, and switching to which slope puts away the curves, the figure, the stepper, the modes, the readout and the goals and states the rule first; a rising curve and the point it sends to u are shown, and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked against g′(u) × f′(p) = 1, shut and told as not g′(u), and not counted; the right pick works f′ at the point out and flips it, counts (not as a first try after a miss), toasts and deals a new curve; a first try counts as one, and the fifth brings SLOPE FLIPPER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `invturn` | the Tome says each inverse slope can be called; the mode is pressed and mirroring by hand steps aside; the task and the rule come first, with four lettered panes giving each f and u, a blue dot at (x, u) on each curve, no mirror drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works x, f′(x) and the flip through, giving no mirror away; changing it clears its ring, and the fix is explained with f′ taken at u, a slope of exactly 1 and a falling curve, draws every mirror with each pane marked, shuts the calls and is not a first check; a wall from f′ = 0 at u and a falling curve's size are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, mirroring by hand comes back, and nothing is saved |
| `invslip` | the Tome says the slip can be found; the mode is pressed and mirroring by hand steps aside; the rule comes first, then f, its inverse and u, and four numbered lines working g′(u), each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with g′(u) × f′(x) = 1, counted and toasted, and a new curve follows; a first find is counted apart; the fifth brings a banner; every button is named, it fits a phone, mirroring by hand comes back, and nothing is saved |
| `hzpick` | the Tome says the horizon workshop can be turned round; the workshop opens on stepping x out by hand, and switching to where does it head puts away the fractions, the figure, the stepper, the readout and the goals and states the rule first; a fraction is shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the biggest-power part of the gap, shut and told as not where f heads, and not counted; the right pick divides top and bottom by the biggest power, counts (not as a first try after a miss), toasts and deals a new fraction; a first try counts as one, and the fifth brings HORIZON GAZER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `hzrace` | the Tome says a race can be ranked; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with the four at x = 10 drawn biggest on top with their values, no place called and the check shut; a tap places the next function, slowest first, and names the next place, and a second tap takes one out; a slip rings just the two wrong places and works the pair the wrong way round, with nothing found; taking them out clears the rings, and the fix is explained, shuts the functions and is not a first check; a late winner is explained and its overtake drawn in gold; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `hzslip` | the Tome says the horizon workshop's slip can be found; switching to find the slip puts away stepping it out by hand, states the rule first and shows the fraction and four numbered lines, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named, put right and checked against f at x = 1000, counted and toasted, and a new fraction follows; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, stepping it out by hand comes back, and nothing is saved |
| `fitpick` | the Tome says the best fit workshop can be turned round; the workshop opens on setting the line by hand, and switching to which slope fits best puts away the sets, the steppers, the figure, the readout and the goals and states the rule first; a few points are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the misses from the middle point times their x gaps, shut and told as not the best slope, and not counted; the right pick works the slope from the two sums, counts (not as a first try after a miss), toasts and deals new points; a first try counts as one, and the fifth brings LINE LAYER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `fitrank` | the Tome says the lines can be ranked; the mode is pressed and the hands-on workshop steps aside; the task and the rule come first, with four panes each holding its line, the five points and their misses, no rank or total shown and the check shut until all four are ranked; a ranking with slips rings only the lines ranked wrongly and works their misses, squares and totals; changing a rank clears its ring, and the fix gives each pane its rank and total, shuts the ranks and is not a first check; a line with smaller misses that loses once squared, misses that add up to 0 and a line through two points beaten are explained; three first checks in a row are counted; every goal can be found and the last brings LINE JUDGE; every button and the drawing are named, it fits a phone, the hand workshop comes back, and nothing is saved |
| `fitslip` | the Tome says the slip can be found; the mode is pressed and setting the line by hand steps aside; the rule comes first, then three points and four numbered lines working out the slope of the best line through them, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the middle point and the best line's slope, counted and toasted, and new points follow; a first find is counted apart; the fifth brings FIT MENDER; every button is named, it fits a phone, setting the line by hand comes back, and nothing is saved |
| `buildpick` | the Tome says the biggest build workshop can be turned round; the workshop opens on stepping x by hand, and switching to which width holds most puts away the builds, the figure, the stepper, the readout and the goals and states the rule first; a fence and a paddock count are shown and four widths offered, each named by its width; two wrong picks are each named as their slip and checked by the slope of the area, shut and told as not holding the most, and not counted; the right pick solves A′(x) = 0, counts (not as a first try after a miss), toasts and deals a new pen; a first try counts as one, and the fifth brings PADDOCK PLANNER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `optturn` | the Tome says each flat spot can be called; the mode is pressed and stepping by hand steps aside; the task and the rule come first, with four lettered panes giving each slope and its x, a gold dot where each slope is 0, no f drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works f′ half a step either side through, giving no f away; changing it clears its ring, and the fix is explained with a squared factor, a cubed one and a − out front, draws every f with each pane marked, shuts the calls and is not a first check; a squared factor away from 0 and a cubed x are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, stepping by hand comes back, and nothing is saved |
| `optslip` | the Tome says the slip can be found; the mode is pressed and stepping it by hand steps aside; the rule comes first, then the fence, and four numbered lines working out the paddock that holds the most, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the true best width, counted and toasted, and a new fence follows; a first find is counted apart; the fifth brings FENCE MENDER; every button is named, it fits a phone, stepping it by hand comes back, and nothing is saved |
| `slicepick` | the Tome says the slice workshop can be turned round; the workshop opens on sweeping by hand, and switching to which volume puts away the functions, the hold, the figure, the stepper, the readout and the goals and states the rule first; a plane and a rectangle are shown and four volumes offered, each named by its volume; two wrong picks are each named as their slip and checked by how the volume grows with its far edge, shut and told as not the volume, and not counted; the right pick sweeps the slices across, counts (not as a first try after a miss), toasts and deals a new solid; a first try counts as one, and the fifth brings MASTER SLICER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `sliceslip` | the Tome says the slice workshop's slip can be found; switching to find the slip puts away the functions, the hold, the figure, the stepper, the readout and the goals and states the rule first; the plane is shown and four lines are offered, each named by its number and what it says; a line that holds is shut, told as holding and not counted; the slip after a miss is named, put right and the volume checked as the base times the height over the middle, counted but not as a first try, toasted, and a new plane follows with all four lines open; a first find counts as one, and the fifth brings SLICE MENDER; every button is named, nothing runs off a phone, sweeping by hand comes back, and the save is unchanged |
| `sliceturn` | the Tome says the solids can be set against a box; the mode is pressed and sweeping by hand steps aside; the task and the rule come first, with four lettered panes writing each plane in gold and its box in blue over a rectangle drawn to its sides, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works its centre height through; changing it clears its ring, and the fix is explained with a match, a climb against a fall and a level plane, writes the corner heights, centres and volumes in, marks each centre in the middle of its rectangle and each pane, shuts the calls and is not a first check; a level plane over an odd side is worked in halves; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, sweeping by hand comes back, and nothing is saved |
| `swappick` | the Tome says the swap workshop can be turned round; the workshop opens on picking a u by hand, and switching to which number in front puts away the integrals, the figure, the u buttons, the readout and the goals and states the rule first; an integral and its answer with k in front are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the chain rule, shut and told as not the number in front, and not counted; the right pick works the swap through, counts (not as a first try after a miss), toasts and deals a new integral; a first try counts as one, and the fifth brings BRACKET BREAKER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `swapturn` | the Tome says du can be checked before swapping; the mode is pressed and picking a u by hand steps aside; the task and the rule come first, with four lettered panes writing each integral, what stands outside in blue and the bracket in gold, and its u, with no du written and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through with u and du; changing it clears its ring, and the fix is explained with a number brought out front, a minus carried in du and an x left over, writes every du and swap in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, picking a u by hand comes back, and nothing is saved |
| `swapslip` | the Tome says the slip can be found; the mode is pressed and picking a u by hand steps aside; the rule comes first, then the integral and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked by the chain rule, counted, toasted and followed by a new integral; a first find is counted apart; the fifth find brings BRACKET MENDER; every button is named, nothing runs off a phone, picking a u by hand comes back with the lines put away, and nothing is saved |
| `impslip` | the Tome says the slip can be found; the mode is pressed and stepping by hand steps aside; the rule comes first, then the curve and the point and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked in line 1, counted, toasted and followed by a new curve; a first find is counted apart; the fifth find brings CURVE MENDER; every button is named, nothing runs off a phone, stepping by hand comes back with the lines put away, and nothing is saved |
| `hopslip` | the Tome says the slip can be found; the mode is pressed and closing in by hand steps aside; the rule comes first, then the 0/0 ratio and its point and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked by the ratio a hair from the point, counted, toasted and followed by a new ratio; a first find is counted apart; the fifth find brings RATIO MENDER; every button is named, it fits a phone, closing in by hand comes back, and nothing is saved |
| `splitpick` | the Tome says the two castles workshop can be turned round; the workshop opens on running the nights by hand, and switching to which split puts away the rules, the figure, the steppers, the readout and the goals and states the rule first; how the knights ride is shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by riding one night from them, shut and told as not the steady split, and not counted; the right pick works the balance through, counts (not as a first try after a miss), toasts and deals a new rule; a first try counts as one, and the fifth brings KEEPER OF THE SPLIT; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `castleturn` | the Tome says each night can be called; the mode is pressed and running the nights by hand steps aside; the task and the rule come first, with four lettered castle pairs, no next night drawn and the check shut until all four are called; a set of calls with a slip rings only that pair and works both flows, giving no next night away; changing it clears its ring, and the fix is explained with a steady split, a castle against its size and every next night, outlines each with its change, shuts the calls and is not a first check; an empty B and an empty A are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, running the nights by hand comes back, and nothing is saved |
| `castleslip` | the Tome says the slip can be found; the mode is pressed and running the nights by hand steps aside; the rule comes first; four lines, each named by its number and what it says; a line that holds is shut and checked; the slip is named, put right and checked by the riders each way, counted and toasted, with new castles; a first find counts apart; the fifth find brings a banner; every button is named, it fits a phone, the nights by hand come back, and nothing is saved |
| `partspick` | the Tome says the parts workshop can be turned round; the workshop opens on picking a split by hand, and switching to which number alone puts away the integrals, the figure, the split buttons, the readout and the goals and states the rule first; the integral and its answer with B alone are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the product rule, shut and told as not the number alone, and not counted; the right pick works the parts through, counts (not as a first try after a miss), toasts and deals a new integral; a first try counts as one, and the fifth brings PARTS MASTER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `partsturn` | the Tome says a split can be judged before it is worked; the mode is pressed and picking a split by hand steps aside; the task and the rule come first, with four lettered panes writing each integral with u in blue and dv in gold, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through with du and v; changing it clears its ring, and the fix is explained with an ln that vanishes, a split that comes back round and one that makes it worse, writes every du, v and what parts leaves in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, picking a split by hand comes back, and nothing is saved |
| `partsslip` | the Tome says the slip can be found; the mode is pressed and picking a split by hand steps aside; the rule comes first, then the integral and four numbered lines each named by what it says; a line that holds is shut and told as holding; the slip after a miss is named, put right, checked by its slope, counted, toasted and followed by a new integral; a first find is counted apart; the fifth find brings SPLIT MENDER; every button is named, nothing runs off a phone, picking a split by hand comes back with the lines put away, and nothing is saved |
| `secantpick` | the Tome says the slope workshop can be turned round; the workshop opens on closing in by hand, and switching to which slope puts away the curves, the figure, the steppers, the side switch, the readout and the goals and states the rule first; the curve and the step are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the line they draw from the first point, shut and told as not the secant's slope, and not counted; the right pick works rise over run through, counts (not as a first try after a miss), toasts and deals a new secant; a first try counts as one, and the fifth brings SECANT SEER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `secturn` | the Tome says each secant can be called; the mode is pressed and closing in by hand steps aside; the task and the rule come first, with four lettered panes giving each curve, a and h, a red dot at a and a blue one at a + h, no secant or tangent drawn and the check shut until all four are called; a set of calls with a slip rings only that pane and works the secant's slope and f′(a) through, giving no line away; changing it clears its ring, and the fix is explained with a step to the left, a straight line and a curve bending down, draws every secant and tangent with each pane marked, shuts the calls and is not a first check; a step left on a curve bending down and a curve bending down stepped right are explained; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, closing in by hand comes back, and nothing is saved |
| `sloperank` | the Tome says the slopes can be ranked; the mode is pressed and closing in by hand steps aside; the task and the rule come first, with four lettered panes each with its curve, its point and a level line, no tangent drawn and the check shut until all four are ranked; a ranking with a slip rings only that pane and works f′(a) by the power rule, giving no tangent away; changing it clears its ring, and the fix explains a higher point ranked lower, one curve met at two points and a level tangent, draws each tangent with its rank, shuts the ranks and is not a first check; a fall ranks below a level tangent; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, closing in by hand comes back, and nothing is saved |
| `secslip` | the Tome says the slope workshop's slip can be found; switching to find the slip puts away closing in by hand, states the rule first and shows the curve, the point, the step and four numbered lines, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named, put right and checked against c(2a + h) + p, counted and toasted, and a new curve follows; a first find is counted apart; the fifth find brings a banner; every button is named, it fits a phone, closing in by hand comes back, and nothing is saved |
| `descentpick` | the Tome says the downhill workshop can be turned round; the workshop opens on walking by hand, and switching to which step puts away the step sizes, the figure, the step buttons, the readout and the goals and states the rule first; the valley, the start and the step size are shown and four numbers offered, each named by its number; two wrong picks are each named as their slip and checked by the slope their step would need, shut and told as not where the step lands, and not counted; the right pick works the step through, counts (not as a first try after a miss), toasts and deals a new valley; a first try counts as one, and the fifth brings VALLEY STEPPER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `contourmatch` | the Tome says a contour map can be read; the mode is pressed and the walk by hand steps aside; five contours are drawn and four functions offered; the rule comes before any pick; a wrong pick is caught at two points on one contour, with its own contour and both points drawn, and shut; the match is explained and is not a first try after a miss; three first tries in a row are counted; every goal can be found with the buttons and the last brings a banner; every button is named, the drawing is named, it fits a phone, the walk comes back, and nothing is saved |
| `descentslip` | the Tome says the slip can be found; the mode is pressed and the walk by hand steps aside; the rule comes first, then the start and the step size, and four numbered lines working out one step downhill, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with where the step truly lands, counted and toasted, and a new step follows; a first find is counted apart; the fifth brings VALLEY MENDER; every button is named, it fits a phone, the walk by hand comes back, and nothing is saved |
| `arrowpick` | the Tome says the arrow workshop can be turned round; the workshop opens on building by hand, and switching to how long puts away the pairs, the figure, the k buttons, the add button, the readout and the goals and states the rule first; u, v and k are shown and four lengths offered, each named by its length; two wrong picks are each named as their slip and checked by Pythagoras backwards, shut and told as not the length of w, and not counted; the right pick builds w part by part and measures it, counts (not as a first try after a miss), toasts and deals a new pair; a first try counts as one, and the fifth brings ARROW MEASURER; every button is named, nothing runs off a phone, the workshop comes back, and the save is unchanged |
| `arrowturn` | the Tome says the diagonals can be weighed; the mode is pressed and building by hand steps aside; the task and the rule come first, with four lettered panes writing u in blue and v in gold and drawing both from the origin, nothing worked and the check shut until all four are called; a set of calls with a slip rings only that pane and works its dot product through; changing it clears its ring, and the fix is explained with a right angle, opposite pulls and an arrow along an axis, draws u + v from the origin and u − v from v's tip to u's tip, writes both squares in, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, building by hand comes back, and nothing is saved |
| `arrowslip` | the Tome says the slip can be found; the mode is pressed and building by hand steps aside; the rule comes first, then k, u and v, and four numbered lines working out the length of k·u + v, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with the true length, counted and toasted, and new arrows follow; a first find is counted apart; the fifth brings LENGTH MENDER; every button is named, it fits a phone, building by hand comes back, and nothing is saved |
| `mixpick` | the Tome offers the mix with how many workshops are in it, more than forty; the mix opens on a question from a workshop named as the Tome names it, with its rule first, four named answers, a skip and no count line of its own; a wrong pick is shut, told as wrong and explained, and not solved; the right pick does not redraw the workshop behind it, is marked solved (not on the first try) with its working shown, counted, and the next workshop is one tap away; the next is from another workshop, and a first try is marked and counted as one, and starts a first-try run shown under the count; the skip says it ends that run, deals from a workshop not yet seen, is not counted, and ends the run keeping the best; the tenth solved brings ROUND THE REALM and five in a row STEADY HAND, from ten different workshops; every button is named, nothing runs off a phone, coming back keeps the same question; a question solved after a miss offers its own workshop by name, the button opens it, and back from it the mix deals a new question from another workshop; the save is unchanged |
| `mixslip` | the Tome offers the hunt with how many workshops are in it, more than fifty; it opens on a slip from a workshop named as the Tome names it, with its rule first, four lines named by number, a skip and no count line of its own; a line that holds is shut and told why, and is not a find; the slip, found, does not redraw the workshop behind it or raise its toast, is marked found (not on the first try), named and put right with no new one dealt in its place, counted, and the next workshop is one tap away; the next is from another workshop, and a first try is marked and counted as one; a first try starts a first-try run, shown under the count; the skip says it ends that run, deals from a workshop not yet seen, is not counted, and ends the run keeping the best; then every workshop in the hunt is played once through it, each slip found with nothing redrawn behind it, the tenth find bringing SLIP HUNTER and five, ten and twenty in a row EAGLE EYE; every button is named, nothing runs off a phone, coming back keeps the same slip; a slip found after a miss offers its own workshop by name, the button opens it, and back from it the hunt deals a new slip from another workshop; the save is unchanged |
| `forger` | Real campaign wins on a 390px phone: the first and third victories of a sitting meet no forger, and the first says one waits after the next; the second meets one paying half the purse the card counts; reading his scroll shows four lines that point at him, on the victory card and on a phone; a first-try find is paid once; the seventh meets him again, where a line that holds is shut and a later find is thanked and not paid; nothing new is saved; the late find offers a drill that opens training on its topic |
| `sphinx` | Real campaign wins on a 390px phone: the first victory of a sitting meets a sphinx offering the ware the pack holds fewest of; hearing the riddle shows four answers pointed at her from a named workshop, on the victory card and fitting the phone; a first-try answer gives that ware and only that, with the working and no new riddle dealt, and once to a meeting; it earns the offer of a second riddle on the shakiest topic, which asks a fresh question from that topic's workshop and gives a second ware on a first try, with no third offered; the second and fifth meet no one, and the fifth says she waits after the next; the sixth meets her again, where a wrong answer is shut with the riddle still open and a later answer gives nothing; nothing new is saved |
| `juggler` | Real campaign wins on a 390px phone: the fourth victory of a sitting says a juggler waits after the next, and the fifth meets him with a pot from a tenth of the purse; tossing shows a card in the air worked and the next as a sum alone; two right calls double the pot twice, and cashing in pays it once, counted in the sitting and kept as the tally's best pot; the sixth meets no one; the tenth meets him again, and a wrong call drops the pot and shows the card it missed, worked. Nothing new is saved |
| `roadahead` | The map's hero card on a 390px phone with the sitting's count stood at none to four: a sphinx, a forger, a peddler and a dicer named after the next victory, then the juggler and the milestone's sure chest; a realm with nothing seen leaves the sphinx unnamed. Nothing new is saved |
| `banneraside` | A real fight on a 390px phone: with the arena in view a cheer shows over it; with the arena's middle scrolled off the top a cheer is not drawn, and a paid bounty's banner still shows at the top. Nothing new is saved |
| `composepick` | the Tome says Order Matters can be turned round; the mode is pressed and the moves, the figure, the readout and the goals step aside; the rule comes first; A and B are drawn and read out, and four matrices are offered, each named by its rows, AB among them; AB picked is named as the order turned round, checked as a row of B times a column of A, shut and told as not BA, with its wrong entries red, and not counted; the right pick is worked entry by entry, counted but not as a first try, toasted, and deals a new pair with nothing red; a first try is counted as one; the fifth brings MOVE MAKER; every button is named, it fits a phone with the four two by two, the moves come back with the four put away, and the save is unchanged |
| `composeturn` | the Tome says each pair can be called; the mode is pressed and the moves, the figure, the readout and the goals step aside; the task and the rule come first, with four numbered panes drawing the square under A and under B and writing both out, no pane marked and the check shut until all four are called; a set of calls with a slip rings only that pane and works it through, writing B from A or naming the first entry where AB and BA part; changing it clears its ring, and the fix is explained with a diagonal pair, a pair built from A and two flips, marks each pane, shuts the calls and is not a first check; three first checks in a row are counted; every goal can be found and the last brings a banner; every button and the drawing are named, it fits a phone, the moves come back, and nothing is saved |
| `compslip` | the Tome says the slip can be found; the mode is pressed and the moves step aside; the rule comes first, then A and B, and four numbered lines working P, each named by what it says; a line that holds is shut, told as holding and not counted; the slip is named and put right with det P = det B × det A, counted and toasted, and a new pair follows; a first find is counted apart; the fifth brings ORDER MENDER; every button is named, it fits a phone, the moves come back, and nothing is saved |
| `lnpick` | the Tome says the log slope workshop can be turned round; the mode is pressed and the curves, the figure, the x steps, the rules, the readout and the goals step aside; the rule comes first; the curve is shown at a point and four numbers are offered, each named; a wrong pick is named as its slip, checked at the first piece it gets wrong, shut and told as not the slope of ln y, and not counted; the right pick is worked piece by piece, counted but not as a first try, toasted, and deals a new curve; a first try is counted as one; the fifth brings LOG SPLITTER; every button is named, it fits a phone with the four two by two, the hand-worked curves come back with the four put away, and the save is unchanged |
| `lnturn` | the Tome says each curve can be called; the mode is pressed and the curves, the figure, the x steps, the rules, the readout and the goals step aside; the rule comes first; four panes write y and its point with its insides, and draw nothing; the check stays shut until all four are called; a slip rings just that pane and works the slope of ln y through; fixed and checked again, y is drawn near its point with its tangent, tilted up, up, down and flat as called, and each slope of ln y written in; three first checks in a row find every goal and bring SLOPE SENSE; every button is named, it fits a phone, working by hand comes back, and the save is unchanged |
| `lnslip` | the Tome says the slip can be found; the mode is pressed and working by hand steps aside; the rule comes first, with y and its point written out and four lines named by number and what they say, the last a y′; a line that holds is told so, checked, shut and not counted; the slip after a miss is named and put right with the right y′, counted but not as a first try, with a toast and a new curve; a first find is counted as one; the fifth find brings LOG UNTANGLER; every button is named; nothing runs off a phone; working by hand comes back and the lines go; nothing is saved |
| `area` | the Tome opens the area workshop on x² from 0 to 3 with four left-edge rectangles; the readout works Δx = 0.75 and the sum 0.75 × 7.875 = 5.90625, short of 9 by 3.09375; nothing is found before anything is turned; the middle gives 8.859375, eight rectangles 8.96484375 and sixteen ≈ 8.9912, short by about 0.0088, ticking within 0.1 and within 0.01, and the toast keeps the 0.1 whole; at 64 it says the sum closes in and the count stops; right edges overshoot; x³ puts a rectangle under the axis; one rectangle is worked as 3 × (−1) = −3; both counts stop at their ends; the steppers are named and the pressed curve and rule are marked; it fits a phone; nothing is saved |
| `taylor` | the Tome opens the Taylor workshop on eˣ up to x¹ at x = 1; the readout names the series, writes P₁(x) = 1 + x, works P₁(1) = 1 + 1 = 2 and says it is short of eˣ ≈ 2.7183 by about 0.7183; nothing is found before anything is turned; up to x³ the terms are 1, 1, 0.5 and 0.1667 ≈ 2.6667, and up to x⁶ e is within 0.001, with a toast that keeps the 0.001; at x = 0 every term but the first is 0 and P is exactly right; at x = −2 P₆ is over and P₇ short, inside 0.01; sin x names its odd powers and says it has no x⁸ term; at x = 3, P₉ comes within 0.01 and P₁ = 3 alone is worse than nothing, which it says and explains; P₀ of sin x is 0; both steppers stop at their ends, even when pressed past them; every button is named; it fits a phone; nothing is saved |
| `lesson` | a topic climbs meet → true-or-false → choose → build one rung an answer, the rung is derived and never stored, a first meeting draws no blood, and a fight ends by saying what it taught, under a heading that calls it a fight; a rite's trail draws each rung's matrices as the matrices that were asked |
| `keep` | every craft has a room that says what can be done in it, the forge is struck three times, the quarters sell nothing, and a potion is a mix that can always be made in exactly one way and teaches the mastery model nothing |
| `ios` | the iPhone app's bridge carries the game's haptics and knight code to native code, and leaves the web version untouched |
| `installhint` | the install hint shows on the map after a win; a fight started from the map puts it away and leaves the foot of the screen clear, without counting it as a refusal; it comes again on a later visit; the bar offering a new version stays through a fight |
| `fair` | on a Wednesday the hero card says nothing of the fair and a victory pays plain gold; on a Thursday it says the fair opens in 2 days, on a Friday tomorrow, and a Friday victory still pays plain gold; on a Saturday it says the fair is on, on a phone, and a victory pays a fifth more gold, said on the card; on a Sunday under a gold moon the two stack; nothing new is saved |
| `pwa` | served over HTTP like the live site, a player who tapped Later, left the game open, or met a stale HTTP cache still lands on the newest build, and only it stays cached |
| `map` | the places you can go are above the campaign, one card at the top says what to do next (the cellar only for a knight who has beaten nothing), the campaign is a road with one realm open, the rules of play show only for a knight who has beaten nothing, and the hall has a door for each knight; below half health the card gives the cost of a miss and offers a priced rest first, and after a fall resting and trying again comes first when affordable; the next unlock beats what is owned and, once affordable, goes to the Smithy; a topic bounty names only a topic met or one from a realm reached, and an untouched one beyond that is rolled again; the board as rolled is saved, so a reload leaves it as it was; the daily's bar is the mark to beat (a par, then your best ever, then today's best), drains by each answer's points and not by a miss, says when it is passed and how many are left without ending the run, fits a 320px phone, a short run is told by how much, and nothing of it is saved; a daily run's misses are named on its result screen, each once, with a drill on exactly those topics ahead of running it again, a new run starts with none, a clean run says so and leads with running it again, and nothing about the misses is saved; the daily's counter names the riddle on screen from the first to the last, a miss moves it on too, and it carries the points so far; the mastery recap after a run is headed as a run, not a fight |
| `cheat` | the testing door opens for nobody who has not typed it |

It needs Playwright (`npm install && npx playwright install chromium`). Run one suite
with `npm run test:play -- --suite run`, or watch it with `PLAY_HEADED=1`.

### Mutations

A check that cannot fail proves nothing, so each change is shipped with the guards it
added broken on purpose. `tools/mutations.json` lists them for the latest change: the
text of each guard, the broken version, and the suite that should notice.

```bash
node tools/mutate.js tools/mutations.json            # every break, one at a time
node tools/mutate.js tools/mutations.json --only X   # one
```

Each break is applied alone, the named suite runs (`verify`, `play`, `play:<suite>` or
`balance`), and the file is put back before the next. A break whose text no longer
appears exactly once is reported as **stale** rather than skipped, and a suite that
cannot start (no browser) is an **error** rather than a catch. Branch CI runs it.

`npm test` also holds the workflows themselves to three things: every action runs on
Node 24 (an action below its floor, or one with no floor on record, fails), every branch
is checked on push, only `main` is ever built and deployed, and a deploy cannot pass
until the live site reads back the commit it published.

The `wave` suite pins a hash on purpose: any change to the escalation numbers or the
RNG call order will fail it. That is a balance change, so update the pin *and* say so
in the commit rather than treating it as noise.

### The dials

```bash
npm run balance             # the sweep, and its acceptance properties
npm run balance -- --sweep  # search the curve space for settings that hold
```

After every cleared room the Deep asks: press deeper, or climb out with what you
carry? That is only a decision if the arithmetic can go either way — the player is
weighing `E[next room's loot] > P(wipe) × what you'd lose`. The property that makes it
an expression of *skill* is that the **break-even depth** — the deepest point still
worth pressing to — must rise with accuracy. If a 40% player and a 95% player should
both bank at depth four, the fork is a formality.

`tools/balance.js` plays thousands of runs at five accuracy levels and reads that depth
out of the results, driving `Combat` and `WaveEngine` from `index.html` so there is no
second copy of the damage formula to drift. It currently reports:

| accuracy | break-even | banked | always presses on, falls at |
| --- | --- | --- | --- |
| 40% | depth 3 | 140 | 4.1 |
| 55% | depth 4 | 273 | 5.5 |
| 70% | depth 5 | 409 | 7.2 |
| 85% | depth 8 | 1011 | 10.8 |
| 95% | depth 12 | 1940 | 14.8 |

This is what caught the Deep shipping with the *Arena's* foe curve — 295 health and 30
attack at depth one, against a knight who has just cleared one realm and swings for
fourteen. `DEEP_WAVES` exists because of this harness, and CI runs it so a curve edit
that flattens the spread fails the build.

`tools/mathexpr.js` compiles the game's *display HTML* — nested fraction spans, `<sup>`
powers, unicode superscripts, U+2212 minus — back into evaluable expressions, which is
what lets an answer be checked numerically at all. `tools/verify.js` runs three layers:
structure (four unique choices, answer present, misconceptions substantial), algebra
(matrices parsed back out of the rendered HTML and recomputed, including
`A · adj(A) = det(A) · I`), and analysis (derivatives against finite differences,
integrals differentiated back to their integrand so the `+ C` cancels, definite integrals
against Simpson's rule, limits by direct evaluation).

**All 70 generators are independently verified against the mathematics**, up from 8 when
the harness could only parse polynomials. Every one of the 32 topics added with Spectral
Reach, Infinite Expanse and Gradient Summit is in that number, and each is checked against
the mathematics rather than against the formula that produced it: an eigenvector is fed back through its
own matrix, a rank is recomputed by elimination, an optimum is found by dense sampling, an
implicit derivative is compared against the slope of the curve itself, and a Riemann sum is
summed for 200,000 terms and matched to the integral the answer claims. A tangent plane
must share the surface's height *and* both of its slopes at the point; a Taylor polynomial
must match the function's value, slope and curvature at zero. A 2×2 system's worked
solution is a hand elimination, and the harness rebuilds it from the two equations: the
step it names must really cancel x and leave the y equation shown, and y put back into
the first equation must give the x the answer claims. A scalar projection is recomputed
as u·v / ‖v‖ from the two vectors in the riddle. The last ten, the
first topics a player meets plus the yes/no and root-set answers, are checked the same way.
A cross product must be at right angles to both vectors, have the length Lagrange's
identity gives, and turn the right-handed way, so v × u is caught as surely as a slipped
sign. Each eigenvalue must make A − λI singular, each critical point must zero the
derivative with no other integer root between −10 and 10, and a vector's length squared
must equal the sum of its squared components. The sums and products written out in the
vector workings, such as (−3)(4) + (2)(5) = −12 + 10 = −2, are re-added too. The cross product's working is written on the riddle's own numbers, one
line per component, and each line must cross the right two slots and come out true.
A matrix product's working does the same for all four entries, each taking the right row
and column. Markup is stripped by matching real tags only, so a literal "|r| < 1" in a
working no longer hides the text after it from the notation check; that let
"1 − −1/4" through in the geometric series working.
Mote ladders are checked the same way, on the choices a player is actually
shown rather than the authored list — 45,600 rendered steps per run.

The generators were also checked by:

- **84,000 generated problems** across all 70 generators at every difficulty, asserting
  four unique choices, the answer present among them, and no malformed output.
- **About 1.25 million lines of text read for notation** — every question, choice,
  misconception, rule, worked explanation and mote step a player can be shown — asserting
  they are written the way a teacher would write them: never two signs in a row
  (`5 + −1`, `x − −3`, `3·−2`), never a negative squared without brackets (`−2²` is −4),
  never a coefficient of 1 or 0 spelled out (`1x`, `0(x + 1)`), never a power of 1 or 0
  written out (`x¹`, `(−1)⁰`), and never a term worth nothing worked as `0(−1)`. The first
  run found eighteen of the seventy generators doing at least one of the first three, including a question that read `2x² + 1x`, a
  determinant expansion of `−1·−5 − 2·−8`, and a discriminant written `−4² − 4(4)` that
  means the opposite of what it says. The rule on powers found six more generators doing it, among them a chain-rule
  answer `10(5x + 5)¹`, a limit worked as `(3)(−1)² + (0)(−1)¹ + (−4)(−1)⁰`, and a double
  integral of 1 worked as `3¹/1 = 3`. A limit by substitution is now worked as by hand,
  `3(−2)² − 4(−2) + 5 = 12 + 8 + 5`, and a check adds up the term values against the answer.
  Every fraction is written with its sign on top and never over 0 or 1 (`1/−3`, `5/0`,
  `1/1`), and no choice offers one in higher terms (`40/10` where `4` is meant). That
  rule found five generators: a scalar projection answered `20/5`, or `0/10` beside a
  choice of `10/0`, an inverse written `1/−3` in front of its matrix, and a limit at
  infinity answered `6/9`. A root is simplified unless the next step works it out: a
  matrix's complex eigenvalues read `4 ± 2i`, not `4 ± i√4`, and a length of `√25` in the
  angle working is written `5`. A cosine rounded to two places is written `≈ −0.71`, never
  `= −0.71`, and the characteristic polynomial is worked on the matrix's own numbers,
  `(4 − λ)(−5 − λ) − (2)(3)`, not on letters `a − λ` and `d − λ`. A slope at a point is
  worked the same way as a limit, `f′(3) = 8(3) + 7 = 24 + 7 = 31`, where it used to jump
  straight from f′(x) to the number, and the check adds the term values up against the answer.
- **6,300 tile banks drawn** for every vector and matrix answer that can be built from
  tiles, asserting the bank holds every number the answer needs and does not point at
  it: picking the most crowded tiles must not beat picking at random by more than 30%.
  The first run found it beating chance by about 45%, because the spare tiles were all
  near misses of the answer's own numbers; they are now drawn around every number on
  offer, and the tell sits near 15%, which is what small answers like ⟨0, 1⟩ cost honestly.
- **About 4,600 find-the-slip questions** asked of every topic at every difficulty,
  asserting three different mistakes, each one of that question's own diagnoses; the one
  to pick is the diagnosis of the squire's answer, which is a wrong one; no mistake quotes
  an answer on offer, and the one to pick never shares more words with the squire's answer
  than the other two; the verdict lays out all three with the squire's marked and says
  what the problem comes to; and a wrong pick would not be recorded as a slip. At least
  sixty topics must be askable this way; sixty-seven are.
- **45,600 rite trail lines**, one for every rung rendered, asserting each keeps the
  question's own words from its start, draws every matrix, fraction and power it reaches
  exactly as the question drew it, keeps no other markup, says when it was cut, cuts
  only after a whole word, and reads in 64 characters or fewer. Stripping the markup,
  as the trail used to, turned the first matrix rung into "Row 1 of −1 2 −3 −2 dotted
  with c".
- **2,400 determinant workings**, 2×2 and 3×3, recomputed from the matrix shown and
  asserting the working says what the number does to the unit square or cube: its size
  as the new area or volume, "flipped over" exactly when it is negative, and pressed flat
  exactly when it is zero. The 2×2 answer figure's caption must say the same. The
  working used to call the number a "signed area scaling factor" and stop, so a −25
  never said what its minus sign meant.
- **27,000 matrix identities** — rendered matrices parsed back out of the HTML and
  recomputed independently, including `A · adj(A) = det(A) · I` for the inverse.
- **Reachability of every one of the 70 topics** at 320×568, measured as the scroll
  distance needed to get to each topic's row — including the tap that opens its strand.
  The worst case is 1.1 viewports in the Training picker and 1.5 in the Chronicle; a flat
  list of all seventy would run to 6.3.
- **The scratch pad's arithmetic**, against 22 expressions with known values — squares,
  roots, precedence, unary minus, implicit multiplication, floating point — plus eleven
  malformed ones it has to refuse rather than guess at. That second list caught `1..2`
  quietly evaluating to 1, because `parseFloat` stops at the second dot.
- **The progressive web app, over real HTTP from a subdirectory** — the same shape as a
  GitHub project page. Asserts the worker registers at the right scope, the manifest parses
  and every icon it names returns 200, the shell precaches, and the game still loads and
  plays with the network switched off. A second test deploys a new build behind a running
  player and asserts they are told, that reloading lands them on it, and that the old cache
  is swept up.
- **Recovery from an evicted browser** — play, wipe local storage the way Safari would,
  reload, and assert both knights come back with their levels and cleared nodes intact,
  while a genuinely fresh browser stays fresh rather than inventing a save.
- **Save isolation on a shared browser** — two knights kept apart through switching back
  and forth, erasing one leaving the other intact, a pre-profiles save adopted without loss,
  a knight carried to an empty browser by code, a code made when the game held seventy
  topics still read with its history, and a corrupted code refused rather than
  overwriting anything. Plus the shared-device footgun itself: cancelling the "start over"
  prompt has to leave the save untouched.
- **Layout at six viewports** from a 320px iPhone SE to a 768px iPad and 844×390 landscape,
  asserting no horizontal overflow, no tap target under 32px, and that the largest
  full-screen callouts still fit — including at the peak of their overshooting pop
  animation, which is where they first broke.
- **Arena pacing**, simulated over 300 runs per scenario to confirm that runs reliably end,
  that accuracy dominates gear in how deep you get, and that the boon draft keeps a
  well-played run growing rather than stalling.
- **The adaptive scheduler**, simulated over thousands of questions against a synthetic
  learner with known per-topic skill: weak topics drew 3.8× the airtime of mastered ones,
  the mastery model tracked true skill to within 5% mean error, mastered topics still
  resurfaced rather than starving, and back-to-back repeats stayed near 2%.
- **41,000 calculus checks** — derivatives against centred finite differences, definite
  integrals against Simpson's rule, and limits against numeric evaluation.
- **Every realm's difficulty curve**, simulated by running the real combat code with a
  player of known accuracy and the gear that realm's gold could actually have bought, 40
  runs per cell. Across all eight realms perfect play always clears, 60% accuracy usually
  does not, and accuracy beats gear everywhere. The simulation is also what found that the
  Integral Abyss had been *easier* than the Cliffs before it — an inversion that predated
  these realms and is now flattened.
- **38,400 figure specs**, checked for a known kind, the fields that kind cannot draw
  without, a domain the function is actually defined over, and — for question figures —
  that they do not give the answer away. That last check earned its keep immediately: it
  found that scalar multiplication could roll a scalar of 1, asking "1 · v = ?" over a
  picture of v, and that a linear combination could land back on one of its own inputs.
- **1,152 figures rendered in a headless browser at 320px**, asserting every one carries
  real ink rather than an empty frame, that none overflows its column, and that a full
  32-node campaign holds steady at one battle canvas with at most two figures alive —
  no leaked canvases.
- **Every id on one element.** The page finds each panel by its id, so two elements
  sharing one id means the second is never found, and whichever comes first gets written
  to, even on a screen that is shut. Every id written in the file, in the page and in the
  HTML its scripts build, is counted, and only alternatives that fill one slot may repeat.
  It found that the chain rule's which-dy/dx drew its curve and readout under the
  eigenvalue detective's ids, so after one round of it the detective drew its curve into
  the hidden chain rule panel and showed an empty frame. The chain rule's pick now has
  ids of its own.

---

## Installing it

Served over http(s) the game is a progressive web app: a manifest, an app icon and a
service worker that precaches the single HTML file. That buys three things, in the order
they matter:

1. **Storage that survives.** A home-screen web app is exempt from the storage sweep that
   would otherwise delete a knight left alone for a week.
2. **Offline play**, the same property the Scriptable build exists to provide, without
   needing Scriptable.
3. Full-screen chrome and an app icon.

The icons are drawn rather than stored — `node tools/make-icons.js` renders the crest with
canvas code and exports the PNGs, so the app icon cannot drift from the game's palette.
Opened straight off disk there is no worker and no manifest; those requests 404 and the
game is otherwise unaffected.

A single-file game cached aggressively could pin players to whatever build they first
opened, so the deploy stamps `sw.js` with the commit SHA. That guarantees a byte-different
worker per deploy, which is what makes a browser notice an update at all; the page then
offers **A new version is ready → Reload** rather than swapping the game out mid-fight.

Four things used to be able to leave a returning player on an old build, or looking at
the wrong build number, and the `pwa` suite now deploys builds behind a running player to
hold each one shut:

- **Later meant never.** A build found on an earlier visit sits installed and waiting, and
  the browser never announces it again, so a player who tapped *Later* — or closed the tab
  before the bar appeared — while another copy of the game was open was never told. Any
  waiting build is now offered on every load.
- **The new worker could cache the old game.** GitHub Pages serves with a ten-minute
  max-age, so the worker's precache could be filled from the browser's HTTP cache and
  serve the old `index.html` under the new version's name. The precache now goes past the
  HTTP cache.
- **The build stamp could name the old build.** Settings shows which build is running so a
  bug report can name it, but right after an update `build-info.json` came back from the
  browser's HTTP cache, or from the old version's cache before it was swept. The worker now
  answers only from its own version's cache and fetches anything else past the HTTP cache.
- **A home-screen game is never navigated**, and a navigation is the only time a browser
  looks for a new worker on its own. The game now looks whenever it comes back into view.

---

## Deployment

Every push to `main` publishes to https://neffer77.github.io/linear-algebra-game/ via
`.github/workflows/pages.yml`, which runs `validate → playthrough → build → deploy`.
Every push to any other branch runs the same `validate` and `playthrough` and stops
there, so a change is checked before it merges rather than after. A branch run also
breaks each guard listed in `tools/mutations.json` to confirm a check notices (see
*Mutations* below), and keeps a set of screenshots from `npm run shots` as a build
artifact. Branch runs get a concurrency group of their own and replace each other;
runs on `main` share one group and never cancel a deploy mid-publish.

- **validate** — syntax-checks JavaScript, confirms `index.html` has no missing local
  asset references, and regenerates `scriptable/KnightsOfTheEigenrealm.js` to verify the
  committed copy is not stale. A commit that fails any of these never reaches the site.
- **build** — stages `index.html`, `README.md`, and `scriptable/` into the published
  artifact, plus `.nojekyll` and a `build-info.json` stamped with the commit SHA.
- **deploy** — publishes the artifact to GitHub Pages, then reads `build-info.json` back
  from the live site, past every cache, and fails until it names the commit just built.
  A green deploy therefore means players are being served it, not only that GitHub took it.

Because the Scriptable file is generated, the sync check is what keeps the iOS build from
silently falling behind `index.html` when someone forgets to run `node build-scriptable.js`.
