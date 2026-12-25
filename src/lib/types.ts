export interface ApiResponse<T> {
  success: boolean
  message?: string | null
  data: T
  timestamp: string
}

export interface ApiErrorBody {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  errorCode?: string
  validationErrors?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode?: string
  readonly path?: string
  readonly validationErrors?: Record<string, string>

  constructor(
    status: number,
    message: string,
    options?: {
      errorCode?: string
      path?: string
      validationErrors?: Record<string, string>
    }
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = options?.errorCode
    this.path = options?.path
    this.validationErrors = options?.validationErrors
  }
}
