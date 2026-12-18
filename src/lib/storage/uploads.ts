import { join } from 'path'

export const uploadDirectory =
  process.env.ROOMCRAFT_UPLOAD_DIR || join(process.cwd(), 'public', 'uploads')

export function getUploadPath(filename: string | null): string | null {
  if (!filename || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(?:jpg|png|webp|heic)$/i.test(filename)) {
    return null
  }

  return join(uploadDirectory, filename)
}
