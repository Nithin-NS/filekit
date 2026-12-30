# FileKit design system

This is the source of truth for FileKit's homepage, dashboard, image and PDF tools, navigation, settings, and mobile layouts. FileKit is a privacy-first browser application: file processing happens locally. Every new page should use these tokens, shared components, and workflow states. The repository currently contains brand SVGs but no application implementation, so the component names below are implementation guidance rather than references to existing Vue files.

## 1. Principles

1. **Find a tool quickly.** Search, categories, and recent tools lead directly to a tool page.
2. **Make the next action obvious.** Each processing step has one primary action and a clear result.
3. **Show what happens to files.** State that processing runs in the browser near upload controls; show file status and output details.
4. **Use a precise, quiet interface.** Strong type, aligned edges, flat surfaces, subtle separators, and whitespace do the work. No gradients, glass effects, decorative shadows, or oversized cards.
5. **Keep the system consistent.** Use the approved palette, type, spacing, and 2px component radius; do not add a new color or size for one page.

## 2. Brand and color

### Approved palette

| Token | Value | Role |
| --- | --- | --- |
| `brand-primary` | `#C4F041` | Primary action, active/selected state, progress, brand accent |
| `ink` | `#010101` | Heading, body, icon, strong border, logo |
| `brand-secondary` | `#FA8E66` | Peach contextual highlight |
| `brand-tertiary` | `#FA8E66` | Alias of secondary; do not invent a second tertiary hue |
| `canvas` | `#F0F0F0` | Main light page background |
| `surface` | `#FFFFFF` | Panels, cards, inputs, overlays |
| `highlight-blue` | `#BCE6FA` | Image or informational category highlight |
| `highlight-sage` | `#AAC2AA` | Completed/success or contextual category highlight |
| `highlight-lime` | `#E0F661` | Gentle warning or contextual highlight |

Use black text and icons over all light palette colors. Use lime with black for the primary button and FileKit logo. A single card or panel gets at most one contextual highlight. Never tint the logo with peach, blue, sage, or pale lime. Use white for surfaces and `canvas` around them. Structural separators can use translucent ink; boundaries that users need to perceive, such as input outlines, must use solid ink.

### Semantic assignments

| Purpose | Background | Foreground/border | Additional cue |
| --- | --- | --- | --- |
| Default page | `canvas` | `ink` | White content surfaces |
| Primary/selected | `brand-primary` | `ink` | Filled control and selected label/icon |
| Information | `highlight-blue` | `ink` | Info icon and text label |
| Success | `highlight-sage` | `ink` | Check icon and “Complete” label |
| Warning | `highlight-lime` | `ink` | Alert icon and “Check file” label |
| Error | `brand-secondary` | `ink` | Alert icon and explicit error text |
| Disabled | `canvas` | ink at 40% opacity | Text remains readable in context; never use disabled styling for essential instructions |

Do not use color alone to indicate status. Error, warning, and success messages include a visible label and icon. File processing failures include the filename when safe to show in the current view.

### Contrast check

Calculated WCAG contrast ratios for text are below. All approved light fills support `ink` text at AA for normal text (4.5:1). White text on lime is **1.32:1** and must not be used. Lime against white is also **1.32:1**, so selected controls, progress tracks, and focus boundaries need a solid black outline, icon, or label where their shape must be distinguishable. Thin translucent separators are decorative; interactive boundaries use solid `ink` (20.87:1 against white). For icon-only controls and state indicators, maintain at least 3:1 for the indicator itself.

| Background | `ink` text | White text |
| --- | ---: | ---: |
| `brand-primary` | 15.79:1 | 1.32:1 |
| `brand-secondary` / `brand-tertiary` | 9.07:1 | 2.30:1 |
| `canvas` | 18.32:1 | 1.14:1 |
| `highlight-blue` | 15.74:1 | 1.33:1 |
| `highlight-sage` | 10.94:1 | 1.91:1 |
| `highlight-lime` | 17.42:1 | 1.20:1 |
| `surface` | 20.87:1 | 1.00:1 |

## 3. Typography

Load **Space Grotesk** (500, 600, 700) and **Inter** (400, 500, 600, 700) from Google Fonts, with local system fallbacks. Use Space Grotesk for page headings and prominent statistics. Use Inter for paragraphs, navigation, buttons, form controls, and settings. Use the system monospace stack only for filenames, dimensions, file sizes, and technical metadata. Do not set entire cards in monospace. Font sizes below are in `rem` at a 16px root; line height is unitless.

| Style | Family | Size / line height | Weight | Letter spacing | Usage |
| --- | --- | --- | ---: | --- | --- |
| Display | Space Grotesk | 3.5 / 1.05 | 700 | -0.04em | Homepage hero; 2.75rem on mobile |
| H1 | Space Grotesk | 2.5 / 1.15 | 700 | -0.035em | Page title; 2rem on mobile |
| H2 | Space Grotesk | 2 / 1.2 | 600 | -0.03em | Major section title; 1.75rem on mobile |
| H3 | Space Grotesk | 1.5 / 1.25 | 600 | -0.02em | Panel or category title |
| H4 | Space Grotesk | 1.25 / 1.3 | 600 | -0.015em | Card or subsection title |
| Body Large | Inter | 1.125 / 1.55 | 400 | 0 | Introductory copy |
| Body | Inter | 1 / 1.5 | 400 | 0 | Default copy |
| Body Small | Inter | 0.875 / 1.45 | 400 | 0 | Secondary descriptions |
| Label | Inter | 0.875 / 1.3 | 600 | 0.01em | Form labels and section labels |
| Caption | Inter | 0.75 / 1.4 | 500 | 0.01em | Hints and metadata; avoid for essential instructions |
| Button | Inter | 0.875 / 1 | 600 | 0.01em | Buttons and compact actions |
| Monospace | system mono | 0.875 / 1.4 | 400 | 0 | Filename, dimensions, size |

Use sentence case for interface text. Keep paragraphs near 65–75 characters per line. Truncate long filenames visually with an accessible full name, preserving the extension where possible. Never shorten error details needed to resolve a problem.

## 4. Spacing, shape, and layout

### Spacing scale

| Token | Pixels | Typical use |
| --- | ---: | --- |
| `1` | 4 | Icon/text adjustment |
| `2` | 8 | Tight internal gap |
| `3` | 12 | Related controls |
| `4` | 16 | Default component gap, mobile page gutter |
| `5` | 20 | Compact card padding |
| `6` | 24 | Panel padding, tablet gutter |
| `8` | 32 | Section gap, desktop gutter |
| `10` | 40 | Large panel/section gap |
| `12` | 48 | Desktop section rhythm |
| `16` | 64 | Major section separation |
| `20` | 80 | Hero breathing room |
| `24` | 96 | Large page transition |

Use the same scale for gaps and padding. Standard component interior padding is 16 or 24px; dense lists use 12px vertical and 16px horizontal. Group related controls within 8–16px and separate groups by 24–32px.

### Shape and elevation

All UI elements—buttons, cards, inputs, dropdowns, modals, tooltips, tabs, navigation items, upload areas, badges, progress bars, tables, panels, and toasts—use **exactly 2px** border radius. Structural page edges may remain square (`0`). No pills. Default surfaces are flat with a 1px subtle divider where separation is needed. A modal may use one small shadow; no stacked or colored shadows. The supplied app icon SVG has its own rounded artwork; it does not set a UI corner radius.

### Responsive layout

Use a centered `1280px` maximum content container. Preserve a readable `720px` maximum for long instructions. The sidebar is `240px` wide at desktop sizes; the main region fills the remainder. Page headers align with their content grid and breadcrumbs.

| Range | Grid and navigation | Page gutter | Main behavior |
| --- | --- | ---: | --- |
| Mobile `<640px` | One column; compact header and drawer | 16px | Full-width controls; previews and settings stack; 44px touch targets |
| Tablet `640–1023px` | 2-column tool grid; compact header and drawer | 24px | Tool workspace stacks or uses a 2-column preview/options split if content fits |
| Laptop `1024–1279px` | Persistent 240px sidebar; 2–3-column tool grid | 32px | Preview grows; options panel stays 320px |
| Desktop `≥1280px` | Persistent sidebar; 3–4-column tool grid | 32px | Centered content container; workspace preview and 320px options panel |

At `1024px`, use sidebar navigation; below it, use a header menu button opening a modal navigation drawer. Do not hide critical actions in hover-only affordances. Homepage may omit the sidebar to keep tool discovery central, but use the same header and container. In the dashboard and tool pages, page header order is breadcrumb, H1, short description, then primary content. On mobile, the options panel follows the preview in reading order; the primary process action stays after the options it applies to.

## 5. Component specifications

Unless a row says otherwise, components use Inter, `ink` content, a 2px radius, and a 1px border. Controls have a visible `focus-visible` outline of 2px solid `ink` with a 2px white offset. Interactive controls have a 44px minimum touch area on mobile. Hover changes a border or background within 120–200ms; active/pressed has an explicit visual state; disabled cannot be activated or focused; loading keeps its label and adds a status indicator. The states in this section supplement those shared rules.

### Shell and discovery

| Component | Appearance and dimensions | Behavior and states |
| --- | --- | --- |
| **1. Logo and brand placement** | Use [`filekit-lime-logo.svg`](Logos/filekit-lime-logo.svg) at 40px high in desktop header; 32px high on mobile. [`filekit-lime-wordmark.svg`](Logos/filekit-lime-wordmark.svg) is for narrow brand-only placements; [`filekit-lime-mark.svg`](Logos/filekit-lime-mark.svg) is for compact icon placements. Clear space: at least 8px around artwork. | Link to homepage with accessible name “FileKit home.” Use only supplied lime and black artwork; do not recolor. The existing [`filekit-lime-icon.svg`](Logos/filekit-lime-icon.svg) is for the app icon. |
| **2. Header** | White 64px high on desktop, 56px on mobile; 1px bottom divider; logo left, global search and key actions right. | Sticky only if it does not cover content. Mobile menu button exposes drawer; keep skip link before header. |
| **3. Sidebar** | 240px white column with 16px interior padding, grouped headings, 8px gaps, divider from content. | Desktop only. Include Tools, Image, PDF, Favorites, Recent, Settings; active destination is lime with black text and border. Long groups scroll independently if needed. |
| **4. Navigation links** | 40px row desktop, 44px mobile; 12px horizontal padding; 20px icon and label with 8px gap. | Hover uses `canvas`; active uses lime plus a text or `aria-current="page"` cue; focus outline visible. Drawer closes after navigation and returns focus when dismissed. |
| **5. Breadcrumbs** | Body Small, 8px gap; final item is plain `ink` text. | `<nav aria-label="Breadcrumb">` and ordered list. Collapse intermediate levels on mobile only if current page and parent remain clear. |
| **6. Search bar** | White 44px high, solid black border; 20px search icon, Body placeholder, clear button when populated. Maximum width 480px in header and 640px in hero. | Label “Search tools.” Enter or selection opens tool; Escape clears suggestion overlay, then clears input if desired. Show no-results state and keyboard highlight. |
| **7. Search results** | White bordered panel under search, matching the search field's width (up to 640px in the hero) and max 320px high; rows at least 44px; tool icon, name, category. | Arrow keys move active result; Enter selects; Escape dismisses; active row has lime fill and black outline. Announce result count with a polite live region. |
| **13. Tool card** | White, 1px subtle divider, 20px padding; 24px outline icon, H4 title, Body Small description, optional category label. Minimum height 144px. | Entire card is a link; hover gets solid black border, keyboard focus outline. Do not nest buttons inside the link. |
| **14. Category card** | White, 24px padding, one approved contextual fill as a small icon block or header strip, H3 title, tool count. | Link to category. Use blue for image and peach for PDF consistently; if categories expand, assign one approved accent per category and document it. |
| **15. Category highlights** | 4px accent rule or 32px square icon block using blue, peach, sage, or pale lime; black icon. | Contextual only. Never imply status solely through color or combine all highlights in one card. |
| **38. Footer** | `canvas` or white, 1px top divider, Body Small links; 24px vertical padding, 16px mobile. | Include Tools, Privacy, Help, and concise local-processing statement. Links have visible underline on hover/focus. |
| **39. Favorites control** | 44px icon button with 20px outline star; solid fill only when favorited. | `aria-pressed`; accessible label changes “Add to favorites” / “Remove from favorites.” Persist only user preference, never file contents. |
| **40. Recently used tools** | Compact list of 44px links with 20px tool icons and last-used label if useful. | Empty state offers popular tools; do not display previously processed filenames. Each item supports keyboard navigation. |

### Actions and form controls

| Component | Appearance and dimensions | Behavior and states |
| --- | --- | --- |
| **8. Primary button** | Lime fill, solid black 1px border, black Button text; 44px high, 16px horizontal padding, 8px icon gap. | One primary action per region. Hover adds 1px inset black line; active may move 1px down; loading retains width and says “Processing…”; disabled uses canvas fill and 40% ink. |
| **9. Secondary button** | White fill, solid black border, black Button text; same size as primary. | Hover uses `canvas`; active adds 1px inset black line. Used for adjacent, lower-priority action. |
| **10. Outline button** | Transparent fill, solid black border, black Button text; 44px high. | Hover uses white fill; on white panels it may use `canvas`. Use for bounded utility actions such as Replace files. |
| **11. Ghost button** | Transparent fill and border at rest; black Button text, 44px high. | Hover gets `canvas` fill; focus gets the shared outline. Use only when surrounding layout makes it clearly actionable. |
| **12. Icon button** | 44×44px touch area; 20px Lucide icon centered; black icon on white or transparent background. | Accessible label required; hover uses `canvas`, selected uses lime with solid black border, disabled removes action. |
| **29. Download button** | Primary button styling with 20px download icon; label “Download” or “Download all.” | Enabled only for completed outputs. If output URL expires after clearing, keep the button state in sync. Multiple outputs may use a file list of per-file downloads. |
| **21. Input fields** | White, 44px minimum height; solid black border, 12px horizontal padding, Body text; Label 8px above, hint/error 8px below. | Focus outline; error uses peach message with explicit text and `aria-describedby`; readonly is visually distinct from disabled. Never rely on placeholder as label. |
| **22. Select dropdowns** | Native select preferred; same height, padding, border, and type as input; 20px chevron if custom styled. | Keyboard and screen-reader behavior stay native. Disabled state matches other inputs. Avoid a custom popup unless options need richer content. |
| **23. Checkboxes** | Native 20×20px control with 2px radius and black border; lime checked fill, black checkmark; 8px label gap. | Label activates control; focus outline; indeterminate state uses black dash; 44px row touch area. |
| **24. Radio buttons** | Native radio input inside a 44px row; 20px control, black stroke, lime selected center; 8px label gap. | The circular radio glyph is a native selection indicator, not a rounded container. Group with `<fieldset>` and `<legend>`; arrow-key behavior stays native. |
| **25. Sliders** | 4px track, lime filled portion, black border or adjacent value label; 20px thumb with black outline, 44px overall hit area. | Native range input; display current value and units; keyboard step visible; text input alternative for precise values where needed. |
| **26. Tabs** | 44px minimum height; text label and optional icon; 2px radius; active tab uses lime fill and black bottom or outer border. | Use tab semantics only for panels that change in place; arrow keys switch focus, selected tab has `aria-selected`. On narrow screens, allow horizontal scrolling without clipping labels. |

### File workspace

| Component | Appearance and dimensions | Behavior and states |
| --- | --- | --- |
| **16. File upload dropzone** | White panel, 2px dashed black border, 2px radius; 32px upload icon, H4 instruction, Body Small accepted types/limits; 24px padding; minimum 160px high. | Contains real file input and browse button. Drag hover uses lime fill with solid black border; focus is visible; unsupported/corrupt/oversized files produce an error list. Mobile copy leads with “Choose files” because drag may be unavailable. State “Files stay in your browser” below the control. |
| **17. File preview** | White bordered panel, 16px padding; 240px minimum preview region on desktop, natural height on mobile. | Show selected file name, type, dimensions/pages when available, and remove action. Provide text fallback if preview cannot render. Revoke temporary object URLs when removed or replaced. |
| **18. File list** | White bordered rows, 56px minimum high; filename in monospace, size and status in Body Small; 12px vertical / 16px horizontal padding. | Show each file's validation, processing, success, or error state. Per-file remove and download buttons have accessible names. Preserve order and keyboard focus during updates. |
| **19. Image preview** | Checkerboard is unnecessary; use white canvas with a subtle black divider, fit image within bounds without cropping; show original dimensions and format. | Add alt text such as “Preview of [filename]”; allow zoom or actual size only if the tool needs it. Never upscale preview to claim output quality. |
| **20. PDF page preview** | White page on `canvas` preview area, 1px divider, page number in caption; thumbnails in a scrollable strip if multi-page selection is relevant. | Announce page count; page controls have labels. If browser rendering fails, show filename and page count if known, plus a clear fallback. |
| **27. Tool settings panel** | White 320px desktop column or full-width mobile panel; 24px padding; H3 title and 16–24px between field groups. | Inputs use real labels, units, defaults, and validation. Disable options that do not apply to the selected file type with an explanation. Process button follows the final option. |
| **28. Progress indicator** | 4px lime fill within a white or canvas track with solid black outline; 2px radius; label and numeric percent above or alongside. | Use determinate `progress` when measurable; otherwise labeled indeterminate status without fake percentages. Update polite live region at meaningful milestones, not every animation frame. Cancel remains available when cancellation is supported. |
| **31. Error message** | Peach fill, solid black border, 16px padding; 20px alert icon, bold “Error” label, Body details. | Name the affected file and a next step. Attach field errors with `aria-describedby`; announce processing errors with `role="alert"`. |
| **30. Success message** | Sage fill, solid black border, 16px padding; 20px check icon and “Complete” label. | State original and output size and saved percentage where relevant. Place download action nearby; use polite status announcement. |
| **32. Warning message** | Pale lime fill, solid black border, 16px padding; 20px alert icon and “Check file” label. | Explain limit or quality tradeoff before processing; never block if warning is merely advisory. |

### Overlays and feedback

| Component | Appearance and dimensions | Behavior and states |
| --- | --- | --- |
| **33. Modal** | White panel, solid black border, 2px radius, small shadow, 24px padding; maximum width 560px and 16px viewport gutter. | Use only for decisions or focused tasks. Title, clear close control, Escape handling, focus trap, initial focus, and return focus. Destructive confirmation names its effect. |
| **34. Toast notification** | White or one semantic fill, black border, 2px radius, 16px padding; max 360px; stack with 8px gap. | Brief noncritical feedback via polite live region. Keep long enough to read and pause timeout on hover/focus. Critical or actionable errors belong inline, not only in a toast. |
| **35. Tooltip** | Black surface with white text, 2px radius, 8px padding; Caption, max 240px. | Short supplemental label only. Show on hover and keyboard focus; dismiss on Escape; never contain essential instructions or interactive content. |
| **36. Empty state** | Flat panel with 32px outline icon, H3 title, Body explanation, one action; 32px padding. | Say why it is empty and what to do next, e.g. “No files selected” and “Choose files.” No decorative illustration required. |
| **37. Loading skeleton** | `canvas` blocks inside white surface, 2px radius; approximate final layout and dimensions. | Use only while content shape is unknown. Respect reduced motion; expose a single loading status to screen readers instead of announcing each block. |

## 6. Icons

Use one outline icon set, preferably Lucide, with a 2px stroke. Standard optical sizes are 16px for metadata, 20px for controls and navigation, 24px for cards, and 32px for empty/upload states. Align icons to the text baseline or a fixed square slot. Keep status icons black on light fills. Avoid emoji and mixing filled/outline styles except for selected favorites and native form controls. Hide decorative icons from assistive technology; give icon-only buttons an accessible name.

## 7. Page patterns

### Homepage

1. **Header:** FileKit logo, tool navigation, global search or menu on narrow screens.
2. **Hero:** Display heading focused on fast, private file processing; one-sentence Body Large explanation; search bar above the fold.
3. **Quick upload:** Dropzone with local-processing message; after selecting files, route or suggest a compatible tool before any processing.
4. **Popular tools:** 3–6 tool cards in a responsive grid; no carousel.
5. **Image and PDF categories:** Two category cards, then a categorized tool grid with clear headings and short descriptions.
6. **Privacy section:** Concise explanation that conversions run in the browser and files are not uploaded for processing. Do not claim properties the implementation cannot verify.
7. **Footer:** Tools, Privacy, Help, and brand link.

Use `canvas` as the page field, white cards, and one accent per category. Keep search and tool entry points visually stronger than promotional copy.

### Dashboard

Use persistent sidebar on desktop. Main column starts with breadcrumb and H1, then favorites and recently used tools, followed by category/tool grid. Empty favorites or recent lists use the shared empty state. Do not show file histories or file names unless a future product decision explicitly calls for them.

### Tool page, shared by image and PDF tools

1. Breadcrumb, H1, one-sentence description, and local-processing note.
2. Dropzone and immediate validation feedback.
3. File list and appropriate image/PDF preview.
4. Settings panel with the tool's relevant options.
5. One process button, then progress and cancellation if supported.
6. Results panel with output name, format, original/output size, and saved percentage where meaningful.
7. Download action, clear files/process another batch, related tools, and concise usage instructions.

At desktop width, put preview/file list in the flexible column and settings in the 320px column. On mobile, follow the numbered order in one column. Related tools and instructions come after the result, never between settings and the process action.

### Settings

Use the same page header and 720px reading column. Group settings by H3 headings. Use shared fields, selects, checkboxes, and radio groups with explicit save/status feedback. Explain any preference stored locally. Do not imply that file contents are stored or synchronized.

## 8. File-processing state model

| Step | Visible UI | Required handling |
| --- | --- | --- |
| Select/drop | Dropzone, accepted formats and limits, privacy note | Native file picker; drag target; keyboard access |
| Validate | File list with per-file state | Unsupported type, corrupt file, too-large file, duplicate/empty input where applicable; preserve valid files in a mixed batch |
| Preview | Image/PDF preview or textual fallback | Show filename and metadata; never require preview to proceed if processing can still work |
| Configure | Settings with defaults and units | Validate incompatible combinations before start |
| Process | Process button switches to loading; progress or indeterminate status | Prevent duplicate starts; keep cancellation available when possible; clean up workers/URLs after cancellation |
| Result | Completed output rows and size comparison | `saved % = (original bytes − output bytes) / original bytes × 100`; show “larger by …” if negative; omit if original size is zero or comparison is not meaningful |
| Download | Download button per output or batch | Use clear filenames and file types; report download preparation errors |
| Reset | Clear files / process another batch | Confirm only if clearing would discard unretrieved work; release temporary resources |

Show the local-processing privacy note in upload and privacy areas, not just marketing copy. Validation should explain the accepted type or size limit. A corrupt file gets an actionable error rather than a blank preview. For very large files, explain the limit before processing and offer removal; do not claim every browser/device can handle the same size. Cancellation returns to a stable state with the current input list intact when feasible. Never silently discard completed outputs.

## 9. Interaction and accessibility rules

- Use semantic landmarks (`header`, `nav`, `main`, `aside`, `footer`) and one H1 per page. Link labels name destinations; button labels name actions.
- Keyboard order follows visual and reading order. A skip link reaches `main`. Drawer and modal open/close with focus management; Escape dismisses overlays that can be dismissed.
- `:focus-visible` is a 2px solid black outline with a 2px white offset. For a control on white, the white offset prevents the outline merging into its border. Never remove focus styling.
- All tap targets are at least 44×44px on mobile. Keep 8px between adjacent small targets where practical.
- Use native controls for file input, select, checkbox, radio, slider, and progress whenever possible. Connect labels, hints, and errors with `for`, `aria-describedby`, or equivalent Vue bindings.
- Announce upload acceptance, processing milestones, completion, and noncritical status in a polite live region. Use `role="alert"` for errors requiring attention. Avoid rapid repeated announcements.
- Transition only color, border color, opacity, and small positional changes over 120–200ms. No attention-seeking loops. Under `prefers-reduced-motion: reduce`, remove nonessential animation and use immediate state changes.
- In testing, verify normal text at 4.5:1, large text and essential non-text indicators at 3:1, visible focus, keyboard-only processing, 200% zoom/reflow, and screen-reader names/status.

## 10. Implementation tokens

Place the following in a global stylesheet, for example `assets/css/tokens.css`, loaded once by Nuxt. Colors are deliberately limited to the approved palette; translucent ink is only for decorative separators and muted copy. Component boundaries and focus rings remain solid ink. All component radii use `--radius-ui`; structural square edges use `--radius-none`.

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');

:root {
  --color-primary: #C4F041;
  --color-ink: #010101;
  --color-secondary: #FA8E66;
  --color-tertiary: var(--color-secondary);
  --color-canvas: #F0F0F0;
  --color-surface: #FFFFFF;
  --color-blue: #BCE6FA;
  --color-sage: #AAC2AA;
  --color-pale-lime: #E0F661;

  --color-text: var(--color-ink);
  --color-text-muted: rgb(1 1 1 / 72%);
  --color-border-strong: var(--color-ink);
  --color-border-subtle: rgb(1 1 1 / 16%);
  --color-success: var(--color-sage);
  --color-warning: var(--color-pale-lime);
  --color-error: var(--color-secondary);
  --color-info: var(--color-blue);

  --font-heading: 'Space Grotesk', 'Inter', sans-serif;
  --font-body: 'Inter', Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --text-display: 3.5rem;
  --text-h1: 2.5rem;
  --text-h2: 2rem;
  --text-h3: 1.5rem;
  --text-h4: 1.25rem;
  --text-body-lg: 1.125rem;
  --text-body: 1rem;
  --text-body-sm: 0.875rem;
  --text-label: 0.875rem;
  --text-caption: 0.75rem;
  --text-button: 0.875rem;
  --text-mono: 0.875rem;
  --leading-display: 1.05;
  --leading-h1: 1.15;
  --leading-h2: 1.2;
  --leading-h3: 1.25;
  --leading-h4: 1.3;
  --leading-body-lg: 1.55;
  --leading-body: 1.5;
  --leading-body-sm: 1.45;
  --leading-label: 1.3;
  --leading-caption: 1.4;
  --leading-button: 1;
  --leading-mono: 1.4;
  --tracking-display: -0.04em;
  --tracking-h1: -0.035em;
  --tracking-h2: -0.03em;
  --tracking-h3: -0.02em;
  --tracking-h4: -0.015em;
  --tracking-label: 0.01em;
  --tracking-caption: 0.01em;
  --tracking-button: 0.01em;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  --radius-none: 0;
  --radius-ui: 2px;
  --shadow-none: none;
  --shadow-modal: 0 8px 24px rgb(1 1 1 / 12%);
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --container-max: 1280px;
  --reading-max: 720px;
  --page-gutter: 32px;
  --sidebar-width: 240px;
  --settings-width: 320px;
  --header-height: 64px;
  --header-height-mobile: 56px;
  --control-height: 44px;
  --touch-target: 44px;
  --icon-sm: 16px;
  --icon-md: 20px;
  --icon-lg: 24px;
  --icon-xl: 32px;
  --duration-fast: 120ms;
  --duration-base: 180ms;
}

@media (max-width: 639px) {
  :root {
    --text-display: 2.75rem;
    --text-h1: 2rem;
    --text-h2: 1.75rem;
    --header-height: var(--header-height-mobile);
    --page-gutter: 16px;
  }
}

@media (min-width: 640px) and (max-width: 1023px) {
  :root { --page-gutter: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Use CSS media queries with the numeric breakpoint values because custom properties cannot be used in ordinary media query conditions. `--breakpoint-md` is reserved for layouts that need a tablet substep; the main navigation changes at `--breakpoint-lg`'s numeric value of 1024px.

### Tailwind and Nuxt mapping

Keep the CSS variables authoritative. Map Tailwind theme colors, fonts, spacing, radius, shadow, and breakpoints to these values in the project's Tailwind configuration (or `@theme` if using Tailwind v4). Do not duplicate raw hex values in Vue templates. Use `rounded-[var(--radius-ui)]` only if a named `rounded-ui` utility has not yet been mapped. Set the global body background, text color, and font once. Keep responsive page padding in a shared layout. Load the font stylesheet globally, either with the CSS import above or a Nuxt head stylesheet link, but not both.

Suggested shared Vue components: `AppHeader`, `AppSidebar`, `AppBreadcrumbs`, `ToolSearch`, `ToolCard`, `CategoryCard`, `BaseButton`, `BaseIconButton`, `BaseField`, `FileDropzone`, `FileList`, `FilePreview`, `ToolSettingsPanel`, `ProcessingStatus`, `ResultPanel`, `AppModal`, and `AppToast`. Keep tool-specific options in each tool page; reuse the same shell and state presentation. Components must expose native semantics and forward labels/status, not hide them behind visual-only markup.

Example of a primary action and a local-processing note:

```vue
<script setup lang="ts">
defineProps<{ canProcess: boolean; processing: boolean }>()
const emit = defineEmits<{ process: [] }>()
</script>

<template>
  <p id="privacy-note">Files are processed in your browser.</p>
  <button class="button-primary" type="button" :disabled="!canProcess || processing" aria-describedby="privacy-note" @click="emit('process')">
    {{ processing ? 'Processing…' : 'Process files' }}
  </button>
</template>

<style scoped>
.button-primary {
  min-height: var(--control-height);
  padding-inline: var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-ui);
  background: var(--color-primary);
  color: var(--color-text);
  font: var(--weight-semibold) var(--text-button)/var(--leading-button) var(--font-body);
  letter-spacing: var(--tracking-button);
  transition: box-shadow var(--duration-fast) ease;
}
.button-primary:hover:not(:disabled) { box-shadow: inset 0 0 0 1px var(--color-ink); }
.button-primary:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 2px; }
.button-primary:disabled { background: var(--color-canvas); color: rgb(1 1 1 / 40%); cursor: not-allowed; }
</style>
```

Before adding a page, check its token usage, page header, responsive layout, keyboard and screen-reader flow, file-state handling, and local-processing copy against this document. Add new tokens here only when a real shared need emerges.
