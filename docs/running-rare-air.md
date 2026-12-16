# Running RARE Air

## Local checks

Run `npm ci`, `npm run db:local` and `npm run dev` from the repository root. Wrangler stores local data under `.wrangler/`. Use a second terminal to run integration tests against the local Worker. Tests create records and must use a local database.

```sh
npm run check
npm test
node test/api.integration.mjs
node test/progression.integration.mjs
node test/social.integration.mjs
node test/rewards.integration.mjs
node test/relay.integration.mjs
node test/relay-v2.integration.mjs
node test/english.integration.mjs
node test/challenge.integration.mjs
node test/retry.integration.mjs
```

## Hosting

The Worker serves static assets and JSON endpoints. D1 stores game sessions, scores and optional passport data. The SQLite Durable Object binding serializes matchmaking. Each new session stores its question and scoring snapshot. The server clock starts at `/api/next` after the preparation countdown. Atomic batches and unique round keys protect against duplicate scoring.

The checked-in Wrangler configuration targets the official website. For a separate installation, configure your own Worker, D1 database, custom domain and bindings first. Use your own HTTPS origin as `SITE_URL` for site and mobile builds. Check the target account, migration list and recovery point before any remote change. The commands `npm run db:remote` and `npm run deploy` affect the configured production environment.

## Content and privacy

Run `npm run bank:build` to validate the multilingual question sources and generate the website. Dated question packs remain eligible from their release date. Practice includes the expanded bank. Rarity tiers use editorial scoring. Keep answer lists out of public assets.

Guest identity uses a browser cookie. Passport sessions and recovery codes are hashed. Passkeys store public keys. D1 records gameplay answers for scoring. Optional website analytics exclude typed answers and player identifiers.

## Native and offline play

Run `npm run mobile:build` to package the web assets for mobile. Run `npm run mobile:sync` to sync the Capacitor projects, then `npx cap open android` or `npx cap open ios`. Android builds use JDK 21 and Android SDK 36. Keep signing material external to the repository. See [mobile release instructions](../release/README.md).

Run `npm run wechat:build` to build the standalone WeChat Canvas client. Import `dist/wechat` in WeChat DevTools. See the [WeChat guide](../wechat/README.md).
