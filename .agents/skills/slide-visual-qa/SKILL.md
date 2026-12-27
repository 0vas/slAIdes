---
name: slide-visual-qa
description: Validate and fix visual quality problems in slide decks. Use when an AI agent is asked to review deck visuals, fix slides that do not look good, verify light/dark contrast, inspect screenshots, validate Mermaid/charts/media/3D renderers, ensure deck components are agnostic where required, or confirm a deck is ready to present or deploy.
---

# Slide Visual QA

## Workflow

1. Define visual acceptance criteria before changing files. Include target viewports, contrast, overflow, component agnosticism, media rendering, image-bearing slide expectations, dynamic diagram rendering, navigation, build/export expectations, and whether the deck has enough visual rhythm for the audience and topic.
2. Read the brief and visual guidelines. Check the deck source for copied scenes, shared themes or reusable visual components in new work.
3. Run the repo's build/check command for the deck before or immediately after the first change to expose syntax failures.
4. Start the local deck server when the deck requires a browser runtime.
5. Capture screenshots at 1440x900. For new decks or substantial visual changes, capture and inspect every slide and visible click/state. For small isolated edits, capture every changed slide plus adjacent/risky slides. Include slides using dynamic renderers such as Mermaid, charts, videos, iframes, or 3D/canvas. When overlap is visible in Slidev overview thumbnails, capture and inspect the overview too.
6. Verify local media paths through the running deck or built artifact, not only
   by checking that files exist on disk. For deck-owned `public/media` assets,
   confirm the rendered `img`, `video`, or CSS URL resolves with the deck's
   `BASE_URL` and returns a real asset rather than the Slidev HTML fallback.
7. Check overlaps, contrast, missing assets, broken icons, hierarchy and text at rest and during transitions. Compare the storyboard with the rendered sequence, reduced motion and print.
8. Correct visual issues inside the deck and replay affected sequences.
9. Re-run the build/check and repeat screenshots for changed or risky slides.
10. Report the final acceptance checklist, commands run, screenshot scope, remaining warnings, and residual risk.

## Sequence and speaker review

- Use the [storytelling review](../../../docs/slide-guidelines.md#storytelling).
  Walk the contact sheet as the intended audience. Identify the initial
  constraint, what changed and the final benefit. Hide headlines on the
  key diagrams and explain the result from the illustration. If two scenes
  make the same point, merge them or show a different consequence.
- Review 01 → 02 → 03 against the [speaker references](../../../docs/slide-guidelines.md#speaker-slides)
  unless the brief records an exception. Check the name break, current role,
  compact portrait, contrast and QR margin. Test links with the keyboard.
  Compare 02 with its neighbors. Reject a pasted reference theme, including
  borrowed branding, fonts, headers or panel colors. Check the original
  illustration leaves the QR square and unobstructed.
  Watch the talks carousel advance and wrap. Test the longest card,
  pause, keyboard controls, hidden slide, reduced motion and print.
  Fail a static link list when multiple talks are available.
  Decode the rendered QR and compare with the source URL, including the
  exported PDF when available. Report missing or unverified assets.
- For a complex transition, inspect the start, midpoint, final state and
  reverse path. Test the static outcome with motion disabled. Check that
  the closing synthesis resolves the original problem without narration.
  Record evidence and fixes in the brief.

## Final Slide Check

For new decks and closing revisions, review the last audience-facing slide
at 1440×900 on arrival and after any reveals. Confirm the main takeaway or Q&A
stays prominent and the audience can read both requests in the talk’s language
to create their own decks with the repository and give it a GitHub star.
Check that `github.com/0vas/slAIdes` is legible in requested exports. Focus the
link and press Enter to verify it targets `https://github.com/0vas/slAIdes`
without advancing the talk. Report the slide number, link check and any
source-check limitation. Use [the closing examples](../../../docs/slide-guidelines.md#repository-invitation)
when repairing a missing or incomplete invitation.

## Visual Gates

- Text must be readable from a projector and must not overlap or clip.
- Buttons, cards, labels, code pills, Mermaid nodes, and SVG text must maintain contrast on the active palette.
- Dark surfaces must use light text. Do not place dark blue, muted gray, or
  low-luminance accent text on black/navy panels even when the hue matches the
  palette.
- Generic component showcases must avoid product-specific flows, names, CTAs, or branding unless the component is explicitly a branded example.
- External assets must render locally; broken image icons are failures.
- Image responses that return `text/html` or the Slidev app shell instead of an
  image MIME type are failures, even if the visual looks acceptable in one local
  route.
- Mermaid and other dynamic diagrams must be checked in a browser, not only by static build.
- Section markers, badges, and labels must remain outside the main text flow
  and must not cover or compete with titles.
- Known benign build warnings may be reported, but they do not replace visual validation.
- Reject interchangeable scenes, repetitive grids and reveals that add no information. Verify that the main illustration explains the decision even at reduced motion.
- A new editorial, teaching, keynote, strategy, or storytelling deck can fail
  QA when it has no image-bearing slides and the brief did not explicitly ban
  images.

## Useful Checks

Use the repo's native commands first. Common examples:

```bash
make check DECK=<slug>
npm run check:closing -- <slug>
make dev DECK=<slug> PORT=4100
```

When available, use Playwright or the browser tooling to capture screenshots and query for visible error elements.
