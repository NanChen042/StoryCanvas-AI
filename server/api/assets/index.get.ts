import { prisma } from '~/server/utils/prisma'
import { ok } from '~/server/utils/response'

export default defineEventHandler(async () => {
  const projects = await prisma.project.findMany({
    include: {
      characters: true,
      shots: true,
      exports: true,
    },
    orderBy: { updatedAt: 'desc' },
  })

  const assets: Array<{
    id: string
    url: string
    type: 'avatar' | 'shot' | 'video' | 'audio'
    title: string
    projectName: string
    projectId: string
  }> = []

  for (const p of projects) {
    if (p.musicUrl) {
      assets.push({ id: `music-${p.id}`, url: p.musicUrl, type: 'audio', title: '背景音乐', projectName: p.title, projectId: p.id })
    }
    for (const c of p.characters) {
      if (c.referenceImage) {
        assets.push({ id: `char-${c.id}`, url: c.referenceImage, type: 'avatar', title: `${c.name} - 形象设定`, projectName: p.title, projectId: p.id })
      }
    }
    for (const s of p.shots) {
      if (s.imageUrl) {
        assets.push({ id: `shot-${s.id}`, url: s.imageUrl, type: 'shot', title: s.title || `镜头 #${s.order + 1}`, projectName: p.title, projectId: p.id })
      }
    }
    for (const e of p.exports) {
      if (e.outputUrl) {
        assets.push({ id: `exp-${e.id}`, url: e.outputUrl, type: 'video', title: '成片导出 MP4', projectName: p.title, projectId: p.id })
      }
    }
  }

  return ok(assets)
})
