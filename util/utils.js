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


module.exports = {
    getErrorObject
};
