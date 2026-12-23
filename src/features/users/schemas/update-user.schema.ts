import { format, parseISO } from 'date-fns';
import { z } from 'zod';

import { imageFieldSchema } from '@/lib/file-field.schema';
import { vnZone } from '@/lib/time';
import type { User } from '@/lib/types/user.type';
import {
  emptyToUndefined,
  emptyToUndefinedIsoDate,
  toIsoDate,
} from '@/lib/zod-transforms';

export const updateCredentialSchema = z
  .object({
    credentialId: z.string().optional(),
    username: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên đăng nhập')
      .max(100, 'Tên đăng nhập tối đa 100 ký tự'),
    email: z.email('Vui lòng nhập email đăng nhập hợp lệ'),
    password: z
      .string()
      .refine(
        (value) => value.length === 0 || value.length >= 6,
        'Mật khẩu tối thiểu 6 ký tự',
      )
      .transform(emptyToUndefined),
    roleId: z.string().trim().transform(emptyToUndefined),
    credentialEnabled: z.boolean(),
  })
  .superRefine(({ credentialId, password }, ctx) => {
    if (!credentialId && !password) {
      ctx.addIssue({
        code: 'custom',
        path: ['password'],
        message: 'Vui lòng nhập mật khẩu',
      });
    }
  })
  .transform(({ credentialId, ...credential }) => credential);

export const updateUserSchema = z.object({
  userId: z.uuid(),
  fullName: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ và tên')
    .max(255, 'Họ và tên tối đa 255 ký tự'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  dateOfBirth: z.string().trim().transform(emptyToUndefinedIsoDate),
  idNumber: z
    .string()
    .trim()
    .max(20, 'Số CCCD/CMND tối đa 20 ký tự')
    .transform(emptyToUndefined),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\+?\d{8,15}$/.test(value),
      'Số điện thoại không hợp lệ — chỉ nhận chữ số (có thể có dấu "+" ở đầu), 8-15 chữ số.',
    )
    .max(30, 'Số điện thoại tối đa 30 ký tự')
    .transform(emptyToUndefined),
  address: z
    .string()
    .trim()
    .max(500, 'Địa chỉ tối đa 500 ký tự')
    .transform(emptyToUndefined),
  avatar: imageFieldSchema,
  departmentId: z.string().trim().min(1, 'Vui lòng chọn phòng ban'),
  positionId: z.string().trim().min(1, 'Vui lòng chọn chức vụ'),
  hireDate: z
    .string()
    .trim()
    .min(1, 'Vui lòng chọn ngày vào làm')
    .transform(toIsoDate),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  status: z.enum(['WORKING', 'RESIGNED']),
  credential: updateCredentialSchema.optional(),
});

export type UpdateUserSchema = z.input<typeof updateUserSchema>;

export const updateUserFormDefaultValues: UpdateUserSchema = {
  userId: '',
  fullName: '',
  gender: 'MALE',
  dateOfBirth: '',
  idNumber: '',
  phoneNumber: '',
  address: '',
  avatar: null,
  departmentId: '',
  positionId: '',
  hireDate: '',
  note: '',
  status: 'WORKING',
  credential: undefined,
};

export function getUpdateUserDefaultValues(user: User): UpdateUserSchema {
  return {
    userId: user.id,
    fullName: user.fullName,
    gender: user.gender,
    dateOfBirth: user.dateOfBirth
      ? format(parseISO(user.dateOfBirth, { in: vnZone }), 'yyyy-MM-dd')
      : '',
    idNumber: user.idNumber ?? '',
    phoneNumber: user.phoneNumber ?? '',
    address: user.address ?? '',
    avatar: user.avatar,
    departmentId: user.department.id,
    positionId: user.position.id,
    hireDate: format(parseISO(user.hireDate, { in: vnZone }), 'yyyy-MM-dd'),
    note: user.note ?? '',
    status: user.status,
    credential: user.credential
      ? {
          credentialId: user.credential.id,
          username: user.credential.username,
          email: user.credential.email,
          password: '',
          roleId: user.credential.role?.id ?? '',
          credentialEnabled: user.credential.credentialEnabled,
        }
      : undefined,
  };
}
