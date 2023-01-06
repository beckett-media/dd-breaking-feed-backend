const logger = require("../config/logger");
const { brainTreeErrorMessages } = require("../util/enums");

/**
 * @description prepare error object
 * @param {string} msg
 * @param {number} code
 * @param {string} subCode
 * @returns {object} error object
 */
const getErrorObject = (
  msg = "Something Went Wrong",
  code = 400,
  subCode = "SOMETHING_WENT_WRONG"
) => {
  let err = {};

  if (process.env.NODE_ENV === "development") {
    Error.captureStackTrace(err);
    logger.error(err.stack);
  }

  return {
    success: false,
    data: {},
    message: msg,
    error: {
      errorCode: code,
      errorSubCode: subCode,
      errorMessage: msg,
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    },
  };
};

/**
 * @description prepare success object
 * @param {*} data
 * @param {string} msg
 * @returns {object} success object
 */
const getSuccessObject = (data = {}, msg = "Success") => {
  return {
    success: true,
    data,
    message: msg,
  };
};

const createBrainTreeErrorObject = (errors) => {
  if (errors) {
    return {
      success: false,
      data: {},
      message:
        (errors.length > 0 && brainTreeErrorMessages[errors[0].code]) ||
        errors[0].message,
      error: {
        errorCode: errors[0].code,
        errorSubCode: errors[0].attribute,
        errorMessage:
          brainTreeErrorMessages[errors[0].code] || errors[0].message,
      },
    };
  }
};

module.exports = {
  getErrorObject,
  getSuccessObject,
  createBrainTreeErrorObject,
};
