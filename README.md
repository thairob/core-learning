# Core Learning

A phone learning app that teaches one short lesson a day. You open it, pick a field (or let it choose), and it teaches one narrow concept in about five minutes. Each lesson starts with a puzzle or a "why does this happen?" question, opens with a quick recall of an earlier concept it builds on, and ends with active recall. Spaced review runs in the background, so there are no cards to manage.

It's planned as a web app for iPhone. The project is still in the planning stage; there's no app code yet.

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
