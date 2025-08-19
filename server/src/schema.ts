import { z } from 'zod';

// User schema for database representation
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password_hash: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Public user schema (without password hash)
export const publicUserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  first_name: z.string(),
  last_name: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type PublicUser = z.infer<typeof publicUserSchema>;

// Input schema for user sign-up
export const signUpInputSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required')
});

export type SignUpInput = z.infer<typeof signUpInputSchema>;

// Response schema for sign-up
export const signUpResponseSchema = z.object({
  success: z.boolean(),
  user: publicUserSchema.optional(),
  message: z.string()
});

export type SignUpResponse = z.infer<typeof signUpResponseSchema>;

// Input schema for user sign-in
export const signInInputSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export type SignInInput = z.infer<typeof signInInputSchema>;

// Response schema for sign-in
export const signInResponseSchema = z.object({
  success: z.boolean(),
  user: publicUserSchema.optional(),
  message: z.string()
});

export type SignInResponse = z.infer<typeof signInResponseSchema>;