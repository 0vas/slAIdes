# Deck Generation Workflow

This workflow adapts a lightweight Spec Kit-style model to the `slides-builder`
agent role. The goal is for a user to provide a prompt and receive a clean,
complete, validated deck without relying on chat memory.

## Principles

- Build from a specification, not loose intuition.
- Use `decks/<slug>/deck.brief.md` as the source of truth for every new deck.
- Ask when critical information is missing.
- Record assumptions in the brief.
- Store deck-owned media locally under `decks/<slug>/public/media/`.
- Use purposeful local images or media when the talk direction is editorial,
  teaching, keynote, strategy, storytelling, or human-centered, unless the
  brief explicitly bans images.
- Follow `AGENTS.md` and `docs/slide-guidelines.md`.
- Use repo-shipped skills from `.agents/skills/` when available.

## Adopted Pattern

The decision is recorded in
`docs/adr/0001-spec-kit-lightweight-deck-generation.md`.

```text
Triage -> Questions -> Intake -> Brief -> Plan -> Tasks -> Implement -> Validate -> Learn -> Handoff
```

The repository does not maintain a separate OpenSpec-style change tree for
normal deck creation. A local `deck.brief.md` is enough for this use case.

## Flow

1. **Triage**
   Use `.agents/skills/slide-spec-triage/SKILL.md` to classify the prompt.
   Ask before creating files if critical information is missing or
   contradictory.

2. **Questions**
   Ask all known clarification questions here, before implementation starts.
   Group critical gaps into at most three concise questions. Do not defer
   preference or detail questions into execution; infer non-critical details
   and record assumptions.

3. **Intake**
   Complete the required fields from the prompt and triage answers. Record
   reasonable assumptions for non-critical fields.

4. **Brief**
   Create `decks/<slug>/deck.brief.md` from
   `docs/deck-brief-template.md`. Record prompt, requirements, acceptance
   criteria, constraints, required structural slides, assets, assumptions, and
   questions resolved before execution.

5. **Plan**
   Use the [storytelling review](slide-guidelines.md#storytelling) to trace
   the audience’s decision through one illustrated case. Write the question
   that connects each pair of scenes. Document pacing, duration, assumptions and verification.

6. **Tasks**
   Break the plan into concrete tasks: narrative, original artwork, media,
   metadata, styles, validation, and documentation.

7. **Implement**
   Start in an empty folder without reusable components. Render the cover,
   [speaker slide 02](slide-guidelines.md#speaker-slides), hardest explanation
   and ending before expanding. Check them together at presentation size. Once this starts,
   continue from the plan without asking new preference questions unless a
   newly discovered blocker could not reasonably have been identified during
   triage/plan.

8. **Validate**
   Run `make check DECK=<slug>` and `npm run check:closing -- <slug>`.
   Verify the [repository invitation](slide-guidelines.md#repository-invitation)
   on the rendered last slide. For new decks or substantial visual changes,
   inspect every slide and visible click/state at 1440x900. For small isolated
   visual edits, inspect every changed slide plus adjacent/risky slides.

9. **Learn**
   Use `slide-continuous-learning` when a fixed defect reveals a reusable rule
   that should update a spec, skill, doc, template, or validator.

10. **Handoff**
   Summarize changes, commands run, screenshot scope, assumptions, pending
   work, reusable lessons captured, and key paths.

## Required Intake

| Field | Critical | How To Resolve |
| --- | --- | --- |
| Topic or title | Yes | Ask if missing. |
| Audience | Yes | Ask if missing. |
| Audience level | Yes | Ask, or infer only if obvious. |
| Duration | Yes | Ask if missing. |
| Desired outcome | Yes | Ask what the audience should understand or do. |
| Required points | Yes | Ask for mandatory topics or permission to propose them. |
| Tone and context | Yes | Ask whether it is technical, executive, workshop, keynote, community, etc. |
| Constraints | Yes | Ask about internet, sources, brand, event, projector, language, and format. |
| Assets available | No | Infer `none` if not mentioned and record the assumption. |
| Suggested asset policy | No | Default to SVG Repo and Pexels/similar when useful. |
| Speaker/profile | No | Default to slide 02 with canonical speaker data. Honor an explicit user override. |
| Deliverables | No | Default to static HTML and local build. |
| Slug | No | Infer URL-friendly slug from title. |
| Background mode | Yes | Ask for light, dark, or black/keynote; infer light only if the user allows style decisions. |
| Art direction | Yes | Choose a visual premise, typography and color logic for this talk. |

Ask at most three concise grouped questions when critical fields are missing.
All known questions must be asked during triage/questions/plan before
execution starts.

## Acceptance Criteria

A generated deck satisfies this workflow when:

- it has `deck.brief.md` with requirements and assumptions;
- it starts from a blank deck with local styling and artwork;
- deck media lives in `public/media/`;
- it contains no reusable visual components or copied layouts;
- it uses varied slide compositions, suitable media/diagrams, and purposeful
  staging or motion instead of long static text runs;
- its narrative plan and slide count are credible for the requested duration;
- it includes purposeful local image-bearing slides when the visual direction
  calls for them and does not explicitly ban images;
- it includes enough frontmatter for the home page;
- the cover, speaker slide 02 and close match the brief and any explicit overrides;
- the final slide invites people to build their own decks with the linked
  repository and give it a star on GitHub;
- it passes `make check DECK=<slug>`;
- new decks have every slide and visible click/state inspected at 1440x900;
- essential rendering does not depend on the internet;
- it records background mode and palette;
- all required questions were asked before implementation, with non-critical
  gaps handled as documented assumptions;
- inferred information and open gaps are documented.
