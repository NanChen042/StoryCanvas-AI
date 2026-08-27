import { generateImage } from '~/server/services/ai'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id')
  const characterId = getRouterParam(event, 'characterId')
  if (!projectId || !characterId) throw createError({ statusCode: 400, message: 'Invalid params' })

  const character = await prisma.character.findUnique({
    where: { id: characterId, projectId }
  })
  if (!character) throw createError({ statusCode: 404, message: 'Character not found' })

  const prompt = `A cinematic portrait of a character named ${character.name}. Personality: ${character.description}. Appearance: ${character.appearance}. Upper body close-up, clean or blurred background, cinematic lighting, 8k, highly detailed.`
  
  const imageBuffer = await generateImage(prompt, '1:1')
  
  // Save locally
  const { writeFile, mkdir } = await import('node:fs/promises')
  const { join, dirname } = await import('node:path')
  const relativePath = `/uploads/${projectId}/characters/char-${Date.now()}.png`
  const absolutePath = join(process.cwd(), 'public', relativePath)
  await mkdir(dirname(absolutePath), { recursive: true })
  await writeFile(absolutePath, imageBuffer)
  
  const updated = await prisma.character.update({
    where: { id: characterId },
    data: { referenceImage: relativePath }
  })

  return updated
})
