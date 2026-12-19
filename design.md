# ROYAL STRIKE-X — UI & Design System

## 1. Brand

- **Product:** ROYAL STRIKE-X
- **Tagline:** Book Your Turf. Play Your Game.
- **Personality:** energetic, competitive, premium, trustworthy and cricket-focused.
- Never use the previous brand name “TurfX Cricket Arena”.

## 2. Visual direction

Create a premium cricket stadium-inspired sports experience. The visual identity draws from IPL franchise branding, professional floodlit cricket arenas, and luxury sports dashboards. The interface is aggressive, athletic, elegant, and professional.

### Official Brand Palette & Color Distribution

- **Charcoal Black (70%):** `#171717` — Primary canvas, deep athletic backgrounds.
- **Forest Green (20%):** `#06110C` — Arena atmosphere, stadium accents, dark section contrast.
- **Crimson Red (10%):** `#A31C18` — Primary action buttons, badges, key highlights, and stadium glow.

### Supporting Colors

| Token | Hex Value | Usage |
|---|---|---|
| `White` | `#FFFFFF` | Primary headings, prominent body text, high-contrast labels |
| `Secondary Gray` | `#A3A3A3` | Subtitles, secondary text, metadata, subtle icons |
| `Card Background` | `#202020` | Content panels, turf cards, product cards, form containers |
| `Hover Background` | `#292929` | Interactive card hover states, table rows, button outlines |
| `Border` | `#303030` | Structural dividers, card borders, form input outlines |

### Typography

- **Headings:** **Oswald** (`font-heading`) — Bold uppercase typography for hero headlines, section headers, card titles, and key metrics.
- **Body:** **Inter** (`font-sans`) — Highly legible, neutral sans-serif for UI labels, descriptive copy, and tables.
- Use consistent spacing, radii, borders and shadows.
- Design mobile-first and scale up for tablet and desktop.
- Keep content widths comfortable and align sections consistently.
- Avoid clutter, excessive gradients and random decorative effects.

## 4. Main customer experience

- Clear header/navigation with brand mark and primary actions.
- Hero section with cricket/turf imagery, strong headline and turf search/booking CTA.
- Featured turf cards showing image, name, location, facilities and price information when available.
- Turf detail page with gallery, facilities, location, pricing and slot availability.
- Store pages with product imagery, categories, filters, price and stock status.
- Clear booking/cart/checkout summaries.
- Customer dashboard with bookings and orders.

## 5. Admin experience

- Dedicated admin layout with sidebar/navigation.
- Dashboard cards for operational metrics.
- Tables with search, filters, pagination and clear empty states.
- Consistent create/edit forms and confirmation for destructive actions.
- Do not show admin controls to customers; still enforce authorization on the backend.

## 6. Reusable components

Build shared components when they are genuinely reused:

- Buttons (primary, secondary, outline, danger, disabled/loading)
- Form field and validation message
- Turf card and product card
- Status badge
- Loading indicator/skeleton
- Empty state and error state
- Confirmation dialog
- Page heading/breadcrumb
- Responsive navigation and admin sidebar

Avoid creating abstractions for one-off elements without a clear reuse case.

## 7. Interaction and states

Every data-driven screen should account for:
- Initial loading
- Empty result
- Validation errors
- API/network failure
- Success feedback
- Disabled and submitting states
- Responsive navigation and touch targets

Use smooth, restrained hover/focus transitions. Provide visible keyboard focus and semantic labels.

## 8. Imagery

Use relevant, high-quality cricket turf and equipment images. Keep image aspect ratios consistent within card types, use suitable cropping, and provide meaningful alt text. Do not use unrelated stock imagery or broken remote image URLs. Prefer locally managed assets or a deliberate, documented image source.

## 9. Design acceptance checklist

- [ ] Brand name and tagline are correct.
- [ ] Colors come from centralized tokens.
- [ ] Typography and spacing are consistent.
- [ ] Mobile layout works without horizontal overflow.
- [ ] Buttons, forms and navigation are consistent.
- [ ] Turf and product cards have consistent image treatment.
- [ ] Loading, empty, error and success states exist.
- [ ] Admin pages are visually distinct and access-controlled.
- [ ] Contrast, focus states and semantic labels are checked.
