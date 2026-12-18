import { join } from 'path'
import { mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync } from 'fs'
import type { RoomProject } from '@/types/domain'
import { getAllRoomPresets } from '@/data/room-presets'

const DATA_DIR = process.env.ROOMCRAFT_DATA_DIR || join(process.cwd(), 'data')
const PROJECTS_DIR = join(DATA_DIR, 'projects')

if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true })
}
if (!existsSync(PROJECTS_DIR)) {
  mkdirSync(PROJECTS_DIR, { recursive: true })
}

function getProjectPath(id: string): string {
  return join(PROJECTS_DIR, `${id}.json`)
}

export function getAllProjects(): RoomProject[] {
  try {
    const files = readdirSync(PROJECTS_DIR).filter(f => f.endsWith('.json'))
    return files
      .map(file => {
        try {
          return JSON.parse(readFileSync(join(PROJECTS_DIR, file), 'utf-8'))
        } catch {
          return null
        }
      })
      .filter((p): p is RoomProject => p !== null)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch {
    return []
  }
}

export function getProject(id: string): RoomProject | null {
  try {
    const path = getProjectPath(id)
    if (!existsSync(path)) return null
    return JSON.parse(readFileSync(path, 'utf-8'))
  } catch {
    return null
  }
}

export function createProject(project: RoomProject): RoomProject {
  writeFileSync(getProjectPath(project.id), JSON.stringify(project, null, 2))
  return project
}

export function updateProject(project: RoomProject): RoomProject {
  writeFileSync(getProjectPath(project.id), JSON.stringify(project, null, 2))
  return project
}

export function deleteProject(id: string): boolean {
  try {
    const path = getProjectPath(id)
    if (existsSync(path)) {
      require('fs').unlinkSync(path)
      return true
    }
    return false
  } catch {
    return false
  }
}

export function initializeWithPresets(): void {
  const existing = getAllProjects()
  if (existing.length > 0) return

  const presets = getAllRoomPresets()

  const projects: RoomProject[] = presets.map((preset, i) => ({
    ...preset,
    id: crypto.randomUUID(),
    createdAt: new Date(Date.now() - i * 1000).toISOString(),
    updatedAt: new Date(Date.now() - i * 1000).toISOString(),
  }))

  for (const p of projects) {
    createProject(p)
  }
}

initializeWithPresets()