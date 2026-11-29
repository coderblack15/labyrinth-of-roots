# Co-op rooms (The Understudy)

The live rooms for **The Understudy** run on a tiny Cloudflare Worker. It passes moves between
the two players in a room and keeps the host's game, so a player who refreshes or drops out
picks up where they were. Rooms nobody touches for 7 days are wiped. There are no accounts or
chat, and nothing personal is stored: only the game state and the two heroes' names.

Cost: the Workers free plan covers it (100,000 requests a day, and SQLite Durable Objects are
on the free plan). If the game ever outgrows that, the paid plan is $5 a month. Nothing is
charged unless you upgrade yourself.

## Put it live (one time)

The easy way, from GitHub, with nothing to install:

1. Make a free account at https://dash.cloudflare.com/sign-up.
2. In Cloudflare, open **Workers & Pages** once, so it gives you a `workers.dev` subdomain.
3. Make an API token: **My Profile > API Tokens > Create Token**, use the template
   **Edit Cloudflare Workers**, and create it. Copy the token.
4. Copy your **Account ID** (on the Workers & Pages overview, right-hand side).
5. In GitHub, open this repository's **Settings > Secrets and variables > Actions** and add two
   secrets: `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID` (the ID).
6. Open **Actions > Deploy co-op rooms > Run workflow**. When it finishes, the log shows an
   address like `https://lor-rooms.<your-subdomain>.workers.dev`.
7. Put that address in `CO_RELAY` in `tools/coop/understudy.js`, with `wss://` in front instead
   of `https://`, and run `python3 tools/coop/build.py`. ("Make a room" appears in the game once
   that's set.)

Or from a computer with Node.js: `cd tools/coop-relay && npm install && npx wrangler login && npx wrangler deploy`.

## Try it locally

`cd tools/coop-relay && npm install && npx wrangler dev`, then open the game with
`?relay=ws://127.0.0.1:8787` on the end of its address.

## The messages

The game connects to `/room/<CODE>?role=A` (the host, left half) or `?role=B` (the guest).

- `{t:"hello", hero}`: guest to host, on joining.
- `{t:"state", s}`: host to guest, the whole game after every move. The server keeps the last one.
- `{t:"act", a}`: guest to host, one move.
- `{t:"peer", here}`: from the server, when the other player connects or leaves.

A second connection for the same half replaces the first (closed with code 4009).
