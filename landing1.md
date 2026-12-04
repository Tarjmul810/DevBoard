# DevBoard landing page: refinement brief

This is the single source of truth for the landing page. It replaces every earlier brief (`devboard-landing-spec.md`, `devboard-landing-revision-1.md`, and the previous version of this file). Save it in the repo root as `LANDING_PAGE_REBUILD.md`.

The page already exists and has a clear identity. **This is a refinement of the current build, not a rebuild.** Fix the problems listed here, in priority order (P0, then P1, then P2), without redesigning what already works.

Read all of it before touching any file.

## 0. Who does what

**You (Claude Code) do:**
- Read the repo and write code.
- Run the project's existing lint, type-check and build commands, if they exist, and report the real result. Never say a check passed unless you ran it.
- Read the code to verify claims before they go into copy (section 7).
- Report which files changed and what is unfinished.

**You do not do:**
- Do not open a browser, resize windows, or test at different screen widths or heights.
- Do not take screenshots, run Lighthouse, or judge how the page looks.
- Do not check the browser console or network tab.
- Do not rewrite the app architecture, the backend, auth, or real-time behavior.

Build the layout responsively in code (sections 3 to 5), but **I check how it looks myself** and will send screenshots of any problem. Fix only the specific problem I name.

## 1. First step: inspect and plan (no edits yet)

Before changing anything, report:
1. Which files render the landing page, and which components and styles are involved.
2. The current design tokens and Tailwind version.
3. For each P0 and P1 problem below, the file and the code that causes it, as far as you can tell from reading.
4. The list of files you intend to change.
5. Any dependency you want to add, and why.

Then **wait for my approval**. After that, work in small stages (section 10) and stop after each.

## 2. Keep and avoid

**Keep:**
- Near-black background and restrained purple accent.
- The headline **Everyone moves. Everyone sees it.** in Instrument Serif, with the second sentence italic on purpose.
- **Create your workspace** as the primary action and **Sign in** as the secondary.
- The real, interactive product board as the main visual.
- The workflow explanation and the feature content, after the fixes below.
- Hero board with real drag and drop (`@hello-pangea/dnd`), local state only.

**Avoid:**
- Redesigning from scratch.
- Replacing the serif hero with a sans-serif headline.
- Adding sections just to make the page longer.
- Fake testimonials, invented numbers, unsupported security claims, "free forever", "zero trust", stack names in marketing copy, the word "portfolio".
- Glow, gradients, glassmorphism, spotlights, dot grids, noise textures, decorative blobs.
- A screenshot of the whole page as the hero image.
- Claiming the simulated demo is live.
- Replacing working backend, authentication or real-time behavior with mocks.
- A demo page, an AI section, a stats strip, a closing CTA band, an FAQ, a waitlist.

**Must stay fixed (regressions to guard against):** no all-caps text anywhere, no eyebrow labels, no stack names in marketing copy, no stack line in the footer, sentence case everywhere.

## 3. P0: critical fixes

### P0.1 Hero board layout
**Problem:** columns and cards collide or overlap, text near the middle columns is hard to read, the board looks compressed.

**Fix (in code):**
- Four stable columns on desktop in one row, each with a sensible minimum width (about 260px).
- Every card stays inside its own column: give flex and grid children `min-width: 0`, let titles wrap (`overflow-wrap: anywhere`), and never fix a card's width in a way that can exceed the column.
- Title, avatar and priority sit in separate, non-overlapping rows or flex areas.
- The board sits in its own scroll container (`overflow-x: auto`). On narrower screens the columns keep their minimum width and the board scrolls **inside itself**, with scroll snap and part of the next column visible. Never scroll the whole page horizontally.
- Do not shrink text to fit more columns.
- Board, columns and cards are visually distinct through surface tone, not heavy outlines (see P1.3).
- Include **one deliberately long task title** in the fake data so wrapping is exercised: "Handle expired sessions and token refresh on the mobile app".
- Do not put CSS transforms on any parent of the board (the drag library mis-positions dragged cards inside transformed parents).

### P0.2 Real-time synchronization demo
**Problem:** the heading promises that one person's move updates another person's board, but both boards look the same, so the change isn't obvious.

**Fix:**
- Follow **one identifiable task: "Implement authentication"**.
- Start: it sits in **In progress on both boards**, and all other cards are identical on both.
- Step 1: on **Ava's board** the card moves to **In review**.
- Step 2: after a short, readable delay (about 400 to 600ms), the same card moves to **In review on "Your board"**.
- Make the moved card obvious without glow or flashing: a solid 1px accent outline on the card while it has just moved, removed a moment later. Add a one-line caption below that changes with the step: "Ava moves Implement authentication to In review." then "Your board updates right away."
- Keep the fixed caption: **Move it here. Your teammate sees it there.** and the small label **Illustration of how updates sync.** The demo is scripted, so say so honestly. Never describe it as a live connection.
- Both boards are fully populated (all four columns, 2 to 3 cards each). No empty boxes, no status chips ("Connected", "Synced"), no cursors, presence dots or typing indicators.
- Do not start the animation until the section is on screen (IntersectionObserver), pause it when it leaves, and loop slowly with a clear reset (about every 6 to 8 seconds).
- **Reduced motion and no-JS fallback:** a finished static before/after: Ava's board with the card in In review, and the teammate's board with the card in In review, with the same caption.
- Nothing here talks to the backend.

### P0.3 Responsive layout (build it in, I will check it)
- Feature cards stack when columns would be cramped.
- The five-step workflow reflows on mobile (see P1.6).
- The two demo boards sit side by side only when each board has room to stay readable, and **stack vertically on mobile**.
- Hero line breaks are intentional: break after the first sentence, balanced wrapping on the headline, no awkward single words.
- Navigation stays usable at narrow widths (see P2.1).
- Code blocks scroll inside their own container and never widen the page.
- Buttons and links have comfortable touch targets (about 44px minimum).
- Board scrolling stays inside the board component.
- No page-level horizontal scrolling, no clipped text, no hidden controls, and no content shrunk to unreadable size to preserve the desktop layout.

## 4. P1: high-value fixes

### P1.1 Hero hierarchy and conversion clarity
- Keep the headline and make the subhead short and benefit-led (copy in section 6).
- Hero buttons: **Create your workspace** (primary, visually dominant) and **Sign in** (secondary, clearly quieter).
- Navbar button is **compact** and reads **Sign up**; the hero button is the dominant one. Same destination as the hero primary.
- Place the board directly beneath the CTAs with a modest gap and the same centered alignment, so the preview feels connected to the headline and CTA, not dropped in.
- No decorative effects. Add a teammate avatar cluster or a live indicator only if it is accurate. The hero board is not live, so do not add one.
- **Verify the CTA promise.** Read the sign up flow. Tell me what a new user lands on after signing up. If the flow does not lead to creating a workspace, tell me before keeping "Create your workspace" as the label.
- Sign in and Sign up links use the hrefs from the old landing page (see section 9), and you confirm those routes exist by reading the `(auth)` folder.

### P1.2 Typography and readability
- Fonts: **Instrument Serif** (hero headline only, regular and italic), **Geist Sans** (everything else: navigation, headings, body, buttons, task cards), **IBM Plex Mono** (code and genuine technical metadata like filenames, used sparingly). Load with `next/font/google`, expose as `--font-display`, `--font-ui`, `--font-mono`, load only the weights and styles used, and provide fallbacks.
- If `Geist` is not available through `next/font/google` in the installed Next version, use Manrope and tell me. Do not add a font package.
- Hero headline `clamp(3rem, 8vw, 6rem)`, line-height about 1, letter-spacing no tighter than -0.01em (letters touched before).
- Body about 16px on desktop. Nothing below 13px anywhere. Task titles 15px. Footer links 14px or larger. Code 13px or larger.
- Muted text uses `--muted` (below), which is lighter than before so it reads on the dark background.
- Priority is always shown as a word (High, Medium, Low) plus color.
- **Compute contrast** for every text and background pair in the tokens using a small Node script, and fix any pair below WCAG AA (4.5:1 for normal text). Report the numbers.
- Fix layout rather than shrinking text to fit.
- Code is supporting evidence: small, readable, and secondary to the explanation.

### P1.3 Border overload and hierarchy
**Problem:** navbar, board, columns, cards, code blocks, feature panels and demo boards all use similarly prominent outlines, so the page looks like a wireframe.

**Fix:**
- **Outer containers** (board window, feature tiles, demo boards, navbar) get one subtle 1px `--border`.
- **Inner structure uses surface tone, not outlines.** Columns are a slightly lighter fill without a border. Cards use a fill and a barely visible border (`--border` at low opacity) or none.
- **Code blocks get their own darker surface** (`--code`) and no outline.
- A stronger outline (`--border-strong` or the accent) appears only for focus, selection, the moved card in the demo, and the dragged card.
- One border thickness (1px), one border color, and a standard radius scale.
- No shadows or glow on everything. A shadow appears only on the dragged card and, if needed, a small one on the navbar.
- Purple is used only for the primary CTA fill, `--accent-text` links, focus rings and the active interaction state. Hierarchy must come from size, weight, spacing and surface tone, so it still works if the accent is removed.

### P1.4 Spacing and vertical rhythm
- One spacing scale, used everywhere: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Section padding is standardized: 96px on desktop, 64px on mobile.
- Related content is grouped: heading to content gap 32 to 48px, a demo and its caption together, no stray big gaps between a heading and what it introduces.
- Breathing room stays generous around the hero headline.
- Cards get enough internal padding (at least 24px) for readable copy.
- Do not add sections to fill whitespace.

### P1.5 Feature cards
**Problems:** project-isolation code competes with the explanation, the access-control card is narrow with cramped line wraps, and the code sample for state consistency is squeezed to the side.

**Fix:**
- Layout: a two-column grid on wide screens with the first two tiles at **equal width**, and the third tile spanning the full row. Everything stacks into one column below the width where a tile would drop under about 320px.
- Each tile: benefit-led heading, one or two plain sentences, then a **small code excerpt (1 to 3 lines)** underneath the text, not beside it. Real code copied from the repo, 13px or larger, scrolling inside its own block, with a muted mono filename caption. No fake window dots. Code is never decoration.
- Consistent heading size, description size, padding and border treatment across all tiles.
- One tile includes a framed placeholder (correct aspect ratio) for a real screenshot I will supply later, using `next/image` with alt text.
- Verify the claims against the code before the copy ships (section 7).

### P1.6 Workflow
**Problem:** five outlined pills look like buttons, not a process.

**Fix:**
- Keep the five steps: create a workspace, create a project, add tasks, invite or assign teammates, move cards.
- Use a **numbered, connected timeline**: numbered markers joined by a thin line, with the step title under each marker. Horizontal on wide screens, **vertical on mobile**. No outlined pills.
- Add one short line of explanation under a step only where it helps.
- **Verify step 4 against the product.** Read the code and tell me whether the app really lets you invite teammates to a workspace, assign them to tasks, or both. Word the step to match exactly what exists.

## 5. P2: final polish

### P2.1 Navigation and footer
- Navbar: floating pill, fixed near the top, centered, max width about 720px, solid `--surface` fill, subtle border, no blur. Brand mark and wordmark vertically aligned (plain text wordmark if I have not given you a logo). GitHub icon link, a **Sign in** text link, and the compact **Sign up** button.
- On very small screens the Sign in text link may hide (it stays in the hero and footer). The compact Sign up button stays.
- The icon-only GitHub link has `aria-label="DevBoard on GitHub"` and a `title` tooltip. It opens in a new tab with `rel="noopener noreferrer"`, to `https://github.com/Tarjmul810/DevBoard`.
- Visible focus states and comfortable tap targets on every control.
- Footer: wordmark, GitHub, Sign in, Sign up (same hrefs as above), and `© {current year} DevBoard`. Readable text, spaced for touch. No stack line. No redundant CTA section.

### P2.2 Accessibility (build in)
- Semantic landmarks: header, nav, main, sections, footer. One `h1`, logical heading order.
- Every control works with a keyboard, with a visible focus indicator.
- Icon-only controls have accessible names. Informative images have alt text. Purely decorative visuals have empty alt or `aria-hidden`.
- Colors meet WCAG AA (see P1.2). No color-only status or priority.
- `prefers-reduced-motion` is respected everywhere, and the real-time demo is understandable without motion (static before/after).
- Logical DOM order so reading order and focus order match.

### P2.3 Performance and implementation safety
- Preserve Next.js App Router, TypeScript, the Tailwind setup, authentication, backend and real-time behavior.
- Avoid new dependencies without a one-line reason in your plan. Allowed: `motion` (scroll reveal and the demo animation). Small shadcn/ui primitives (button, tooltip) only if they genuinely save work. **shadcn init edits global CSS and the Tailwind config the whole app uses**, so show me exactly what it would change before running it. No effect-heavy library components, and no Lenis or other smooth-scroll library.
- Reuse existing project components and styles where sensible.
- Use `next/image`, sensible image sizes and formats, lazy-load below the fold, and avoid layout shift from fonts and images.
- **Scroll reveal:** one shared `Reveal` component, same behavior everywhere, on whole section blocks only. Subtle: opacity plus about 16px upward movement, about 0.5s, plays once. It **must fail visible**: content is visible in the server-rendered HTML, only starts hidden after the client mounts and the observer works, and shows after 1.5s anyway if still in or above the viewport. Reduced motion shows everything at once.
- Keep the backend warm-up: a tiny client component that fires one fire-and-forget request to `NEXT_PUBLIC_BACKEND_URL` once per session on mount, ignoring the result (the backend is on a free tier and can take up to a minute to wake). Use a health route if one exists.
- Keep all copy and link targets in one `content.ts`.
- Do not report checks as passed unless you ran them.

### P2.4 SEO and sharing
- Title: "DevBoard: Real-time collaboration for dev teams". A concise meta description. Open Graph title and description.
- Open Graph image and favicon: ask me whether I have assets before generating anything.
- Headings and content must make sense without CSS.

## 6. Design tokens and copy

### Tokens
Define CSS variables and use them everywhere, never one-off values.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0f0f0f` | page |
| `--surface` | `#151515` | panels, column fill, navbar |
| `--card` | `#1c1c1c` | task cards |
| `--code` | `#0a0a0a` | code blocks |
| `--border` | `#232326` | the one subtle border |
| `--border-strong` | `#3a3a40` | focus, selected, dragged |
| `--accent` | `#7c3aed` | primary button fill only, with white text |
| `--accent-text` | `#a78bfa` | any accent-colored text, links, focus ring |
| `--text` | `#ededed` | primary text |
| `--muted` | `#a1a1aa` | secondary text |

- `#7c3aed` is too dark for text on the dark background. Use it only as a fill with white text.
- Task priority colors: read them from the app's existing task card and reuse exactly, always paired with the word.
- Radius scale: 8 (small), 12 (cards and tiles), 16 (large panels), full (pills). One small shadow and one medium shadow, used sparingly.

### Copy (keep in `content.ts`, I will review it)
- **Hero subhead:** DevBoard is a real-time Kanban workspace for small dev teams. When a teammate moves a card, you see it instantly, with no refresh.
- **Hero buttons:** Create your workspace, Sign in.
- **Note under the hero board:** Try dragging a card. This preview isn't connected to a real project.
- **Features heading:** Your whole team, on one live board.
- **Features subhead:** Updates show up as they happen, and people only see what they should.
- **Real-time heading:** Move a card. Everyone's board updates.
- **Real-time caption:** Move it here. Your teammate sees it there.
- **Real-time label:** Illustration of how updates sync.
- Workflow step titles: Create a workspace. Create a project. Add tasks. Invite or assign teammates (wording depends on your finding in P1.6). Move cards.
- Feature tile copy is in section 7.
- Hero board tasks. To do: "Fix redirect after email verification", "Write release notes for v1.2". In progress: "Redesign the invite flow", "Add CSV export to reports", plus the long title from P0.1. In review: "Review the pricing page copy". Done: "Set up error tracking", "Update the onboarding checklist", "Move images to a CDN". Keep priorities mixed and plausible, with assignee initials. Demo boards use the same tasks plus "Implement authentication".
- Columns: To do, In progress, In review, Done.

## 7. Features: verify before you write

Lead each tile with the user benefit, then a small real code excerpt. **Read the code first** and report what you found for all three before writing any tile. If a behavior is not implemented, do not ship that tile as written.

1. **Project isolation.** Draft: *Each project stays in its own room.* Updates only go to people on that project, so your board never fills up with noise from other teams.
   Check: task events are emitted only to the project's room, and joining a room requires membership of that project on the server. If joining is not authorized, tell me instead of writing the claim.
2. **Access control.** Draft: *Only the right people get in.* Every request is checked on the server: who you are, which workspace, which project, and which task.
   Check: the middleware chain (`authMiddleware`, `workspaceAccess`, `projectAccess`, `taskAccess`) really runs server-side on the routes that matter. Note any route that skips it.
3. **State recovery.** Draft: *Moves feel instant, even when the network doesn't.* A card lands right away, and goes back where it was if saving fails.
   Check: the frontend updates before the server confirms **and** restores the previous state on failure. If it does not do both, replace the tile with something implemented (workspaces and member invites, or comments on tasks) and tell me which one and why.

## 8. Layout summary (what each section must do in code)

Top to bottom: navbar, hero with board, workflow timeline, features, real-time demonstration, footer. Nothing else.

## 9. Old-page links

If not already done: read the old landing page from git history (the "Landing Page" commit) and list every button and link with its destination, especially Sign In, Sign Up and the workspace creation call to action. Show me the list. Reuse those hrefs exactly. If a destination looks wrong or missing, ask me before inventing any.

## 10. Build order

Work one stage at a time. After each stage, stop and tell me which files changed and what remains. Wait for my go-ahead.

1. Inspect and plan (section 1). Wait for approval.
2. P0.1: hero board layout.
3. P0.2: real-time demo.
4. P0.3: responsive structure across the page, in code.
5. P1.3 and P1.2 and P1.4: tokens, borders, typography, contrast, spacing.
6. P1.5: features (after the verification in section 7).
7. P1.6: workflow timeline.
8. P1.1 and P2.1: hero hierarchy, navbar, footer.
9. P2.2 to P2.4: accessibility, performance, SEO.
10. Final: run the existing lint, type-check and build, and report the real output.

## 11. What I check myself

I review these in the browser and send screenshots of problems:

| Width | What I check |
|---|---|
| 375px and 390px | No page overflow, headline fits, nav works, board scrolling stays inside the board, workflow reflows, cards stack |
| 768px | Feature grid and demo boards have comfortable widths, no cramped code |
| 1024px | Layout transitions cleanly, board stays readable |
| 1440px | Hero is balanced, board uses the width, line lengths are controlled |

Also: first-screen clarity in five seconds, whether the sync demo is understood within a few seconds, keyboard focus, reduced motion, and the overall look against the direction in this brief.

## 12. Pending from me

- Real screenshots for the feature tiles.
- A logo, favicon and Open Graph image, if I have them.
- One specific AI use case, if and when I want that section.

## 13. Decisions log

- Audience: recruiters and interviewers, shown as a real product, never called a portfolio project.
- Dark near-black with restrained purple. Calm and editorial, no glow.
- Headline: Everyone moves. Everyone sees it.
- Fonts: Instrument Serif (hero only), Geist Sans (UI), IBM Plex Mono (code).
- Primary action Create your workspace, secondary Sign in, compact Sign up in the navbar. Links from the old landing page.
- No demo page, no AI section for now, no stats strip, no closing CTA band.
- Hero board interactive on fake data with four real columns. The real-time section is a labeled, scripted illustration following one task, Implement authentication.
- Claude Code reads the repo, writes code and runs lint, type-check and build. I review all visuals myself.