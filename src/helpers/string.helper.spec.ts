import {
  hasLower,
  hasNumber,
  hasPunctuation,
  hasSpace,
  hasUpper,
  isChinese,
} from './string.helper'

describe('Test hasUpper', () => {
  it('should return true', () => {
    const actual = hasUpper('ABCDabcd1234!@#$%')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    const actual = hasUpper('abcd1234!@#$%')
    expect(actual).toBe(false)
  })
})

describe('Test hasLower', () => {
  it('should return true', () => {
    const actual = hasLower('ABCDabcd1234!@#$%')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    const actual = hasLower('ABCD1234!@#$%')
    expect(actual).toBe(false)
  })
})

describe('Test hasNumber', () => {
  it('should return true', () => {
    const actual = hasNumber('ABCDabcd1234!@#$%')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    const actual = hasNumber('ABCDabcd!@#$%')
    expect(actual).toBe(false)
  })
})

describe('Test hasPunctuation', () => {
  it('should return true', () => {
    const actual = hasPunctuation('ABCDabcd1234!@#$%')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    const actual = hasPunctuation('ABCDabcd1234')
    expect(actual).toBe(false)
  })
})

describe('Test hasSpace', () => {
  it('should return true', () => {
    const actual = hasSpace('ABCDabcd 1234!@#$%')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    const actual = hasSpace('ABCDabcd1234!@#$%')
    expect(actual).toBe(false)
  })
})

describe('Test isChinese', () => {
  it('should return true', () => {
    const actual = isChinese('好')
    expect(actual).toBe(true)
  })
  it('should return false', () => {
    for (const char of 'ABCDabcd1234!@#$%'.split('')) {
      const actual = isChinese(char)
      expect(actual).toBe(false)
    }
  })
})
