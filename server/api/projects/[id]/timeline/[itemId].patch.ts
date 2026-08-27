import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const itemId = getRouterParam(event, 'itemId') || ''
  const projectId = getRouterParam(event, 'id') || ''
  const parsed = z.object({ duration: z.number().int().min(1).max(20) }).safeParse(await readBody(event))
  if (!parsed.success) apiError(400, 'INVALID_DURATION', 'Duration must be between 1 and 20 seconds.')
  const updated = await prisma.timelineItem.updateMany({ where: { id: itemId, projectId }, data: parsed.data })
  if (!updated.count) apiError(404, 'TIMELINE_ITEM_NOT_FOUND', 'Timeline item was not found in this project.')
  return ok(await prisma.timelineItem.findUniqueOrThrow({ where: { id: itemId } }))
})
