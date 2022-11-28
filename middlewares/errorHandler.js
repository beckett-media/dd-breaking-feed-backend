const logger = require("../config/logger");
const httpStatus = require("http-status");
/**
 * @description Middleware to handle all global errors
 * @param {*} req
 * @param {*} res
 * @param {*} next
 * @returns error response
 */
function errorHandler(err, req, res, next) {
  if (err) {
    let { statusCode, message } = err;
    let subCodeMessage = httpStatus[statusCode];
    
    if (process.env.NODE_ENV === "development") {
      logger.error(err.stack);
    }

    return res.status(statusCode || 500).send({
      success: false,
      data: {},
      message: message,
      error: {
        errorCode: statusCode || 500,
        errorSubCode: subCodeMessage || "INTERNAL_SERVER_ERROR",
        errorMessage: message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
      },
    });
  }
}

module.exports = errorHandler;
