/**
 * Upload API contract and limits.
 *
 * Keep these in one place so the server route and the client-side UX limits
 * can be changed together.
 */
export const UPLOAD_ENDPOINT = "/uploads";

/** Field name the server expects for the single-file upload request. */
export const UPLOAD_FIELD = "image";

/** Maximum number of photos the form accepts (uploaded or in progress). */
export const MAX_IMAGE_COUNT = 6;

/** Maximum size of a single photo before it is rejected client-side. */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** How many upload requests may be in flight at once. */
export const MAX_CONCURRENT_UPLOADS = 3;

/**
 * MIME types we accept client-side. The server remains the real validator;
 * these checks only keep obviously-bad files from being uploaded.
 */
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

/** Fallback for browsers that report an empty MIME type (common with HEIC). */
export const ACCEPTED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;

/** Human-readable type list used in the drop zone hint. */
export const ACCEPTED_IMAGE_LABEL = "JPEG, PNG, WebP, or HEIC";

/** Name of the field returned by the submit endpoint for expired uploads. */
export const INVALID_IMAGE_IDS_KEY = "invalid_image_ids";

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}
