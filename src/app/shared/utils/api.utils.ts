/** Extracts the safe message from an API error envelope for display in the UI. */
export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (error && typeof error === 'object' && 'error' in error) {
    const body = (error as { error?: { message?: unknown } }).error;
    if (body && typeof body.message === 'string') {
      return body.message;
    }
  }
  return fallback;
}
