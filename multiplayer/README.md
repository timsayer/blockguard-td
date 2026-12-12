# Online matches

The static game works independently of the optional match Worker. The Cloudflare Worker uses one SQLite-backed Durable Object for each random eight-character room code. The server runs the shared combat engine and owns the clock, wallets and placements. Clients render between authoritative snapshots. Players only send actions. The server accepts browser connections from the GitHub Pages origin and allows loopback for local development. Origin checks are not authentication. A holder of the invite can join until the host starts. There is no public discovery or free-text chat.

Use a nickname. Room state contains nicknames and the current match. Each seat uses a random 128-bit key kept in session storage and by the Worker. A reload in that tab can rejoin via Team Play. Leaving explicitly gives up that seat. If the host disconnects the next connected player takes over. Empty rooms pause and expire after 15 minutes. Inactive rooms expire after one hour. These are live sessions with no permanent campaign or leaderboard writes. The match service never needs the Google Apps Script account, recovery codes or group links.

## Verify locally

From the repository root with Node, Python Playwright, Chromium and Wrangler 4 available, run the following in two terminals. Install the ws dependency outside the published site or in an ignored node_modules directory.

```sh
npx wrangler@4 dev --config multiplayer/wrangler.jsonc --port 8787
```

```sh
node tests/squad.cjs
node --test multiplayer/worker.test.cjs
TEST_WORKER=ws://127.0.0.1:8787 python tests/team.py
```

## Deployment

Use a Cloudflare account with Workers enabled. Check [usage limits](https://developers.cloudflare.com/durable-objects/platform/pricing/) before enabling online play. Only the match service runs there. Keep GitHub Pages at its existing address.

```sh
npx wrangler@4 deploy --config multiplayer/wrangler.jsonc --dry-run
npx wrangler@4 deploy --config multiplayer/wrangler.jsonc
```

Set window.TEAM_ENDPOINT in config.js to the deployed wss:// hostname without a trailing slash. Bump the config script version in index.html when publishing. Use two separate browsers on Pages to test create, join, ready, place, start, pause, reload and leave. Keep the endpoint blank to hide online invitations until verified. Never publish a deployment token in this directory. Redeploy the Worker whenever shared atlas, engine or squad rules change.
