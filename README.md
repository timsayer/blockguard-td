# Blockguard TD · The Eight Kingdoms

[Play the game](https://timsayer.github.io/blockguard-td/)

Lead six original voxel heroes through eight kingdoms, recover their crystals and face the Shadow King. Open **Story** for the animated introduction or **Learn to play** for two guided battles with Frost.

## Start an adventure

1. Choose **Campaign**. Enter a made-up nickname of 1–10 letters or numbers. Leave out names, schools and contact details.
2. Choose **Cloud save** for a private recovery code. Ask a grown-up to keep the nickname and code together somewhere safe. The game remembers them on this browser. Anyone using that browser can open the profile. **Device only** skips cloud backups.
3. Choose Emerald Bay. Tap a hero and a plus sign near the road, then start the wave. Try Ember near a bend and add Frost to slow the crowd.
4. Tap a hero to upgrade Power, Skill or one of two five-tier weapons. Place two copies to try both weapons. Change aim to prioritise the first, strongest, last or nearest foe. Selling returns 75% of the cost.
5. Use Burst to stun enemies. It recharges over 45 seconds of combat. Tap the flag for enemy and boss tips. Auto starts new waves after a break. Choose 1×, 2× or 3× speed. On a keyboard use 1–6 for heroes, space to start or pause, B for Burst and Escape to deselect.

## Play your way

- **Campaign** uses Classic Easy saves. Frostfall opens at wave 20 of Emerald Bay. Finish Emerald Bay to unlock Lava Reach and Frostfall to open Cactus Canyon. The next kingdoms open at three, four, six and seven crystals. Collect all eight to reach the ninth map. Beat the Shadow King on wave 40 for the ending. Use the world map to switch between open kingdoms.
- **Free Play** offers Classic, Rush, Siege and Eclipse on each of the eight main maps at Easy, Normal and Hard. Earn stars on waves 10, 25 and 40. All 96 challenges together have 288 stars. Existing games are preserved. The simulator measured about 49.8 hours of winning runs at 1× across these challenges, excluding building time, retries, the extra fortress and endless waves. The main story covers a subset of these challenges.
- **Sandbox** has unlimited spending and a wave selector from 1 to 100. All maps are open. Training and sandbox battles are temporary and never contribute to ranks, achievements or scores.
- **Endless** continues with your team after wave 40. Restarting a challenge replaces that run. Your best score, levels and stars survive.
- **Weekly** gives everyone the same map, starting resources and 20 waves without mastery bonuses. The challenge changes on Mondays at 00:00 UTC.
- **My Kingdom** shows armour, equipment, 12 achievements and six hero levels. Each hero rank up to 30 gives 1% damage in new games. Each weapon earns ranks after 10, 35, 80, 150 and 250 waves and gives 2% extra damage per rank. Duplicates count once per wave. Pick a favourite hero for your avatar.

## Moving to a new device

Use **Save & restore** on the original device. Existing players can choose **Get my code**. Wait for **Cloud saved** before closing. Open **Restore game** on the next device, enter the nickname and private code, check the preview and select **Load this save**. No email is required. Play on one device and in one tab at a time. If you see a conflict, download a backup of the local game before loading the latest copy. The game keeps the most recent previous local profile when replacing a nickname.

Local saves are frequent during battle. Cloud saves happen at important actions and wave boundaries, or on **Save now**. A dropped connection can leave the cloud copy behind. Clearing site data removes local saves. Private browsing can discard them on exit. Losing both the code and the original browser means losing access to the cloud copy. There is no email reset.

For extra protection use **Download encrypted backup** and keep the .bgtd file and code safe. Choose **Use a downloaded backup** in Restore game. A current secure browser with Web Crypto and Compression Streams is required for cloud saving. Device-only games still work when the optional service is disabled.

## Friends

The trophy opens the leaderboard. Choose Friends, create a group and copy the group link. Share that link privately. Anyone with it can join the group, see nicknames, scores and hero cards and compare achievements. Never share the recovery code. Snapshot links carry only the top 54 score records and do not refresh. Scores are for friendly competition and are calculated on each device.

See the [service notes](server/README.md) for limits and deployment.

## Development

This is a static game. Serve the root of main on GitHub Pages or use a local web server. Artwork and animated scenes are drawn in the browser. Lilita One and Nunito are bundled with [licences](FONT-LICENCES.txt). The [simulation guide](API.md) covers the engine. Keep the existing map and challenge IDs stable when extending the game.

Run these checks with Node.js.

```sh
node tests/engine.cjs
node tests/expansion.cjs
node tests/quest.cjs
node --test tests/scores.cjs
```

For the browser checks install Python Playwright with Chromium. Set CHROME to the browser executable if needed. Tests use synthetic profiles and the local in-memory Apps Script fixture.

```sh
python tests/transfer.py
python tests/training.py
python tests/modes.py
```
