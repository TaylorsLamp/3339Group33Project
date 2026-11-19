// The interceptor uses this for API failures; other callers may safely display any thrown value.
export function errorMessage(error) {
  if (typeof error === 'string' && error.trim()) return error
  if (typeof error?.message === 'string' && error.message.trim()) return error.message
  return 'Unable to complete the request'
}
