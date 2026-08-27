import { prisma } from '~/server/utils/prisma'
import { ok } from '~/server/utils/response'
import { projectInclude } from '~/server/utils/project'

export default defineEventHandler(async () => {
  const projects = await prisma.project.findMany({ orderBy: { updatedAt: 'desc' }, include: projectInclude })
  return ok(projects)
})
