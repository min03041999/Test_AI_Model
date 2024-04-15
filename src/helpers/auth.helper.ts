import { ForbiddenException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import { PASSWORD_COMPLEXITY_CHECK_ENABLED } from '../models/shared/constants'
import { hasLower, hasNumber, hasPunctuation, hasUpper } from './string.helper'
import { isNullOrEmpty } from './util.helper'

export function getHash(value: string): string {
  const hash = bcrypt.hashSync(value)
  return hash
}

export async function compareHash(value: string, hashedValue: string) {
  if (isNullOrEmpty(value) || isNullOrEmpty(hashedValue)) {
    return false
  }
  const isMatching = await bcrypt.compare(value, hashedValue)
  return isMatching
}

export function validatePassword(
  username: string,
  password: string,
  confirmPassword: string,
) {
  if (password !== confirmPassword) {
    throw new ForbiddenException('Confirm password is not matched')
  }
  if (username === password) {
    throw new ForbiddenException(
      'The password cannot be the same as the username',
    )
  }
  if (PASSWORD_COMPLEXITY_CHECK_ENABLED) {
    if (password.length < 8) {
      throw new ForbiddenException('Password must be at least 8 characters')
    }
    let formatCount = 0
    if (hasUpper(password)) {
      formatCount++
    }
    if (hasLower(password)) {
      formatCount++
    }
    if (hasNumber(password)) {
      formatCount++
    }
    if (hasPunctuation(password)) {
      formatCount++
    }
    if (formatCount < 3) {
      throw new ForbiddenException(
        'Password must contain at least 3 character types: uppercase characters, lowercase characters, numbers, and special characters.',
      )
    }
  }
}
