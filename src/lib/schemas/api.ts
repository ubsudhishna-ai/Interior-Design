import { z } from 'zod'
import {
  pointSchema,
  dimensionsSchema,
  wallOpeningSchema,
  fixedColumnSchema,
  roomDimensionsSchema,
  photoTagSchema,
  uploadedPhotoSchema,
  furnitureItemSchema,
  mustHaveItemSchema,
  colorPaletteSchema,
  lightingFixtureSchema,
  lightingLayerSchema,
  zoneSchema,
  trafficPathSchema,
  placementRationaleSchema,
  materialPairingSchema,
  itemAlternativeSchema,
  roomRequirementsSchema,
  designBriefSchema,
  solverConfigSchema,
  solverViolationSchema,
  solverResultSchema,
  roomProjectSchema,
  exportOptionsSchema,
} from './index'

export const createProjectInputSchema = roomProjectSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const updateProjectInputSchema = createProjectInputSchema.partial()

export const generateLayoutInputSchema = z.object({
  projectId: z.string().uuid(),
  lockedItemIds: z.array(z.string()).default([]),
  solverConfig: solverConfigSchema.optional(),
})

export type CreateProjectInputSchema = z.infer<typeof createProjectInputSchema>
export type UpdateProjectInputSchema = z.infer<typeof updateProjectInputSchema>
export type GenerateLayoutInputSchema = z.infer<typeof generateLayoutInputSchema>