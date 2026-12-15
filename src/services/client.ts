import axios from 'axios'

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5165',
  timeout: 15000,
})

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<ProblemDetails>(error)) {
    if (!error.response)
      return 'Unable to connect to the API. Check the server, URL, and CORS configuration.'
    const { status, data } = error.response
    const validation =
      data?.errors && Object.values(data.errors).flat().join(' ')
    if (validation) return validation
    if (data?.detail) return data.detail
    if (status === 400) return 'Please check the submitted information.'
    if (status === 404)
      return 'The requested item was not found. It may have been removed.'
    if (status === 409)
      return 'The request conflicts with the current inventory.'
    if (status >= 500)
      return 'The server encountered an error. Please try again later.'
    return data?.title || `Request failed (${status}).`
  }
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}
