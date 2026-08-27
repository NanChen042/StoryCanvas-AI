import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const itemId = getRouterParam(event, 'itemId') || ''
  const projectId = getRouterParam(event, 'id') || ''
  const item = await prisma.timelineItem.findFirst({ where: { id: itemId, projectId } })
  if (!item) apiError(404, 'TIMELINE_ITEM_NOT_FOUND', 'Timeline item was not found in this project.')
  await prisma.timelineItem.delete({ where: { id: itemId } })
  const rest = await prisma.timelineItem.findMany({ where: { projectId }, orderBy: { order: 'asc' } })
  await prisma.$transaction(rest.map((value, order) => prisma.timelineItem.update({ where: { id: value.id }, data: { order } })))
  return ok({ id: itemId })
})
