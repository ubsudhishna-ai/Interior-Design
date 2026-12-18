import type { Dimensions } from '@/types/domain'

export interface FurnitureCatalogItem {
  id: string
  name: string
  category: string
  subcategory?: string
  defaultDimensions: Dimensions
  variants: FurnitureVariant[]
  tags: string[]
  typicalRoomTypes: string[]
  priceRange: 'economy' | 'mid-range' | 'premium' | 'luxury'
}

export interface FurnitureVariant {
  id: string
  name: string
  dimensions: Dimensions
  description?: string
}

export const furnitureCatalog: FurnitureCatalogItem[] = [
  // Living Room
  {
    id: 'sofa-3seater',
    name: '3-Seater Sofa',
    category: 'seating',
    subcategory: 'sofa',
    defaultDimensions: { width: 84, depth: 38, height: 34 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 84, depth: 38, height: 34 } },
      { id: 'compact', name: 'Compact', dimensions: { width: 72, depth: 36, height: 34 } },
      { id: 'large', name: 'Large', dimensions: { width: 96, depth: 40, height: 36 } },
      { id: 'sectional-l', name: 'L-Sectional', dimensions: { width: 108, depth: 84, height: 34 } },
    ],
    tags: ['living-room', 'family-room'],
    typicalRoomTypes: ['living-room', 'family-room'],
    priceRange: 'mid-range',
  },
  {
    id: 'sofa-2seater',
    name: '2-Seater Loveseat',
    category: 'seating',
    subcategory: 'sofa',
    defaultDimensions: { width: 58, depth: 36, height: 34 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 58, depth: 36, height: 34 } },
      { id: 'compact', name: 'Compact', dimensions: { width: 50, depth: 34, height: 34 } },
    ],
    tags: ['living-room', 'bedroom', 'office'],
    typicalRoomTypes: ['living-room', 'bedroom', 'home-office'],
    priceRange: 'mid-range',
  },
  {
    id: 'armchair',
    name: 'Armchair',
    category: 'seating',
    subcategory: 'chair',
    defaultDimensions: { width: 32, depth: 34, height: 36 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 32, depth: 34, height: 36 } },
      { id: 'wingback', name: 'Wingback', dimensions: { width: 34, depth: 36, height: 42 } },
      { id: 'accent', name: 'Accent Chair', dimensions: { width: 28, depth: 30, height: 34 } },
    ],
    tags: ['living-room', 'bedroom', 'study', 'office'],
    typicalRoomTypes: ['living-room', 'bedroom', 'study', 'home-office'],
    priceRange: 'mid-range',
  },
  {
    id: 'coffee-table',
    name: 'Coffee Table',
    category: 'tables',
    subcategory: 'coffee-table',
    defaultDimensions: { width: 48, depth: 28, height: 18 },
    variants: [
      { id: 'rectangular', name: 'Rectangular', dimensions: { width: 48, depth: 28, height: 18 } },
      { id: 'square', name: 'Square', dimensions: { width: 36, depth: 36, height: 18 } },
      { id: 'round', name: 'Round', dimensions: { width: 36, depth: 36, height: 18 } },
      { id: 'oval', name: 'Oval', dimensions: { width: 54, depth: 32, height: 18 } },
      { id: 'nesting', name: 'Nesting Set', dimensions: { width: 24, depth: 24, height: 20 } },
    ],
    tags: ['living-room', 'family-room'],
    typicalRoomTypes: ['living-room', 'family-room'],
    priceRange: 'mid-range',
  },
  {
    id: 'side-table',
    name: 'Side Table',
    category: 'tables',
    subcategory: 'side-table',
    defaultDimensions: { width: 22, depth: 22, height: 24 },
    variants: [
      { id: 'square', name: 'Square', dimensions: { width: 22, depth: 22, height: 24 } },
      { id: 'round', name: 'Round', dimensions: { width: 20, depth: 20, height: 24 } },
      { id: 'rectangular', name: 'Rectangular', dimensions: { width: 28, depth: 18, height: 24 } },
      { id: 'c-table', name: 'C-Table', dimensions: { width: 18, depth: 14, height: 26 } },
    ],
    tags: ['living-room', 'bedroom', 'office'],
    typicalRoomTypes: ['living-room', 'bedroom', 'home-office', 'study'],
    priceRange: 'economy',
  },
  {
    id: 'tv-console',
    name: 'TV Console / Media Unit',
    category: 'storage',
    subcategory: 'media',
    defaultDimensions: { width: 72, depth: 18, height: 24 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 72, depth: 18, height: 24 } },
      { id: 'wide', name: 'Wide', dimensions: { width: 90, depth: 18, height: 24 } },
      { id: 'low', name: 'Low Profile', dimensions: { width: 72, depth: 18, height: 18 } },
      { id: 'with-storage', name: 'With Storage', dimensions: { width: 72, depth: 20, height: 30 } },
    ],
    tags: ['living-room', 'family-room', 'bedroom'],
    typicalRoomTypes: ['living-room', 'family-room', 'bedroom'],
    priceRange: 'mid-range',
  },
  {
    id: 'bookshelf',
    name: 'Bookshelf',
    category: 'storage',
    subcategory: 'shelving',
    defaultDimensions: { width: 36, depth: 14, height: 72 },
    variants: [
      { id: 'tall', name: 'Tall (6ft)', dimensions: { width: 36, depth: 14, height: 72 } },
      { id: 'medium', name: 'Medium (4ft)', dimensions: { width: 36, depth: 14, height: 48 } },
      { id: 'wide', name: 'Wide', dimensions: { width: 48, depth: 14, height: 72 } },
      { id: 'ladder', name: 'Ladder Shelf', dimensions: { width: 24, depth: 16, height: 72 } },
    ],
    tags: ['living-room', 'study', 'office', 'bedroom'],
    typicalRoomTypes: ['living-room', 'study', 'home-office', 'bedroom'],
    priceRange: 'mid-range',
  },
]

export function getCatalogItem(id: string): FurnitureCatalogItem | undefined {
  return furnitureCatalog.find(item => item.id === id)
}

export function getItemsByCategory(category: string): FurnitureCatalogItem[] {
  return furnitureCatalog.filter(item => item.category === category)
}

export function getItemsByRoomType(roomType: string): FurnitureCatalogItem[] {
  return furnitureCatalog.filter(item => item.typicalRoomTypes.includes(roomType))
}

export function getItemsByPriceRange(priceRange: FurnitureCatalogItem['priceRange']): FurnitureCatalogItem[] {
  return furnitureCatalog.filter(item => item.priceRange === priceRange)
}