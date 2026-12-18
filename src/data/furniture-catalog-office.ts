import type { FurnitureCatalogItem } from './furniture-catalog'

export const officeFurniture: FurnitureCatalogItem[] = [
  // Home Office / Study
  {
    id: 'desk',
    name: 'Desk',
    category: 'office',
    subcategory: 'desk',
    defaultDimensions: { width: 60, depth: 30, height: 30 },
    variants: [
      { id: 'standard', name: 'Standard', dimensions: { width: 60, depth: 30, height: 30 } },
      { id: 'compact', name: 'Compact', dimensions: { width: 48, depth: 24, height: 30 } },
      { id: 'l-shape', name: 'L-Shape', dimensions: { width: 72, depth: 72, height: 30 } },
      { id: 'standing', name: 'Standing Desk', dimensions: { width: 60, depth: 30, height: 48 } },
      { id: 'wall-mounted', name: 'Wall-Mounted', dimensions: { width: 48, depth: 20, height: 30 } },
    ],
    tags: ['home-office', 'study', 'bedroom'],
    typicalRoomTypes: ['home-office', 'study', 'bedroom'],
    priceRange: 'mid-range',
  },
  {
    id: 'office-chair',
    name: 'Office Chair',
    category: 'office',
    subcategory: 'chair',
    defaultDimensions: { width: 26, depth: 26, height: 42 },
    variants: [
      { id: 'ergonomic', name: 'Ergonomic', dimensions: { width: 26, depth: 26, height: 42 } },
      { id: 'task', name: 'Task Chair', dimensions: { width: 24, depth: 24, height: 38 } },
      { id: 'executive', name: 'Executive', dimensions: { width: 28, depth: 28, height: 46 } },
    ],
    tags: ['home-office', 'study'],
    typicalRoomTypes: ['home-office', 'study'],
    priceRange: 'mid-range',
  },
  {
    id: 'filing-cabinet',
    name: 'Filing Cabinet',
    category: 'office',
    subcategory: 'storage',
    defaultDimensions: { width: 18, depth: 26, height: 28 },
    variants: [
      { id: '2-drawer', name: '2-Drawer', dimensions: { width: 18, depth: 26, height: 28 } },
      { id: '3-drawer', name: '3-Drawer', dimensions: { width: 18, depth: 26, height: 40 } },
      { id: '4-drawer', name: '4-Drawer', dimensions: { width: 18, depth: 26, height: 52 } },
      { id: 'mobile', name: 'Mobile Pedestal', dimensions: { width: 15, depth: 22, height: 26 } },
    ],
    tags: ['home-office', 'study'],
    typicalRoomTypes: ['home-office', 'study'],
    priceRange: 'economy',
  },
  {
    id: 'monitor-arm',
    name: 'Monitor Arm',
    category: 'office',
    subcategory: 'accessory',
    defaultDimensions: { width: 4, depth: 4, height: 20 },
    variants: [
      { id: 'single', name: 'Single Arm', dimensions: { width: 4, depth: 4, height: 20 } },
      { id: 'dual', name: 'Dual Arm', dimensions: { width: 8, depth: 4, height: 20 } },
    ],
    tags: ['home-office', 'study'],
    typicalRoomTypes: ['home-office', 'study'],
    priceRange: 'economy',
  },
]