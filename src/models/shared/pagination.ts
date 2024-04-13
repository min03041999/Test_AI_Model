/**
 * pagination query
 * @example /:Lang/foo?keyword=Good&page=1&limit=10&sort=+name,-createdAt
 */
export class PagingQuery {
  /** keyword */
  keyword?: string
  /** current page number */
  page?: number
  /** records per page */
  limit?: number
  /** fields for sort */
  sort?: string
}

/**
 * pagination info
 */
export class Metadata {
  /** count of records */
  count!: number
  /** last page number */
  last!: number
  /** current page number */
  page!: number
  /** records per page */
  limit!: number
  /** fields for sort */
  sort!: any
}
