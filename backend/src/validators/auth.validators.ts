/** Checks register/login/profile payloads (email shape, password length, name/phone rules). */ 
import { ApiError } from "../utils/api-error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** bcrypt safely hashes up to 72 bytes. */
const PASSWORD_MAX_LENGTH = 72;

export interface ValidatedRegister {
  name: string;
  email: string;
  password: string;
}

export interface ValidatedLogin {
  email: string;
  password: string;
}

function requireString(value: unknown, label: string, errors: string[]): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${label} is required.`);
    return null;
  }
  return value.trim();
}

/** Public registration always creates customers; role is never taken from the client. */
export function validateRegister(body: unknown): ValidatedRegister {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const name = requireString(payload.name, "Name", errors);
  if (name !== null && (name.length < 2 || name.length > 100)) {
    errors.push("Name must be between 2 and 100 characters.");
  }

  const email = requireString(payload.email, "Email", errors);
  if (email !== null) {
    if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
      errors.push("Enter a valid email address.");
    }
  }

  const password = requireString(payload.password, "Password", errors);
  if (password !== null) {
    if (password.length < 8 || password.length > PASSWORD_MAX_LENGTH) {
      errors.push("Password must be between 8 and 72 characters.");
    } else if (!(/[A-Za-z]/.test(password) && /\d/.test(password))) {
      errors.push("Password must contain at least one letter and one number.");
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { name: name as string, email: (email as string).toLowerCase(), password: password as string };
}

export function validateLogin(body: unknown): ValidatedLogin {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const email = requireString(payload.email, "Email", errors);
  if (email !== null && !EMAIL_PATTERN.test(email)) {
    errors.push("Enter a valid email address.");
  }

  const password = requireString(payload.password, "Password", errors);

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { email: (email as string).toLowerCase(), password: password as string };
}
