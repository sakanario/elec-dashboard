# Electronics Store Admin Dashboard - Design Guidelines

## Design Approach

**Selected Framework**: Modern Admin Dashboard Pattern inspired by Linear and Stripe's minimalist admin interfaces

**Rationale**: Admin dashboards prioritize efficiency, readability, and data density. This approach emphasizes clean information hierarchy, consistent spacing, and professional aesthetics without sacrificing functionality.

## Core Design Principles

1. **Information Clarity**: Every element serves a functional purpose
2. **Consistent Hierarchy**: Clear visual weight progression from primary to tertiary elements
3. **Purposeful Minimalism**: Clean without being sparse, functional without being cluttered
4. **Professional Polish**: Subtle refinements that convey quality and reliability

---

## Typography System

### Font Families
- **Primary**: Inter (body text, UI elements, tables, forms)
- **Display**: Inter (headings, page titles) - using weight variation for hierarchy

### Type Scale
- **Page Titles**: 2xl to 3xl, font-weight 700
- **Section Headers**: xl to 2xl, font-weight 600
- **Card Titles**: base to lg, font-weight 600
- **Body Text**: sm to base, font-weight 400
- **Metadata/Labels**: xs to sm, font-weight 500
- **Table Headers**: xs to sm, font-weight 600, uppercase with tracking-wide

---

## Layout System

### Spacing Primitives
Consistently use Tailwind units: **2, 4, 6, 8, 12, 16** for all spacing
- Tight spacing: `gap-2`, `p-2` (compact elements)
- Standard spacing: `gap-4`, `p-4` (default component padding)
- Section spacing: `gap-6`, `p-6` (card interiors)
- Large spacing: `gap-8`, `p-8` (page sections)

### Grid Structure
- **Sidebar Width**: Fixed 64 (16rem) on desktop, collapsible to icon-only 16 (4rem)
- **Main Content**: `max-w-7xl` with `px-6` to `px-8` horizontal padding
- **Dashboard Cards**: 2-column grid on tablet, 3-4 columns on desktop using `gap-6`
- **Product Table**: Full-width responsive with horizontal scroll on mobile

---

## Component Library

### Navigation & Shell

**Sidebar Navigation**
- Fixed left sidebar with subtle border separation
- Logo/brand at top with `h-16` header space
- Navigation items with `px-4 py-3` spacing
- Active state: Distinct background treatment with left border accent
- Hover state: Smooth transition with subtle background change
- Icons: 20px (w-5 h-5) paired with text labels
- Collapse behavior: Smooth width transition, icon-only on narrow state

**Top Header Bar**
- Height: `h-16` for consistency with sidebar header
- Right-aligned utilities: search, notifications, dark mode toggle, user menu
- Breadcrumb trail on left for navigation context

### Dashboard Components

**Stat Cards**
- Rounded corners: `rounded-lg` to `rounded-xl`
- Padding: `p-6`
- Shadow: Subtle elevation (`shadow-sm` to `shadow`)
- Border: 1px border for definition
- Icon placement: Top-left or left-aligned with 40px size (w-10 h-10)
- Metric display: Large number (2xl to 3xl) with small label below
- Trend indicators: Small percentage change with up/down arrows

**Category Breakdown Grid**
- 2x2 or 3x2 grid layout with equal-height cards
- Each card: Category icon, product count, percentage of total
- Hover state: Slight lift effect with shadow increase

**Chart Integration**
- Chart container: `rounded-lg` card with `p-6`
- Chart height: `h-64` to `h-80` for adequate visualization
- Clean axes, minimal gridlines, professional palette

**Notification/Alert Cards**
- Distinct left border accent (4px) by alert type
- Icon + message + timestamp layout
- Dismissible "x" button top-right
- Compact padding: `p-4`

### Product Management Components

**Product Table**
- Header row: Sticky top with distinct background
- Row height: `h-14` to `h-16` for comfortable scanning
- Alternating row backgrounds: Subtle zebra striping
- Hover state: Clear row highlight
- Column alignment: Right-align numbers, left-align text
- Action buttons: Icon buttons (edit/delete) in last column
- Status badges: Pill-shaped with appropriate semantic treatment

**Search & Filter Bar**
- Height: `h-12`
- Search input: Prominent with icon, placeholder text
- Category filter: Dropdown select, consistent height
- "Add Product" button: Primary CTA, right-aligned

**Product Form**
- Two-column layout on desktop, single column on mobile
- Input fields: `h-12` consistent height
- Labels: Small text, font-weight 500, above inputs
- Image upload: Large dropzone area with preview thumbnail
- Validation states: Clear border treatment and helper text
- Form actions: Right-aligned button group with spacing

**Modals**
- Centered overlay with backdrop blur
- Modal width: `max-w-md` to `max-w-2xl` depending on content
- Rounded corners: `rounded-xl`
- Header: `px-6 py-4` with title and close button
- Body: `px-6 py-4` with comfortable spacing
- Footer: `px-6 py-4` with right-aligned action buttons

**Pagination**
- Centered below table
- Previous/Next buttons with page numbers between
- Current page: Distinct treatment
- Compact: `h-10` buttons with `px-3` spacing

### Interactive Elements

**Buttons**
- Height: `h-10` to `h-12` for comfortable touch targets
- Padding: `px-4` to `px-6`
- Rounded: `rounded-md` to `rounded-lg`
- Primary: Solid background, white text
- Secondary: Border with transparent background
- Icon buttons: Square `w-10 h-10` for consistency
- Hover: Smooth opacity/background transition (150ms)

**Form Inputs**
- Height: `h-12` for text inputs and selects
- Border: 1px with rounded corners `rounded-md`
- Focus state: Clear border treatment and ring
- Disabled state: Reduced opacity with cursor-not-allowed

**Toggle Switches** (Dark Mode)
- Compact size: `w-11 h-6`
- Smooth sliding animation
- Clear on/off states

---

## Dark Mode Implementation

**Theme Switching**
- Persistent across sessions
- Smooth transition between modes
- Toggle accessible in top header bar

**Dark Mode Adjustments**
- Inverted backgrounds with appropriate contrast
- Reduced shadow intensity
- Border treatments adjusted for visibility
- Chart palettes optimized for dark backgrounds

---

## Responsive Behavior

### Breakpoints
- Mobile: Single column, hamburger menu, stacked cards
- Tablet (md): 2-column dashboard grid, visible sidebar
- Desktop (lg+): Full layout with 3-4 column grids

### Mobile Adaptations
- Sidebar: Off-canvas drawer with overlay
- Tables: Horizontal scroll or card-based layout
- Forms: Single column with full-width inputs
- Stat cards: Stack vertically with full width

---

## Visual Polish

**Shadows & Depth**
- Cards: `shadow-sm` default, `shadow-md` on hover
- Modals: `shadow-xl` for prominence
- Dropdowns: `shadow-lg` for floating appearance

**Borders & Dividers**
- Consistent 1px borders throughout
- Section dividers: Subtle horizontal rules with margin

**Transitions**
- Standard duration: 150-200ms
- Easing: ease-in-out for smooth, professional feel
- Apply to: backgrounds, shadows, transforms, opacity

**Rounded Corners**
- Small elements: `rounded-md` (buttons, inputs)
- Cards: `rounded-lg` to `rounded-xl`
- Modals: `rounded-xl` for prominent elements

---

## Images & Icons

**Icons**
- Use Heroicons throughout for consistency
- Sizes: 16px (w-4 h-4), 20px (w-5 h-5), 24px (w-6 h-6)
- Navigation icons: 20px
- Stat card icons: 40px (w-10 h-10)
- Action buttons: 16-20px

**Product Images**
- Thumbnail size: 48px (w-12 h-12) in table rows
- Preview size: 200x200px in forms
- Aspect ratio: Square (1:1) for consistency
- Rounded corners: `rounded-md`
- Fallback: Placeholder with icon for missing images

**No Hero Images**: Admin dashboards focus on functionality, not marketing imagery