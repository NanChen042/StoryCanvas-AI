import { z } from 'zod'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { projectInclude } from '~/server/utils/project'

const schema = z.object({
  title: z.string().trim().min(1).max(60),
  story: z.string().trim().min(10).max(2000),
  style: z.string().trim().min(1).max(40),
  aspectRatio: z.enum(['9:16', '16:9', '1:1']),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) apiError(400, 'INVALID_PROJECT', 'Please provide a title, a story of at least 10 characters, and valid project settings.')
  const project = await prisma.project.create({ data: parsed.data, include: projectInclude })
  return ok(project)
})
