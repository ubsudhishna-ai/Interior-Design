import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { getAllProjects, createProject } from '@/lib/storage'
import { createProjectInputSchema } from '@/lib/schemas/api'

export async function GET() {
  try {
    const projects = getAllProjects()
    return NextResponse.json({ projects })
  } catch (error) {
    console.error('Failed to fetch projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = createProjectInputSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      )
    }
    
    const now = new Date().toISOString()
    const project = {
      ...validation.data,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    }
    
    const created = createProject(project)
    return NextResponse.json({ project: created }, { status: 201 })
  } catch (error) {
    console.error('Failed to create project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}