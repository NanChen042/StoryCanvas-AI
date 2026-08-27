import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'

const schema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  appearance: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id')
  const characterId = getRouterParam(event, 'characterId')
  if (!projectId || !characterId) throw createError({ statusCode: 400, message: 'Invalid params' })

  const body = await readValidatedBody(event, schema.parse)

  const updated = await prisma.character.update({
    where: { id: characterId, projectId },
    data: {
      ...(body.name && { name: body.name }),
      ...(body.description && { description: body.description }),
      ...(body.appearance && { appearance: body.appearance }),
    }
  })

  return updated
})
