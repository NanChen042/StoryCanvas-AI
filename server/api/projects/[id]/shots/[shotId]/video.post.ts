import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
import { generateVideo } from '~/server/services/ai'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id') || ''
  const shotId = getRouterParam(event, 'shotId') || ''
  const shot = await prisma.shot.findFirst({ where: { id: shotId, projectId } })
  if (!shot) apiError(404, 'SHOT_NOT_FOUND', 'Shot was not found in this project.')
  if (!shot.imageUrl) apiError(400, 'NO_IMAGE', 'Generate or upload a shot image before generating video.')

  const project = await prisma.project.findUnique({ where: { id: projectId }, select: { aspectRatio: true } })
  if (!project) apiError(404, 'PROJECT_NOT_FOUND', 'Project was not found.')
  const size = project.aspectRatio === '9:16' ? '1080x1920' : project.aspectRatio === '1:1' ? '1080x1080' : '1920x1080'

  try {
    const videoBuffer = await generateVideo(shot.imageUrl, shot.description, size)
    const directory = join(process.cwd(), 'public', 'uploads', projectId, 'shots')
    await mkdir(directory, { recursive: true })
    const filename = `video-${crypto.randomUUID()}.mp4`
    await writeFile(join(directory, filename), videoBuffer)
    const videoUrl = `/uploads/${projectId}/shots/${filename}`
    return ok(await prisma.shot.update({ where: { id: shotId }, data: { videoUrl } }))
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Video generation failed.'
    apiError(502, 'VIDEO_GENERATION_FAILED', message)
  }
})
