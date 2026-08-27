import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const parsed = z.object({ shotId: z.string() }).safeParse(await readBody(event)); if (!parsed.success) apiError(400, 'INVALID_TIMELINE_ITEM', '时间轴镜头无效。')
  const shot = await prisma.shot.findUnique({ where: { id: parsed.data.shotId } }); if (!shot || shot.projectId !== projectId) apiError(404, 'SHOT_NOT_FOUND', '没有找到这个分镜。')
  const existing = await prisma.timelineItem.findUnique({ where: { shotId: shot.id } }); if (existing) return ok(existing)
  const order = await prisma.timelineItem.count({ where: { projectId } })
  return ok(await prisma.timelineItem.create({ data: { projectId, shotId: shot.id, order, duration: shot.duration } }))
})
