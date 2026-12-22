# Project State

## Purpose

This repository builds, validates, versions, and publishes presentation decks as
code. It is designed for an agent role called `slides-builder`, whose job is to
turn prompts into polished decks with a local brief, shared speaker data,
consistent style, reusable components, organized assets, validation, release
packaging, and GitHub Pages deployment.

## Current State

- Authoring supports Slidev (Markdown with Vue components) and standalone HTML.
- Run `make list` for the current deck inventory.
- Default visual language: light enterprise-tech, subtle grid, gradients,
  product-like surfaces, and intentional motion.
- Home page: `scripts/gallery.mjs` renders a linked catalog from frontmatter or
  `deck.json`. The optional 3D shelf uses local assets from `shelf/`.
  The default Library tab (`#catalogo`) contains only decks. The Guide tab
  (`#guide`) also opens for direct links to `#crear`, `#proyecto`, `#casos`,
  `#guia` and `#agentes`. Keep drafts, filters and the selected VHS when switching.
  At build time, `scripts/gallery-owner.mjs` resolves the repository owner from
  `GITHUB_REPOSITORY_OWNER` or the local GitHub origin. Use the public profile
  and a local avatar when available, the handle alone on API failure and no
  profile when the owner cannot be determined.
  The VHS shelf and card grid share a searchable catalog. Render one case per
  matching deck. Test both directions across the last/first boundary with
  motion enabled and reduced. A single result stays fixed.
  The bilingual fork guide at `#guia` uses an optional owner/repository pair
  to personalize GitHub links and example commands entirely in the browser.
  The agent walkthrough at `#agentes` renders Spanish and English prompts from
  `scripts/agent-prompts.mjs`. Keep each creation example usable in a fresh
  session and aligned with `AGENTS.md`. Follow the active step on scroll in both
  directions. Keep all three editors mounted and independent of the illustration.
  On compact screens, show each slide inline. Test the edited clipboard text, manual
  selection fallback, per-language drafts, reset and reduced motion.
  Use labeled radio groups for topic and format so the selection stays visible
  on desktop and mobile.
  Clearing filters preserves the search query. Test arrow keys and Escape in the panel
  independently of the shelf navigation.
  The UI defaults to Spanish. The header toggle remembers the language on this browser.
  Explicit `?lang=en` or `?lang=es` links override that preference. Localize static text and
  accessibility labels together in `scripts/gallery.html`, with deck translations and original
  languages in `scripts/gallery-locales.mjs`. Keep original deck URLs and preview captures.
  Library URLs retain search (`q`), topic (`tema`), format (`formato`) and card view
  (`vista=tarjetas`). Each preview can copy the direct deck URL from the current deployment.
  Test shared selections in a fresh browser context and check direct links on the deployed base path.
  The project section has a local title and color demo. It renders text directly, without
  compiling user input or writing to a deck. Case selectors use the same previews as the catalog.
  Keep vertical scrolling available over the shelf so controls below the fold are reachable.
  Use horizontal scrolling, dragging, or arrow keys to navigate the tapes. Test both the
  regular and reduced-motion paths, including the controls below the fold.
  Opening a VHS pulls the cassette from the selected sleeve into the preview.
  Cards and examples skip the extraction. The Reduce motion toggle next to the shelf arrows
  remembers the local preference. A system request to reduce motion takes
  precedence. Test interruption with Escape and viewport rotation.
  Detail views use captures of the first three slides under `previews/<slug>/`. Refresh them
  with `node scripts/capture-previews.mjs <slug>` after a domain-root build.
  Rebuild and run `node scripts/check-shelf.mjs` to verify the marks, previews,
  navigation and destination links in Chromium.
- Deployment: pushes to main or manual GitHub Actions workflow with `all`, known deck slugs, and
  `custom`.
- Release: manual GitHub Actions workflow with SemVer, annotated tags, and
  `slides-builder-<version>.tgz` source packages.
- PPTX export: supported as static snapshots only; native PowerPoint
  animations are not a repository deliverable.
- Shared speaker data: `data/speaker/speaker.json`.
- Shared components: `shared/components/`.
- 3D dependency: `three`.
- Chart dependency: `echarts`.
- Diagram dependency: `mermaid`.

## Architecture

```text
.
├── data/
│   ├── person.js
│   └── speaker/
│       ├── README.md
│       ├── speaker.json
│       ├── person.js
│       └── linkedin-qr.svg
├── decks/
│   ├── _template/
│   ├── component-showcase/
│   └── github-enterprise-platform/
├── docs/
│   ├── adr/
│   ├── checkpoints/
│   ├── component-catalog.md
│   ├── deck-brief-template.md
│   ├── deck-generation-workflow.md
│   ├── new-deck-agent-guide.md
│   ├── project-state.md
│   ├── pptx-export-limits.md
│   ├── release-workflow.md
│   ├── slide-guidelines.md
│   └── style-catalog.md
├── scripts/
│   ├── deck.mjs
│   ├── release.mjs
│   └── validate-agent-assets.mjs
├── shared/
│   ├── components/
│   └── styles/
├── .agents/
│   └── skills/
├── .github/
│   ├── agents/
│   │   └── slides-builder.agent.md
│   ├── workflows/
│   │   ├── deploy.yml
│   │   └── release.yml
│   └── copilot-instructions.md
├── CONTRIBUTING.md
├── Makefile
├── README.md
└── AGENTS.md
```

## Modular Principles

- Each deck lives under `decks/<slug>/`.
- Each new deck must have `decks/<slug>/deck.brief.md`.
- Stable personal data lives in `data/speaker/speaker.json`.
- Shared personal assets live in `data/speaker/`.
- Deck-owned media lives in `decks/<slug>/public/media/`.
- Base style lives in `shared/styles/theme.css`.
- Palettes live in `shared/styles/palettes.css` and are applied with
  `palette-*` classes.
- Generic visual components live in `shared/components/`.
- Deck-specific components live in `decks/<slug>/components/`.
- Reusable decisions live in `docs/slide-guidelines.md`,
  `docs/component-catalog.md`, and ADRs.
- Prompt-driven generation rules live in
  `docs/deck-generation-workflow.md` and `docs/deck-brief-template.md`.
- Release rules live in `docs/release-workflow.md` and
  `.github/workflows/release.yml`.
- Contribution rules live in `CONTRIBUTING.md` and
  `.github/PULL_REQUEST_TEMPLATE.md`.
- PPTX export limits live in `docs/pptx-export-limits.md`.

## Shared Speaker Data

`data/speaker/speaker.json` is the canonical editable source for stable speaker
information: name, headline, organization, location, public profiles, reusable
roles, tags, and nominal asset references.

`data/speaker/person.js` connects the JSON with Vite asset imports such as
`linkedin-qr.svg`.

Decks may define `decks/<slug>/data/speaker.js` for talk-specific overrides,
but should import `person` from `data/speaker/person.js` and override only what
is specific to the talk.

## Visual System

The shared visual system includes:

- light default background with subtle grid;
- gradient headline typography;
- 8px-radius panels and cards;
- semantic accents: blue, green, amber, rose, purple, cyan;
- styled native Slidev navigation;
- `v-motion` entrance animation patterns;
- `TypingTitle` for selected title reveals;
- palettes documented in `docs/style-catalog.md`.

`palette-crystal` is the default for `decks/_template`,
`decks/component-showcase`, and new decks without explicit visual direction.
Dark palettes are deliberate alternatives, not defaults.

## Current Shared Components

The reusable catalog includes speaker profiles, title effects, topology maps,
grids, radars, maturity curves, SVG diagrams, Mermaid wrappers, ECharts,
media frames, mockups, tables, matrices, trees, icon grids, timelines,
swimlanes, pyramids, Venn diagrams, callouts, quotes, architecture layers, and
Three.js stages.

See `docs/component-catalog.md` for the authoritative list and rules.

## Deployment

`.github/workflows/deploy.yml` publishes GitHub Pages. GitHub Pages must be
enabled once in **Settings > Pages** with source **GitHub Actions**.

The workflow reads the Pages base path before building either target. It passes
`SITE_BASE_PATH=/` for `https://slaides.0vas.com/` and the repository prefix for
project sites, including renamed forks. Each deck lives under that base path.
Set a custom domain in **Settings > Pages**. GitHub ignores `CNAME` files
for custom Actions workflows. Local builds without `SITE_BASE_PATH` use
`/<directory-name>/<slug>/`.

Manual targets:

- `all`: publish every deck.
- `component-showcase`: publish the catalog reference deck.
- `github-enterprise-platform`: publish the current stable talk.
- `custom`: provide a slug through `custom_deck`.

When a new deck becomes stable, add its slug to the workflow dropdown.

## Release

`.github/workflows/release.yml` publishes source packages as GitHub Releases.

Manual release process:

1. Run `npm run release:prepare -- <version>`.
2. Run `make release-check VERSION=<version>`.
3. Run `make build-all`.
4. Commit and push.
5. Run **Release Package** with the same version.

The workflow creates `v<version>` and attaches
`slides-builder-<version>.tgz`.

## Validation Baseline

- `node --check scripts/deck.mjs`
- `node --check scripts/release.mjs`
- `make check DECK=<slug>`
- `make build-all` for shared, workflow, release, or cross-deck changes
- Browser screenshots for visual changes

Known build warnings from Rolldown may mention `#__PURE__` annotations in
`@vueuse/core`; they do not fail the build.

## Active Maintenance Notes

- Keep all human and agent documentation in English.
- Keep `component-showcase` brand-neutral.
- Keep GitHub-specific components inside the GitHub deck unless generalized.
- Keep the deploy workflow dropdown aligned with stable decks.
- Keep release packaging separate from GitHub Pages deployment.
