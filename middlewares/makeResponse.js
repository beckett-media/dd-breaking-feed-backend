const { isEmpty } = require('lodash');

const checkErrorPattern = (data) => {
    const { success, message, error } = data;
    if (!success && message && error) {
        return data;
    }
    return {
        success: false,
        data: {},
        message: 'Something went wrong',
        error: {
            errorCode: 400,
            errorSubCode: 'SOMETHING_WENT_WRONG',
            errorMessage: 'Something went wrong'
        }
    }
}

/**
 * @description Middleware which makes response before sending
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 * @returns response
 */
 function makeResponse(req, res, next) {
    try {
        const oldSend = res.send;
        res.send = function(data) {
            res.send = oldSend;
            const _data = !isEmpty(data) && typeof data === 'string' ? JSON.parse(data) : data;
            const { success = false, message } = _data;
            if (success) {
                res.status(200);
                return res.send({
                    success: true,
                    data: _data,
                    message
                });
            }
            res.status(400);
            return res.send(checkErrorPattern(_data));
        }
        next();
    } catch (e) {
        res.status(501);
        return next({
            success: false,
            data: {},
            message: err.message,
            error: {
                errorCode: 501,
                errorSubCode: 'INTERNAL_SERVER_ERROR',
                errorMessage: err.message
            }
        });
    }
}

module.exports = makeResponse;
