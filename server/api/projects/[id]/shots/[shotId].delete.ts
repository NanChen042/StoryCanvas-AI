import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'shotId') || ''
  const projectId = getRouterParam(event, 'id') || ''
  const shot = await prisma.shot.findFirst({ where: { id, projectId } })
  if (!shot) apiError(404, 'SHOT_NOT_FOUND', 'Shot was not found in this project.')
  await prisma.shot.delete({ where: { id } })
  return ok({ id })
})
