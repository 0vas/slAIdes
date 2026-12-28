# Slide Guidelines

These guidelines are the shared design and content baseline for future
`slides-builder` work.

## Core Principles

- Build real presentation decks, not landing pages.
- Build a distinct art direction from the topic, audience and venue.
- Keep one main idea per slide and support it with a purposeful visual.
- Scale deck depth to the requested duration. As a baseline, use about 24-32
  slides for 30 minutes and 36-45 slides for 60 minutes, unless the brief
  explicitly defines a workshop, demo-heavy session, or sparse keynote.
- Vary composition based on content load. Dense diagrams may use a large left
  title; sections may use title plus subtitle; full-bleed visuals may use
  minimal copy.
- Plan visual rhythm across the deck. A strong deck should mix title/section
  slides, data visuals, diagrams, mockups/media, comparison or decision
  surfaces, and short text slides when the topic supports them.
- For editorial, teaching, keynote, strategy, storytelling, or human-centered
  decks, include purposeful local image-bearing slides unless the brief
  explicitly bans images.
- Avoid one-note palettes. Combine accents semantically.
- Do not use decorative overlays that reduce text contrast.
- Avoid card-inside-card layouts unless the nested element is a real product
  surface, modal, or repeated item.

## Deck Structure

- Use `slides.md` for Slidev or `index.html` and `deck.json` for standalone HTML.
- Each new deck must have `decks/<slug>/deck.brief.md`.
- Default to 01 cover, 02 data-driven speaker profile and a final close/Q&A.
  Record explicit exceptions in the brief.
- Keep artwork, type choices and CSS local to the deck.
- Deck media lives in `decks/<slug>/public/media/`.
- Stable speaker data lives in `data/speaker/`.

## Original art direction

1. Watch F13 or DevEx in motion. Identify how a reveal changes what the
   audience understands. Use that level of craft and invent your own imagery.
2. Begin with a blank deck. Exclude reusable visual components, template
   layouts, shared styles, imported UI kits and scenes copied from other talks.
   Shared facts, profile assets, navigation infrastructure and tooling remain available.
3. Sketch the cover, slide 02, the hardest explanation and the ending. Give each a
   distinct silhouette. Specify the type hierarchy, materials, color meanings
   and the role of negative space. Carry a visual idea through the argument.
4. Make one meaningful transformation visible. For example, a single average
   can split into two cohorts so a decision changes. Label illustrative data.
5. Review the first draft as a sequence at thumbnail size and play each build
   at 1440×900. If you could change the title and present it on an unrelated
   subject, redraw it. Watch the middle of each transition for collisions.
   Step backwards, disable motion, and inspect the static conclusion. Record
   the evidence and any unresolved issues in the brief.

## Storytelling

Before drawing, finish this sentence in the brief. “After seeing ___, this
audience can decide ___ because ___.” Identify who is affected and what
they cannot do today. Let the first substantive scene make that cost visible.

1. **Follow one case.** Keep a person, task, object or metric recognizable
   across the talk. Introduce a concept when it explains an obstacle. Show
   the intervention, what could still fail, and how someone would tell it
   worked. Mark simulated data, cited ideas and local proposals distinctly.
2. **Earn the next slide.** Write the audience question, claim, image,
   change on advance, final frame and next question for each scene. Read
   the sequence aloud. Merge repetitions and cut orphan scenes. Put
   qualifications and delivery detail in notes. Keep evidence, units,
   decisions and consequences visible.
3. **Draw the change.** Give the subject a distinctive shape, scale and
   consistent visual meaning. Hold the unchanged parts still. Move or
   reveal the dependency that explains the result. Alternate a wide view
   with a close-up where a decision happens. One test is to cover the
   headline and ask what changed and why. Redraw a generic icon strip,
   paragraph grid or decorative reveal that cannot answer.
4. **Resolve the opening question.** Return to the original case and show
   what the audience can now do. For an executive system talk, connect
   users, decision owners, work and outcome in a single readable map.
   Distinguish hierarchy, service flow and feedback. Use the same visual
   vocabulary as earlier scenes. Keep the repository invitation secondary.

Read the transitions in order. If two scenes answer the same management
question, try one progressive diagram. Keep the people and reporting lines
fixed while their decisions appear. Revisit the structure only when it
explains a new consequence. Label proposed roles separately from concepts
attributed to a book.

In [La IDP es el producto de IT](../decks/gobierno-de-plataforma/storytelling.md),
two teams repeat setup for payment link 042. The moving specialists reveal
who takes responsibility. The rollback tests whether the service works.
The final map explains how a second team benefits. For a different subject,
a support request might move from three inboxes to one accountable owner.
Show a misrouted request and its correction before comparing time to resolution.
Choose a case that fits the audience. The five planes and blocks belong to
the original platform talk.

## Organizational change

Follow the same user and task before and after a reorganization. Show which
dependencies disappear, who assumes operational responsibility and what happens
when the task fails. Distinguish a reporting line from a service interaction
and a technical layer from a team. Test stated hierarchy and peer alignment in
the rendered diagram. Keep unaffected teams in the same position across
transition frames. Give reporting lines and service requests different strokes
and label both. Label local operating decisions separately from sources.

Preserve the requested audience outcome. When teaching a transition, close
by asking the audience to apply the model to their own work. Introduce a
funding request or a fixed timeline only when the brief calls for one.

## Repository invitation

End on the talk’s takeaway, next step or Q&A. Put references and appendices
before it when authoring a new deck. For published talks with numbered
appendices, preserve existing slide URLs and put the invitation after the
last reference on the final slide. Include one invitation on that same final slide in the language of
the talk. Make the whole invitation a link, keep the address readable in static
exports and let the audience decide whether to star the project.

Spanish

```html
<a class="deck-invite" href="https://github.com/0vas/slAIdes" target="_blank" rel="noopener noreferrer">
  <strong>Crea tu propio deck con este repositorio.</strong>
  <span>Si te sirve, regálale una estrella en GitHub.</span>
  <b>github.com/0vas/slAIdes</b>
</a>
```

English

```html
<a class="deck-invite" href="https://github.com/0vas/slAIdes" target="_blank" rel="noopener noreferrer">
  <strong>Use this repository to build your own deck.</strong>
  <span>If it helps, give it a star on GitHub.</span>
  <b>github.com/0vas/slAIdes</b>
</a>
```

Keep the link secondary to the takeaway, with visible keyboard focus and
enough contrast. Keep it visible from the first frame through the last reveal.
Style the link for this talk. Reserve space alongside QR codes, navigation and source
dates. Check each available color theme and verify QR images remain uncropped. In standalone HTML, style
the link locally and place it in the last `section.slide`, `section.scene`,
`section[data-title]` or element with `data-slide`. Ensure navigation handlers
allow normal link activation.

Run `npm run check:closing -- <slug>` from the repository root. It checks the
source for one `a.deck-invite`, its destination, visible address and both
requests in Spanish or English. For another language or a deck generated by
JavaScript, verify both requests in the rendered deck and report the source
check limitation. Always inspect the final slide at 1440×900 and in requested
exports. Confirm the link works without advancing the deck.

## Typography

- Use large type only for true headlines and section breaks.
- Use smaller, stable type inside panels, mockups, cards, and dashboards.
- Do not use negative letter spacing.
- Do not scale font size directly with viewport width.
- Confirm long headings fit at 1440x900.
- Rewrite or split long headings instead of clipping them.
- Treat section numbers as navigation, not hero artwork. They must not overlap,
  sit behind, or visually compete with headline text; prefer small badges or
  clearly separated labels over translucent giant numerals.
- On dark slides, body copy should be white or near-white. Gray is only for
  secondary metadata that can safely be low emphasis.
- On dark chips, code pills, badges, and product surfaces, use light text
  rather than dark accent colors. Palette hue consistency does not matter if
  projector contrast is weak.

## Motion

- Motion should clarify order, hierarchy, or transformation.
- Prefer `fade`, `slide-left`, and `slide-up` transitions.
- Avoid flash-like transitions in projector decks.
- Use `v-click` for progressive disclosure.
- Use `v-motion` for components that enter, move, or stage information.
- Keep most durations between 420ms and 680ms.
- Use typewriter effects only on selected high-impact titles.
- Typewriter effects must not leave a persistent caret, border, cursor line, or
  fake terminal prompt.
- Do not animate every object on a slide.
- Use restrained staging to add life to dense or strategic slides: progressive
  reveals, component entry, ECharts transitions, or separate click states are
  preferable to static walls of text.

## PPTX Export

- Treat PPTX as a static snapshot format.
- Do not promise native PowerPoint animations from Slidev, Vue, CSS, Mermaid,
  or ECharts.
- For click-driven presentation effects, use the hosted Slidev web deck.
- For PPTX handoff, model steps as separate slides or exported click states.
- See `docs/pptx-export-limits.md`.

## Charts

- Draw the comparison for this audience. Name the units and distinguish
  actual results from targets or hypothetical examples.
- Animate a change once and keep the final values visible. Include enough
  context in the final frame to understand the finding in print.

## Mermaid

- Use Mermaid when its DSL makes a simple diagram faster and cleaner.
- Keep Mermaid labels short.
- Move long explanations to side insights or captions.
- Remove Mermaid examples from the showcase if they clip text, oversize nodes,
  or fail to fit in 16:9.
- For fragile Mermaid layouts, use ECharts or a Vue component instead.

## Mockups, Media, And Assets

- Prefer HTML/CSS/Vue mockups over static screenshots when real access is not
  available.
- Mockups should feel like product surfaces without copying private UI.
- Draw only the controls that matter to this story, using local artwork.
- Use local media for essential rendering.
- Download SVG icons and editorial images into the deck media folder.
- Record source and license notes for external assets.
- Resolve deck-owned `public/media` assets through `import.meta.env.BASE_URL`
  inside wrappers or components when the deck will be built under a non-root
  base path.
- Before handoff, verify every referenced local media path through the running
  dev server or built artifact; an existing file on disk is not enough.
- Treat image search as part of creating any image-bearing slide: choose the
  asset for the slide's semantic role, not as generic decoration.
- Do not ship a new image-friendly deck with zero image-bearing slides unless
  the brief explicitly says images are forbidden.
- Select each editorial image for a specific slide purpose. Do not duplicate
  one source image across multiple roles merely by cropping or renaming it
  unless the deck intentionally uses it as a repeated motif.
- Avoid blurry or decorative images that do not add information.
- Use `Shape3DStage` or Three.js only when the canvas is validated as nonblank
  and correctly framed.

## Palettes

Choose colors for the venue and the ideas they represent. Keep text legible
over every frame. Reinforce color with labels, position or shape. Maintain
historic palette classes only in existing decks that depend on them.

## Navigation

- Prefer Slidev native navigation.
- Keep native navigation visible in play mode and presenter mode.
- Do not hide native controls to solve contrast; fix the styling.
- The grid action should open a visual overview with slide thumbnails.
- Keep the cursor visible over controls.

## Speaker Slides

Use the second slide to explain why this speaker can speak to the opening
problem. Compare the local previews before composing it. Each link opens a
visual reference. Keep the identity current even when a reference is older.

| Reference | What to study |
| --- | --- |
| [DevEx](../previews/devex-metricas-era-ia/2.jpg) | Compact portrait, bold name, short education and community highlights |
| [SSDLC](../previews/ssdlc-seguridad-end-to-end/2.jpg) | High contrast between the biography and the contact panel |
| [Platform Engineering con IA](../previews/asesoria-ia-devops-plataforma/2.jpg) | Light editorial canvas, restrained accents and reading order |
| [F13](../previews/abstraccion-o-friccion-f13/2.jpg) | Dark canvas, clear name break and strong QR hierarchy |

- Reserve roughly two thirds for a small, sharp local portrait beside the
  speaker’s name in large type, then the current role and organization.
  Below the role, include a short tagline. Use two columns beneath the
  portrait. Show education with institution and program on the left.
  Place a vertical talks carousel above a fixed community line on the
  right. Leave space for the personal website. Localize all headings.
  For Oscar use `data/speaker/background.es.json` alongside the canonical
  speaker record. Keep facts current. Use only verified details for guests.
- Watch DevEx slide 02 in motion. Show one complete card with year, format,
  event and topic, with the next card peeking through a fade. Advance
  vertically about every 2.8 seconds and loop from last to first. Pause
  off slide, on hidden tabs and during print. Offer keyboard-accessible
  pause, previous and next controls independent of deck navigation.
  Under reduced motion keep manual browsing without autoplay. Print one
  complete card, without controls or overlap. For a single talk, keep it
  static. Omit a missing history rather than inventing entries.
  Write a sentence in the notes bridging this experience to slide 03.
- Give the contact area roughly one third of the composition. Use the
  current deck’s visual premise to frame a contrasting QR surface. A
  colored sidebar is optional. For example, [the governance profile](../previews/gobierno-de-plataforma/2.jpg)
  places the code on an isometric block beside the package seen in 01
  and 03. Develop a different treatment for a different talk. Localize the
  invitation, link the panel to the speaker’s LinkedIn and display the
  handle and a large, square QR with a clear white margin. Use the actual
  speaker asset. If missing, name the missing asset in the brief and use
  a labeled placeholder. Never fabricate a code, affiliation or portrait.
  For another presenter, use their verified data and contact destination.
  Never substitute the repository owner’s QR for a guest’s.
- Use the deck’s own lettering, materials and palette. Build locally from
  the speaker data. Keep the QR stationary while identity and supporting
  details enter in reading order. Show the complete profile on arrival
  without a click and keep it readable in reduced motion and static output.
- Check 01 → 02 → 03 together at 1440×900. Hide the speaker name and QR.
  The profile should still belong to the same talk through its type,
  colors, composition, navigation and original illustration. Redraw it
  if the reference deck is more recognizable than the current one. Check the longest name line,
  portrait crop, links by keyboard and footer clearance. Decode the QR from
  a rendered frame and from PDF when exported. Compare both destinations
  with the current profile URL. Report any unverified scan. Refresh the
  slide 02 preview when the deck ships gallery previews.
- Stable speaker data lives in `data/speaker/speaker.json`.
- Decks should override only talk-specific fields.
- Shared speaker assets live in `data/speaker/`.
- Ambiguous handles should be set with clear typography. For `@0vas`, the first
  character is zero, not the letter O.
- Do not duplicate QR codes, handles, roles, or titles unless repetition adds
  real clarity.

## Visual QA

- Run `make check DECK=<slug>` after meaningful deck changes.
- For new decks or substantial visual changes, inspect every slide and visible
  click/state at 1440x900 before handoff.
- If Slidev overview thumbnails reveal overlap or clipped content, capture and
  inspect the overview in addition to full-size slide screenshots.
- For small isolated visual edits, inspect every changed slide plus adjacent or
  risky slides at 1440x900.
- For reusable components, inspect light and dark contexts when relevant.
- Check dark chips/code pills specifically; dark blue or muted text on navy or
  black panels is a contrast failure.
- Reject interchangeable slides, unexplained motion and generic illustrations.
- Verify essential components do not depend on the internet.
- Move the mouse away before screenshots to avoid accidental hover states.

## GitHub-specific Claims

When a slide mentions current GitHub capabilities, plans, trials, or limits,
verify the claim with official sources if the information may have changed.

## Palette contrast regression checks

Shared panels must change their surfaces and text together: use `--deck-panel`
and `--deck-panel-2` with the palette's ink and muted text. Hardcoded dark
surfaces under a light palette made topology, radar and catalog labels nearly
invisible. Keep intentionally fixed renderer canvases paired with explicit text
colors, and test both light and dark palettes with `npm run test:contrast`.
Inspect every affected component in the showcase, including SVG labels and
nested panels; a passing build does not establish contrast.

## Importing existing HTML presentations

When a supplied HTML deck must remain unchanged, publish it as
`decks/<slug>/index.html` with separate `deck.json` gallery metadata. Never run
it through Slidev or inject theme, favicon or navigation markup. Compare the
source and published SHA-256 to prove preservation. Use a screenshot of its
actual first slide for the home preview, and validate its own URL/hash navigation.

## Variable item counts and layout wrappers

When reusing a timeline, check its grid against the actual number of items:
a four-column grid can silently push a fifth agenda item outside the slide.
Use a deck-scoped responsive grid or split the content, then inspect the full
slide at 1440×900. For custom covers with absolute footers, choose the layout
explicitly and inspect the generated wrapper: the default cover can introduce
a positioned inner container and anchor the footer to the wrong box. Recheck
subtitle contrast after changing layouts; inherited opacity may still apply.


### Explicit introductory-slide exclusions
When a user excludes introductory or speaker slides, start with the first substantive problem and omit the profile. Record this override in the brief and assert its absence in the deck QA; do not let the default template reintroduce it.

### Interactive workshop result states
Validate the final state of each simulation as well as its initial state: longer output text and completion footers must stay within the slide. Test reset, keyboard input, and reduced motion. A checklist completion acknowledges participant input; it must not claim that an external application executed successfully. Keep decorative chapter numerals in standalone HTML blocks so Markdown does not position them relative to an inline paragraph.
