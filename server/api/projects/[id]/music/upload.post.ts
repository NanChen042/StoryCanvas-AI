import { prisma } from '~/server/utils/prisma'
import { detectAudioType, saveProjectFile } from '~/server/services/storage'
import { apiError, ok } from '~/server/utils/response'
export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const parts = await readMultipartFormData(event); const file = parts?.find(part => part.name === 'file' && part.data)
  if (!file) apiError(400, 'FILE_REQUIRED', '请选择一条背景音乐。')
  if (file.data.length > 20 * 1024 * 1024) apiError(413, 'FILE_TOO_LARGE', '背景音乐不能超过 20MB。')
  const extension = detectAudioType(file.data); if (!extension) apiError(415, 'INVALID_AUDIO_TYPE', '只支持 MP3、WAV 或 OGG 音频。')
  const musicUrl = await saveProjectFile(projectId, 'music', extension, file.data)
  return ok(await prisma.project.update({ where: { id: projectId }, data: { musicUrl } }))
})
