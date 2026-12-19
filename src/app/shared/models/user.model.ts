/** User/profile types (no password fields - hashes never leave the server). */ 
export type UserRole = 'customer' | 'admin';

/** Shape of an authenticated user as stored client-side (mirrors the API). */
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Body for PUT /api/auth/me. */
export interface ProfileUpdatePayload {
  name: string;
  phone?: string;
}

/** Body for PUT /api/auth/me/password. */
export interface PasswordChangePayload {
  currentPassword: string;
  newPassword: string;
}
