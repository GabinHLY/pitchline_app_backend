// src/utils/errors.ts
export class AppError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function badRequest(message = "Bad request") {
  return new AppError(400, message);
}

export function notFound(message = "Not found") {
  return new AppError(404, message);
}
