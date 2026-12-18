import { readFileSync, existsSync } from 'fs'
import { extname } from 'path'
import { NextResponse } from 'next/server'
import { getUploadPath } from '@/lib/storage/uploads'

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
}

export async function GET(
  _request: Request,
  { params }: { params: { filename: string } }
) {
  const filepath = getUploadPath(params.filename)
  if (!filepath || !existsSync(filepath)) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
  }

  const contentType = CONTENT_TYPES[extname(filepath).toLowerCase()]
  return new NextResponse(readFileSync(filepath), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
