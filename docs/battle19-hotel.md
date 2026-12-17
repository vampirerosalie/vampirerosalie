# Hotel After Midnight

Battle 19 opens from the Grammar Battle selector or `/?battle=19&teacher=1`. The host creates a room and displays its QR code. Three to ten groups join on their phones. Open **Projector** on the classroom display to show the town while keeping marking on the teacher’s own screen.

Each batch moves through target preferences, monster selection, investigation and the midnight reveal. A teacher can stop an incomplete phase, review saved writing from any completed case, or end with the latest completed accounts. Inside an investigation, ending the game also offers settlement of that batch. The **Finalise awards** control allows time for outstanding writing marks.

## Source and classroom data

The shared room handler serves `/api/hotel`. The game engine, settlement, matching and public reading passages are in `app/battle19`. Static artwork and the phone and projector interfaces are in `public/hotel`. The existing D1 binding persists room capabilities, team decisions, writing, review history and transactions. Case documents load once per investigation on a phone.

The private curriculum is held by the site owner. The public repository contains the student materials and synthetic test answers. To prepare a new classroom environment, run the following with an owner-supplied solutions file outside the checkout.

```sh
node scripts/prepare-hotel-curriculum.mjs /path/to/private/solutions.json
```

For production, use the existing Cloudflare build and pass the generated `hotel-worker-secrets.json` through Wrangler’s `deploy --secrets-file` option. This supplies four server-side bindings named `HOTEL_READING_1` through `HOTEL_READING_4`. Subsequent ordinary deployments retain the secrets. For local D1, apply the generated `seed-hotel.sql` to the preview’s DB. An incomplete private bank prevents a room from opening.

## Verification

```sh
node --test test/battle19/*.test.js
```

The public tests use independent synthetic keys to exercise targeting, scoring, authorisation, privacy, marking and retries. The owner’s editorial review checks the real educational answers separately.
