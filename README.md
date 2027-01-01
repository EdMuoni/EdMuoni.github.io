# Edgar Muoni · portfolio

My portfolio site: **https://edmuoni.github.io/**

It has five main pages (home, projects, experience and skills, school projects and electrical work),
and every project has its own page too. The projects page has a working calculator you can try.

## Stack

Vue 3 and TypeScript, Vue Router and Vite. GitHub Actions builds the site and publishes it to
GitHub Pages when something is pushed to `main`. A manually started workflow can build another branch,
but only `main` can publish. The fonts are installed from npm, so the site doesn't load anything from Google Fonts.

## Running it

You need Node.js 22.18+ or 24.12+.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # check the calculator, project data and link checker
npm run build        # type check, test, build and pre-render into dist/
npm run test:rendered # check the generated pages after a build
npx playwright install chromium # once, to install the test browser
npm run test:browser  # test interactions against the built site
npm run preview      # serve the finished build
```

On Windows PowerShell use `npm.cmd` and `npx.cmd` if PowerShell blocks the scripts.

## Where things are

- `src/data/` has static content and the calculator's example product catalogue. `calculator.ts` keeps
  the previous calculator import path working.
- `src/domain/` has shared project types, project validation and calculator rules, independent of
  the UI and catalogue.
- `src/application/` connects calculator rules to the catalogue and handles project lookup,
  navigation and school-project grouping.
- `src/views/` has the pages and `src/components/` the parts they are built from. Shared decorative
  icons live in `SiteIcon.vue`; role cards enable the drawing animation with its `draw` option.
  These layers adapt the school's Core / Data / ApplicationServices / web structure to a static Vue site rather than
  replicating its server. Course colours, icons and project content remain static data. There is no
  database or migration. `scripts/architecture.test.ts` checks that domain modules do not import
  other layers and application modules do not import the UI.
- `src/router/` decides which address shows which page. `pages.ts` lists the main pages.
- `src/styles/` has the colours, fonts and animations.
- `scripts/prerender.ts` writes every page out as HTML during the build.
- `scripts/check-links.ts` checks links, pictures and media in that generated HTML.
- `scripts/browser.test.mjs` checks navigation, motion preferences and media behavior in Chromium.
- `public/` has the downloadable IT CV and the Estonian and English electrician CV PDFs.
  The electrician links are in `src/views/ElectricalView.vue`; check personal details before replacing a PDF.

To add a project, add it to `src/data/projects.ts`. Its place on the Software or
School projects page and its own page are created from that. An optional `overview` gives a concise,
accurate status and role. A project can also provide an optional `architecture` section, displayed as
an ordered explanation on its own page. The build rejects
missing, malformed or duplicate project slugs, missing school courses, invalid highlights and missing pictures.
GitHub Actions runs tests, type checking, the pre-render build, generated-page checks and browser tests
as separate steps before deployment.

## Pre-rendering

`npm run build` builds the app, then builds a second copy that runs in Node.js and uses it to write
each page to `dist/` as a finished HTML file (`dist/software/index.html` and so on). Because of that the
text is in the page even without JavaScript, GitHub Pages answers every address with "200 OK", and
shared links show the right title. In the browser Vue then takes over the HTML that is already there.

The build checks internal links, HTML anchors, images, image `srcset` files, media files and video posters in the generated pages.
It stops if a checked target is missing, including a difference in letter case. It does not check outside
sites, links created later by JavaScript, or files referenced only by CSS. Four school projects are
separate GitHub Pages sites on the same domain; their exact addresses are listed as exceptions in
`scripts/check-links.ts` and are not checked by the build.

Code that runs while a component is set up can't use `window`, `document` or `localStorage`, because
during the build there is no browser. Put that kind of code in `onMounted`.

## Animations

Circuit lines draw themselves and cards slide in when you scroll. Ohm, the dog on the home page, does
a new trick every few seconds, or sooner if you click him. The Electrical work page opens with a short
film (`WiringFilm.vue`), one CSS timeline that plays once. The Software page plays a short recording of
VoltVibe once, when it comes into view. If someone has reduced motion turned on in
their system, or presses the motion button in the header, everything is shown right away without
movement, and the usual photo takes the film's place. With JavaScript off the full text is still there.

## Credits

The header photos are from Unsplash. Each one is credited under the photo, on the page that shows
it. The photos on the Electrical work page are my own, except the row of five at the bottom. Their
photographers and source URLs are recorded in `src/data/photos.ts`.

Ohm is made from animations by Margarita Ivanchikova, WestActon.2D and Jodie Wu on LottieFiles. Links
and licence are in `public/img/ohm/LICENSE.txt`.
