/** Set the UI language (FR-10.2). */
'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { Lang } from './dictionaries';

export async function setLang(lang: Lang): Promise<void> {
  cookies().set('lang', lang, { path: '/', maxAge: 60 * 60 * 24 * 365 });
  revalidatePath('/', 'layout');
}
