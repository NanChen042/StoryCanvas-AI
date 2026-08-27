import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  
  const body: { x?: number; y?: number; title?: string; description?: string } = (await readBody(event).catch(() => ({}))) || {}
  
  const lastShot = await prisma.shot.findFirst({
    where: { projectId },
    orderBy: { order: 'desc' }
  })
  const newOrder = lastShot ? lastShot.order + 1 : 0

  const newShot = await prisma.shot.create({
    data: {
      projectId,
      title: body?.title || `分镜 #${String(newOrder + 1).padStart(2, '0')}`,
      description: body?.description || '在此填写手写画面描述或生成 Prompt...',
      shotType: 'medium',
      motion: 'none',
      duration: 4,
      status: 'draft',
      order: newOrder
    }
  })

  // Create a canvas node for it
  const lastNode = await prisma.canvasNode.findFirst({
    where: { projectId, entityType: 'shot' },
    orderBy: { id: 'desc' }
  })
  
  await prisma.canvasNode.create({
    data: {
      projectId,
      entityId: newShot.id,
      entityType: 'shot',
      shotId: newShot.id,
      x: body?.x !== undefined ? body.x : ((lastNode?.x || 120) + 320),
      y: body?.y !== undefined ? body.y : (lastNode?.y || 110)
    }
  })

  return ok(newShot)
})
