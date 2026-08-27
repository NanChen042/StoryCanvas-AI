import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'nodeId') || ''
  const projectId = getRouterParam(event, 'id') || ''
  const node = await prisma.canvasNode.findFirst({ where: { id, projectId } })
  if (!node) apiError(404, 'NODE_NOT_FOUND', 'Node was not found in this project.')
  await prisma.canvasNode.delete({ where: { id } })
  return ok({ id })
})
