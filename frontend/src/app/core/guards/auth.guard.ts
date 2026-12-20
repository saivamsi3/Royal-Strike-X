/**
 * Route guards:
 * • authGuard  — sends guests to login (and back to their original URL after sign-in).
 *               Also validates the JWT expiry claim so an expired token is
 *               treated the same as no token: session cleared, redirect to login.
 * • adminGuard — blocks non-admins from /admin.
 * • guestGuard — stops logged-in users from hitting /auth/login or /auth/register.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../constants/app.constants';
import { AuthService } from '../services/auth.service';

/** Decodes a JWT and checks whether its `exp` claim is still in the future. */
function isStoredTokenAlive(): boolean {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return false;
  try {
    const payloadB64 = token.split('.')[1];
    if (!payloadB64) return false;
    const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== 'number') return true; // no expiry claim → keep
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

/** Clears stale auth keys from localStorage. */
function clearSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

/** Allows access only to authenticated users whose token has not expired.
 *  Guests (or users with expired tokens) are sent to /auth/login and
 *  returned to the original URL after signing in. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated() && isStoredTokenAlive()) {
    return true;
  }

  // Token missing or expired — wipe stale session so the app starts clean.
  clearSession();

  return router.createUrlTree(['/auth/login'], {
    queryParams: state.url && state.url !== '/' ? { returnUrl: state.url } : undefined
  });
};

/** Allows access only to admins; everyone else is sent to login. */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAdmin()) {
    return true;
  }
  return router.createUrlTree(['/auth/login'], {
    queryParams: state.url && state.url !== '/' ? { returnUrl: state.url } : undefined
  });
};

/** Keeps already-authenticated users away from login/register pages. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? router.createUrlTree(['/']) : true;
};
