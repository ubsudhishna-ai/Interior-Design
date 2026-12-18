export { furnitureCatalog, getCatalogItem, getItemsByCategory, getItemsByRoomType, getItemsByPriceRange } from './furniture-catalog'
export { bedroomFurniture } from './furniture-catalog-bedroom'
export { diningFurniture } from './furniture-catalog-dining'
export { officeFurniture } from './furniture-catalog-office'
export { kitchenFurniture } from './furniture-catalog-kitchen'
export { kidsFurniture } from './furniture-catalog-kids'
export { bathroomFurniture } from './furniture-catalog-bathroom'
export { outdoorFurniture } from './furniture-catalog-outdoor'
export { decorFurniture } from './furniture-catalog-decor'
export type { FurnitureCatalogItem, FurnitureVariant } from './furniture-catalog'

import { furnitureCatalog } from './furniture-catalog'
import { bedroomFurniture } from './furniture-catalog-bedroom'
import { diningFurniture } from './furniture-catalog-dining'
import { officeFurniture } from './furniture-catalog-office'
import { kitchenFurniture } from './furniture-catalog-kitchen'
import { kidsFurniture } from './furniture-catalog-kids'
import { bathroomFurniture } from './furniture-catalog-bathroom'
import { outdoorFurniture } from './furniture-catalog-outdoor'
import { decorFurniture } from './furniture-catalog-decor'

export const allFurnitureCatalog = [
  ...furnitureCatalog,
  ...bedroomFurniture,
  ...diningFurniture,
  ...officeFurniture,
  ...kitchenFurniture,
  ...kidsFurniture,
  ...bathroomFurniture,
  ...outdoorFurniture,
  ...decorFurniture,
]

export function getAllCatalogItems() {
  return allFurnitureCatalog
}

export function getCatalogItemById(id: string) {
  return allFurnitureCatalog.find(item => item.id === id)
}

export function getCatalogItemsByRoomType(roomType: string) {
  return allFurnitureCatalog.filter(item => item.typicalRoomTypes.includes(roomType))
}

export function getCatalogItemsByCategory(category: string) {
  return allFurnitureCatalog.filter(item => item.category === category)
}