import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { findProject } from '~/server/utils/project'
import { aiProviderName, generateStoryboard, hasAiConfiguration } from '~/server/services/ai'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const project = await findProject(id)
  if (!project) apiError(404, 'PROJECT_NOT_FOUND', '没有找到这个项目。')
  if (!hasAiConfiguration()) apiError(503, 'AI_NOT_CONFIGURED', '服务端尚未配置 AI_PROVIDER 和 AI_API_KEY。')

  await prisma.project.update({ where: { id }, data: { status: 'generating' } })
  try {
    const result = await generateStoryboard(project)
    const preservedCharacters = await prisma.character.findMany({ where: { projectId: id, referenceImage: { not: null } }, orderBy: { id: 'asc' } })
    await prisma.$transaction([
      prisma.timelineItem.deleteMany({ where: { projectId: id } }),
      prisma.canvasEdge.deleteMany({ where: { projectId: id } }),
      prisma.canvasNode.deleteMany({ where: { projectId: id } }),
      prisma.shot.deleteMany({ where: { projectId: id } }),
      prisma.character.deleteMany({ where: { projectId: id, referenceImage: null } }),
    ])
    const charNodes = []
    for (const [index, character] of result.characters.entries()) {
      const preserved = preservedCharacters[index]
      let referenceImage = preserved?.referenceImage
      
      // Auto-generate avatar if missing
      if (!referenceImage) {
        try {
          const { generateImage } = await import('~/server/services/ai')
          const { writeFile, mkdir } = await import('node:fs/promises')
          const { join, dirname } = await import('node:path')
          
          const prompt = `一幅电影级的人物肖像设定图：角色名字是 ${character.name}。${character.description}。外观设定：${character.appearance}。要求：上半身特写肖像，背景干净纯色或模糊，光影立体，8k, 极高画质, 电影感。`
          const imageBuffer = await generateImage(prompt, '1:1')
          
          referenceImage = `/uploads/${id}/characters/char-${Date.now()}-${index}.png`
          const absolutePath = join(process.cwd(), 'public', referenceImage)
          await mkdir(dirname(absolutePath), { recursive: true })
          await writeFile(absolutePath, imageBuffer)
        } catch (e) {
          console.error('Auto generate avatar failed:', e)
        }
      }

      let dbChar;
      if (preserved) dbChar = await prisma.character.update({ where: { id: preserved.id }, data: { name: character.name, description: character.description, appearance: character.appearance, isLocked: true, referenceImage } })
      else dbChar = await prisma.character.create({ data: { ...character, projectId: id, isLocked: true, referenceImage } })
      
      // Create a canvas node for EACH character
      const cNode = await prisma.canvasNode.create({ data: { projectId: id, entityId: dbChar.id, entityType: 'character', x: -220, y: 140 + (index * 250) } })
      charNodes.push(cNode)
    }
    const storyNode = await prisma.canvasNode.create({ data: { projectId: id, entityId: id, entityType: 'story', x: 120, y: -150 } })
    const createdShotNodes = []
    for (const [index, shot] of result.shots.entries()) {
      const created = await prisma.shot.create({ data: { ...shot, projectId: id, order: index, status: 'draft' } })
      const sNode = await prisma.canvasNode.create({ data: { projectId: id, entityId: created.id, entityType: 'shot', shotId: created.id, x: 120 + (index % 3) * 300, y: 110 + Math.floor(index / 3) * 275 } })
      createdShotNodes.push(sNode)
    }
    const finalNode = await prisma.canvasNode.create({ data: { projectId: id, entityId: id, entityType: 'final', x: 1050, y: 250 } })

    const edgesToCreate = []
    if (createdShotNodes.length > 0) {
      if (storyNode) edgesToCreate.push({ projectId: id, source: storyNode.id, target: createdShotNodes[0].id })
      for (const cNode of charNodes) {
        edgesToCreate.push({ projectId: id, source: cNode.id, target: createdShotNodes[0].id })
      }
      for (let i = 0; i < createdShotNodes.length - 1; i++) {
        edgesToCreate.push({ projectId: id, source: createdShotNodes[i].id, target: createdShotNodes[i + 1].id })
      }
      if (finalNode) {
        edgesToCreate.push({ projectId: id, source: createdShotNodes[createdShotNodes.length - 1].id, target: finalNode.id })
      }
    }
    if (edgesToCreate.length > 0) {
      await prisma.canvasEdge.createMany({ data: edgesToCreate })
    }
    await prisma.project.update({ where: { id }, data: { status: 'editing' } })
    return ok(await findProject(id))
  } catch (error) {
    await prisma.project.update({ where: { id }, data: { status: 'failed' } })
    const message = error instanceof Error && error.message === 'AI_API_KEY_MISSING'
      ? `服务端没有配置 ${aiProviderName()} API Key。`
      : '故事拆解失败，项目内容没有被覆盖，可以重新尝试。'
    apiError(502, 'STORY_GENERATION_FAILED', message)
  }
})
