# Blockguard TD

A browser tower defence game with six original voxel heroes. [Play on GitHub Pages](https://timsayer.github.io/blockguard-td/). Open **Maps** to choose a route, battle type and difficulty. All 96 challenges are available from the start.

## Campaign

- Start on Emerald Bay, Frostfall or Lava Reach. Cactus Canyon, Blossom Bend, Moss Temple, Moon Marsh and Clockwork Keep have longer roads with crossings. Follow the gold trail to see the order of the turns.
- In **Classic**, fight a boss every fifth wave. **Rush** sends fast packs and sprinting Dashers. **Siege** adds armoured convoys and double bosses from wave 10. **Eclipse** sends elite packs and twin Titans from wave 30.
- Each map and battle type has Easy, Normal and Hard challenges. Earn stars for clearing waves 10, 25 and 40. Collect 288 stars to complete the campaign. After wave 40 you can keep playing in endless mode.
- The automated playthrough in `tests/expansion.cjs` took about 49.8 hours of simulated combat across the 96 wins at 1× speed, about 18 to 43 minutes each. It tries several strategies and counts only winning runs. Your time depends on tactics, game speed, building time and retries.

## Play

- Pick a hero and tap a plus sign or a clearing near the road. Dragging works too. Start with Ember and Frost near a bend.
- Choose **Start wave** and pick a made-up nickname. Use 1–10 letters or numbers. Leave out names, schools and contact details.
- Tap a placed hero to spend gold on five Power and five Skill upgrades. Tap **Choose weapon** to compare the two five-tier paths. Each placed hero can take one path. Place two copies to use both. For example, Ember can focus on a single enemy with Sun lance or hit a group with Fireflies. Change their aim to prioritise the first, strongest, last or nearest foe. Selling returns 75% of the cost.
- Use **Burst** to stun enemies. It recharges over 45 seconds of combat. Tap the flag for an enemy guide.
- **Auto** starts the next wave after a short break. The speed button cycles through 1×, 2× and 3×. The game pauses when the browser tab loses visibility.
- On a keyboard use 1–6 for heroes, space to start or pause, B for Burst and Escape to deselect.
- Earn mastery XP for each type of hero you use. Each rank adds 1% damage to future runs. The maximum is rank 30 per type. Each of the 12 weapon paths also earns a rank after 10, 35, 80, 150 and 250 waves with that weapon equipped. Each permanent rank adds 2% damage when equipped. Duplicates count once per wave. Check **Mastery** for progress.

## Saves and friends

Each nickname has a separate save for each combination of map, battle type and difficulty. Progress, nicknames, mastery and lifetime stats are kept in this browser. Use the same device and browser each time. Clearing site data deletes these saves. This is a local profile, with no password or account recovery. Use one tab per device.

The trophy opens the leaderboard. Scores are ranked separately for each challenge. **Overall** adds up each player’s best score in every challenge. A snapshot link lets friends add high scores to their board. If live rooms are enabled, choose **Friends → Create group → Copy group link** and share only with trusted people. Anyone who receives the group link can join and see scores. Score links never contain saved games. The game calculates scores locally for friendly competition.

See the [score service notes](server/README.md) for privacy, deployment and storage limits.

## Development

This is a buildless static game with no package installation. Open index.html or serve the directory with a local web server. For GitHub Pages, publish the root of main. The optional scoreboard endpoint is set in config.js. All map and character art is drawn in the browser. The fonts Lilita One and Nunito are bundled with their [licences](FONT-LICENCES.txt).

Run these checks with Node.js.

```sh
node tests/engine.cjs
node tests/expansion.cjs
node --test tests/scores.cjs
```

The [simulation guide](API.md) covers the game state and upgrade API.
