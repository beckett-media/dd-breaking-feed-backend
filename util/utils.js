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
