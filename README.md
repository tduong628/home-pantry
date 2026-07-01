# 🍚 Home Pantry · Nhà Bếp

A warm, bilingual (English 🇬🇧 / Tiếng Việt 🇻🇳) home grocery **reorder** app for a Vietnamese family — the home counterpart to the salon Supply Reorder app.

Snap or tap what's running low, pick urgency, and it lands on a shared shopping list. Real-time language switching, no reload.

## Features
- **12 kitchen categories** (Rice & Noodles, Sauces & Condiments, Fresh Produce & Herbs, Meat & Seafood, Dairy & Eggs, Pantry Dry Goods, Frozen, Beverages, Snacks & Sweets, Spices & Aromatics, Household, Baby & Kids) with ~150 bilingual preset items.
- **Real-time EN⇄VI toggle** — every string flips instantly, correct Vietnamese diacritics (Fraunces + Nunito).
- **Add flow:** search or tap a preset, quantity, note, urgency (Urgent / Normal / Low), optional camera photo.
- **Shopping list** grouped by urgency with a "Got it ✓" done action + undo.
- **Delightful motion** (Framer Motion springs, success confetti) and **Web Audio sound effects** (mutable).
- Works offline in-browser (localStorage). Optionally syncs to a **Google Sheet** backend (like the salon app).

## Design
"Warm Hearth" palette · Kitchen Bento layout · Fraunces + Nunito · Soft Kitchen Physics motion. See `DESIGN_SPEC.md`.

## Stack
Single-page React 18 + Framer Motion + Web Audio, no build step (Babel standalone). Static — hosts anywhere.

## Google Sheet backend (optional)
1. Create a Google Apps Script project (account: thangduong.ns@gmail.com), paste `backend/Code.gs`.
2. Run `setup()` once (creates the Sheet + Drive photo folder, authorizes scopes).
3. Deploy as a Web app (Execute as: Me · Who has access: Anyone), copy the `/exec` URL.
4. Put that URL in `config.js` → `execUrl`. The app then writes to the Sheet and reads the live list.

Until then the app runs fully in **local mode** (saves to the device).
