/** Checks profile/password change payloads (name, phone, current + new password). */ 
import { ApiError } from "../utils/api-error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s-]{7,15}$/;
/** bcrypt safely hashes up to 72 bytes. */
const PASSWORD_MAX_LENGTH = 72;

export interface ValidatedProfileUpdate {
  name: string;
  phone: string | null;
}

export interface ValidatedPasswordChange {
  currentPassword: string;
  newPassword: string;
}

function requireString(value: unknown, label: string, errors: string[]): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${label} is required.`);
    return null;
  }
  return value.trim();
}

/** PUT /api/auth/me — name and optional phone. The email is not changeable
 * through this endpoint (it is the login identity). */
export function validateProfileUpdate(body: unknown): ValidatedProfileUpdate {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const name = requireString(payload.name, "Name", errors);
  if (name !== null && (name.length < 2 || name.length > 100)) {
    errors.push("Name must be between 2 and 100 characters.");
  }

  let phone: string | null = null;
  const phoneRaw = payload.phone;
  if (typeof phoneRaw === "string" && phoneRaw.trim().length > 0) {
    phone = phoneRaw.trim();
    if (phone.length > 20 || !PHONE_PATTERN.test(phone)) {
      errors.push("Phone number is invalid (7-15 digits, optional leading +).");
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { name: name as string, phone };
}

/** PUT /api/auth/me/password — verifies the current password server-side. */
export function validatePasswordChange(body: unknown): ValidatedPasswordChange {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const currentPassword = requireString(payload.currentPassword, "Current password", errors);
  const newPassword = requireString(payload.newPassword, "New password", errors);

  if (newPassword !== null) {
    if (newPassword.length < 8 || newPassword.length > PASSWORD_MAX_LENGTH) {
      errors.push("New password must be between 8 and 72 characters.");
    } else if (!(/[A-Za-z]/.test(newPassword) && /\d/.test(newPassword))) {
      errors.push("New password must contain at least one letter and one number.");
    } else if (currentPassword !== null && currentPassword === newPassword) {
      errors.push("New password must be different from the current password.");
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    currentPassword: currentPassword as string,
    newPassword: newPassword as string
  };
}

/** Validates the admin user list query. */
export function validateAdminUserQuery(query: {
  search?: unknown;
  role?: unknown;
  page?: unknown;
  limit?: unknown;
}): { search?: string; role?: "customer" | "admin"; page: number; limit: number } {
  const search = typeof query.search === "string" && query.search.trim() !== ""
    ? query.search.trim().slice(0, 100)
    : undefined;

  let role: "customer" | "admin" | undefined;
  if (typeof query.role === "string" && query.role !== "") {
    if (query.role !== "customer" && query.role !== "admin") {
      throw ApiError.badRequest("Validation failed", ["Role must be customer or admin."]);
    }
    role = query.role;
  }

  const asPage = Number(query.page);
  const page = Number.isInteger(asPage) && asPage >= 1 ? Math.min(asPage, 1000) : 1;
  const asLimit = Number(query.limit);
  const limit = Number.isInteger(asLimit) && asLimit >= 1 && asLimit <= 50 ? asLimit : 20;

  return { search, role, page, limit };
}
