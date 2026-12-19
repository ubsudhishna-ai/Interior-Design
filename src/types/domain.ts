export type RoomType =
  | 'living-room'
  | 'bedroom'
  | 'kitchen'
  | 'dining-room'
  | 'home-office'
  | 'study'
  | 'kids-room'
  | 'bathroom'
  | 'balcony'

export type AestheticStyle =
  | 'modern'
  | 'minimalist'
  | 'warm-indian-contemporary'
  | 'scandinavian'
  | 'japandi'
  | 'industrial'

export type UnitSystem = 'imperial' | 'metric'

export interface Point {
  x: number
  y: number
}

export interface Dimensions {
  width: number
  depth: number
  height?: number
}

export interface WallOpening {
  id: string
  type: 'door' | 'window'
  wall: 'north' | 'south' | 'east' | 'west'
  position: number // 0-1 along wall
  width: number
  height?: number
  swing?: 'left' | 'right' | 'in' | 'out' // for doors
}

export interface FixedColumn {
  id: string
  position: Point
  diameter: number
}

export interface RoomDimensions {
  length: number // feet or meters
  width: number
  ceilingHeight: number
  unit: UnitSystem
  wallOpenings: WallOpening[]
  fixedColumns: FixedColumn[]
}

export interface PhotoTag {
  id: string
  label: string
  position?: Point // normalized 0-1 on photo
  color: string
}

export interface UploadedPhoto {
  id: string
  file?: File | null
  previewUrl: string
  name: string
  size: number
  tags: PhotoTag[]
  order: number
}

export interface FurnitureItem {
  id: string
  catalogId: string
  name: string
  category: string
  dimensions: Dimensions
  position: Point
  rotation: number // degrees, multiples of 15
  locked: boolean
  variant?: string
  color?: string
  productId?: string
}

export type WallFinish = 'paint' | 'limewash' | 'brick' | 'fluted-wood'
export type FloorFinish = 'warm-oak' | 'herringbone' | 'vitrified-tile' | 'marble' | 'polished-concrete'
export type RugFinish = 'jute' | 'persian' | 'boucle'
export type WoodTone = 'teak' | 'walnut' | 'ash' | 'white-oak'
export type UpholsteryFinish = 'linen' | 'velvet' | 'boucle' | 'leather'
export type MetalFinish = 'matte-black' | 'brushed-brass' | 'chrome'

export interface FurnitureFinish {
  woodTone: WoodTone
  upholstery: UpholsteryFinish
  metal: MetalFinish
}

export interface RoomFinishes {
  wallColor: string
  wallFinish: WallFinish
  accentWall: boolean
  floorFinish: FloorFinish
  rugFinish: RugFinish
  furniture: Record<string, FurnitureFinish>
}

export interface MustHaveItem {
  catalogId: string
  name: string
  category: string
  quantity: number
  customDimensions?: Dimensions
  priority: 'high' | 'medium' | 'low'
}

export interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  neutral: string
  background: string
}

export interface LightingLayer {
  type: 'ambient' | 'task' | 'accent'
  fixtures: LightingFixture[]
}

export interface LightingFixture {
  id: string
  name: string
  position: Point
  type: string
  colorTemp: number // kelvin
  lumens: number
}

export interface Zone {
  id: string
  name: string
  color: string
  polygon: Point[] // vertices
  items: string[] // furniture item ids
}

export interface TrafficPath {
  id: string
  name: string
  path: Point[]
  width: number
}

export interface PlacementRationale {
  itemId: string
  reason: string
  constraints: string[]
}

export interface RoomRequirements {
  mustHaveItems: MustHaveItem[]
  aestheticStyle: AestheticStyle
  budgetTier: 'economy' | 'mid-range' | 'premium' | 'luxury'
  targetBudget?: number
  vastuEnabled: boolean
  clearanceRules: boolean
  colorPalette?: ColorPalette
}

export interface DesignBrief {
  zoning: Zone[]
  trafficFlow: TrafficPath[]
  colorLightingMaterials: {
    palette: ColorPalette
    lighting: LightingLayer[]
    materials: MaterialPairing[]
  }
  efficiencyBudget: {
    tips: string[]
    alternatives: ItemAlternative[]
  }
  rationales: PlacementRationale[]
}

export interface PhotoAnalysisResult {
  detectedFeatures: Array<{
    type: 'window' | 'door'
    position: Point
    confidence: number
    label: string
  }>
  roomType: RoomType
  lightingConditions: string
  styleHints: string[]
}

export interface AIAnalysisResult {
  suggestedLayout: FurnitureItem[]
  designBrief: DesignBrief
  confidence: number
}

export interface MaterialPairing {
  surface: string
  material: string
  finish: string
  color: string
}

export interface ItemAlternative {
  originalItemId: string
  originalName: string
  alternatives: {
    catalogId: string
    name: string
    dimensions: Dimensions
    priceDelta: number
    spaceSaving: number // percentage
  }[]
}

export interface RoomProject {
  id: string
  name: string
  roomType: RoomType
  createdAt: string
  updatedAt: string
  photos: UploadedPhoto[]
  dimensions: RoomDimensions
  requirements: RoomRequirements
  layout: FurnitureItem[]
  finishes?: RoomFinishes
  designBrief?: DesignBrief
  thumbnailUrl?: string
}

export interface SolverConfig {
  gridSize: number // inches or cm
  minClearance: number // inches or cm
  doorSwingClearance: number
  windowClearance: number
  wallHugOffset: number
  unit: UnitSystem
}

export interface SolverResult {
  items: FurnitureItem[]
  score: number
  violations: SolverViolation[]
}

export interface SolverViolation {
  type: 'overlap' | 'door-swing' | 'window-block' | 'clearance' | 'boundary'
  itemId?: string
  severity: 'error' | 'warning'
  message: string
}

export interface GenerationProgress {
  step: string
  label: string
  progress: number // 0-1
}

export type ConfiguratorStep = 1 | 2 | 3 | 4

export interface ConfiguratorState {
  currentStep: ConfiguratorStep
  roomType: RoomType | null
  photos: UploadedPhoto[]
  dimensions: Partial<RoomDimensions>
  requirements: Partial<RoomRequirements>
  completedSteps: ConfiguratorStep[]
}

export interface CanvasState {
  viewport: {
    x: number
    y: number
    scale: number
  }
  selectedItemId: string | null
  hoveredItemId: string | null
  tool: 'select' | 'pan' | 'measure'
  showGrid: boolean
  showClearance: boolean
  showRulers: boolean
  showZones: boolean
  showTraffic: boolean
}

export interface ExportOptions {
  format: 'png' | 'pdf' | 'json'
  includeBrief: boolean
  includePhotos: boolean
  resolution: number // DPI
}