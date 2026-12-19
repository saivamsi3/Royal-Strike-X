/** Auth brain: hashes passwords with bcrypt, issues JWTs, checks logins, updates profile/password safely. */ 
import bcrypt from "bcrypt";
import { ApiError } from "../utils/api-error";
import { signAccessToken } from "../utils/jwt";
import {
  findUserByEmail,
  findUserById,
  insertUser,
  toPublicUser,
  updatePasswordHash,
  updateProfile,
  User,
  UserRole
} from "../database/user.repository";
import { ValidatedLogin, ValidatedRegister } from "../validators/auth.validators";
import {
  ValidatedPasswordChange,
  ValidatedProfileUpdate
} from "../validators/profile.validators";

const BCRYPT_ROUNDS = 10;

export interface AuthSession {
  user: User;
  token: string;
}

export async function register(input: ValidatedRegister): Promise<AuthSession> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw ApiError.conflict("An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const row = await insertUser({ name: input.name, email: input.email, passwordHash });
  const user = toPublicUser(row);

  return { user, token: signAccessToken({ sub: String(user.id), email: user.email, role: user.role }) };
}

export async function login(input: ValidatedLogin): Promise<AuthSession> {
  const row = await findUserByEmail(input.email);

  // Same generic message for unknown email and wrong password, so the API
  // never reveals which part failed.
  if (!row) {
    throw ApiError.unauthorized("Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(input.password, row.password_hash);
  if (!passwordMatches) {
    throw ApiError.unauthorized("Invalid email or password.");
  }

  // Deactivated accounts keep their history but cannot sign in.
  if (!row.is_active) {
    throw ApiError.forbidden("This account has been deactivated. Contact support for help.");
  }

  const user = toPublicUser(row);
  return { user, token: signAccessToken({ sub: String(user.id), email: user.email, role: user.role }) };
}

export async function getCurrentUser(userId: number): Promise<User> {
  const row = await findUserById(userId);
  if (!row) {
    throw ApiError.unauthorized("Invalid or expired token.");
  }
  if (!row.is_active) {
    throw ApiError.forbidden("This account has been deactivated.");
  }
  return toPublicUser(row);
}

/** PUT /api/auth/me — updates name and phone (email is the login identity). */
export async function updateUserProfile(
  userId: number,
  input: ValidatedProfileUpdate
): Promise<User> {
  const row = await updateProfile(userId, { name: input.name, phone: input.phone });
  if (!row) {
    throw ApiError.unauthorized("Invalid or expired token.");
  }
  return toPublicUser(row);
}

/** PUT /api/auth/me/password — verifies the current password, then rehashes. */
export async function changePassword(
  userId: number,
  input: ValidatedPasswordChange
): Promise<void> {
  const row = await findUserById(userId);
  if (!row) {
    throw ApiError.unauthorized("Invalid or expired token.");
  }
  const matches = await bcrypt.compare(input.currentPassword, row.password_hash);
  if (!matches) {
    throw ApiError.badRequest("Validation failed", ["Current password is incorrect."]);
  }
  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await updatePasswordHash(userId, passwordHash);
}

export function assertRole(user: User, role: UserRole): void {
  if (user.role !== role) {
    throw ApiError.forbidden();
  }
}
