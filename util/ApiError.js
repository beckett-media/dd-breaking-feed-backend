class ApiError extends Error {
  constructor(statusCode = 400, message, error = {}, stack = "") {
    super(message);
    this.statusCode = statusCode;
    this.manual = true;
    this.error = error;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;
