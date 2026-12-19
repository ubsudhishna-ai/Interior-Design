import type { RoomProject, UploadedPhoto } from '@/types/domain'

const DATABASE_NAME = 'roomcraft-ai'
const PROJECTS_STORE = 'projects'
const PHOTOS_STORE = 'photos'
const PHOTO_REFERENCE_PREFIX = 'indexeddb:'

interface StoredPhoto {
  id: string
  blob: Blob
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)

    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(PROJECTS_STORE)) {
        database.createObjectStore(PROJECTS_STORE, { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains(PHOTOS_STORE)) {
        database.createObjectStore(PHOTOS_STORE, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open browser storage.'))
    request.onblocked = () => reject(new Error('Browser storage is blocked by another open tab.'))
  })
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('Browser storage request failed.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Browser storage request was cancelled.'))
  })
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Browser storage request failed.'))
  })
}

function storedProject(project: RoomProject): RoomProject {
  return {
    ...project,
    photos: project.photos.map(photo => ({
      id: photo.id,
      previewUrl: `${PHOTO_REFERENCE_PREFIX}${photo.id}`,
      name: photo.name,
      size: photo.size,
      tags: photo.tags,
      order: photo.order,
    })),
  }
}

async function getPhoto(id: string): Promise<Blob | undefined> {
  const database = await openDatabase()
  const transaction = database.transaction(PHOTOS_STORE, 'readonly')
  const done = transactionComplete(transaction)
  const record = await requestResult<StoredPhoto | undefined>(transaction.objectStore(PHOTOS_STORE).get(id))
  await done
  database.close()
  return record?.blob
}

export async function getBrowserProjects(): Promise<RoomProject[]> {
  const database = await openDatabase()
  const transaction = database.transaction(PROJECTS_STORE, 'readonly')
  const done = transactionComplete(transaction)
  const projects = await requestResult<RoomProject[]>(transaction.objectStore(PROJECTS_STORE).getAll())
  await done
  database.close()

  return Promise.all(projects
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map(async project => ({
      ...project,
      photos: await Promise.all(project.photos.map(async (photo: UploadedPhoto) => {
        if (!photo.previewUrl.startsWith(PHOTO_REFERENCE_PREFIX)) return photo
        const blob = await getPhoto(photo.id)
        if (!blob) throw new Error(`Saved photo "${photo.name}" could not be found in this browser.`)
        return { ...photo, previewUrl: URL.createObjectURL(blob) }
      })),
    })))
}

export async function saveBrowserProject(project: RoomProject): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(PROJECTS_STORE, 'readwrite')
  const done = transactionComplete(transaction)
  transaction.objectStore(PROJECTS_STORE).put(storedProject(project))
  await done
  database.close()
}

export async function saveBrowserPhoto(id: string, blob: Blob): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(PHOTOS_STORE, 'readwrite')
  const done = transactionComplete(transaction)
  transaction.objectStore(PHOTOS_STORE).put({ id, blob } satisfies StoredPhoto)
  await done
  database.close()
}

export async function deleteBrowserPhoto(id: string): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(PHOTOS_STORE, 'readwrite')
  const done = transactionComplete(transaction)
  transaction.objectStore(PHOTOS_STORE).delete(id)
  await done
  database.close()
}
