import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
export default defineEventHandler(async (event) => {
  const parsed = z.object({ orderedIds: z.array(z.string()).max(100) }).safeParse(await readBody(event)); if (!parsed.success) apiError(400, 'INVALID_TIMELINE_ORDER', '时间轴顺序无效。')
  await prisma.$transaction(parsed.data.orderedIds.map((id, order) => prisma.timelineItem.update({ where: { id }, data: { order } })))
  return ok({ saved: true })
})
