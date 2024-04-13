import dayjs from 'dayjs'
import { ZodObject, ZodRawShape, ZodSchema, ZodType, z } from 'zod'
import { isNullOrEmpty } from '../helpers/util.helper'

function nullableAndToNull<T extends ZodSchema>(schema: T) {
  return schema
    .nullish()
    .optional()
    .transform((value) => (isNullOrEmpty(value) ? null : value))
}

function nullableAndToEmpty<T extends ZodSchema>(schema: T) {
  return schema
    .nullish()
    .transform((value) => (isNullOrEmpty(value) ? '' : value))
}

/**
 * @en Must have a string value
 * @reminder it will trim the string value
 */
export const RequiredStringSchema = () => z.string().min(1).trim()

/**
 * @en Allow string, empty string, null, undefined
 * @reminder it will trim the string value
 * @reminder null and undefined will be converted to empty string
 */
export const NullableStringSchema = () => nullableAndToEmpty(z.string().trim())

/**
 * @en Must have a string value
 * @reminder it will not trim the string value
 */
export const RequiredTextSchema = () => z.string().min(1)

/**
 * @en Allow string, empty string, null, undefined
 * @reminder it will not trim the string value
 * @reminder null and undefined will be converted to empty string
 */
export const NullableTextSchema = () => nullableAndToEmpty(z.string())

/**
 * @en Must have an email string value
 * @reminder it will trim the string value
 */
export const RequiredEmailSchema = () => RequiredStringSchema().email().trim()

/**
 * @en Allow email string value, empty string, null, undefined
 * @reminder it will not trim the string value
 * @reminder null and undefined will be converted to empty string
 */
export const NullableEmailSchema = () =>
  nullableAndToEmpty(RequiredEmailSchema())

/**
 * @en Must have an url string value
 * @reminder it will trim the string value
 */
export const RequiredUrlSchema = () => RequiredStringSchema().url().trim()

/**
 * @en Allow url string value, empty string, null, undefined
 * @reminder it will not trim the string value
 * @reminder null and undefined will be converted to empty string
 */
export const NullableUrlSchema = () => nullableAndToEmpty(RequiredUrlSchema())

/**
 * @en Must have a number
 */
export const RequiredNumberSchema = () => z.number()

/**
 * @en Allow number, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableNumberSchema = () =>
  nullableAndToNull(RequiredNumberSchema())

/**
 * @en Must have a integer
 */
export const RequiredIntegerSchema = () => z.number().int()

/**
 * @en Allow integer, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableIntegerSchema = () =>
  nullableAndToNull(RequiredIntegerSchema())

/**
 * @en Must have a boolean
 */
export const RequiredBooleanSchema = () => z.boolean()

/**
 * @en Allow boolean, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableBooleanSchema = () =>
  nullableAndToNull(RequiredBooleanSchema())

/**
 * @en Must have a date value or date string value
 */
export const RequiredDateSchema = () =>
  z
    .custom<string | Date>(
      (value: any) => {
        if (isNullOrEmpty(value)) {
          return false
        }
        return dayjs(value).isValid()
      },
      { message: 'Invalid Date' },
    )
    .transform((value) => dayjs(value).toDate())

/**
 * @en Allow date, date string, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableDateSchema = () => nullableAndToNull(RequiredDateSchema())

/**
 * @en Must have one of value of the enumType
 * @reminder can set excluded items
 */
export const RequiredEnumSchema = (enumType: any, ...excludedItems: string[]) =>
  z
    .nativeEnum(enumType)
    .refine((value) =>
      excludedItems?.length > 0 ? !excludedItems.includes(value) : true,
    )

/**
 * @en Allow enum value, null, undefined
 * @reminder undefined will be converted to null
 * @reminder can set excluded items
 */
export const NullableEnumSchema = (enumType: any, ...excludedItems: string[]) =>
  nullableAndToNull(RequiredEnumSchema(enumType, ...excludedItems))

/**
 * @en any value
 */
export const AnySchema = () => z.any()

/**
 * @en Must have an object value
 */
export const RequiredObjectSchema = <T extends ZodRawShape>(
  shape: T,
): ZodObject<T> => z.object(shape)

/**
 * @en Allow object value, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableObjectSchema = <T extends ZodRawShape>(shape: T) =>
  nullableAndToNull(RequiredObjectSchema(shape))

/**
 * @en Must have an array value
 */
export const RequiredArraySchema = (schema: ZodSchema) =>
  z.array(schema).nonempty()

/**
 * @en Allow array value, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableArraySchema = (schema: ZodSchema) =>
  nullableAndToNull(z.array(schema))

/**
 * @en Allow array value, null, undefined
 * @reminder undefined will be converted to empty array
 */
export const DefaultArraySchema = (schema: ZodSchema) =>
  nullableAndToNull(z.array(schema)).transform((value) =>
    isNullOrEmpty(value) ? [] : value,
  )

/**
 * @en Try to parse the string value to number
 */
export const QueryNumberSchema = () => z.coerce.number()

/**
 * @en Try to parse the string value to integer
 */
export const QueryIntegerSchema = () => z.coerce.number().int()

/**
 * @en Try to parse the string value to boolean
 */
export const QueryBooleanSchema = () => z.coerce.boolean()

export const PagingSchema = <T extends ZodRawShape>(shape?: T) =>
  RequiredObjectSchema({
    ...shape,
    keyword: NullableStringSchema(),
    page: QueryIntegerSchema().min(1).default(1),
    limit: QueryIntegerSchema().int().min(1).default(10),
    sort: nullableAndToNull(z.string().regex(/[+-]?[0-9a-zA-Z]*[,]?/)),
  })

/**
 * @en Must have an object Id string value
 */
export const RequiredObjectIdSchema = () =>
  z.string().regex(/^[0-9a-fA-F]{24}$/)

/**
 * @en Allow object Id string value, null, undefined
 * @reminder undefined will be converted to null
 */
export const NullableObjectIdSchema = () =>
  nullableAndToNull(RequiredObjectIdSchema())

/**
 * @en Zod magic that turns schema into typescript type
 */
export type Infer<T extends ZodType<any, any, any>> = z.infer<T>
