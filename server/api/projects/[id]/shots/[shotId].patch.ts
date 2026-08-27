import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

const schema = z.object({
  title: z.string().trim().min(1).max(80).optional(), description: z.string().trim().min(1).max(800).optional(),
  dialogue: z.string().max(300).optional(), subtitle: z.string().max(300).optional(), scene: z.string().max(120).optional(),
  shotType: z.enum(['wide', 'medium', 'close-up']).optional(), duration: z.number().int().min(1).max(20).optional(),
  motion: z.enum(['none', 'zoom-in', 'zoom-out', 'pan-left', 'pan-right']).optional(),
})

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'shotId') || ''
  const projectId = getRouterParam(event, 'id') || ''
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) apiError(400, 'INVALID_SHOT', 'Shot properties are invalid.')
  const shot = await prisma.shot.updateMany({ where: { id, projectId }, data: parsed.data })
  if (!shot.count) apiError(404, 'SHOT_NOT_FOUND', 'Shot was not found in this project.')
  return ok(await prisma.shot.findUniqueOrThrow({ where: { id } }))
})
