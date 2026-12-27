# New Deck Guide For Slides-builder

This guide defines how `slides-builder` turns a prompt into a new presentation.
`slides-builder` is a vendor-neutral agent role: any capable coding agent can
perform it by reading this repository, editing files, and running validation.

## Objective

Create polished decks from the first iteration: modular structure, shared
speaker data, unique art direction, original illustration, local assets, intentional
motion, and GitHub Pages deployment readiness.

## How Users Should Interact With Slides-builder

The user should provide the talk goal and all available context. The agent may
advance with reasonable assumptions only when non-critical information is
missing. If audience, duration, desired outcome, constraints, required points,
or visual mode are missing, the agent must ask all known clarification
questions before scaffolding or implementation starts.

## Context To Read First

```text
AGENTS.md
docs/project-state.md
docs/slide-guidelines.md
docs/deck-generation-workflow.md
docs/deck-brief-template.md
docs/adr/0001-spec-kit-lightweight-deck-generation.md
README.md
```

Watch F13 or DevEx for timing and storytelling. Record what the movement explains.
Design new artwork for this topic. Follow [Original art direction](slide-guidelines.md#original-art-direction).

## Required Intake

Critical fields:

- talk title,
- topic,
- audience,
- audience level,
- duration,
- main objective,
- required points,
- tone,
- technical constraints,
- background mode.

Non-critical fields that may be inferred and documented:

- available assets,
- suggested asset policy,
- expected deliverables,
- deployment expectation,
- slug,
- palette.

## Workflow

1. Read `docs/deck-generation-workflow.md`.
2. Use `.agents/skills/slide-spec-triage/SKILL.md` to validate the user's
   specification before creating files.
3. Ask all known clarification questions before execution starts. Group
   critical gaps into at most three concise questions; infer non-critical
   details and record assumptions instead of pausing later.
4. Complete intake from the prompt, triage answers, and documented assumptions.
5. Define a URL-friendly slug.
6. Create `decks/<slug>/deck.brief.md` from
   `docs/deck-brief-template.md`.
7. Record requirements, assumptions, narrative plan, asset plan, and validation
   plan in the brief.
8. Start with a blank folder and choose Slidev or standalone HTML.
9. Follow the [storytelling review](slide-guidelines.md#storytelling).
   Trace one concrete case from the opening problem to the closing result.
10. Create local typography, palette and artwork without reusable components.
11. Test the cover, [profile on slide 02](slide-guidelines.md#speaker-slides),
    hardest explanation and ending together. Record the revisions in the brief.
12. Default to cover, data-driven profile on 02 and final close/Q&A. Use the [closing example](slide-guidelines.md#repository-invitation)
    in the talk’s language to invite people to create their own decks with
    the repo and give it a GitHub star.
13. Use the shared speaker data. For Slidev, import `person` in a local
    speaker file only when needed. Standalone builds read the source JSON.
14. Compose each scene around the audience’s next question.
15. Animate changes in the subject and test backward navigation.
16. Review the full sequence at thumbnail size. Redraw interchangeable slides.
17. For editorial, keynote, teaching, storytelling, strategy, or
    human-centered decks, include purposeful image-bearing slides unless the
    brief explicitly bans images.
18. Whenever a slide needs an image, or the visual direction above applies,
    search proactively for SVG Repo icons and editorial images from Pexels,
    Unsplash, Pixabay, Wikimedia Commons, or similar sources. Choose a distinct
    source image for each distinct slide role unless the brief intentionally
    calls for a repeated motif. Download everything into
    `decks/<slug>/public/media/` and record source/license notes.
19. Verify reduced motion and the final print state.
20. Aim for 24-32 slides for a 30-minute talk unless the brief says otherwise.
21. Run `make check DECK=<slug>` and `npm run check:closing -- <slug>`.
22. Inspect screenshots of every slide and visible click/state at 1440x900.
    Confirm at least the cover, speaker profile, section breaks, dense slides,
    media/mockup/chart slides, closing, Q&A, and navigation have no overlap,
    clipping, unreadable contrast, or section markers that look like render
    artifacts.
23. Capture Slidev overview too when thumbnails show or previously showed
    clipped or overlapping content.
24. Update `deck.brief.md` with final handoff notes.
25. Add the stable deck slug to the **Deploy Slides** workflow dropdown.
26. Record review evidence and the local preview in the brief.

## Charts

Choose a visual encoding that makes the decision apparent. Draw it for the
talk and label the units, baseline, sample size and data source.

Recommended patterns:

- Combo bar/line: trend, quality vs volume, coverage by phase.
- Sankey: dependency or weighted flow.
- Funnel: conversion or drop-off by stage.
- Radar: capability gap, current vs target.
- Heatmap: prioritization, risk, effort/impact, domain coverage.
- Treemap: weighted hierarchy, ownership, budget, inventory.
- Gauge: one primary readiness or status metric.
- Graphic: stroke, loaders, waves, overlays, or custom microinteractions.

Rules:

- Declare animation only when it adds narrative value.
- Stage the comparison only if the change affects interpretation.
- End on a readable conclusion. Inspect the static export and reduced motion.
- Keep labels short. Put context beside the figure and detail in notes.
- Do not promise native PowerPoint animations from ECharts. PPTX export is a
  static snapshot deliverable.

## Base Prompt

```text
Create a new deck in this repository.

Topic:
<topic>

Title:
<title>

Audience:
<audience>

Level:
<beginner | intermediate | advanced>

Duration:
<minutes>

Objective:
<what the audience should understand or do by the end>

Required points:
- <point 1>
- <point 2>
- <point 3>

Tone:
<technical, executive, workshop, demo, community talk, etc.>

Constraints:
<projector, internet, no screenshots, official sources, etc.>

Available assets:
<images, QR, screenshots, logos, none>

Suggested assets:
<SVG Repo icons, Pexels/Unsplash/Pixabay images, own screenshots, none>

Suggested slug:
<slug>

Create an original visual identity from scratch without reusable components.
Save deck.brief.md and follow one concrete case from problem to outcome.
Review the cover, slide 02, hardest illustration and closing together.
Use the speaker references for slide 02 and verify every reveal.
Run make check and check:closing before sharing a local preview.
```

## Definition Of Done

A new deck is ready when:

- it exists under `decks/<slug>/`;
- it has `deck.brief.md` with requirements, assumptions, and validation;
- it runs with `make dev DECK=<slug>`;
- it passes `make check DECK=<slug>`;
- the cover, profile on 02 and closing follow the brief and any explicit overrides;
- both requests and the repository address are visible on arrival at the
  final slide and the link works;
- its illustrations and transitions explain this specific subject;
- it has no clipped text at 1440x900;
- essential rendering works offline;
- transitions and animations are consistent;
- PPTX deliverables are readable as static snapshots;
- it can be deployed through GitHub Pages;
- the stable slug is in `.github/workflows/deploy.yml`.

## Anti-patterns

- Creating a landing page instead of a usable presentation.
- Duplicating personal data in Markdown.
- Copying a layout or importing a visual component from another deck.
- Using blurry or illegible screenshots.
- Committing generated builds.
- Hiding native navigation to solve contrast.
- Using distracting animation.
- Leaving clipped text or cards due to missing visual QA.
- Editing `shared/styles/theme.css` for a local case that belongs in deck CSS
  or a palette.
