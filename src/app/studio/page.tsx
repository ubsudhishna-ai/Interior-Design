'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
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
  Printer,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { getAllCatalogItems } from '@/data/catalog'
import { getFurnitureRecommendations, type FurnitureProduct, type ProductTier } from '@/data/real-life-products'
import { getAllRoomPresets } from '@/data/room-presets'
import { MockAIAdapter } from '@/lib/ai/mock-adapter'
import { checkClearanceViolation, checkOverlap, convertToInches, getItemBounds, getRoomBounds, validateLayout } from '@/lib/solver'
import { deleteBrowserPhoto, getBrowserProjects, saveBrowserPhoto, saveBrowserProject } from '@/lib/storage/browser'
import type { FurnitureFinish, FurnitureItem, RoomFinishes, RoomProject, SolverConfig, SolverViolation, UploadedPhoto, WallOpening } from '@/types/domain'
import type { CameraPreset } from '@/components/studio/Room3DView'

const Room3DView = dynamic(() => import('@/components/studio/Room3DView').then(module => module.Room3DView), {
  ssr: false,
  loading: () => <div className="flex min-h-[440px] items-center justify-center rounded-xl bg-[#ede9e1] text-sm text-[#79766f]">Preparing the 3D room…</div>,
})

const catalog = getAllCatalogItems()
const aiAdapter = new MockAIAdapter()
const defaultFinishes: RoomFinishes = {
  wallColor: '#ded9ce',
  wallFinish: 'paint',
  accentWall: false,
  floorFinish: 'warm-oak',
  rugFinish: 'jute',
  furniture: {},
}
const finishChoices: FurnitureFinish = { woodTone: 'white-oak', upholstery: 'linen', metal: 'matte-black' }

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
      targetBudget: 250000,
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
  const [viewMode, setViewMode] = useState<'2d' | 'split' | '3d'>('2d')
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric')
  const [panelTab, setPanelTab] = useState<'design' | 'finishes' | 'products'>('design')
  const [selectedSurface, setSelectedSurface] = useState<'walls' | 'floor' | 'furniture'>('furniture')
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const canvasRef = useRef<SVGSVGElement>(null)
  const layoutRef = useRef<FurnitureItem[]>([])
  const dragOffsetRef = useRef({ x: 0, y: 0 })

  const layout = project?.layout ?? []
  layoutRef.current = layout
  const roomWidth = project ? convertToInches(project.dimensions.width, project.dimensions.unit) : 192
  const roomHeight = project ? convertToInches(project.dimensions.length, project.dimensions.unit) : 216
  const selectedItem = layout.find(item => item.id === selectedId) ?? null
  const finishes = project?.finishes ?? defaultFinishes
  const selectedFurnitureFinish = selectedItem ? finishes.furniture[selectedItem.id] ?? finishChoices : finishChoices
  const paintSwatches = useMemo(() => {
    const palette = project?.designBrief?.colorLightingMaterials.palette
    return Array.from(new Set([
      '#f2eee5',
      '#ded9ce',
      '#c9baa5',
      '#aeb6a6',
      '#c7a69a',
      '#8e8d81',
      ...(palette ? Object.values(palette) : []),
    ]))
  }, [project])
  const selectedProductList = useMemo(() => selectedItem && project
    ? getFurnitureRecommendations(selectedItem, project.dimensions, project.requirements.aestheticStyle)
    : [], [project, selectedItem])
  const budgetPreference: ProductTier = project?.requirements.budgetTier === 'economy'
    ? 'budget'
    : project?.requirements.budgetTier === 'luxury' || project?.requirements.budgetTier === 'premium'
      ? 'luxury'
      : 'mid-range'
  const sortedProducts = useMemo(() => [...selectedProductList].sort((a, b) => Number(b.tier === budgetPreference) - Number(a.tier === budgetPreference)), [budgetPreference, selectedProductList])
  const estimatedTotalInr = useMemo(() => project?.layout.reduce((total, item) => {
    const options = getFurnitureRecommendations(item, project.dimensions, project.requirements.aestheticStyle)
    const selected = options.find(option => option.id === item.productId)
    const estimate = selected ?? options.find(option => option.tier === budgetPreference) ?? options[1]
    return total + (estimate?.priceInr ?? 0)
  }, 0) ?? 0, [budgetPreference, project])
  const formatPrice = (priceInr: number) => currency === 'INR'
    ? `₹${Math.round(priceInr).toLocaleString('en-IN')}`
    : `$${(priceInr / 83).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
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

  const updateRoomFinishes = async (update: Partial<RoomFinishes>) => {
    if (!project) return
    await persist({ ...project, finishes: { ...(project.finishes ?? defaultFinishes), ...update } })
  }

  const updateFurnitureFinish = async (update: Partial<FurnitureFinish>) => {
    if (!project || !selectedItem) return
    const currentFinish = project.finishes?.furniture[selectedItem.id] ?? finishChoices
    await updateRoomFinishes({
      furniture: {
        ...(project.finishes?.furniture ?? {}),
        [selectedItem.id]: { ...currentFinish, ...update },
      },
    })
  }

  const tryProductInRoom = async (product: FurnitureProduct) => {
    if (!project || !selectedItem) return
    const config: SolverConfig = {
      gridSize: 6,
      minClearance: 30,
      doorSwingClearance: 36,
      windowClearance: 12,
      wallHugOffset: 2,
      unit: project.dimensions.unit,
    }
    const roomBounds = getRoomBounds(project.dimensions, config)
    const currentBounds = getItemBounds(selectedItem, config)
    const candidate: FurnitureItem = {
      ...selectedItem,
      dimensions: product.dimensions,
      productId: product.id,
      variant: product.name,
    }
    const candidateBounds = getItemBounds(candidate, config)
    const wallOffset = config.unit === 'imperial' ? config.wallHugOffset : config.wallHugOffset / 2.54
    candidate.position = {
      x: Math.max(wallOffset, Math.min(selectedItem.position.x + (currentBounds.width - candidateBounds.width) / 2, roomBounds.width - candidateBounds.width - wallOffset)),
      y: Math.max(wallOffset, Math.min(selectedItem.position.y + (currentBounds.height - candidateBounds.height) / 2, roomBounds.height - candidateBounds.height - wallOffset)),
    }

    const candidateChecks = validateLayout([candidate], project.dimensions, config).violations
    const overlaps = project.layout
      .filter(item => item.id !== selectedItem.id && checkOverlap(candidate, item, config))
      .map(item => ({ type: 'overlap' as const, itemId: candidate.id, severity: 'error' as const, message: `${product.name} overlaps with ${item.name}` }))
    const blockingErrors = [...candidateChecks.filter(violation => violation.severity === 'error'), ...overlaps]
    if (blockingErrors.length) {
      setError(`${product.name} does not fit this placement: ${blockingErrors[0].message}. Choose a smaller pick or move the item first.`)
      return
    }

    const clearanceWarnings = [
      ...candidateChecks.filter(violation => violation.severity === 'warning'),
      ...project.layout
      .filter(item => item.id !== selectedItem.id)
      .flatMap(item => checkClearanceViolation(candidate, item, config)),
    ]
    setError('')
    setSolverSummary({
      score: Math.max(0, 100 - clearanceWarnings.length * 5),
      violations: clearanceWarnings,
    })
    const materialSummary = product.materials.join(' ').toLowerCase()
    const currentFinish = project.finishes?.furniture[selectedItem.id] ?? finishChoices
    const woodTone = (['teak', 'walnut', 'ash', 'white-oak'] as const)
      .find(tone => materialSummary.includes(tone.replaceAll('-', ' '))) ?? currentFinish.woodTone
    const upholstery = (['linen', 'velvet', 'boucle', 'leather'] as const)
      .find(fabric => materialSummary.includes(fabric) || (fabric === 'boucle' && materialSummary.includes('bouclé')))
      ?? currentFinish.upholstery
    const metal = materialSummary.includes('brass')
      ? 'brushed-brass'
      : materialSummary.includes('chrome')
        ? 'chrome'
        : currentFinish.metal
    const nextLayout = layoutRef.current.map(item => item.id === selectedItem.id
      ? { ...candidate, dimensions: product.dimensions, productId: product.id, variant: product.name }
      : item)
    const saved = await persist({
      ...project,
      layout: nextLayout,
      finishes: {
        ...(project.finishes ?? defaultFinishes),
        furniture: {
          ...(project.finishes?.furniture ?? {}),
          [selectedItem.id]: { woodTone, upholstery, metal },
        },
      },
    })
    if (!saved) return
    setNotice('Product fitted and synced')
    window.setTimeout(() => setNotice(''), 2200)
  }

  const setTargetBudget = async (value: number) => {
    if (!project || !Number.isFinite(value) || value < 0) return
    await persist({ ...project, requirements: { ...project.requirements, targetBudget: value } })
  }

  const setShoppingTier = async (tier: 'economy' | 'mid-range' | 'luxury') => {
    if (!project) return
    await persist({ ...project, requirements: { ...project.requirements, budgetTier: tier } })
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

  const getShoppingRows = () => project?.layout.map(item => {
    const options = getFurnitureRecommendations(item, project.dimensions, project.requirements.aestheticStyle)
    const product = options.find(option => option.id === item.productId)
      ?? options.find(option => option.tier === budgetPreference)
      ?? options[1]
    return { item, product }
  }).filter((row): row is { item: FurnitureItem; product: FurnitureProduct } => Boolean(row.product)) ?? []

  const exportShoppingCsv = () => {
    if (!project) return
    const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
    const rows = getShoppingRows()
    const csv = [
      ['RoomCraft shopping checklist', project.name].map(escape).join(','),
      ['Item', 'Recommended pick', 'Quantity', 'Dimensions (in)', 'Materials', 'Tier', 'Price', 'Currency'].map(escape).join(','),
      ...rows.map(({ item, product }) => [
        item.name,
        product.name,
        1,
        `${product.dimensions.width} × ${product.dimensions.depth} × ${product.dimensions.height ?? '-'}`,
        product.materials.join('; '),
        product.tier,
        currency === 'INR' ? product.priceInr : Math.round(product.priceInr / 83),
        currency,
      ].map(escape).join(',')),
      ['Estimated total', '', '', '', '', '', currency === 'INR' ? estimatedTotalInr : Math.round(estimatedTotalInr / 83), currency].map(escape).join(','),
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-shopping-checklist.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const printShoppingChecklist = () => {
    if (!project) return
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setError('Allow pop-ups to print the shopping checklist.')
      return
    }
    printWindow.opener = null
    const escape = (value: string) => value.replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character] ?? character)
    const rows = getShoppingRows().map(({ item, product }) => `
      <tr><td>${escape(item.name)}</td><td>${escape(product.name)}</td><td>${product.dimensions.width} × ${product.dimensions.depth} × ${product.dimensions.height ?? '-'} in</td><td>${escape(product.materials.join(', '))}</td><td>${escape(formatPrice(product.priceInr))}</td><td>□</td></tr>
    `).join('')
    printWindow.document.write(`<!doctype html><html><head><title>${escape(project.name)} shopping checklist</title><style>body{font:14px Arial,sans-serif;color:#292720;padding:32px}h1{font-size:24px}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #d9d4cb;padding:10px;text-align:left}th{background:#f4f1eb}footer{margin-top:24px;color:#68645c}</style></head><body><h1>${escape(project.name)} · Shopping checklist</h1><p>${project.layout.length} items · ${escape(formatPrice(estimatedTotalInr))} estimated total</p><table><thead><tr><th>Room item</th><th>Pick</th><th>Dimensions</th><th>Materials</th><th>Estimate</th><th>Purchased</th></tr></thead><tbody>${rows}</tbody></table><footer>Planning estimates only; confirm dimensions, prices and availability with the seller.</footer><script>window.onload=()=>window.print()</script></body></html>`)
    printWindow.document.close()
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
      <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-2 border-b border-[#e7e2d9] bg-white px-4 py-2 lg:px-8">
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
        <div role="group" aria-label="Room view" className="flex items-center rounded-xl border border-[#e8e4da] bg-[#f7f5f0] p-1">
          {([
            ['2d', '2D Blueprint'],
            ['split', 'Split View'],
            ['3d', '3D Studio'],
          ] as const).map(([mode, label]) => (
            <button key={mode} type="button" aria-pressed={viewMode === mode} onClick={() => setViewMode(mode)} className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition sm:px-3 ${viewMode === mode ? 'bg-white text-[#292720] shadow-sm' : 'text-[#79766f] hover:text-[#292720]'}`}>
              {label}
            </button>
          ))}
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
              <div className="flex flex-wrap items-center gap-2">
                {viewMode !== '2d' && (
                  <div role="group" aria-label="3D camera angle" className="flex rounded-lg border border-[#e8e4da] bg-white p-1">
                    {([
                      ['isometric', 'Isometric'],
                      ['walkthrough', 'Eye-level'],
                      ['top-down', 'Top-down'],
                    ] as const).map(([preset, label]) => (
                      <button key={preset} type="button" aria-pressed={cameraPreset === preset} onClick={() => setCameraPreset(preset)} className={`rounded-md px-2 py-1 text-[10px] ${cameraPreset === preset ? 'bg-[#292720] text-white' : 'text-[#79766f]'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                <span className="rounded-full bg-white px-3 py-1.5 text-xs text-[#79766f] shadow-sm">{layout.length} pieces · {project.dimensions.width} × {project.dimensions.length} ft</span>
              </div>
            </div>
            <div className={`min-h-[440px] flex-1 rounded-2xl border border-[#e3ded4] bg-[#eeece6] ${viewMode === 'split' ? 'grid max-h-[72vh] grid-cols-1 gap-2 overflow-y-auto p-2 xl:grid-cols-2' : 'flex items-center justify-center overflow-hidden p-4 sm:p-8'}`}>
              {viewMode !== '3d' && <div className={`relative flex min-w-0 items-center justify-center ${viewMode === 'split' ? 'h-[440px] min-h-[440px] rounded-xl bg-[#eeece6] p-3' : 'h-full w-full'}`}>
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
              </div>}
              {viewMode !== '2d' && (
                <div className={viewMode === 'split' ? 'h-[440px] min-w-0' : 'min-w-0 flex-1'}>
                  <Room3DView
                    project={project}
                    selectedId={selectedId}
                    finishes={finishes}
                    cameraPreset={cameraPreset}
                    compact={viewMode === 'split'}
                    onSelectItem={id => {
                      setSelectedId(id)
                      setSelectedSurface('furniture')
                      setPanelTab('finishes')
                    }}
                    onMoveItem={(id, position) => {
                      const nextLayout = layoutRef.current.map(item => item.id === id ? { ...item, position } : item)
                      updateLayout(nextLayout)
                    }}
                    onCommitLayout={() => void saveLayout(layoutRef.current)}
                    onSelectSurface={surface => {
                      setSelectedId(null)
                      setSelectedSurface(surface)
                      setPanelTab('finishes')
                    }}
                  />
                </div>
              )}
            </div>
          </section>

          <aside className="border-t border-[#e7e2d9] bg-white p-5 lg:border-l lg:border-t-0 lg:p-6">
            <div role="tablist" aria-label="Room inspector" className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-[#f7f5f0] p-1">
              {([
                ['design', 'Design'],
                ['finishes', 'Finishes'],
                ['products', 'Picks'],
              ] as const).map(([tab, label]) => (
                <button key={tab} type="button" role="tab" aria-selected={panelTab === tab} onClick={() => setPanelTab(tab)} className={`rounded-lg px-2 py-2 text-xs font-medium transition ${panelTab === tab ? 'bg-white text-[#292720] shadow-sm' : 'text-[#79766f]'}`}>
                  {label}
                </button>
              ))}
            </div>
            {panelTab === 'design' && <div>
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
            </div>}

            {panelTab === 'finishes' && (
              <div className="space-y-5">
                <div>
                  <p className="label">Customize surface & finish</p>
                  <p className="text-xs leading-relaxed text-[#79766f]">Select a wall, floor, or furniture piece in the 3D view, or choose it below.</p>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#f7f5f0] p-1">
                  {([
                    ['walls', 'Walls'],
                    ['floor', 'Floor'],
                    ['furniture', 'Furniture'],
                  ] as const).map(([surface, label]) => (
                    <button key={surface} type="button" aria-pressed={selectedSurface === surface} onClick={() => setSelectedSurface(surface)} className={`rounded-md px-2 py-1.5 text-[11px] ${selectedSurface === surface ? 'bg-white shadow-sm' : 'text-[#79766f]'}`}>{label}</button>
                  ))}
                </div>

                {selectedSurface === 'walls' && (
                  <div className="space-y-4">
                    <label className="block">
                      <span className="label">Paint color</span>
                      <span className="flex items-center gap-3">
                        <input type="color" value={finishes.wallColor} onChange={event => void updateRoomFinishes({ wallColor: event.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-[#e8e4da] bg-white p-1" aria-label="Custom wall paint color" />
                        <span className="font-mono text-xs uppercase text-[#79766f]">{finishes.wallColor}</span>
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {paintSwatches.map(color => (
                        <button key={color} type="button" onClick={() => void updateRoomFinishes({ wallColor: color })} aria-label={`Use wall color ${color}`} aria-pressed={finishes.wallColor.toLowerCase() === color.toLowerCase()} className={`h-8 w-8 rounded-full border ${finishes.wallColor.toLowerCase() === color.toLowerCase() ? 'border-[#292720] ring-2 ring-[#c86d51] ring-offset-2' : 'border-black/10'}`} style={{ backgroundColor: color }} />
                      ))}
                    </div>
                    <label className="block">
                      <span className="label">Wall treatment</span>
                      <select className="input" value={finishes.wallFinish} onChange={event => void updateRoomFinishes({ wallFinish: event.target.value as RoomFinishes['wallFinish'] })}>
                        <option value="paint">Smooth paint</option>
                        <option value="limewash">Textured limewash</option>
                        <option value="brick">Exposed brick</option>
                        <option value="fluted-wood">Fluted wood paneling</option>
                      </select>
                    </label>
                    <label className="flex items-center justify-between rounded-xl bg-[#f8f6f2] p-3 text-sm">
                      <span>Accent north wall</span>
                      <input type="checkbox" checked={finishes.accentWall} onChange={event => void updateRoomFinishes({ accentWall: event.target.checked })} className="h-4 w-4 accent-[#bc674d]" />
                    </label>
                  </div>
                )}

                {selectedSurface === 'floor' && (
                  <div className="space-y-4">
                    <label className="block">
                      <span className="label">Flooring</span>
                      <select className="input" value={finishes.floorFinish} onChange={event => void updateRoomFinishes({ floorFinish: event.target.value as RoomFinishes['floorFinish'] })}>
                        <option value="warm-oak">Warm oak hardwood</option>
                        <option value="herringbone">Herringbone parquet</option>
                        <option value="vitrified-tile">Matte vitrified tile</option>
                        <option value="marble">Italian marble</option>
                        <option value="polished-concrete">Polished concrete</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="label">Area rug overlay</span>
                      <select className="input" value={finishes.rugFinish} onChange={event => void updateRoomFinishes({ rugFinish: event.target.value as RoomFinishes['rugFinish'] })}>
                        <option value="jute">Natural jute</option>
                        <option value="persian">Persian wool</option>
                        <option value="boucle">Bouclé</option>
                      </select>
                    </label>
                  </div>
                )}

                {selectedSurface === 'furniture' && (
                  <div className="space-y-4">
                    <label className="block">
                      <span className="label">Furniture piece</span>
                      <select className="input" value={selectedItem?.id ?? ''} onChange={event => setSelectedId(event.target.value || null)}>
                        <option value="">Choose placed furniture</option>
                        {layout.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </label>
                    {selectedItem ? (
                      <>
                        <p className="text-sm font-medium">{selectedItem.name} · {selectedItem.dimensions.width} × {selectedItem.dimensions.depth} in</p>
                        <label className="block">
                          <span className="label">Wood tone</span>
                          <select className="input" value={selectedFurnitureFinish.woodTone} onChange={event => void updateFurnitureFinish({ woodTone: event.target.value as FurnitureFinish['woodTone'] })}>
                            <option value="teak">Teak</option><option value="walnut">Walnut</option><option value="ash">Ash</option><option value="white-oak">White oak</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="label">Upholstery fabric</span>
                          <select className="input" value={selectedFurnitureFinish.upholstery} onChange={event => void updateFurnitureFinish({ upholstery: event.target.value as FurnitureFinish['upholstery'] })}>
                            <option value="linen">Linen</option><option value="velvet">Velvet</option><option value="boucle">Bouclé</option><option value="leather">Leather</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="label">Metal hardware</span>
                          <select className="input" value={selectedFurnitureFinish.metal} onChange={event => void updateFurnitureFinish({ metal: event.target.value as FurnitureFinish['metal'] })}>
                            <option value="matte-black">Matte black</option><option value="brushed-brass">Brushed brass</option><option value="chrome">Chrome</option>
                          </select>
                        </label>
                        <button type="button" onClick={() => void updateItem(selectedItem.id, { rotation: (selectedItem.rotation + 90) % 360 })} className="btn btn-secondary w-full"><RotateCw size={14} /> Rotate 90° in both views</button>
                      </>
                    ) : <p className="rounded-lg bg-[#f8f6f2] p-3 text-xs text-[#79766f]">Add or select a furniture piece to customize its materials.</p>}
                  </div>
                )}
              </div>
            )}

            {panelTab === 'products' && (
              <div>
                <div className="mb-4">
                  <p className="label">Real-life furniture picks</p>
                  <p className="text-xs leading-relaxed text-[#79766f]">Dimensioned reference pieces matched to your room and {project.requirements.aestheticStyle.replaceAll('-', ' ')} style.</p>
                </div>
                <label className="mb-4 block">
                  <span className="label">Furniture slot</span>
                  <select className="input" value={selectedItem?.id ?? ''} onChange={event => setSelectedId(event.target.value || null)}>
                    <option value="">Choose placed furniture</option>
                    {layout.map(item => <option key={item.id} value={item.id}>{item.name} · {item.dimensions.width} × {item.dimensions.depth} in</option>)}
                  </select>
                </label>
                <label className="mb-4 block">
                  <span className="label">Shopping tier</span>
                  <select className="input" value={budgetPreference} onChange={event => void setShoppingTier(event.target.value as 'economy' | 'mid-range' | 'luxury')}>
                    <option value="budget">Budget</option><option value="mid-range">Mid-range</option><option value="luxury">Luxury</option>
                  </select>
                </label>
                {selectedItem ? (
                  <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
                    {sortedProducts.map(product => {
                      const roomWidthIn = convertToInches(project.dimensions.width, project.dimensions.unit)
                      const roomDepthIn = convertToInches(project.dimensions.length, project.dimensions.unit)
                      const fits = (product.dimensions.width <= roomWidthIn && product.dimensions.depth <= roomDepthIn)
                        || (product.dimensions.depth <= roomWidthIn && product.dimensions.width <= roomDepthIn)
                      return (
                        <article key={product.id} className={`rounded-xl border p-3 ${product.id === selectedItem.productId ? 'border-[#bc674d] bg-[#fcf8f5]' : 'border-[#e8e4da]'}`}>
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-medium">{product.name}</h3>
                              <p className="text-[11px] capitalize text-[#8c887f]">{product.tier} · {project.requirements.aestheticStyle.replaceAll('-', ' ')}</p>
                            </div>
                            <span className="shrink-0 text-sm font-semibold text-[#80523c]">{formatPrice(product.priceInr)}</span>
                          </div>
                          <p className="text-xs text-[#68645c]">{product.dimensions.width} × {product.dimensions.depth} × {product.dimensions.height ?? '—'} in</p>
                          <div className="my-2 flex flex-wrap gap-1">
                            {product.materials.map(material => <span key={material} className="rounded-full bg-[#f4f1eb] px-2 py-0.5 text-[10px] text-[#777168]">{material}</span>)}
                          </div>
                          <p className="mb-3 text-[11px] leading-relaxed text-[#79766f]">{fits ? product.whyItFits : 'This footprint exceeds the room dimensions.'}</p>
                          <button type="button" disabled={!fits || product.id === selectedItem.productId} onClick={() => void tryProductInRoom(product)} className="btn btn-secondary w-full py-2 text-xs">
                            {product.id === selectedItem.productId ? <><Check size={14} /> In your room</> : <><ShoppingBag size={14} /> Try in 3D room</>}
                          </button>
                        </article>
                      )
                    })}
                  </div>
                ) : <p className="rounded-xl bg-[#f8f6f2] p-4 text-xs leading-relaxed text-[#79766f]">Select a placed item from the list to see dimension-matched products. Add furniture from the Design tab first.</p>}
                <p className="mt-3 text-[10px] leading-relaxed text-[#969188]">Prices and product names are planning references, not live retailer listings. Confirm availability and final dimensions with a seller.</p>
              </div>
            )}

            <section className="mt-5 rounded-xl border border-[#e8e4da] bg-[#fcfbf8] p-3">
              <div className="mb-2 flex items-center justify-between">
                <div><p className="label mb-0">Room cost estimate</p><p className="mt-1 text-[10px] text-[#969188]">{layout.length} items · indicative BOM</p></div>
                <div className="flex rounded-lg bg-[#f1ede6] p-0.5">
                  {(['INR', 'USD'] as const).map(option => <button key={option} type="button" aria-pressed={currency === option} onClick={() => setCurrency(option)} className={`rounded px-2 py-1 text-[10px] ${currency === option ? 'bg-white shadow-sm' : 'text-[#79766f]'}`}>{option === 'INR' ? '₹' : '$'}</button>)}
                </div>
              </div>
              <p className="font-display text-2xl">{formatPrice(estimatedTotalInr)}</p>
              <p className={`mt-1 text-xs ${(project.requirements.targetBudget ?? 250000) >= estimatedTotalInr ? 'text-[#57715c]' : 'text-[#a64c3c]'}`}>
                {(project.requirements.targetBudget ?? 250000) >= estimatedTotalInr ? 'Within' : 'Over'} target · {formatPrice(Math.abs((project.requirements.targetBudget ?? 250000) - estimatedTotalInr))}
              </p>
              <label className="mt-3 block">
                <span className="label">Target budget · INR</span>
                <input className="input" type="number" min="0" step="5000" value={project.requirements.targetBudget ?? 250000} onChange={event => {
                  const targetBudget = Number(event.target.value)
                  setProject(current => current ? { ...current, requirements: { ...current.requirements, targetBudget } } : current)
                }} onBlur={event => void setTargetBudget(Number(event.target.value))} />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={exportShoppingCsv} className="btn btn-secondary py-2 text-[11px]"><Download size={13} /> CSV checklist</button>
                <button type="button" onClick={printShoppingChecklist} className="btn btn-secondary py-2 text-[11px]"><Printer size={13} /> Print</button>
              </div>
              {currency === 'USD' && <p className="mt-2 text-[10px] text-[#969188]">USD uses an approximate ₹83 per $1 conversion.</p>}
            </section>
          </aside>
        </div>
      )}
    </main>
  )
}