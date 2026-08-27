import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

const schema = z.object({
  edges: z.array(z.object({ source: z.string(), target: z.string(), sourceHandle: z.string().nullable().optional(), targetHandle: z.string().nullable().optional() })).max(200),
})

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) apiError(400, 'INVALID_EDGES', 'Canvas edge data is invalid.')
  const nodeIds = new Set((await prisma.canvasNode.findMany({ where: { projectId }, select: { id: true } })).map(node => node.id))
  if (parsed.data.edges.some(edge => !nodeIds.has(edge.source) || !nodeIds.has(edge.target))) apiError(400, 'INVALID_EDGE_NODE', 'Each edge must connect nodes in this project.')
  await prisma.$transaction([
    prisma.canvasEdge.deleteMany({ where: { projectId } }),
    ...parsed.data.edges.map(edge => prisma.canvasEdge.create({ data: { projectId, ...edge } })),
  ])
  return ok({ saved: true })
})
