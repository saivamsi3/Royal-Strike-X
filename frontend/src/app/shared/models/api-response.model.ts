/** Standard success envelope returned by the Express API. */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/** Standard error envelope returned by the Express API. */
export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: string[];
}
