import type { FurnitureCatalogItem } from './furniture-catalog'

export const kidsFurniture: FurnitureCatalogItem[] = [
  // Kids Room
  {
    id: 'bunk-bed',
    name: 'Bunk Bed',
    category: 'kids',
    subcategory: 'bed',
    defaultDimensions: { width: 42, depth: 80, height: 65 },
    variants: [
      { id: 'twin-over-twin', name: 'Twin over Twin', dimensions: { width: 42, depth: 80, height: 65 } },
      { id: 'twin-over-full', name: 'Twin over Full', dimensions: { width: 56, depth: 80, height: 65 } },
      { id: 'loft', name: 'Loft Bed', dimensions: { width: 42, depth: 80, height: 72 } },
      { id: 'triple', name: 'Triple Bunk', dimensions: { width: 42, depth: 80, height: 90 } },
    ],
    tags: ['kids-room'],
    typicalRoomTypes: ['kids-room'],
    priceRange: 'mid-range',
  },
  {
    id: 'kids-desk',
    name: 'Kids Desk',
    category: 'kids',
    subcategory: 'desk',
    defaultDimensions: { width: 42, depth: 24, height: 28 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 42, depth: 24, height: 28 } },
      { id: 'adjustable', name: 'Height Adjustable', dimensions: { width: 42, depth: 24, height: 30 } },
      { id: 'with-storage', name: 'With Storage', dimensions: { width: 48, depth: 24, height: 30 } },
    ],
    tags: ['kids-room', 'study'],
    typicalRoomTypes: ['kids-room', 'study'],
    priceRange: 'economy',
  },
  {
    id: 'toy-storage',
    name: 'Toy Storage',
    category: 'kids',
    subcategory: 'storage',
    defaultDimensions: { width: 36, depth: 16, height: 30 },
    variants: [
      { id: 'cubby', name: 'Cubby Unit', dimensions: { width: 36, depth: 16, height: 30 } },
      { id: 'bin', name: 'Bin Organizer', dimensions: { width: 30, depth: 14, height: 32 } },
      { id: 'chest', name: 'Toy Chest', dimensions: { width: 36, depth: 18, height: 20 } },
    ],
    tags: ['kids-room'],
    typicalRoomTypes: ['kids-room'],
    priceRange: 'economy',
  },
]