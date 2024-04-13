import { User } from '@prisma/client'
import { Request } from 'express'
import { join } from 'path'
import { isNullOrUndefined } from './util.helper'

export function getRefreshToken(req: Request, refreshCookieName: string) {
  if (!req.signedCookies || !req.signedCookies[refreshCookieName]) {
    return null
  }
  return req.signedCookies[refreshCookieName]
}

export function getUserId(req: Request) {
  const user = getUser(req)
  return user?.id ?? null
}

export function getUser(req: Request) {
  if (isNullOrUndefined(req.user)) {
    return null
  }
  return <User>req.user
}

export function getFormattedString(
  pattern: string,
  values: { [key: string]: string },
) {
  let result = pattern
  for (const key of Object.keys(values)) {
    const val = values[key]
    const regex = new RegExp(`\{${key}\}`)
    result = result.replace(regex, val)
  }
  return result
}

export function splitToStringArray(value: string, splitter = ',') {
  const result = value?.split(splitter).filter((x) => x) ?? []
  return result
}

export function splitToNumberArray(value: string, splitter = ',') {
  const result = splitToStringArray(value, splitter).map((x) => +x)
  return result
}

export function joinPath(...paths: string[]) {
  const path = join(...paths).replace(/\\/g, '/')
  return path
}

export function getLast(arr: any[]) {
  const last = arr[arr.length - 1]
  return last
}
