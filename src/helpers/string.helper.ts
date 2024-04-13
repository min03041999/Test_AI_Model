/**
 * @en Determine whether it contains uppercase letters
 * @zh 判斷是否含有大寫字母
 */
export function hasUpper(value: string) {
  const result = value.match(/[A-Z]/g)
  return result?.length > 0
}

/**
 * @en Determine whether it contains lowercase letters
 * @zh 判斷是否含有小寫字母
 */
export function hasLower(value: string) {
  const result = value.match(/[a-z]/g)
  return result?.length > 0
}

/**
 * @en Determine whether it contains numbers
 * @zh 判斷是否含有數字
 */
export function hasNumber(value: string) {
  const result = value.match(/[\d]/g)
  return result?.length > 0
}

/**
 * @en Determine whether it contains special characters
 * @zh 判斷是否含標點符號
 */
export function hasPunctuation(value: string) {
  const result = value.match(/[^\w\s]/g)
  return result?.length > 0
}

/**
 * @en Determine whether it contains spaces
 * @zh 判斷是否含空白
 */
export function hasSpace(value: string) {
  const result = value.match(/[\s]/g)
  return result?.length > 0
}

/**
 * @en Determine whether it contains Chinese
 * @zh 判斷是否含中文
 * 中日韓認同表意文字區，總計收容20,902個中日韓漢字。 \u4E00～\u9FFF
 * 中日韓認同表意文字擴充a區，總計收容6,582個中日韓漢字。 \u3400～\u4DBF
 * UTF-16 代理對 (Surrogate Pair) [\uD800-\uDBFF][\uDC00-\uDFFF]
 */
export function isChinese(value: string) {
  for (const character of Array.from(value)) {
    if (['．'].includes(character)) {
      continue
    }
    if (character.length === 2) {
      // UTF-16 Surrogate Pair
      if (!/^[\uD800-\uDBFF][\uDC00-\uDFFF]+$/.test(character)) {
        return false
      }
    } else {
      // not UTF-16 Surrogate Pair
      if (
        !/^[\u4E00-\u9FFF\u3400-\u4DBF\uFA0E-\uFA29\uFA2E-\uFA6D]+$/.test(
          character,
        )
      ) {
        return false
      }
    }
  }
  return true
}

export function isEnglish(value: string) {
  for (const character of Array.from(value)) {
    if (/^[A-Za-z\s]+$/.test(character)) {
      return true
    }
  }
  return false
}
