export const APP_NAME = "BiteRoute";
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif"
};
export const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif"
};
export const UPLOAD_DIR = "uploads";
export const PASSWORD_MIN_LENGTH = 6;
export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60;
export const MAX_CART_QUANTITY = 20;
export const RELATED_PRODUCTS_LIMIT = 4;
export const NOTIFICATION_POLL_MS = 30000;
