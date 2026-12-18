# Interior-Design
It helps you design interior of the house 
# RoomCraft AI

**An interactive AI-assisted house interior design and spatial planning studio.**  
Upload room photos, configure real-world dimensions, specify furniture requirements, and generate an ergonomic placement plan paired with an interactive 2D floor plan canvas.

---

## Current Features

- **Room projects:** Start with a built-in room preset or create a blank project. Room dimensions, doors, windows, and reference photos are saved with the project.
- **Interactive floor plan:** Add furniture from the catalog, drag it around the plan, rotate it, lock it, or remove it.
- **Layout generation:** Generate a starting arrangement and see a placement score and warnings for boundaries, overlaps, doors, and windows.
- **Design palette:** Review and copy suggested color swatches for the selected style.
- **Exports:** Download the floor plan as a PNG or save the complete project as JSON.
- **Local persistence:** Projects are stored as JSON files in `data/projects`.

The current planner uses a deterministic mock adapter. Uploaded photos are stored as references; they are not yet analyzed by a live vision model. The local JSON store is intended for development and single-instance use, not serverless or multi-instance production hosting.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router) + TypeScript
- **Styling & Motion:** Tailwind CSS, [Framer Motion](https://framer.com), Lucide Icons
- **Validation & Solver:** Zod schema validation + deterministic spatial boundary and clearance checks
- **AI Layer:** Deterministic mock adapter (no external AI key required)
- **Storage:** Local file-backed JSON persistence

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

### Deploy to Render

Create a Blueprint in Render from this repository and select `render.yaml`. The Blueprint builds and starts the Next.js app and provisions a persistent disk for saved projects and uploaded photos. Render's persistent disks require a paid web service plan.

For other Node.js hosts with a persistent, writable filesystem, install Node.js 18.17 or newer and run:

```bash
npm ci
npm run build
npm run start
```

The app listens on port `3000` by default. Set `ROOMCRAFT_DATA_DIR` and `ROOMCRAFT_UPLOAD_DIR` to persistent locations if your host does not preserve the app filesystem. Serverless or ephemeral filesystems will lose projects and photos; use a hosted database and object store before deploying to those platforms.

---

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── api/                 # Project persistence, generation & photo uploads
│   │   ├── studio/page.tsx      # Interactive design workspace
│   │   ├── page.tsx             # Landing page
│   │   └── globals.css
│   ├── data/                    # Room presets and furniture catalogs
│   ├── lib/
│   │   ├── ai/                  # Deterministic mock layout adapter
│   │   ├── schemas/             # Zod schemas for projects and layout data
│   │   ├── solver/              # Layout boundaries and clearance checks
│   │   └── storage/             # Local JSON project persistence
│   └── types/domain.ts          # Shared application types
└── public/uploads/              # Local storage for uploaded room photos
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the built production server |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run typecheck` | Runs TypeScript compiler checks |

---

## Roadmap

- [ ] Live photo analysis, spatial photo tags, and before/after concept comparisons
- [ ] Expanded design briefs with lighting, materials, and printable PDF export
- [ ] Isometric 3D room walkthrough view synced with 2D floor plan coordinates
- [ ] Real-time furniture catalog links & automated bill-of-materials (BOM) estimator
- [ ] Multi-room floor plan linking for full-apartment layouts
- [ ] Cloud storage adapter (S3 / Cloudflare R2) for hosted deployments

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
