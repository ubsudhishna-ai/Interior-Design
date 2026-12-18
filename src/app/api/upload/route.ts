import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'fs'
import { getUploadPath, uploadDirectory } from '@/lib/storage/uploads'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
const FILE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
}
const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const formFile = formData.get('file')
    
    if (!formFile || typeof formFile === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    const file = formFile
    
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }
    
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
    }
    
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    const id = uuidv4()
    const ext = FILE_EXTENSIONS[file.type]
    const filename = `${id}.${ext}`
    const filepath = getUploadPath(filename)
    if (!filepath) {
      return NextResponse.json({ error: 'Invalid file name' }, { status: 400 })
    }
    
    mkdirSync(uploadDirectory, { recursive: true })
    writeFileSync(filepath, buffer)
    
    const previewUrl = `/api/uploads/${filename}`
    
    return NextResponse.json({
      photo: {
        id,
        previewUrl,
        name: file.name,
        size: file.size,
        tags: [],
        order: 0,
      }
    })
  } catch (error) {
    console.error('Failed to upload file:', error)
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filename = searchParams.get('filename')
    
    if (!filename) {
      return NextResponse.json({ error: 'No filename provided' }, { status: 400 })
    }
    
    const filepath = getUploadPath(filename)
    if (!filepath) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 })
    }
    
    if (existsSync(filepath)) {
      unlinkSync(filepath)
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete file:', error)
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 })
  }
}