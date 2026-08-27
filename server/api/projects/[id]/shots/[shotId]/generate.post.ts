import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { generateImage, hasAiConfiguration } from '~/server/services/ai'
import { saveProjectFile } from '~/server/services/storage'
import { buildShotImagePrompt } from '~/server/prompts/generate-shot'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const shotId = getRouterParam(event, 'shotId') || ''
  const project = await prisma.project.findUnique({ where: { id: projectId }, include: { characters: true, shots: true } })
  const shot = project?.shots.find(item => item.id === shotId)
  if (!project || !shot) apiError(404, 'SHOT_NOT_FOUND', '没有找到这个分镜。')
  if (!hasAiConfiguration()) apiError(503, 'IMAGE_PROVIDER_UNAVAILABLE', '服务端尚未配置 AI_PROVIDER 和 AI_API_KEY。')

  await prisma.shot.update({ where: { id: shotId }, data: { status: 'generating' } })
  try {
    const characterGuide = project.characters.map(character => `${character.name}: ${character.appearance}`).join('; ')
    const referenceImageCount = project.characters.filter(character => character.referenceImage).length
    const image = await generateImage(buildShotImagePrompt({ ...shot, style: project.style, aspectRatio: project.aspectRatio, characterGuide, referenceImageCount }), project.aspectRatio)
    const imageUrl = await saveProjectFile(projectId, 'shots', 'png', image)
    const updated = await prisma.shot.update({ where: { id: shotId }, data: { imageUrl, status: 'completed' } })
    return ok(updated)
  } catch (error) {
    console.error('Failed to generate shot image:', error)
    await prisma.shot.update({ where: { id: shotId }, data: { status: 'failed' } })
    const modelCode = (error as { code?: string }).code
    if (modelCode === 'model_not_found') apiError(503, 'IMAGE_PROVIDER_UNAVAILABLE', '当前供应商不支持配置的图片模型，请检查 AI_IMAGE_MODEL。')
    const detail = (error as Error).message || '网络请求超时或供应商服务异常'
    apiError(502, 'SHOT_GENERATION_FAILED', `分镜“${shot.title}”图片生成失败: ${detail}`)
  }
})
