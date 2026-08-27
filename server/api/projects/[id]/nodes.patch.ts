import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

const schema = z.object({ nodes: z.array(z.object({ id: z.string(), x: z.number().finite(), y: z.number().finite() })).max(100) })
export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(await readBody(event)); if (!parsed.success) apiError(400, 'INVALID_NODE_POSITIONS', '画布位置数据无效。')
  const projectId = getRouterParam(event, 'id') || ''
  const existing = await prisma.canvasNode.findMany({ where: { projectId, id: { in: parsed.data.nodes.map(node => node.id) } }, select: { id: true } })
  if (existing.length !== parsed.data.nodes.length) apiError(404, 'NODE_NOT_FOUND', 'A canvas node was not found in this project.')
  await prisma.$transaction(parsed.data.nodes.map(node => prisma.canvasNode.update({ where: { id: node.id }, data: { x: node.x, y: node.y } })))
  return ok({ saved: true })
})
