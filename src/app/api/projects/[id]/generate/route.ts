import { NextRequest, NextResponse } from 'next/server'
import { getProject, updateProject } from '@/lib/storage'
import { generateRoomLayout, refineRoomLayout } from '@/lib/ai'
import { generateLayoutInputSchema } from '@/lib/schemas/api'
import { validateLayout } from '@/lib/solver'
import type { SolverConfig } from '@/types/domain'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const project = getProject(id)
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }
    
    const body = await request.json()
    const validation = generateLayoutInputSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      )
    }
    
    const { lockedItemIds, solverConfig } = validation.data
    const config: SolverConfig = {
      gridSize: 6,
      minClearance: 30,
      doorSwingClearance: 36,
      windowClearance: 12,
      wallHugOffset: 2,
      unit: project.dimensions.unit,
      ...solverConfig,
    }
    
    const aiResult = project.layout.length === 0
      ? await generateRoomLayout(project.dimensions, project.requirements)
      : await refineRoomLayout(project.layout, project.dimensions, project.requirements, lockedItemIds)
    const result = validateLayout(aiResult.suggestedLayout, project.dimensions, config, lockedItemIds)
    
    const updatedProject = updateProject({
      ...project,
      layout: result.items,
      designBrief: aiResult.designBrief,
      updatedAt: new Date().toISOString(),
    })
    
    return NextResponse.json({
      project: updatedProject,
      solverResult: result,
    })
  } catch (error) {
    console.error('Failed to generate layout:', error)
    return NextResponse.json({ error: 'Failed to generate layout' }, { status: 500 })
  }
}