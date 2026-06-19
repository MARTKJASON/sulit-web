/**
 * Auth Server Actions — signup, login, logout, password reset. (FR-001)
 * Inputs validated with zod; Supabase errors surfaced (never swallowed).
 */
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { credentialsSchema, signupSchema } from './validation';

export type AuthState = { error: string | null; notice?: string };

const INVALID = 'Please enter a valid email and a password of at least 8 characters.';

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: INVALID };

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };

  revalidatePath('/', 'layout');
  redirect('/dashboard');
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirm: formData.get('confirm'),
    userType: formData.get('userType'),
    terms: formData.get('terms'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Please check the form and try again.' };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName, user_type: parsed.data.userType },
    },
  });
  if (error) return { error: error.message };

  // Email confirmation is disabled in Supabase Auth settings, so the account is created
  // and usable immediately — no confirmation email is sent. Surface a success notice.
  return { error: null, notice: 'Your account has been created successfully. You can now log in.' };
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.string().email().safeParse(formData.get('email'));
  if (!email.success) return { error: 'Enter a valid email address.' };

  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data);
  if (error) return { error: error.message };

  return { error: null, notice: 'If that email exists, a reset link is on its way.' };
}

export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}
