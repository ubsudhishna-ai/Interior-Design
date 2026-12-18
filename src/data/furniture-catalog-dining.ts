import type { FurnitureCatalogItem } from './furniture-catalog'

export const diningFurniture: FurnitureCatalogItem[] = [
  // Dining
  {
    id: 'dining-table-rect',
    name: 'Rectangular Dining Table',
    category: 'dining',
    subcategory: 'table',
    defaultDimensions: { width: 72, depth: 40, height: 30 },
    variants: [
      { id: '4-seater', name: '4-Seater', dimensions: { width: 48, depth: 36, height: 30 } },
      { id: '6-seater', name: '6-Seater', dimensions: { width: 72, depth: 40, height: 30 } },
      { id: '8-seater', name: '8-Seater', dimensions: { width: 96, depth: 44, height: 30 } },
      { id: '10-seater', name: '10-Seater', dimensions: { width: 120, depth: 48, height: 30 } },
      { id: 'extendable', name: 'Extendable', dimensions: { width: 72, depth: 40, height: 30 } },
    ],
    tags: ['dining-room', 'kitchen', 'living-room'],
    typicalRoomTypes: ['dining-room', 'kitchen', 'living-room'],
    priceRange: 'mid-range',
  },
  {
    id: 'dining-table-round',
    name: 'Round Dining Table',
    category: 'dining',
    subcategory: 'table',
    defaultDimensions: { width: 48, depth: 48, height: 30 },
    variants: [
      { id: '4-seater', name: '4-Seater', dimensions: { width: 42, depth: 42, height: 30 } },
      { id: '5-seater', name: '5-Seater', dimensions: { width: 48, depth: 48, height: 30 } },
      { id: '6-seater', name: '6-Seater', dimensions: { width: 60, depth: 60, height: 30 } },
    ],
    tags: ['dining-room', 'kitchen', 'balcony'],
    typicalRoomTypes: ['dining-room', 'kitchen', 'balcony'],
    priceRange: 'mid-range',
  },
  {
    id: 'dining-chair',
    name: 'Dining Chair',
    category: 'dining',
    subcategory: 'chair',
    defaultDimensions: { width: 18, depth: 22, height: 36 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 18, depth: 22, height: 36 } },
      { id: 'armchair', name: 'Arm Chair', dimensions: { width: 22, depth: 24, height: 38 } },
      { id: 'upholstered', name: 'Upholstered', dimensions: { width: 20, depth: 23, height: 37 } },
      { id: 'bench', name: 'Bench (2-seater)', dimensions: { width: 44, depth: 18, height: 36 } },
    ],
    tags: ['dining-room', 'kitchen'],
    typicalRoomTypes: ['dining-room', 'kitchen'],
    priceRange: 'economy',
  },
  {
    id: 'sideboard',
    name: 'Sideboard / Buffet',
    category: 'dining',
    subcategory: 'storage',
    defaultDimensions: { width: 60, depth: 18, height: 34 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 60, depth: 18, height: 34 } },
      { id: 'narrow', name: 'Narrow', dimensions: { width: 48, depth: 16, height: 36 } },
      { id: 'wide', name: 'Wide', dimensions: { width: 72, depth: 20, height: 34 } },
    ],
    tags: ['dining-room', 'living-room'],
    typicalRoomTypes: ['dining-room', 'living-room'],
    priceRange: 'mid-range',
  },
]