'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  Check,
  DoorOpen,
  Download,
  Grip,
  Image as ImageIcon,
  Lock,
  LockOpen,
  PanelTop,
  Plus,
  RotateCw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { getAllCatalogItems } from '@/data/catalog'
import { getAllRoomPresets } from '@/data/room-presets'
import { MockAIAdapter } from '@/lib/ai/mock-adapter'
import { validateLayout } from '@/lib/solver'
import { deleteBrowserPhoto, getBrowserProjects, saveBrowserPhoto, saveBrowserProject } from '@/lib/storage/browser'
import type { FurnitureItem, RoomProject, SolverConfig, SolverViolation, UploadedPhoto, WallOpening } from '@/types/domain'

const catalog = getAllCatalogItems()
const aiAdapter = new MockAIAdapter()

const roomLabels: Record<string, string> = {
  'living-room': 'Living room',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
  'dining-room': 'Dining room',
  'home-office': 'Home office',
  study: 'Study',
  'kids-room': 'Kids room',
  bathroom: 'Bathroom',
  balcony: 'Balcony',
}

function createBlankProject() {
  return {
    name: 'My new room',
    roomType: 'living-room' as const,
    photos: [],
    dimensions: {
      length: 18,
      width: 16,
      ceilingHeight: 9,
      unit: 'imperial' as const,
      wallOpenings: [],
      fixedColumns: [],
    },
    requirements: {
      mustHaveItems: [
        { catalogId: 'sofa-3seater', name: '3-Seater Sofa', category: 'seating', quantity: 1, priority: 'high' as const },
        { catalogId: 'coffee-table', name: 'Coffee Table', category: 'tables', quantity: 1, priority: 'medium' as const },
        { catalogId: 'armchair', name: 'Armchair', category: 'seating', quantity: 2, priority: 'medium' as const },
      ],
      aestheticStyle: 'modern' as const,
      budgetTier: 'mid-range' as const,
      vastuEnabled: false,
      clearanceRules: true,
    },
    layout: [],
  }
}

export default function StudioPage() {
  const [projects, setProjects] = useState<RoomProject[]>([])
  const [project, setProject] = useState<RoomProject | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [solverSummary, setSolverSummary] = useState<{ score: number; violations: SolverViolation[] } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const canvasRef = useRef<SVGSVGElement>(null)
  const layoutRef = useRef<FurnitureItem[]>([])
  const dragOffsetRef = useRef({ x: 0, y: 0 })

  const layout = project?.layout ?? []
  layoutRef.current = layout
  const roomWidth = project?.dimensions.width ? project.dimensions.width * 12 : 192
  const roomHeight = project?.dimensions.length ? project.dimensions.length * 12 : 216
  const selectedItem = layout.find(item => item.id === selectedId) ?? null
  const roomCatalog = useMemo(() => {
    if (!project) return catalog
    const matches = catalog.filter(item => item.typicalRoomTypes.includes(project.roomType))
    return matches.length ? matches : catalog
  }, [project])

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      let loadedProjects = await getBrowserProjects()
      if (loadedProjects.length === 0) {
        const now = new Date().toISOString()
        loadedProjects = getAllRoomPresets().map((preset, index) => ({
          ...preset,
          id: crypto.randomUUID(),
          createdAt: new Date(Date.now() - index * 1000).toISOString(),
          updatedAt: now,
        }))
        await Promise.all(loadedProjects.map(saveBrowserProject))
      }
      setProjects(loadedProjects)
      setProject(current => current ? loadedProjects.find(item => item.id === current.id) ?? loadedProjects[0] ?? null : loadedProjects[0] ?? null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProjects()
  }, [loadProjects])

  const persist = useCallback(async (nextProject: RoomProject): Promise<boolean> => {
    const savedProject = { ...nextProject, updatedAt: new Date().toISOString() }
    try {
      await saveBrowserProject(savedProject)
      setProject(savedProject)
      setProjects(current => current.map(item => item.id === savedProject.id ? savedProject : item))
      setNotice('Saved')
      window.setTimeout(() => setNotice(''), 1800)
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your changes.')
      return false
    }
  }, [])

  const createProject = async () => {
    setBusy(true)
    setError('')
    try {
      const now = new Date().toISOString()
      const newProject: RoomProject = {
        ...createBlankProject(),
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      }
      await saveBrowserProject(newProject)
      setProjects(current => [newProject, ...current])
      setProject(newProject)
      setSelectedId(null)
      setSolverSummary(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create a room.')
    } finally {
      setBusy(false)
    }
  }

  const updateLayout = (nextLayout: FurnitureItem[]) => {
    layoutRef.current = nextLayout
    setProject(current => current ? { ...current, layout: nextLayout } : current)
  }

  const saveLayout = async (nextLayout = layoutRef.current) => {
    if (!project) return
    const nextProject = { ...project, layout: nextLayout }
    await persist(nextProject)
  }

  const addItem = async (catalogId: string) => {
    if (!project) return
    const item = catalog.find(entry => entry.id === catalogId)
    if (!item) return
    const nextItem: FurnitureItem = {
      id: crypto.randomUUID(),
      catalogId: item.id,
      name: item.name,
      category: item.category,
      dimensions: item.defaultDimensions,
      position: {
        x: Math.max(2, (roomWidth - item.defaultDimensions.width) / 2),
        y: Math.max(2, (roomHeight - item.defaultDimensions.depth) / 2),
      },
      rotation: 0,
      locked: false,
    }
    const nextLayout = [...layoutRef.current, nextItem]
    updateLayout(nextLayout)
    setSelectedId(nextItem.id)
    await saveLayout(nextLayout)
  }

  const updateItem = async (id: string, update: Partial<FurnitureItem>) => {
    const nextLayout = layoutRef.current.map(item => item.id === id ? { ...item, ...update } : item)
    updateLayout(nextLayout)
    await saveLayout(nextLayout)
  }

  const generateLayout = async () => {
    if (!project) return
    setBusy(true)
    setError('')
    try {
      const lockedItemIds = layout.filter(item => item.locked).map(item => item.id)
      const config: SolverConfig = {
        gridSize: 6,
        minClearance: 30,
        doorSwingClearance: 36,
        windowClearance: 12,
        wallHugOffset: 2,
        unit: project.dimensions.unit,
      }
      const aiResult = project.layout.length === 0
        ? await aiAdapter.generateLayout(project.dimensions, project.requirements)
        : await aiAdapter.refineLayout(project.layout, project.dimensions, project.requirements, lockedItemIds)
      const solverResult = validateLayout(aiResult.suggestedLayout, project.dimensions, config, lockedItemIds)
      const updatedProject = {
        ...project,
        layout: solverResult.items,
        designBrief: aiResult.designBrief,
        updatedAt: new Date().toISOString(),
      }
      await saveBrowserProject(updatedProject)
      setProject(updatedProject)
      setProjects(current => current.map(item => item.id === updatedProject.id ? updatedProject : item))
      setSolverSummary({ score: solverResult.score, violations: solverResult.violations })
      setSelectedId(null)
      setNotice('Layout generated')
      window.setTimeout(() => setNotice(''), 2200)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not generate the layout.')
    } finally {
      setBusy(false)
    }
  }

  const updateRoomDimension = async (key: 'width' | 'length', value: number) => {
    if (!project || !Number.isFinite(value) || value <= 0) return
    const dimensions = { ...project.dimensions, [key]: value }
    await persist({ ...project, dimensions })
  }

  const addOpening = async (type: WallOpening['type']) => {
    if (!project) return
    const opening: WallOpening = {
      id: crypto.randomUUID(),
      type,
      wall: type === 'window' ? 'north' : 'south',
      position: 0.5,
      width: type === 'window' ? 48 : 32,
      height: type === 'window' ? 48 : 80,
      ...(type === 'door' ? { swing: 'in' as const } : {}),
    }
    const dimensions = { ...project.dimensions, wallOpenings: [...project.dimensions.wallOpenings, opening] }
    await persist({ ...project, dimensions })
  }

  const removeOpening = async (openingId: string) => {
    if (!project) return
    const dimensions = {
      ...project.dimensions,
      wallOpenings: project.dimensions.wallOpenings.filter(opening => opening.id !== openingId),
    }
    await persist({ ...project, dimensions })
  }

  const uploadPhotos = async (files: File[]) => {
    if (!project || files.length === 0) return
    setBusy(true)
    setError('')
    const addedPhotos: UploadedPhoto[] = []
    try {
      const photos: UploadedPhoto[] = [...project.photos]
      for (const file of files) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          throw new Error(`${file.name} is not a supported image. Use JPEG, PNG, or WebP.`)
        }
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`${file.name} is too large. The maximum image size is 10 MB.`)
        }
        const id = crypto.randomUUID()
        await saveBrowserPhoto(id, file)
        const photo: UploadedPhoto = {
          id,
          previewUrl: URL.createObjectURL(file),
          name: file.name,
          size: file.size,
          tags: [],
          order: photos.length,
        }
        addedPhotos.push(photo)
        photos.push(photo)
      }
      if (!await persist({ ...project, photos })) {
        for (const photo of addedPhotos) {
          URL.revokeObjectURL(photo.previewUrl)
          await deleteBrowserPhoto(photo.id)
        }
      }
    } catch (cause) {
      for (const photo of addedPhotos) {
        URL.revokeObjectURL(photo.previewUrl)
        await deleteBrowserPhoto(photo.id)
      }
      setError(cause instanceof Error ? cause.message : 'Could not upload photos.')
    } finally {
      setBusy(false)
    }
  }

  const removePhoto = async (photo: UploadedPhoto) => {
    if (!project) return
    try {
      const photos = project.photos.filter(item => item.id !== photo.id)
      if (await persist({ ...project, photos })) {
        if (photo.previewUrl.startsWith('blob:')) URL.revokeObjectURL(photo.previewUrl)
        await deleteBrowserPhoto(photo.id)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not remove photo.')
    }
  }

  const exportProject = () => {
    if (!project) return
    const content = JSON.stringify(project, null, 2)
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const exportPlan = () => {
    if (!canvasRef.current || !project) return
    const svg = canvasRef.current.cloneNode(true) as SVGSVGElement
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    svg.setAttribute('width', String(roomWidth + 40))
    svg.setAttribute('height', String(roomHeight + 40))
    const source = new XMLSerializer().serializeToString(svg)
    const imageUrl = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
    const image = new window.Image()
    image.onload = () => {
      const scale = Math.min(4, 2400 / Math.max(roomWidth, roomHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round((roomWidth + 40) * scale)
      canvas.height = Math.round((roomHeight + 40) * scale)
      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(imageUrl)
        setError('Your browser could not prepare the floor plan export.')
        return
      }
      context.fillStyle = '#eeece6'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(imageUrl)
      canvas.toBlob(blob => {
        if (!blob) {
          setError('Could not export the floor plan image.')
          return
        }
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-floor-plan.png`
        anchor.click()
        URL.revokeObjectURL(url)
      }, 'image/png')
    }
    image.onerror = () => {
      URL.revokeObjectURL(imageUrl)
      setError('Could not export the floor plan image.')
    }
    image.src = imageUrl
  }

  const onCanvasPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !canvasRef.current) return
    const svg = canvasRef.current
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const position = point.matrixTransform(matrix.inverse())
    const nextLayout = layoutRef.current.map(item => {
      if (item.id !== draggingId) return item
      const itemWidth = item.rotation % 180 === 90 ? item.dimensions.depth : item.dimensions.width
      const itemHeight = item.rotation % 180 === 90 ? item.dimensions.width : item.dimensions.depth
      return {
          ...item,
          position: {
            x: Math.max(0, Math.min(position.x - dragOffsetRef.current.x, roomWidth - itemWidth)),
            y: Math.max(0, Math.min(position.y - dragOffsetRef.current.y, roomHeight - itemHeight)),
          },
        }
    })
    updateLayout(nextLayout)
  }

  const onCanvasPointerUp = async () => {
    if (draggingId) {
      setDraggingId(null)
      await saveLayout(layoutRef.current)
    }
  }

  return (
    <main id="main-content" className="min-h-screen bg-[#f7f5f0] text-[#292720]">
      <header className="flex h-[68px] items-center justify-between border-b border-[#e7e2d9] bg-white px-5 lg:px-8">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="Back to home" className="rounded-full p-2 text-[#79766f] transition hover:bg-[#f4f1eb] hover:text-[#292720]">
            <ArrowLeft size={18} />
          </Link>
          <div className="h-7 w-px bg-[#e7e2d9]" />
          <div>
            <p className="font-display text-lg leading-tight">RoomCraft <span className="text-[#bc674d]">Studio</span></p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#969188]">Spatial planning workspace</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {notice && <span className="hidden items-center gap-1 text-xs text-[#57715c] sm:flex"><Check size={14} />{notice}</span>}
          <button type="button" onClick={exportProject} disabled={!project} className="btn btn-secondary hidden sm:inline-flex">
            <Download size={15} /> Export JSON
          </button>
          <button type="button" onClick={exportPlan} disabled={!project} className="btn btn-secondary">
            <Download size={15} /> PNG
          </button>
          <button type="button" onClick={generateLayout} disabled={!project || busy} className="btn btn-primary">
            <Sparkles size={15} /> {busy ? 'Working…' : 'Generate layout'}
          </button>
        </div>
      </header>

      {error && <div role="alert" className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 lg:mx-8">{error}</div>}

      {loading ? (
        <div className="container flex min-h-[70vh] items-center justify-center text-sm text-[#79766f]">Loading your rooms…</div>
      ) : !project ? (
        <section className="container flex min-h-[70vh] flex-col items-center justify-center text-center">
          <span className="mb-4 rounded-full bg-[#eee8dc] p-4 text-[#bc674d]"><Sparkles size={28} /></span>
          <h1 className="font-display text-3xl">Start with a room</h1>
          <p className="mt-2 max-w-md text-sm text-[#79766f]">Create a blank living room, then add furniture and shape your layout.</p>
          <button type="button" onClick={createProject} disabled={busy} className="btn btn-primary mt-6"><Plus size={16} /> Create a room</button>
        </section>
      ) : (
        <div className="grid min-h-[calc(100vh-68px)] grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_290px]">
          <aside className="border-b border-[#e7e2d9] bg-white p-5 lg:border-b-0 lg:border-r">
            <div className="mb-6 flex items-center justify-between">
              <p className="label mb-0">Your rooms</p>
              <button type="button" onClick={createProject} disabled={busy} aria-label="Create new room" className="rounded-lg p-2 text-[#79766f] hover:bg-[#f4f1eb] hover:text-[#bc674d]">
                <Plus size={17} />
              </button>
            </div>
            <p className="mb-3 text-xs text-[#969188]">Saved only in this browser.</p>
            <div className="space-y-2">
              {projects.map(item => (
                <button key={item.id} type="button" onClick={() => { setProject(item); setSelectedId(null); setSolverSummary(null) }} className={`w-full rounded-xl border p-3 text-left transition ${item.id === project.id ? 'border-[#bc674d] bg-[#fbf4f0]' : 'border-transparent bg-[#f8f6f2] hover:border-[#e7e2d9]'}`}>
                  <span className="block truncate text-sm font-medium">{item.name}</span>
                  <span className="mt-1 block text-xs text-[#8c887f]">{roomLabels[item.roomType] ?? item.roomType} · {item.dimensions.width} × {item.dimensions.length} ft</span>
                </button>
              ))}
            </div>
            <div className="my-6 h-px bg-[#eeeae2]" />
            <p className="label">Room dimensions</p>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="mb-1 block text-xs text-[#79766f]">Width · ft</span>
                <input className="input" type="number" min="4" max="100" step="0.5" value={project.dimensions.width} onChange={event => {
                  const dimensions = { ...project.dimensions, width: Number(event.target.value) }
                  setProject(current => current ? { ...current, dimensions } : current)
                }} onBlur={event => void updateRoomDimension('width', Number(event.target.value))} />
              </label>
              <label>
                <span className="mb-1 block text-xs text-[#79766f]">Length · ft</span>
                <input className="input" type="number" min="4" max="100" step="0.5" value={project.dimensions.length} onChange={event => {
                  const dimensions = { ...project.dimensions, length: Number(event.target.value) }
                  setProject(current => current ? { ...current, dimensions } : current)
                }} onBlur={event => void updateRoomDimension('length', Number(event.target.value))} />
              </label>
            </div>
            <p className="mt-2 text-[11px] text-[#9b978f]">Furniture positions are measured in inches.</p>
            <div className="mt-5">
              <p className="label">Doors & windows</p>
              <div className="mb-3 flex gap-2">
                <button type="button" onClick={() => void addOpening('door')} className="btn btn-secondary flex-1"><DoorOpen size={14} /> Door</button>
                <button type="button" onClick={() => void addOpening('window')} className="btn btn-secondary flex-1"><PanelTop size={14} /> Window</button>
              </div>
              {project.dimensions.wallOpenings.length > 0 && (
                <div className="space-y-1">
                  {project.dimensions.wallOpenings.map(opening => (
                    <div key={opening.id} className="flex items-center justify-between rounded-lg bg-[#f8f6f2] px-3 py-2 text-xs">
                      <span className="capitalize text-[#68645c]">{opening.type} · {opening.wall} wall</span>
                      <button type="button" onClick={() => void removeOpening(opening.id)} className="text-[#9b6456] hover:text-[#723b30]">Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="my-5 h-px bg-[#eeeae2]" />
            <div className="mb-2 flex items-center justify-between">
              <p className="label mb-0">Room photos</p>
              <label className={`cursor-pointer rounded-lg p-2 text-[#79766f] hover:bg-[#f4f1eb] ${busy ? 'pointer-events-none opacity-50' : ''}`} aria-label="Upload room photos">
                <ImageIcon size={16} />
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={busy} onChange={event => {
                  void uploadPhotos(Array.from(event.target.files ?? []))
                  event.target.value = ''
                }} />
              </label>
            </div>
            {project.photos.length ? (
              <div className="grid grid-cols-3 gap-2">
                {project.photos.map(photo => (
                  <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-lg bg-[#f4f1eb]">
                    <Image src={photo.previewUrl} alt={photo.name} fill sizes="100px" unoptimized className="object-cover" />
                    <button type="button" onClick={() => void removePhoto(photo)} aria-label={`Remove ${photo.name}`} className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-xs opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">×</button>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-[#969188]">Upload room photos for reference.</p>}
          </aside>

          <section className="flex min-h-[62vh] flex-col p-4 sm:p-6 lg:min-h-0 lg:p-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label mb-1">{roomLabels[project.roomType] ?? 'Room'} plan</p>
                <h1 className="font-display text-2xl sm:text-3xl">{project.name}</h1>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs text-[#79766f] shadow-sm">{layout.length} pieces · {project.dimensions.width} × {project.dimensions.length} ft</span>
            </div>
            <div className="relative flex min-h-[440px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[#e3ded4] bg-[#eeece6] p-4 sm:p-8">
              <svg
                ref={canvasRef}
                viewBox={`-20 -20 ${roomWidth + 40} ${roomHeight + 40}`}
                className="canvas-container max-h-[72vh] w-full drop-shadow-[0_8px_24px_rgba(54,48,38,0.12)]"
                role="img"
                aria-label={`Interactive floor plan for ${project.name}`}
                onPointerMove={onCanvasPointerMove}
                onPointerUp={() => void onCanvasPointerUp()}
                onPointerCancel={() => void onCanvasPointerUp()}
              >
                <defs>
                  <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">
                    <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#dedbd3" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width={roomWidth} height={roomHeight} rx="3" fill="#fbfaf7" stroke="#c8c2b7" strokeWidth="3" />
                <rect x="0" y="0" width={roomWidth} height={roomHeight} rx="3" fill="url(#grid)" />
                {project.dimensions.wallOpenings.map(opening => {
                  const horizontal = opening.wall === 'north' || opening.wall === 'south'
                  const x = horizontal ? opening.position * roomWidth : opening.wall === 'west' ? 0 : roomWidth
                  const y = horizontal ? opening.wall === 'north' ? 0 : roomHeight : opening.position * roomHeight
                  const half = opening.width / 2
                  return <line key={opening.id} x1={horizontal ? x - half : x} y1={horizontal ? y : y - half} x2={horizontal ? x + half : x} y2={horizontal ? y : y + half} stroke={opening.type === 'window' ? '#6d99a0' : '#bc674d'} strokeWidth="5" strokeLinecap="round" />
                })}
                {layout.map(item => {
                  const selected = item.id === selectedId
                  const width = item.rotation % 180 === 90 ? item.dimensions.depth : item.dimensions.width
                  const height = item.rotation % 180 === 90 ? item.dimensions.width : item.dimensions.depth
                  const fill = item.category === 'seating' ? '#d9b8a4' : item.category === 'tables' ? '#c7b89d' : item.category === 'decor' ? '#b5c2a8' : '#b8c5c6'
                  return (
                    <g
                      key={item.id}
                      onPointerDown={event => {
                        event.stopPropagation()
                        setSelectedId(item.id)
                        if (!item.locked) {
                          const matrix = canvasRef.current?.getScreenCTM()
                          if (matrix && canvasRef.current) {
                            const point = canvasRef.current.createSVGPoint()
                            point.x = event.clientX
                            point.y = event.clientY
                            const cursor = point.matrixTransform(matrix.inverse())
                            dragOffsetRef.current = { x: cursor.x - item.position.x, y: cursor.y - item.position.y }
                          }
                          event.currentTarget.ownerSVGElement?.setPointerCapture(event.pointerId)
                          setDraggingId(item.id)
                        }
                      }}
                      onClick={() => setSelectedId(item.id)}
                      className={item.locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}
                    >
                      <rect x={item.position.x} y={item.position.y} width={width} height={height} rx="3" fill={fill} fillOpacity={selected ? 0.96 : 0.78} stroke={selected ? '#bc674d' : '#867d70'} strokeWidth={selected ? 2 : 1} />
                      <text x={item.position.x + width / 2} y={item.position.y + height / 2} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(10, Math.max(5, width / 7))} fill="#38352f" pointerEvents="none">{item.name}</text>
                      {item.locked && <text x={item.position.x + width - 3} y={item.position.y + 8} textAnchor="end" fontSize="7" fill="#5b594f" pointerEvents="none">LOCKED</text>}
                    </g>
                  )
                })}
                <text x={roomWidth / 2} y={-8} textAnchor="middle" fontSize="8" fill="#777168">{project.dimensions.width} ft</text>
                <text x={-8} y={roomHeight / 2} textAnchor="middle" fontSize="8" fill="#777168" transform={`rotate(-90 -8 ${roomHeight / 2})`}>{project.dimensions.length} ft</text>
              </svg>
              <span className="absolute bottom-3 right-4 rounded bg-white/80 px-2 py-1 text-[10px] text-[#89847a]">Drag furniture to reposition</span>
            </div>
          </section>

          <aside className="border-t border-[#e7e2d9] bg-white p-5 lg:border-l lg:border-t-0 lg:p-6">
            {project.designBrief && (
              <section className="mb-5 rounded-xl bg-[#f8f6f2] p-4">
                <p className="label mb-3">Suggested palette</p>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(project.designBrief.colorLightingMaterials.palette).map(([name, color]) => (
                    <button key={name} type="button" onClick={() => {
                      void navigator.clipboard.writeText(color).then(() => {
                        setNotice(`${color} copied`)
                        window.setTimeout(() => setNotice(''), 1800)
                      }).catch(() => setError('Could not copy the color code.'))
                    }} className="group min-w-0 text-left" aria-label={`Copy ${name} color ${color}`}>
                      <span className="mb-1 block aspect-square rounded-lg border border-black/10" style={{ backgroundColor: color }} />
                      <span className="block truncate text-[9px] capitalize text-[#8c887f]">{name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            {selectedItem ? (
              <>
                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <p className="label mb-1">Selected item</p>
                    <h2 className="font-display text-xl">{selectedItem.name}</h2>
                    <p className="mt-1 text-xs capitalize text-[#8c887f]">{selectedItem.category} · {selectedItem.dimensions.width} × {selectedItem.dimensions.depth} in</p>
                  </div>
                  <button type="button" onClick={() => setSelectedId(null)} className="rounded p-1 text-[#8c887f] hover:bg-[#f4f1eb]" aria-label="Deselect item">×</button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => void updateItem(selectedItem.id, { rotation: (selectedItem.rotation + 90) % 360 })} className="btn btn-secondary"><RotateCw size={15} /> Rotate</button>
                  <button type="button" onClick={() => void updateItem(selectedItem.id, { locked: !selectedItem.locked })} className="btn btn-secondary">{selectedItem.locked ? <LockOpen size={15} /> : <Lock size={15} />}{selectedItem.locked ? 'Unlock' : 'Lock'}</button>
                  <button type="button" onClick={async () => {
                    const nextLayout = layoutRef.current.filter(item => item.id !== selectedItem.id)
                    updateLayout(nextLayout)
                    setSelectedId(null)
                    await saveLayout(nextLayout)
                  }} className="btn btn-ghost col-span-2 text-[#a64c3c]"><Trash2 size={15} /> Remove item</button>
                </div>
                <div className="my-6 h-px bg-[#eeeae2]" />
              </>
            ) : (
              <div className="mb-6 rounded-xl bg-[#f8f6f2] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#bc674d]"><Grip size={16} /><span className="text-sm font-medium">Plan controls</span></div>
                <p className="text-xs leading-relaxed text-[#79766f]">Select a piece to rotate, lock, or remove it. Drag unlocked furniture on the plan to refine the arrangement.</p>
              </div>
            )}

            <div className="mb-3 flex items-center justify-between">
              <p className="label mb-0">Add furniture</p>
              <span className="text-[11px] text-[#9b978f]">{roomCatalog.length} options</span>
            </div>
            <div className="max-h-[45vh] space-y-2 overflow-y-auto pr-1">
              {roomCatalog.map(item => (
                <button key={item.id} type="button" onClick={() => void addItem(item.id)} className="flex w-full items-center justify-between rounded-xl border border-[#eeeae2] px-3 py-2.5 text-left transition hover:border-[#d3aa99] hover:bg-[#fcf8f5]">
                  <span>
                    <span className="block text-sm font-medium">{item.name}</span>
                    <span className="mt-0.5 block text-[11px] text-[#99948b]">{item.defaultDimensions.width} × {item.defaultDimensions.depth} in</span>
                  </span>
                  <Plus size={16} className="shrink-0 text-[#bc674d]" />
                </button>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-[#e8e4da] p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium">Layout quality</p>
                {solverSummary && <span className="text-xs font-semibold text-[#57715c]">{solverSummary.score}/100</span>}
              </div>
              {solverSummary ? (
                <p className="mt-1 text-xs text-[#89847a]">
                  {solverSummary.violations.length
                    ? `${solverSummary.violations.length} placement warning${solverSummary.violations.length === 1 ? '' : 's'} found. Review the plan before using it.`
                    : 'No placement conflicts were found.'}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#89847a]">{layout.length ? 'Generate a layout to check clearances and placement.' : 'Generate a first layout or add furniture manually.'}</p>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}