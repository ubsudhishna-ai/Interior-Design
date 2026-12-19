'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { FurnitureFinish, FurnitureItem, RoomFinishes, RoomProject, WallOpening } from '@/types/domain'
import { convertToInches } from '@/lib/solver'

export type CameraPreset = 'isometric' | 'walkthrough' | 'top-down'

interface Room3DViewProps {
  project: RoomProject
  selectedId: string | null
  finishes: RoomFinishes
  cameraPreset: CameraPreset
  compact: boolean
  onSelectItem: (id: string) => void
  onMoveItem: (id: string, position: { x: number; y: number }) => void
  onCommitLayout: () => void
  onSelectSurface: (surface: 'walls' | 'floor') => void
}

const wallThickness = 0.18
const baseboardHeight = 0.32
const woodColors: Record<FurnitureFinish['woodTone'], string> = {
  teak: '#9b6039',
  walnut: '#553a2c',
  ash: '#b7a488',
  'white-oak': '#c6ad83',
}
const fabricColors: Record<FurnitureFinish['upholstery'], string> = {
  linen: '#b4a58c',
  velvet: '#68756d',
  boucle: '#ded4c4',
  leather: '#80523c',
}
const metalColors: Record<FurnitureFinish['metal'], string> = {
  'matte-black': '#262626',
  'brushed-brass': '#b08b50',
  chrome: '#aeb4b6',
}

function isPointerCaptureTarget(target: EventTarget | null): target is EventTarget & Pick<Element, 'setPointerCapture' | 'releasePointerCapture'> {
  return target !== null && 'setPointerCapture' in target && 'releasePointerCapture' in target
}

function makeTexture(kind: 'floor' | 'wall', finish: string): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) return null

  const isStone = finish === 'vitrified-tile' || finish === 'marble' || finish === 'polished-concrete'
  context.fillStyle = kind === 'floor'
    ? finish === 'marble' ? '#d9d4ca' : finish === 'polished-concrete' ? '#aaa69d' : isStone ? '#d2cec5' : '#9d7958'
    : finish === 'brick' ? '#9a6857' : finish === 'limewash' ? '#d9d1c3' : '#ded9ce'
  context.fillRect(0, 0, canvas.width, canvas.height)

  if (kind === 'floor' && !isStone) {
    const plankHeight = finish === 'herringbone' ? 42 : 64
    for (let row = 0; row < canvas.height; row += plankHeight) {
      const offset = finish === 'herringbone' ? (row % (plankHeight * 2) ? 80 : 0) : 0
      context.fillStyle = row % 2 ? '#a68462' : '#b18e69'
      context.fillRect(0, row, canvas.width, plankHeight - 2)
      context.strokeStyle = 'rgba(74,49,32,.24)'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(0, row + plankHeight)
      context.lineTo(canvas.width, row + plankHeight)
      context.moveTo(offset, row)
      context.lineTo(offset, row + plankHeight)
      context.stroke()
      for (let x = offset + 160; x < canvas.width; x += 160) {
        context.beginPath()
        context.moveTo(x, row)
        context.lineTo(x, row + plankHeight)
        context.stroke()
      }
    }
  } else if (kind === 'floor') {
    const step = finish === 'marble' ? 256 : 128
    context.strokeStyle = finish === 'marble' ? 'rgba(118,111,101,.26)' : 'rgba(95,89,80,.3)'
    context.lineWidth = 3
    for (let x = 0; x <= canvas.width; x += step) {
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x, canvas.height)
      context.stroke()
    }
    for (let y = 0; y <= canvas.height; y += step) {
      context.beginPath()
      context.moveTo(0, y)
      context.lineTo(canvas.width, y)
      context.stroke()
    }
    if (finish === 'marble') {
      context.strokeStyle = 'rgba(255,255,255,.35)'
      context.lineWidth = 5
      context.beginPath()
      context.moveTo(0, 350)
      context.bezierCurveTo(170, 260, 260, 470, 512, 310)
      context.stroke()
    }
  } else if (finish === 'brick') {
    context.strokeStyle = 'rgba(75,42,34,.5)'
    context.lineWidth = 4
    for (let row = 0; row <= canvas.height; row += 42) {
      context.beginPath()
      context.moveTo(0, row)
      context.lineTo(canvas.width, row)
      context.stroke()
      const offset = row % 84 ? 0 : 64
      for (let x = offset; x <= canvas.width; x += 128) {
        context.beginPath()
        context.moveTo(x, row)
        context.lineTo(x, row + 42)
        context.stroke()
      }
    }
  } else {
    for (let index = 0; index < 1400; index += 1) {
      const x = (index * 97) % canvas.width
      const y = (index * 193) % canvas.height
      context.fillStyle = index % 2 ? 'rgba(255,255,255,.035)' : 'rgba(67,58,47,.035)'
      context.fillRect(x, y, 2, 2)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(kind === 'floor' ? 3 : 1, kind === 'floor' ? 3 : 1)
  return texture
}

function roomPoint(item: FurnitureItem, roomWidth: number, roomDepth: number) {
  const rotated = item.rotation % 180 === 90
  const width = rotated ? item.dimensions.depth : item.dimensions.width
  const depth = rotated ? item.dimensions.width : item.dimensions.depth
  return [
    (item.position.x + width / 2) / 12 - roomWidth / 2,
    0,
    (item.position.y + depth / 2) / 12 - roomDepth / 2,
  ] as const
}

function CameraDirector({
  preset,
  project,
  selectedItem,
  compact,
}: {
  preset: CameraPreset
  project: RoomProject
  selectedItem: FurnitureItem | null
  compact: boolean
}) {
  const { camera, controls } = useThree()
  const destination = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const transitioning = useRef(true)
  const roomWidth = convertToInches(project.dimensions.width, project.dimensions.unit) / 12
  const roomDepth = convertToInches(project.dimensions.length, project.dimensions.unit) / 12
  const ceiling = convertToInches(project.dimensions.ceilingHeight, project.dimensions.unit) / 12

  useEffect(() => {
    transitioning.current = true
    const focus = selectedItem ? roomPoint(selectedItem, roomWidth, roomDepth) : [0, 0, 0]
    target.current.set(focus[0], selectedItem ? 0.8 : 0, focus[2])
    if (selectedItem) {
      const direction = new THREE.Vector3(roomWidth * 0.34, ceiling * 0.48, roomDepth * 0.38)
      destination.current.set(focus[0], focus[1] + direction.y, focus[2]).add(direction)
      return
    }

    const distance = Math.max(roomWidth, roomDepth) * (compact ? 1.55 : 1.5)
    if (preset === 'walkthrough') destination.current.set(0, Math.min(ceiling * 0.48, 5), distance * 1.15)
    else if (preset === 'top-down') destination.current.set(0, distance * 1.1, 0.01)
    else destination.current.set(distance * 0.72, distance * 0.72, distance * 0.82)
  }, [ceiling, compact, preset, roomDepth, roomWidth, selectedItem])

  useFrame((_, delta) => {
    if (!transitioning.current) return
    const blend = 1 - Math.exp(-delta * 3)
    camera.position.lerp(destination.current, blend)
    camera.lookAt(target.current)
    if (controls && 'target' in controls && 'update' in controls) {
      const controlTarget = controls.target
      if (controlTarget instanceof THREE.Vector3 && typeof controls.update === 'function') {
        controlTarget.lerp(target.current, blend)
        controls.update()
      }
    }
    if (camera.position.distanceTo(destination.current) < 0.02) transitioning.current = false
  })

  return null
}

function WallPanel({
  wall,
  start,
  end,
  bottom,
  top,
  roomWidth,
  roomDepth,
  color,
  finish,
  texture,
  onSelect,
}: {
  wall: WallOpening['wall']
  start: number
  end: number
  bottom: number
  top: number
  roomWidth: number
  roomDepth: number
  color: string
  finish: string
  texture: THREE.CanvasTexture | null
  onSelect: () => void
}) {
  if (end <= start || top <= bottom) return null
  const horizontal = wall === 'north' || wall === 'south'
  const center = (start + end) / 2 - (horizontal ? roomWidth : roomDepth) / 2
  const position: [number, number, number] = horizontal
    ? [center, (bottom + top) / 2, (wall === 'north' ? -1 : 1) * roomDepth / 2]
    : [(wall === 'west' ? -1 : 1) * roomWidth / 2, (bottom + top) / 2, center]
  const size: [number, number, number] = horizontal
    ? [end - start, top - bottom, wallThickness]
    : [wallThickness, top - bottom, end - start]

  return (
    <mesh position={position} castShadow receiveShadow onPointerDown={event => { event.stopPropagation(); onSelect() }}>
      <boxGeometry args={size} />
      <meshStandardMaterial map={texture ?? undefined} color={color} roughness={finish === 'brick' ? 0.94 : 0.82} />
    </mesh>
  )
}

function RoomWall({
  wall,
  roomWidth,
  roomDepth,
  height,
  openings,
  finish,
  color,
  hidden,
  texture,
  groupRef,
  onSelect,
}: {
  wall: WallOpening['wall']
  roomWidth: number
  roomDepth: number
  height: number
  openings: WallOpening[]
  finish: RoomFinishes['wallFinish']
  color: string
  hidden: boolean
  texture: THREE.CanvasTexture | null
  groupRef: (node: THREE.Group | null) => void
  onSelect: () => void
}) {
  const wallLength = wall === 'north' || wall === 'south' ? roomWidth : roomDepth
  const wallOpenings = openings.filter(opening => opening.wall === wall)
  const intervals = wallOpenings
    .map(opening => ({
      opening,
      start: Math.max(0, opening.position * wallLength - opening.width / 24),
      end: Math.min(wallLength, opening.position * wallLength + opening.width / 24),
    }))
    .sort((a, b) => a.start - b.start)
  let cursor = 0
  const panels: Array<{ start: number; end: number }> = []
  for (const interval of intervals) {
    if (interval.start > cursor) panels.push({ start: cursor, end: interval.start })
    cursor = Math.max(cursor, interval.end)
  }
  if (cursor < wallLength) panels.push({ start: cursor, end: wallLength })
  return (
    <group ref={groupRef} visible={!hidden}>
      {panels.map(panel => (
        <WallPanel key={`${wall}-${panel.start}`} {...panel} wall={wall} bottom={0} top={height} roomWidth={roomWidth} roomDepth={roomDepth} color={color} finish={finish} texture={texture} onSelect={onSelect} />
      ))}
      {intervals.map(({ opening, start, end }) => {
        const sill = opening.type === 'window' ? 2.5 : 0
        const cutTop = opening.type === 'door' ? Math.min(height, (opening.height ?? 80) / 12) : Math.min(height, sill + (opening.height ?? 48) / 12)
        const center = (start + end) / 2 - wallLength / 2
        const horizontal = wall === 'north' || wall === 'south'
        const wallOffset = (wall === 'north' ? -1 : wall === 'south' ? 1 : wall === 'west' ? -1 : 1)
        const framePosition: [number, number, number] = horizontal
          ? [center, sill + (cutTop - sill) / 2, wallOffset * roomDepth / 2]
          : [wallOffset * roomWidth / 2, sill + (cutTop - sill) / 2, center]

        return (
          <group key={opening.id}>
            {opening.type === 'window' && sill > 0 && (
              <WallPanel wall={wall} start={start} end={end} bottom={0} top={sill} roomWidth={roomWidth} roomDepth={roomDepth} color={color} finish={finish} texture={texture} onSelect={onSelect} />
            )}
            {cutTop < height && (
              <WallPanel wall={wall} start={start} end={end} bottom={cutTop} top={height} roomWidth={roomWidth} roomDepth={roomDepth} color={color} finish={finish} texture={texture} onSelect={onSelect} />
            )}
            {opening.type === 'window' ? (
              <>
                <mesh position={framePosition} onPointerDown={event => { event.stopPropagation(); onSelect() }}>
                  <boxGeometry args={horizontal ? [end - start, cutTop - sill, 0.12] : [0.12, cutTop - sill, end - start]} />
                  <meshStandardMaterial color="#f4eee2" roughness={0.45} />
                </mesh>
                <mesh position={framePosition} onPointerDown={event => { event.stopPropagation(); onSelect() }}>
                  <boxGeometry args={horizontal ? [end - start - 0.12, cutTop - sill - 0.12, 0.05] : [0.05, cutTop - sill - 0.12, end - start - 0.12]} />
                  <meshPhysicalMaterial color="#b9d9df" transparent opacity={0.42} roughness={0.08} transmission={0.42} />
                </mesh>
                <spotLight
                  position={horizontal ? [center, sill + 1, wallOffset * roomDepth / 2] : [wallOffset * roomWidth / 2, sill + 1, center]}
                  color="#fff0d4"
                  intensity={13}
                  distance={roomDepth + roomWidth}
                  angle={0.46}
                  penumbra={0.9}
                />
              </>
            ) : (
              <>
                <group
                  position={horizontal
                    ? [start - wallLength / 2, 0, wallOffset * roomDepth / 2]
                    : [wallOffset * roomWidth / 2, 0, start - wallLength / 2]}
                  rotation-y={horizontal ? (wall === 'north' ? -0.85 : 0.85) : (wall === 'west' ? 0.85 : -0.85)}
                >
                  <mesh position={[opening.width / 24, cutTop / 2, 0]} castShadow onPointerDown={event => { event.stopPropagation(); onSelect() }}>
                    <boxGeometry args={[opening.width / 12, cutTop, 0.12]} />
                    <meshStandardMaterial color="#9b6949" roughness={0.68} />
                  </mesh>
                </group>
                <mesh
                  position={horizontal
                    ? [center, 0.015, wallOffset * roomDepth / 2]
                    : [wallOffset * roomWidth / 2, 0.015, center]}
                  rotation-x={-Math.PI / 2}
                  rotation-y={horizontal ? 0 : Math.PI / 2}
                >
                  <ringGeometry args={[Math.max(0.01, opening.width / 24 - 0.025), opening.width / 24, 28, 1, 0, Math.PI / 2]} />
                  <meshBasicMaterial color="#bd9b67" transparent opacity={0.48} side={THREE.DoubleSide} />
                </mesh>
              </>
            )}
          </group>
        )
      })}
      <mesh
        position={wall === 'north' || wall === 'south'
          ? [0, baseboardHeight / 2, (wall === 'north' ? -1 : 1) * roomDepth / 2]
          : [(wall === 'west' ? -1 : 1) * roomWidth / 2, baseboardHeight / 2, 0]}
        castShadow
        onPointerDown={event => { event.stopPropagation(); onSelect() }}
      >
        <boxGeometry args={wall === 'north' || wall === 'south' ? [roomWidth, baseboardHeight, wallThickness * 1.2] : [wallThickness * 1.2, baseboardHeight, roomDepth]} />
        <meshStandardMaterial color="#eee8dd" roughness={0.65} />
      </mesh>
      {finish === 'fluted-wood' && wall === 'north' && Array.from({ length: Math.floor(roomWidth * 3) }, (_, index) => (
        <mesh key={`flute-${index}`} onPointerDown={event => { event.stopPropagation(); onSelect() }} position={[-roomWidth / 2 + (index + 0.5) / 3, height / 2, -roomDepth / 2 + wallThickness * 0.58]}>
          <boxGeometry args={[0.035, Math.max(0, height - baseboardHeight), 0.035]} />
          <meshStandardMaterial color={index % 2 ? '#855536' : '#a06b44'} roughness={0.78} />
        </mesh>
      ))}
    </group>
  )
}

function FurnitureModel({
  item,
  finish,
  selected,
  roomWidth,
  roomDepth,
  rugFinish,
  onSelect,
  onMove,
  onCommit,
}: {
  item: FurnitureItem
  finish: FurnitureFinish
  selected: boolean
  roomWidth: number
  roomDepth: number
  rugFinish: RoomFinishes['rugFinish']
  onSelect: () => void
  onMove: (position: { x: number; y: number }) => void
  onCommit: () => void
}) {
  const dragging = useRef(false)
  const width = item.dimensions.width / 12
  const depth = item.dimensions.depth / 12
  const height = (item.dimensions.height ?? 30) / 12
  const bodyHeight = Math.max(0.4, Math.min(height, 7.5))
  const name = item.name.toLowerCase()
  const wood = woodColors[finish.woodTone]
  const fabric = item.color ?? fabricColors[finish.upholstery]
  const metal = metalColors[finish.metal]
  const point = roomPoint(item, roomWidth, roomDepth)
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    onSelect()
    if (!item.locked && isPointerCaptureTarget(event.target)) {
      dragging.current = true
      event.target.setPointerCapture(event.pointerId)
    }
  }
  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current || !isPointerCaptureTarget(event.target)) return
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const intersection = event.ray.intersectPlane(plane, new THREE.Vector3())
    if (!intersection) return
    const rotated = item.rotation % 180 === 90
    const boundsWidth = rotated ? item.dimensions.depth : item.dimensions.width
    const boundsDepth = rotated ? item.dimensions.width : item.dimensions.depth
    const x = (intersection.x + roomWidth / 2) * 12 - boundsWidth / 2
    const y = (intersection.z + roomDepth / 2) * 12 - boundsDepth / 2
    onMove({
      x: Math.max(0, Math.min(x, roomWidth * 12 - boundsWidth)),
      y: Math.max(0, Math.min(y, roomDepth * 12 - boundsDepth)),
    })
  }
  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return
    dragging.current = false
    if (isPointerCaptureTarget(event.target)) event.target.releasePointerCapture(event.pointerId)
    onCommit()
  }

  const legPositions: Array<[number, number, number]> = [
    [-width * 0.42, 0.2, -depth * 0.36],
    [width * 0.42, 0.2, -depth * 0.36],
    [-width * 0.42, 0.2, depth * 0.36],
    [width * 0.42, 0.2, depth * 0.36],
  ]

  return (
    <group
      position={point}
      rotation-y={-item.rotation * Math.PI / 180}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {name.includes('bed') ? (
        <>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow><boxGeometry args={[width, 0.42, depth]} /><meshStandardMaterial color={wood} roughness={0.72} /></mesh>
          <mesh position={[0, 0.64, 0.02]} castShadow><boxGeometry args={[width * 0.94, 0.22, depth * 0.94]} /><meshStandardMaterial color="#f0ece4" roughness={0.9} /></mesh>
          <mesh position={[0, 1.76, -depth * 0.42]} castShadow><boxGeometry args={[width * 1.02, 2.55, 0.18]} /><meshStandardMaterial color={wood} roughness={0.64} /></mesh>
          {[-0.22, 0.22].map((x, index) => <mesh key={`pillow-${index}`} position={[x * width, 0.84, -depth * 0.28]} rotation-x={-0.1} castShadow><boxGeometry args={[width * 0.32, 0.16, depth * 0.2]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>)}
          <mesh position={[0, 0.79, depth * 0.19]} castShadow><boxGeometry args={[width * 0.95, 0.1, depth * 0.36]} /><meshStandardMaterial color={fabric} roughness={0.9} /></mesh>
        </>
      ) : name.includes('sofa') || name.includes('chair') || item.category === 'seating' ? (
        <>
          {legPositions.map((position, index) => <mesh key={`leg-${index}`} position={position} castShadow><cylinderGeometry args={[0.055, 0.07, 0.4, 8]} /><meshStandardMaterial color={metal} metalness={0.55} roughness={0.42} /></mesh>)}
          <mesh position={[0, 1.02, 0]} castShadow><boxGeometry args={[width * 0.88, 0.38, depth * 0.72]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
          <mesh position={[0, 1.68, -depth * 0.38]} castShadow><boxGeometry args={[width * 0.9, 1.32, depth * 0.18]} /><meshStandardMaterial color={fabric} roughness={0.9} /></mesh>
          {[-1, 1].map(side => <mesh key={`arm-${side}`} position={[side * width * 0.46, 1.22, depth * 0.02]} castShadow><boxGeometry args={[width * 0.11, 0.72, depth * 0.78]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>)}
          {[-0.25, 0.25].map((offset, index) => <mesh key={`cushion-${index}`} position={[offset * width, 1.23, -depth * 0.08]} castShadow><boxGeometry args={[width * 0.38, 0.17, depth * 0.3]} /><meshStandardMaterial color={index ? '#d3c8b7' : fabric} roughness={0.96} /></mesh>)}
        </>
      ) : name.includes('plant') || item.catalogId === 'planter' || item.category === 'outdoor' ? (
        <group>
          <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.32, 0.24, 0.56, 16]} /><meshStandardMaterial color="#b86f4e" roughness={0.88} /></mesh>
          <mesh position={[0, 0.82, 0]}><cylinderGeometry args={[0.035, 0.05, 0.7, 8]} /><meshStandardMaterial color="#55714d" /></mesh>
          {Array.from({ length: 7 }, (_, index) => <mesh key={`leaf-${index}`} position={[Math.sin(index) * 0.3, 0.86 + (index % 3) * 0.12, Math.cos(index) * 0.22]} rotation-z={(index - 3) * 0.18}><sphereGeometry args={[0.25, 8, 6]} /><meshStandardMaterial color={index % 2 ? '#63805c' : '#78906b'} roughness={0.9} /></mesh>)}
        </group>
      ) : name.includes('mirror') ? (
        <group>
          <mesh position={[0, height / 2, 0]} castShadow><boxGeometry args={[width, height, Math.max(0.08, depth)]} /><meshStandardMaterial color={wood} roughness={0.68} /></mesh>
          <mesh position={[0, height / 2, depth / 2 + 0.01]}><boxGeometry args={[width * 0.82, height * 0.84, 0.025]} /><meshPhysicalMaterial color="#c5d1d0" metalness={0.72} roughness={0.12} /></mesh>
        </group>
      ) : name.includes('rug') || item.category === 'decor' ? (
        <group>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.025, 0]} receiveShadow><planeGeometry args={[width, depth]} /><meshStandardMaterial color={rugFinish === 'persian' ? '#89564a' : rugFinish === 'boucle' ? '#d8d0c3' : '#b99b78'} roughness={1} /></mesh>
          {rugFinish === 'persian' && Array.from({ length: 5 }, (_, index) => <mesh key={`rug-line-${index}`} rotation-x={-Math.PI / 2} position={[0, 0.03, -depth * 0.38 + index * depth * 0.19]}><boxGeometry args={[width * 0.92, 0.02, 0.018]} /><meshStandardMaterial color="#eee2cf" roughness={0.9} /></mesh>)}
        </group>
      ) : name.includes('lamp') ? (
        <group>
          <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.045, 0.065, 1.9, 10]} /><meshStandardMaterial color={metal} metalness={0.5} roughness={0.46} /></mesh>
          <mesh position={[0, 2.02, 0]}><cylinderGeometry args={[0.32, 0.45, 0.48, 18, 1, true]} /><meshStandardMaterial color="#d5c4a4" side={THREE.DoubleSide} roughness={0.82} /></mesh>
          <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.42, 0.48, 0.12, 16]} /><meshStandardMaterial color={metal} metalness={0.6} roughness={0.38} /></mesh>
          <pointLight position={[0, 1.8, 0]} color="#ffdb9c" intensity={1.4} distance={4} />
        </group>
      ) : (
        <>
          {(item.category === 'storage' || name.includes('wardrobe') || name.includes('dresser')) ? (
            <>
              <mesh position={[0, bodyHeight / 2, 0]} castShadow receiveShadow><boxGeometry args={[width * 0.96, bodyHeight, depth * 0.92]} /><meshStandardMaterial color={wood} roughness={0.65} /></mesh>
              <mesh position={[0, bodyHeight / 2, depth * 0.48]}><boxGeometry args={[0.035, bodyHeight * 0.62, 0.04]} /><meshStandardMaterial color={metal} metalness={0.7} roughness={0.32} /></mesh>
              <mesh position={[width * 0.28, bodyHeight / 2, depth * 0.48]}><boxGeometry args={[0.035, bodyHeight * 0.62, 0.04]} /><meshStandardMaterial color={metal} metalness={0.7} roughness={0.32} /></mesh>
            </>
          ) : (
            <>
              <mesh position={[0, bodyHeight - 0.08, 0]} castShadow receiveShadow><boxGeometry args={[width, 0.16, depth]} /><meshStandardMaterial color={wood} roughness={0.58} /></mesh>
              {legPositions.map((position, index) => <mesh key={`table-leg-${index}`} position={[position[0], (bodyHeight - 0.16) / 2, position[2]]} castShadow><boxGeometry args={[0.12, Math.max(0.1, bodyHeight - 0.16), 0.12]} /><meshStandardMaterial color={metal} metalness={0.42} roughness={0.5} /></mesh>)}
            </>
          )}
          {(name.includes('desk') || item.category === 'office') && (
            <group position={[0, bodyHeight + 0.38, -depth * 0.25]}>
              <mesh position={[0, 0.28, 0]}><boxGeometry args={[Math.min(1.7, width * 0.5), 0.58, 0.12]} /><meshStandardMaterial color="#262b2c" roughness={0.28} metalness={0.24} /></mesh>
              <mesh position={[0, -0.12, 0.12]}><boxGeometry args={[0.55, 0.08, 0.32]} /><meshStandardMaterial color={metal} metalness={0.62} roughness={0.36} /></mesh>
            </group>
          )}
        </>
      )}
      {selected && (
        <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[width + 0.18, depth + 0.18]} />
          <meshBasicMaterial color="#c86d51" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

function RoomScene({
  project,
  selectedId,
  finishes,
  cameraPreset,
  compact,
  onSelectItem,
  onMoveItem,
  onCommitLayout,
  onSelectSurface,
}: Room3DViewProps) {
  const roomWidth = convertToInches(project.dimensions.width, project.dimensions.unit) / 12
  const roomDepth = convertToInches(project.dimensions.length, project.dimensions.unit) / 12
  const height = convertToInches(project.dimensions.ceilingHeight, project.dimensions.unit) / 12
  const { camera } = useThree()
  const wallRefs = useRef<Array<THREE.Group | null>>([null, null, null, null])
  const floorTexture = useMemo(() => makeTexture('floor', finishes.floorFinish), [finishes.floorFinish])
  const wallFinish = finishes.wallFinish === 'fluted-wood' ? 'limewash' : finishes.wallFinish
  const wallTexture = useMemo(() => makeTexture('wall', wallFinish), [wallFinish])
  const selectedItem = project.layout.find(item => item.id === selectedId) ?? null
  const floorColors: Record<RoomFinishes['floorFinish'], string> = {
    'warm-oak': '#ceb18b',
    herringbone: '#c4a27a',
    'vitrified-tile': '#d5d0c5',
    marble: '#e5e0d7',
    'polished-concrete': '#aca89f',
  }

  useEffect(() => () => {
    floorTexture?.dispose()
    wallTexture?.dispose()
  }, [floorTexture, wallTexture])

  useEffect(() => {
    camera.lookAt(0, 0, 0)
  }, [camera])

  useFrame(() => {
    const x = camera.position.x
    const z = camera.position.z
    if (wallRefs.current[0]) wallRefs.current[0].visible = z >= -0.1
    if (wallRefs.current[1]) wallRefs.current[1].visible = z <= 0.1
    if (wallRefs.current[2]) wallRefs.current[2].visible = x <= 0.1
    if (wallRefs.current[3]) wallRefs.current[3].visible = x >= -0.1
  })

  return (
    <>
      <color attach="background" args={['#ede9e1']} />
      <ambientLight intensity={0.68} />
      <hemisphereLight args={['#fff2dc', '#766c5f', 1.2]} />
      <directionalLight
        castShadow
        position={[-roomWidth * 0.48, height * 1.55, -roomDepth * 0.42]}
        intensity={2.25}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={80}
        shadow-bias={-0.0002}
      />
      <RoomWall groupRef={node => { wallRefs.current[0] = node }} wall="north" roomWidth={roomWidth} roomDepth={roomDepth} height={height} openings={project.dimensions.wallOpenings} finish={finishes.wallFinish} color={finishes.accentWall ? new THREE.Color(finishes.wallColor).multiplyScalar(0.82).getStyle() : finishes.wallColor} hidden={false} texture={wallTexture} onSelect={() => onSelectSurface('walls')} />
      <RoomWall groupRef={node => { wallRefs.current[1] = node }} wall="south" roomWidth={roomWidth} roomDepth={roomDepth} height={height} openings={project.dimensions.wallOpenings} finish={finishes.wallFinish} color={finishes.wallColor} hidden={false} texture={wallTexture} onSelect={() => onSelectSurface('walls')} />
      <RoomWall groupRef={node => { wallRefs.current[2] = node }} wall="east" roomWidth={roomWidth} roomDepth={roomDepth} height={height} openings={project.dimensions.wallOpenings} finish={finishes.wallFinish} color={finishes.wallColor} hidden={false} texture={wallTexture} onSelect={() => onSelectSurface('walls')} />
      <RoomWall groupRef={node => { wallRefs.current[3] = node }} wall="west" roomWidth={roomWidth} roomDepth={roomDepth} height={height} openings={project.dimensions.wallOpenings} finish={finishes.wallFinish} color={finishes.wallColor} hidden={false} texture={wallTexture} onSelect={() => onSelectSurface('walls')} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.08, 0]} receiveShadow onPointerDown={event => { event.stopPropagation(); onSelectSurface('floor') }}>
        <planeGeometry args={[roomWidth, roomDepth]} />
        <meshStandardMaterial map={floorTexture ?? undefined} color={floorColors[finishes.floorFinish]} roughness={finishes.floorFinish === 'marble' ? 0.28 : 0.8} metalness={finishes.floorFinish === 'marble' ? 0.12 : 0.02} />
      </mesh>
      {!project.layout.some(item => item.name.toLowerCase().includes('rug')) && (
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.035, 0]} receiveShadow onPointerDown={event => { event.stopPropagation(); onSelectSurface('floor') }}>
          <planeGeometry args={[Math.min(roomWidth * 0.58, 9), Math.min(roomDepth * 0.4, 7)]} />
          <meshStandardMaterial color={finishes.rugFinish === 'persian' ? '#89564a' : finishes.rugFinish === 'boucle' ? '#d8d0c3' : '#b99b78'} roughness={1} />
        </mesh>
      )}
      {project.layout.map(item => (
        <FurnitureModel
          key={item.id}
          item={item}
          finish={finishes.furniture[item.id] ?? { woodTone: 'white-oak', upholstery: 'linen', metal: 'matte-black' }}
          selected={item.id === selectedId}
          roomWidth={roomWidth}
          roomDepth={roomDepth}
          rugFinish={finishes.rugFinish}
          onSelect={() => onSelectItem(item.id)}
          onMove={position => onMoveItem(item.id, position)}
          onCommit={onCommitLayout}
        />
      ))}
      <ContactShadows position={[0, -0.065, 0]} opacity={0.32} scale={Math.max(roomWidth, roomDepth) * 1.35} blur={2.8} far={height * 1.8} resolution={256} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2.05} minDistance={2.5} maxDistance={Math.max(roomWidth, roomDepth) * 5} />
      <CameraDirector preset={cameraPreset} project={project} selectedItem={selectedItem} compact={compact} />
    </>
  )
}

export function Room3DView(props: Room3DViewProps) {
  return (
    <div className="relative h-full min-h-[440px] w-full overflow-hidden rounded-xl bg-[#ede9e1]">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [14, 14, 18], fov: 42, near: 0.1, far: 160 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        fallback={<div className="flex h-full min-h-[440px] items-center justify-center p-8 text-center text-sm text-[#706b62]">WebGL is unavailable in this browser. You can continue planning in 2D.</div>}
      >
        <RoomScene {...props} />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-3 rounded bg-white/80 px-2 py-1 text-[10px] text-[#777168]">Drag to orbit · scroll to zoom · drag furniture to move</div>
    </div>
  )
}
