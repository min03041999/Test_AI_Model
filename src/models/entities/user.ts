import { AccountStatus, AccountType } from '@prisma/client'
import {
  Infer,
  NullableEmailSchema,
  NullableEnumSchema,
  NullableStringSchema,
  RequiredEmailSchema,
  RequiredObjectIdSchema,
  RequiredObjectSchema,
  RequiredStringSchema,
} from '../../schema/base.schema'

/**
 * @en Base User
 * @zh 基礎使用者
 * @vi Người dùng cơ sở
 */
export class BaseUserEntity {
  /**
   * @en ID
   * @zh ID
   * @vi ID
   * @example 64bc39fb5e73eeebbcda7d54
   */
  id!: string
  /**
   * @en Username
   * @zh 帳號
   * @vi Tên tài khoản
   * @example tomcruise
   */
  username!: string
  /**
   * @en Person name
   * @zh 姓名
   * @vi Tên người
   * @example Tom Cruise
   */
  name!: string
  /**
   * @en Email
   * @zh Email
   * @vi Email
   * @example tom.cruise@gmail.com
   */
  email?: string
  /**
   * @en PhoneNumber
   * @zh 電話號碼
   * @vi Số điện thoại
   * @example 0911222333
   */
  phoneNumber?: string
  /**
   * @en Facebook ID for Facebook login
   * @zh Facebook ID 用於 Facebook 登入
   * @vi Facebook ID để đăng nhập Facebook
   * @example 4855313784515901
   */
  facebookId?: string
  /**
   * @en Facebook Email for Facebook login
   * @zh Facebook Email 用於 Facebook 登入
   * @vi Facebook Email để đăng nhập Facebook
   * @example tom.cruise@gmail.com
   */
  facebookEmail?: string
  /**
   * @en Google ID for Google login
   * @zh Google ID 用於 Google 登入
   * @vi Google ID để đăng nhập Google
   * @example 104596095757961530788
   */
  googleId?: string
  /**
   * @en Google Email for Google login
   * @zh Google Email 用於 Google 登入
   * @vi Google Email để đăng nhập Google
   * @example tom.cruise@gmail.com
   */
  googleEmail?: string
  /**
   * @en Password
   * @zh 密碼
   * @vi Google Email để đăng nhập Google
   * @example Good@pass123
   */
  password?: string
  /**
   * @en Confirm Password
   * @zh 確認密碼
   * @vi Xác nhận mật khẩu
   * @example Good@pass123
   */
  confirmPassword?: string
  /**
   * @en Account Status
   * @zh 帳號狀態
   * @vi Tình trạng tài khoản
   */
  status!: AccountStatus
  /**
   * @en Account Type
   * @zh 帳號類型
   * @vi Kiểu tài khoản
   */
  type!: AccountType
}

export const CreateAdminUserSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    name: RequiredStringSchema(),
    email: RequiredEmailSchema(),
    phoneNumber: NullableStringSchema(),
    password: NullableStringSchema(),
    confirmPassword: NullableStringSchema(),
  })

export const ModifyAdminUserSchema = () =>
  CreateAdminUserSchema().merge(
    RequiredObjectSchema({
      id: RequiredObjectIdSchema(),
      status: NullableEnumSchema(AccountStatus),
    }),
  )

export const ClientUserSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    name: RequiredStringSchema(),
    email: RequiredEmailSchema(),
    phoneNumber: NullableStringSchema(),
    facebookId: NullableStringSchema(),
    facebookEmail: NullableEmailSchema(),
    googleId: NullableStringSchema(),
    googleEmail: NullableEmailSchema(),
  })

export type CreateAdminUserDto =
  | Infer<ReturnType<typeof CreateAdminUserSchema>>
  | BaseUserEntity

export type ModifyAdminUserDto =
  | Infer<ReturnType<typeof ModifyAdminUserSchema>>
  | BaseUserEntity

export type ClientUserDto =
  | Infer<ReturnType<typeof ClientUserSchema>>
  | BaseUserEntity
