# Collaboration and current status

RARE Air is a free daily trivia game at https://krillionunlimited.top/. Source: [glovenone/rare-air](https://github.com/glovenone/rare-air). Read [AGENTS.md](AGENTS.md), [PROGRESS.md](PROGRESS.md) and [mobile release state](release/mobile-daily.md). The backend remains Cloudflare Workers, D1 and SQLite Durable Objects.

## December 23, 2026 · Website 1.2.1 live

[Web 1.2.1 release and recovery](release/web-v1.2.1.md) covers the web-only difficulty rollout, multilingual Word Challenge, verification and D1 migration 0008. Production serves 89eb547 at 100%. See [PROGRESS.md](PROGRESS.md) for the deployment and rollback IDs. Mobile and WeChat releases are unchanged.

## December 17, 2026 · Website 1.2.0

[Release and rollback guide](release/web-v1.2.0.md) covers production source c51c0a6, D1 migration 0007 and the verified Cloudflare deployment. The web game supports 11 languages, 3,331 general questions and 40 English vocabulary prompts. No mobile release was made. The table below is historical.

## Verified December 9, 2026

| Channel | Actual state | Content and languages |
| --- | --- | --- |
| Website | Source `8927f3cf5ee890e01511716f31041e73c47f7fec`, Cloudflare `5672af4a-369a-459e-b352-6e0141bc863a`; header fix, reviewed question and APK16 link deployed |607 prompts, eleven languages,99 public pages; latest `2026-12-09-daily` |
| Direct Android | Public1.0.13/code16 from native source `8810d01`; release `android-v1.0.13`, anonymous download/signature/hash verified |607 offline prompts, eleven catalogs |
| Google Play | Last actual December7:13 published to closed Alpha;14 and its606 listing submitted with automated prechecks queued. Current queue unobserved |Published13:605 prompts; submitted14:606, eleven catalogs, managed publishing off at last check |
| Next Play candidate | Signed AAB1.0.13/code16 accepted locally, not uploaded |607 prompts, eleven catalogs |
| Apple public | Official December9 Lookup remains1.0.1, released November17 |Earlier ten in-app catalogs; English storefront metadata |
| iOS uploaded |1.0.11/build14 was uploaded December7; processing, association and review unverified |606 prompts, eleven packaged languages |
| Next iOS candidate |1.0.13/build16 simulator and development archive accepted; CLI distribution export failed, no16 upload |607 prompts, eleven packaged languages |
| WeChat |Separate Canvas test project |Independent formal-account, localization and social acceptance required |

Supported languages are English, simplified Chinese, Spanish, French, Portuguese, German, Japanese, Korean, Russian, Arabic and Indonesian. Browser/device matching, English fallback and persistent manual selection remain. Spot-checks are not full native-speaker review.

## What changed

At320px, immutable APK15 placed the language control beyond328px during flight. Results expanded the document/inner width, which made a check against innerWidth misleading. The shared CSS now fits help, history, sound and language controls inside the real viewport. It preserves existing40–44px icon widths, gives the small-screen selector44px height and12px text in the measured Android DOM, and leaves the desktop layout, scores, clocks and sessions intact.

One of20 fresh US/GB trend signals qualified: the four-university scheduled field for the2026 Jimmy V Men's Classic. ESPN's December8 announcement and official schedule agree. Judging covers the field and common university/team aliases, not winners or live rankings. Ten keyed translations and aliases are complete. The607-prompt bank preserves all27 earlier daily schedules through December8. The pack is eligible December9 UTC and was deployed before that boundary. The Starfighter casting candidate was skipped because historical/current official lists differ.

## Validation and artifacts

Bank/site/mobile builds, TypeScript,80tests and five real local D1/DO integration groups pass. Eight actual Android16/API36 cases pass on the name-verified dedicated emulator, including English home/flight/report and all ten additional localized reports at320px, input/clock/persistence, native share text and chooser, background/resume, motion, icons and non-color history. Installed and anonymously downloaded APK hashes match. Initial fixture failures remain recorded: stale raw translations, touches on disabled controls and a synchronized long touch that selected Skip text. The successful timed retry used the existing Calmer sky setting; the product APK and clocks were unchanged.

On iOS26.5, five iPhoneSE375px cases and one Korean13-inch M5 iPad rotation/preference case pass. An extra iPhone17Pro6.3-inch preference-capture case passes after awaiting ready controls; its initial cold-webview material cases were not counted as passes. Final Android English/Arabic reports, iPhone report and Korean landscape UI were inspected. The iOS selector is exposed as AXOther(Language), with an internal28px frame; that is not claimed as proof of the outer CSS44px target. The iPad export has portrait PNG dimensions despite its landscape UI frame and stays private until normalized. Physical haptics, hardware passkeys, older OS/device coverage and full native-speaker review remain pending.

APK SHA-256: `b8e64e6af205e10690abf0f5809e4ff8af0fb3e1733ba47630b3b8568db93325`. AAB SHA-256: `b3d1352f63267cb7d759454750a81a86e67c2dd7add88edd5cdaf2850c8ff30a`. Existing release certificate and strict AAB verification pass. Actual APK/AAB/simulator/archive match eight runtime assets including language.css,607 bundled prompts,607 translated entries, eleven catalogs and100HTML files. Website analytics and ad code are excluded from packaged HTML/JS. Preserve `release/artifacts/2026-12-09-build16/`, standard December9 Organizer16 and all earlier immutable public/uploaded binaries. New [Android](release/screenshots/android-build16/README.md) and [iOS](release/screenshots/ios-build16/README.md) captures are prepared, not store-uploaded.

The iOS manifest-launch stall has recovered: simulator build and development archive now succeed. Strict development signing verifies1.0.13/build16, eleven localizations and get-task-allow=true. A single CLI distribution export fails with No Accounts/missing Distribution key. This does not establish GUI account absence; Xcode cloud signing worked December7. No new login request or successful16 distribution export/upload is claimed.

## Evidence limits and next steps

The owner's December7 authentication takeover has not returned control. No CUA calls were made on any tab/native app, no completion marker or repeat login request. GA4, Search Console and store queues were not freshly read; historical December7 reports retain their original different windows and maintenance caveats. Apple Lookup and public URLs were read independently. Recruitment issue2 remains open with zero comments; its dated December9 body update includes a real narrow-screen QA capture and direct APK16, explicitly separate from Play enrollment. No private-feedback or new-enrollment claim.

Twelve official competitor static snapshots match December8. Dynamic settings, wardrobe, party, packs and movie unlock were last observed December7. No verified new launch, unchanged dynamic offer or full parity is claimed. Conservative authoritative-alias correction preview remains a scoped candidate. Keep five30-second questions, UTC reset,150 free chapters, earned cosmetics and real opponents. Ads remain off, website analytics requires consent, and membership/reminders remain private design only.

1. Inspect branch/upstream/worktree and pull before code. Commit/push related source and records, verify remote SHA and integrate main normally. Preserve unrelated worktrees.
2. After the owner explicitly returns browser control, inspect the actual Google14/iOS14 queues before choosing any later upload. AAB15/16 were not uploaded. Last actual Play state has one tester and a disabled production application pending twelve continuously opted-in participants for fourteen days. Direct APK installation does not itself enroll a tester.
3. Preserve uploaded14 and its top-level description/iosReleaseNotes. nextIosDescription/nextIosReleaseNotes and nextGoogleDescription/nextAndroidReleaseNotes belong to16. Use the correct version's text, count and captures. Complete Organizer distribution signing for16 after access returns; do not reupload14 or diagnose a missing GUI account from CLI errors. Apple automatic release and Google managed publishing off remain required.
4. Recheck the true WebKit selector hit region and the iOS brand-arrow text presentation before a later polish change. Prepare a normalized iPad landscape capture before store upload. Do not infer dimensions from the rotated display alone.
5. Read main `release/private/daily-operations/2026-12-09.md`, delivery.json, native-acceptance.json, artifacts.json, native-signature-validation.json, live-verification.json, store-observation.json, analytics-observation.json, trend-decisions.json, run-state.md and cleanup.json. Credentials, contacts, raw reports and private designs remain ignored.

The daily07:00 Asia/Shanghai task continues. China remains deferred; WeChat is separate.
