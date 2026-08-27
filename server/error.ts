import type { H3Error, H3Event } from 'h3'

export default function errorHandler(error: H3Error, event: H3Event) {
  const statusCode = error.statusCode || 500
  const errorData = error.data as { success?: boolean; error?: { code: string; message: string } } | undefined
  const payload = errorData?.success === false
    ? errorData
    : {
        success: false,
        error: {
          code: statusCode === 404 ? 'NOT_FOUND' : 'INTERNAL_SERVER_ERROR',
          message: statusCode === 404 ? '请求的资源不存在。' : '服务暂时不可用，请稍后重试。',
        },
      }
  setResponseStatus(event, statusCode)
  setResponseHeader(event, 'content-type', 'application/json; charset=utf-8')
  return send(event, JSON.stringify(payload))
}
