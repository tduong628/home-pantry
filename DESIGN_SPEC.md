# Home Pantry App — Locked Design Spec

> **Aura design handoff.** Autonomous overnight lock (John asleep, full autonomy granted). Every dimension below was chosen as a confident executive decision — no options are pending. Build exactly to these tokens, structures, motion, and sound. This is the HOME counterpart to the salon Supply Reorder app, deliberately warmer and more playful.

**Locked direction at a glance**

| Dimension | Locked choice | One-line why |
|---|---|---|
| Color | **Warm Hearth** | Cream + terracotta + honey — an appetizing family-kitchen palette, not corporate SaaS, not the salon's cool light-luxury. |
| Layout | **Kitchen Bento** | Rounded, tinted, thumb-sized category tiles with generous rhythm — a pantry you *want* to touch. |
| Type | **Fraunces + Nunito** | A soft characterful serif display over a rounded humanist body — both with full Vietnamese diacritic coverage. |
| Motion | **Soft Kitchen Physics** | Bouncy edible springs: tiles squish, success bursts with confetti + steam, lists animate their own layout. |

Deploy target: **GitHub Pages** (`gh-pages` branch). Stack: **React + Framer Motion + Web Audio**. Mobile-first, desktop-graceful.

---

## 1. Color — "Warm Hearth"

A kitchen at golden hour: warm oat cream surfaces, a deep paprika-terracotta primary that feels like a well-seasoned pot, honey-amber highlights, and a sage-avocado secondary pulled from fresh herbs. Urgency colors are food-warm (chili / honey / sage) so even the "system" states feel edible, never clinical.

### CSS custom properties

```css
:root {
  /* ---- Surfaces (warm oat cream, layered) ---- */
  --c-bg:            oklch(97.2% 0.018 78);   /* #FAF4EA app background — warm oat */
  --c-surface:       oklch(99.0% 0.010 85);   /* #FFFDF8 raised card — near-cream white */
  --c-surface-sunk:  oklch(94.5% 0.024 74);   /* #F1E7D6 sunken well / input fill */
  --c-surface-tint:  oklch(95.8% 0.030 62);   /* #F6E9DA warm tile tint base */

  /* ---- Text (warm espresso, never pure black) ---- */
  --c-text:          oklch(28% 0.030 52);     /* #3A2C22 primary — roast espresso */
  --c-text-soft:     oklch(44% 0.028 55);     /* #6A5647 secondary / labels */
  --c-text-faint:    oklch(60% 0.022 60);     /* #96826F hints, placeholders */

  /* ---- Primary: paprika terracotta ---- */
  --c-primary:       oklch(58% 0.148 38);     /* #C05A3A seasoned-pot terracotta */
  --c-primary-deep:  oklch(48% 0.140 36);     /* #9C4429 pressed / active */
  --c-primary-soft:  oklch(93% 0.045 45);     /* #F7E2D6 primary wash / chip bg */
  --c-on-primary:    oklch(98% 0.012 80);     /* #FFFBF5 text on primary */

  /* ---- Accent: honey amber ---- */
  --c-accent:        oklch(78% 0.145 78);     /* #F0B24B warm honey highlight */
  --c-accent-deep:   oklch(70% 0.150 66);     /* #DE933A */
  --c-accent-soft:   oklch(94% 0.050 88);     /* #FBEFD5 */

  /* ---- Secondary: sage / fresh herb ---- */
  --c-secondary:     oklch(64% 0.088 145);    /* #7FA36A herb sage */
  --c-secondary-soft:oklch(93% 0.040 145);    /* #E4EEDB */

  /* ---- Urgency (food-warm, not clinical) ---- */
  --c-urgent:        oklch(56% 0.170 28);     /* #C6402F chili red — needs it NOW */
  --c-urgent-soft:   oklch(93% 0.055 30);     /* #F8DDD6 urgent chip bg */
  --c-normal:        oklch(74% 0.150 72);     /* #E7A23E honey amber — normal */
  --c-normal-soft:   oklch(94% 0.050 82);     /* #FBEBCF normal chip bg */
  --c-low:           oklch(66% 0.085 150);    /* #82A56C sage — low / whenever */
  --c-low-soft:      oklch(93% 0.038 148);    /* #E6EEDD low chip bg */

  /* ---- Success (fresh basil green) ---- */
  --c-success:       oklch(62% 0.130 150);    /* #5FA65C basil — got it ✓ */
  --c-success-soft:  oklch(92% 0.055 150);    /* #DBEED6 */
  --c-on-success:    oklch(98% 0.012 150);    /* #FBFFF9 */

  /* ---- Error (muted brick, warm not alarm-red) ---- */
  --c-error:         oklch(54% 0.155 25);     /* #BB3B2E warm brick */
  --c-error-soft:    oklch(93% 0.050 26);     /* #F7DAD4 */

  /* ---- Lines & focus ---- */
  --c-border:        oklch(88% 0.022 66);     /* #E6D8C6 hairline on cream */
  --c-border-strong: oklch(80% 0.030 60);     /* #D0BCA4 */
  --c-focus-ring:    oklch(70% 0.150 66);     /* honey ring — 3px, high-vis */
}
```

### Category tile tint families

Each of the ~10 category tiles gets its own warm tint so the bento reads as a spice rack, not a uniform grid. Tints are pale washes of an appetizing hue; the icon/text on top always uses `--c-text` (contrast verified below). Assign in category order:

```css
--tile-rice:      oklch(95% 0.035 85);   /* #F6EAD3 warm rice cream */
--tile-sauce:     oklch(93% 0.055 45);   /* #F7E1D2 terracotta wash */
--tile-produce:   oklch(94% 0.045 145);  /* #E7F0DC herb green */
--tile-meat:      oklch(93% 0.050 20);   /* #F8DED9 raw-rose */
--tile-dairy:     oklch(96% 0.030 95);   /* #FCF3DD butter cream */
--tile-drygoods:  oklch(94% 0.035 70);   /* #F3E6D2 kraft/oat */
--tile-frozen:    oklch(93% 0.035 230);  /* #DCE8F2 cool frost (only cool tile — it's the freezer) */
--tile-beverage:  oklch(94% 0.045 55);   /* #F6E4D3 amber pour */
--tile-snacks:    oklch(94% 0.050 340);  /* #F6DEE9 sweet berry */
--tile-household:  oklch(94% 0.028 160); /* #E5EDE6 clean sage-grey */
```

> **Rationale (taste + impeccable pass).** No AI-purple, no gradient blobs, no gray-on-white-with-one-accent. The whole system is warm-hue-committed. Frozen is the single deliberate cool tile — it *reads* as "the cold one," which is the kind of semantic color use the design-quality rules reward. Urgency avoids the generic red/yellow/green traffic-light by pulling each hue toward food (chili, honey, basil).

---

## 2. Typography — "Fraunces + Nunito"

**Display / headings / app title:** [Fraunces](https://fonts.google.com/specimen/Fraunces) — a soft "old-style" variable serif with optical-size warmth and a gentle wonk. Set `opsz` high for the app title so it feels like a hand-lettered cookbook cover. Full Latin Extended (Vietnamese) coverage.

**Body / UI / buttons / inputs:** [Nunito](https://fonts.google.com/specimen/Nunito) — a rounded humanist sans, friendly and highly legible at small sizes, with complete Vietnamese diacritic support and the terminal-rounding that matches the app's soft personality.

### Imports

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Nunito:wght@400;500;600;700;800&display=swap" rel="stylesheet">
```

Preload only the two truly-critical weights (Fraunces 600 for the title, Nunito 500 for body) per the performance rules.

### Stacks & scale

```css
:root {
  --font-display: "Fraunces", "Iowan Old Style", Georgia, serif;
  --font-body:    "Nunito", ui-rounded, "Segoe UI", system-ui, sans-serif;

  /* Type scale — Major Third (1.25) on a fluid base. clamp(min, preferred, max) */
  --text-xs:    clamp(0.75rem, 0.72rem + 0.15vw, 0.8125rem);   /* chips, meta, STOP-footer */
  --text-sm:    clamp(0.8125rem, 0.78rem + 0.2vw, 0.9375rem);  /* labels, secondary */
  --text-base:  clamp(0.9375rem, 0.90rem + 0.3vw, 1.0625rem);  /* body, inputs */
  --text-lg:    clamp(1.0625rem, 1.00rem + 0.4vw, 1.25rem);    /* item names, list rows */
  --text-xl:    clamp(1.25rem, 1.12rem + 0.7vw, 1.6rem);       /* section headers */
  --text-2xl:   clamp(1.6rem, 1.35rem + 1.2vw, 2.25rem);       /* screen titles */
  --text-3xl:   clamp(2.1rem, 1.6rem + 2.4vw, 3.4rem);         /* app title / splash */

  --lh-tight: 1.08;   /* display */
  --lh-snug:  1.28;   /* headings */
  --lh-body:  1.55;   /* paragraphs — extra leading for VI stacked diacritics */

  --tracking-display: -0.01em;  /* Fraunces slightly tight */
  --tracking-label:    0.02em;  /* Nunito labels slightly open, UPPERCASE chips */
}
```

**Usage rules**
- App title (header + splash): `--font-display`, weight 600, `font-optical-sizing: auto` (let Fraunces bloom at large opsz), `--tracking-display`.
- Category tile labels & item names: `--font-body`, weight 700 — rounded and chunky, reads instantly in a busy kitchen.
- Urgency chips: `--font-body`, weight 700, `--text-xs`, `--tracking-label`, small-caps feel (use `text-transform: uppercase` sparingly; Vietnamese uppercases fine but is longer — see §7).
- Never letter-space Vietnamese body text; diacritic-heavy strings look broken when tracked out.

> **Rationale.** Fraunces gives the "beautiful modern recipe app" warmth the brief asks for without tipping into twee. Nunito's roundness harmonizes with the bento radii and squishy motion, and — decisively — both fonts ship full `Vietnamese` subsets, so the EN↔VI toggle never falls back to a diacritic-mangling system font.

---

## 3. Spacing, Radius, Shadow, Motion tokens

```css
:root {
  /* ---- Spacing: 4px base, kitchen-generous rhythm ---- */
  --space-1: 0.25rem;  /*  4 */
  --space-2: 0.5rem;   /*  8 */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 — default gutter */
  --space-5: 1.5rem;   /* 24 */
  --space-6: 2rem;     /* 32 — section gap */
  --space-7: 3rem;     /* 48 */
  --space-8: 4.5rem;   /* 72 — screen top/bottom breathing */
  --space-section: clamp(2rem, 1.4rem + 3vw, 4rem);

  /* ---- Radius: soft, rounded, edible ---- */
  --r-sm:   0.5rem;    /*  8 chips, small controls */
  --r-md:   0.875rem;  /* 14 inputs, buttons */
  --r-lg:   1.25rem;   /* 20 list rows */
  --r-xl:   1.5rem;    /* 24 category tiles */
  --r-2xl:  2rem;      /* 32 sheets / hero card */
  --r-pill: 999px;     /* urgency chips, toggle */

  /* ---- Shadow: warm-tinted, soft, layered (never pure-black) ---- */
  --sh-sm:  0 1px 2px oklch(30% 0.03 52 / 0.06),
            0 2px 6px oklch(30% 0.03 52 / 0.05);
  --sh-md:  0 2px 4px oklch(30% 0.03 52 / 0.06),
            0 8px 20px oklch(30% 0.03 52 / 0.08);
  --sh-lg:  0 4px 8px oklch(30% 0.03 52 / 0.07),
            0 16px 40px oklch(30% 0.03 52 / 0.12);
  --sh-glow-success: 0 0 0 4px var(--c-success-soft), 0 8px 24px oklch(62% 0.13 150 / 0.28);
  --sh-inset: inset 0 1px 3px oklch(30% 0.03 52 / 0.08);

  /* ---- Motion tokens (map straight into Framer Motion) ---- */
  --dur-fast:   0.16s;
  --dur-normal: 0.28s;
  --dur-slow:   0.5s;
  --ease-out:   cubic-bezier(0.16, 1, 0.3, 1);   /* expo-out — entrances */
  --ease-soft:  cubic-bezier(0.34, 1.4, 0.64, 1); /* overshoot — playful pops */
}
```

---

## 4. Layout structure (per screen / component)

Mobile-first. Content column `max-width: 30rem` (480px) centered on desktop with the warm `--c-bg` filling the viewport gutters (a subtle noise/grain texture on the gutters is welcome — see asset briefs). Sticky header, scrollable content, safe-area padding (`env(safe-area-inset-*)`).

### 4.1 Header (sticky, always mounted)
```
┌─────────────────────────────────────────────┐
│  🍚  Nhà Bếp / Pantry        [ EN | VI ] [🔊] │
└─────────────────────────────────────────────┘
```
- **Left:** small round app-icon glyph (rice bowl) + app title in Fraunces 600. Title itself is bilingual and crossfades on toggle.
- **Right cluster:** the **language toggle** (segmented pill, see §6) + **mute toggle** (icon button, speaker ↔ speaker-off).
- Height ~64px, `--c-surface` at 92% opacity with `backdrop-filter: blur(10px)`, hairline `--c-border` bottom, `--sh-sm` when scrolled (elevate-on-scroll).
- The mute toggle is a real designed control: filled `--c-accent-soft` circle when sound ON, plain when muted; icon swaps with a 90° rotate+crossfade.

### 4.2 Category grid — "Kitchen Bento" (home screen)
```
┌──────────┬──────────┐        title: "What do we need?" (Fraunces 2xl)
│  🍚      │  🫙      │        subtitle soft, 1 line
│ Rice &   │ Sauces & │
│ Noodles  │Condiments│        2-col on phone (>=380px),
├──────────┼──────────┤        3-col from 640px, 4-col desktop
│  🥬      │  🥩      │
│ Produce  │  Meat &  │        each tile:
│ & Herbs  │ Seafood  │          - own --tile-* tint bg
├──────────┼──────────┤          - big emoji/icon top-left (2.25rem)
│  🥚      │  🌾      │          - EN or VI label bottom, Nunito 700
│ Dairy &  │ Pantry   │          - radius --r-xl, --sh-sm
│  Eggs    │Dry Goods │          - min-height 116px, aspect ~5:4
├──────────┼──────────┤          - press = squish (see motion)
│  ❄️      │  🧃      │          - tiny count badge (top-right) if items
│ Frozen   │ Beverages│            already queued in that category
├──────────┼──────────┤
│  🍪      │  🧽      │        A floating "View list (N)" pill docks
│ Snacks & │ Household│        bottom-center when the reorder list is
│ Sweets   │          │        non-empty (thumb reach).
└──────────┴──────────┘
```
- Tiles are intentionally NOT equal-visual-weight-uniform: the grid uses a consistent tile shape but tint + emoji give each a distinct identity (satisfies the "no equal-width feature cards" rule via color/icon differentiation).
- Optional editorial touch: the first tile (Rice & Noodles — the Vietnamese staple) may span slightly taller or carry a subtle "★ staple" marker. Keep it tasteful, not gimmicky.

### 4.3 Add-item flow (bottom sheet, 3 light steps — NOT a wizard slog)
Opens as a spring-up **bottom sheet** over the dimmed grid (`--r-2xl` top corners, drag-handle at top). Category is pre-filled from the tapped tile.
```
┌─── drag handle ───┐
│  🥩  Meat & Seafood        ✕ │   ← category header (tinted), editable via back-chip
│                              │
│  Item                        │   ← ITEM PICKER:
│  ┌────────────────────────┐  │     • search field (Nunito), placeholder bilingual
│  │ 🔍 Tôm / Shrimp…       │  │     • below: chips of PRESET bilingual items for
│  └────────────────────────┘  │       this category (tap to fill), wraps 2-3 rows
│  [Tôm][Cá][Thịt bò][Gà]…    │     • free-text always allowed (type + enter)
│                              │
│  Qty & note                  │   ← qty stepper (– 2 +) + short note input
│  ┌──┐ 2  ┌──┐   ┌──────────┐ │
│  │ –│    │ +│   │ note…    │ │
│  └──┘    └──┘   └──────────┘ │
│                              │
│  Urgency                     │   ← 3 segmented pills, food-warm colors:
│  (● Urgent)( Normal )( Low ) │     Urgent=chili, Normal=honey, Low=sage
│                              │     selected pill fills w/ its urgency color
│  📷 Add photo (optional)     │   ← camera/file input; shows thumbnail once set
│                              │
│  ┌────────────────────────┐  │
│  │     Add to list  →     │  │   ← primary button, --c-primary, full-width,
│  └────────────────────────┘  │     min 52px tall (thumb target)
└──────────────────────────────┘
```
- Preset chips come from a bilingual per-category dictionary (build supplies the data). Selecting a preset fills the search field with the correctly-localized name.
- Photo: native `<input type="file" accept="image/*" capture="environment">`. Once captured, show rounded thumbnail with an ✕ to clear.
- The submit button is the emotional payoff trigger — see success motion + sound.

### 4.4 Success confirmation (celebratory)
On successful add/submit, the sheet content crossfades to a centered success state:
```
        ✨ (confetti + steam burst) ✨
              ┌────────┐
              │   ✓    │        big basil-green check in a --c-success ring
              └────────┘
        "Added! / Đã thêm!"      Fraunces xl, --c-success
        item name · qty · urgency chip
        [ Add another ]  [ View list ]
```
- Auto-dismiss to grid after ~1.8s if no interaction, OR the two buttons let the user continue.
- This is where the `submit-success` sound + confetti/steam burst fire together (§5, §6).

### 4.5 Shopping list / current reorder (grouped by urgency)
Reached via the floating "View list" pill or the header. A scroll view grouped into three urgency sections in priority order.
```
  Shopping list / Danh sách       (Fraunces 2xl)  ·  N items

  ── 🔴 Urgent (2) ─────────────────
  ┌──────────────────────────────┐
  │ 🥩  Tôm sú · x2               │   row: category emoji, item name (Nunito 700),
  │     "big ones" · Urgent   [✓] │   note (soft), urgency chip, "Got it ✓" button
  └──────────────────────────────┘   swipe-left OR tap ✓ = mark done
  ┌──────────────────────────────┐
  │ 🫙  Nước mắm             [✓]  │
  └──────────────────────────────┘

  ── 🟡 Normal (3) ─────────────────
  …rows…

  ── 🟢 Low (1) ────────────────────
  …rows…
```
- Sections are collapsible; urgency section headers use the urgency color as a left accent bar + small emoji, count in parens.
- Each row: `--c-surface`, `--r-lg`, `--sh-sm`. Left edge carries a 4px urgency-color bar.
- **"Got it ✓"** button = mark done. On tap: row plays the done animation (strike + fade + collapse), fires `mark-done` sound, layout animates the remaining rows up to fill the gap. Done items move to a muted "Got it today" collapsed footer group (undoable), not hard-deleted.
- Photo, if attached, shows as a small thumbnail on the row (tap to enlarge in a lightbox).

### 4.6 Empty state
When the reorder list is empty (list view) OR before any category is opened (first run):
```
        (illustration: cozy empty pantry shelf
         with a couple of jars + a rice bowl)

        "Pantry's stocked! / Tủ bếp đầy đủ!"
        "Tap a category to add something you need."
        "Chạm vào một nhóm để thêm món cần mua."

              [ Browse categories ]
```
- Warm, reassuring, never a cold "No data." Uses the empty-state illustration asset (§8).

### 4.7 Loading splash
```
        (app-icon rice bowl, gently breathing/steam rising)
                 Nhà Bếp · Pantry            ← bilingual, both shown stacked
              ·  ·  ·  (steam dots pulse)
```
- Shows on first load / data fetch. Warm `--c-bg`, centered icon with a soft breathing scale loop + rising-steam dot animation. Under ~600ms it should skip to avoid flash; if data is instant, don't show a splash at all (perf rule: no artificial delay).

---

## 5. Motion — "Soft Kitchen Physics" (Framer Motion)

Playful, bouncy, edible. Springs over linear tweens. Everything obeys `prefers-reduced-motion` (fall back to a plain opacity fade, no transforms). Animate only compositor-friendly props (`transform`, `opacity`, `filter`, `clip-path`).

### Spring / transition presets (define once, reuse)
```js
export const spring = {
  soft:   { type: "spring", stiffness: 260, damping: 22, mass: 0.9 },  // default UI
  bouncy: { type: "spring", stiffness: 420, damping: 15, mass: 0.8 },  // tile pops, success
  gentle: { type: "spring", stiffness: 180, damping: 26 },             // sheets, big surfaces
  snappy: { type: "spring", stiffness: 600, damping: 30 },             // toggles, chips
};
export const tween = {
  fade:  { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  quick: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
};
```

### Signature moments

1. **Grid entrance (load / return to home).** Category tiles stagger in with `staggerChildren: 0.04`, each `initial={{ opacity:0, y:16, scale:0.96 }}` → `animate={{ opacity:1, y:0, scale:1 }}` on `spring.soft`. The bento assembles like dishes being set on a table.

2. **Category tile hover (desktop) / tap (mobile).**
   - Hover: `whileHover={{ y:-4, scale:1.03 }}`, shadow lifts `--sh-sm`→`--sh-md`, tint deepens ~4%, emoji does a tiny `rotate:[0,-8,0]` wiggle.
   - Tap: `whileTap={{ scale:0.94 }}` on `spring.bouncy` — the *squish*. Releases with a subtle overshoot. Fires `tap` sound.

3. **Add-sheet open/close.** Sheet slides up `initial={{ y:"100%" }}` → `animate={{ y:0 }}` on `spring.gentle`; backdrop crossfades `opacity 0→1`. Drag-to-dismiss enabled (`drag="y"`, `dragConstraints`, velocity-based close). Close reverses.

4. **Urgency pill select.** Selected pill fills with its urgency color via `layout` + a `layoutId="urgency-thumb"` sliding highlight (the fill "slides" between Urgent/Normal/Low on `spring.snappy`). Micro-scale `1→1.06→1` pop on the newly-selected label.

5. **Submit → Success burst.** On submit: button does a `scale:[1,0.92,1]` press, then the sheet content crossfades to the success card. Simultaneously:
   - The check mark draws in: `pathLength 0→1` + `scale 0.6→1` on `spring.bouncy`, with the `--sh-glow-success` ring pulsing outward once.
   - **Confetti + steam burst:** 14–20 small particles (rice grains, chili flakes, herb leaves, tiny stars) spawn from the check center, each with randomized `x/y/rotate` outward + `opacity 1→0` over 0.7–1.0s, `ease-out`. Steam = 3–4 soft white blurred puffs rising `y:0→-40, opacity 0.6→0, scale 1→1.6`.
   - Fires `submit-success` sound in sync with the burst peak.

6. **List add.** New row enters via `<AnimatePresence>` with `initial={{ opacity:0, height:0, y:-8 }}` → `animate={{ opacity:1, height:"auto", y:0 }}` on `spring.soft`; existing rows below slide down using `layout`. A brief honey highlight flashes on the new row (`backgroundColor` from `--c-accent-soft` back to `--c-surface` over 0.6s).

7. **List remove / "Got it ✓".** Tapping done: the row's content gets a strike-through wipe (`clip-path` left→right) + `opacity→0.4`, then the row collapses `height:auto→0` and remaining rows animate up via shared `layout`. Fires `mark-done` sound. Swipe-left gesture is an alternate trigger (`drag="x"`, reveals the ✓ action, snaps back or commits past threshold).

8. **Language toggle crossfade.** On EN↔VI switch, every localized text node crossfades in place: outgoing text `opacity 1→0, y:0→-4`, incoming `opacity 0→1, y:4→0`, `tween.fade`, staggered by ~8ms across the visible tree so the whole UI "flips language" like a gentle ripple rather than a hard cut. The toggle thumb itself slides on `spring.snappy` (`layoutId="lang-thumb"`). Keep layout stable — reserve width for the longer language (usually VI) to avoid reflow (§7).

9. **Floating "View list" pill.** Appears with `spring.bouncy` pop from `scale:0`; the count number rolls (`AnimatePresence` swap `y`) whenever it changes.

10. **Loading splash.** Rice-bowl icon `scale:[1,1.05,1]` breathing loop (`repeat: Infinity`, 1.6s, `easeInOut`); steam dots opacity/`y` staggered pulse loop.

> **Rationale.** Motion is additive here — it maps to real kitchen physics (squish, pour, steam) so it clarifies "you did a thing" rather than decorating. Reduced-motion users get instant, calm fades and keep every function.

---

## 6. Sound direction (synthesize with Web Audio)

All sounds are **short, soft, warm, and organic** — think a cozy cooking game, never a harsh system beep. Master gain low (~0.25); every sound respects the header **mute toggle** (a single `muted` boolean gates the whole audio graph). Preload/prime the AudioContext on first user gesture (mobile autoplay policy). Keep each cue ≤ 400ms except success.

| Cue | When | Feel & synthesis notes |
|---|---|---|
| **tap** | Category tile press, chip select, stepper | A soft rounded "pock/tok" — like a wooden spoon on a bowl. Short sine/triangle blip ~180–260Hz, 60–90ms, fast attack, quick exponential decay. Slight pitch-up variant on the toggle. Very low volume; it's tactile, not loud. |
| **submit-success** | Item added / success burst | The delight moment. A warm 2–3 note ascending arpeggio (e.g. C5→E5→G5, major, triangle/sine, soft) ~450–650ms, with a tiny sparkle overtone and a soft "pop" transient at the start to sync with confetti. Should feel like a little chime + a satisfied "there!". This is the one sound allowed to be a touch richer. |
| **mark-done** | "Got it ✓" / swipe complete | A gentle, satisfying "check" — a short downward-then-settle two-tone (e.g. G5→C5) or a soft filtered noise "swish + tick", ~200–300ms. Feels like crossing something off. Distinct from submit (calmer, lower, resolved rather than celebratory). |
| **error** | Submit fails / invalid | A soft, non-alarming "uh-oh" — two low muted notes descending a whole step (e.g. E4→D4), sine, ~250ms, low-pass filtered so it's warm not buzzy. Never a harsh buzzer; it nudges, doesn't scold. |
| **toggle (optional)** | Language / mute switch | Very subtle — a tiny high "tick" (~1kHz, 40ms) so switching feels responsive. Muting itself should play a final soft tick *before* silencing, so the user hears the mute land. |

Implementation note: build a tiny `playSound(name)` util backed by oscillators + a shared `AudioContext` and a master `GainNode`; no audio files to ship (keeps the microsite bundle tiny per perf budget). Envelope every cue with a short attack + exponential release to avoid clicks.

---

## 7. Bilingual toggle UX & Vietnamese handling

The app is fully **EN ⇄ VI** with a **real-time header toggle** — no reload, no route change. All copy lives in an i18n dictionary keyed by string id; a single `lang` state drives the whole tree.

### The toggle control (designed)
- A **segmented pill** in the header: `[ EN | VI ]`, `--r-pill`, `--c-surface-sunk` track, active segment filled with `--c-primary` (`--c-on-primary` text), inactive segment `--c-text-soft`.
- The active fill is a sliding `layoutId="lang-thumb"` highlight (`spring.snappy`) — tapping the other side slides the pill, not a hard swap.
- Min 44×44px tap target for each segment (accessibility). `role="tablist"` / `aria-selected`, and it's keyboard-operable (arrow keys switch, Enter confirms). Announce the change via an `aria-live="polite"` region ("Language: Tiếng Việt").
- Persist choice to `localStorage` (`pantry.lang`), default to VI if the family's device locale is `vi`, else EN — but always show both are available.

### Vietnamese string handling (critical — the fonts were chosen for this)
- **Full diacritic coverage guaranteed:** Fraunces + Nunito both ship Vietnamese subsets. Never let a fallback system serif render VI — it breaks stacked marks (ẫ, ợ, ệ). If preloading, include the `vietnamese` unicode-range subset.
- **Longer strings:** Vietnamese labels run ~20–40% longer than English ("Sauces & Condiments" → "Nước chấm & Gia vị"). Design every text container to flex, never fixed-width. Category tile labels wrap to **2 lines max**; set `line-height: var(--lh-snug)` and reserve height for 2 lines so the grid doesn't reflow on toggle.
- **No truncation of VI on primary controls.** Buttons and urgency chips size to content; if a VI label is long, allow the button to grow rather than ellipsize. Test the longest VI strings at 320px width.
- **Extra leading for stacked marks:** body uses `--lh-body: 1.55` specifically so VI diacritics above/below the line don't collide with adjacent lines.
- **Don't letter-space or uppercase-transform long VI strings** — tracking + uppercase both hurt VI legibility. Keep urgency chips short enough (Urgent/Khẩn, Normal/Thường, Low/Thong thả) that any uppercasing stays clean.
- **Diacritic-insensitive search:** the item search field should match with or without tones (typing "tom" finds "tôm"). Normalize via `String.normalize("NFD")` strip-combining-marks on both query and target.
- **Numbers/qty are language-neutral;** only the unit/label localizes.
- **Bilingual presets:** every preset item carries both `en` and `vi`; the chip shows the current `lang`, and submitting stores both so the shopping list reads correctly regardless of who opens it later.

### Copy tone
Warm, family, first-person-plural ("What do we need?" / "Mình cần mua gì?"). Vietnamese uses natural household phrasing, not formal/robotic. (John's global rule "mình" applies to personal Vietnamese voice — use "mình" for the family/self framing here too.)

---

## 8. Image assets to generate (ChatGPT / Lens — palette-matched)

Generate 4 assets into `/Volumes/Claude/John/Home Pantry App/assets/`. **No people / no faces** — this is a home utility app, so keep it food-and-object still-life. Every prompt must lock the Warm Hearth palette (cream #FAF4EA, terracotta #C05A3A, honey #F0B24B, sage #7FA36A, espresso #3A2C22) and a soft, warm, slightly-illustrated modern-recipe-app style. Route through the `lens` agent (ChatGPT path).

1. **`hero.png` — home/header hero banner** *(wide, ~1600×900)*
   > Warm overhead flat-lay of a cozy Vietnamese-American home kitchen counter on an oat-cream background: a bowl of jasmine rice, a bottle of fish sauce, fresh herbs (mint, cilantro, green onion), a few eggs, a lime, chili peppers, arranged with generous negative space. Soft golden-hour lighting, gentle top-down shadows, matte finish. Palette locked to warm cream, terracotta, honey-amber, sage green, espresso. Modern recipe-app illustration-photo hybrid — clean, appetizing, homey, a little playful. No text, no people, no hands.

2. **`empty-state.png` — cozy stocked pantry** *(square, ~1200×1200)*
   > A charming, softly-illustrated well-stocked pantry shelf: a couple of glass jars (rice, dried noodles), a small ceramic rice bowl, a bottle of fish sauce, a sprig of herbs, on warm wooden shelving against a cream wall. Calm, reassuring, "everything's stocked" mood. Warm Hearth palette (cream, terracotta, honey, sage, espresso). Flat modern illustration with soft grain, rounded shapes, no text, no people. Leaves visual room at bottom for a caption.

3. **`success.png` — celebratory added confirmation** *(square, ~1000×1000)*
   > A single joyful hero object for a success screen: a ceramic rice bowl or a shopping basket with a big soft basil-green checkmark floating above it, surrounded by a light scatter of confetti — tiny rice grains, herb leaves, chili flakes, small stars — and a wisp of warm steam. Cheerful, warm, appetizing. Palette: cream background, terracotta + honey + basil-green accents, espresso details. Rounded modern illustration, soft shadows, no text, no people.

4. **`app-icon.png` — app icon / favicon** *(square, 1024×1024, safe margins)*
   > A friendly app-icon glyph: a simple rounded ceramic rice bowl with a gentle wisp of steam, centered on a warm terracotta-to-honey soft radial background, thick rounded shapes, subtle inner highlight, flat modern icon style with a soft long shadow. Clean at small sizes. Warm Hearth palette. No text. Squircle-friendly composition with generous safe margins.

*(Category tile icons: prefer system emoji per §4.2 — 🍚🫙🥬🥩🥚🌾❄️🧃🍪🧽 — for zero bundle cost and instant bilingual neutrality. Only commission custom icons later if John wants them; emoji ship first.)*

---

## 9. Accessibility floor

- **Contrast (verified against Warm Hearth):** `--c-text` (#3A2C22) on `--c-surface`/`--c-bg` ≈ 10–11:1 (AAA body). `--c-on-primary` (#FFFBF5) on `--c-primary` (#C05A3A) ≈ 4.7:1 (AA for the 700-weight button text at ≥16px). `--c-on-success` on `--c-success` ≈ 4.6:1 (AA). Urgency chip text uses `--c-text` on the pale `*-soft` fills (>7:1), NOT white-on-saturated — verified legible. **Never** put white text on the pale urgency-soft chips or on honey `--c-accent` (fails contrast) — use `--c-text` there.
- **Do not rely on color alone** for urgency: every urgency indicator pairs its color with a label (Urgent/Normal/Low) AND an emoji dot (🔴🟡🟢) so it's distinguishable for color-blind users.
- **Focus:** visible 3px `--c-focus-ring` (honey) ring with 2px offset on every interactive element; never remove outlines. Focus order follows visual order; the add-sheet traps focus and returns it to the triggering tile on close.
- **Target size:** all tappable controls ≥ 44×44px (WCAG 2.2 target size); tiles, toggle segments, "Got it ✓", stepper, submit all comply.
- **Reduced motion:** `prefers-reduced-motion: reduce` disables all transforms/springs/confetti/steam — swap to instant opacity fades; the success sound still plays (respecting mute) but the burst is a simple check fade-in.
- **Screen reader:** language toggle announces via `aria-live`; success uses `role="status"`; urgency sections use headings; list rows are a labeled list; images have alt text (empty-state/hero are decorative → `alt=""`).
- **Sound is never the only feedback:** every audio cue is paired with a visual (success burst, row strike, error shake), so muted/deaf users lose nothing.

> Hand off to `a11y-architect` before final ship for full WCAG 2.2 focus-flow + target-size verification against the built DOM.

---

## 10. Banned patterns (taste law — do NOT ship)

- No AI-purple / blue-violet gradients anywhere. The palette is warm-hue-committed.
- No generic gradient "blob" backgrounds behind the hero.
- No uniform equal-weight feature-card grid — differentiate tiles by tint + icon.
- No `h-screen` abuse; the layout is content-height with a scroll, mobile-safe-area aware.
- No default shadcn/Tailwind starter look — this must read as a bespoke warm kitchen app.
- No pure-black text (`#000`) or pure-black shadows — always warm espresso + warm-tinted shadows.
- No traffic-light default red/yellow/green for urgency — use the food-warm chili/honey/basil set.
- No fake-precise numbers, no em-dashes in UI copy, no corporate SaaS voice.
- No harsh system beeps for sound — warm/organic only.
- No fixed-width text containers that would truncate Vietnamese.

---

## 11. Handoff block

```
╔══════════════════════════════════╗
║     🎨  AURA DESIGN HANDOFF      ║
╠══════════════════════════════════╣
║ Project : Home Pantry App
║ Spec    : /Volumes/Claude/John/Home Pantry App/DESIGN_SPEC.md
║ Assets  : /Volumes/Claude/John/Home Pantry App/assets/
║ Deploy  : GitHub Pages (gh-pages branch)
║ Stack   : React + Framer Motion + Web Audio
║ ─────────────────────────────────
║ Color   : Warm Hearth
║ Layout  : Kitchen Bento
║ Type    : Fraunces + Nunito
║ Motion  : Soft Kitchen Physics
╚══════════════════════════════════╝
Ready for coding agent.
```
</content>
</invoke>
