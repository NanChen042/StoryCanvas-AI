import { prisma } from './prisma'

export const projectInclude = {
  characters: true,
  shots: { orderBy: { order: 'asc' as const } },
  nodes: true,
  edges: true,
  timeline: { orderBy: { order: 'asc' as const } },
}

export async function findProject(id: string) {
  return prisma.project.findUnique({ where: { id }, include: projectInclude })
}
