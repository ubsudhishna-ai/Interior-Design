import type { FurnitureCatalogItem } from './furniture-catalog'

export const bathroomFurniture: FurnitureCatalogItem[] = [
  // Bathroom
  {
    id: 'vanity',
    name: 'Bathroom Vanity',
    category: 'bathroom',
    subcategory: 'vanity',
    defaultDimensions: { width: 36, depth: 21, height: 34 },
    variants: [
      { id: 'single-24', name: '24" Single', dimensions: { width: 24, depth: 21, height: 34 } },
      { id: 'single-30', name: '30" Single', dimensions: { width: 30, depth: 21, height: 34 } },
      { id: 'single-36', name: '36" Single', dimensions: { width: 36, depth: 21, height: 34 } },
      { id: 'double-60', name: '60" Double', dimensions: { width: 60, depth: 21, height: 34 } },
      { id: 'double-72', name: '72" Double', dimensions: { width: 72, depth: 21, height: 34 } },
      { id: 'floating', name: 'Floating', dimensions: { width: 36, depth: 18, height: 24 } },
    ],
    tags: ['bathroom'],
    typicalRoomTypes: ['bathroom'],
    priceRange: 'mid-range',
  },
  {
    id: 'bathroom-cabinet',
    name: 'Bathroom Cabinet',
    category: 'bathroom',
    subcategory: 'storage',
    defaultDimensions: { width: 24, depth: 8, height: 72 },
    variants: [
      { id: 'tall', name: 'Tall Cabinet', dimensions: { width: 24, depth: 8, height: 72 } },
      { id: 'over-toilet', name: 'Over-Toilet', dimensions: { width: 24, depth: 8, height: 68 } },
      { id: 'wall', name: 'Wall Cabinet', dimensions: { width: 30, depth: 6, height: 24 } },
    ],
    tags: ['bathroom'],
    typicalRoomTypes: ['bathroom'],
    priceRange: 'economy',
  },
]