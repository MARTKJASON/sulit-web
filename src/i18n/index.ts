/** Server-side locale access (FR-010). Locale stored in a cookie. */
import { cookies } from 'next/headers';
import { dictionaries, type Lang } from './dictionaries';

export function getLang(): Lang {
  return cookies().get('lang')?.value === 'ceb' ? 'ceb' : 'en';
}

export function getDict(): (typeof dictionaries)[Lang] {
  return dictionaries[getLang()];
}
