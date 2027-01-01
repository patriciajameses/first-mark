# DIY Art School

A quiet, distraction-free art prompt studio built to help artists beat art block and decision paralysis — one card at a time.

## Features

- **3-step calm setup:** Pick why you're here (`Practice a skill` or `Make a piece`), time/energy (`10 mins`, `30 mins`, `1+ hour`), and tools (`Pencil & sketchbook`, `Digital`, `Paint / Markers`, `Whatever's nearby`).
- **One card at a time (3 clear parts):**
  - **The What:** Either a focused **Practice drill** or a **Project prompt**.
  - **Style direction:** A clear visual angle so you aren't guessing how to approach it.
  - **One mini constraint:** A tiny rule that stops overthinking (e.g., *"No erasing for the first 5 minutes"* or *"Use only straight lines"*).
- **Smart buttons:**
  - **Lock & Swap:** Lock any part you like and swap just the style, constraint, subject, or palette without starting over.
  - **Built-in "Just Start" timer (5 / 10 / 25m):** Right on the card (plus an expandable Focus Mode) with a gentle singing-bowl chime.
  - **`Save` / `Not my vibe`:** Every tap privately teaches the tool what vibes and styles you like or want hidden (`localStorage`, editable under **Taste**).
- **My Sketchbook Log (no social pressure):** When the timer finishes (or anytime you tap **Done**), log what you practiced with quick skill tags (`hands`, `lighting`, `ink`, custom tags) and an optional private note. View your session history, minutes practiced, and top skills inside **Log**.
- **DIY Art School (`Go deeper`):** Every prompt/style opens a quiet study drawer with a **Style breakdown** (shapes, colors, line weight + a one-click practice drill), **Artists to study** (3 real artists and what to notice in their work), and **Books & supplies** matched to your selected tool.
- **Interactive Practice Studio (`Tools` & `Near me`):** 9 hands-on browser tools built directly into DIY Art School, each crediting the original platform:
  - **Daily Art** *(credited to [DailyArt](https://www.getdailyart.com/))* — Masterpiece of the Day, short story, *What to study*, quick quiz, favorites, *Seen IRL* tracking, archive, and personal notes (open-access imagery via Art Institute of Chicago API where available).
  - **Art Around You (`Near me`)** *(powered by [OpenStreetMap](https://www.openstreetmap.org/))* — find real nearby museums, galleries, workshops, studios, and local/farmers markets by entering any city or turning on location, plus live local search shortcuts for art shows, workshops, and craft stalls.
  - **Color Lab** *(credited to [Adobe Color](https://color.adobe.com/))* — 7 harmony rules, local photo theme extraction, WCAG AA/AAA contrast checker, color-vision simulator, and one-click apply to card.
  - **3D Form & Lighting Inspector** *(credited to [Sketchfab](https://sketchfab.com/))* — drag-to-orbit 3D meshes (`Head planes`, `Box`, `Cylinder`, `Sphere`, `Architectural block`), inspector modes (`Shaded`, `Clay`, `3-Value`, `Planes`, `Wireframe`), and rotatable light source.
  - **Motion Sequence & Gesture Timer** *(credited to [Bodies in Motion](https://bodiesinmotion.photo/))* — multi-frame articulated pose playback, timed gesture intervals (`30s`–`5m`), frame skipping, and ghosted onion skinning.
  - **Figure Scene & Scale Composer** *(credited to [Vishopper](https://www.vishopper.com/))* — pose, angle, and lighting filters with real-world architectural scale anchors (`Doorway`, `Bench`, `Streetlamp`).
  - **Character Design Lab** *(credited to [Character Design References](https://characterdesignreferences.com/))* — shape-language silhouette preview, Lock & Reroll traits, and one-click send to prompt card.
  - **Spatial & 250-Box Studio** *(credited to [Drawabox](https://drawabox.com/))* — 3-phase 250 Box Challenge tracker, interactive box line-extension convergence check, 50% Rule timer split, and Lessons 0–7 roadmap.
  - **Brush Control Practice Pad** *(credited to [Ctrl+Paint](https://www.ctrlpaint.com/))* — interactive canvas with opaque/glaze/flat/eraser brushes, size/flow sliders, horizontal flip check, grayscale value check, undo, and PNG export.
- **Full DIY Art School Library (`Library`):** A calm tabbed shelf featuring:
  - **My 12-Month Plan (Art 101: Learning Outcomes):** Fill-in SMART goal sheet (~1/month at your own pace), 1-click goal ideas, SMART checklist helper, target month pacing grid, direct links to matching Fundamental lessons, private notes, and `.txt` export.
  - **Fundamentals (9 pillars, 27 drills):** In-depth study guides for **Line & mark-making**, **Shape & silhouette**, **Form & 3D construction**, **Value & light** (interactive 9-step scale), **Color theory** (interactive harmonies), **Perspective & space** (1-pt/2-pt diagram), **Composition & design**, **Proportion, anatomy & figure**, and **Edges, texture & finish** — each with native visual guides, common pitfalls & fixes, 3 progressive drills (`Beginner` / `Building` / `Stretch`), private progress tracking, self-check rubrics, book recs, and video tutorials.
  - **Books:** 14 curated art books filterable by goal (`Foundations`, `Color & light`, `Composition`, `Ink & mindset`).
  - **Exercises & videos:** 8 step-by-step exercises that load straight onto your card & timer, plus free YouTube tutorial channels (*Proko*, *Marco Bucci*, *Alphonso Dunn*, *James Gurney*, *Sinix Design*, *Drawabox*).
  - **Artists:** Historical masters and contemporary artists with `All` / `Historical` / `Current` filters and image-search links.
  - **Supplies & styles:** Minimal *Start with* vs *Upgrade later* supply kits for every tool, plus interactive style deep-dives across all 10 vibes.
  - **Career & network:** Grounded portfolio, sharing, networking, and sustainability checklists saved privately in `localStorage`.
- **Warm Paper & Studio Night themes** + keyboard shortcuts (`Space`, `←`, `S`, `V`, `F`, `T`, `C`, `?`, `Esc`).

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
