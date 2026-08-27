import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const publicRoot = join(process.cwd(), 'public', 'uploads')

export async function saveProjectFile(projectId: string, category: 'characters' | 'shots' | 'exports' | 'music', extension: string, data: Buffer) {
  const directory = join(publicRoot, projectId, category)
  await mkdir(directory, { recursive: true })
  const filename = `${crypto.randomUUID()}.${extension}`
  await writeFile(join(directory, filename), data)
  return `/uploads/${projectId}/${category}/${filename}`
}

export function detectImageType(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg'
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP') return 'webp'
  return null
}

export function detectAudioType(data: Buffer) {
  if (data.subarray(0, 3).toString() === 'ID3' || (data[0] === 0xff && (data[1] & 0xe0) === 0xe0)) return 'mp3'
  if (data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WAVE') return 'wav'
  if (data.subarray(0, 4).toString() === 'OggS') return 'ogg'
  return null
}
