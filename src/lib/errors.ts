/**
 * An error from the server, with its HTTP status, e.g. 409 = conflict
 * (someone else changed the record first). Thrown by apiClient and by the mocks.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** true = the save was refused because the data changed in the meantime (409). */
export function isConflictError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409;
}

/**
 * Turns anything that was thrown into a message we can show the user.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
