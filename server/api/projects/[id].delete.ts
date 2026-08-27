import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const deleted = await prisma.project.delete({ where: { id } }).catch(() => null)
  if (!deleted) apiError(404, 'PROJECT_NOT_FOUND', '没有找到这个项目。')
  return ok({ id })
})
