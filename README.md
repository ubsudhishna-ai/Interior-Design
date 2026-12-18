# Interior-Design
It helps you design interior of the house 
# RoomCraft AI

**An interactive AI-assisted house interior design and spatial planning studio.**  
Upload room photos, configure real-world dimensions, specify furniture requirements, and generate an ergonomic placement plan paired with an interactive 2D floor plan canvas.

---

## Key Features

### Interactive Split-Screen Studio
- **Guided Room Configurator:** Step-by-step setup covering room type, multi-photo uploads with spatial tags (e.g., *North Window*, *Main Door*), budget tier, aesthetic styles, and optional Vastu/clearance rules.
- **Live Dimension Wireframe:** Real-time room preview that updates as you enter length, width, ceiling height (`ft/in` or `m/cm`), and place doors or windows on specific walls.
- **Instant Demo Presets:** Preloaded rooms (*12×14 ft Warm Master Bedroom*, *10×12 ft Compact Home Office*, *16×18 ft Open Living & Dining*) to test the canvas immediately.

### Interactive 2D Floor Plan Canvas
- **Tactile Manipulation:** Drag, rotate (`15°` / `90°`), snap-to-wall, pan, and zoom furniture blocks directly on a scaled blueprint grid.
- **Real-Time Clearance Halos:** Visual walkway and collision feedback (`Green` ≥ 30 in optimal clearance, `Amber` tight fit, `Red` overlap or door-swing obstruction).
- **Lock & Re-Optimize:** Pin key pieces in place and re-run the layout solver around locked items.
- **Before & After Comparison:** Interactive slider comparing uploaded room photos with styled concept renders.

### Editorial Design Brief & Export
- **Zoning & Traffic Flow:** Item-by-item placement rationale, orientation notes, and movement path overlays.
- **Color, Lighting & Materials:** Click-to-copy hex color palettes, ambient/task/accent lighting layers, and material pairings.
- **One-Click Exports:** Download high-resolution `PNG` floor plans, printable design briefs, or portable `JSON` project files.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router) + TypeScript
- **Styling & Motion:** Tailwind CSS, [Framer Motion](https://framer.com), Lucide Icons
- **Validation & Solver:** Zod schema validation + deterministic spatial boundary & clearance solver
- **AI Layer:** Provider-agnostic multimodal vision/LLM service with zero-key fallback mode
- **Storage:** Local file-backed JSON / SQLite persistence

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com<your-username>/roomcraft-ai.git
cd roomcraft-ai
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables (Optional)
Create a `.env.local` file in the root directory. The app works out of the box using the built-in smart fallback solver if no API key is set.

```env
# Optional: Enable live multimodal room photo analysis & AI design generation
OPENAI_API_KEY=your_api_key_here
# Or configure your preferred vision/LLM provider endpoint
AI_PROVIDER=mock # options: mock | openai | anthropic | gemini
```

### 4. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to launch the studio.

---

## Project Structure

```text
├── src/
│   ├── app/
│   │   ├── api/projects/        # CRUD & layout generation endpoints
│   │   ├── studio/              # Split-screen interactive design workspace
│   │   └── page.tsx             # Landing & preset room launcher
│   ├── components/
│   │   ├── canvas/              # Interactive 2D floor plan, clearance halos & rulers
│   │   ├── configurator/        # Multi-step room, photo & dimension inputs
│   │   └── brief/               # Zoning, palette, lighting & export tabs
│   ├── lib/
│   │   ├── solver/              # Deterministic boundary clamping & collision engine
│   │   ├── ai/                  # Provider-agnostic multimodal adapter & mock fallback
│   │   └── schemas/             # Zod schemas for rooms, items & layout coordinates
│   └── data/                    # Built-in room presets & furniture dimension catalog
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

- [ ] Isometric 3D room walkthrough view synced with 2D floor plan coordinates
- [ ] Real-time furniture catalog links & automated bill-of-materials (BOM) estimator
- [ ] Multi-room floor plan linking for full-apartment layouts
- [ ] Cloud storage adapter (S3 / Cloudflare R2) for hosted deployments

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
