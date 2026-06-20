---
name: VidyaTrack
colors:
  surface: '#f4fcf0'
  surface-dim: '#d5dcd1'
  surface-bright: '#f4fcf0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff6ea'
  surface-container: '#e9f0e5'
  surface-container-high: '#e3eadf'
  surface-container-highest: '#dde5d9'
  on-surface: '#171d16'
  on-surface-variant: '#3e4a3d'
  inverse-surface: '#2b322b'
  inverse-on-surface: '#ecf3e7'
  outline: '#6e7b6c'
  outline-variant: '#bdcaba'
  surface-tint: '#006e2d'
  primary: '#006b2c'
  on-primary: '#ffffff'
  primary-container: '#00873a'
  on-primary-container: '#f7fff2'
  inverse-primary: '#62df7d'
  secondary: '#006e2f'
  on-secondary: '#ffffff'
  secondary-container: '#6bff8f'
  on-secondary-container: '#007432'
  tertiary: '#2b673f'
  on-tertiary: '#ffffff'
  tertiary-container: '#458156'
  on-tertiary-container: '#f6fff4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#7ffc97'
  primary-fixed-dim: '#62df7d'
  on-primary-fixed: '#002109'
  on-primary-fixed-variant: '#005320'
  secondary-fixed: '#6bff8f'
  secondary-fixed-dim: '#4ae176'
  on-secondary-fixed: '#002109'
  on-secondary-fixed-variant: '#005321'
  tertiary-fixed: '#b1f2be'
  tertiary-fixed-dim: '#96d5a3'
  on-tertiary-fixed: '#00210d'
  on-tertiary-fixed-variant: '#12512c'
  background: '#f4fcf0'
  on-background: '#171d16'
  surface-variant: '#dde5d9'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  container-padding: 32px
  gutter: 24px
---

## Brand & Style
The design system is engineered for a sophisticated, professional, and trustworthy Educational ERP environment. It balances the authority of a government institution with the modern accessibility of a premium SaaS platform. 

The aesthetic is **Modern Corporate** with subtle **Glassmorphic** accents. It prioritizes clarity and efficiency, ensuring that educators can manage complex data without cognitive overload. The interface uses a clean, high-contrast palette anchored by professional greens to evoke growth, stability, and success. 

Key attributes:
- **Trustworthy:** Solid, reliable structures and clear data hierarchies.
- **Efficient:** Spacious layouts that facilitate quick data entry and retrieval.
- **Contemporary:** Using soft depth and translucent layers to feel "next-generation."

## Colors
The color strategy uses a monochromatic green foundation to reinforce the brand identity while maintaining a calm, focused environment. 

- **Primary Green (#16A34A):** Used for primary actions, active states, and brand-defining elements.
- **Supporting Greens:** Dark Green is reserved for high-contrast text or deep backgrounds; Light Green is used for subtle container fills and large-surface glass effects.
- **Semantic Colors:** Standardized Success, Warning, and Danger colors are used for student performance indicators and system alerts.
- **Neutrals:** The background uses a cool-toned Slate-50 (#F8FAFC) to differentiate from pure white (#FFFFFF) card surfaces, providing a subtle layer of depth.

## Typography
Typography is split between **Plus Jakarta Sans** (substituted for Poppins for a more modern, professional geometric feel) for headings and **Inter** for body text and data-heavy interfaces.

- **Headings:** Use Plus Jakarta Sans with tighter letter-spacing to create a bold, modern look. 
- **Body:** Inter is chosen for its exceptional legibility in data tables and forms.
- **Hierarchy:** Maintain a clear distinction between labels (all-caps or medium weight) and body text to help teachers scan through student lists quickly.

## Layout & Spacing
This design system utilizes an **8px grid system** to ensure mathematical consistency across all components.

- **Grid Model:** A 12-column fluid grid is used for the main content area, while the sidebar remains at a fixed width of 280px on desktop.
- **Margins:** Main page containers use 32px padding on desktop, scaling down to 16px on mobile devices.
- **Consistency:** Use 16px (md) for internal card padding and 24px (lg) for vertical spacing between major sections.

## Elevation & Depth
Depth is created through a combination of **Ambient Shadows** and **Glassmorphism**.

1.  **Low Elevation (Cards):** Use a soft, diffused shadow: `0px 4px 20px rgba(17, 24, 39, 0.05)`.
2.  **High Elevation (Modals/Dropdowns):** Use a deeper shadow: `0px 10px 32px rgba(17, 24, 39, 0.12)`.
3.  **Glassmorphism:** Apply to the sidebar or top navigation during scroll. Use `backdrop-filter: blur(12px)` with a semi-transparent background (`rgba(255, 255, 255, 0.8)` or `rgba(22, 163, 74, 0.05)`).
4.  **Tonal Layers:** Surfaces are stacked. The page background is #F8FAFC, cards are #FFFFFF, and active interactive elements use Primary Green to "pop" from the surface.

## Shapes
The design system uses a generous **16px (1rem)** border radius for its primary containers and cards, creating a friendly yet professional atmosphere.

- **Small elements:** Checkboxes and small badges use 4px (0.25rem).
- **Medium elements:** Buttons and input fields use 8px (0.5rem).
- **Large elements:** Cards, modals, and the sidebar use 16px (1rem).
- **Pill shapes:** Status badges and toggle switches use a full "pill" radius for distinct visual categorization.

## Components
Consistent implementation of these components ensures a unified user experience.

- **Sidebar:** Fixed 280px. Active state: A vertical 4px bar on the left edge in Primary Green with a light green (#DCFCE7) background fill for the entire row.
- **Data Tables:** Sticky headers with a subtle 1px border-bottom. Row hover states should use a very light tint of green. Use semantic badges for "Pass/Fail" or "Pending" statuses.
- **Stat Cards:** Large Plus Jakarta Sans numbers. Include a small sparkline or percentage indicator in the bottom corner for year-on-year performance.
- **Forms:** Inputs should have a 1px border (#E2E8F0) that transitions to Primary Green on focus. Labels sit 8px above the input in `label-sm` style.
- **Modals:** Centered with a dark overlay (40% opacity). Use the 16px roundedness. Primary actions are always on the right.
- **File Upload:** A dashed border in Secondary Green with a Light Green background. Include a prominent "Cloud Upload" icon in the center.
- **Progress Bars:** 8px height with rounded caps. The track should be Light Green and the fill Primary Green.