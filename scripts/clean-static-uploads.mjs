import { existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const generatedUploads = resolve(process.cwd(), 'out', 'uploads')
if (existsSync(generatedUploads)) {
  rmSync(generatedUploads, { recursive: true, force: true })
}
