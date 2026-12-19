import type { AestheticStyle, Dimensions, FurnitureItem, RoomDimensions } from '@/types/domain'
import { getCatalogItemById } from '@/data/catalog'
import { convertToInches } from '@/lib/solver'

export type ProductTier = 'budget' | 'mid-range' | 'luxury'

export interface FurnitureProduct {
  id: string
  name: string
  tier: ProductTier
  dimensions: Dimensions
  priceInr: number
  materials: string[]
  style: AestheticStyle
  whyItFits: string
}

const tierFactors: Array<{ tier: ProductTier; scale: number; priceFactor: number; label: string }> = [
  { tier: 'budget', scale: 0.88, priceFactor: 0.65, label: 'Everyday' },
  { tier: 'mid-range', scale: 1, priceFactor: 1, label: 'Studio' },
  { tier: 'luxury', scale: 1.04, priceFactor: 2.15, label: 'Heirloom' },
]

const categoryPrices: Record<string, number> = {
  bedroom: 52000,
  seating: 42000,
  tables: 18000,
  office: 24000,
  storage: 31000,
  dining: 46000,
  lighting: 14000,
  decor: 9000,
  kitchen: 28000,
  bathroom: 22000,
}

function materialTags(item: FurnitureItem, style: AestheticStyle): string[] {
  const wood = style === 'industrial' ? 'smoked oak' : style === 'warm-indian-contemporary' ? 'teak' : 'white oak'
  const fabric = style === 'japandi' || style === 'scandinavian' ? 'textured linen' : 'performance upholstery'
  if (item.category === 'seating') return [fabric, 'solid ' + wood, 'brushed metal']
  if (item.category === 'bedroom') return ['solid ' + wood, 'linen upholstery', 'low-VOC finish']
  if (item.category === 'office') return [wood + ' veneer', 'powder-coated steel', 'cable-ready']
  if (item.category === 'storage') return ['engineered ' + wood, 'soft-close hardware', 'matte finish']
  return ['solid ' + wood, 'water-based finish', 'rounded edges']
}

function fitsRoom(dimensions: Dimensions, room: RoomDimensions): boolean {
  const roomWidth = convertToInches(room.width, room.unit)
  const roomDepth = convertToInches(room.length, room.unit)
  return (dimensions.width <= roomWidth && dimensions.depth <= roomDepth)
    || (dimensions.depth <= roomWidth && dimensions.width <= roomDepth)
}

export function getFurnitureRecommendations(
  item: FurnitureItem,
  room: RoomDimensions,
  style: AestheticStyle,
): FurnitureProduct[] {
  const baseDimensions = getCatalogItemById(item.catalogId)?.defaultDimensions ?? item.dimensions
  const basePrice = categoryPrices[item.category] ?? 15000
  const maxWidth = convertToInches(room.width, room.unit)
  const maxDepth = convertToInches(room.length, room.unit)

  return tierFactors.map(({ tier, scale, priceFactor, label }) => {
    const dimensions: Dimensions = {
      width: Math.max(12, Math.round(baseDimensions.width * scale)),
      depth: Math.max(12, Math.round(baseDimensions.depth * scale)),
      height: baseDimensions.height,
    }
    return {
      id: `${item.catalogId}-${tier}`,
      name: `${label} ${item.name}`,
      tier,
      dimensions,
      priceInr: Math.round(basePrice * priceFactor / 100) * 100,
      materials: materialTags(item, style),
      style,
      whyItFits: fitsRoom(dimensions, room)
        ? `A ${dimensions.width} × ${dimensions.depth} in footprint fits the ${Math.round(maxWidth)} × ${Math.round(maxDepth)} in room and is finished for ${style.replaceAll('-', ' ')} spaces.`
        : 'This footprint exceeds the room dimensions; choose a smaller option before adding it.',
    }
  })
}
