import type { RoomProject, FurnitureItem } from '@/types/domain'
import { getCatalogItemById } from './catalog'

function createLayoutItem(
  catalogId: string, name: string, category: string,
  dimensions: { width: number; depth: number; height: number },
  position: { x: number; y: number }, rotation: number, locked: boolean
): FurnitureItem {
  const catalogItem = getCatalogItemById(catalogId)
  return { id: crypto.randomUUID(), catalogId, name, category, dimensions, position, rotation, locked, variant: catalogItem?.variants[0]?.id }
}

export const roomPresets: Omit<RoomProject, 'id' | 'createdAt' | 'updatedAt'>[] = [
  // Bedroom preset
  {
    name: '12×14 ft Warm Master Bedroom',
    roomType: 'bedroom', photos: [],
    dimensions: { length: 14, width: 12, ceilingHeight: 9, unit: 'imperial',
      wallOpenings: [
        { id: 'door-1', type: 'door', wall: 'south', position: 0.3, width: 32, height: 80, swing: 'in' },
        { id: 'window-1', type: 'window', wall: 'north', position: 0.5, width: 48, height: 48 },
        { id: 'window-2', type: 'window', wall: 'east', position: 0.4, width: 36, height: 48 },
      ], fixedColumns: [] },
    requirements: { mustHaveItems: [
        { catalogId: 'bed-king', name: 'King Bed', category: 'bedroom', quantity: 1, priority: 'high' },
        { catalogId: 'nightstand', name: 'Nightstand', category: 'bedroom', quantity: 2, priority: 'high' },
        { catalogId: 'dresser', name: 'Dresser', category: 'bedroom', quantity: 1, priority: 'high' },
        { catalogId: 'wardrobe', name: 'Wardrobe', category: 'bedroom', quantity: 1, priority: 'medium' },
        { catalogId: 'armchair', name: 'Reading Chair', category: 'seating', quantity: 1, priority: 'medium' },
        { catalogId: 'floor-lamp', name: 'Floor Lamp', category: 'lighting', quantity: 1, priority: 'low' },
        { catalogId: 'rug-large', name: 'Area Rug', category: 'decor', quantity: 1, priority: 'low' },
      ], aestheticStyle: 'warm-indian-contemporary', budgetTier: 'premium', vastuEnabled: true, clearanceRules: true,
      colorPalette: { primary: '#8B6914', secondary: '#C86D51', accent: '#D4A574', neutral: '#F1EDE6', background: '#FAF8F5' } },
    layout: [
      createLayoutItem('bed-king', 'King Bed', 'bedroom', { width: 76, depth: 80, height: 48 }, { x: 72, y: 16 }, 0, true),
      createLayoutItem('nightstand', 'Nightstand', 'bedroom', { width: 24, depth: 18, height: 26 }, { x: 46, y: 16 }, 0, true),
      createLayoutItem('nightstand', 'Nightstand', 'bedroom', { width: 24, depth: 18, height: 26 }, { x: 152, y: 16 }, 0, true),
      createLayoutItem('dresser', 'Dresser', 'bedroom', { width: 60, depth: 20, height: 36 }, { x: 210, y: 48 }, 90, true),
      createLayoutItem('wardrobe', 'Wardrobe', 'bedroom', { width: 48, depth: 24, height: 84 }, { x: 0, y: 48 }, 270, true),
      createLayoutItem('armchair', 'Reading Chair', 'seating', { width: 32, depth: 34, height: 36 }, { x: 140, y: 140 }, 225, false),
      createLayoutItem('floor-lamp', 'Floor Lamp', 'lighting', { width: 18, depth: 18, height: 72 }, { x: 170, y: 150 }, 0, false),
      createLayoutItem('rug-large', 'Area Rug (8×10)', 'decor', { width: 96, depth: 120, height: 0.5 }, { x: 48, y: 96 }, 0, false),
    ],
    designBrief: undefined, thumbnailUrl: undefined,
  },
  // Office preset
  {
    name: '10×12 ft Compact Home Office',
    roomType: 'home-office', photos: [],
    dimensions: { length: 12, width: 10, ceilingHeight: 9, unit: 'imperial',
      wallOpenings: [
        { id: 'door-1', type: 'door', wall: 'south', position: 0.5, width: 32, height: 80, swing: 'in' },
        { id: 'window-1', type: 'window', wall: 'north', position: 0.5, width: 48, height: 48 },
      ], fixedColumns: [] },
    requirements: { mustHaveItems: [
        { catalogId: 'desk', name: 'Desk', category: 'office', quantity: 1, priority: 'high' },
        { catalogId: 'office-chair', name: 'Office Chair', category: 'office', quantity: 1, priority: 'high' },
        { catalogId: 'bookshelf', name: 'Bookshelf', category: 'storage', quantity: 1, priority: 'high' },
        { catalogId: 'filing-cabinet', name: 'Filing Cabinet', category: 'office', quantity: 1, priority: 'medium' },
        { catalogId: 'floor-lamp', name: 'Floor Lamp', category: 'lighting', quantity: 1, priority: 'low' },
        { catalogId: 'rug-medium', name: 'Area Rug', category: 'decor', quantity: 1, priority: 'low' },
      ], aestheticStyle: 'minimalist', budgetTier: 'mid-range', vastuEnabled: false, clearanceRules: true,
      colorPalette: { primary: '#1C1B19', secondary: '#5B7A67', accent: '#C86D51', neutral: '#F1EDE6', background: '#FAF8F5' } },
    layout: [
      createLayoutItem('desk', 'Desk', 'office', { width: 60, depth: 30, height: 30 }, { x: 48, y: 8 }, 180, true),
      createLayoutItem('office-chair', 'Office Chair', 'office', { width: 26, depth: 26, height: 42 }, { x: 64, y: 42 }, 0, false),
      createLayoutItem('bookshelf', 'Bookshelf (Tall)', 'storage', { width: 36, depth: 14, height: 72 }, { x: 112, y: 20 }, 90, true),
      createLayoutItem('filing-cabinet', 'Filing Cabinet (3-drawer)', 'office', { width: 18, depth: 26, height: 40 }, { x: 8, y: 20 }, 0, true),
      createLayoutItem('floor-lamp', 'Floor Lamp', 'lighting', { width: 18, depth: 18, height: 72 }, { x: 100, y: 110 }, 0, false),
      createLayoutItem('rug-medium', 'Area Rug (5×8)', 'decor', { width: 60, depth: 96, height: 0.5 }, { x: 24, y: 12 }, 0, false),
    ],
    designBrief: undefined, thumbnailUrl: undefined,
  },
  // Living/Dining preset
  {
    name: '16×18 ft Open Living & Dining',
    roomType: 'living-room', photos: [],
    dimensions: { length: 18, width: 16, ceilingHeight: 10, unit: 'imperial',
      wallOpenings: [
        { id: 'door-1', type: 'door', wall: 'west', position: 0.2, width: 36, height: 84, swing: 'in' },
        { id: 'window-1', type: 'window', wall: 'north', position: 0.3, width: 72, height: 60 },
        { id: 'window-2', type: 'window', wall: 'north', position: 0.7, width: 72, height: 60 },
        { id: 'door-2', type: 'door', wall: 'east', position: 0.5, width: 72, height: 84, swing: 'out' },
      ], fixedColumns: [] },
    requirements: { mustHaveItems: [
        { catalogId: 'sofa-3seater', name: '3-Seater Sofa', category: 'seating', quantity: 1, priority: 'high' },
        { catalogId: 'armchair', name: 'Armchair', category: 'seating', quantity: 2, priority: 'high' },
        { catalogId: 'coffee-table', name: 'Coffee Table', category: 'tables', quantity: 1, priority: 'high' },
        { catalogId: 'side-table', name: 'Side Table', category: 'tables', quantity: 2, priority: 'medium' },
        { catalogId: 'tv-console', name: 'TV Console', category: 'storage', quantity: 1, priority: 'high' },
        { catalogId: 'dining-table-rect', name: 'Dining Table (6-seater)', category: 'dining', quantity: 1, priority: 'high' },
        { catalogId: 'dining-chair', name: 'Dining Chair', category: 'dining', quantity: 6, priority: 'high' },
        { catalogId: 'floor-lamp', name: 'Floor Lamp', category: 'lighting', quantity: 1, priority: 'medium' },
        { catalogId: 'rug-large', name: 'Large Area Rug', category: 'decor', quantity: 1, priority: 'medium' },
        { catalogId: 'planter', name: 'Large Planter', category: 'outdoor', quantity: 2, priority: 'low' },
      ], aestheticStyle: 'modern', budgetTier: 'premium', vastuEnabled: false, clearanceRules: true,
      colorPalette: { primary: '#1C1B19', secondary: '#F1EDE6', accent: '#C86D51', neutral: '#8A847E', background: '#FAF8F5' } },
    layout: [
      createLayoutItem('sofa-3seater', '3-Seater Sofa', 'seating', { width: 84, depth: 38, height: 34 }, { x: 72, y: 170 }, 0, true),
      createLayoutItem('coffee-table', 'Coffee Table', 'tables', { width: 48, depth: 28, height: 18 }, { x: 90, y: 130 }, 0, false),
      createLayoutItem('armchair', 'Armchair', 'seating', { width: 32, depth: 34, height: 36 }, { x: 20, y: 150 }, 0, false),
      createLayoutItem('armchair', 'Armchair', 'seating', { width: 32, depth: 34, height: 36 }, { x: 180, y: 150 }, 0, false),
      createLayoutItem('side-table', 'Side Table', 'tables', { width: 22, depth: 22, height: 24 }, { x: 20, y: 184 }, 0, false),
      createLayoutItem('side-table', 'Side Table', 'tables', { width: 22, depth: 22, height: 24 }, { x: 190, y: 184 }, 0, false),
      createLayoutItem('tv-console', 'TV Console', 'storage', { width: 72, depth: 18, height: 24 }, { x: 84, y: 8 }, 180, true),
      createLayoutItem('rug-large', 'Large Area Rug (9×12)', 'decor', { width: 108, depth: 144, height: 0.5 }, { x: 36, y: 48 }, 0, false),
      createLayoutItem('floor-lamp', 'Floor Lamp', 'lighting', { width: 18, depth: 18, height: 72 }, { x: 10, y: 140 }, 0, false),
      createLayoutItem('dining-table-rect', 'Dining Table (6-seater)', 'dining', { width: 72, depth: 40, height: 30 }, { x: 84, y: 120 }, 0, true),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 84, y: 78 }, 180, false),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 84, y: 162 }, 0, false),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 138, y: 110 }, 90, false),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 138, y: 130 }, 90, false),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 30, y: 110 }, 270, false),
      createLayoutItem('dining-chair', 'Dining Chair', 'dining', { width: 18, depth: 22, height: 36 }, { x: 30, y: 130 }, 270, false),
      createLayoutItem('planter', 'Large Planter (Tall)', 'outdoor', { width: 18, depth: 18, height: 36 }, { x: 190, y: 60 }, 0, false),
      createLayoutItem('planter', 'Large Planter (Tall)', 'outdoor', { width: 18, depth: 18, height: 36 }, { x: 190, y: 100 }, 0, false),
    ],
    designBrief: undefined, thumbnailUrl: undefined,
  },
]

export function getRoomPreset(name: string) { return roomPresets.find(p => p.name === name) }
export function getAllRoomPresets() { return roomPresets }