/** An error with an HTTP status that is safe to show to API clients. */
export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
    this.expose = true;
  }

  static badRequest(msg = 'Bad request', details) {
    return new AppError(400, msg, details);
  }
  static unauthorized(msg = 'Please sign in to continue') {
    return new AppError(401, msg);
  }
  static paymentRequired(msg, details) {
    return new AppError(402, msg, details);
  }
  static forbidden(msg = 'You do not have permission to do that') {
    return new AppError(403, msg);
  }
  static notFound(msg = 'Not found') {
    return new AppError(404, msg);
  }
  static conflict(msg) {
    return new AppError(409, msg);
  }
}
