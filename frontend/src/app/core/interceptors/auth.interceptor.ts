/**
 * Adds "Authorization: Bearer <token>" to every outgoing API request when logged in.
 * Also checks the JWT expiry claim (exp) BEFORE the request is sent.
 * If the token is already expired, the session is cleared and the user is
 * redirected to /auth/login — the request is never sent to the server.
 */
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../constants/app.constants';

/** Returns true if the JWT's `exp` timestamp is still in the future. */
function isTokenAlive(token: string): boolean {
  try {
    // A JWT is three Base64URL segments separated by dots.
    const payloadB64 = token.split('.')[1];
    if (!payloadB64) return false;
    // atob requires standard Base64; Base64URL uses - and _ instead of + and /.
    const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== 'number') return true; // no expiry claim → keep
    // exp is Unix seconds; Date.now() is ms.
    return payload.exp * 1000 > Date.now();
  } catch {
    return false; // malformed token → treat as dead
  }
}

/** Attaches the stored JWT as a Bearer token to outgoing API requests. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  if (!token) {
    return next(req); // not logged in — pass through
  }

  if (!isTokenAlive(token)) {
    // Token is expired or malformed — clear the stale session immediately
    // so the user is not stuck in a loop of 401 errors.
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    router.navigate(['/auth/login'], {
      queryParams: { session: 'expired' }
    });
    return EMPTY; // cancel the outgoing request
  }

  return next(
    req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
  );
};
