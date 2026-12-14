# Online matches

The static game works independently of the optional match Worker. The Cloudflare Worker uses one SQLite-backed Durable Object for each random six-character room code. Six symbols from a 32-character alphabet give over a billion combinations. Older eight-character rooms and seat tickets are still accepted. The host controls starting, pausing, 1× to 3× speed and Auto. Auto waits three real seconds between waves. A disconnect cancels Auto. The server runs the shared combat engine and owns the clock, wallets and placements. Clients render between authoritative snapshots. Players only send actions. The server accepts browser connections from the GitHub Pages origin and allows loopback for local development. Origin checks are not authentication. A holder of the invite can join until the host starts. There is no public discovery or free-text chat.

Use a nickname. Room state contains nicknames and the current match. Each seat uses a random 128-bit key kept in session storage and by the Worker. A reload in that tab can rejoin via Team Play. Leaving explicitly gives up that seat. If the host disconnects the next connected player takes over. Empty rooms pause and expire after 15 minutes. Inactive rooms expire after one hour. These are live sessions with no permanent campaign or leaderboard writes. The match service never needs the Google Apps Script account, recovery codes or group links.

## Saved campaigns

Only the separate Saved teams flow requests persistent match storage. Quick matches still follow the expiry rules above. The same Durable Object binding holds these long-lived campaigns, with no automatic expiry. Each campaign is tied to a random code and separate private player keys. Its state is stored on player actions, wave changes, disconnection and at ten-second intervals in combat. A Worker interruption can roll combat back to the last checkpoint. Empty campaigns remain paused. Two returning players are enough to resume. The original host controls the pre-game lobby. Once the roster is locked, a disconnected host is replaced by another present member.

**Join with code** recognises existing private seats before trying a new join. For unknown codes the current Worker rejects a mismatched room type before allocating a seat. The client uses its two routing replies to switch forms without losing the invite. Keep these replies compatible with existing clients. A quick code entered under Saved teams requires confirmation before switching to a one-session match. Other errors stay on the form. Hosts can free an offline seat before the first battle. A returning player can request a fresh place after the Worker confirms the old seat has expired. The old ticket is replaced only on success.

The browser keeps the private player ticket inside the chosen profile. The existing encrypted profile backup includes tickets, so a restored player can retrieve their current server-side battle. The Worker receives no solo login or recovery code. Removing a ticket from a profile does not erase the server campaign or the other players' tickets.

The group board uses a domain-separated SHA-256 hash of the friends invite. Only the Worker writes team ranks, using the best absolute wave cleared through Adventure, Epic and Legendary, then earned awards. Nightmare grants an extra award but stops at 100% on the campaign board. A group gets its own score object with a top 100. It stores the random team identifier, chosen crest, optional custom team name, roster size, waves and awards. The read-only POST endpoints /standings and /teams take the group hash and individual seat tickets respectively. No team invite goes onto the leaderboard. A saved campaign may opt out or link once to a friends group. Room members can see one another's nicknames. Only the current host can rename a team. Each saved seat can change its own nickname in this team without changing its private key, profile, other teams or solo scores.

## Solo campaign cards

The original friends board handles group membership and basic hero cards. Its older data format supports levels through 30. The game also calls `POST /campaign` to retrieve and update the 1,080-wave totals, optional Nightmare progress and six hero levels up to 100. This uses a different Durable Object per group, with up to 20 rows. It stores group-specific hashes of player identifiers and write proofs. The route never needs a raw nickname, group invite, recovery code or game save. Only the browser combines these totals with the existing friends cards. As with other solo scores, this is friendly competition. The service checks ranges and ownership of updates, but cannot verify client-simulated plays.

## Verify locally

From the repository root with Node, Python Playwright, Chromium and Wrangler 4 available, run the following in two terminals. Install the ws dependency outside the published site or in an ignored node_modules directory.

```sh
npx wrangler@4 dev --config multiplayer/wrangler.jsonc --port 8787
```

```sh
node tests/squad.cjs
node tests/expedition.cjs
node --test multiplayer/worker.test.cjs
TEST_WORKER=ws://127.0.0.1:8787 python tests/team.py
python tests/teamshelf.py
TEST_WORKER=1 python tests/campaign.py
```

## Deployment

Use a Cloudflare account with Workers enabled. Check [usage limits](https://developers.cloudflare.com/durable-objects/platform/pricing/) before enabling online play. Only the match service runs there. Keep GitHub Pages at its existing address.

```sh
npx wrangler@4 deploy --config multiplayer/wrangler.jsonc --dry-run
npx wrangler@4 deploy --config multiplayer/wrangler.jsonc
```

Set window.TEAM_ENDPOINT in config.js to the deployed wss:// hostname without a trailing slash. Bump the config script version in index.html when publishing. Use two separate browsers on Pages to test create, join, ready, place, start, pause, reload and leave. Keep the endpoint blank to hide online invitations until verified. Never publish a deployment token in this directory. Redeploy the Worker whenever shared atlas, engine or squad rules change.
