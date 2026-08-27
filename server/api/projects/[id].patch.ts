import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { projectInclude } from '~/server/utils/project'

const schema = z.object({
  title: z.string().trim().min(1).max(60).optional(),
  story: z.string().trim().min(10).max(2000).optional(),
  status: z.enum(['draft', 'generating', 'editing', 'exporting', 'completed', 'failed']).optional(),
})

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) apiError(400, 'INVALID_PROJECT_UPDATE', '项目更新内容无效。')
  const project = await prisma.project.update({ where: { id }, data: parsed.data, include: projectInclude }).catch(() => null)
  if (!project) apiError(404, 'PROJECT_NOT_FOUND', '没有找到这个项目。')
  return ok(project)
})
