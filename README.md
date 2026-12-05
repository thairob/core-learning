# Core Learning

A phone learning app that teaches one short lesson a day. You open it, pick a field (or let it choose), and it teaches one narrow concept in about five minutes. Each lesson starts with a puzzle or a "why does this happen?" question, opens with a quick recall of an earlier concept it builds on, and ends with active recall. Spaced review runs in the background, so there are no cards to manage.

It's a web app you add to your iPhone home screen. A first working prototype covers personal finance only. To put it on your phone, follow [DEPLOY.md](DEPLOY.md).

## The app (prototype)

What works now, for personal finance:

- "Pick a field, or should I choose?" on the home screen (the other five fields show as coming soon).
- Each lesson is chosen from the concept map: the next concept whose prerequisites you've learned, preferring one that builds on something due for review.
- A lesson opens with a recall question on an earlier concept it builds on, then a hook, a short lesson, a takeaway with a cross-field connection, and questions.
- Seven question formats: quick answer, name it (reverse), fill in the blank, spot the error, put in order, one sentence, and use it (scenario). Formats rotate so a concept isn't asked the same way twice in a row.
- Confidence bets on every question. A confident mistake gets an explanation of the mix-up, a follow-up question in a different format before the lesson ends, and an early review.
- Spaced review runs in the background. Due concepts show up inside new lessons as review questions, and you can tap a learned concept under "Your concepts" to quiz yourself.
- Progress is saved on the phone only, with backup and restore in Settings.

Not built yet: the visual knowledge map, the other five fields, and checked source links.

### How it's put together

- It's a static website published by GitHub Pages (see `.github/workflows/pages.yml`). There's no server of our own.
- `public/` is the app: plain HTML, CSS, and JavaScript. `scripts/build-site.mjs` copies it into `_site/` along with the concept maps (`concept-maps/*.json` become `maps/`), so the maps stay the single source of truth.
- The app calls the Claude API straight from the phone, using an API key the user pastes into Settings. The key is stored only in the phone's local storage and sent only to Anthropic. It is never in the code.
- `public/js/store.js` holds progress, spaced review, and lesson choice. `public/js/lesson.js` builds the prompts and checks that every concept requested exists in the map, so the AI can't wander outside it. `public/js/ai.js` talks to Claude. `public/js/app.js` is the screens.
- `public/js/vendor/anthropic.js` is a browser copy of the official Anthropic SDK, so no code is loaded from other websites. Rebuild it with `npm install && npm run vendor`.
- Lessons use Claude Opus 5.5 (`claude-opus-5-5`).

### Running it on a computer (optional)

With Node.js 20 or newer:

```
npm install
npm test
npm run build
npm run dev
```

Then open http://localhost:3000 and type `demo` as the key to click through with sample lessons.

## Concept maps

The AI doesn't make up topics. Each field has a fixed concept map: core concepts in teaching order, with prerequisites inside the field and links to concepts in other fields. The app chooses where to go next within these maps.

The six launch fields were picked because they connect to each other:

- Personal finance
- Economics
- Home systems (electrical, plumbing, HVAC, roofing)
- Physics
- Health and the body
- Critical thinking and statistics

Each field has two files in `concept-maps/`:

- `<field>.json` is the map in a format the app can read.
- `<field>.md` is a readable version of the same map, generated from the JSON. Don't edit it by hand.

## How the files are made

The scripts in `concept-maps/tools/` build the maps:

- One builder per field (`pf.py`, `econ.py`, `home.py`, `phys.py`, `health.py`, `crit.py`) writes that field's JSON. `cmlib.py` holds the shared format and checks that every prerequisite exists and comes earlier.
- `render_all.py` checks that every cross-field link points to a real concept, then writes the `.md` files and tidied `.json` files.

To rebuild everything (Python 3):

```
cd concept-maps/tools
mkdir -p ../build
for f in pf econ home phys health crit; do python3 $f.py ../build/$f.json; done
python3 -I render_all.py ../build ..
```

## Known gaps

- Sources are organization names for now, not checked links.
- Lesson hooks were written from memory and haven't been fact-checked yet.
