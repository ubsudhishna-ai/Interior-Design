import type {
  Point,
  Dimensions,
  RoomDimensions,
  FurnitureItem,
  WallOpening,
  FixedColumn,
  SolverConfig,
  SolverResult,
  SolverViolation,
  UnitSystem,
} from '@/types/domain'

const INCHES_PER_FOOT = 12
const CM_PER_METER = 100

export function convertToInches(value: number, unit: UnitSystem): number {
  return unit === 'imperial' ? value * INCHES_PER_FOOT : value * CM_PER_METER / 2.54
}

export function convertFromInches(value: number, unit: UnitSystem): number {
  return unit === 'imperial' ? value / INCHES_PER_FOOT : value * 2.54 / CM_PER_METER
}

function configDistanceToInches(value: number, unit: UnitSystem): number {
  return unit === 'imperial' ? value : value / 2.54
}

export function getRoomBounds(room: RoomDimensions, _config: SolverConfig): { width: number; height: number } {
  const widthInches = convertToInches(room.width, room.unit)
  const lengthInches = convertToInches(room.length, room.unit)
  return { width: widthInches, height: lengthInches }
}

export function getItemBounds(item: FurnitureItem, _config: SolverConfig): { x: number; y: number; width: number; height: number } {
  const w = item.dimensions.width
  const d = item.dimensions.depth
  const rotation = item.rotation % 360
  
  let width = w
  let height = d
  if (rotation === 90 || rotation === 270) {
    width = d
    height = w
  }
  
  return {
    x: item.position.x,
    y: item.position.y,
    width,
    height,
  }
}

function rectanglesOverlap(
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean {
  return !(
    rect1.x + rect1.width <= rect2.x ||
    rect2.x + rect2.width <= rect1.x ||
    rect1.y + rect1.height <= rect2.y ||
    rect2.y + rect2.height <= rect1.y
  )
}

export function checkOverlap(item1: FurnitureItem, item2: FurnitureItem, config: SolverConfig): boolean {
  const bounds1 = getItemBounds(item1, config)
  const bounds2 = getItemBounds(item2, config)
  return rectanglesOverlap(bounds1, bounds2)
}

export function checkBoundaryViolation(item: FurnitureItem, room: RoomDimensions, config: SolverConfig): SolverViolation[] {
  const violations: SolverViolation[] = []
  const bounds = getItemBounds(item, config)
  const roomBounds = getRoomBounds(room, config)
  const wallHugOffset = configDistanceToInches(config.wallHugOffset, config.unit)
  
  if (bounds.x < wallHugOffset) {
    violations.push({ type: 'boundary', itemId: item.id, severity: 'error', message: `${item.name} extends beyond west wall` })
  }
  if (bounds.y < wallHugOffset) {
    violations.push({ type: 'boundary', itemId: item.id, severity: 'error', message: `${item.name} extends beyond north wall` })
  }
  if (bounds.x + bounds.width > roomBounds.width - wallHugOffset) {
    violations.push({ type: 'boundary', itemId: item.id, severity: 'error', message: `${item.name} extends beyond east wall` })
  }
  if (bounds.y + bounds.height > roomBounds.height - wallHugOffset) {
    violations.push({ type: 'boundary', itemId: item.id, severity: 'error', message: `${item.name} extends beyond south wall` })
  }
  return violations
}

function getDoorCenter(opening: WallOpening, room: RoomDimensions, config: SolverConfig): Point {
  const roomWidth = convertToInches(room.width, config.unit)
  const roomLength = convertToInches(room.length, config.unit)
  let x = 0, y = 0
  switch (opening.wall) {
    case 'north': x = opening.position * roomWidth; y = 0; break
    case 'south': x = opening.position * roomWidth; y = roomLength; break
    case 'east': x = roomWidth; y = opening.position * roomLength; break
    case 'west': x = 0; y = opening.position * roomLength; break
  }
  return { x, y }
}

export function checkDoorSwingViolation(item: FurnitureItem, room: RoomDimensions, config: SolverConfig): SolverViolation[] {
  const violations: SolverViolation[] = []
  const doorSwingClearance = configDistanceToInches(config.doorSwingClearance, config.unit)
  const bounds = getItemBounds(item, config)
  
  for (const opening of room.wallOpenings) {
    if (opening.type !== 'door') continue
    const doorCenter = getDoorCenter(opening, room, config)
    const doorWidth = opening.width
    const swingDepth = doorSwingClearance
    let swingZone: { x: number; y: number; width: number; height: number } | null = null
    
    switch (opening.wall) {
      case 'north': swingZone = { x: doorCenter.x - doorWidth / 2, y: doorCenter.y, width: doorWidth, height: swingDepth }; break
      case 'south': swingZone = { x: doorCenter.x - doorWidth / 2, y: doorCenter.y - swingDepth, width: doorWidth, height: swingDepth }; break
      case 'east': swingZone = { x: doorCenter.x - swingDepth, y: doorCenter.y - doorWidth / 2, width: swingDepth, height: doorWidth }; break
      case 'west': swingZone = { x: doorCenter.x, y: doorCenter.y - doorWidth / 2, width: swingDepth, height: doorWidth }; break
    }
    if (swingZone && rectanglesOverlap(bounds, swingZone)) {
      violations.push({ type: 'door-swing', itemId: item.id, severity: 'error', message: `${item.name} blocks door swing on ${opening.wall} wall` })
    }
  }
  return violations
}

export function checkWindowBlockViolation(item: FurnitureItem, room: RoomDimensions, config: SolverConfig): SolverViolation[] {
  const violations: SolverViolation[] = []
  const windowClearance = configDistanceToInches(config.windowClearance, config.unit)
  const bounds = getItemBounds(item, config)
  
  for (const opening of room.wallOpenings) {
    if (opening.type !== 'window') continue
    const windowCenter = getDoorCenter(opening, room, config)
    const windowWidth = opening.width
    let windowZone: { x: number; y: number; width: number; height: number } | null = null
    
    switch (opening.wall) {
      case 'north': windowZone = { x: windowCenter.x - windowWidth / 2 - windowClearance, y: windowCenter.y - windowClearance, width: windowWidth + 2 * windowClearance, height: windowClearance }; break
      case 'south': windowZone = { x: windowCenter.x - windowWidth / 2 - windowClearance, y: windowCenter.y, width: windowWidth + 2 * windowClearance, height: windowClearance }; break
      case 'east': windowZone = { x: windowCenter.x, y: windowCenter.y - windowWidth / 2 - windowClearance, width: windowClearance, height: windowWidth + 2 * windowClearance }; break
      case 'west': windowZone = { x: windowCenter.x - windowClearance, y: windowCenter.y - windowWidth / 2 - windowClearance, width: windowClearance, height: windowWidth + 2 * windowClearance }; break
    }
    if (windowZone && rectanglesOverlap(bounds, windowZone)) {
      violations.push({ type: 'window-block', itemId: item.id, severity: 'warning', message: `${item.name} blocks window on ${opening.wall} wall` })
    }
  }
  return violations
}

export function checkClearanceViolation(item1: FurnitureItem, item2: FurnitureItem, config: SolverConfig): SolverViolation[] {
  const violations: SolverViolation[] = []
  const minClearance = configDistanceToInches(config.minClearance, config.unit)
  const bounds1 = getItemBounds(item1, config)
  const bounds2 = getItemBounds(item2, config)
  const dx = Math.max(0, Math.max(bounds1.x, bounds2.x) - Math.min(bounds1.x + bounds1.width, bounds2.x + bounds2.width))
  const dy = Math.max(0, Math.max(bounds1.y, bounds2.y) - Math.min(bounds1.y + bounds1.height, bounds2.y + bounds2.height))
  const distance = Math.sqrt(dx * dx + dy * dy)
  if (distance < minClearance && distance > 0) {
    violations.push({ type: 'clearance', itemId: item1.id, severity: distance < minClearance * 0.5 ? 'error' : 'warning', message: `${item1.name} has insufficient clearance from ${item2.name} (${Math.round(distance)} in)` })
  }
  return violations
}

export function validateLayout(
  items: FurnitureItem[],
  room: RoomDimensions,
  config: SolverConfig,
  lockedItemIds: string[] = []
): SolverResult {
  const violations: SolverViolation[] = []
  const movableItems = items.filter(item => !lockedItemIds.includes(item.id))
  const lockedItems = items.filter(item => lockedItemIds.includes(item.id))
  const allItems = [...lockedItems, ...movableItems]
  
  for (let itemIndex = 0; itemIndex < allItems.length; itemIndex += 1) {
    const item = allItems[itemIndex]
    violations.push(...checkBoundaryViolation(item, room, config))
    violations.push(...checkDoorSwingViolation(item, room, config))
    violations.push(...checkWindowBlockViolation(item, room, config))
    
    for (let otherIndex = itemIndex + 1; otherIndex < allItems.length; otherIndex += 1) {
      const otherItem = allItems[otherIndex]
      if (checkOverlap(item, otherItem, config)) {
        violations.push({ type: 'overlap', itemId: item.id, severity: 'error', message: `${item.name} overlaps with ${otherItem.name}` })
      } else {
        violations.push(...checkClearanceViolation(item, otherItem, config))
      }
    }
    
    for (const column of room.fixedColumns) {
      const colX = column.position.x
      const colY = column.position.y
      const colRadius = column.diameter / 2
      const bounds = getItemBounds(item, config)
      const closestX = Math.max(bounds.x, Math.min(colX, bounds.x + bounds.width))
      const closestY = Math.max(bounds.y, Math.min(colY, bounds.y + bounds.height))
      const distance = Math.sqrt((colX - closestX) ** 2 + (colY - closestY) ** 2)
      if (distance < colRadius + configDistanceToInches(config.minClearance, config.unit)) {
        violations.push({ type: 'boundary', itemId: item.id, severity: 'error', message: `${item.name} too close to structural column` })
      }
    }
  }
  
  const errorCount = violations.filter(v => v.severity === 'error').length
  const warningCount = violations.filter(v => v.severity === 'warning').length
  const score = Math.max(0, 100 - errorCount * 15 - warningCount * 5)
  
  return { items, score, violations }
}

export function snapToGrid(position: Point, gridSize: number): Point {
  return { x: Math.round(position.x / gridSize) * gridSize, y: Math.round(position.y / gridSize) * gridSize }
}

export function snapToWall(position: Point, room: RoomDimensions, config: SolverConfig, itemDimensions: Dimensions): Point {
  const roomBounds = getRoomBounds(room, config)
  const roomWidth = roomBounds.width
  const roomLength = roomBounds.height
  const itemWidth = itemDimensions.width
  const itemDepth = itemDimensions.depth
  const wallHugOffset = configDistanceToInches(config.wallHugOffset, config.unit)
  const snapThreshold = 12
  
  let x = position.x
  let y = position.y
  
  if (Math.abs(x - wallHugOffset) < snapThreshold) x = wallHugOffset
  if (Math.abs(x + itemWidth - (roomWidth - wallHugOffset)) < snapThreshold) x = roomWidth - wallHugOffset - itemWidth
  if (Math.abs(y - wallHugOffset) < snapThreshold) y = wallHugOffset
  if (Math.abs(y + itemDepth - (roomLength - wallHugOffset)) < snapThreshold) y = roomLength - wallHugOffset - itemDepth
  
  return { x, y }
}

export function generateInitialLayout(
  room: RoomDimensions,
  requirements: { mustHaveItems: Array<{ catalogId: string; quantity: number }> },
  catalog: Array<{ id: string; name: string; category: string; defaultDimensions: Dimensions }>,
  config: SolverConfig
): FurnitureItem[] {
  const items: FurnitureItem[] = []
  const roomBounds = getRoomBounds(room, config)
  const wallHugOffset = configDistanceToInches(config.wallHugOffset, config.unit)
  const minClearance = configDistanceToInches(config.minClearance, config.unit)
  
  let currentY = wallHugOffset
  let currentX = wallHugOffset
  let rowHeight = 0
  
  for (const req of requirements.mustHaveItems) {
    const catalogItem = catalog.find(c => c.id === req.catalogId)
    if (!catalogItem) continue
    
    const dims = catalogItem.defaultDimensions
    const itemWidth = dims.width
    const itemDepth = dims.depth
    
    for (let i = 0; i < req.quantity; i++) {
      if (currentX + itemWidth > roomBounds.width - wallHugOffset && currentX > wallHugOffset) {
        currentX = wallHugOffset
        currentY += rowHeight + minClearance
        rowHeight = 0
      }
      
      let position = { x: currentX, y: currentY }
      position = snapToWall(position, room, config, dims)
      position = snapToGrid(position, configDistanceToInches(config.gridSize, config.unit))
      position = {
        x: Math.max(wallHugOffset, Math.min(position.x, roomBounds.width - wallHugOffset - itemWidth)),
        y: Math.max(wallHugOffset, Math.min(position.y, roomBounds.height - wallHugOffset - itemDepth)),
      }
      
      items.push({
        id: crypto.randomUUID(),
        catalogId: req.catalogId,
        name: catalogItem.name,
        category: catalogItem.category,
        dimensions: dims,
        position,
        rotation: 0,
        locked: false,
      })
      
      currentX += itemWidth + minClearance
      rowHeight = Math.max(rowHeight, itemDepth)
    }
  }
  
  return items
}