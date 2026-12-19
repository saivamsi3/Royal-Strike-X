/** Types for register/login payloads and the stored user. */ 
import { User, UserRole } from './user.model';

/** Session payload returned by POST /api/auth/register and /api/auth/login. */
export interface AuthSession {
  user: User;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type { UserRole };
