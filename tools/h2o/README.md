# H2O Connect case study generator

`projects/h2o-connect.html` is generated. Edit the sources here, not the HTML.

- `prototypes/h2o/app-ui.js` and `app.css` are the app itself: every screen, drawn from one state object with one set of sample numbers. The live prototype and every picture of the app come from them, so change a screen there.
- `prototypes/h2o/index.html`, `stage.css` and `app.js` are the live prototype: the stage around the phone, the task list and the behaviour. The case study shows it in an iframe (`index.html?embed`), and the prototype sets the iframe's height.
- `build-screens.js` renders the pictures with Chrome into `assets/h2o/`: `app-*.webp` (12 screens in dark and light, plus the Lock Screen), `island-*.webp`, `on-*.webp` (watches and displays) and `app-components.webp`. It also puts Home on the phone in `hand-source.jpg`, which makes `assets/h2o-connect.jpg`, `.webp` and the share image.
- `build-h2o.js` writes `projects/h2o-connect.html`. All copy, data and markup live in it. The nav, lightbox, footer and theme toggle are lifted from `projects/pathang-mobility.html`; the SEO block is kept from the page as it stands.
- The page's styles live in `styles.css`: the block under the `H2O CONNECT` header, and the `H2O v3` to `H2O v6` blocks at the end of the file.

Run from the site root after an edit to the page:

```bash
node tools/h2o/build-h2o.js
```

After changing a screen (names limit it, such as `dark light` or `hand`):

```bash
node tools/h2o/build-screens.js
```

The walkthrough film is off the page. `film/` keeps its script and markup, written for the screens of commit `8f0be98`, until it is reworked for the current ones. Its sounds are CC0 WAVs in `assets/h2o/sfx/`, credited in `sfx/CREDITS.txt`.

`v1-screen-f1.jpg`, `v2-screen-f1.jpg`, `screen-f1.jpg` and `screen-f1-light.jpg` are earlier versions, shown in the Review chapter. `app-critique.md` and `app-fix-spec.md` describe the version before this one.