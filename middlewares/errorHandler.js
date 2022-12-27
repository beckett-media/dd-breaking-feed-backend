const Parse = require("parse/node").Parse;
const logger = require("../config/logger");
const httpStatus = require("http-status");
const { createBrainTreeErrorObject } = require("../util/utils");
const { handleParseServerError } = require("../helpers/parse.helper");

/**
 * @description Middleware to handle all global errors
 * @param {*} req
 * @param {*} res
 * @param {*} next
 * @returns error response
 */
function errorHandler(err, req, res, next) {
  if (err) {
    if (err instanceof Parse.Error) {
      // handle parse error
      err = handleParseServerError(err);
    }
    let { statusCode, message, error } = err;
    let subCodeMessage = httpStatus[statusCode];

    if (process.env.NODE_ENV === "development") {
      logger.error(err.stack);
    }

    if (err.errorType === "BrainTreeError") {
      return res.status(400).send(createBrainTreeErrorObject(err.errors));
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
