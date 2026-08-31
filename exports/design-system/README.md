# Liquid Glass Design System

A modern, tactile, liquid-glass design system and accessible UI component suite for **React (18/19)** and **Tailwind CSS v4**.

Features:
- **Liquid-glass elevation hierarchy**: Multi-layered soft bevels, hairline borders, and elevation tiers (`flat`, `subtle`, `float`, `modal`, and `translucent`).
- **Harmonious dual-palette & dark mode**: Class-based dark mode (`.dark`) supporting app surfaces and full shadcn OKLCH tokens.
- **Brand color scales**: Tailored brand azure scales integrated with Tailwind v4 `@theme`.
- **Accessible by default**: WCAG-compliant visible focus rings, non-text contrast ≥ 3:1, full ARIA attributes, and keyboard navigation.
- **Editorial typography**: Pairing modern sans-serif (`Inter`) with editorial serif display headers (`EB Garamond`).

---

## 📦 Installation & Dependencies

Add the required peer dependencies to your target project:

```bash
npm install clsx tailwind-merge lucide-react @radix-ui/react-dropdown-menu @radix-ui/react-slot class-variance-authority
```

If using Tailwind CSS v4 in your project:
```bash
npm install tailwindcss @tailwindcss/vite # or @tailwindcss/postcss depending on your build tool
```

---

## 🚀 Quick Start & Integration

### 1. Import Styles in your Global CSS

In your main CSS entrypoint (e.g. `src/app/globals.css` or `src/index.css`), import Tailwind v4 and the design system stylesheet:

```css
@import "tailwindcss";
@import "./path-to/exports/design-system/src/styles/index.css";
```

### 2. Configure Typography (Inter + EB Garamond)

The design system maps `--font-sans` to `--font-inter` and `--font-serif` to `--font-eb-garamond`.

#### In Next.js (App Router `layout.tsx`):
```tsx
import { Inter, EB_Garamond } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-eb-garamond",
  display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ebGaramond.variable}`}>
      <body className="bg-app-background text-foreground font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
```

#### In Vite / Static HTML (`index.html`):
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### 3. Dark Mode Support

Dark mode uses class-based activation: add the `.dark` class to `<html>` or `<body>`.

---

## 🎨 Elevation & Glass Material Tiers

| Tier | Class / Token | Purpose & Use Cases |
| :--- | :--- | :--- |
| **Flat** | `liquid-glass-flat` | Solid-fill resting cards, tables, message surfaces (`GlassCard`, `LIQUID_TABLE_SURFACE_CLASS`). |
| **Subtle** | `liquid-glass-subtle` | Tactile controls, inputs, dropdown triggers, tab pills (`SearchBar`, `FormField`, `TabPillButton`). |
| **Float** | `liquid-glass-float` | Elevated chrome, sidebars, floating panels, open dropdown menus (`LiquidDropdownSurface`). |
| **Modal** | `liquid-glass-modal` | Top-level modal frames and dialog windows (`Modal`). |
| **Translucent** | `liquid-glass-translucent` | Blurry floating overlays and prompt composers with `backdrop-blur-2xl`. |

---

## 🧩 Component Catalog

### PillButton
Primary action pill control with tactile depth and 4 distinct tones (`black`, `white`, `blue`, `danger`).

```tsx
import { PillButton } from "@/components/pill-button";

<PillButton tone="black" size="normal" onClick={() => {}}>
  Get Started
</PillButton>

<PillButton tone="blue" size="sm">
  Save Changes
</PillButton>

<PillButton tone="white" size="sm">
  Cancel
</PillButton>

<PillButton tone="danger" size="sm">
  Delete Project
</PillButton>
```

### GlassCard
Surface container with subtle hairline border and elevation.

```tsx
import { GlassCard } from "@/components/glass-card";

<GlassCard className="p-6">
  <h3 className="font-serif text-xl font-medium text-gray-900">Project Overview</h3>
  <p className="mt-2 text-sm text-gray-500">Card content rendered on liquid glass surface.</p>
</GlassCard>
```

### Modal
Accessible dialog with trapped focus, ESC dismiss, glass overlay, breadcrumbs, and flexible footer actions.

```tsx
import { useState } from "react";
import { Modal } from "@/components/modal";
import { PillButton } from "@/components/pill-button";

export function ExampleModal() {
  const [open, setOpen] = useState(false);

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      size="md"
      breadcrumbs={["Workspace", "Settings", "Security"]}
      primaryAction={
        <PillButton tone="blue" onClick={() => setOpen(false)}>
          Confirm
        </PillButton>
      }
      cancelAction={
        <PillButton tone="white" onClick={() => setOpen(false)}>
          Cancel
        </PillButton>
      }
    >
      <div className="py-4">
        <p className="text-sm text-gray-600">Configure your security credentials below.</p>
      </div>
    </Modal>
  );
}
```

### LiquidDropdown
Glass-themed dropdown menu primitives built atop Radix UI.

```tsx
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import {
  LiquidDropdownContent,
  LiquidDropdownItem,
} from "@/components/liquid-dropdown";
import { PillButton } from "@/components/pill-button";
import { MoreHorizontal, Settings, Trash } from "lucide-react";

export function MenuExample() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PillButton tone="white" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </PillButton>
      </DropdownMenuTrigger>
      <LiquidDropdownContent align="end">
        <LiquidDropdownItem onSelect={() => console.log("settings")}>
          <Settings className="h-4 w-4" />
          Settings
        </LiquidDropdownItem>
        <LiquidDropdownItem
          variant="destructive"
          onSelect={() => console.log("delete")}
        >
          <Trash className="h-4 w-4" />
          Delete
        </LiquidDropdownItem>
      </LiquidDropdownContent>
    </DropdownMenu>
  );
}
```

### FormField & FormTextInput
Tactile input controls with glass background, focus rings, and labels.

```tsx
import { FieldLabel, FormTextInput } from "@/components/form-field";

<div className="flex flex-col gap-1">
  <FieldLabel htmlFor="email">Work Email</FieldLabel>
  <FormTextInput
    id="email"
    type="email"
    placeholder="name@company.com"
  />
</div>
```

### SearchBar
Glass-themed search input with clear action and accessible labeling.

```tsx
import { useState } from "react";
import { SearchBar } from "@/components/search-bar";

export function SearchExample() {
  const [query, setQuery] = useState("");

  return (
    <SearchBar
      value={query}
      onValueChange={setQuery}
      placeholder="Filter documents..."
      label="Filter documents"
      size="normal"
    />
  );
}
```

### ToggleSwitch
WCAG 1.4.11 contrast-compliant switch control.

```tsx
import { useState } from "react";
import { ToggleSwitch } from "@/components/toggle-switch";

export function ToggleExample() {
  const [enabled, setEnabled] = useState(false);

  return (
    <ToggleSwitch checked={enabled} onCheckedChange={setEnabled}>
      Enable notifications
    </ToggleSwitch>
  );
}
```

### TabPillButton & OptionPill
Segmented filter/tab pills and tag controls.

```tsx
import { TabPillButton } from "@/components/tab-pill-button";
import { OptionPill } from "@/components/option-pill";

<div className="flex gap-2">
  <TabPillButton active={true}>All Files</TabPillButton>
  <TabPillButton active={false}>Starred</TabPillButton>
  <TabPillButton active={false}>Archived</TabPillButton>
</div>

<OptionPill>Tag: Active</OptionPill>
```

### EmptyState
Standardized empty state with icon, editorial serif display header, and call-to-action.

```tsx
import { EmptyState } from "@/components/empty-state";
import { PillButton } from "@/components/pill-button";
import { FolderOpen } from "lucide-react";

<EmptyState
  icon={<FolderOpen className="text-gray-400" />}
  title="No files yet"
  description="Upload your first document or connect a data source to begin."
  action={<PillButton tone="blue">Upload Document</PillButton>}
/>
```

---

## ♿ Accessibility Baseline

- **Visible Focus Indicator**: Every interactive element features `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2`.
- **Accessible Names**: All icon-only controls (e.g. `GlassIconButton`) strictly require `aria-label`.
- **Non-Text Contrast**: All boundaries and control switches maintain ≥ 3:1 contrast against light/dark backdrops.
- **Explicit Button Types**: All non-submit button components default to `type="button"` to avoid unintentional form submissions.
