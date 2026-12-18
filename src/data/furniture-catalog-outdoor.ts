import type { FurnitureCatalogItem } from './furniture-catalog'

export const outdoorFurniture: FurnitureCatalogItem[] = [
  // Outdoor / Balcony
  {
    id: 'outdoor-sofa',
    name: 'Outdoor Sofa',
    category: 'outdoor',
    subcategory: 'seating',
    defaultDimensions: { width: 72, depth: 34, height: 32 },
    variants: [
      { id: '2-seater', name: '2-Seater', dimensions: { width: 54, depth: 34, height: 32 } },
      { id: '3-seater', name: '3-Seater', dimensions: { width: 72, depth: 34, height: 32 } },
      { id: 'sectional', name: 'Sectional', dimensions: { width: 96, depth: 84, height: 32 } },
      { id: 'chaise', name: 'Chaise Lounge', dimensions: { width: 30, depth: 78, height: 34 } },
    ],
    tags: ['balcony', 'patio'],
    typicalRoomTypes: ['balcony'],
    priceRange: 'premium',
  },
  {
    id: 'bistro-set',
    name: 'Bistro Set',
    category: 'outdoor',
    subcategory: 'dining',
    defaultDimensions: { width: 28, depth: 28, height: 28 },
    variants: [
      { id: '2-chair', name: 'Table + 2 Chairs', dimensions: { width: 28, depth: 28, height: 28 } },
      { id: '4-chair', name: 'Table + 4 Chairs', dimensions: { width: 36, depth: 36, height: 28 } },
    ],
    tags: ['balcony', 'patio'],
    typicalRoomTypes: ['balcony'],
    priceRange: 'economy',
  },
  {
    id: 'planter',
    name: 'Large Planter',
    category: 'outdoor',
    subcategory: 'decor',
    defaultDimensions: { width: 24, depth: 24, height: 24 },
    variants: [
      { id: 'square', name: 'Square', dimensions: { width: 24, depth: 24, height: 24 } },
      { id: 'rectangular', name: 'Rectangular', dimensions: { width: 36, depth: 16, height: 24 } },
      { id: 'round', name: 'Round', dimensions: { width: 24, depth: 24, height: 24 } },
      { id: 'tall', name: 'Tall', dimensions: { width: 18, depth: 18, height: 36 } },
    ],
    tags: ['balcony', 'patio', 'living-room'],
    typicalRoomTypes: ['balcony', 'living-room'],
    priceRange: 'economy',
  },
]