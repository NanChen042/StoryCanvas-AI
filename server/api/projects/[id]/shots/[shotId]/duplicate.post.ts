import { prisma } from '~/server/utils/prisma'
import { apiError, ok } from '~/server/utils/response'
export default defineEventHandler(async(event)=>{
  const projectId=getRouterParam(event,'id')||''; const shotId=getRouterParam(event,'shotId')||''
  const source=await prisma.shot.findUnique({where:{id:shotId},include:{node:true}}); if(!source||source.projectId!==projectId)apiError(404,'SHOT_NOT_FOUND','没有找到这个分镜。')
  const count=await prisma.shot.count({where:{projectId}}); const {id,node,...data}=source
  const shot=await prisma.shot.create({data:{...data,title:`${source.title} 副本`,order:count,imageUrl:source.imageUrl,status:source.status}})
  await prisma.canvasNode.create({data:{projectId,entityId:shot.id,entityType:'shot',shotId:shot.id,x:(source.node?.x||100)+35,y:(source.node?.y||100)+35}})
  return ok(shot)
})
