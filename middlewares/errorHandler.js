/**
 * @description Middleware to handle all global errors
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 * @returns error response
 */
 function errorHandler(err, req, res, next) {
    if (err) {
        return res.status(500).send({
            success: false,
            data: {},
            message: err.message,
            error: {
                errorCode: 500,
                errorSubCode: 'INTERNAL_SERVER_ERROR',
                errorMessage: err.message
            }
        })
    }
}

module.exports = errorHandler;
