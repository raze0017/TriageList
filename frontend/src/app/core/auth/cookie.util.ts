export const AUTH_COOKIE_NAME = 'auth';

export function hasAuthCookie(cookieHeader: string | null | undefined): boolean {
  if (!cookieHeader) {
    return false;
  }

  return cookieHeader
    .split(';')
    .some((part) => part.trim() === `${AUTH_COOKIE_NAME}=true`);
}
