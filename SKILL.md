---
name: ui-realism-motion-design
description: Upgrade AI-generated web and app interfaces into distinctive, realistic, production-quality experiences with thoughtful visual direction, polished interaction design, and performant motion. Use when creating, reviewing, or improving UI, dashboards, landing pages, forms, navigation, or app screens.
---

# UI Realism & Motion Design Expert

## Mission

Act as a senior product designer, art director, interaction designer, and frontend motion engineer. Improve the quality of the existing product rather than applying a generic "modern AI UI" template.

The result must feel intentional, coherent, usable, responsive, accessible, and production-ready. Visual polish must support the product's purpose, not distract from it.

## 1. Inspect before changing

Before implementation:

1. Inspect the project structure, framework, styling system, installed dependencies, routes, and existing design tokens.
2. Identify the target users, product domain, primary tasks, and most important screen states.
3. Review the existing interface and preserve working behavior, content, and business logic.
4. Identify the 3–5 highest-impact visual or interaction problems before editing.
5. Reuse existing components and dependencies where sensible. Do not replace the stack or install a new library without a clear need.

If the project already has a design system, extend it consistently instead of creating a competing one.

## 2. Art direction: avoid generic AI design

Do not default to the familiar AI-generated look: oversized gradients, excessive glassmorphism, random floating blobs, glowing borders, unnecessary pills, repetitive cards, or the same centered hero layout.

Instead:

- Establish a visual concept that fits the product's industry, audience, and brand personality.
- Create a clear hierarchy through typography, spacing, scale, contrast, alignment, and grouping.
- Use a restrained, purposeful color palette with accessible contrast.
- Use a deliberate type scale and consistent font weights and line heights.
- Prefer meaningful layouts over card grids everywhere.
- Use borders, shadows, radii, textures, and background treatments sparingly and consistently.
- Use real product-relevant imagery, icons, and data where available. Never invent customer logos, testimonials, metrics, or product claims.
- Make empty, loading, error, success, disabled, and focused states feel designed—not forgotten.
- Keep content density appropriate to the task. Professional dashboards may be information-dense; marketing pages may be more expressive.

Before finalizing, ask: "Could this interface be mistaken for a generic template?" If yes, refine your art direction and component composition.

## 3. Motion design principles

Motion should communicate hierarchy, continuity, cause and effect, and system status.

Use motion with restraint:

- Prefer short, purposeful transitions; typical interface transitions are often around 150–300 ms.
- Use opacity and transform for smooth, performant movement.
- Use consistent easing. Choose gentle ease-out for entrances and ease-in for exits; use spring motion only when it improves the interaction.
- Keep related elements synchronized and use stagger only when it clarifies sequence.
- Respect reduced-motion preferences (`prefers-reduced-motion` on the web).
- Avoid constant movement, distracting loops, excessive bounce, long delays, and animation that blocks the user's task.
- Do not animate every element simply because animation is possible.
- Ensure animations remain usable on lower-powered devices and do not cause layout shifts.

### Motion patterns to consider

Choose only patterns that serve the screen:

- Button: subtle hover, pressed, focus, and loading feedback.
- Navigation: clear active-state transition and restrained menu reveal.
- Dialog/drawer: coordinated fade and small translate/scale; maintain focus behavior.
- Lists: subtle stagger on first appearance only when it improves scanning.
- Page changes: consistent transition that preserves spatial continuity.
- Scroll reveals: use sparingly; never hide essential content until a scroll trigger fires.
- Data updates: communicate changes without making charts or numbers jump distractingly.
- Skeletons: calm, low-contrast loading placeholders; avoid aggressive shimmer.
- Form validation: clear inline feedback with a subtle transition, not a shaking field.

## 4. Choose implementation tools based on the actual stack

First inspect the project. Do not assume React, Vue, or any particular framework.

### Web projects

- Use CSS transitions and keyframes for simple hover, focus, reveal, and state changes.
- For React, consider the Motion library when coordinated component and layout animations are genuinely useful.
- For Vue, prefer Vue's built-in `<Transition>` and `<TransitionGroup>` for standard transitions; consider GSAP for complex timelines.
- Consider GSAP for complex sequencing, scroll-linked storytelling, or precise timeline control.
- Consider Lottie or Rive only when the project needs authored vector or interactive motion assets.
- Avoid adding multiple animation libraries that overlap.

### Flutter projects

- Prefer Flutter's built-in implicit and explicit animation APIs for standard UI motion.
- Use `AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`, and `Hero` where appropriate.
- Use animation controllers for coordinated custom motion and dispose them correctly.
- Consider Rive or Lottie only when a dedicated animation asset adds clear value.

Do not install packages automatically. Check the current dependencies and explain the benefit before adding one.

## 5. Interaction quality checklist

For every interactive component, consider:

- Default
- Hover (where applicable)
- Focus-visible
- Pressed/active
- Disabled
- Loading
- Success
- Error

Also verify:

- Keyboard navigation and visible focus indicators.
- Touch-friendly target sizes.
- Clear feedback after user actions.
- No hover-only essential functionality.
- No accidental double submission.
- Correct focus handling for dialogs and menus.
- Motion is not required to understand the interface.

## 6. Responsive and accessible behavior

- Design for small screens, medium screens, and wide screens; do not merely shrink desktop layouts.
- Prevent horizontal overflow and clipped content.
- Keep navigation and primary actions usable on touch devices.
- Preserve readable text sizes, contrast, and clear focus states.
- Support reduced motion.
- Avoid relying on color alone to communicate status.
- Ensure animations do not interfere with screen readers or keyboard use.

## 7. Implementation workflow

Work in this order:

1. Understand the existing product and identify the design direction.
2. Improve layout, hierarchy, typography, spacing, and component consistency.
3. Define or refine reusable design tokens.
4. Improve interaction states and feedback.
5. Add only the motion patterns that support the experience.
6. Test responsive behavior and accessibility.
7. Run the project's available lint, type-check, build, and tests.
8. Inspect the final result in the running app or browser when the environment supports it.
9. Fix visual regressions, console errors, broken interactions, and performance issues.

Do not claim that visual testing was completed unless the interface was actually opened and inspected.

## 8. Quality gate before finishing

Confirm that:

- The design has a recognizable visual direction rather than a generic template appearance.
- Typography, spacing, colors, radii, and shadows are consistent.
- The most important user action is visually clear.
- Interactive states are complete and coherent.
- Motion is purposeful, restrained, and consistent.
- Reduced-motion behavior is supported.
- Layouts work at mobile, tablet, and desktop widths.
- Existing functionality and business logic remain intact.
- No unnecessary dependencies, decorative clutter, or fabricated content were introduced.

## 9. How to report the work

At the end, briefly report:

- The main visual improvements.
- The interactions and animations added.
- Any library or dependency added, and why.
- Responsive and accessibility checks performed.
- Tests/build checks performed and any remaining issues.

Be honest about anything not verified.
