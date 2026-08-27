import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { generateStructuredText, hasAiConfiguration } from '~/server/services/ai'

const inputSchema = z.object({ instruction: z.string().trim().min(2).max(300) })
const outputSchema = {
  type: 'object', additionalProperties: false,
  required: ['title', 'description', 'dialogue', 'subtitle', 'scene', 'shotType', 'duration', 'motion'],
  properties: {
    title: { type: 'string' }, description: { type: 'string' }, dialogue: { type: 'string' }, subtitle: { type: 'string' }, scene: { type: 'string' },
    shotType: { type: 'string', enum: ['wide', 'medium', 'close-up'] }, duration: { type: 'integer', minimum: 1, maximum: 20 },
    motion: { type: 'string', enum: ['none', 'zoom-in', 'zoom-out', 'pan-left', 'pan-right'] },
  },
}

export default defineEventHandler(async (event) => {
  const shotId = getRouterParam(event, 'shotId') || ''
  const body = inputSchema.safeParse(await readBody(event))
  if (!body.success) apiError(400, 'INVALID_INSTRUCTION', '请输入明确的修改要求。')
  const shot = await prisma.shot.findUnique({ where: { id: shotId } })
  if (!shot) apiError(404, 'SHOT_NOT_FOUND', '没有找到这个分镜。')
  if (!hasAiConfiguration()) apiError(503, 'AI_NOT_CONFIGURED', '服务端尚未配置 AI_PROVIDER 和 AI_API_KEY。')

  try {
    const data = await generateStructuredText<any>({
      prompt: `保持故事事实，只按指令改写当前分镜。\n当前分镜：${JSON.stringify(shot)}\n用户指令：${body.data.instruction}`,
      schemaName: 'rewritten_shot',
      schema: outputSchema,
    })
    return ok(await prisma.shot.update({ where: { id: shotId }, data }))
  } catch {
    apiError(502, 'SHOT_REWRITE_FAILED', 'AI 修改失败，原分镜已保留。')
  }
})
