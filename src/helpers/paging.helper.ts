import { Metadata, PagingQuery } from '../models/shared/pagination'

export function getSortObject(
  sortQuerystring: string,
  defaultSort: any = { createdAt: 'desc' },
) {
  const arr = sortQuerystring ? sortQuerystring.split(',') : []
  if (arr.length === 0) {
    return defaultSort
  }
  const sortArr = []
  for (let part of arr) {
    part = part.trim()
    if (!part) {
      continue
    }
    const isDesc = part.indexOf('-') === 0
    const name = part.replace(/[^0-9a-zA-Z.]/, '')
    const sortObj = {}
    if (isDesc) {
      sortObj[name] = 'desc'
    } else {
      sortObj[name] = 'asc'
    }
    if (arr.length === 1) {
      return sortObj
    }
    sortArr.push(sortObj)
  }
  return sortArr
}

export function getMetadataObject(
  count: number,
  paging: PagingQuery,
  sortObj: Object,
): Metadata {
  const last =
    Math.floor(count / paging.limit) + (count % paging.limit > 0 ? 1 : 0)
  const pageExists = paging.page > 0 && paging.page <= last
  const metadata: Metadata = {
    count: count,
    page: pageExists ? paging.page : 1,
    last: pageExists ? last : 1,
    limit: paging.limit,
    sort: sortObj,
  }
  return metadata
}

export function getMetadata(
  count: number,
  paging: PagingQuery,
  defaultSort: any = { createdAt: 'desc' },
): Metadata {
  paging.limit = +paging.limit
  paging.page = +paging.page
  const sort = getSortObject(paging.sort, defaultSort)
  const metadata = getMetadataObject(count, paging, sort)
  return metadata
}
