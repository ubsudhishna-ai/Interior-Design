import { z } from 'zod'
import type { RoomType, AestheticStyle, UnitSystem, Point, Dimensions, WallOpening, FixedColumn, RoomDimensions, PhotoTag, UploadedPhoto, FurnitureItem, MustHaveItem, ColorPalette, LightingLayer, LightingFixture, Zone, TrafficPath, PlacementRationale, RoomRequirements, DesignBrief, MaterialPairing, ItemAlternative, RoomProject, SolverConfig, SolverResult, SolverViolation, ExportOptions } from '@/types/domain'

// Base schemas
export const pointSchema = z.object({ x: z.number(), y: z.number() })
export const dimensionsSchema = z.object({ width: z.number().positive(), depth: z.number().positive(), height: z.number().positive().optional() })
export const wallOpeningSchema = z.object({ id: z.string().uuid(), type: z.enum(['door', 'window']), wall: z.enum(['north', 'south', 'east', 'west']), position: z.number().min(0).max(1), width: z.number().positive(), height: z.number().positive().optional(), swing: z.enum(['left', 'right', 'in', 'out']).optional() })
export const fixedColumnSchema = z.object({ id: z.string().uuid(), position: pointSchema, diameter: z.number().positive() })
export const roomDimensionsSchema = z.object({ length: z.number().positive().max(100), width: z.number().positive().max(100), ceilingHeight: z.number().positive().max(20), unit: z.enum(['imperial', 'metric']), wallOpenings: z.array(wallOpeningSchema).default([]), fixedColumns: z.array(fixedColumnSchema).default([]) })
export const photoTagSchema = z.object({ id: z.string().uuid(), label: z.string().min(1).max(50), position: pointSchema.optional(), color: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })
export const uploadedPhotoSchema = z.object({ id: z.string().uuid(), previewUrl: z.string().url(), name: z.string(), size: z.number().positive(), tags: z.array(photoTagSchema).default([]), order: z.number().int().nonnegative() })
export const furnitureItemSchema = z.object({ id: z.string().uuid(), catalogId: z.string(), name: z.string(), category: z.string(), dimensions: dimensionsSchema, position: pointSchema, rotation: z.number().multipleOf(15).min(0).max(345), locked: z.boolean().default(false), variant: z.string().optional(), color: z.string().optional() })

export const mustHaveItemSchema = z.object({ catalogId: z.string(), name: z.string(), category: z.string(), quantity: z.number().int().positive().max(10), customDimensions: dimensionsSchema.optional(), priority: z.enum(['high', 'medium', 'low']).default('medium') })
export const colorPaletteSchema = z.object({ primary: z.string().regex(/^#[0-9A-Fa-f]{6}$/), secondary: z.string().regex(/^#[0-9A-Fa-f]{6}$/), accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/), neutral: z.string().regex(/^#[0-9A-Fa-f]{6}$/), background: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })
export const lightingFixtureSchema = z.object({ id: z.string().uuid(), name: z.string(), position: pointSchema, type: z.string(), colorTemp: z.number().int().positive(), lumens: z.number().int().positive() })
export const lightingLayerSchema = z.object({ type: z.enum(['ambient', 'task', 'accent']), fixtures: z.array(lightingFixtureSchema).default([]) })
export const zoneSchema = z.object({ id: z.string().uuid(), name: z.string(), color: z.string().regex(/^#[0-9A-Fa-f]{6}$/), polygon: z.array(pointSchema).min(3), items: z.array(z.string()).default([]) })
export const trafficPathSchema = z.object({ id: z.string().uuid(), name: z.string(), path: z.array(pointSchema).min(2), width: z.number().positive() })

export const placementRationaleSchema = z.object({ itemId: z.string(), reason: z.string(), constraints: z.array(z.string()).default([]) })
export const materialPairingSchema = z.object({ surface: z.string(), material: z.string(), finish: z.string(), color: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })
export const itemAlternativeSchema = z.object({ originalItemId: z.string(), originalName: z.string(), alternatives: z.array(z.object({ catalogId: z.string(), name: z.string(), dimensions: dimensionsSchema, priceDelta: z.number(), spaceSaving: z.number().min(0).max(100) })) })
export const roomRequirementsSchema = z.object({ mustHaveItems: z.array(mustHaveItemSchema).default([]), aestheticStyle: z.enum(['modern', 'minimalist', 'warm-indian-contemporary', 'scandinavian', 'japandi', 'industrial']), budgetTier: z.enum(['economy', 'mid-range', 'premium', 'luxury']).default('mid-range'), vastuEnabled: z.boolean().default(false), clearanceRules: z.boolean().default(true), colorPalette: colorPaletteSchema.optional() })
export const designBriefSchema = z.object({ zoning: z.array(zoneSchema).default([]), trafficFlow: z.array(trafficPathSchema).default([]), colorLightingMaterials: z.object({ palette: colorPaletteSchema, lighting: z.array(lightingLayerSchema).default([]), materials: z.array(materialPairingSchema).default([]) }), efficiencyBudget: z.object({ tips: z.array(z.string()).default([]), alternatives: z.array(itemAlternativeSchema).default([]) }), rationales: z.array(placementRationaleSchema).default([]) })
export const solverConfigSchema = z.object({ gridSize: z.number().positive().default(6), minClearance: z.number().positive().default(30), doorSwingClearance: z.number().positive().default(36), windowClearance: z.number().positive().default(12), wallHugOffset: z.number().nonnegative().default(2), unit: z.enum(['imperial', 'metric']).default('imperial') })
export const solverViolationSchema = z.object({ type: z.enum(['overlap', 'door-swing', 'window-block', 'clearance', 'boundary']), itemId: z.string().optional(), severity: z.enum(['error', 'warning']), message: z.string() })
export const solverResultSchema = z.object({ items: z.array(furnitureItemSchema), score: z.number().min(0).max(100), violations: z.array(solverViolationSchema).default([]) })
export const roomProjectSchema = z.object({ id: z.string().uuid(), name: z.string().min(1).max(100), roomType: z.enum(['living-room', 'bedroom', 'kitchen', 'dining-room', 'home-office', 'study', 'kids-room', 'bathroom', 'balcony']), createdAt: z.string().datetime(), updatedAt: z.string().datetime(), photos: z.array(uploadedPhotoSchema).default([]), dimensions: roomDimensionsSchema, requirements: roomRequirementsSchema, layout: z.array(furnitureItemSchema).default([]), designBrief: designBriefSchema.optional(), thumbnailUrl: z.string().url().optional() })
export const exportOptionsSchema = z.object({ format: z.enum(['png', 'pdf', 'json']), includeBrief: z.boolean().default(true), includePhotos: z.boolean().default(false), resolution: z.number().int().positive().max(300).default(150) })
export const createProjectInputSchema = roomProjectSchema.omit({ id: true, createdAt: true, updatedAt: true })
export const updateProjectInputSchema = createProjectInputSchema.partial()
export const generateLayoutInputSchema = z.object({ projectId: z.string().uuid(), lockedItemIds: z.array(z.string()).default([]), solverConfig: solverConfigSchema.optional() })
export type PointSchema = z.infer<typeof pointSchema>
export type DimensionsSchema = z.infer<typeof dimensionsSchema>
export type WallOpeningSchema = z.infer<typeof wallOpeningSchema>
export type FixedColumnSchema = z.infer<typeof fixedColumnSchema>
export type RoomDimensionsSchema = z.infer<typeof roomDimensionsSchema>
export type PhotoTagSchema = z.infer<typeof photoTagSchema>
export type UploadedPhotoSchema = z.infer<typeof uploadedPhotoSchema>
export type FurnitureItemSchema = z.infer<typeof furnitureItemSchema>
export type MustHaveItemSchema = z.infer<typeof mustHaveItemSchema>
export type ColorPaletteSchema = z.infer<typeof colorPaletteSchema>
export type LightingFixtureSchema = z.infer<typeof lightingFixtureSchema>
export type LightingLayerSchema = z.infer<typeof lightingLayerSchema>
export type ZoneSchema = z.infer<typeof zoneSchema>
export type TrafficPathSchema = z.infer<typeof trafficPathSchema>
export type PlacementRationaleSchema = z.infer<typeof placementRationaleSchema>
export type MaterialPairingSchema = z.infer<typeof materialPairingSchema>
export type ItemAlternativeSchema = z.infer<typeof itemAlternativeSchema>
export type RoomRequirementsSchema = z.infer<typeof roomRequirementsSchema>
export type DesignBriefSchema = z.infer<typeof designBriefSchema>
export type SolverConfigSchema = z.infer<typeof solverConfigSchema>
export type SolverViolationSchema = z.infer<typeof solverViolationSchema>
export type SolverResultSchema = z.infer<typeof solverResultSchema>
export type RoomProjectSchema = z.infer<typeof roomProjectSchema>
export type ExportOptionsSchema = z.infer<typeof exportOptionsSchema>
export type CreateProjectInputSchema = z.infer<typeof createProjectInputSchema>
export type UpdateProjectInputSchema = z.infer<typeof updateProjectInputSchema>
export type GenerateLayoutInputSchema = z.infer<typeof generateLayoutInputSchema>
