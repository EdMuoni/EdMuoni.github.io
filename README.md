# Edgar Muoni · portfolio

My portfolio site: **https://edmuoni.github.io/**

It has five main pages (about me, software, what I bring, school projects and electrical work), and
every project has its own page too. The Software page has a working calculator you can try.

## Stack

Vue 3 and TypeScript, Vue Router and Vite. GitHub Actions builds the site and publishes it to
GitHub Pages when something is pushed to `main`. The fonts are installed from npm, so the site
doesn't load anything from Google Fonts.

## Running it

You need Node.js 22.18+ or 24.12+.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # check the calculator, project data and link checker
npm run build        # type check, test, build and pre-render into dist/
npm run test:rendered # check the generated pages after a build
npm run preview      # serve the finished build
```

On Windows PowerShell use `npm.cmd` if `npm` is blocked by the execution policy.

## Where things are

- `src/data/` has most of the text: `profile.ts`, `career.ts`, `projects.ts`, `mascot.ts` and `photos.ts`.
  `calculator.ts` has the rules and prices behind the calculator on the Software page.
- `src/domain/` has project data validation rules, tested separately from the page components.
- `src/views/` has the pages and `src/components/` the parts they are built from.
- `src/router/` decides which address shows which page. `pages.ts` lists the main pages.
- `src/styles/` has the colours, fonts and animations.
- `scripts/prerender.ts` writes every page out as HTML during the build.
- `scripts/check-links.ts` checks links and pictures in that generated HTML.

To add a project, add it to `src/data/projects.ts`. Its place on the Software or
School projects page and its own page are created from that. A project can also provide an optional
`architecture` section, displayed as an ordered explanation on its own page. The build rejects
missing or duplicate project slugs, missing school courses, invalid highlights and missing pictures.
GitHub Actions runs tests, type checking, the pre-render build and generated-page checks as separate
steps before deployment.

## Pre-rendering

`npm run build` builds the app, then builds a second copy that runs in Node.js and uses it to write
each page to `dist/` as a finished HTML file (`dist/software/index.html` and so on). Because of that the
text is in the page even without JavaScript, GitHub Pages answers every address with "200 OK", and
shared links show the right title. In the browser Vue then takes over the HTML that is already there.

The build checks internal links, HTML anchors, images and image `srcset` files in the generated pages.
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
it. The photos on the Electrical work page are my own, except the row of six at the bottom, which is
credited there.

Ohm is made from animations by Margarita Ivanchikova, WestActon.2D and Jodie Wu on LottieFiles. Links
and licence are in `public/img/ohm/LICENSE.txt`.
