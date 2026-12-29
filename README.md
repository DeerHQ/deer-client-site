# deer-client-site

The website of [Deer Client](https://github.com/DeerHQ/deer-client): one static page, in English, French and Italian. As you scroll, the deer of the logo turns to face you and grows a twelve-point rack, one pair of tines for each thing the client does.

## Run it

Serve the folder and open it. There is nothing to build: the bundles are committed.

```sh
python3 -m http.server 8000
```

Opening `index.html` as a file does not work, because the page uses JavaScript modules.

## Change it

| To change | Look in |
| --- | --- |
| Text, links, sections, the colour behind each section (`data-campo`) | `it/index.html`, `en/index.html`, `fr/index.html` |
| Labels inside the six windows, in each language | `src/lingua.js` |
| Type, layout, colours | `stile.css` |
| The six animated windows | `src/demo/`, `demo.css` |
| Where the deer stands and how far the antlers have grown | `pose()` and `TAPPE` in `src/sito.js` |
| Light, materials, antler growth | `src/scena/` |
| The shape of the deer | `scripts/scolpisci-cervo.py`, which writes `assets/cervo.bin` |

After a change in `src/`, run `npm install` once, then `npm run build`, and commit `assets/js/`.

GitHub Pages lets browsers keep files for 10 minutes. After a change in `stile.css` or `demo.css`, raise the `?v=` number in their links in the three pages, so that no one gets the new page with the old style.

The deer comes from the official logo (`docs/assets/mark-dark.svg` in deer-client): seen from the side, the model matches it.

## Languages

Each language has its own folder: `it/`, `en/` and `fr/`. The three pages have the same markup and share `assets/`, `stile.css` and `demo.css`. A change to the structure must be made in all three.

`index.html` at the root only picks the language. It uses the one saved by the language selector, otherwise the first browser language that is one of the three, otherwise English. Each page links the other two with `hreflang`.

The windows read the language from `<html lang>`. Their labels are the app's own, taken from `messages_en.properties` and `messages_fr.properties` in deer-client; `src/lingua.js` keys them by the Italian text, which is the fallback.

## Rules

- **Every sentence must be true in the client's code today.** The windows use the app's own labels and the sample shop of its screenshots.
- The site does not explain the dear engine.
- With `prefers-reduced-motion` nothing is scrubbed: the windows show one finished moment and the deer changes pose only between sections.
- Without WebGL the page shows still pictures of the deer; without JavaScript, real screenshots of the app.

## When a new version of the client is out

The version number is in the opening note and in the «scarica» section of the three pages: text, file links, `SHA256SUMS` and release notes. Links name the version because the packages carry it in their file name.

## The comparison

The «perche» section says what DBeaver Community and SSMS offer, with a date and links to their official pages. Check those pages again before changing a sentence there, then update the date.

## If the address changes

`canonical` and `hreflang` use `https://deerhq.github.io/deer-client-site/`: change them in the four `index.html` files. `og:image` still needs an absolute address.

## Licenses

Mona Sans and JetBrains Mono are under the SIL Open Font License (`assets/font/`). three.js is under the MIT license.
