# Deck Brief: <title>

This file is the source of truth for a deck created by `slides-builder`.
Complete it before scaffolding slides. If a critical field is missing or
contradictory, ask the user before creating files. Ask all known clarification
questions during triage/plan; after execution starts, use documented
assumptions unless a newly discovered blocker could not reasonably have been
identified earlier.

## Source Prompt

```text
<paste or summarize the user prompt>
```

## Intake

| Field | Value |
| --- | --- |
| Topic or title | <required> |
| Audience | <required> |
| Audience level | <required> |
| Duration | <required> |
| Desired outcome | <required> |
| Required points | <required> |
| Tone and context | <required> |
| Constraints | <required> |
| Available assets | <none or list> |
| Suggested assets policy | <SVG Repo, Pexels, Unsplash, no external sourcing, etc.> |
| Speaker profile | 02 · canonical speaker data, or explicit user override |
| Deliverables | <HTML, PDF, PPTX, GitHub Pages, release package> |
| Desired slug | <optional> |
| Background mode | <light, dark, black/keynote> |
| Visual premise | <what makes this specific to the subject> |

## Visual Direction

| Item | Decision |
| --- | --- |
| Background mode | <light, dark, black/keynote> |
| Palette | <colors and their meanings> |
| Palette rationale | <why it fits the audience, tone, and topic> |
| Motion level | <low, medium, high> |
| Media style | <screenshots, generated images, diagrams, ECharts, Mermaid, 3D> |
| Image-bearing slides | <which slides should use local images/media, or "none: explicitly banned"> |
| Visual rhythm | <mix of title, section, diagram, chart, mockup/media, comparison, text> |

Describe the staging observed in F13 or DevEx. Explain how this deck creates
its own identity through lettering, illustration, spacing and motion.

## Assumptions

- <assumption 1>
- <assumption 2>

## Questions Resolved Before Execution

- <question asked, answer received, or assumption used>
- <question asked, answer received, or assumption used>

## Acceptance Criteria

### Narrative

The deck shall present a clear narrative for <audience> in <duration>.

Acceptance:

- Given a target audience member
- When they finish the deck
- Then they understand <desired outcome>
- And the narrative plan has section depth and slide count appropriate for
  <duration>

### Required Content

The deck shall include all required points.

Acceptance:

- Given the required points list
- When the deck is reviewed
- Then every point is represented by at least one slide or visual block

### Required Structure

The deck shall include the required structural slides.

Acceptance:

- Given the rendered deck
- When it is reviewed
- Then it includes a title/cover slide, a data-driven profile on slide 02 unless explicitly excluded or moved,
  and a final close/Q&A slide
- On arrival, that final slide invites the audience in the talk’s language
  to create their own decks with the repository and give it a GitHub star.
  The visible address `github.com/0vas/slAIdes` links to `https://github.com/0vas/slAIdes`.
- Closing copy in the talk’s language (see [examples](slide-guidelines.md#repository-invitation)) — <text>

### Visual Quality

The deck shall use original artwork and local styling, record its color choices,
remain readable at 1440x900, and use enough visual variety to support the talk.

Acceptance:

- Given screenshots of every slide and visible click/state for new decks or
  substantial visual changes
- When they are inspected at 1440x900
- Then there is no clipped text or unreadable essential content
- And the deck does not rely on long runs of same-looking text slides when
  an illustration, diagram or staged reveal would clarify the idea
- And image-bearing slides render local, source-noted assets when the visual
  direction calls for images and does not explicitly ban them

### Build

The deck shall pass repository validation.

Acceptance:

- `make check DECK=<slug>` exits with code 0

## Narrative Plan

| Section | Purpose | Slide Count |
| --- | --- | --- |
| Opening | <purpose> | <count> |
| Context | <purpose> | <count> |
| Core idea | <purpose> | <count> |
| Demo or examples | <purpose> | <count> |
| Close | <purpose> | <count> |

## Asset Plan

| Asset | Source | Local Path | License/Notes |
| --- | --- | --- | --- |
| <asset> | <search/source> | `decks/<slug>/public/media/...` | <license/notes> |

## Storyboard

Apply the [storytelling review](slide-guidelines.md#storytelling).

- Audience decision and opening cost — <who faces what, and why now>
- Recurring case — <obstacle → change → failure or trade-off → visible result>
- Evidence — <source, illustrative assumptions and proposed decisions>
- [Slide 02](slide-guidelines.md#speaker-slides) — <portrait, current role,
  education, talks carousel, community, QR source, visual motif shared with 01 and bridge to 03>

| Scene and question | Claim | Original illustration | Change on advance | Static conclusion | Next question |
| --- | --- | --- | --- | --- | --- |
| <audience need> | <one point> | <what stays recognizable> | <what changes and why> | <visible evidence> | <transition> |

Render the cover, slide 02, hardest explanation and closing first. Start from a blank
deck without reusable visual components. Document the revisions after playback.

## Validation Plan

- Record the four preview paths, what the illustrations explain with titles
  covered and what changed after review.
- Check slide 02 contact link, QR scan, reduced motion and static export.
- Confirm the closing resolves the opening problem with visible evidence.

- `make check DECK=<slug>`
- `npm run check:closing -- <slug>` and keyboard activation of the final link
- Full-deck screenshot review at 1440x900 for every slide and visible
  click/state on new decks or substantial visual changes
- Changed-slide plus adjacent/risky screenshot review at 1440x900 for small
  isolated visual edits
- Cover, speaker, section break, dense, media/mockup/chart, closing, Q&A, and
  navigation states explicitly checked
- Visual rhythm checked: originality, composition, reduced motion, static output,
  missing media/diagrams, and motion/reveal choices reviewed against the brief
- Image-bearing slides checked for local rendering, semantic fit, source notes,
  and contrast-preserving crops/overlays
- Navigation visible in play mode
- No remote dependency for essential rendering

## Handoff Notes

- Final slide number, invitation visibility and link result:
- Commands run:
- Files changed:
- Known limitations:
- Follow-up ideas:
