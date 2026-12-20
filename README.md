# Interior-Design
It helps you design interior of the house 
# RoomCraft AI

**An interactive AI-assisted house interior design and spatial planning studio.**  
Upload room photos, configure real-world dimensions, specify furniture requirements, and generate an ergonomic placement plan with synchronized 2D and 3D room views.

---

## Current Features

- **Room projects:** Start with a built-in room preset or create a blank project. Room dimensions, doors, windows, and reference photos are saved with the project.
- **Interactive floor plan:** Add furniture from the catalog, drag it around the plan, rotate it, lock it, or remove it.
- **Synchronized 3D studio:** Switch between the 2D blueprint, split view, and a procedural Three.js room with orbit, walkthrough, and top-down cameras. Furniture moves and rotations stay in sync between views.
- **Live materials:** Customize wall paint and treatments, flooring and rugs, and furniture wood, upholstery, and hardware finishes. Choices persist in the project.
- **Furniture picks & BOM:** Compare dimensioned budget, mid-range, and luxury reference options; try sizes in the room with boundary, overlap, and clearance checks; track a target budget; export a CSV or printable checklist.
- **Layout generation:** Generate a starting arrangement and see a placement score and warnings for boundaries, overlaps, doors, and windows.
- **Design palette:** Review and copy suggested color swatches for the selected style.
- **Exports:** Download the floor plan as a PNG or save the complete project as JSON.
- **Local persistence:** Projects and photos are stored in the visitor's browser using IndexedDB.

The planner uses a deterministic mock adapter. Furniture prices are indicative estimates, not live retailer listings or inventory. Projects and photos stay in the visitor's browser and do not sync between people or devices. Uploaded photos are not analyzed by a live vision model.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router) + TypeScript
- **Styling & Motion:** Tailwind CSS, [Framer Motion](https://framer.com), Lucide Icons
- **3D Rendering:** Three.js, React Three Fiber, and Drei
- **Validation & Solver:** Zod schema validation + deterministic spatial boundary and clearance checks
- **AI Layer:** Deterministic mock adapter (no external AI key required)
- **Storage:** Browser-local IndexedDB

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/ubsudhishna-ai/Interior-Design.git
cd Interior-Design
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to launch the studio.

### Publish the free website

The GitHub Actions workflow builds and publishes the static site to GitHub Pages whenever changes are pushed to `main`. Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** once in the repository settings. The public URL is:

```text
https://ubsudhishna-ai.github.io/Interior-Design/
```

The studio works without a server; each visitor's rooms and photos stay in that visitor's browser. Clearing browser data removes them.

### Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the static site in `out/` and excludes local uploaded files.

---

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── studio/page.tsx      # Interactive design workspace
│   │   ├── page.tsx             # Landing page
│   │   └── globals.css
│   ├── components/studio/       # Client-only 3D room renderer
│   ├── data/                    # Room presets, furniture catalogs, and product estimates
│   ├── lib/
│   │   ├── ai/                  # Deterministic mock layout adapter
│   │   ├── schemas/             # Zod schemas for projects and layout data
│   │   ├── solver/              # Layout boundaries and clearance checks
│   │   └── storage/             # Browser-local IndexedDB persistence
│   └── types/domain.ts          # Shared application types
└── public/                      # Static assets
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates an optimized production build |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run typecheck` | Runs TypeScript compiler checks |

---

## Roadmap

- [ ] Live photo analysis, spatial photo tags, and before/after concept comparisons
- [ ] Expanded design briefs with lighting, materials, and printable PDF export
- [x] Isometric 3D room view synced with 2D floor plan coordinates
- [x] Dimension-checked furniture recommendations and budget/BOM exports (indicative estimates, no live retailer feed)
- [ ] Multi-room floor plan linking for full-apartment layouts
- [ ] Cloud storage adapter (S3 / Cloudflare R2) for hosted deployments

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
Link URL: http://localhost:3000/Interior-Design/studio/
