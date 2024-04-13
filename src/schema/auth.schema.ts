import {
  Infer,
  NullableStringSchema,
  RequiredEmailSchema,
  RequiredObjectIdSchema,
  RequiredObjectSchema,
  RequiredStringSchema,
} from './base.schema'

export const LoginSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    password: RequiredStringSchema(),
  })

export type LoginDto = Infer<ReturnType<typeof LoginSchema>>

export const ChangePasswordSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    oldPassword: RequiredStringSchema(),
    newPassword: RequiredStringSchema(),
    confirmPassword: RequiredStringSchema(),
  })

export type ChangePasswordDto = Infer<ReturnType<typeof ChangePasswordSchema>>

export const SendForgotCodeSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    email: RequiredEmailSchema(),
  })

export type SendForgotCodeDto = Infer<ReturnType<typeof SendForgotCodeSchema>>

export const ResetPasswordSchema = () =>
  RequiredObjectSchema({
    userId: RequiredObjectIdSchema(),
    code: RequiredStringSchema(),
    newPassword: RequiredStringSchema(),
    confirmPassword: RequiredStringSchema(),
  })

export type ResetPasswordDto = Infer<ReturnType<typeof ResetPasswordSchema>>

export const RegisterSchema = () =>
  RequiredObjectSchema({
    username: RequiredStringSchema(),
    password: RequiredStringSchema(),
    confirmPassword: RequiredStringSchema(),
    name: RequiredStringSchema(),
    email: RequiredEmailSchema(),
    phoneNumber: NullableStringSchema(),
  })

export type RegisterDto = Infer<ReturnType<typeof RegisterSchema>>
