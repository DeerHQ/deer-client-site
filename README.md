# deer-client-site

The website of [Deer Client](https://github.com/DeerHQ/deer-client): one static page, in Italian. As you scroll, the deer of the logo turns to face you and grows a twelve-point rack, one pair of tines for each thing the client does.

## Run it

Serve the folder and open it. There is nothing to build: the bundles are committed.

```sh
python3 -m http.server 8000
```

Opening `index.html` as a file does not work, because the page uses JavaScript modules.

## Change it

| To change | Look in |
| --- | --- |
| Text, links, sections, the colour behind each section (`data-campo`) | `index.html` |
| Type, layout, colours | `stile.css` |
| The six animated windows | `src/demo/`, `demo.css` |
| Where the deer stands and how far the antlers have grown | `pose()` and `TAPPE` in `src/sito.js` |
| Light, materials, antler growth | `src/scena/` |
| The shape of the deer | `scripts/scolpisci-cervo.py`, which writes `assets/cervo.bin` |

After a change in `src/`, run `npm install` once, then `npm run build`, and commit `assets/js/`.

The deer comes from the official logo (`docs/assets/mark-dark.svg` in deer-client): seen from the side, the model matches it.

## Rules

- **Every sentence must be true in the client's code today.** The windows use the app's own labels and the sample shop of its screenshots.
- The site does not explain the dear engine.
- With `prefers-reduced-motion` nothing is scrubbed: the windows show one finished moment and the deer changes pose only between sections.
- Without WebGL the page shows still pictures of the deer; without JavaScript, real screenshots of the app.

## Before publishing

- `github.com/DeerHQ/deer-client` is linked in the page and is still private: visitors get a 404 until it is public.
- When 0.1.0 is out, replace the «in preparazione» note in the hero and the last section with the downloads.
- `og:image` needs an absolute address once the site has a domain.

## Licenses

Mona Sans and JetBrains Mono are under the SIL Open Font License (`assets/font/`). three.js is under the MIT license.
