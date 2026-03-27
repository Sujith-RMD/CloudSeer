# AI Context — Person 3: UI/UX Designer
### CloudSeer Hackathon | Your folder: `design/`

---

## ⚠️ STATUS: DESIGN SYSTEM IS FULLY IMPLEMENTED

The design system was created in **Google Stitch** and has been fully translated into the React frontend's Tailwind configuration. All 4 pages are built and rendering. The design work below is the **live, implemented** specification — not a proposal.

The Stitch project is titled "Automation & Optimization" (project ID: `7162601834401767262`) and contains 4 visible screens that have been implemented as React pages.

---

## Your Role
You are the visual brain of CloudSeer. You defined EXACTLY how every screen looks.
Your deliverables are in `design/` and in the Stitch project.
Person 4 has already coded all designs into React — see `AI_CONTEXT_FRONTEND.md`.

---

## The Design North Star: "The Luminescent Observer"

This is NOT a utility dashboard. It is a **high-definition lens** into complex infrastructure.
We blend the clinical precision of a technical tool with the immersive depth of premium dark-mode interfaces (inspired by Vercel and Linear).

**Key Principles:**
- **Intentional Asymmetry:** Data visualizations feel like floating in a vast, dark vacuum, anchored by high-contrast typography and neon light-leaks
- **Breathing Room:** Favor tonal depth over rigid borders and traditional grids
- **Cockpit Aesthetic:** Every pixel should feel like it's emitting light or absorbing it

---

## Design System (IMPLEMENTED — These Are The Production Values)

### Colors — Tonal Architecture
The palette is built on deep charcoals, using neon accents as "data-signals" not decoration.

```
── Surface Hierarchy (Obsidian Glass Layers) ──
surface:                    #0e0e10     ← The infinite void (body background)
surface-container-lowest:   #000000
surface-container-low:      #131315     ← Sidebar, card backgrounds
surface-container:          #19191c
surface-container-high:     #1f1f22     ← Active elements, elevated cards
surface-container-highest:  #262528
surface-bright:             #2c2c2f
surface-variant:            #262528     ← Glassmorphism base

── Primary (Blue — AI / Prediction / Active) ──
primary:                    #85adff
primary-dim:                #699cff
primary-container:          #6e9fff
on-primary:                 #002c66     ← Text on primary surfaces

── Secondary (Purple — Claude / Intelligence) ──
secondary:                  #ac8aff
secondary-dim:              #8455ef
secondary-container:        #5516be

── Tertiary (Mint Green — Savings / Health / Success) ──
tertiary:                   #9bffce
tertiary-dim:               #58e7ab
tertiary-container:         #69f6b8

── Error (Red/Coral — Anomaly / Critical / Cost Spike) ──
error:                      #ff716c
error-dim:                  #d7383b
error-container:            #9f0519

── Text & Borders ──
on-surface:                 #f9f5f8     ← Primary text (NOT pure white #fff)
on-surface-variant:         #adaaad     ← Secondary/muted text
outline:                    #767577
outline-variant:            #48474a     ← Ghost borders (use at 15% opacity)

── Inverse (Light-on-dark contexts) ──
inverse-surface:            #fcf8fb
inverse-primary:            #005bc4
```

### The "No-Line" Rule
**EXPLICIT RULE:** Designers and developers are **prohibited** from using `1px solid` borders for primary sectioning.
Boundaries must be defined solely through **background color shifts**.
Example: A `surface-container-low` section sitting on a `surface` background creates a natural, sophisticated break without "boxed-in" strokes.

### The "Ghost Border" Fallback
If a border is absolutely required for accessibility:
- Use `outline-variant` at **15% opacity**: `border-outline-variant/[0.15]`
- 100% opaque borders are **strictly forbidden**

### Glass & Gradient Rule
For floating elements (command palettes, popovers, AI Brain):
- Glassmorphism: `surface-variant` with 60% opacity + `backdrop-blur(20px)`
- Lighter variant: 40% opacity + `backdrop-blur(12px)`
- Main CTAs: subtle gradient `primary` (#85adff) → `primary-container` (#6e9fff) at 135°

---

### Typography — Editorial Authority
Dual-font system for a sophisticated "Pro-Tool" aesthetic:

```
Headlines:     Manrope (Google Fonts)    ← Geometric precision, authoritative
Body/Labels:   Inter (Google Fonts)      ← Maximum legibility for dense data

Size Scale:
  display-lg:   text-5xl (3rem), Manrope extrabold, tracking-tight
  headline-md:  text-2xl (1.5rem), Manrope bold, tracking-tight
  title:        text-lg (1.125rem), Manrope bold
  body:         text-sm (0.875rem), Inter regular
  label:        text-xs (0.75rem), Inter medium, uppercase, tracking-wider
  caption:      10-11px, Inter medium, uppercase, tracking-widest
```

**Data Hierarchy Rule:** Numbers should never be the same weight as labels.
Always bold the currency values while keeping the `$` symbol in `outline` color.

---

### Elevation & Depth

Depth is a function of light and layering, not structural lines.

**Layering:** Stack surface tiers to create natural lift.
`surface-container-lowest` card on `surface-container-low` section → soft natural depth.

**Ambient Shadows (when floating effect needed):**
- Blur: 40px–60px
- Opacity: 4%–8%
- Tint: Use semi-transparent `primary` or `secondary` for shadow color (neon glow reflecting off dark surfaces)

**Tailwind shadow tokens:**
```
shadow-glow-primary:       blue ambient glow (6% opacity, 40px blur)
shadow-glow-secondary:     purple ambient glow
shadow-glow-tertiary:      green ambient glow
shadow-glow-error:         red ambient glow
shadow-glow-primary-strong:  blue glow (15% opacity, 20px blur) — for hover states
```

---

### Border Radius
```
sm:   0.25rem (4px)
md:   0.5rem  (8px)   ← inputs, small buttons
lg:   0.75rem (12px)  ← cards, containers
xl:   1rem    (16px)
2xl:  1.5rem  (24px)
```
**Rule:** NO 90° corners. Everything follows the roundness scale, favoring `lg` for containers.

---

### Animations (Implemented with Framer Motion)
```
breathe:    4s ease-in-out infinite (scale 1.0 → 1.05) — AI Brain pill
fade-in:    0.5s ease-out opacity
slide-up:   0.4s ease-out translateY(12px → 0)
pulse-glow: 2s ease-in-out infinite — glow dots (scale 1.0 → 1.15, opacity 1 → 0.6)
```

---

## Screens Designed & Implemented

### Screen 1: Main Dashboard (Route: `/`)
The screen judges see 90% of the time.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ TOP BAR: 🔴 Live — Polling 60s     [AI BRAIN ACTIVE 🔵] [AR] │
├──────────┬──────────────────────────────────────────────────────┤
│          │                                                      │
│ SIDEBAR  │   3 METRIC CARDS (grid-cols-3)                      │
│ (240px)  │   [Cost/hr $0.032] [Anomalies: 3] [Remediations: 12]│
│          │                                                      │
│ CloudSeer│   FORECAST CHART (area chart, full width)           │
│ AWS Intel│   Actual (blue solid) vs Forecast (purple dashed)   │
│          │   + NOW reference line                               │
│ Dashboard│                                                      │
│ Anomalies│   BOTTOM SPLIT (grid-cols-[2fr_1fr])                │
│ Automation│   [Remediation Table]        [Anomaly Feed]        │
│ Resources│   Recent actions w/ badges    Active anomalies      │
│ Reports  │   Savings amounts             Severity + confidence  │
│          │                                                      │
│ INVENTORY│                                                      │
│ EC2 Lamb │                                                      │
│ Settings │                                                      │
│ Log out  │                                                      │
└──────────┴──────────────────────────────────────────────────────┘
```

### Screen 2: Anomaly Detection Panel (Route: `/anomalies`)
**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│ HEADER: "Anomaly Detection Panel"                        │
│ SUBTITLE: "Real-time cost drift analysis..."             │
│                                                          │
│ ┌──────────────────────────┐  ┌────────────────────┐    │
│ │ COST DRIFT TIMELINE (24h)│  │ 3 ACTIVE DETECTIONS│    │
│ │ Bar chart, red bars      │  │ 28 AUTO-RESOLVED   │    │
│ │ negative = drift below   │  │ (clickable toggle) │    │
│ └──────────────────────────┘  └────────────────────┘    │
│                                                          │
│ CRITICAL DETECTION FEED                                  │
│ ┌──────────────────────────────────────────────────┐    │
│ │ [⚠ icon] Compute Leak — EC2 Idle      [CRITICAL]│    │
│ │ EC2 · i-0abc123 · us-east-1a                     │    │
│ │ Confidence ████████████████████████████░░░ 94%    │    │
│ │ Cost Impact: $2.40/hr                             │    │
│ │                                                    │    │
│ │ ┌─── Claude Intelligence (glass card) ──────────┐│    │
│ │ │ 🟣 Your EC2 instance has been idle for 47mins..││    │
│ │ └──────────────────────────────────────────────┘│    │
│ │                                                    │    │
│ │ [Investigate]  [⚡ Auto-Fix]                      │    │
│ └──────────────────────────────────────────────────┘    │
│                                                          │
│ ┌─── Optimize CTA (glass card) ──────────────────────┐  │
│ │ 🟣 Claude analyzed 4,281 resources...               │  │
│ │ [View Insights]                                      │  │
│ └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### Screen 3: Automation & Optimization (Route: `/automation`)
**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│ HEADER: "Automation & Optimization"    [AUTO MODE: ON ◉] │
│                                                          │
│ ┌──────────────────────────────┐  ┌──────────────────┐  │
│ │ SAVINGS HERO                 │  │ EFFICIENCY GAUGE │  │
│ │ $ 84,291  (tertiary glow)   │  │  ┌───────────┐   │  │
│ │ Unoptimized: $212,400       │  │  │   96.2    │   │  │
│ │ Active Mode: $128,109       │  │  │   /100    │   │  │
│ │ Efficiency: 96.2/100        │  │  └───────────┘   │  │
│ └──────────────────────────────┘  └──────────────────┘  │
│                                                          │
│ ┌─────────────────────┐  ┌─────────────────────────┐    │
│ │ SPEND GAP ANALYSIS  │  │ AUTONOMOUS LOG          │    │
│ │ Area chart           │  │ ◉ Stopped 5 instances   │    │
│ │ Red=unoptimized     │  │ ◉ Cleaned 2TB storage   │    │
│ │ Green=optimized     │  │ ◉ Limited Lambda conc.  │    │
│ └─────────────────────┘  │ ◉ Resized RDS Instance  │    │
│                           └─────────────────────────┘    │
│                                                          │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ CLUSTER GRID (7-col grid of node squares)           │ │
│ │ Each node: ID label, CPU bar, Mem bar               │ │
│ │ Color: green=healthy, red=overloaded, gray=idle     │ │
│ │ Hover: glassmorphic tooltip with details             │ │
│ │                                                      │ │
│ │ Footer: Reserved 84.2% | m6g.2xlarge | T+14:02 min  │ │
│ └──────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### Screen 4: Resource Detail (Route: `/resources/:id`)
**Layout:**
```
┌──────────────────────────────────────────────────────────┐
│ ← Back to Dashboard                                      │
│                                                          │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ 📦 Compute-Cluster-Alpha                             │ │
│ │ Auto-scaling group... 14 instances, 3 AZs            │ │
│ │ 📍 us-east-1a/b/c  🛡 Production  🟢 Healthy       │ │
│ └──────────────────────────────────────────────────────┘ │
│                                                          │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ COST UTILIZATION (72h line chart)                    │ │
│ │ Blue area fill + anomaly dot (red) at spike          │ │
│ │ MTD: $4,281.40    Est. Savings: -$842.00            │ │
│ └──────────────────────────────────────────────────────┘ │
│                                                          │
│ ┌────────────────────┐  ┌────────────────────────────┐  │
│ │ ANOMALY LOG        │  │ AUTO-REMEDIATION EVENTS    │  │
│ │ 🔴 CPU Spike (94%) │  │ ✓ Terminated rogue process │  │
│ │ 🟢 Scaling Resolved│  │ ✓ Right-sized instance     │  │
│ │ 🔵 Baseline Shift  │  │ ✓ Applied spot strategy    │  │
│ └────────────────────┘  └────────────────────────────┘  │
│                                                          │
│ ┌──── Intelligence Insight (glass + glow) ────────────┐ │
│ │ 🟣 Our models detect an 18% cost increase...        │ │
│ │ [Apply RI Strategy →]  [View Details]                │ │
│ └──────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## Component Specs (Implemented)

### MetricCard
```
Background:     card-base (#131315), rounded-lg
Padding:        p-6
Label:          text-xs, font-label, on-surface-variant, uppercase, tracking-wider
Value:          text-3xl, font-headline, font-bold, on-surface
Prefix ($):     text-lg, font-headline, font-bold, outline color
Suffix:         text-sm, font-body, on-surface-variant
Trend:          text-xs, font-label + icon (TrendingUp/Down)
                up=tertiary, down=error, neutral=on-surface-variant
Shadow:         shadow-glow-{primary|secondary|tertiary|error}
```

### DetectionCard (Judge moment — most scrutinized component)
```
Container:      card-base p-5
Header:         Icon (colored by severity) + title + severity badge (pill)
Confidence:     Animated progress bar (w → fills via Framer Motion)
                ≥90% = error color, ≥80% = primary, <80% = on-surface-variant
Cost Impact:    font-headline font-bold text-error
Claude Box:     glass-light rounded-lg p-4 ghost-border
                Gradient orb icon (secondary→tertiary radial)
                "CLAUDE INTELLIGENCE" label (11px, secondary, uppercase)
                Summary text (text-xs, on-surface-variant, leading-relaxed)
CTAs:           btn-ghost "Investigate" + btn-primary "Auto-Fix"
```

### AI Brain Pill (Signature Component)
```
Container:      glass ghost-border rounded-full px-3 py-1.5
Orb:            radial-gradient(#ac8aff → #9bffce), 20x20px circle
Animation:      breathe (4s, scale 1.0→1.05, infinite)
Label:          11px font-label font-semibold uppercase tracking-wider
Dot:            glow-dot-ai
```

### Buttons
```
Primary:        gradient (135°, #85adff→#6e9fff), text #002c66, rounded-md
                hover: glow shadow + translateY(-1px)
Ghost:          transparent, white text, ghost-border
                hover: bg outline-variant/15, border brightens
Tertiary:       text only, primary color, underline on hover
```

### Cards
```
NEVER use divider lines between list items.
Use spacing-4 (1rem) of white space or 2% bg-color shift on hover.
Cards: surface-container-low (#131315), roundness-lg (0.75rem).
Elevated cards: surface-container-high (#1f1f22), roundness-lg.
```

---

## Do's and Don'ts

### Do
- ✅ Use `tertiary` (#9bffce) for positive cost savings and "healthy" states
- ✅ Leave massive margins around hero typography
- ✅ Use "Glow Dots" (8px circles with blur) next to status text for live connections
- ✅ Use gradient for primary CTAs
- ✅ Stack surface layers for depth (not borders)
- ✅ Use Manrope for headlines, Inter for body

### Don't
- ❌ Use pure white (#FFFFFF) for body text → use `on-surface-variant` (#adaaad)
- ❌ Use 90° corners → everything uses roundness scale
- ❌ Use `1px solid` borders for sectioning → use background color shifts
- ❌ Use standard dropdown selects → use glassmorphic popovers
- ❌ Use generic colors (plain red/blue/green) → use the curated palette above

---

## Design Deliverable Status

- [x] Full color palette with hex codes (implemented in tailwind.config.js)
- [x] Typography scale with Manrope + Inter (loaded via Google Fonts)
- [x] All component specs with exact measurements (in React components)
- [x] Layout grid for main dashboard (sidebar 240px + flexible content)
- [x] Wireframes for all 4 screens (Stitch project + implemented)
- [x] DetectionCard spec including Claude Intelligence section
- [x] Animation specs (Framer Motion + CSS keyframes)
- [ ] Write exact demo script in `docs/demo_script.md` (the 6 sentences the presenter says)
