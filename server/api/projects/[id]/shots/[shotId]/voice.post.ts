import { prisma } from '~/server/utils/prisma'
import { saveProjectFile } from '~/server/services/storage'
import { apiError, ok } from '~/server/utils/response'
import { generateSpeech, hasAiConfiguration } from '~/server/services/ai'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const shotId = getRouterParam(event, 'shotId') || ''
  const shot = await prisma.shot.findUnique({ where: { id: shotId } })
  if (!shot || shot.projectId !== projectId) apiError(404, 'SHOT_NOT_FOUND', '没有找到这个分镜。')
  if (!shot.dialogue?.trim()) apiError(400, 'DIALOGUE_REQUIRED', '请先填写对白，再生成配音。')
  if (!hasAiConfiguration()) apiError(503, 'AUDIO_PROVIDER_UNAVAILABLE', '服务端尚未配置 AI_PROVIDER 和 AI_API_KEY。')

  try {
    const voiceUrl = await saveProjectFile(projectId, 'shots', 'mp3', await generateSpeech(shot.dialogue))
    return ok(await prisma.shot.update({ where: { id: shotId }, data: { voiceUrl } }))
  } catch (error) {
    const code = (error as { code?: string }).code
    const msg = (error as { message?: string }).message || 'Unknown error'
    if (code === 'model_not_found') apiError(503, 'AUDIO_PROVIDER_UNAVAILABLE', '当前供应商不支持配置的 TTS 模型，请检查 AI_TTS_MODEL。')
    apiError(502, 'VOICE_GENERATION_FAILED', `对白配音生成失败 (${msg})，请检查当前供应商的 TTS 模型后重试。`)
  }
})
