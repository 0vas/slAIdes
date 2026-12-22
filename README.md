<p align="center">
  <a href="https://slaides.0vas.com/"><img src="docs/slides.png" width="100%" alt="slAIdes — Organize your decks. Present from anywhere."></a>
</p>

<p align="center">
  <a href="https://github.com/0vas/slAIdes/actions/workflows/deploy.yml"><img alt="Deploy Slides" src="https://github.com/0vas/slAIdes/actions/workflows/deploy.yml/badge.svg"></a>
  <a href="https://github.com/0vas/slAIdes/actions/workflows/release.yml"><img alt="Release Package" src="https://github.com/0vas/slAIdes/actions/workflows/release.yml/badge.svg"></a>
  <a href="LICENSE"><img height="19" alt="License MIT" src="https://img.shields.io/badge/License-MIT-D89A29.svg"></a>
  <a href="docs/release-workflow.md"><img height="19" alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-AD235D.svg"></a>
  <a href="CONTRIBUTING.md"><img height="19" alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-268662.svg"></a>
  <a href="https://sli.dev/"><img height="19" alt="Slidev 52.15.2" src="https://img.shields.io/badge/Slidev-52.15.2-2B90B6.svg"></a>
</p>

<p align="center">
  <strong><a href="https://slaides.0vas.com/?lang=en">Open the library ↗</a></strong> &nbsp; · &nbsp;
  <a href="https://slaides.0vas.com/?lang=es">Ver en español</a> &nbsp; · &nbsp;
  <a href="#quick-start">Quick&nbsp;start</a> &nbsp; · &nbsp;
  <a href="#create-a-deck">Create&nbsp;a&nbsp;deck</a> &nbsp; · &nbsp;
  <a href="#reference">Reference</a>
</p>

**slAIdes** turns a Git repository into a searchable library of Slidev and HTML presentations. [Start with an AI prompt](https://slaides.0vas.com/?lang=en#crear) or bring an existing deck. Share a link and present from any browser with an internet connection.

**[Library](https://slaides.0vas.com/?lang=en)** opens on the VHS shelf. Browse the loop or [switch to cards](https://slaides.0vas.com/?lang=en&vista=tarjetas), preview the first three slides and share a filtered view by copying its URL.

**[Guide](https://slaides.0vas.com/?lang=en#guide)** walks you through forking, creating decks with editable AI prompts and publishing to GitHub Pages. Switch tabs without losing your filters or drafts. Both tabs support English and Spanish.

The header links to the repository owner's GitHub profile. Each build reads the public name and saves a local copy of the avatar. Forks use their own GitHub Actions owner, and local builds use the GitHub `origin` remote. If GitHub is unavailable, the handle still links to the profile.

<p align="center">
  <a href="https://slaides.0vas.com/innersource-summit-2026/"><img width="32%" src="previews/innersource-summit-2026/1.jpg" alt="GitOps in InnerSource · English"></a>
  <a href="https://slaides.0vas.com/devex-metricas-era-ia/"><img width="32%" src="previews/devex-metricas-era-ia/1.jpg" alt="DevEx en la era de la IA · Español"></a>
  <a href="https://slaides.0vas.com/knowledge-management-docs-as-code/"><img width="32%" src="previews/knowledge-management-docs-as-code/1.jpg" alt="Docs as Code · Español"></a>
</p>

<p align="center">
  <a href="https://slaides.0vas.com/component-showcase/">Explore the components</a> &nbsp; · &nbsp;
  <a href="docs/style-catalog.md">Choose a palette</a> &nbsp; · &nbsp;
  <a href="https://github.com/0vas/slAIdes/fork">Fork this library</a>
</p>

Use **Reduce motion** beside the shelf arrows to skip the VHS animation and go straight to the preview. slAIdes remembers this setting and respects your device’s motion preference.

## Quick start

[Follow the fork guide](https://slaides.0vas.com/?lang=en#guia) to publish a copy from your browser. Enter your fork’s `owner/repository` to personalize the GitHub links and terminal commands.

With Node.js 22, npm and Make installed, run the component showcase locally.

```bash
git clone https://github.com/0vas/slAIdes.git
cd slAIdes
npm ci
make dev DECK=component-showcase PORT=4100
```

Open [localhost:4100](http://localhost:4100). Use `make list` to find another deck. Choose an unused port because `make dev` stops the process listening on that port.

## Create a deck

### Start with a brief

[Open the interactive AI guide](https://slaides.0vas.com/?lang=en#agentes) · [Guía en español](https://slaides.0vas.com/?lang=es#agentes)

Open your fork in a coding agent and point it to [AGENTS.md](AGENTS.md). The guide includes editable prompts for setup, a talk, a workshop, a proposal and visual review. Copy your version into the agent. Edits stay in the page until you reload.

Here’s a shorter prompt you can adapt.

> Build a 20-minute talk in Spanish for intermediate DevOps engineers. Help them choose their first workflow to automate. Compare two real tasks, diagram the current process and close with a decision checklist. Use a practical tone, a light theme and local assets. Build the deck and inspect every slide and reveal.

The agent saves a [brief](docs/deck-brief-template.md) in the deck folder, selects components and checks the result. See a [completed brief](decks/platform-engineering-that-teams-actually-adopt/deck.brief.md) alongside its [finished presentation](https://slaides.0vas.com/platform-engineering-that-teams-actually-adopt/).

<details>
<summary><strong>What to include in your prompt</strong></summary>

- **Audience and outcome** — Who will attend? What should they be able to do afterward?
- **Story** — Give the title, duration, level, key points and time for questions.
- **Setting** — Describe the venue, language, tone and constraints such as offline access.
- **Visuals** — Choose light, dark or keynote mode. Share any logos, photos or diagrams you want included.

[Copy the full prompt](docs/new-deck-agent-guide.md#base-prompt) · [Explore the five agent skills](.agents/skills/) · [Set up Copilot](.github/agents/slides-builder.agent.md)

</details>

### Start from source

**Slidev** · Copy [the template](decks/_template/), edit the title and description in `slides.md`, then [customize the speaker profile](data/speaker/) and QR code.

```bash
cp -R decks/_template decks/my-talk
cp docs/deck-brief-template.md decks/my-talk/deck.brief.md
make dev DECK=my-talk PORT=4100
```

**Standalone HTML** · Put `index.html` and a `deck.json` containing `title` and `description` in a new deck folder. The build preserves your HTML and copies the contents of `public/` alongside it. [See an example](decks/abstraccion-o-friccion-f13/).

## Design your slides

Choose from [32 reusable components](docs/component-catalog.md) and [eight palettes](docs/style-catalog.md). Select a preview to open the live example.

<p align="center">
  <a href="https://slaides.0vas.com/component-showcase/#/16"><img width="32%" src="docs/readme/sankey.jpg" alt="Show how work flows with a Sankey chart"></a>
  <a href="https://slaides.0vas.com/component-showcase/#/36"><img width="32%" src="docs/readme/browser.jpg" alt="Walk through a product with BrowserMockup"></a>
  <a href="https://slaides.0vas.com/component-showcase/#/50"><img width="32%" src="docs/readme/stage.jpg" alt="Explore a 3D model with Shape3DStage"></a>
</p>

| When you want to… | Try |
| --- | --- |
| Explain where work goes | [Sankey chart](https://slaides.0vas.com/component-showcase/#/16) or [swimlanes](https://slaides.0vas.com/component-showcase/#/44) |
| Compare trade-offs | [Comparison table](https://slaides.0vas.com/component-showcase/#/38) or [decision matrix](https://slaides.0vas.com/component-showcase/#/39) |
| Walk through a product | [Browser mockup](https://slaides.0vas.com/component-showcase/#/36) or [media frame](https://slaides.0vas.com/component-showcase/#/35) |
| Explain a system | [Architecture layers](https://slaides.0vas.com/component-showcase/#/49) or [3D stage](https://slaides.0vas.com/component-showcase/#/50) |

<details>
<summary><strong>Apply a palette and add local assets</strong></summary>

Start with `palette-crystal` for a light room. Apply the palette to the cover and the default slides, then repeat it on slides with a custom class.

```yaml
class: my-talk palette-crystal
defaults:
  class: my-talk palette-crystal
```

Keep images and video in `decks/my-talk/public/media/`. Reference them as `media/file` in Markdown or use `import.meta.env.BASE_URL` in Vue. Record source and license information in the brief.

Import [shared components](shared/components/) through a local wrapper in `decks/my-talk/components/`. Keep talk-specific visuals there too.

</details>

### Before you present

- [ ] Introduce the topic and speaker, then close with a takeaway or Q&A.
- [ ] Include the [repository invitation](docs/slide-guidelines.md#repository-invitation) in the talk’s language. Check the link and keep the address readable in exports.
- [ ] Inspect each slide and reveal at 1440 × 900. Check contrast, navigation and QR codes.
- [ ] Run the deck and closing checks below.

```bash
make check DECK=my-talk
npm run check:closing -- my-talk
```

## Publish your library

### Preview the site locally

```bash
SITE_BASE_PATH=/ make build-all
node scripts/check-shelf.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://localhost:8080). Try both views, open a deck and copy its link. Share the **published URL** for access from another device.

<details>
<summary><strong>Customize the shelf and refresh previews</strong></summary>

[![slAIdes card view with search, filters and deck covers](docs/shelf.jpg)](https://slaides.0vas.com/?lang=en&vista=tarjetas)

Edit the [sleeves](scripts/gallery.mjs) to change a spine, icon or color. Update the [translations](scripts/gallery-locales.mjs) for both languages. A `topic` in Slidev frontmatter or `deck.json` overrides the default category.

After editing the first three slides, rebuild the deck and capture fresh previews.

```bash
SITE_BASE_PATH=/ make build DECK=intro-devops-es
node scripts/capture-previews.mjs intro-devops-es
SITE_BASE_PATH=/ make build-all
```

Review the images in [previews/](previews/) and commit them with the deck. Omit the slug to capture every deck in the built catalog.

</details>

### Deploy to GitHub Pages

1. Open **Actions** in your fork and enable workflows if prompted.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. Go to **Actions → Deploy Slides → Run workflow**. Choose `main` and `all`, then open the URL in the completed deploy job.

The [deployment workflow](.github/workflows/deploy.yml) reads the site path from GitHub Pages. Both `/your-repo/` and a custom domain at `/` work without editing the workflow. Subsequent pushes to `main` publish the full library.

> [!IMPORTANT]
> A single-deck deployment replaces the published catalog. Select **all** to publish the whole library again.

### Share a file

Slidev can export a PDF for reading or a PowerPoint file for a venue that requires it. PowerPoint uses [static slide images](docs/pptx-export-limits.md). Share the web link for animations and interaction.

```bash
make pdf DECK=intro-devops-es
make pptx DECK=intro-devops-es
```

## Reference

| I want to… | Start here |
| --- | --- |
| Plan a talk | [Agent guide](docs/new-deck-agent-guide.md) · [Brief template](docs/deck-brief-template.md) · [Workflow](docs/deck-generation-workflow.md) |
| Refine a slide | [Components](docs/component-catalog.md) · [Palettes](docs/style-catalog.md) · [Visual guidelines](docs/slide-guidelines.md) |
| Maintain the project | [Project state](docs/project-state.md) · [Status checks](https://github.com/0vas/slAIdes/actions/workflows/status-check.yml) · [Release guide](docs/release-workflow.md) |

<details>
<summary><strong>Command reference</strong></summary>

| Task | Command |
| --- | --- |
| List available decks | `make list` |
| Run a local deck | `make dev DECK=my-talk PORT=4100` |
| Build one deck | `make build DECK=my-talk` |
| Build every deck | `make build-all` |
| Check agent setup and catalog closings | `npm run check:agent` |
| Test the shared palettes | `npm run test:contrast` |

The [package scripts](package.json) also support npm directly. For example, `npm run build -- my-talk` builds a single deck.

</details>

<details>
<summary><strong>Repository map</strong></summary>

| Location | Contents |
| --- | --- |
| [decks/](decks/) | Slidev and HTML sources, briefs and local media |
| [shared/](shared/) | Reusable Vue components, palettes and theme |
| [data/speaker/](data/speaker/) | Speaker identity, profile links and QR code |
| [shelf/](shelf/) | Library interface, fonts, icons and artwork |
| [scripts/](scripts/) | Build, export, preview and validation tools |
| [.agents/skills/](.agents/skills/) | Workflows for planning, generation and review |

</details>

<details>
<summary><strong>Release a version of the workspace</strong></summary>

Choose the next [semantic version](docs/release-workflow.md) and run these checks. The example assumes a patch release after 1.0.0.

```bash
npm run release:prepare -- 1.0.1
make release-check VERSION=1.0.1
make build-all
```

Update the version shield alongside the package metadata. Commit and push the changes, then run [Release Package](https://github.com/0vas/slAIdes/actions/workflows/release.yml) with the same version. The workflow creates the tag, source archive and GitHub Release. [How releases work](docs/adr/0002-slides-builder-release-workflow.md)

</details>

---

[![Enjoyed slAIdes? Star the project on GitHub. It’s free.](docs/readme/star.svg)](https://github.com/0vas/slAIdes)

<p align="center">
  <a href="CONTRIBUTING.md">Contributing</a> &nbsp; · &nbsp;
  <a href="LICENSE">MIT license</a> &nbsp; · &nbsp;
  <a href="https://github.com/0vas/slAIdes/releases">Releases</a> &nbsp; · &nbsp;
  <a href="#quick-start">Back to quick start ↑</a>
</p>
