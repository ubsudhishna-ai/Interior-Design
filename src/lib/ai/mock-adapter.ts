import type { RoomDimensions, RoomRequirements, FurnitureItem, DesignBrief, ColorPalette, PhotoAnalysisResult, AIAnalysisResult, SolverConfig } from '@/types/domain'
import { getAllCatalogItems } from '@/data/catalog'
import { generateInitialLayout } from '@/lib/solver'

export class MockAIAdapter {
  async analyzePhotos(photos: File[]): Promise<PhotoAnalysisResult> {
    await new Promise(r => setTimeout(r, 1500))
    return {
      detectedFeatures: [
        { type: 'window', position: { x: 0.5, y: 0.1 }, confidence: 0.92, label: 'North-facing window' },
        { type: 'door', position: { x: 0.3, y: 0.9 }, confidence: 0.88, label: 'Main entry door' },
      ],
      roomType: 'bedroom',
      lightingConditions: 'moderate',
      styleHints: ['natural-wood', 'warm-tones'],
    }
  }

  async generateLayout(
    room: RoomDimensions,
    requirements: RoomRequirements,
    existingLayout: FurnitureItem[] = []
  ): Promise<AIAnalysisResult> {
    await new Promise(r => setTimeout(r, 2000))
    const config: SolverConfig = {
      gridSize: 6,
      minClearance: 30,
      doorSwingClearance: 36,
      windowClearance: 12,
      wallHugOffset: 2,
      unit: room.unit,
    }
    const suggestedLayout = generateInitialLayout(room, requirements, getAllCatalogItems(), config)
    return { suggestedLayout, designBrief: this.generateDesignBrief(requirements, suggestedLayout, room), confidence: 0.85 }
  }

  async refineLayout(
    currentLayout: FurnitureItem[],
    room: RoomDimensions,
    requirements: RoomRequirements,
    lockedItemIds: string[]
  ): Promise<AIAnalysisResult> {
    await new Promise(r => setTimeout(r, 1500))
    const lockedItems = currentLayout.filter(item => lockedItemIds.includes(item.id))
    const lockedCounts = new Map<string, number>()
    for (const item of lockedItems) lockedCounts.set(item.catalogId, (lockedCounts.get(item.catalogId) ?? 0) + 1)
    const remainingRequirements = {
      ...requirements,
      mustHaveItems: requirements.mustHaveItems
        .map(item => ({ ...item, quantity: Math.max(0, item.quantity - (lockedCounts.get(item.catalogId) ?? 0)) }))
        .filter(item => item.quantity > 0),
    }
    const generated = await this.generateLayout(room, remainingRequirements)
    const suggestedLayout = [...lockedItems, ...generated.suggestedLayout]
    return {
      ...generated,
      suggestedLayout,
      designBrief: this.generateDesignBrief(requirements, suggestedLayout, room),
    }
  }

  private generateDesignBrief(
    requirements: RoomRequirements,
    layout: FurnitureItem[],
    room: RoomDimensions
  ): DesignBrief {
    const stylePalettes: Record<string, ColorPalette> = {
      modern: { primary: '#1C1B19', secondary: '#F1EDE6', accent: '#C86D51', neutral: '#8A847E', background: '#FAF8F5' },
      minimalist: { primary: '#FAF8F5', secondary: '#F1EDE6', accent: '#5B7A67', neutral: '#E8E3DB', background: '#FFFFFF' },
      'warm-indian-contemporary': { primary: '#8B6914', secondary: '#C86D51', accent: '#D4A574', neutral: '#F1EDE6', background: '#FAF8F5' },
      scandinavian: { primary: '#F5F0E8', secondary: '#E8E3DB', accent: '#4A6B5D', neutral: '#D4CFC4', background: '#FAF8F5' },
      japandi: { primary: '#2D2B28', secondary: '#F1EDE6', accent: '#7A9A87', neutral: '#B8B2AB', background: '#FAF8F5' },
      industrial: { primary: '#1C1B19', secondary: '#8A847E', accent: '#C86D51', neutral: '#5D5A56', background: '#F1EDE6' },
    }
    const palette = requirements.colorPalette || stylePalettes[requirements.aestheticStyle] || stylePalettes.modern
    
    return {
      zoning: [],
      trafficFlow: [],
      colorLightingMaterials: { palette, lighting: [], materials: [] },
      efficiencyBudget: { tips: [], alternatives: [] },
      rationales: [],
    }
  }
}