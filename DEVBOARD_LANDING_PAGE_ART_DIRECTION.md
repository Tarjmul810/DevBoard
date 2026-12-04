# DevBoard Landing Page — Art Direction & Redesign Brief

> **Goal:** Redesign DevBoard so it feels like a real, carefully art-directed product made by a small team with taste—not a generic AI-generated SaaS landing page.
>
> **Reference:** Use the supplied Polar website screenshot for restraint, editorial composition, distinctive graphic language, and section variety. Do not copy Polar's branding, layout, copy, or illustrations.

## 1. The actual problem

The current DevBoard landing page is clean and competent, but feels assembled from familiar SaaS patterns: centered headline + buttons + dashboard, numbered workflow, repeated bordered feature cards with code, two-board comparison, and large gaps between sections.

Nothing is individually disastrous. The issue is that the page feels predictable and uniformly polished in the way AI-generated landing pages often do. It explains features, but lacks enough **personality, pacing, specificity, and visual authorship**.

The redesign should feel editorial, technical, quietly confident, and alive. Every section should have a reason to look the way it does.

## 2. Product context

DevBoard is a real-time collaborative Kanban workspace for small development teams. Teammates move tasks, see updates, and work within project-specific spaces.

This landing page is for the **actual product**, not a portfolio case study or a showcase of the tech stack.

The product story:
1. A small team has work to do.
2. Work is organized into projects and tasks.
3. A teammate moves a task.
4. The other teammate sees the change without refreshing.
5. Project boundaries and access rules keep work organized.

The real-time behavior is the most distinctive story. Let the interface demonstrate it instead of explaining it repeatedly.

## 3. Non-negotiable constraints

Preserve:
- Product name **DevBoard**.
- Headline **“Everyone moves. Everyone sees it.”**
- Dark near-black foundation and restrained purple accent.
- Editorial serif headline and clean sans-serif product UI.
- Actual Kanban product preview.
- Existing real-time synchronization behavior.
- Existing Next.js App Router, TypeScript, Tailwind, authentication, backend, routes, and integrations.
- Working CTAs and navigation.
- Accurate product claims.

Do not replace working product behavior with fake interactions, redesign the authenticated product to match a reference screenshot, or remove functionality to simplify the marketing page. This is primarily an art-direction, layout, typography, and presentation task.

## 4. Art direction: borrow principles, not the reference

The Polar reference feels authored because it uses a consistent graphic idea, changes composition from section to section, and leaves room for content. DevBoard should achieve that through its own product language.

### Desired qualities
- Editorial, not template-like.
- Quietly confident, not loud.
- Technical, not sterile.
- Minimal, but not empty.
- Distinctive, without sacrificing usability.
- Motion with purpose, not animation for decoration.
- Specific and human, not generic AI marketing.

### Avoid
- Purple gradient blobs behind dashboards.
- Glowing borders around every card.
- Repeating the same three-column card grid in every section.
- Every element inside a rounded rectangle.
- Excessive pill labels, badges, and tiny uppercase captions.
- Decorative code blocks that are too small to read.
- Generic floating avatars, fake activity feeds, or fabricated metrics.
- Huge empty gaps used as a substitute for composition.
- Animation added merely to make the page feel sophisticated.
- Copy that could belong to any SaaS product.

## 5. Visual system

### Color
Keep the dark foundation and purple accent, but give each color a role:
- Page canvas: near-black, not pure black everywhere.
- Main surfaces: slightly lighter charcoal.
- Inset surfaces: darker than cards, especially code or dense UI.
- Borders: low-contrast, used only when they clarify structure.
- Purple: primary action and meaningful interaction states.
- Status colors: only where they communicate actual priority or status.
- Text: high-contrast primary, comfortable secondary, readable tertiary metadata.

Do not rely on color alone to communicate status. Check contrast in the browser.

### Surface hierarchy
Establish no more than three dominant levels:
1. Page canvas.
2. Main product/feature surfaces.
3. Inset content such as code, metadata, or board internals.

Avoid strong borders around every nested element. Let spacing, typography, and alignment do more of the work.

### Typography
Keep the established direction unless inspection reveals a real issue:
- **Hero/display:** Instrument Serif, with regular and italic styles used intentionally.
- **UI and body:** Geist Sans.
- **Code and technical metadata:** IBM Plex Mono, sparingly.

Typography should establish hierarchy, not merely decorate it:
- Preserve the headline's two-line contrast.
- Use readable body sizes and line heights.
- Avoid long, low-contrast paragraphs.
- Keep code samples concise and legible.
- Do not use monospace for ordinary marketing copy.
- Avoid excessive letter spacing and all-caps micro-labels.

### Shape and borders
- Use a consistent, but not monotonous, radius system.
- Not every section needs to be a card.
- Reserve stronger outlines for focus, selection, or meaningful states.
- Prefer clean edges and subtle separators over stacks of nested borders.
- Keep product UI faithful to the actual application.

## 6. Recompose the page: make the rhythm feel authored

Do not simply polish every existing card independently. Review the full page as one composition.

### Section 1 — Navigation
Keep the fixed navbar if it is part of the current experience.
- Give it a deliberate top offset, height, background, and stacking order.
- Make it feel attached to the design, not pasted on top.
- Never let it obscure the hero or interactive content.
- Keep logo, GitHub link, and signup action clear.
- Verify focus states and mobile behavior.

### Section 2 — Hero
Keep the headline:

**Everyone moves.**  
*Everyone sees it.*

The hero should feel editorial and confident.
- Preserve the distinctive serif/italic treatment.
- Keep supporting copy short, concrete, and human.
- Use one clear primary action and a quieter secondary sign-in action.
- Do not add an unrelated illustration just to fill space.
- Let the actual product UI provide visual proof.
- Ensure the navbar never overlaps the headline or supporting copy.

Suggested copy direction—not mandatory final copy:

> A Kanban board for small dev teams. Move a task, and your team sees it happen. No refresh, no chasing updates.

Use existing copy if more accurate. Do not add claims the product cannot substantiate.

### Section 3 — Product preview
Treat this as a key visual asset, not a screenshot pasted under the hero.
- Give the board enough width and breathing room.
- Preserve four readable desktop columns.
- Use believable, concise task titles and realistic status/priority combinations.
- Avoid cramming too many tasks into the preview.
- Keep column headers, cards, and metadata legible.
- Keep the outer frame quiet enough that tasks remain the focus.
- Contain horizontal overflow inside the board on mobile.
- Do not shrink the whole board until its content becomes miniature.

If there is a drag affordance, make clear whether the preview is interactive. Do not imply it is connected to a live project if it is not.

### Section 4 — How it works
Keep the five-step flow, but do not automatically preserve the current horizontal numbered-row treatment. Consider an editorial timeline, an asymmetrical sequence, or a compact connected process. Choose the composition that best fits the product.

Steps:
1. Create a workspace.
2. Add a project.
3. Add tasks.
4. Invite or assign teammates.
5. Move cards and see the update.

Keep the sequence concise. Use connectors only when they clarify progression. Do not make an arbitrary step look selected. Reflow it intentionally on mobile.

### Section 5 — Product principles and features
Preserve the existing concepts:
- **Project isolation:** Each project stays in its own room.
- **Access control:** Only the right people get in.
- **Consistent updates:** Moves feel instant, with defined recovery behavior when an update fails.

Do not force all three into identical cards if another composition better supports the story.

Possible direction:
- Give the most important benefit a larger editorial panel.
- Pair concise explanation with one meaningful product or technical detail.
- Use code only where it proves something useful.
- Let card proportions vary deliberately, not arbitrarily.
- Make the access-control feature readable rather than squeezed into a narrow card.

Lead with user benefits. Implementation is supporting evidence, not the headline.

**Accuracy requirement:** verify claims about permissions, project isolation, state rollback, and authorization against the codebase.

### Section 6 — Real-time collaboration demonstration
This is the page's strongest product differentiator. Preserve the working synchronization behavior.

Help visitors understand the event:
- One teammate moves a task.
- The task changes status.
- The other teammate's board updates.
- The same task is identifiable across both views.

Do not replace this with a static mock or rewrite the synchronization logic.

Presentation improvements:
- Give both boards enough room to be readable.
- Highlight the changed task subtly and temporarily.
- Make the task identifiable across both views.
- Do not rely on a purple outline alone to explain the update.
- Keep the illustrative label if the marketing demo is simulated.
- If it is connected to the backend, verify that before describing it as live.
- Respect `prefers-reduced-motion`.
- Provide a sensible static state when motion is unavailable.

Desktop may use side-by-side boards. On mobile, use a deliberate stacked layout or focus on the relevant columns. Do not compress two complete boards into unreadable miniatures to preserve the desktop composition.

### Section 7 — Closing CTA and footer
Finish intentionally rather than leaving a large, unexplained void.
- Use one concise closing invitation if it helps conversion.
- Avoid repeating the hero without a reason.
- Keep the footer quiet and useful.
- Verify GitHub, sign-in, and workspace links.
- Make footer text readable and keyboard accessible.
- Keep whitespace generous but proportionate.

Do not add testimonials, customer logos, usage metrics, or security badges unless they are real and approved for use.

## 7. Motion and interaction

Motion should communicate the product, not decorate it.

Use it when it explains state or adds useful responsiveness:
- A task moving between columns.
- A synchronized update appearing on the second board.
- Restrained hover/focus responses on controls.

Avoid constant floating, large scroll-triggered entrances on every section, excessive parallax, repeated glow pulses, or motion that delays access to content.

Requirements:
- Respect `prefers-reduced-motion`.
- Avoid layout shifts.
- Do not animate large elements merely because they can be animated.
- Keep the page understandable with motion disabled.

## 8. Responsive and accessibility requirements

Test the rendered page at:
- 375px
- 390px
- 768px
- 1024px
- 1440px

At each size, check:
- No page-level horizontal overflow.
- Fixed navbar does not cover content.
- Hero line breaks remain intentional.
- CTAs remain visible and usable.
- Board scrolling is contained within the board.
- Task titles remain legible.
- Workflow reflows naturally.
- Feature layouts do not become cramped.
- Collaboration demo is understandable.
- Footer links remain accessible.

Also verify:
- Semantic landmarks and a clear heading hierarchy.
- Keyboard navigation and visible focus indicators.
- Adequate contrast for secondary text.
- Accessible names for icon-only links.
- Status is not communicated by color alone.
- Reduced-motion support.
- No console errors or failed assets.

## 9. Implementation constraints

The repository is the source of truth.

Before editing:
1. Inspect the existing landing page and related components.
2. Identify which components are shared with the authenticated product.
3. Inspect the fixed-navbar behavior and sync-demo implementation.
4. Inspect available fonts and current Tailwind/design tokens.
5. Report the structure, proposed art direction, and files likely to change.

During implementation:
- Preserve Next.js App Router, TypeScript, Tailwind, routes, authentication, backend, and real-time behavior.
- Reuse or refine existing components where sensible.
- Do not change server or database behavior to achieve a visual effect.
- Do not add dependencies unless necessary and justified.
- Do not replace working behavior with hardcoded mocks.
- Do not claim a feature or test works unless verified.
- Avoid one-off CSS hacks that create breakpoint bugs.

After implementation:
- Inspect the actual rendered page, not just the code.
- Check the five viewport sizes.
- Run the repository's existing lint, type-check, and production-build commands.
- Report what was tested, what passed, and what remains unresolved.

## 10. Definition of done

- [ ] The page feels authored and specific to DevBoard, not like a generic AI SaaS template.
- [ ] The visual language is consistent without making every section look identical.
- [ ] The hero is distinctive and the product value is immediately clear.
- [ ] The Kanban preview is readable and resembles the actual product.
- [ ] The workflow is clear without looking like a generic stepper.
- [ ] Feature explanations lead with user benefits, with technical details used sparingly.
- [ ] The real-time demo communicates a visible state change without misleading visitors.
- [ ] The fixed navbar remains intentional and never obscures content.
- [ ] Whitespace feels deliberate rather than empty.
- [ ] Mobile feels designed for mobile, not compressed from desktop.
- [ ] Accessibility and basic production checks are complete.
- [ ] Existing functionality remains intact.

**Do not optimize for a numerical design score. Optimize for coherence, readability, specificity, and a memorable product experience.**

---

## 11. Prompt for Claude Code

Read `DEVBOARD_LANDING_PAGE_ART_DIRECTION.md` completely and inspect the current repository before changing code.

I want an art-directed redesign, not another generic SaaS polish pass. The current page is competent but feels too much like an AI-generated template: predictable centered hero, repeated cards, code snippets used as decoration, and inconsistent use of whitespace.

Use the supplied Polar website screenshot as inspiration for restraint, typography, visual rhythm, distinctive graphics, and section variety. Do not copy its branding, layout, content, or illustrations.

Preserve DevBoard's identity: dark near-black palette, restrained purple accent, “Everyone moves. Everyone sees it.” headline, editorial serif hero, real Kanban UI, working real-time collaboration, and existing product functionality.

First inspect the repository and report:
1. The current landing-page structure and relevant components/files.
2. Which components are shared with the actual product.
3. A proposed visual direction and section-by-section composition.
4. Risks to the fixed navbar, responsive layout, or synchronization demo.

Then implement the redesign in deliberate stages. Give each section a distinct compositional purpose instead of putting everything into the same type of bordered card. Use whitespace, typography, alignment, and real product UI as the primary design tools. Keep code snippets only when they provide meaningful proof.

Do not replace working synchronization behavior, introduce fake product claims, add unnecessary dependencies, or redesign the authenticated product as part of the marketing-page work.

Test at 375px, 390px, 768px, 1024px, and 1440px. Inspect the rendered result, fix visual regressions, run available project checks, and report exactly what passed and what remains incomplete.

The result should feel like a thoughtful, independent developer product with its own visual voice—not a template with a new color palette.
