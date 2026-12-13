# Simulation reference

Load `engine.js` as a classic script. It exposes the global object `TD` and has no runtime dependencies. Run `node tests/engine.cjs` to check the simulation. Add `--balance` to compare build strategies on the original nine challenges. Run `node tests/expansion.cjs` for weapon, save and enemy checks plus all 96 challenges. Each checkpoint reports wave, lives, unspent coins and elapsed seconds in that order.

## Game loop

```js
const s = TD.create(path, 0, [0,0,0,0,0,0], 0, 0)
const t = TD.place(s, 0, 350, 240)
TD.start(s)
TD.step(s, 1 / 60)
```

- Pass an ordered array of [x,y] points in the 960 × 600 playfield. Difficulty runs from 0 to 2. The third argument gives the mastery rank for each unit type at the start of this game. Each rank adds 1% damage up to rank 100. The final two arguments are the map index from `atlas.js` (0–8) and chapter (0 Classic, 1 Rush, 2 Siege, 3 Eclipse). Both default to zero.
- The entire state round-trips through JSON, including a wave in progress. Save the state and any separate player profile together. Read tower references again from the restored state.
- `TD.preview(wave,s)` returns count, boss and kinds for a one-based wave number. `s.wave` starts at 0 and advances when `TD.start(s)` succeeds.
- The phase proceeds from `build` to `wave`, then back to `build` on clear or to `lost` when lives reach zero. Clearing wave 40 sets `won`. Start again from this state to enter endless mode.
- Advance with `TD.step(s, seconds)`. Pause by skipping calls. Cap the frame delta after backgrounding to avoid catching up an entire wave. Inactive phases advance only visual effects.
- `TD.ability(s)` costs no coins. It deals 35% of each enemy's maximum health and stuns for two seconds. Bosses take 15% and lose one second. Titans take 15% and lose half a second. The ability requires live enemies and recharges over `TD.cooldown` (45) active seconds.
- `s.coins`, `s.lives`, `s.maxLives`, `s.kills`, `s.score`, `s.time` and `s.cooldown` are current game totals or timers. `s.xp` records cumulative XP per unit type for this game. Apply only the uncredited difference to the profile. Kills award 1 XP or 10 for a boss. Each deployed type also earns 5 XP per cleared wave regardless of duplicates.

## Units and feedback

- `TD.types` contains cost, range, damage and rate for each type in order from 0 through 5. They specialise in quick hits, slowing, area damage, chain lightning, piercing and stacking poison. Shield enemies resist 32% of damage from the first four types.
- `TD.canPlace(s,x,y)` checks bounds (x 40–920, y 60–540), road clearance (50) and tower spacing (66). `TD.place(s,type,x,y)` also checks funds and returns the new tower or null.
- `TD.stats(t)` returns damage per hit, range and rate in attacks per second. Set `t.target` to `first`, `last`, `strong` or `near`. Angles are radians in canvas coordinates.
- `TD.next(t,track)` returns name, desc and cost, or null at tier 5. Pass `'a'` for power or `'b'` for reach, speed and special effects. Pass `'c'` or `'d'` for the two weapon paths in `TD.weapons[t.type]`. Purchasing a weapon locks out the other path on that tower. The profile supplies `t.gearBonus` from 0 to 5 for an extra 2% damage per rank. `TD.upgrade(s,t,track)` purchases the next tier. `TD.sell(s,t)` returns `TD.refund(t)` coins to the account. Actions report success as booleans unless specified otherwise.
- `s.towers` includes id, type, x, y, a, b, c, d, gearBonus, angle, cost, damage dealt, kills and target. `s.enemies` includes id, kind, x, y, angle, hp, maxHp, dist and remaining slow, poison and stun seconds. Kinds are grunt, swift, tank, shield, healer, dasher, ward, wisp, boss and titan.
- Draw `s.effects` using kind, x, y, tx, ty, type, age, life and r. Effects include shot, blast, pop, leak, nova and heal. Type −1 denotes a neutral effect.

## The Eight Kingdoms

The first eight maps and four chapters retain their existing numbers. Map 8 is the finale and has the unique local slot `fortress`. It is excluded from the original 96 challenge rows. Weekly runs use `weekly`, chapter 4, normal difficulty and an integer `s.week` set before previewing or starting. They finish on wave 20. `TD.sandboxWave(s, n)` selects a practice wave between 1 and 100 on a Classic run. Training, weekly and sandbox are excluded from permanent mastery.

At wave 40 of Classic, check `e.sovereign != null` to draw a kingdom boss with `Cinema.boss(e.sovereign)`. Index zero is valid. The trainer, world map, cinematics, collection and leaderboard have separate scripts and styles. For future expansions allocate fresh slots rather than changing the eight-map stride of shared results.

## Campaign tiers

Call `TD.applyTrial(s,tier,seed)` once on a fresh Classic Easy board before placing heroes. The tiers are 0 for Adventure, 1 for Epic, 2 for Legendary and 3 for Nightmare. Preserve `trial`, `trialSeed` and `trialChange` across saves. The latter retains fractional gold. `TD.modifier(s,wave)` returns the Nightmare forecast. Use `Cinema.play(kind,index,callback,tier)` to show the corresponding story.

Each solo map keeps a separate run. Adventure uses `adventure-{map}` for maps 0 to 7 and `fortress` for map 8. Later stories use `journey{tier}-{map}`. The normalised campaign score sums the first 40 cleared waves per map over tiers 0 to 2, with Nightmare kept separately. Challenge Library keys retain `{map+8*chapter}:{difficulty}`. The one-time `splitAdventure` migration deep-copies active legacy Classic Easy runs and copies best wave counts to the new keys before resuming the profile. Hero XP and equipment are shared. Saved teams keep an independent tier, XP and weapon training per team.

On the last map, call `TD.fortress(s,wave)` for the next wave forecast. Once the wave starts, render the running state from `s.raid`. The seed controls the entrance and lightning pattern. Persist the whole simulation mid-wave to retain active gates, enemies and calm time.

## Single-session battles

Use `Shorts.configure(s,kind,difficulty)` on a fresh solo board. Free Play uses `pickPlay` and the ordinary 40-wave route. Quick Battle sets `s.skirmish`, ending the run with a Titan on wave ten. Boss Rush sets `s.bossRush` and starts at wave five. After each successful non-final wave, `Shorts.advance` moves to the next boss and grants gold. The fortress finale accounts for having only seven earlier waves of income. The profile stores only best results under `arena`. Match rooms use the corresponding Squad rules for `skirmish` and `boss`. For Elite Boss Rush choose difficulty 3 with a base difficulty of 2 for the solo simulation, or send the match kind `elite` in team play. Bosses use `TD.rushTier(wave)` and all consume the full life total on escape. Elite records use a separate difficulty key. Internal save keys and older lobby names remain compatible with existing profiles.
