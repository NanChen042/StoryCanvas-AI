import { prisma } from '~/server/utils/prisma';import { apiError,ok } from '~/server/utils/response'
export default defineEventHandler(async(event)=>{const job=await prisma.exportJob.findUnique({where:{id:getRouterParam(event,'jobId')||''}});if(!job)apiError(404,'EXPORT_NOT_FOUND','没有找到这个导出任务。');return ok(job)})
