import { apiError, ok } from '~/server/utils/response'
import { findProject } from '~/server/utils/project'

export default defineEventHandler(async (event) => {
  const project = await findProject(getRouterParam(event, 'id') || '')
  if (!project) apiError(404, 'PROJECT_NOT_FOUND', '没有找到这个项目。')
  return ok(project)
})
