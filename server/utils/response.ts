export function ok<T>(data: T) {
  return { success: true as const, data }
}

export function apiError(statusCode: number, code: string, message: string): never {
  throw createError({ statusCode, data: { success: false, error: { code, message } } })
}
