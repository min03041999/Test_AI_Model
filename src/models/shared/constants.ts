/**
 * All names of constants must be UPPER_SNAKE_CASE
 */

export const PROD_MODE = 'prod'
export const DEV_MODE = 'dev'
export const ADMIN_PATH = 'admin'
export const CLIENT_PATH = 'client'
export const PUBLIC_PATH = 'public'

/** set true to show query expressions in logs */
export const SHOW_PRISMA_QUERY = false

/** password rules */

/** set true to auto expire password after 90 days */
export const PASSWORD_AUTO_EXPIRATION_ENABLED = true
/** set true to ensure password is not the same as the previous three times */
export const PASSWORD_UNIQUE_CHECK_ENABLED = true
/**
 * set true to ensure password must contain at least 3 character types:
 * uppercase characters, lowercase characters, numbers, and special characters
 */
export const PASSWORD_COMPLEXITY_CHECK_ENABLED = true
