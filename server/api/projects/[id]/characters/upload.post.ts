import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { detectImageType, saveProjectFile } from '~/server/services/storage'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file' && part.data)
  if (!file) apiError(400, 'FILE_REQUIRED', '请选择一张角色参考图。')
  if (file.data.length > 5 * 1024 * 1024) apiError(413, 'FILE_TOO_LARGE', '角色参考图不能超过 5MB。')
  const extension = detectImageType(file.data)
  if (!extension) apiError(415, 'INVALID_IMAGE_TYPE', '只支持真实的 JPG、PNG 或 WEBP 图片。')
  const url = await saveProjectFile(projectId, 'characters', extension, file.data)
  const existing = await prisma.character.findFirst({ where: { projectId } })
  const character = existing
    ? await prisma.character.update({ where: { id: existing.id }, data: { referenceImage: url } })
    : await prisma.character.create({ data: { projectId, name: '待生成角色', description: '来自用户参考图', appearance: '等待 AI 生成角色设定', referenceImage: url } })
  return ok(character)
})
