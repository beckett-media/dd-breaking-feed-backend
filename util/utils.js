
const logger = require('../config/logger');

/**
 * @description prepare error object
 * @param {string} msg 
 * @param {number} code 
 * @param {string} subCode 
 * @returns {object} error object
 */
const getErrorObject = (msg = 'Something Went Wrong', code = 400, subCode = 'SOMETHING_WENT_WRONG') => {
    let err = {}

    Error.captureStackTrace(err);
    if (process.env.NODE_ENV === 'development') {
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
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        }
    };
};

/**
 * @description prepare success object
 * @param {*} data
 * @param {string} msg
 * @returns {object} success object
 */
const getSuccessObject = (data, msg = 'Success') => {
    return {
        success: true,
        data,
        message: msg
    };
};


module.exports = {
    getErrorObject, getSuccessObject
};
