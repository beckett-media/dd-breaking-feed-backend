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

const changeKeysToKeyId = (object, keysToChange = []) => {
  if (object && keysToChange.length > 0) {
    keysToChange.forEach((key) => {
      if (object[key]) {
        object[`${key}Id`] = object[key];
        delete object[key];
      }
    });
  }
  object[`id`] = object._id;
  delete object._id;
  return object;
};

const changeArrayOfObjectsKeysToKeyId = (array, keysToChange = []) => {
  if (array && keysToChange.length > 0) {
    array.forEach((object) => {
      changeKeysToKeyId(object, keysToChange);
    });
  }
  return array;
};

const getPaginatedResponse = (data, page, limit) => {
  return {
    results: data.results,
    page,
    limit,
    totalPages: Math.ceil(data.count / Number(limit)),
    totalResults: data.count,
  };
};

module.exports = {
  getErrorObject,
  getSuccessObject,
  createBrainTreeErrorObject,
  changeKeysToKeyId,
  changeArrayOfObjectsKeysToKeyId,
  getPaginatedResponse,
};
