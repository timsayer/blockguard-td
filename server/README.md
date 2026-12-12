# Sharing scores

## Play on a static site

The default board lives in the browser. Each nickname has one best result per map, battle type and difficulty. The higher score wins. A tie goes to the player who cleared more waves, then to the player who defeated more enemies.

A score link carries a snapshot of the top 54 results across all challenges. Live groups can share the entire 96-challenge board automatically. Share it only with trusted friends. Anyone who gets the link can read the nicknames and results. A friend can review the snapshot, merge it, play and send back a fresh link. Two players using the same nickname will share one record, so pick different nicknames. The link leaves game saves on their original devices.

When the game runs from a local file, the same snapshot is a short text code. It can be copied between devices. Clearing browser storage removes local results. Keep a snapshot if you want a backup of the high scores.

## Optional live rooms for a small group

An adult can host the optional service in a dedicated [Google Apps Script project](https://script.google.com/home). This lets everyone with a room link see the same scores without creating player accounts. The game sends results only after a group has been created or joined in that browser. Players may separately opt into encrypted cloud backups. If you fork the project, clear the endpoint in config.js before using your own deployment.

1. Create a standalone project. Paste the contents of [Code.gs](Code.gs) into the editor, replacing the sample function. Save it.
2. Select **Deploy → New deployment → Web app**. Choose **Execute as me** and **Who has access → Anyone**. If your account disallows anonymous access, use the static sharing option.
3. Deploy the app and copy the web app URL ending in `/exec`. The service uses only the project's own storage. It does not need Gmail, Drive files or Sheets.
4. Set the endpoint in `config.js`. Replace the sample URL with the deployment URL and publish the updated page.

```js
window.SCORE_ENDPOINT = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
```

5. Use two separate browser profiles to test an invite with different nicknames. Post a score in each profile, refresh the room and check that both results appear. The local test suite simulates the service. A deployed test checks the account's access settings and browser cross-origin behaviour.

Use **Deploy → Manage deployments** to update the deployment or archive it to disable access. To switch the game back to local scores, remove the endpoint line. These actions leave existing stored scores intact. To erase room records, remove the relevant `room.` properties in the script project's settings. The room key is stored as a web-safe Base64 SHA-256 digest. Remove both the main room property and all properties with that same digest followed by a dot and a player number.

### Privacy and limits

- Use made-up nicknames with 1–10 letters or numbers. Avoid surnames, school names, dates of birth and contact details.
- Anyone with an invite can see results and submit a new nickname. Keep invites out of public posts. An invite contains a random room key. The browser sends that key and any submitted result to the configured service in a POST body.
- On first submission, a random player secret stored in that browser reserves the nickname in that room. The service stores a digest of the secret tied to that nickname and room. Other group members see the nickname, avatar, hero and weapon levels, progress, enemy counts, weekly result and best scores. A private backup includes the current group credential so the same nickname can continue on a new device. Without a backup, erasing site data can mean choosing a new nickname. People using the same browser profile share its access.
- This is friendly competition. The game calculates results on the player's device, so determined players can forge them. The public endpoint has no anti-spam service. Someone who finds it could exhaust the project's quota or create unwanted rooms.
- The service allows 48 rooms, 20 nicknames per room and 96 best results per nickname, subject to the shared script storage quota. It uses one property per room for nicknames and original results, plus a separate property for each expanded score history and each hero card. Google also applies [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas).
- For background on deployment, see Google's [Web Apps guide](https://developers.google.com/apps-script/guides/web).

## Client API

Load `scores.js` as a classic script. A result has the shape `{name, map, difficulty, wave, kills, score}`. Encode map as `chapter * 8 + mapIndex` (0–31) and difficulty as 0–2. The original nine results keep their IDs. Version 2 returns all score rows. Version 3 adds the list of public hero cards. Read scores as data and use text nodes for display.

- `Scores.record(result)` returns true for a new local best. `Scores.list()` returns sorted results. `Scores.saved` becomes false if browser storage is unavailable.
- `Scores.share()` returns the snapshot link or file-mode code. `Scores.preview(text)` returns validated results. `Scores.merge(text)` returns the number of improved results. Both accept the current URL fragment by default. Call `Scores.clearHash()` after accepting or declining.
- `Scores.live` indicates a configured endpoint. `Scores.room()` returns a room key from an invite or previous visit. `Scores.invite()` creates or reuses a room and returns its link. `Scores.leave()` forgets the current room.
- After the player opts into a room, `await Scores.sync()` reads its results and remembers it. `await Scores.sync(result)` posts a locally earned result and returns the updated board. Keep imported snapshots separate from live submissions. Handle connection errors by preserving local results.

Run `node --test tests/scores.cjs` from the repository root to check score storage, sharing, room isolation, nickname ownership, input limits and capacity without sending data anywhere.

## Encrypted backups

The game sends an independent vault request to the same deployment. The browser generates a 24-character private code using 120 random bits. Domain-separated SHA-256 inputs derive a lookup capability and an AES-GCM key from the code and case-folded nickname. Each backup uses a random 96-bit nonce. The vault receives a capability, a revision, the previous revision and encrypted data. Keep these out of logs. The service stores the encrypted payload under a digest of the capability. The code stays on the device. Browsers sharing the same origin and profile can access that device's data. Use a dedicated trusted hosting origin.

A lock and revision check prevent an old device silently overwriting a newer backup. The server holds one current revision. Completed or between-wave games compact the tower records and discard visual effects, facing angles and historical per-tower damage counters. The layout, upgrades, attack counters, hero kills, gold, lives, mastery and scores survive. A file export is a separate encrypted copy of the local game.

This small-group deployment limits each encrypted backup to 25,200 base64 characters across up to three properties and permits up to 32 backup keys in total. The project shares 500 KB of script property storage across all rooms and saves. Capacity may be lower with large games. There is no automatic eviction. The public endpoint can receive anonymous submissions and could hit storage or request quotas. Use downloaded files as a fallback. For a larger service move the store to a dedicated database with abuse protection. The deployment does not need access to mail, spreadsheets or Drive files.
