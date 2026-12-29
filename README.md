# Mist Graphite (冷雾石墨)

Light-only, high-density admin UI component library for **React 19 + Tailwind CSS v4**.

It pairs a cold-mist shell (`#F4F5F7`) with an inset pure-white canvas, graphite-black primary
actions (`#111318`), hairline dividers, 38px data rows, and restrained semantic accents.

## Install

```bash
npm install @linlike/mist-graphite react react-dom lucide-react
```

Tailwind CSS v4 is an optional peer. If you consume the precompiled stylesheet, you do not need to
configure Tailwind yourself:

```ts
import "@linlike/mist-graphite/styles.css";
```

Or compile the raw tokens with your own Tailwind v4 build (recommended when your app extends the
theme):

```css
@import "tailwindcss";
@import "@linlike/mist-graphite/tokens.css";
```

If your Tailwind entry scans `node_modules` automatically, the component utilities resolve from the
tokens; otherwise add `@source "../node_modules/@linlike/mist-graphite/dist/index.js";` after the
imports.

## Quick Start

```tsx
import { useState } from "react";
import {
  AppShell,
  Button,
  DataList,
  Drawer,
  InlineMetricsStrip,
  PageHeader,
  StatusDot,
  type DataListColumn,
} from "@linlike/mist-graphite";

interface Workload {
  id: string;
  name: string;
  status: "ok" | "warn" | "err";
}

const columns: DataListColumn<Workload>[] = [
  { id: "name", header: "Workload", render: (row) => row.name },
  { id: "id", header: "ID", render: (row) => <span className="font-mono tabular-nums">{row.id}</span> },
  { id: "status", header: "Status", render: (row) => <StatusDot tone={row.status} label={row.status} /> },
];

export function Workbench() {
  const [active, setActive] = useState<Workload | null>(null);

  return (
    <AppShell>
      <PageHeader
        breadcrumbs={[{ label: "Ops" }, { label: "Workbench", current: true }]}
        actions={<Button variant="primary" size="sm">New workload</Button>}
      />
      <InlineMetricsStrip
        items={[
          { label: "Active", value: "128" },
          { label: "P95 latency", value: "184", suffix: "ms" },
        ]}
      />
      <DataList
        rows={[{ id: "WRK-2048", name: "Checkout API", status: "ok" }]}
        columns={columns}
        getRowId={(row) => row.id}
        onRowClick={setActive}
        batchActions={<Button size="sm">Export</Button>}
      />
      <Drawer
        open={Boolean(active)}
        onOpenChange={(open) => !open && setActive(null)}
        entityId={active?.id}
        title={active?.name}
        width={460}
      >
        {/* detail form */}
      </Drawer>
    </AppShell>
  );
}
```

`AppShell` composes `IconRail` (44px), `Sidebar` (200px, collapsible), and `InsetCanvas` (10px radius,
1px hairline, 6px shell gutter). Pass your own `rail` and `sidebar` nodes or use the provided
components directly.

## Components

All components are exported from `src/index.ts` with strict TypeScript types and `className` merging
through `cn()` (CVA + clsx + tailwind-merge).

**Tier 0 — Primitives**

- `Button` — `primary`, `secondary`, `ghost`, `danger`; `sm` (28px), `md` (30px), `icon`, `icon-sm`
- `Input`, `Textarea`, `Select` — 30px controls, invalid state, inline 12px validation text; `Select` uses a non-searchable custom listbox matching `Combobox`
- `Combobox` — searchable listbox with arrow-key navigation and checkmark selection
- `Checkbox`, `Switch` — graphite-black checked state, indeterminate checkbox
- `StatusDot`, `Badge` — `ok` / `warn` / `info` / `err` / `neutral`; dots and neutral chips only
- `Kbd`, `Tooltip` — mono keycaps, 300ms delay, optional shortcut hint

**Tier 1 — Workbench Shell**

- `AppShell` (`IconRail`, `Sidebar`, `InsetCanvas`)
- `PageHeader` — 44px topbar with breadcrumbs and actions
- `InlineMetricsStrip` — single-line, divider-separated metrics with mono tabular values
- `FilterBar` — 9999px status pills, lightweight search, view switch
- `DataList` + `BatchBar` — 38px borderless rows, multi-select, floating batch bar
- `InlinePropertyRow` — label/value row with hover-revealed inline editing

**Tier 2 — Overlays & Commands**

- `Drawer` — right slide-over, 420–480px, ESC close, focus trap, fixed footer
- `CommandPod` — ⌘K palette with fuzzy filtering, grouped commands, arrow navigation, Kbd hints
- `Popover`, `DropdownMenu` — anchored floating layers with ESC / outside-click dismissal
- `Dialog` — confirmation modal with 18% overlay and focus management
- `Toast` + `ToastProvider` + `useToast` — floating feedback with semantic dot/icon only

## Design Constraints

1. **Light mode only.** No dark theme or dark sidebar.
2. **Inset canvas architecture.** 6px shell gutter, 10px canvas radius, 1px hairline; no static card
   stacks and no heavy shadows on static panels.
3. **Three-tier radii.** 10–12px canvas/floating layers, 6–8px controls, 9999px pills and dots.
4. **Graphite black primary.** `#111318` (hover `#252932`); no saturated blue primary buttons.
5. **Color restraint.** Semantic hues appear only on 6px dots, 14–16px icons, and validation states.
6. **Density.** 30px default controls, 28px compact controls, 38px list rows, 44px topbar.
7. **Typography.** Inter + system CJK sans at 13px/1.5; IDs, timestamps, quotas, counts, and
   shortcuts use JetBrains Mono with `tabular-nums`.
8. **Motion.** 100ms hover/active color transitions; 170ms ease-out for floating layers; respects
   `prefers-reduced-motion`.
9. **Accessibility.** Tertiary body/meta text uses `mg-ink-muted` (`#5F6673`, ≥4.5:1 on
   `#FFFFFF`/`#F4F5F7`/`#F9FAFB`). WCAG 2.2 AA requires 4.5:1 for normal text; `mg-ink-3`
   is reserved for decorative icons and large text only. `Tooltip` content is descriptive and
   does not replace the trigger's accessible name, so icon-only triggers must set `aria-label`
   (or visible text). `Drawer` clamps to the spec's 420–480px width (460px default), differing
   from the 392px prototype by design. `Popover` and `DropdownMenu` receive their trigger from
   the caller, so that trigger must carry its own `focus-visible` ring.

`tokens.css` is the single source of truth for colors, fonts, radii, shadows, and sizing. Component
files contain no hardcoded color values. `#FFFFFF` and the semantic accent palette are retained
per the specification rather than changed to silence advisory taste heuristics.

## Development

```bash
npm install
npm run dev          # demo / docs at http://localhost:4173
npm run typecheck    # tsc --noEmit (strict)
npm run test         # Vitest + Testing Library
npm run build        # typecheck + library build (ES/CJS + d.ts + CSS) + demo build
```

The demo has two views: the **Workbench** touchstone (metrics strip, dense workload list, detail
drawer, floating CommandPod) and the **Component Lab** covering every tier.

## Repository Layout

```text
src/
  components/        # Tier 0–2 components
  lib/               # cn(), hooks, Portal
  styles/tokens.css  # Tailwind v4 @theme + semantic tokens + motion
  index.ts           # unified public export surface
demo/                # runnable docs / touchstone workbench
tests/               # Vitest + Testing Library
scripts/             # token copy + precompiled stylesheet build
```
