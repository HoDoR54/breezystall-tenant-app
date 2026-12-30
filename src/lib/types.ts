export interface ApiResponse<T> {
  success: boolean
  message?: string | null
  data: T
  timestamp: string
}

export interface PageMetadata {
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface PageParams {
  page: number
  size: number
  sortBy?: string
  direction?: 'ASC' | 'DESC'
}

export interface PageResponse<T> {
  success: boolean
  message?: string | null
  data: T[]
  timestamp: string
  pageMetadata: PageMetadata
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
