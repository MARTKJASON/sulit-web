/** Zod schemas for auth. Validated server-side before any DB call. */
import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type Credentials = z.infer<typeof credentialsSchema>;

export const USER_TYPES = ['student', 'employee', 'business_owner', 'vendor', 'customer'] as const;
export type UserType = (typeof USER_TYPES)[number];

export const USER_TYPE_LABELS: Record<UserType, string> = {
  student: 'Student',
  employee: 'Employee',
  business_owner: 'Business Owner',
  vendor: 'Vendor',
  customer: 'Customer',
};

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(1).max(120),
    email: z.string().email(),
    password: z.string().min(8),
    confirm: z.string().min(8),
    userType: z.enum(USER_TYPES),
    terms: z.literal('on'),
  })
  .refine((v) => v.password === v.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });
