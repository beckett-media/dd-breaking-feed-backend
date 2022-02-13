/**
 * @description prepare error object
 * @param {string} msg 
 * @param {number} code 
 * @param {string} subCode 
 * @returns {object} error object
 */
const getErrorObject = (msg = 'Something Went Wrong', code = 400, subCode = 'SOMETHING_WENT_WRONG') => {
    return {
        success: false,
        data: {},
        message: msg,
        error: {
            errorCode: code,
            errorSubCode: subCode,
            errorMessage: msg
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
