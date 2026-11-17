# UI prototype

A single-file prototype of the new UI (docs/specs/5-ui.md): Home (live preview, the current look with its own sliders, palette
and colors, presets) and Looks (the scene library by theme, and a searchable list of every effect). Zones (the strip split into zones: add, resize, power, brightness, delete; and Paint: draw colors on the zone's lights, sent as the segment's `"i"` pixels, with "Back to the effect" to unfreeze),
Schedule (a sleep timer and a wake-up sunrise through the nightlight; the weekly timers still point at Time settings) and More
point at the current pages. It talks to the existing JSON API plus `/json/scenes` (build the firmware with `--features scenes`).

    python tools/ui_pack.py                         # packs the page into the firmware (crates/pixelbus-node/ui.html.gz): it is the page at http://<host>/
    python tools/ui_prototype_upload.py [host]      # or: put it on the light's file system as /ui.htm (a file there overrides the built-in page), --wasm for the editor's preview

Plain HTML, CSS and JavaScript, no libraries, about 32 KB. Phone layout: top bar (power, brightness), content, bottom bar of
five places; from 900 px wide the places move to a left rail and the cards to two columns. Dark or light by the system setting.
It is for the owner's review of the layout and wording; it is not the final UI.
