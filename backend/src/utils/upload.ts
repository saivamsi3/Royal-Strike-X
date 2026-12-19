/** Image upload rules (multer): JPEG/PNG/WebP only, max 5 MB, files stored under a generated name in backend/uploads/{turfs,products} and served at /uploads/... */ 
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import multer from "multer";

/**
 * Uploads live outside src/ and dist/ so rebuilds never remove user files:
 * backend/uploads/turfs/<uuid>.<ext>, served at /uploads/turfs/*.
 */
export const uploadsDir = resolve(process.cwd(), "uploads");
export const turfUploadsDir = join(uploadsDir, "turfs");
export const productUploadsDir = join(uploadsDir, "products");

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function ensureUploadsDir(): void {
  mkdirSync(turfUploadsDir, { recursive: true });
  mkdirSync(productUploadsDir, { recursive: true });
}

/**
 * Validates both the MIME type and the file extension (never trust a supplied
 * MIME type alone) and stores the file under a generated name so untrusted
 * filenames never touch the disk.
 */
export const turfImageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, turfUploadsDir),
    filename: (_req, file, cb) => {
      const extension = extname(file.originalname).toLowerCase();
      cb(null, `${randomUUID()}${extension}`);
    }
  }),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const extension = extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(extension)) {
      cb(null, false);
      return;
    }
    cb(null, true);
  }
});

/** Same rules as turf uploads but stores files under uploads/products/. */
export const productImageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, productUploadsDir),
    filename: (_req, file, cb) => {
      const extension = extname(file.originalname).toLowerCase();
      cb(null, `${randomUUID()}${extension}`);
    }
  }),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const extension = extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(extension)) {
      cb(null, false);
      return;
    }
    cb(null, true);
  }
});

/** Maps a stored image URL to its local file path, blocking path traversal. */
export function resolveUploadFilePath(url: string): string | null {
  for (const [prefix, dir] of [
    ["/uploads/turfs/", turfUploadsDir],
    ["/uploads/products/", productUploadsDir]
  ] as const) {
    if (!url.startsWith(prefix)) {
      continue;
    }
    const filePath = join(dir, basename(url));
    if (!filePath.startsWith(dir)) {
      return null;
    }
    return existsSync(filePath) ? filePath : null;
  }
  return null;
}
