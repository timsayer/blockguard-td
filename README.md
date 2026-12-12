# Blockguard TD

A browser tower defence game with six original voxel heroes. Defend Emerald Bay, Frostfall and Lava Reach on Easy, Normal or Hard. Clear 40 waves to go endless.

## Play

- Pick a hero and tap a plus sign or a clearing near the road. Dragging works too. Start with Ember and Frost near a bend.
- Choose **Start wave** and pick a made-up nickname. Use 1–10 letters or numbers. Leave out names, schools and contact details.
- Tap a hero to spend gold on power and skill upgrades. Change their aim to prioritise the first, strongest, last or nearest foe. Selling returns 75% of the cost.
- Use **Burst** to stun enemies. It recharges over 45 seconds of combat. Tap the flag for an enemy guide.
- **Auto** starts the next wave after a short break. The speed button cycles through 1×, 2× and 3×. The game pauses when the browser tab loses visibility.
- On a keyboard use 1–6 for heroes, space to start or pause, B for Burst and Escape to deselect.
- Earn mastery XP for each type of hero you use. Each rank adds 1% damage to future runs. The maximum is rank 30 per type.

## Saves and friends

Each nickname has a separate save for every map and difficulty. Progress, nicknames, mastery and lifetime stats are kept in this browser. Use the same device and browser each time. Clearing site data deletes these saves. This is a local profile, with no password or account recovery. Use one tab per device.

The trophy opens the leaderboard. Scores are ranked separately for each map and difficulty. A snapshot link lets friends add high scores to their board. If live rooms are enabled, choose **Friends → Create group → Copy group link** and share only with trusted people. Anyone who receives the group link can join and see scores. Score links never contain saved games. The game calculates scores locally for friendly competition.

See the [score service notes](server/README.md) for privacy, deployment and storage limits.

## Development

This is a buildless static game with no package installation. Open index.html or serve the directory with a local web server. For GitHub Pages, publish the root of main. The optional scoreboard endpoint is set in config.js. All map and character art is drawn in the browser. The fonts Lilita One and Nunito are bundled with their [licences](FONT-LICENCES.txt).

Run these checks with Node.js.

```sh
node tests/engine.cjs
node --test tests/scores.cjs
```

The [simulation guide](API.md) covers the game state and upgrade API.
