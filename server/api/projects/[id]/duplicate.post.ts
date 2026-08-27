import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { findProject } from '~/server/utils/project'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const source = await findProject(id)
  if (!source) apiError(404, 'PROJECT_NOT_FOUND', '没有找到这个项目。')

  const copy = await prisma.project.create({
    data: {
      title: `${source.title} 副本`,
      story: source.story,
      style: source.style,
      aspectRatio: source.aspectRatio,
      status: 'editing',
      musicUrl: source.musicUrl
    }
  })

  const nodeIdMap = new Map<string, string>()
  const charIdMap = new Map<string, string>()

  for (const character of source.characters) {
    const { id: oldId, projectId, ...charData } = character
    const newChar = await prisma.character.create({
      data: { ...charData, projectId: copy.id }
    })
    charIdMap.set(oldId, newChar.id)
  }

  for (const node of source.nodes.filter(n => n.entityType === 'character')) {
    const newEntityId = charIdMap.get(node.entityId) || node.entityId
    const newNode = await prisma.canvasNode.create({
      data: { projectId: copy.id, entityId: newEntityId, entityType: 'character', x: node.x, y: node.y }
    })
    nodeIdMap.set(node.id, newNode.id)
  }

  const storyNode = source.nodes.find(n => n.entityType === 'story')
  if (storyNode) {
    const newNode = await prisma.canvasNode.create({
      data: { projectId: copy.id, entityId: copy.id, entityType: 'story', x: storyNode.x, y: storyNode.y }
    })
    nodeIdMap.set(storyNode.id, newNode.id)
  }

  const shotIdMap = new Map<string, string>()
  for (const shot of source.shots) {
    const { id: oldShotId, projectId, ...data } = shot
    const createdShot = await prisma.shot.create({
      data: { ...data, projectId: copy.id }
    })
    shotIdMap.set(oldShotId, createdShot.id)
    const node = source.nodes.find(n => n.shotId === oldShotId)
    if (node) {
      const newNode = await prisma.canvasNode.create({
        data: { projectId: copy.id, entityId: createdShot.id, entityType: 'shot', shotId: createdShot.id, x: node.x, y: node.y }
      })
      nodeIdMap.set(node.id, newNode.id)
    }
  }

  const finalNode = source.nodes.find(n => n.entityType === 'final')
  if (finalNode) {
    const newNode = await prisma.canvasNode.create({
      data: { projectId: copy.id, entityId: copy.id, entityType: 'final', x: finalNode.x, y: finalNode.y }
    })
    nodeIdMap.set(finalNode.id, newNode.id)
  }

  const edgesToCreate = []
  for (const edge of source.edges) {
    const newSource = nodeIdMap.get(edge.source)
    const newTarget = nodeIdMap.get(edge.target)
    if (newSource && newTarget) {
      edgesToCreate.push({
        projectId: copy.id,
        source: newSource,
        target: newTarget,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle
      })
    }
  }
  if (edgesToCreate.length > 0) {
    await prisma.canvasEdge.createMany({ data: edgesToCreate })
  }

  return ok(await findProject(copy.id))
})
