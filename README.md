# RARE Air

**How high can you fly in five answers?** Name a fruit, a country or a film star before the clock runs out. A familiar answer gives your balloon a little lift. An unexpected one can send it soaring 1,000 meters.

[Play on the web](https://krillionunlimited.top/) · [中文版](https://krillionunlimited.top/zh/) · [Android APK](https://github.com/glovenone/rare-air/releases/download/android-v1.0.13/RARE-Air-1.0.13.apk) · [App Store](https://apps.apple.com/us/app/rare-air-daily-trivia/id6834294339)

## Web 1.2.2

Explore YearPair from the launchpad or after a flight. Send feedback without a passport and optionally leave a reply address. [Version notes and rollback](release/web-v1.2.2.md)

## Web 1.2.1

[Release notes and rollback](release/web-v1.2.1.md) · [Question difficulty guide](content/difficulty-review.md)

Start with familiar questions and find a less obvious answer to climb higher. From December 24 at 00:00 UTC, everyone gets the same four easy prompts and one medium prompt each day. Practice and Word Challenge adapt independently as you finish flights.

| Daily Challenge | Multiplayer · Sky Relay | Word Challenge |
| :---: | :---: | :---: |
| ![A timed film trivia question on a phone](docs/images/web120-flight.jpg) | ![A Sky Relay practice duel with a storm cloud above the active pilot](docs/images/web120-relay.jpg) | ![A Chinese prompt asking for a month in English](docs/images/web120-english.jpg) |
| Five questions. Thirty seconds each. Aim for 5,000 meters. | Pass the storm cloud with each answer. A timeout costs a heart. | Read the question in your language and answer in English. |

### Three ways to play

- **Daily Challenge** — Everyone gets the same five prompts each day. Watch your altitude climb, compare your result on the daily leaderboard and share a spoiler-free scorecard. A three-second countdown prepares you for each question. A pulsing border signals the final five seconds.
- **Sky Relay** — Invite friends to a room for 2, 3, 6 or 10 pilots, join a quick match or practice against an AI pilot at one of three levels. Each pilot keeps the same place on screen. Follow the cloud to see whose turn it is. Only a new correct answer scores. In unranked Sky Relay, the least experienced human pilot sets the room’s difficulty.
- **Word Challenge** — Practice vocabulary solo or play an English relay with people who read different languages. For example, if the prompt asks for a fruit or vegetable starting with **P**, try *peach*, *pear* or *pumpkin*. Review words and meanings after your flight.

### Keep exploring

- **Guided practice** starts with four easy prompts and one medium prompt. After five and ten completed flights, the mix gradually changes. After twenty flights, the first and last prompts stay easy and at most one is hard. Choose from nine topics or earn stars across 150 chapters.
- **Question library** preserves 3,331 general prompts for review and historical compatibility. Curated rotations draw from approved questions and additional everyday sets, including vehicles and countries. The English collection contains 54 prompts across solo and relay play.
- **Friend challenges** let someone else play the same five questions from a completed daily or unlimited practice flight. Compare scores without revealing answers in the invitation.
- **Pilot collection** includes animated companions, streak rewards and pilot icons you can unlock with Sky points. An optional Flight Passport carries your progress across devices.
- **Flight controls** let you drag the balloon or use the arrow keys. Tap the balloon or press Space to catch a gust. Choose *Calmer sky* for reduced motion.

Play in English, Simplified Chinese, Spanish, French, Portuguese, German, Japanese, Korean, Russian, Arabic or Indonesian.

## Run locally

The web game uses vanilla JavaScript, Canvas 2D, Cloudflare Workers, D1 and SQLite-backed Durable Objects. Local play uses Wrangler's local database and requires no external AI service.

```sh
npm ci
npm run db:local
npm run dev
```

Open [localhost:8787](http://localhost:8787). Run `npm run check` and `npm test` to check types and game rules. Run integration tests only against a local development server.

## Project guide

| Area | Where to look |
| --- | --- |
| Flight and interface | [Game client](public/app.js) · [Canvas sky](public/sky.js) · [Sky Relay](public/relay.js) |
| Game server | [Worker](src/worker.ts) · [Question scheduling](src/guided.js) · [Scoring](src/answers.js) · [Database migrations](migrations/) |
| Question editing | [Question guide](content/question-maintenance.md) · [Editorial standards](content/EDITORIAL.md) · [Translations](content/translations/README.md) |
| Other platforms | [Android and iOS](release/README.md) · [WeChat](wechat/README.md) |
| Contributors | [Developer guide](docs/running-rare-air.md) · [Collaboration](COLLABORATION.md) · [Tests](test/) |

## License

Code and original project material are available under the [MIT License](LICENSE). The locally hosted fonts retain their SIL Open Font Licenses.
