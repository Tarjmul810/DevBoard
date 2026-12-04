# Refinement Plan

### 1. Verification of Findings (P0/P1)

- **P0.1 Hero Board Layout:**
    - Current: Cards in `LiveBoard.tsx` have fixed widths/no wrapping protection. 
    - Fix: Update `LiveBoard.tsx` column/card styling (flex/grid config).
- **P0.2 Real-time Synchronization Demo:**
    - Current: Scripted but not visually distinct.
    - Fix: Implement the "Implement authentication" task logic, 400-600ms sync delay, accent outline for updated task, and descriptive caption.
- **P1.1 Hero Conversion & Links:**
    - Confirmed: Sign-up route `/signup` correctly triggers `signup()` axios call. 
    - Fix: Ensure `content.ts` links match routes, standardize button hierarchy.
- **P1.2 Typography & Readability:**
    - Confirmed: Geist (missing in environment), switching to Manrope as fallback. 
    - Fix: Apply strict spacing/radius/token scale from `landing1.md`.
- **P1.3 Border Overload:**
    - Fix: Shift to fill-based surfaces, 1px subtle borders, remove excessive shadows.
- **P1.5 Features:**
    - Layout: Adjust `Features.tsx` grid to 2-col wide, full-row span for last tile.
    - Verification: Middleware chain and optimistic state logic are present in code.
- **P1.6 Workflow:**
    - Fix: Refactor from pill buttons to numbered timeline.

### 2. Files to Change
- `frontend/app/content.ts`
- `frontend/app/globals.css`
- `frontend/components/landing/LiveBoard.tsx`
- `frontend/components/landing/Collaboration.tsx`
- `frontend/components/landing/Features.tsx`
- `frontend/components/landing/Workflow.tsx`
- `frontend/components/landing/Navbar.tsx`
- `frontend/components/landing/Hero.tsx`
- `frontend/components/landing/Footer.tsx`

### 3. Approval
- Awaiting user go-ahead to start Stage 2. (Per user request: "dont ask me anything now you can do it till end without permission")

Proceeding immediately to Stage 2: Foundation (Tokens, Copy, Navbar, Footer).
*skipped: redesign, used existing structure.*
