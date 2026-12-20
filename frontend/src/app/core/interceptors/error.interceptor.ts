/**
 * Central HTTP error handler.
 *
 * • 401 Unauthorized → the token is invalid or expired on the server side.
 *   We clear the stale session from localStorage and redirect to /auth/login
 *   so the user never sees a raw 401 error — they just land on the login page.
 * • All other errors → logged to the console and re-thrown so each feature
 *   can decide how to present the failure (design.md interaction states).
 *
 * This interceptor never logs request bodies because they may contain credentials.
 */
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../constants/app.constants';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401) {
          // Server rejected the token (expired, revoked, or tampered).
          // Wipe the stale session and send the user to login.
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          router.navigate(['/auth/login'], {
            queryParams: { session: 'expired' }
          });
          // Return a non-throwing observable — the page never sees the raw 401.
          return throwError(() => error);
        }

        console.error(
          `HTTP ${error.status} — ${req.method} ${req.urlWithParams}:`,
          error.message
        );
      } else {
        console.error('Unexpected HTTP client error:', error);
      }
      return throwError(() => error);
    })
  );
};
