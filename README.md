# First Mark

A quiet, distraction-free art prompt studio built to help artists beat art block and decision paralysis — one card at a time.

## How Version 1 Works

- **3-step calm setup:**
  1. **Why am I here?** → `Practice a skill` *(warmups, drills)* or `Make a piece` *(a full drawing/painting idea)*
  2. **Energy / Time?** → `10 mins` *(low energy)*, `30 mins`, or `1+ hour`
  3. **Medium / Tools?** → `Pencil & sketchbook`, `Digital`, `Paint / Markers`, or `Whatever's nearby`
- **Only 1 card at a time** — zero endless scrolling.
- **Smart Reroll** — love the subject, hate the style? Tap `↻` on **Subject**, **Style**, **Mini constraint**, or **Palette** to reroll *just that piece* without starting over (or lock any slot while rolling all).
- **Built-in "Just Start" Timer + Mini Constraint** — tool- and time-aware constraints like *"10-minute timer — no erasing"* or *"Use only 2 colors"* paired with a focus-mode timer and soft singing-bowl chime.
- **Your Taste Profile** — save prompts you love to boost those vibes, or skip vibes that don't click so future rolls feel tailored to you (stored privately in `localStorage`, editable anytime under **Taste**).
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

## Push to GitHub & Deploy on Vercel

1. Create an empty repository on GitHub (e.g., `first-mark`).
2. Push this project:
   ```bash
   git remote add origin https://github.com/<your-username>/first-mark.git
   git branch -M main
   git push -u origin main
   ```
3. Import the repo at [vercel.com/new](https://vercel.com/new) — `vercel.json` is already configured (`npm run build` → `dist`).
