/** Login/register/logout + who am I; stores the JWT in localStorage (rsx.auth.*). */ 
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map } from 'rxjs';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../constants/app.constants';
import {
  AuthSession,
  LoginPayload,
  RegisterPayload
} from '../../shared/models/auth.model';
import {
  PasswordChangePayload,
  ProfileUpdatePayload,
  User
} from '../../shared/models/user.model';
import { ApiService } from './api.service';

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

/**
 * Holds the auth session and talks to the real backend endpoints
 * (POST /api/auth/register, POST /api/auth/login). JWTs issued by the API are
 * stored in localStorage and attached to requests by the auth interceptor.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  private readonly tokenSignal = signal<string | null>(
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  private readonly userSignal = signal<User | null>(readStoredUser());

  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);
  readonly currentUser = computed(() => this.userSignal());
  readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');

  register(payload: RegisterPayload): Observable<User> {
    return this.api.post<AuthSession>('/auth/register', payload).pipe(
      map((response) => {
        this.storeSession(response.data);
        return response.data.user;
      })
    );
  }

  login(payload: LoginPayload): Observable<User> {
    return this.api.post<AuthSession>('/auth/login', payload).pipe(
      map((response) => {
        this.storeSession(response.data);
        return response.data.user;
      })
    );
  }

  /** Stateless JWT on the backend — logging out is a client-side session clear. */
  logout(): void {
    this.clearSession();
  }

  /** PUT /api/auth/me — updates name/phone and refreshes the stored session. */
  updateProfile(payload: ProfileUpdatePayload): Observable<User> {
    return this.api.put<{ user: User }>('/auth/me', payload).pipe(
      map((response) => {
        const updated = response.data.user;
        // Keep the stored session in sync without touching the token.
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        if (raw) {
          try {
            const stored = JSON.parse(raw) as User;
            localStorage.setItem(
              USER_STORAGE_KEY,
              JSON.stringify({ ...stored, ...updated })
            );
          } catch {
            // ignore malformed storage; the next login will repair it
          }
        }
        this.userSignal.set({ ...this.userSignal(), ...updated });
        return updated;
      })
    );
  }

  /** PUT /api/auth/me/password — the backend verifies the current password. */
  changePassword(payload: PasswordChangePayload): Observable<void> {
    return this.api.put<void>('/auth/me/password', payload).pipe(map(() => undefined));
  }

  private storeSession(session: AuthSession): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
    this.tokenSignal.set(session.token);
    this.userSignal.set(session.user);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }
}
