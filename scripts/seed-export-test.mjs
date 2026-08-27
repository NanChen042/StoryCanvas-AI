import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { PrismaClient } from '@prisma/client'
import sharp from 'sharp'

const projectId = process.argv[2]
if (!projectId) throw new Error('Project ID is required')

const prisma = new PrismaClient()
const directory = join(process.cwd(), 'public', 'uploads', projectId, 'shots')
await mkdir(directory, { recursive: true })

const shots = await prisma.shot.findMany({ where: { projectId }, orderBy: { order: 'asc' } })
const colors = ['#ef6045', '#1e91a8', '#f0c85a', '#acd7df', '#cde7dc', '#191918']

for (const [index, shot] of shots.entries()) {
  const filename = `test-${index + 1}.png`
  await sharp({ create: { width: 720, height: 1280, channels: 3, background: colors[index] } }).png().toFile(join(directory, filename))
  await prisma.shot.update({
    where: { id: shot.id },
    data: { imageUrl: `/uploads/${projectId}/shots/${filename}`, status: 'completed' },
  })
}

await prisma.$disconnect()
console.log(`Seeded ${shots.length} export test frames`)
