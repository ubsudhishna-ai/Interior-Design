import type { RoomDimensions, RoomRequirements, FurnitureItem, DesignBrief, ColorPalette, PhotoAnalysisResult, AIAnalysisResult } from '@/types/domain'
import { MockAIAdapter } from './mock-adapter'

export type AIProvider = 'mock' | 'openai' | 'anthropic' | 'gemini'

const provider = (process.env.AI_PROVIDER as AIProvider) || 'mock'
const mockAdapter = new MockAIAdapter()

export const aiAdapter = mockAdapter

export async function analyzeRoomPhotos(photos: File[]): Promise<PhotoAnalysisResult> {
  return mockAdapter.analyzePhotos(photos)
}

export async function generateRoomLayout(
  room: RoomDimensions,
  requirements: RoomRequirements,
  existingLayout: FurnitureItem[] = []
): Promise<AIAnalysisResult> {
  return mockAdapter.generateLayout(room, requirements, existingLayout)
}

export async function refineRoomLayout(
  currentLayout: FurnitureItem[],
  room: RoomDimensions,
  requirements: RoomRequirements,
  lockedItemIds: string[]
): Promise<AIAnalysisResult> {
  return mockAdapter.refineLayout(currentLayout, room, requirements, lockedItemIds)
}