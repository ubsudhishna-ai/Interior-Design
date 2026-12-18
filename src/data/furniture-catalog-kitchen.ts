import type { FurnitureCatalogItem } from './furniture-catalog'

export const kitchenFurniture: FurnitureCatalogItem[] = [
  // Kitchen
  {
    id: 'kitchen-island',
    name: 'Kitchen Island',
    category: 'kitchen',
    subcategory: 'island',
    defaultDimensions: { width: 60, depth: 36, height: 36 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 60, depth: 36, height: 36 } },
      { id: 'large', name: 'Large with Seating', dimensions: { width: 84, depth: 42, height: 36 } },
      { id: 'mobile', name: 'Mobile Cart', dimensions: { width: 36, depth: 24, height: 36 } },
      { id: 'prep', name: 'Prep Station', dimensions: { width: 48, depth: 30, height: 36 } },
    ],
    tags: ['kitchen'],
    typicalRoomTypes: ['kitchen'],
    priceRange: 'premium',
  },
  {
    id: 'bar-stool',
    name: 'Bar Stool',
    category: 'kitchen',
    subcategory: 'seating',
    defaultDimensions: { width: 18, depth: 18, height: 30 },
    variants: [
      { id: 'counter', name: 'Counter Height (24")', dimensions: { width: 18, depth: 18, height: 24 } },
      { id: 'bar', name: 'Bar Height (30")', dimensions: { width: 18, depth: 18, height: 30 } },
      { id: 'adjustable', name: 'Adjustable', dimensions: { width: 18, depth: 18, height: 30 } },
      { id: 'backless', name: 'Backless', dimensions: { width: 16, depth: 16, height: 30 } },
    ],
    tags: ['kitchen', 'dining-room', 'balcony'],
    typicalRoomTypes: ['kitchen', 'dining-room', 'balcony'],
    priceRange: 'economy',
  },
]